// ── 작품 장식(오너먼트) ── 작품 하나당 장식 하나. 메인(트리·목록)과 카드 페이지가 같이 써요.
// 장식 모양·색은 작품 번호로 정해져서 어디서 봐도 늘 같아요. data/works.js 다음에 불러와요.
const ORNAMENT = {
  size: 20,           // 크기 (px) — 전부 같은 크기 (모바일은 0.8배)
  colors: ["#EB4034", "#F4AEEE", "#99DB8A", "#FFF7C2", "#BDEFFC", "#2D4BF0", "#FF7A2E", "#E64BC8", "#5FE39A", "#F6C343"],
  nested: 0.55,       // 안에 작은 도형이 하나 더 들어갈 확률 (0~1)
};
const ORNAMENT_SHAPES = ["circle", "square", "diamond"]; // 동그라미 / 네모 / 마름모(네모를 45도 돌린 것) — 모서리는 전부 뾰족하게

// 트리 사진 — 메인 표지와 인스타 공유 이미지가 같이 써요
// 트리 영역: 사진(779×1480) 위에서 잎이 있는 부분을 세모로 잡았어요. 사진을 바꾸면 이 좌표만 맞춰주면 돼요.
const TREE_SRC = "assets/images/tree.webp";
const TREE_IMG = { w: 779, h: 1480 };
const TREE_AREA = [[400, 160], [30, 1340], [760, 1340]]; // 꼭대기, 왼쪽 아래, 오른쪽 아래 (사진 픽셀 기준)
// 유리 글자 — 표지의 큰 글자 (메인 js/main.js · 공유 이미지 js/share.js)
const GLASS_LINES = { top: "Materiality", middle: "of", bottom: "Christmas" };
const GLASS_FONT = "700 100px Inter, Helvetica Neue, Arial, sans-serif";

// 번호마다 늘 같은 값이 나오는 주사위 (새로고침해도 12번 장식은 늘 같은 모양·색)
function dice(seed) {
  let x = (seed * 2654435761) >>> 0;
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
}
// 작품 i 의 장식 모양 하나 만들기 (트리에도, 씰 칸에도 씀)
// 색: data/works.js 의 color — 작가가 고른 색만 써요
//   없음        → 팔레트에서 자동 (안쪽 도형도 가끔 자동)
//   색 1개      → 그 색 한 가지로만 (다른 색을 섞지 않아요)
//   색 2개 이상 → 바깥 도형 안에 작은 도형을 차례로 겹겹이 (적은 순서 = 바깥부터, 앞쪽 색이 가장 넓게 보여요)
function ornamentColors(w) {
  return [].concat(w.color || []).map(c => String(c).trim()).filter(Boolean);
}
function makeOrnamentShape(i) {
  const r = dice(i + 1), pickR = arr => arr[Math.floor(r() * arr.length)];
  const picked = ornamentColors(works[i]);
  const outer = picked[0] || pickR(ORNAMENT.colors);
  const el = document.createElement("span");
  // shape: ["square", "circle"] 처럼 여러 개면 겹마다 따로 (바깥부터 차례로)
  const shapes = [].concat(works[i].shape || []);
  const fixed = shapes.length === 1 && ORNAMENT_SHAPES.includes(shapes[0]) ? shapes[0] : null; // 작가가 모양을 정했으면 안쪽 겹까지 전부 그 모양 (예: "circle" → 전부 동그라미, "diamond" → 마름모 안에 마름모)
  const rolled = pickR(ORNAMENT_SHAPES);
  el.className = `particle p-${fixed || (ORNAMENT_SHAPES.includes(shapes[0]) ? shapes[0] : rolled)}`;
  el.style.setProperty("--c", outer);
  const nest = r() < ORNAMENT.nested;                     // 주사위는 늘 같은 순서로 굴려요 (색을 바꿔도 모양은 그대로)
  let shape = r() < 0.6 ? "circle" : "square";
  const k = (0.35 + r() * 0.3).toFixed(2);
  let inners = picked.slice(1);
  if (!picked.length && nest) { let c2; do { c2 = pickR(ORNAMENT.colors); } while (c2 === outer); inners = [c2]; }
  // 안쪽 도형: 다른 색, 조금 작게, 정가운데에 — 여러 겹이면 동그라미·네모를 번갈아, 겹마다 비슷한 두께로 보이게
  let parent = el;
  inners.forEach((c, j) => {
    const inner = document.createElement("span");
    const want = shapes[j + 1], rotated = el.classList.contains("p-diamond");  // 바깥이 마름모면 안쪽도 같이 45도 돌아가 있어요
    const own = want === "circle" ? "circle" : want === "diamond" && !rotated ? "diamond" : want ? "square" : null; // 이 겹의 모양을 정했으면 (마름모 안의 네모 = 마름모)
    inner.className = `particle-in p-${own || (fixed ? (fixed === "circle" ? "circle" : "square") : shape)}`; // 모양을 정했으면 안쪽도 같은 모양 (마름모 안의 네모 = 같이 돌아가서 마름모)
    inner.style.setProperty("--c", c);
    inner.style.setProperty("--k", inners.length > 1 ? (j === 0 ? "0.7" : "0.6") : k); // 바깥 대비 크기
    parent.appendChild(inner);
    parent = inner;
    shape = shape === "circle" ? "square" : "circle";
  });
  return el;
}
