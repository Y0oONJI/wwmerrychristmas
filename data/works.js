// ✏️ 작품 정보 — 메인(목록)과 상세 페이지가 같이 써요. 여기만 고치면 둘 다 바뀌어요.
// title: 제목 / artist: 작가 / medium: 재료·형식 (목록에 작게, 비워도 돼요) / description: 상세 페이지 설명 (줄바꿈은 \n)
// color: (선택) 트리 장식 색 — 비워두면 자동으로 골라요. 나중에 작품에서 뽑은 대표 색을 넣으면 돼요 (예: color: "#d1495b")
// instagram: (선택) 작가 인스타 계정 — 계정 이름만 (예: instagram: "kim.sky") → 작품 상세 페이지 작가 이름 아래에 "@kim.sky" 로 나와요.
//            @ 를 붙여 적어도 괜찮아요. 비워두면 이름만 나와요. (누르는 링크는 아니고 글자로만 보여요)
// images: 이미지 파일들 (assets/images/ 폴더에 넣고 경로를 적어요) — 첫 번째가 목록 카드에 나오고, 상세 페이지에는 전부 나와요. 비워두면 빈 칸.
const SAMPLE_DESC =
  "작품 설명이 들어갈 자리예요. 작품이 어떤 생각에서 시작되었는지, 어떤 재료로 만들었는지, " +
  "그리고 전시의 주제인 ‘크리스마스의 물성’과 어떻게 이어지는지를 소개해요.\n\n" +
  "이 글은 작가가 직접 쓴 작업 노트로 바꿔주세요.";

const P = "assets/images/dummy-portrait.png";    // 🧪 임시 세로 이미지 (테스트용 — 실제 작품으로 바꿀 것)
const L = "assets/images/dummy-landscape.png";   // 🧪 임시 가로 이미지 (테스트용 — 실제 작품으로 바꿀 것)

const works = [
  { title: "겨울의 무게", artist: "김하늘", instagram: "kim.sky" /* 🧪 임시 예시 — 실제 작가 계정으로 바꿀 것 */, medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "남겨진 온기", artist: "이서윤", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "종이 위에 내린 눈", artist: "박도현", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "열두 번째 밤", artist: "최유진", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "포장지의 기억", artist: "정민재", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "빛이 머무는 자리에서 우리가 나눈 것들", artist: "강지우", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
  { title: "손끝의 계절", artist: "윤서아", medium: "Mixed Media", description: SAMPLE_DESC, images: [P, L] },
  { title: "유리 속 정원", artist: "장예린", medium: "Mixed Media", description: SAMPLE_DESC, images: [L, P] },
];

// 🧪 임시: 작품이 29개일 때 어떻게 보이는지 보려고 샘플로 채워둔 거예요. 실제 작품을 다 넣으면 아래부터 끝까지 지워요.
const SAMPLE_TITLES = ["얼어붙은 시간", "붉은 실", "오래된 선물", "창가의 별", "눈이 녹는 동안", "기다림의 모양", "따뜻한 잔상", "겹겹이 쌓인 밤",
  "소리 없는 종", "바늘과 리본", "흰 숲", "마지막 편지", "반짝이는 먼지", "촛불의 두께", "겨울잠", "속삭이는 장식", "흩어진 조각들", "새벽의 트리", "다정한 무게",
  "Silent Paper", "Ornament No. 2"];
const SAMPLE_ARTISTS = ["임하준", "한소율", "오지안", "서도윤", "신채원", "권시우", "황나은", "안태오", "송하린", "류은호", "배수아", "조이안", "Mina Park"];
while (works.length < 29) {
  const n = works.length - 8;
  works.push({ title: SAMPLE_TITLES[n % SAMPLE_TITLES.length], artist: SAMPLE_ARTISTS[n % SAMPLE_ARTISTS.length], medium: "Mixed Media", description: SAMPLE_DESC, images: [works.length % 2 ? L : P] });
}

