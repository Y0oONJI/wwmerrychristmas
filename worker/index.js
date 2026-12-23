// ── 방문자 수 세기 (Cloudflare Worker) ──
// 사이트 파일(html·css·js·이미지)은 Cloudflare가 그대로 보내주고,
// 파일이 없는 주소로 온 요청만 여기로 와요. 지금은 /api/santa 하나만 처리해요.
//   GET  /api/santa → 지금까지 다녀간 산타 수
//   POST /api/santa → 한 명 더하고, 더한 뒤의 수
// 숫자는 D1(Cloudflare 무료 DB)의 counter 표에 한 줄로 저장해요. 개인정보는 저장하지 않아요.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/santa") {
      if (request.method === "GET") {
        const row = await env.DB.prepare("SELECT n FROM counter WHERE id = 'santa'").first();
        return json({ count: row?.n ?? 0 });
      }
      if (request.method === "POST") {
        // 다른 사이트·프로그램에서 숫자를 올리지 못하게, 우리 사이트 화면에서 온 요청만 받아요
        // (브라우저는 POST 할 때 늘 Origin 을 붙여요 — 없거나 다르면 우리 화면이 아니에요)
        const origin = request.headers.get("origin");
        if (origin !== url.origin) return json({ error: "forbidden" }, 403);
        // 같은 곳(IP)에서 1분에 너무 많이 올리면 더하지 않고 지금 숫자만 돌려줘요
        // (전시장 와이파이처럼 여러 명이 같은 IP 를 써도 괜찮게 넉넉히 — 숫자는 wrangler.jsonc 의 ratelimits)
        if (env.SANTA_LIMIT) {
          const ip = request.headers.get("cf-connecting-ip") || "unknown";
          const { success } = await env.SANTA_LIMIT.limit({ key: ip });
          if (!success) {
            const row = await env.DB.prepare("SELECT n FROM counter WHERE id = 'santa'").first();
            return json({ count: row?.n ?? 0 });
          }
        }
        const row = await env.DB.prepare(
          "INSERT INTO counter (id, n) VALUES ('santa', 1) ON CONFLICT(id) DO UPDATE SET n = n + 1 RETURNING n"
        ).first();
        return json({ count: row.n });
      }
      return json({ error: "method not allowed" }, 405);
    }

    // 영상 — 사파리·아이폰은 영상을 조각으로(Range: bytes=0-1 …) 달라고 해야 재생해요. 조각으로 잘라서 보내줘요
    if (url.pathname.startsWith("/assets/videos/")) return serveVideo(request, env);

    // 그 밖의 주소는 원래대로 (없는 페이지면 404)
    return env.ASSETS.fetch(request);
  },
};

// 영상 파일을 요청한 조각(Range)만큼 잘라서 206 으로 보내요. 조각 요청이 아니면 통째로.
async function serveVideo(request, env) {
  const range = request.headers.get("range");
  const res = await env.ASSETS.fetch(request);
  if (!range || request.method !== "GET" || res.status !== 200) {
    const out = new Response(res.body, res);
    if (res.ok) out.headers.set("accept-ranges", "bytes");
    return out;
  }
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());   // 여러 조각을 한 번에 달라는 건 안 받고 통째로
  let start, end;
  if (m && m[1] !== "") { start = +m[1]; end = m[2] === "" ? size - 1 : Math.min(+m[2], size - 1); }
  else if (m && m[2] !== "") { start = Math.max(0, size - +m[2]); end = size - 1; } // 끝에서 n 바이트
  const headers = new Headers(res.headers);
  headers.set("accept-ranges", "bytes");
  if (start === undefined) return new Response(buf, { status: 200, headers });
  if (start >= size || start > end) {
    headers.set("content-range", `bytes */${size}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}
