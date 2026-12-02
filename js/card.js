// ── 받은 카드 페이지(card.html) ── 편지를 바로 보여줘요
// 주소 card.html?d=... 의 d 안에 카드 내용이 들어 있어요 (만드는 법은 js/letter.js 의 encodeCard).
// 지금은 서버 없이 링크 안에 메시지를 넣는 방식 — 나중에 서버를 붙이면 짧은 링크로 바뀌어도 화면은 그대로예요.

// 🧪 링크 없이 열었을 때 보여줄 예시 카드 (테스트용)
const DEMO_CARD = {
  w: 1, to: "Minji", from: "Yunji",
  m: "Merry Christmas!\nI saw this piece and thought of you right away. Hope your winter is warm and slow.",
};

const page = document.getElementById("cardPage");
const card = decodeCard(new URLSearchParams(location.search).get("d") || "") || DEMO_CARD;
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
