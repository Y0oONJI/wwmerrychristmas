// ── 받은 카드 페이지(card.html) ── 편지를 바로 보여줘요
// 주소 card.html?d=... 의 d 안에 카드 내용이 들어 있어요 (만드는 법은 js/letter.js 의 encodeCard).
// 지금은 서버 없이 링크 안에 메시지를 넣는 방식 — 나중에 서버를 붙이면 짧은 링크로 바뀌어도 화면은 그대로예요.

// 🧪 내 컴퓨터에서 링크 없이 열었을 때만 보여줄 예시 카드 (디자인 확인용 — 실제 사이트에서는 안 나와요)
const DEMO_CARD = {
  w: 1, to: "Minji", from: "Yunji",
  m: "Merry Christmas!\nI saw this piece and thought of you right away. Hope your winter is warm and slow.",
};
const isLocal = location.protocol === "file:" ||
  /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);

const page = document.getElementById("cardPage");
const d = new URLSearchParams(location.search).get("d");
const decoded = d ? decodeCard(d) : null;
// 제대로 된 카드인지 확인 — 링크가 잘리거나 일부만 복사되면 내용을 못 읽어요
const isCard = c => c && typeof c === "object" && typeof c.m === "string";
const card = isCard(decoded) ? decoded : (!d && isLocal ? DEMO_CARD : null);

if (card) showCard(card);
else showBroken();

function showCard(card) {
  const wi = workIndex(card.w);
  const letter = buildLetter(wi);
  letter.fill(card);
  // 답장: 이 카드를 보낸 사람이 받는 사람으로 미리 채워진 쓰기 페이지
  const reply = new URLSearchParams({ w: wi + 1, to: card.from || "" });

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
