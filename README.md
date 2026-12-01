# The Materiality of Christmas

크리스마스 전시 웹페이지.

## 파일 구조

```
index.html          메인 — 표지(트리 + 유리 글자 + 색 도형) + 작품 목록(씰 시트)
work.html           작품 상세 — work.html?id=1 처럼 번호로 열어요

data/works.js       ✏️ 작품 정보 (제목·작가·설명·이미지). 작품을 추가/수정할 땐 여기만
assets/images/      작품 이미지 + 표지 트리 사진(tree.webp)
assets/title.svg    타이틀 그래픽 (지금은 안 씀)

css/common.css      모든 페이지 공통 — 색·폰트·선 색(:root), 헤더
css/main.css        메인 페이지 전용
css/work.css        상세 페이지 전용

js/background.js    공통 배경 — 흑백 그라데이션 + 자글자글 점 (점 크기·간격·속도는 맨 위 BG)
js/header.js        공통 헤더 (메뉴는 여기서 수정)
js/footer.js        공통 푸터 (문구는 여기서 수정)
js/sparkle.js       공통 마우스 효과 — 트리 포인터 + 네모 가루 (색·양·크기는 맨 위 SPARKLE)
js/main.js          메인 페이지 동작 — 유리 글자, 트리 위 색 도형, 작품 카드, 씰 천공
js/work.js          상세 페이지 동작
```

## 자주 바꾸는 곳

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 작품 추가·수정 | `data/works.js` |
| 배경색·글자색·선 색·폰트 | `css/common.css` 맨 위 `:root` |
| 헤더 메뉴 | `js/header.js` |
| 썸네일 흐림 켜기/끄기 | `js/main.js`의 `THUMB_BLUR` |
| 트리 위 색 도형 (개수·크기·색) | `js/main.js`의 `PARTICLES` |
| 색 도형이 놓이는 트리 영역 (트리 사진을 바꾸면) | `js/main.js`의 `TREE_IMG`, `TREE_AREA` |
| 씰 천공 구멍 (크기·간격·색) | `js/main.js`의 `PERF` |
| 마우스 포인터·가루 | `js/sparkle.js` 맨 위 `SPARKLE` |
| 배경 점 (크기·간격·속도) | `js/background.js` 맨 위 `BG` |
| 카드 길이 | `css/main.css`의 `.card` `aspect-ratio` |

## 배포 (Cloudflare)

주소: https://wwmerrychristmas.oin0ojy.workers.dev

프로젝트 폴더에서 아래 한 줄이면 같은 주소에 덮어써요.

```
npx wrangler deploy
```

- 설정은 `wrangler.jsonc`, 올리지 않을 파일 목록은 `.assetsignore`에 있어요.
- 처음 쓰는 컴퓨터라면 `npx wrangler login`을 먼저 해요.
