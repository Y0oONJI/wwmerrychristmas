// ── 공통 마우스 효과 ── 트리 모양 포인터 + 움직이면 작은 네모 가루가 흩날려요
// 페이지마다 </body> 바로 위에 <script src="js/sparkle.js"></script> 한 줄만 넣으면 돼요.
// 마우스가 있는 기기에서만 켜져요 (휴대폰은 그대로).
const SPARKLE = {
  colors: ["#8a8a8a", "#b4b4b4", "#d2d2d2"], // 가루 색 (지금은 흑백)
  amount: 2,      // 마우스가 움직일 때 한 번에 나오는 가루 수
  size: [1.5, 3.5],   // 네모 가루 크기 (최소, 최대 px)
  life: 900,      // 가루가 사라지기까지 시간 (ms)
  gravity: 0.03,  // 아래로 떨어지는 정도
  cursor: true,   // 포인터 자체도 트리 모양으로 바꾸기
};

(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 트리 모양 포인터 — 왼쪽 위 뾰족한 끝이 클릭 지점
  if (SPARKLE.cursor) {
    const star = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><path d='M1 1 L11.9 2.9 L10.4 4.4 L18.3 5.8 L16.8 7.4 L23 8.4 L8.3 23 L7.4 16.8 L5.8 18.3 L4.5 10.4 L3 11.9 Z' fill='%231a1a1a' stroke='%23fff' stroke-width='1' stroke-linejoin='round'/></svg>`;
    const style = document.createElement("style");
    style.textContent = `html, body, a, button { cursor: url("data:image/svg+xml,${star.replace(/"/g, "'")}") 1 1, auto; }`;
    document.head.appendChild(style);
  }
  if (reduce) return; // 움직임 줄이기 설정이면 가루는 안 뿌려요

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function resize() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); addEventListener("resize", resize);

  const dust = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  let lastX = null, lastY = null;
  addEventListener("pointermove", e => {
    // 빠르게 움직이면 더 많이 나와요
    const dist = lastX === null ? 0 : Math.hypot(e.clientX - lastX, e.clientY - lastY);
    lastX = e.clientX; lastY = e.clientY;
    const n = Math.min(6, SPARKLE.amount + Math.floor(dist / 25));
    for (let i = 0; i < n; i++) {
      dust.push({
        x: e.clientX + rand(-6, 6), y: e.clientY + rand(-6, 6),
        vx: rand(-0.6, 0.6), vy: rand(-0.8, 0.3),
        size: rand(...SPARKLE.size), born: performance.now(),
        color: SPARKLE.colors[Math.floor(Math.random() * SPARKLE.colors.length)],
      });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  });

  let running = false;
  function loop(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i], age = (t - d.born) / SPARKLE.life;
      if (age >= 1) { dust.splice(i, 1); continue; }
      d.vy += SPARKLE.gravity; d.x += d.vx; d.y += d.vy;
      const sz = d.size * (1 - age * 0.6);      // 점점 작아지는 네모
      ctx.globalAlpha = 1 - age;                // 점점 흐려져요
      ctx.fillStyle = d.color;
      ctx.fillRect(Math.round(d.x - sz / 2), Math.round(d.y - sz / 2), Math.round(sz), Math.round(sz));
    }
    if (dust.length) requestAnimationFrame(loop); else running = false; // 다 사라지면 쉬어요
  }
})();
