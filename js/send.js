// ── 카드 쓰기 페이지(send.html) ──
// send.html?w=작품번호 로 열어요 (받은 카드에서 답장할 땐 #to=이름 이 미리 채워져요 — 예전 ?to= 도 돼요).
// 쓰는 대로 오른쪽 편지에 바로 보이고, "Make a card"를 누르면 카드 링크가 만들어져요.

const params = new URLSearchParams(location.search);
const wi = workIndex(params.get("w"));
const form = document.getElementById("cardForm");
const result = document.querySelector(".result");
const makeBtn = form.querySelector(".make");
const count = form.querySelector(".count");
const page = document.getElementById("sendPage");
const linkBox = result.querySelector(".link");

document.title = `Send “${works[wi].title}” — The Materiality of Christmas`;
document.querySelector(".work-name").textContent = works[wi].title;
document.querySelector(".work-artist").textContent = works[wi].artist;

// 글자 수 제한
form.to.maxLength = form.from.maxLength = CARD_LIMIT.name;
form.m.maxLength = CARD_LIMIT.message;
// 답장할 사람 이름: # 뒤(서버로 안 가요) 또는 예전 방식 ? 뒤 → 채우고 나면 주소에서 지워요
const replyTo = new URLSearchParams(location.hash.slice(1)).get("to") || params.get("to");
if (replyTo) {
  form.to.value = cut(replyTo, CARD_LIMIT.name);
  params.delete("to");
  history.replaceState(null, "", location.pathname + (String(params) ? `?${params}` : ""));
}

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
// 폰을 가로·세로로 돌리면 한 줄에 들어가는 글자가 달라져서 다시 맞춰요 (주소창이 들어갔다 나올 때는 폭이 그대로라 안 해요)
let lastW = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; autosize(); } });

// 글자 수 제한까지만 — 아이폰 한글 입력은 가끔 한 글자 넘쳐서, 받는 쪽에서 잘리기 전에 여기서 맞춰요
// (글자 단위로 잘라서 이모지가 반쪽 나지 않게)
function cut(text, max) { const chars = [...text]; return chars.length > max ? chars.slice(0, max).join("") : text; }
let date = todayISO(); // 편지에 보이는 날짜 = 카드에 저장되는 날짜 (만들 때 한 번 더 맞춰요)
const values = () => ({
  to: cut(form.to.value.trim(), CARD_LIMIT.name),
  m: cut(form.m.value.trim(), CARD_LIMIT.message),
  from: cut(form.from.value.trim(), CARD_LIMIT.name),
  t: date,
});
function update() {
  date = todayISO();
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
  update(); // 날짜를 지금으로 맞추고(자정 넘김) 편지에 보이는 것과 링크 내용을 똑같이
  if (makeBtn.disabled) return;
  // 카드 내용은 주소의 # 뒤에 넣어요 — # 뒤는 브라우저 안에만 있고 서버(우리·카톡 미리보기 등)로는 안 보내져요
  cardUrl = new URL(`card.html#d=${encodeCard({ w: wi + 1, ...values() })}`, location.href).href;
  linkBox.textContent = cardUrl;
  linkBox.classList.remove("full");
  result.querySelector(".open").href = cardUrl;
  form.hidden = true;
  result.hidden = false;
  page.classList.add("made"); // 휴대폰: 다 만들면 완성된 편지를 보여줘요
  track("Card Made", { work_no: wi + 1 });
});
result.querySelector(".edit").addEventListener("click", () => { result.hidden = true; form.hidden = false; page.classList.remove("made"); autosize(); });

// 링크 복사
const copyBtn = result.querySelector(".copy");
// 예전 방식 복사 — 새 방식(clipboard)이 막힌 앱 안 브라우저(카톡·인스타 등)용
function oldCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; // 16px: 아이폰이 화면을 확대하지 않게
  document.body.appendChild(ta);
  ta.select(); ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  ta.remove();
  return ok;
}
async function copyLink() {
  let ok = false;
  try { await navigator.clipboard.writeText(cardUrl); ok = true; } catch { ok = oldCopy(cardUrl); }
  if (ok) copyBtn.textContent = "Copied!";
  else {
    // 둘 다 막혔을 때: 링크를 끝까지 다 보여주고 선택해 둬요 → 길게 눌러 직접 복사
    linkBox.classList.add("full");
    const range = document.createRange();
    range.selectNodeContents(linkBox);
    getSelection().removeAllRanges(); getSelection().addRange(range);
    copyBtn.textContent = "Selected — copy it";
  }
  setTimeout(() => { copyBtn.textContent = "Copy link"; }, 2000);
}
copyBtn.addEventListener("click", () => {
  copyLink();
  track("Card Link Copied", { work_no: wi + 1 });
});

// 휴대폰 공유 창 (카톡·인스타 DM 등) — 지원하는 브라우저에서만 버튼이 보여요
const shareBtn = result.querySelector(".share");
if (navigator.share) {
  shareBtn.hidden = false;
  shareBtn.addEventListener("click", () => {
    navigator.share({ title: "A card for you", text: `To. ${values().to} — a Christmas card is waiting for you.`, url: cardUrl })
      .catch(err => { if (!err || err.name !== "AbortError") copyLink(); }); // 직접 취소한 게 아니라 실패했으면 → 링크 복사로
    track("Card Shared", { work_no: wi + 1 });
  });
}
