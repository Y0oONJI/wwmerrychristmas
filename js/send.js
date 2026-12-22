// ── 카드 쓰기 페이지(send.html) ──
// send.html?w=작품번호 로 열어요 (받은 카드에서 답장할 땐 &to=이름 이 미리 채워져요).
// 쓰는 대로 오른쪽 편지에 바로 보이고, "Make a card"를 누르면 카드 링크가 만들어져요.

const params = new URLSearchParams(location.search);
const wi = workIndex(params.get("w"));
const form = document.getElementById("cardForm");
const result = document.querySelector(".result");
const makeBtn = form.querySelector(".make");
const count = form.querySelector(".count");
const page = document.getElementById("sendPage");

document.title = `Send “${works[wi].title}” — The Materiality of Christmas`;
document.querySelector(".work-name").textContent = works[wi].title;
document.querySelector(".work-artist").textContent = works[wi].artist;

// 글자 수 제한
form.to.maxLength = form.from.maxLength = CARD_LIMIT.name;
form.m.maxLength = CARD_LIMIT.message;
if (params.get("to")) form.to.value = params.get("to").slice(0, CARD_LIMIT.name);

// 미리보기 편지
const letter = buildLetter(wi);
document.querySelector(".preview").appendChild(letter.el);

// 휴대폰: 편지에 바로 쓰는 화면 — 쓰는 칸 위에 같은 우표를 붙여요 (컴퓨터에서는 CSS로 숨겨져 있어요)
// 편지에 찍히는 쓴 날짜 — 페이지를 연 날이 아니라 '지금' 날짜 (밤 12시를 넘겨 쓰면 다음 날로)
const head = buildLetter(wi);
const headDate = head.el.querySelector(".letter-date");
document.querySelector(".paper-head").append(headDate, head.el.querySelector(".stamp"));
const phone = matchMedia("(max-width: 800px)");
// 휴대폰에서는 메시지 칸이 쓴 만큼 늘어나요 (스크롤 안 생기게)
function autosize() {
  if (!phone.matches) { form.m.style.height = ""; return; }
  const y = scrollY; // 잠깐 줄이는 사이 페이지가 짧아지면 화면이 위로 튀어서, 스크롤 위치를 기억해 뒀다가
  form.m.style.height = "0px"; // 한 번 줄였다가 글 높이만큼 다시 늘려요 (최소 높이는 CSS)
  form.m.style.height = `${form.m.scrollHeight + form.m.offsetHeight - form.m.clientHeight}px`; // + 밑줄 두께
  if (scrollY !== y) scrollTo(0, y); // 제자리로
}
// 화면 크기가 바뀌면 다시 (옛날 아이폰 사파리는 addEventListener 가 없어서 addListener 로)
if (phone.addEventListener) phone.addEventListener("change", autosize); else phone.addListener(autosize);

const values = () => ({ to: form.to.value.trim(), m: form.m.value.trim(), from: form.from.value.trim(), t: todayISO() });
function update() {
  const v = values();
  letter.fill(v);
  headDate.textContent = formatDate(v.t);
  count.textContent = `${form.m.value.length} / ${CARD_LIMIT.message}`;
  makeBtn.disabled = !(v.to && v.m && v.from); // 세 칸 다 써야 만들 수 있어요
  autosize();
}
form.addEventListener("input", update);
update();

// 카드 만들기 → 링크
let cardUrl = "";
form.addEventListener("submit", e => {
  e.preventDefault();
  if (makeBtn.disabled) return;
  // 카드 내용은 주소의 # 뒤에 넣어요 — # 뒤는 브라우저 안에만 있고 서버(우리·카톡 미리보기 등)로는 안 보내져요
  cardUrl = new URL(`card.html#d=${encodeCard({ w: wi + 1, ...values() })}`, location.href).href;
  result.querySelector(".link").textContent = cardUrl;
  result.querySelector(".open").href = cardUrl;
  form.hidden = true;
  result.hidden = false;
  page.classList.add("made"); // 휴대폰: 다 만들면 완성된 편지를 보여줘요
  track("Card Made", { work_no: wi + 1 });
});
result.querySelector(".edit").addEventListener("click", () => { result.hidden = true; form.hidden = false; page.classList.remove("made"); autosize(); });

// 링크 복사
const copyBtn = result.querySelector(".copy");
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(cardUrl);
    copyBtn.textContent = "Copied!";
  } catch {
    // 복사가 막힌 브라우저: 링크 글자를 선택해둬서 직접 복사할 수 있게 하고, 그렇다고 알려줘요
    const range = document.createRange();
    range.selectNodeContents(result.querySelector(".link"));
    getSelection().removeAllRanges(); getSelection().addRange(range);
    copyBtn.textContent = "Selected — copy it";
  }
  setTimeout(() => { copyBtn.textContent = "Copy link"; }, 2000);
  track("Card Link Copied", { work_no: wi + 1 });
});

// 휴대폰 공유 창 (카톡·인스타 DM 등) — 지원하는 브라우저에서만 버튼이 보여요
const shareBtn = result.querySelector(".share");
if (navigator.share) {
  shareBtn.hidden = false;
  shareBtn.addEventListener("click", () => {
    track("Card Shared", { work_no: wi + 1 });
    navigator.share({ title: "A card for you", text: `To. ${values().to} — a Christmas card is waiting for you.`, url: cardUrl }).catch(() => {});
  });
}
