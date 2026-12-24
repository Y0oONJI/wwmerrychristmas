// ── 메인 페이지(index.html) 스크립트 ── 작품 정보는 data/works.js 에 있어요.

const hero = document.getElementById("hero");

// 표지 높이 고정 — 휴대폰은 스크롤할 때 주소창이 숨었다 나타나며 화면 높이가 계속 바뀌어서,
// 그때마다 표지·트리 크기가 바뀌고 유리 글자를 다시 그려 움찔거려요. 그래서 처음 높이로 고정해 두고,
// 휴대폰은 화면을 돌려서 가로 폭이 바뀔 때만, 컴퓨터는 창 크기를 바꿀 때마다 다시 재요. (css/main.css 의 --vh-lock)
const touchOnly = matchMedia("(hover: none)").matches;
let lockedW = 0;
function lockViewport() {
  if (touchOnly && innerWidth === lockedW) return;
  lockedW = innerWidth;
  document.documentElement.style.setProperty("--vh-lock", `${innerHeight}px`);
}
lockViewport();
addEventListener("resize", lockViewport);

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
// 글자(GLASS_LINES)·글꼴(GLASS_FONT)은 js/ornament.js 에 있어요 (공유 이미지도 같이 써요)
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
// (장식 모양·색 정하는 규칙은 js/ornament.js 에 있어요 — 받는 카드 페이지도 같이 써요)
// 트리 사진 크기·잎이 있는 영역(TREE_IMG, TREE_AREA)은 js/ornament.js 에 있어요 (공유 이미지도 같이 써요)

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
    ${thumbOf(w) ? `<img src="${esc(thumbOf(w))}" alt="">` : ""}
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

// ── 작품 목록 ── 종이를 벽에 붙인 것처럼 자유롭게 배치
// 보이지 않는 칸에 하나씩 넣고, 칸 안에서 크기·좌우 위치·높이를 조금씩 다르게 해서 자유로워 보이게 해요 (겹치거나 몰리지 않게).
// 배치는 작품 번호로 정해져서 새로고침해도 같아요. 이미지는 원래 비율 그대로, 테두리 없이 종이째로.
const grid = document.getElementById("work");
const THUMB_GRAY = true;         // 썸네일을 흑백으로 (마우스를 올리면 원래 색) — false 면 원래 색 그대로
const LOOSE = {
  width: [0.6, 0.95],            // 칸 폭 대비 종이 크기 (최소, 최대)
  drop: 0.35,                    // 칸 안에서 아래로 내려가는 정도 (종이 크기 대비, 0이면 줄 맞춤)
};
works.forEach((w, i) => {
  const r = dice(i + 101);
  const card = document.createElement("a");
  card.href = `work.html?id=${i + 1}`; // 누르면 상세 페이지로
  card.className = THUMB_GRAY ? "card fx-gray" : "card";
  card.id = `work-${i + 1}`;
  const rolledW = LOOSE.width[0] + r() * (LOOSE.width[1] - LOOSE.width[0]); // 주사위는 늘 굴려요 (다른 값들이 그대로 있게)
  card.style.setProperty("--w", (w.size || rolledW).toFixed(2)); // 작품에 size 를 적으면 그 크기로
  card.style.setProperty("--drop", (r() * LOOSE.drop).toFixed(2));
  card.style.justifySelf = ["start", "center", "end"][Math.floor(r() * 3)];
  const capRight = r() < 0.5;                                   // 이름표를 왼쪽/오른쪽 중 어디에
  const rolledCorner = ["tl", "tr", "bl", "br"][Math.floor(r() * 4)]; // 주사위는 늘 굴려요
  const corner = ["tl", "tr", "bl", "br"].includes(w.corner) ? w.corner : rolledCorner; // 장식이 붙는 모서리 — 작품에 corner 를 적으면 그 모서리로
  card.innerHTML = `
    <div class="paper">
      ${thumbOf(w) ? `<img src="${esc(thumbOf(w))}" alt="${esc(w.title)}" loading="lazy">` : `<div class="placeholder"></div>`}
      <span class="confetti ${corner}"></span>
    </div>
    <div class="caption${capRight ? " right" : ""}">
      <span class="no">${String(i + 1).padStart(2, "0")} · ${esc(categoryOf(w))}</span>
      <span class="title">${esc(w.title)}</span>
      <span class="artist">${esc(w.artist)}</span>
    </div>`;
  card.querySelector(".confetti").appendChild(makeOrnamentShape(i)); // 트리에 달린 것과 같은 장식
  grid.appendChild(card);
});
