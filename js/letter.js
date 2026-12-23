// ── 편지(씰 카드) ── 받는 카드 페이지(card.html)와 쓰기 페이지(send.html)가 같이 써요.
// data/works.js, js/ornament.js 다음에 불러와요.

const SEAL_LABEL = "X-MAS 2026"; // 소인(동그란 도장)에 찍히는 문구

// ── 소인 ── 우표 위에 겹쳐 찍는 동그란 도장. 둘레를 따라 글자가 돌아요.
// 편지(아래 postmarkSVG)와 공유 이미지(js/share.js 의 drawPostmark)가 같은 모양을 그려요.
const POSTMARK = {
  ring: `THE MATERIALITY OF CHRISTMAS · ${SEAL_LABEL} ·\u00a0`, // 둘레 글자 (끝의 · 가 처음과 이어져요 — 끝 칸은 안 지워지는 띄어쓰기)
};
let postmarkCount = 0; // 한 페이지에 편지가 여러 장이어도 글자 길(id)이 겹치지 않게
// 진짜 소인처럼: 바깥 테두리 · 둘레 글자 · 안쪽 테두리 · 가운데 날짜(쓴 날). 날짜는 fill() 이 채워요
function postmarkSVG() {
  const R = 37, C = 2 * Math.PI * R; // 글자가 도는 원 (반지름 · 둘레)
  const id = `pm-ring-${++postmarkCount}`;
  return `
    <svg class="postmark" viewBox="0 0 100 100" aria-hidden="true">
      <defs><path id="${id}" d="M50 ${50 - R} a${R} ${R} 0 1 1 0 ${R * 2} a${R} ${R} 0 1 1 0 ${-R * 2}"/></defs>
      <circle class="pm-line" cx="50" cy="50" r="47"/>
      <circle class="pm-line" cx="50" cy="50" r="29"/>
      <text class="pm-ring"><textPath href="#${id}" textLength="${C.toFixed(1)}" lengthAdjust="spacing">${POSTMARK.ring}</textPath></text>
      <text class="pm-day" x="50" y="47" text-anchor="middle"></text>
      <text class="pm-year" x="50" y="61" text-anchor="middle"></text>
    </svg>`;
}
// 소인 옆으로 길게 그어지는 물결 줄 (우표를 '썼다'는 표시 — 진짜 우편물처럼)
function cancelSVG() {
  const lines = [8, 18, 28, 38, 48].map(y => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 200; x += 20) d += ` q5 -4 10 0 t10 0`;
    return `<path d="${d}"/>`;
  }).join("");
  return `<svg class="cancel" viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`;
}
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const CARD_LIMIT = { name: 5, message: 200 }; // 이름·메시지 최대 글자 수 (이름은 편지 한 줄에 딱 맞게 5글자)

// 글자 수 세기·자르기 — 보내는 쪽과 받는 쪽이 똑같이 '눈에 보이는 글자' 단위로
// 🇰🇷 국기 · 👨‍👩‍👧 가족 · 피부색 이모지처럼 여러 조각이 합쳐진 것도 한 글자로 세고, 반쪽으로 안 잘라요.
// 맥에서 복사한 한글은 자음·모음이 따로 들어와 있을 때가 있어서(NFD) 먼저 한 글자로 합쳐요(NFC)
const graphemeSeg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ko", { granularity: "grapheme" }) : null;
const graphemes = text => {
  const t = text.normalize("NFC");
  return graphemeSeg ? Array.from(graphemeSeg.segment(t), s => s.segment) : [...t]; // 아주 옛날 브라우저는 조금 덜 정확하게
};
const charCount = text => graphemes(text).length;
const cutChars = (text, max) => { const g = graphemes(text); return g.length > max ? g.slice(0, max).join("") : text.normalize("NFC"); };

// 링크 안의 글자 ↔ 카드 내용 바꾸기 (한글도 깨지지 않게)
// 카드 내용 = { w: 작품 번호, to: 받는 사람, from: 보내는 사람, m: 메시지, t: 쓴 날짜 "2026-12-21" }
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

// 쓴 날짜 — 카드에는 "2026-12-21" 로 담고, 편지에는 "2026. 12. 21" 로 보여줘요
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// 날짜 모양 + 달력에 진짜 있는 날인지까지 (링크를 손으로 고쳐 "2026-13-40" · "2026-02-31" 같은 게 들어와도 소인이 깨지지 않게)
const isISODate = t => {
  const m = typeof t === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return false;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const date = new Date(y, mo - 1, d);                // 없는 날이면 다음 달로 넘어가서 숫자가 달라져요
  return y >= 2020 && y <= 2100 && date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;
};
const formatDate = t => (isISODate(t) ? t.replace(/-/g, ". ") : "");

// 작품 번호(1부터) → 0부터 세는 순서 (이상한 번호면 1번으로)
const workIndex = n => Math.min(Math.max(1, parseInt(n, 10) || 1), works.length) - 1;

// 편지 한 장 만들기 — 작품 wi 의 우표 + 받는 사람 / 메시지 / 보내는 사람 칸
// 돌려주는 것: { el: 편지, fill({to, m, from, t}): 글 채우기, ornament: 장식 }
// 통계 파일(js/analytics.js)이 광고 차단 앱에 막혀도 버튼·카드가 멈추지 않게 — 그땐 아무것도 안 하는 track 으로
if (typeof window.track !== "function") window.track = () => {};

function buildLetter(wi) {
  const work = works[wi];
  const el = document.createElement("article");
  el.className = "letter";
  // 우표: 가장자리 구멍 + 미색 회색 바탕 안에 작품 사진 → 제목 · 작가 + 오른쪽 아래 번호 (모양은 css/card.css 의 .stamp-body)
  // 위쪽: 왼쪽엔 엽서처럼 전시 정보 · 쓴 날짜, 오른쪽 구석엔 우표가 살짝 기울어 붙어 있고 소인 · 물결 줄이 찍혀요
  el.innerHTML = `
    <header class="letter-head">
      <div class="letter-info">
        <p class="li-title">The Materiality<br>of Christmas</p>
        <p class="li-meta"><span class="li-no"></span><span class="letter-date"></span></p>
      </div>
      <figure class="stamp">
        <div class="stamp-edge"><span class="stamp-paper" aria-hidden="true"></span><div class="stamp-body">
          <div class="stamp-img"></div>
          <figcaption class="stamp-caption"><span class="t"></span><span class="a"></span><span class="n"></span></figcaption>
        </div></div>
        <span class="stamp-ornament"></span>
        ${cancelSVG()}
        ${postmarkSVG()}
      </figure>
    </header>
    <p class="to"></p>
    <p class="msg"></p>
    <p class="from"></p>`;
  const $ = sel => el.querySelector(sel);
  // 글은 전부 textContent 로 넣어요 (누가 이상한 글자를 넣어도 화면이 깨지지 않게)
  $(".stamp-caption .t").textContent = work.title;
  $(".stamp-caption .a").textContent = work.artist;
  $(".stamp-caption .n").textContent = String(wi + 1).padStart(2, "0");
  $(".li-no").textContent = `No. ${String(wi + 1).padStart(2, "0")}`;
  const ornament = makeOrnamentShape(wi); // 트리에 달린 것과 같은 장식
  $(".stamp-ornament").appendChild(ornament);

  // 작품 사진은 원래 비율 그대로 (없으면 빈 칸)
  if (work.images[0]) {
    const img = new Image();
    img.src = work.images[0];
    img.alt = work.title;
    $(".stamp-img").appendChild(img);
  } else $(".stamp-img").classList.add("empty");

  // 채울 칸을 미리 잡아둬요 — 휴대폰 쓰기 화면은 편지 위쪽만 떼어 다른 곳에 붙여서, 나중에 찾으면 못 찾아요
  const box = { date: $(".letter-date"), day: $(".pm-day"), year: $(".pm-year"), to: $(".to"), msg: $(".msg"), from: $(".from") };
  const fill = ({ to, m, from, t }) => {
    box.date.textContent = formatDate(t); // 쓴 날짜 (예전 카드엔 없어서 빈 칸)
    // 소인 가운데: "22 DEC" / "2026" (날짜가 없는 예전 카드는 X-MAS)
    const [y, mo, d] = isISODate(t) ? t.split("-") : [];
    box.day.textContent = y ? `${+d} ${MONTHS[+mo - 1]}` : "X-MAS";
    box.year.textContent = y || "";
    box.to.textContent = `To. ${to || "you"},`;
    box.msg.textContent = m || "";
    box.from.textContent = `From. ${from || "someone"}`;
  };
  return { el, fill, ornament };
}
