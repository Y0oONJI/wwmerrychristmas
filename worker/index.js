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

    // 그 밖의 주소는 원래대로 (없는 페이지면 404)
    return env.ASSETS.fetch(request);
  },
};
