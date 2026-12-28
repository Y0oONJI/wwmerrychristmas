// ✏️ 작품 정보 — 메인(목록)과 상세 페이지가 같이 써요. 여기만 고치면 둘 다 바뀌어요.
// title: 제목 / artist: 작가 / medium: 재료·형식 (목록에 작게, 비워도 돼요) / description: 상세 페이지 설명 (줄바꿈은 \n)
// color: (선택) 트리 장식 색 — 비워두면 자동. 한 색 "#d1495b" / 여러 색 ["#a", "#b", "#c"] → 바깥 도형 안에 작은 도형이 겹겹이
//        (앞에 적은 색이 바깥 = 가장 넓게 보여요)
// shape: (선택) 장식 모양을 정하고 싶을 때 "circle"(전부 동그라미) / "square" / "diamond" — 비우면 자동. 겹마다 따로면 ["square", "circle"] / ["square", "diamond"] (바깥부터)
// instagram: (선택) 작가 인스타 계정 — 계정 이름만 (예: instagram: "kim.sky") → 작품 상세 페이지 작가 이름 아래에 "@kim.sky" 로 나와요.
//            @ 를 붙여도, 인스타 주소를 통째로 넣어도 괜찮아요. 여러 개면 ["a", "b"]. 비워두면 이름만 나와요. (링크는 아니고 글자로만)
// site: (선택) 작품이 웹사이트일 때 — 바깥 주소("https://…") 또는 받은 HTML 을 sites/작품번호/index.html 로 넣고 "sites/05/index.html" 처럼 (파일 이름까지 — VS Code 미리보기에서도 보이게).
//       상세 페이지 맨 위에 그 사이트가 창으로 들어가고, 아래에 '새 창으로 보기 ↗' 버튼이 생겨요
// video: (선택) 영상 파일 — assets/videos/ 에 '작품번호.mp4' 로 (예: "assets/videos/05.mp4"). 상세 페이지 맨 위에서 재생되고, 이미지는 그 아래에 나와요.
//        목록·카드·공유 이미지에는 영상 대신 images 의 첫 장이 쓰여요
// poster: (선택) 영상 재생 전 화면(썸네일) 그림 — 비우면 영상 첫 장면
// category: (선택) 작품 종류 — "Graphic"(비우면 이것) / "Interactive Web" / "Video". 목록 번호 옆과 상세 페이지 번호 줄 오른쪽에 나와요
// size: (선택) 메인 목록 썸네일 크기 — 칸 폭 대비 0.6(작게) ~ 1(칸 가득). 비우면 자동
// corner: (선택) 메인 목록 썸네일에서 장식이 붙는 모서리 — "tl" 왼쪽 위 / "tr" 오른쪽 위 / "bl" 왼쪽 아래 / "br" 오른쪽 아래. 비우면 자동
// thumb: (선택) 목록·카드·공유에 쓸 대표 이미지 — 비우면 images 의 첫 장. 상세 페이지 순서와 대표 이미지를 따로 정하고 싶을 때
// images: 이미지 파일들 (assets/images/works/ 에 '작품번호-순서.jpg' 로 — 예: 03-2.jpg = 3번 작품 두 번째 장) — 첫 번째가 목록 카드에 나오고, 상세 페이지에는 전부 나와요. 비워두면 빈 칸.
// ⚠️ 순서를 바꾸지 마세요 — 카드 링크가 작품 번호(순서)로 작품을 찾아요. 새 작품은 맨 뒤에 추가해요.
// 출처: 작품 제출 응답 시트 (제출 순서대로)
const works = [
  // 01 — 색 요청: 오렌지 레드·딥블루·로즈 핑크·웜 아이보리, 오렌지 레드와 딥블루가 제일 많이
  {
    title: "Christmas Made Me Do It.",
    artist: "youni",
    instagram: "youni.hm",
    color: ["#FF4713", "#292786", "#EE8AAA", "#F9E6D2"], // 바깥부터 — 오렌지 레드·딥블루가 가장 넓게
    description: "크리스마스라는 이유만으로 평소라면 조금 망설였을 일들도 마음껏 즐길 수 있는 것 같다.\n\n괜히 들뜨고, 평소보다 조금 더 욕심을 부리기도 하고, 어른이 되면서 잊고 지냈던 장난기를 꺼내 보기도 한다.\n\n하루쯤은 별다른 이유 없이 하고 싶은 일을 해도 좋지 않을까?\n\n크리스마스잖아. 뭐 어때!",
    images: ["assets/images/works/01-1.png"]
  },
  // 02 — 동글동글 두 겹 (크림 바깥 · 초록 안쪽)
  {
    title: "드리밍크리스마스",
    artist: "niwa.jin",
    category: "Interactive Web",
    instagram: "niwa.draws",
    color: ["#fcf4e4", "#234f45"], // 바깥 크림 · 안쪽 짙은 초록 (작가 페이지의 --cream · --pine)
    shape: "circle",
    description: "2026년 초, 친구와 이야기를 나눈 뒤 '7인의 미소녀'를 모으기 시작했습니다.\n올해 저에게 인사이트를 준 일곱 분을 동물 캐릭터로 그렸습니다.\n서로 모르는 사이도 많지만, 그림 안에서는 다 같이 모여 트리를 꾸밉니다.\n함께 만든 구슬 팔찌와 소금 빵처럼 실제 추억이 담긴 물건도 그려 넣었습니다.",
    site: "sites/02/index.html", // 작가가 준 웹사이트(HTML 한 파일) — 작품 페이지 안에 창으로 + '새 창으로 보기'
    images: ["assets/images/works/02-1.png"], // 썸네일 — 목록·카드·공유에 쓰이고, 상세 페이지에선 웹사이트 창 아래에 나와요
  },
  // 03
  {
    title: "길상 노트",
    artist: "유진",
    instagram: "yooujinn__",
    color: "#44224c",
    description: "‘사랑과 축복을 전하는 말’을 키 메시지로, 한 해의 마무리와 새로운 해의 시작을 축복하는 길상 기프트를 기획했습니다. 장수, 부귀, 다산, 평안 등 인간의 간절한 바람을 담은 한국의 길상무늬를 현대적으로 재해석하여 그래픽을 개발했습니다. 오래도록 건강하게 살며 복을 누리기를 바라는 마음을 담은 ‘수복(壽福)’과 복을 불러온다는 의미를 지닌 엽전의 형태를 주요 그래픽 모티브로 활용했습니다.\n길상을 일상 어디에서나 함께할 수 있는 실용적인 노트에 담아냈습니다.\n사랑하는 사람에게 오래도록 간직할 염원과 축복을 선물하세요.",
    images: ["assets/images/works/03-2.jpg", "assets/images/works/03-1.jpg", "assets/images/works/03-3.jpg", "assets/images/works/03-4.jpg", "assets/images/works/03-5.jpg"]
  },
  // 04
  {
    title: "칭찬합니다, 수고했습니다. Ver1.",
    artist: "hrirane 해린",
    instagram: "giftuideas_design",
    color: "#109b52",
    description: "Concept\n크리스마스, 연말이 다가오면서 한 해를 무사히 잘 보낸 그대에게 편지를 선물합니다.\n\n크리스마스를 기다리며 세는 24일의 시간과 한 해를 의미하는 오직 24개의 칸안에 글자를 눌러담아 편지를 완성할 수 있어요.\n\nHow to\n크리스마스 트리를 옛날 포도알로 표현하고자 칭찬 스티커 판 형태와 결합한 디자인입니다.\n질감 및 분위기는 패치워크의 느낌 혹은 빈티지한 컬러감과 함께 하고자 합니다.",
    images: ["assets/images/works/04-1.jpg", "assets/images/works/04-2.jpg", "assets/images/works/04-3.jpg"]
  },
  // 05
  {
    title: "칭찬합니다, 수고했습니다. Ver2.",
    artist: "hrirane 해린",
    instagram: "giftuideas_design",
    color: "#109b52",
    shape: "diamond", // Ver1(4번)과 같은 색이라 모양으로 구분
    description: "Concept\n크리스마스, 연말이 다가오면서 한 해를 무사히 잘 보낸 그대에게 편지를 선물합니다.\n\n크리스마스를 기다리며 세는 24일의 시간과 한 해를 의미하는 오직 24개의 칸안에 글자를 눌러담아 편지를 완성할 수 있어요.\n\nHow to\n크리스마스 트리를 옛날 포도알로 표현하고자 칭찬 스티커 판 형태와 결합한 디자인입니다.\n질감 및 분위기는 패치워크의 느낌 혹은 빈티지한 컬러감과 함께 하고자 합니다.",
    images: ["assets/images/works/05-1.jpg"]
  },
  // 06 — 색 요청: 흰색·빨강·노랑·초록 → 흰색이 바깥이면 흰 배경에 묻혀서 빨강을 바깥에, 흰색은 가운데에
  {
    title: "예수님생일추카포카",
    artist: "JH",
    color: ["#FF0000", "#04FF00", "#FBFB65", "#FFFFFF"],
    description: "예수님의 2026번째 생일을 진심으로 축하드리며...",
    images: ["assets/images/works/06-1.jpg"]
  },
  // 07
  {
    title: "메리 크리스마스!",
    artist: "지원",
    instagram: "__ojiwon",
    color: "#D2F477",
    description: "예수님 생일카드 a.k.a. 크리스마스 카드를 제작하였습니다. 트리 같기도, 생일고깔모자 같기도 한 삼각형의 카드는 꼭꼭 눌러접으면 편지봉투 모양으로 만들 수 있습니다.",
    images: ["assets/images/works/07-1.png", "assets/images/works/07-2.png", "assets/images/works/07-3.png"]
  },
  // 08
  {
    title: "How to enjoy Christmas",
    artist: "이송민",
    category: "Video & Graphic",
    instagram: ["sooooongmin", "eesoworks"],
    color: "#910519",
    description: "일상에서 쉽게 접할 수 있는 영수증을 모티브로, 크리스마스를 즐겁게 보내는 방법을 그래픽으로 풀어낸 카드입니다.\n\n포근한 잠옷 입기, 눈이 오기를 기다리기, 사랑하는 사람에게 마음을 전하기 등 크리스마스를 특별하게 만들어 줄 15가지 방법에 각각 가격을 매겨 하나의 영수증으로 구성했습니다.\n\n돈으로 살 수 없는 순간들에 가격을 매기는 유쾌한 상상을 통해, 일상 속 작은 행복의 가치를 담아내고자 했습니다.",
    video: "assets/videos/08.mp4",
    images: ["assets/images/works/08-1.png"], // 영상 아래에 나오고, 공유·카드에는 이 사진이 쓰여요
  },
  // 09 — 색 요청: 회색 느낌 → 트리(진한 회색) 위에서 보이게 밝은 은회색
  {
    title: "The Crystallography of Emotions",
    artist: "Yoonji",
    size: 0.6, // 목록 썸네일 작게
    instagram: "oh0cre8club",
    color: "#b8bcc2",
    description: "크리스마스는 흔히 기쁨과 행복으로 표현되지만, 모든 사람이 크리스마스에 긍정적인 감정만을 느끼는 것은 아닙니다. 누군가에게는 희망과 기쁨이, 또 다른 누군가에게는 그리움이나 외로움, 공허함과 불안이 함께하는 날일 수 있습니다.\n\n이러한 다양한 감정이 물리적인 형태를 가진다면 어떤 모습일지 상상하며, 여섯 가지 감정을 각각의 결정으로 시각화했습니다. 감정의 특성을 결정의 형태와 구조에 반영하고, 질량과 경도, 투명도 등의 가상 물성을 부여하여 오래된 결정학 도감과 연구 기록의 형식으로 표현했습니다.\n\n긍정적인 감정뿐만 아니라 부정적인 감정 역시 저마다의 형태와 아름다움을 지니고 있으며, 크리스마스를 이루는 자연스러운 감정의 일부라는 이야기를 담고자 했습니다.",
    images: ["assets/images/works/09-1.jpg", "assets/images/works/09-2.png"]
  },
  // 10
  {
    title: "Please Put the Gift in Here!",
    artist: "Ohoooh",
    size: 0.6, // 목록 썸네일 작게
    color: ["#AEDBCD", "#FFF0A8"], // 바깥 민트(선물 넣는 주머니) · 안쪽 밝은 노랑
    shape: ["square", "circle"],   // 민트 네모 안에 노랑 동그라미
    description: "트리, 리스, 굴뚝은 크리스마스를 대표하는 모티프입니다. 이 세 가지 요소를 익살스럽게 표현했습니다. 그중에서도 요즘은 보기 어려운 굴뚝에 집중해, 굴뚝이 막혀 선물을 두고 가지 못한 산타가 메모를 남긴 재미있는 상황을 그렸습니다.\n\n크리스마스에는 무엇이든 선물이 될 수 있습니다. Joy, Happiness, Pleasure, etc.\n어떤 선물이든 굴뚝으로 넣어 주세요!",
    images: ["assets/images/works/10-1.jpg", "assets/images/works/10-3.jpg", "assets/images/works/10-2.jpg", "assets/images/works/10-4.jpg", "assets/images/works/10-5.jpg"], // 10-1 = 썸네일, 2·3번째 순서 바꿈
  },
  // 11 — 설명 순서대로 Pattern(11-2) / Stitch(11-3) / Crayon(11-1)
  {
    title: "Three Textures of Christmas",
    artist: "은영",
    size: 0.8, // 목록 썸네일 — 12번과 같은 크기
    color: ["#F4A6BA", "#719BC3"], // 바깥 밝은 핑크(크레용 트리) · 안쪽 파랑
    shape: "diamond",
    instagram: "ijjiljji",
    description: "포토샵과 일러스트레이터를 활용하여 서로 다른 표현 방식의 세 가지 비주얼을 제작했습니다. 각 작업은 동일한 주제를 다양한 스타일로 해석하며, 툴의 특성과 표현 기법을 적극적으로 활용해 완성했습니다.\n\nPattern / Stitch / Crayon\n\nSize : 100*140 mm",
    images: ["assets/images/works/11-2.jpg", "assets/images/works/11-3.jpg", "assets/images/works/11-1.jpg"],
  },
  // 12 — 시트 12-24 제출
  {
    title: "크리스마스의 궤적",
    artist: "김지원",
    size: 0.8, // 목록 썸네일 — 11번과 같은 크기
    instagram: "jjw_0010",
    color: ["#FF1493", "#FFFFFF"], // 바깥 진한 핫핑크(색 요청: 핫핑쿠) · 안쪽 흰색
    shape: ["square", "diamond"],  // 핫핑크 네모 안에 흰 마름모
    description: "매년 크리스마스이브가 찾아오면 밤하늘에는 수많은 별빛과 함께 특별한 궤적이 그려집니다.\n\n크리스마스의 밤하늘을 가로지르는 루돌프의 여정을 상상하며, 점과 선, 별빛을 활용해 하나의 장면으로 구성했습니다. 반복되는 도트 패턴은 루돌프의 형태를 이루는 동시에 밤하늘의 반짝이는 빛을 표현하며, 자유롭게 흐르는 궤적은 선물을 전하러 떠나는 루돌프의 움직임을 나타냅니다.\n\n어두운 밤에도 누군가에게 작은 빛이 되어주는 루돌프처럼, 이 엽서가 소중한 사람들에게 따뜻한 마음과 반짝이는 순간을 전하기를 바랍니다.",
    images: ["assets/images/works/12-1.jpg"],
  },
  // 13 — 시트에 같은 작품이 두 번 제출돼서(제목만 다름) 하나만 넣음. 인터랙티브 웹
  {
    title: "The Weight of Light / 빛의 무게",
    artist: "INDEGOAID",
    instagram: "indegoaid",
    category: "Interactive Web",
    color: "#B68B43", // 앤틱 골드
    shape: "diamond",
    description: "빛은 손으로 만질 수 없지만, 빛을 밝힌 밀랍은 녹고 굳으며 그 순간의 흔적을 남깁니다. 베들레헴의 별을 모티프로, 가상의 밀랍이 시간과 중력에 따라 입체적인 별의 형태를 이루는 과정을 구현했습니다. 관람자는 밀랍의 점도와 방울의 크기, 재질과 색을 조절하고 표면을 직접 조각하며 저마다 다른 별을 완성할 수 있습니다. 손에 잡히지 않는 빛을 물질의 형태로 기억하는 작업입니다.",
    site: "sites/13/index.html", // 작가가 준 HTML 한 파일 (외부 연결·저장 없음 확인)
    images: ["assets/images/works/13-1.jpg"], // 썸네일
  },
  // 14
  {
    title: "Endless Cake",
    artist: "Lynn",
    color: "#D4FFF2", // 작가 민트(#DEFCF2)에서 명도 아주 살짝↓ 채도 최대
    shape: "square",
    corner: "tr", // 목록 썸네일에서 장식을 오른쪽 위에
    description: "크리스마스\n모두가 모두의 행복을 비는 모두의 생일같은 날이 된 것은 아닐까?\n\n우리의 많은 크리스마스 케이크는\n사실 아기 예수의 것은 전혀 아니었지\n우리는 기꺼이 우리를 위해 케이크를 고르고 초를 불었어\n\n어떻게 지내고 있어?\n올해도 한 조각 나눠먹고 우리를 축하하고 싶어\n\n[구성]\n100X150mm\n표지 + 영원히 이을 수 있는 조각 케이크 카드",
    images: [
      "assets/images/works/14-1.jpg",
      "assets/images/works/14-2.jpg",
      "assets/images/works/14-3.jpg",
      "assets/images/works/14-4.jpg",
      "assets/images/works/14-5.jpg",
      "assets/images/works/14-6.jpg",
    ],
  },
  // 15 — 인터랙티브 웹. 작가가 보낸 mystery-santa 폴더를 그대로 sites/15/ 에 (안쪽 경로·파일 이름 그대로 — 작가 요청). 외부 연결·저장 없음 확인
  {
    title: "Mystery Santa (미스터리 산타)",
    artist: "EUIJIN",
    category: "Interactive Web",
    color: ["#6D000A", "#00372A"], // 버건디 + 그린
    description: "스노우맨이 들려주는 특별한 일화를 시작으로, 소중한 순간들을 하나씩 모아 크리스마스 트리를 밝히는 인터랙티브 웹디자인 작품입니다.\n\n미스터리 산타가 친구에게 목도리를 둘러주었던 것처럼, 작은 배려와 다정함이 모여 누군가의 겨울을 따뜻하게 녹여줄 수 있다는 메시지를 담았습니다.\n\n여러분의 겨울에도 작은 온기가 전해지길 바라며,\n즐거운 관람 되세요!",
    site: "sites/15/index.html",
    images: [1, 2, 3, 4, 5, 6].map(n => `assets/images/works/15-${n}.jpg`), // 작가가 준 개별 컷 순서대로 (첫 장이 썸네일)
  },
];

// 대표 이미지 (목록·카드 우표·공유 이미지) — thumb 가 있으면 그것, 없으면 images 첫 장
const thumbOf = w => w.thumb || (w.images && w.images[0]) || "";

// 작품 종류 — 안 적으면 Graphic
const categoryOf = w => w.category || "Graphic";
