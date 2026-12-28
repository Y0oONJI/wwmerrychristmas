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

    // 영상·음악 — 사파리·아이폰은 영상·소리를 조각으로(Range: bytes=0-1 …) 달라고 해야 재생해요. 조각으로 잘라서 보내줘요
    // (작가 웹사이트 sites/ 안의 배경음악도 — 예: 15번 mp3)
    if (url.pathname.startsWith("/assets/videos/") || /\.(mp3|m4a|aac|wav|ogg|oga|mp4|webm|mov)$/i.test(url.pathname)) return serveVideo(request, env);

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
  // 영상을 통째로 메모리에 올리지 않고, 흘러오는 대로 필요한 부분만 골라 보내요
  // (통째로 올리면 사람이 몰릴 때 메모리 한도를 넘어 영상이 끊겨요)
  const size = Number(res.headers.get("content-length")) || await videoSize(request, env, res.headers.get("etag"));
  const headers = new Headers(res.headers);
  headers.set("accept-ranges", "bytes");
  if (!(size > 0)) return new Response(res.body, { status: 200, headers }); // 크기를 모르면 통째로
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());   // 여러 조각을 한 번에 달라는 건 안 받고 통째로
  let start, end;
  if (m && m[1] !== "") { start = +m[1]; end = m[2] === "" ? size - 1 : Math.min(+m[2], size - 1); }
  else if (m && m[2] !== "") { start = Math.max(0, size - +m[2]); end = size - 1; } // 끝에서 n 바이트
  if (start === undefined) return new Response(res.body, { status: 200, headers });
  if (start >= size || start > end) {
    res.body?.cancel();
    headers.set("content-range", `bytes */${size}`);
    headers.delete("content-length");
    return new Response(null, { status: 416, headers });
  }
  const len = end - start + 1;
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(len));
  const { readable, writable } = new FixedLengthStream(len);
  sliceStream(res.body, start, end).pipeTo(writable).catch(() => {});
  return new Response(readable, { status: 206, headers });
}

// 영상 전체 크기 — 기본 파일 서버가 크기를 안 알려줄 때가 있어서, 한 번 흘려보내며 세고(메모리엔 안 쌓아요) 기억해 둬요
// (파일이 바뀌면 etag 가 달라져서 다시 세요)
const sizes = new Map();
async function videoSize(request, env, etag) {
  const key = new URL(request.url).pathname + "|" + etag;
  if (sizes.has(key)) return sizes.get(key);
  const res = await env.ASSETS.fetch(new Request(request.url));
  if (!res.ok || !res.body) return 0;
  let n = 0;
  const reader = res.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.byteLength; }
  sizes.set(key, n);
  return n;
}

// 흘러오는 바이트 중 start~end(포함)만 통과시키고, 다 보내면 나머지는 받지 않고 끊어요
function sliceStream(body, start, end) {
  const reader = body.getReader();
  let pos = 0;
  return new ReadableStream({
    async pull(ctrl) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) { ctrl.close(); return; }
        const s = pos;
        pos += value.byteLength;
        if (pos <= start) continue;                         // 아직 앞부분 — 건너뛰기
        const a = Math.max(0, start - s), b = Math.min(value.byteLength, end + 1 - s);
        if (b > a) ctrl.enqueue(value.subarray(a, b));
        if (pos > end) { ctrl.close(); reader.cancel().catch(() => {}); }
        return;
      }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}
