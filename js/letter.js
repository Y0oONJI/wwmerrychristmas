// ── 편지(씰 카드) ── 받는 카드 페이지(card.html)와 쓰기 페이지(send.html)가 같이 써요.
// data/works.js, js/ornament.js 다음에 불러와요.

const SEAL_LABEL = "X-MAS 2026"; // 편지 위에 찍히는 문구
const CARD_LIMIT = { name: 20, message: 200 }; // 이름·메시지 최대 글자 수

// 링크 안의 글자 ↔ 카드 내용 바꾸기 (한글도 깨지지 않게)
// 카드 내용 = { w: 작품 번호, to: 받는 사람, from: 보내는 사람, m: 메시지 }
function encodeCard(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeCard(str) {
  try {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
  } catch { return null; }
}

// 작품 번호(1부터) → 0부터 세는 순서 (이상한 번호면 1번으로)
const workIndex = n => Math.min(Math.max(1, parseInt(n, 10) || 1), works.length) - 1;

// 편지 한 장 만들기 — 작품 wi 의 우표 + 받는 사람 / 메시지 / 보내는 사람 칸
// 돌려주는 것: { el: 편지, fill({to, m, from}): 글 채우기, ornament: 장식 }
function buildLetter(wi) {
  const work = works[wi];
  const el = document.createElement("article");
  el.className = "letter";
  // 우표: 가장자리 구멍 + 미색 회색 바탕 안에 작품 사진 → 제목 · 작가 + 오른쪽 아래 번호 (모양은 css/card.css 의 .stamp-body)
  el.innerHTML = `
    <div class="letter-top"><span></span></div>
    <figure class="stamp">
      <div class="stamp-edge"><div class="stamp-body">
        <div class="stamp-img"></div>
        <figcaption class="stamp-caption"><span class="t"></span><span class="a"></span><span class="n"></span></figcaption>
      </div></div>
      <span class="stamp-ornament"></span>
    </figure>
    <p class="to"></p>
    <p class="msg"></p>
    <p class="from"></p>`;
  const $ = sel => el.querySelector(sel);
  // 글은 전부 textContent 로 넣어요 (누가 이상한 글자를 넣어도 화면이 깨지지 않게)
  $(".letter-top span").textContent = SEAL_LABEL;
  $(".stamp-caption .t").textContent = work.title;
  $(".stamp-caption .a").textContent = work.artist;
  $(".stamp-caption .n").textContent = String(wi + 1).padStart(2, "0");
  const ornament = makeOrnamentShape(wi); // 트리에 달린 것과 같은 장식
  $(".stamp-ornament").appendChild(ornament);

  // 작품 사진은 원래 비율 그대로 (없으면 빈 칸)
  if (work.images[0]) {
    const img = new Image();
    img.src = work.images[0];
    img.alt = work.title;
    $(".stamp-img").appendChild(img);
  } else $(".stamp-img").classList.add("empty");

  const fill = ({ to, m, from }) => {
    $(".to").textContent = `To. ${to || "you"},`;
    $(".msg").textContent = m || "";
    $(".from").textContent = `From. ${from || "someone"}`;
  };
  return { el, fill, ornament };
}
