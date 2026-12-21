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
