// ── 공통 배경 ── 연한 흑백 그라데이션 + 계속 자글자글 반짝이는 점 격자
// 페이지마다 <body> 맨 위에 <script src="js/background.js"></script> 한 줄만 넣으면 돼요.
// 색·점 크기·간격·속도는 아래 BG 값만 바꾸면 돼요.
const BG = {
  gap: 4,           // 점 간격(px) — 작을수록 촘촘
  size: 1,          // 점 크기(px)
  light: [255, 255, 255], // 밝은 점 색 (흰색)
  dark: [150, 150, 150],  // 어두운 점 색 (연한 회색)
  strength: 0.45,   // 점 진하기 (0~1)
  speed: 2.4,       // 반짝이는 속도
  fps: 30,          // 1초에 몇 번 다시 그릴지 (낮을수록 가벼워요)
};

document.currentScript.insertAdjacentHTML("afterend", `
  <div class="bg-fx" aria-hidden="true">
    <div class="bg-blob b1"></div><div class="bg-blob b2"></div><div class="bg-blob b3"></div>
    <canvas class="bg-dots"></canvas>
  </div>
`);

(() => {
  // 점이 아주 많아서(수만 개) 한 점씩 그리지 않고, 픽셀을 직접 칠해서 가볍게 그려요
  const cv = document.querySelector(".bg-dots");
  const ctx = cv.getContext("2d");
  let cols = 0, rows = 0, phase, rate, img, buf, lastW = 0;

  // 휴대폰은 주소창이 숨으면 화면이 길어져요 → 처음부터 화면 최대 높이만큼 만들어 둬서, 스크롤 중에 점을 새로 깔지 않게 (안 그러면 점이 번쩍 바뀌어요)
  const touchOnly = matchMedia("(hover: none)").matches;
  function resize() {
    const h = touchOnly ? Math.max(innerHeight, screen.height || 0) : innerHeight;
    cv.width = innerWidth; cv.height = h;
    cols = Math.ceil(innerWidth / BG.gap);
    rows = Math.ceil(h / BG.gap);
    // 점마다 반짝이는 박자·시작점을 다르게 → 제각각 자글자글
    phase = new Float32Array(cols * rows).map(() => Math.random() * Math.PI * 2);
    rate = new Float32Array(cols * rows).map(() => 0.5 + Math.random());
    img = ctx.createImageData(cv.width, cv.height);
    buf = new Uint32Array(img.data.buffer);
    lastW = innerWidth;
  }

  const pack = ([r, g, b], a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; // 픽셀 색 한 칸(RGBA)
  function draw(t) {
    buf.fill(0);
    const time = t / 1000 * BG.speed, W = cv.width, H = cv.height;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const v = Math.sin(time * rate[i] * 3 + phase[i]);   // -1 ~ 1 사이로 계속 오르내려요
        const a = Math.round(Math.abs(v) * BG.strength * 255);
        if (a < 8) continue;
        const color = pack(v > 0 ? BG.light : BG.dark, a);   // 위로 가면 밝은 점, 아래로 가면 어두운 점
        const x0 = c * BG.gap, y0 = r * BG.gap;
        for (let y = y0; y < Math.min(y0 + BG.size, H); y++)
          for (let x = x0; x < Math.min(x0 + BG.size, W); x++) buf[y * W + x] = color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 움직임 줄이기 설정을 켠 사람에게는 멈춘 점 격자만 보여줘요
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = 0;
  function loop(t) {
    if (t - last >= 1000 / BG.fps) { draw(t); last = t; }
    requestAnimationFrame(loop);
  }

  resize();
  // 휴대폰은 스크롤할 때 주소창 때문에 높이가 계속 바뀌어요 → 가로가 바뀌거나 높이가 모자랄 때만 다시 만들어요
  addEventListener("resize", () => {
    if (innerWidth === lastW && innerHeight <= cv.height) return;
    resize(); draw(performance.now());
  });
  still ? draw(0) : requestAnimationFrame(loop);
})();
