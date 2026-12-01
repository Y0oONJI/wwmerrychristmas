// ── 메인 페이지(index.html) 스크립트 ── 작품 정보는 data/works.js 에 있어요.

const hero = document.getElementById("hero");

// 작품 정보에 " < & 같은 글자가 있어도 화면이 깨지지 않게 바꿔줘요
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// 크기가 실제로 바뀌었을 때만, 다 바뀐 뒤 한 번 실행해요
// (처음 켜질 때는 이미 그려놨으니 건너뛰어요 — 안 그러면 열자마자 한 번 더 그려서 화면이 툭 바뀌어요)
function onResizeDone(fn, el) {
  let t, last = null;
  new ResizeObserver(([entry]) => {
    const size = `${Math.round(entry.contentRect.width)}x${Math.round(entry.contentRect.height)}`;
    if (size === last) return;
    const first = last === null;
    last = size;
    if (first) return;
    clearTimeout(t); t = setTimeout(fn, 100);
  }).observe(el);
}

// ── 유리 글자 ── 표지 크기에 맞춰 글자를 그리고, 그 모양대로 유리 효과를 오려내요
// 위: Materiality / 가운데: of / 아래: Christmas (아래 끝에 살짝 잘리게)
// 모바일(세로 화면)에서는 글자 전체를 90도 눕혀서 세로로 길게 써요
const GLASS_LINES = { top: "Materiality", middle: "of", bottom: "Christmas" };
const GLASS_FONT = "700 100px Inter, Helvetica Neue, Arial, sans-serif";
let glassMaskUrl = null;
function drawGlassTitle() {
  const W = hero.clientWidth, H = hero.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  const cv = document.createElement("canvas");
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext("2d");
  ctx.scale(dpr, dpr);

  // 모바일: 캔버스를 시계 방향으로 90도 돌려서, 돌린 화면 기준(가로 H, 세로 W)으로 똑같이 배치
  const vertical = W < 600;
  const w = vertical ? H : W;   // 글자가 놓이는 방향의 길이
  const h = vertical ? W : H;
  if (vertical) { ctx.translate(W, 0); ctx.rotate(Math.PI / 2); }

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "-2px"; // 살짝 좁게

  // 위·아래 줄이 같은 너비가 되도록 글자 크기를 정해요
  const fit = (text, ratio) => {
    ctx.font = GLASS_FONT;
    return 100 * (w * ratio) / ctx.measureText(text).width;
  };
  const topSize = fit(GLASS_LINES.top, 0.96);
  const bottomSize = fit(GLASS_LINES.bottom, 0.96);
  const font = size => GLASS_FONT.replace("100px", size.toFixed(1) + "px");

  ctx.font = font(topSize);
  ctx.fillText(GLASS_LINES.top, w / 2, topSize * 0.8);                 // 맨 위
  ctx.fillText(GLASS_LINES.middle, w / 2, h / 2 + topSize * 0.35);     // 가운데
  ctx.font = font(bottomSize);
  ctx.fillText(GLASS_LINES.bottom, w / 2, h - bottomSize * 0.02);      // 맨 아래 (살짝 잘리게)

  // 글자 모양 그림을 파일처럼 만들어서 유리에 한 번만 붙여요.
  // (긴 글자로 된 그림 주소를 CSS 변수에 넣어두면 Safari가 화면을 다시 그릴 때마다 그림을 새로 읽느라 깜빡여요)
  cv.toBlob(blob => {
    const glass = document.getElementById("glassTitle");
    const url = URL.createObjectURL(blob);
    glass.style.webkitMaskImage = glass.style.maskImage = `url(${url})`;
    if (glassMaskUrl) URL.revokeObjectURL(glassMaskUrl); // 예전 그림은 버려요
    glassMaskUrl = url;
    glass.classList.add("ready"); // 글자 모양이 생긴 뒤에만 보이게
  });
}
document.fonts.load(GLASS_FONT).finally(() => {
  drawGlassTitle();                   // 폰트 준비되면 바로 한 번 그리고
  onResizeDone(drawGlassTitle, hero); // 표지 크기가 바뀔 때마다 다시
});

// ── 트리 장식 = 작품 ── 작품 하나당 장식 하나, 옆에 작품 번호
// 장식 모양·색은 작품 번호로 정해져서 늘 같아요 (아래 씰 칸에도 같은 장식이 찍혀요).
// 마우스를 올리면 작품 미리보기가 뜨고, 누르면 그 작품으로 가요.
const ORNAMENT = {
  size: 20,           // 크기 (px) — 전부 같은 크기 (모바일은 0.8배)
  colors: ["#EB4034", "#F4AEEE", "#99DB8A", "#FFF7C2", "#BDEFFC", "#2D4BF0", "#FF7A2E", "#E64BC8", "#5FE39A", "#F6C343"],
  nested: 0.55,       // 안에 작은 도형이 하나 더 들어갈 확률 (0~1)
};
const ORNAMENT_SHAPES = ["circle", "square", "diamond"]; // 동그라미 / 네모 / 마름모(네모를 45도 돌린 것) — 모서리는 전부 뾰족하게

// 트리 영역 — 트리 사진(779×1480) 위에서 잎이 있는 부분을 세모로 잡았어요. 사진을 바꾸면 이 좌표만 맞춰주면 돼요.
const TREE_IMG = { w: 779, h: 1480 };
const TREE_AREA = [[400, 160], [30, 1340], [760, 1340]]; // 꼭대기, 왼쪽 아래, 오른쪽 아래 (사진 픽셀 기준)

// 번호마다 늘 같은 값이 나오는 주사위 (새로고침해도 12번 장식은 늘 같은 모양·색)
function dice(seed) {
  let x = (seed * 2654435761) >>> 0;
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
}
// 작품 i 의 장식 모양 하나 만들기 (트리에도, 씰 칸에도 씀)
function makeOrnamentShape(i) {
  const r = dice(i + 1), pickR = arr => arr[Math.floor(r() * arr.length)];
  const outer = works[i].color || pickR(ORNAMENT.colors);
  const el = document.createElement("span");
  el.className = `particle p-${pickR(ORNAMENT_SHAPES)}`;
  el.style.setProperty("--c", outer);
  if (r() < ORNAMENT.nested) {
    // 안쪽 도형: 다른 색, 조금 작게, 정가운데에
    const inner = document.createElement("span");
    inner.className = `particle-in p-${r() < 0.6 ? "circle" : "square"}`;
    let c2; do { c2 = pickR(ORNAMENT.colors); } while (c2 === outer);
    inner.style.setProperty("--c", c2);
    inner.style.setProperty("--k", (0.35 + r() * 0.3).toFixed(2)); // 바깥 대비 크기
    el.appendChild(inner);
  }
  return el;
}

const ornamentLayer = document.createElement("div");
ornamentLayer.className = "ornaments";
hero.appendChild(ornamentLayer);

// 마우스를 올리면 뜨는 작품 미리보기
const tip = document.createElement("div");
tip.className = "ornament-tip";
tip.setAttribute("aria-hidden", "true");
hero.appendChild(tip);
function showTip(o) {
  const w = works[o.i];
  tip.innerHTML = `
    ${w.images[0] ? `<img src="${esc(w.images[0])}" alt="">` : ""}
    <div class="tip-text"><span class="no">No. ${String(o.i + 1).padStart(2, "0")}</span><b>${esc(w.title)}</b><span>${esc(w.artist)}</span></div>`;
  const x = parseFloat(o.el.style.left), y = parseFloat(o.el.style.top);
  const right = x < hero.clientWidth - 260;              // 오른쪽에 자리가 없으면 왼쪽에
  tip.style.left = (right ? x + 22 : x - 22) + "px";
  tip.style.top = y + "px";
  tip.classList.toggle("left", !right);
  tip.classList.add("on");
}

// 지금 화면에서 트리 사진의 위치·배율 (사진은 표지 높이에 꽉, 가로 가운데)
function treeFrame() {
  const W = hero.clientWidth, H = hero.clientHeight;
  const scale = H / TREE_IMG.h;
  return { W, scale, left: (W - TREE_IMG.w * scale) / 2, size: ORNAMENT.size * (W < 600 ? 0.8 : 1) };
}

// 처음 한 번: 트리 사진 좌표 기준으로 자리를 정해요 (자리는 새로고침마다 바뀌어요)
// 고르게 퍼지지만 줄 맞춘 무늬는 안 되게, "가장 빈 곳 고르기" 방식으로 하나씩 놓아요.
const ornaments = []; // { el, i, x, y } — x, y 는 트리 사진 픽셀 좌표
function hangOrnaments() {
  const { W, scale, left, size } = treeFrame();
  const s = size / scale; // 장식 크기를 사진 좌표로
  // 세모를 가장자리에서 조금 안쪽으로 줄여서 장식이 밖으로 삐져나가지 않게
  const cx = TREE_AREA.reduce((v, p) => v + p[0], 0) / 3, cy = TREE_AREA.reduce((v, p) => v + p[1], 0) / 3;
  const [a, b, c] = TREE_AREA.map(([x, y]) => {
    const d = Math.hypot(x - cx, y - cy), k = Math.max(0, (d - s * 0.9) / d);
    return [cx + (x - cx) * k, cy + (y - cy) * k];
  });
  const randomInTree = () => {
    let u = Math.random(), v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    return [a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]), a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])];
  };
  // 화면 안에 보이는 범위 (모바일은 트리가 화면보다 넓어요) — 번호 자리까지 생각해서
  const minX = (size - left) / scale, maxX = (W - size * 2 - left) / scale;
  works.forEach((w, i) => {
    let best = null, bestD = -1;
    for (let k = 0; k < 40; k++) {
      const [x, y] = randomInTree();
      if (x < minX || x > maxX) continue;
      let d = Infinity;
      for (const p of ornaments) d = Math.min(d, Math.hypot(p.x - x, p.y - y));
      if (d > bestD) { bestD = d; best = { x, y }; }
    }
    if (!best) best = { x: cx, y: cy };
    const el = document.createElement("a");
    el.className = "ornament";
    el.href = `work.html?id=${i + 1}`;
    el.setAttribute("aria-label", `${i + 1}. ${w.title} — ${w.artist}`);
    el.appendChild(makeOrnamentShape(i));
    el.insertAdjacentHTML("beforeend", `<span class="ornament-no">${i + 1}</span>`);
    const o = { el, i, ...best };
    if (matchMedia("(hover: hover)").matches) {
      el.addEventListener("pointerenter", () => showTip(o));
      el.addEventListener("pointerleave", () => tip.classList.remove("on"));
    }
    ornaments.push(o);
    ornamentLayer.appendChild(el);
  });
  placeOrnaments();
}
// 창 크기가 바뀌면: 같은 배치 그대로 트리를 따라 옮겨요
function placeOrnaments() {
  const { scale, left, size } = treeFrame();
  ornamentLayer.style.setProperty("--s", Math.round(size) + "px");
  for (const o of ornaments) {
    o.el.style.left = left + o.x * scale + "px";
    o.el.style.top = o.y * scale + "px";
  }
}
hangOrnaments();
onResizeDone(placeOrnaments, hero);

// ── 작품 목록 ── 선으로 나눈 그리드. 칸마다 번호·제목·작가·재료, 아래에 작품 이미지
// 이미지는 칸 폭에 꽉 차고 높이는 원래 비율 그대로 (안 잘려요). 한 줄 높이는 그 줄에서 제일 긴 칸에 맞춰져요.
const grid = document.getElementById("work");
const THUMB_BLUR = true;         // 썸네일을 흑백+흐리게 (마우스를 올리면 원본) — false 면 원본 그대로
works.forEach((w, i) => {
  const card = document.createElement("a");
  card.href = `work.html?id=${i + 1}`; // 누르면 상세 페이지로
  card.className = THUMB_BLUR ? "card fx-blur" : "card";
  card.id = `work-${i + 1}`;
  card.innerHTML = `
    <div class="info">
      <div class="no"><span>${String(i + 1).padStart(2, "0")}</span><span class="mark"></span></div>
      <h2 class="title">${esc(w.title)}</h2>
      <p class="artist">${esc(w.artist)}</p>
      ${w.medium ? `<p class="medium">${esc(w.medium)}</p>` : ""}
    </div>
    <div class="image">
      ${w.images[0] ? `<img src="${esc(w.images[0])}" alt="${esc(w.title)}" loading="lazy">` : `<div class="placeholder"></div>`}
    </div>`;
  card.querySelector(".mark").appendChild(makeOrnamentShape(i)); // 트리에 달린 것과 같은 장식
  grid.appendChild(card);
});
