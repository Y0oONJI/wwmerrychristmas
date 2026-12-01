// ✏️ 작품 정보 — 메인(목록)과 상세 페이지가 같이 써요. 여기만 고치면 둘 다 바뀌어요.
// title: 제목 / artist: 작가 / medium: 재료·형식 (목록에 작게, 비워도 돼요) / description: 상세 페이지 설명 (줄바꿈은 \n)
// color: (선택) 트리 장식 색 — 비워두면 자동으로 골라요. 나중에 작품에서 뽑은 대표 색을 넣으면 돼요 (예: color: "#d1495b")
// images: 이미지 파일들 (assets/images/ 폴더에 넣고 경로를 적어요) — 첫 번째가 목록 카드에 나오고, 상세 페이지에는 전부 나와요. 비워두면 빈 칸.
const SAMPLE_DESC =
  "This is a placeholder description of the work. It introduces the idea behind the piece, " +
  "the materials it was made with, and how it relates to the theme of the exhibition.\n\n" +
  "Replace this text with the artist's own statement.";

const P = "assets/images/sample-portrait.png";   // 임시 세로 이미지
const L = "assets/images/sample-landscape.png";  // 임시 가로 이미지

const works = [
  { title: "Work Title 1", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "Work Title 2", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "Work Title 3", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "Work Title 4", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "Work Title 5", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "Work Title 6", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "Work Title 7", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "Work Title 8", artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
];

// 🧪 임시: 작품이 29개일 때 어떻게 보이는지 보려고 샘플로 채워둔 거예요. 실제 작품을 다 넣으면 아래 줄을 지워요.
while (works.length < 29) works.push({ title: `Work Title ${works.length + 1}`, artist: "Artist Name", medium: "Mixed Media", description: SAMPLE_DESC, images: [works.length % 2 ? L : P] });
