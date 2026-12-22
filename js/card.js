// ── 받은 카드 페이지(card.html) ── 편지를 바로 보여줘요
// 주소 card.html#d=... 의 d 안에 카드 내용이 들어 있어요 (만드는 법은 js/letter.js 의 encodeCard).
// # 뒤는 서버로 안 보내져서, 편지 내용이 우리 서버·카톡 미리보기 서버 어디에도 안 남아요.
// 예전에 만든 card.html?d=... 링크도 그대로 열려요 (열면 주소를 # 방식으로 바꿔 둬요).
// 지금은 서버 없이 링크 안에 메시지를 넣는 방식 — 나중에 서버를 붙이면 짧은 링크로 바뀌어도 화면은 그대로예요.

// 🧪 내 컴퓨터에서 링크 없이 열었을 때만 보여줄 예시 카드 (디자인 확인용 — 실제 사이트에서는 안 나와요)
const DEMO_CARD = {
  w: 1, to: "Minji", from: "Yunji",
  m: "Merry Christmas!\nI saw this piece and thought of you right away. Hope your winter is warm and slow.",
};
const isLocal = location.protocol === "file:" ||
  /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);

const page = document.getElementById("cardPage");
const oldD = new URLSearchParams(location.search).get("d"); // 예전 방식 링크
const d = new URLSearchParams(location.hash.slice(1)).get("d") || oldD;
if (oldD) { // 주소창·방문 기록에서 ?d= 만 빼고 (다른 ? 정보는 그대로) # 뒤로 옮겨요
  const u = new URL(location.href);
  u.searchParams.delete("d");
  u.hash = `d=${d}`; // 화면에 보여주는 그 카드로
  history.replaceState(null, "", u.href);
}
const decoded = d ? decodeCard(d) : null;
// 제대로 된 카드인지 확인 — 링크가 잘리거나 일부만 복사되면 내용을 못 읽어요
const isCard = c => c && typeof c === "object" && typeof c.m === "string";
// 링크는 누구나 손으로 고칠 수 있어서, 받은 글은 글자로만 · 정해진 길이까지만 써요
const clean = (v, max) => (typeof v === "string" ? v : "").slice(0, max);
const card = isCard(decoded)
  ? { w: decoded.w, to: clean(decoded.to, CARD_LIMIT.name), from: clean(decoded.from, CARD_LIMIT.name), m: clean(decoded.m, CARD_LIMIT.message),
      t: isISODate(decoded.t) ? decoded.t : "" } // 쓴 날짜 — 날짜 모양일 때만
  : (!d && isLocal ? DEMO_CARD : null);

if (card) showCard(card);
else showBroken();

// 같은 탭에서 다른 카드 링크를 열면 # 뒤만 바뀌어서 페이지가 다시 안 불려요 → 직접 다시 불러서 새 카드를 보여줘요
addEventListener("hashchange", () => location.reload());

function showCard(card) {
  const wi = workIndex(card.w);
  const letter = buildLetter(wi);
  letter.fill(card);
  // 답장: 이 카드를 보낸 사람이 받는 사람으로 미리 채워진 쓰기 페이지
  // 이름은 # 뒤에 넣어요 — ? 뒤에 넣으면 서버로 이름이 가요
  const reply = `w=${wi + 1}` + (card.from ? `#${new URLSearchParams({ to: card.from })}` : "");

  page.innerHTML = `
    <div class="stage"></div>
    <nav class="after">
      <a href="work.html?id=${wi + 1}">See the work <span class="chev" aria-hidden="true"></span></a>
      <a href="send.html?${reply}">Send one back <span class="chev" aria-hidden="true"></span></a>
    </nav>`;
  page.querySelector(".stage").appendChild(letter.el);
  if (card !== DEMO_CARD) track("Card Opened", { work_no: wi + 1 });
}

// 카드를 못 읽을 때 — 가짜 카드 대신 안내를 보여줘요
function showBroken() {
  document.title = "Card not found — The Materiality of Christmas";
  track("Card Broken");
  page.innerHTML = `
    <div class="stage">
      <div class="letter card-broken">
        <p class="t">카드를 열 수 없어요</p>
        <p>링크가 중간에 잘렸거나 일부만 복사된 것 같아요.<br>보낸 사람에게 링크를 다시 받아 보세요.</p>
      </div>
    </div>
    <nav class="after">
      <a href="index.html">See the exhibition <span class="chev" aria-hidden="true"></span></a>
    </nav>`;
}
