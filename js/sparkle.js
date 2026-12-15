// ── 공통 마우스 효과 ── 트리 모양 포인터 + 움직이면 작은 네모 가루가 꼬리처럼 따라와요 + 누르면 팡! 터져요
// 페이지마다 </body> 바로 위에 <script src="js/sparkle.js"></script> 한 줄만 넣으면 돼요.
// 마우스가 있는 기기(컴퓨터)에서만 켜져요. 휴대폰에서는 느려지기만 해서 전부 꺼요.
const SPARKLE = {
  colors: ["#8a8a8a", "#b4b4b4", "#d2d2d2"], // 가루 색 (지금은 흑백)
  amount: 3,      // 마우스가 움직일 때 한 번에 나오는 가루 수
  size: [1.5, 3.5],   // 네모 가루 크기 (최소, 최대 px)
  life: 1600,     // 꼬리 가루가 사라지기까지 시간 (ms) — 클수록 꼬리가 길어요
  gravity: 0.04,  // 아래로 떨어지는 정도
  cursor: true,   // 포인터 자체도 트리 모양으로 바꾸기

  burst: {        // 누르면 팡!
    amount: 28,       // 터지는 가루 수
    size: [2, 5],     // 터지는 가루 크기
    speed: [2, 6],    // 퍼지는 빠르기
    life: 900,        // 사라지기까지 시간 (ms)
    gravity: 0.18,    // 퍼진 뒤 아래로 떨어지는 정도 (작으면 공중에 멈춘 것처럼 보여요)
    ring: 34,         // 퍼지는 동그라미 크기 (px, 0 이면 동그라미 없음)
    colors: ["#1a1a1a", "#8a8a8a", "#b4b4b4", "#d2d2d2"],
  },
};

(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // 움직임 줄이기 설정이면 효과 없이
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!mouse) return; // 휴대폰·태블릿: 효과 없음

  // 트리 모양 포인터 — 왼쪽 위 뾰족한 끝이 클릭 지점
  if (mouse && SPARKLE.cursor) {
    const star = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><path d='M1 1 L11.9 2.9 L10.4 4.4 L18.3 5.8 L16.8 7.4 L23 8.4 L8.3 23 L7.4 16.8 L5.8 18.3 L4.5 10.4 L3 11.9 Z' fill='%231a1a1a' stroke='%23fff' stroke-width='1' stroke-linejoin='round'/></svg>`;
    const style = document.createElement("style");
    style.textContent = `html, body, a, button { cursor: url("data:image/svg+xml,${star.replace(/"/g, "'")}") 1 1, auto; }`;
    document.head.appendChild(style);
  }

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  function resize() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); addEventListener("resize", resize);

  const dust = [];   // 네모 가루 { x, y, vx, vy, size, born, life, drag, color }
  const rings = [];  // 팡! 동그라미 { x, y, born }
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  let running = false;
  const start = () => { if (!running) { running = true; requestAnimationFrame(loop); } };

  // ── 꼬리 ── 지나간 길을 따라 촘촘히 뿌려서, 빨리 움직여도 꼬리가 끊기지 않게
  if (mouse) {
    let lastX = null, lastY = null;
    addEventListener("pointermove", e => {
      const x = e.clientX, y = e.clientY;
      const dist = lastX === null ? 0 : Math.hypot(x - lastX, y - lastY);
      const n = Math.min(10, SPARKLE.amount + Math.floor(dist / 20)); // 빠르게 움직이면 더 많이
      for (let i = 0; i < n; i++) {
        const k = lastX === null ? 1 : Math.random();                 // 이전 위치 ~ 지금 위치 사이 아무 데나
        dust.push({
          x: (lastX ?? x) + (x - (lastX ?? x)) * k + rand(-5, 5),
          y: (lastY ?? y) + (y - (lastY ?? y)) * k + rand(-5, 5),
          vx: rand(-0.4, 0.4), vy: rand(-0.6, 0.2),
          size: rand(...SPARKLE.size), born: performance.now(),
          life: SPARKLE.life * rand(0.7, 1.1), drag: 0.98, gravity: SPARKLE.gravity,
          color: pick(SPARKLE.colors),
        });
      }
      lastX = x; lastY = y;
      start();
    });
  }

  // ── 팡! ── 누른 자리에서 가루가 사방으로 튀고 동그라미가 퍼져요
  const B = SPARKLE.burst;
  addEventListener("pointerdown", e => {
    const now = performance.now();
    for (let i = 0; i < B.amount; i++) {
      const angle = (i / B.amount) * Math.PI * 2 + rand(-0.2, 0.2), speed = rand(...B.speed);
      dust.push({
        x: e.clientX, y: e.clientY,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: rand(...B.size), born: now,
        life: B.life * rand(0.7, 1.1), drag: 0.93, gravity: B.gravity,  // 확 퍼졌다가 느려지면서 아래로 흩날려요
        color: pick(B.colors),
      });
    }
    if (B.ring) rings.push({ x: e.clientX, y: e.clientY, born: now });
    start();
  });

  function loop() {
    // 시간은 여기서 직접 재요 — 화면 그리는 시각(rAF)이 누른 시각보다 살짝 이를 때가 있어서,
    // 그걸 쓰면 나이가 음수가 되고 동그라미 크기가 음수가 돼서 오류로 애니메이션이 멈췄어요
    const t = performance.now();
    try { draw(t); } catch (err) { dust.length = rings.length = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); } // 혹시 오류가 나도 멈추지 않게
    if (dust.length || rings.length) requestAnimationFrame(loop); else running = false; // 다 사라지면 쉬어요
  }
  function draw(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i], age = Math.max(0, (t - d.born) / d.life);
      if (age >= 1) { dust.splice(i, 1); continue; }
      d.vx *= d.drag; d.vy = d.vy * d.drag + d.gravity;
      d.x += d.vx; d.y += d.vy;
      const sz = d.size * (1 - age * 0.6);      // 점점 작아지는 네모
      ctx.globalAlpha = 1 - age * age;          // 처음엔 또렷하게, 끝에 가서 흐려져요
      ctx.fillStyle = d.color;
      ctx.fillRect(Math.round(d.x - sz / 2), Math.round(d.y - sz / 2), Math.max(1, Math.round(sz)), Math.max(1, Math.round(sz)));
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i], age = Math.max(0, (t - r.born) / 400);  // 0.4초 동안 퍼져요
      if (age >= 1) { rings.splice(i, 1); continue; }
      const ease = 1 - (1 - age) ** 3;
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 1.5 * (1 - age) + 0.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, B.ring * ease, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
})();
