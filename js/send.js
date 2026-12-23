// ── 카드 쓰기 페이지(send.html) ──
// send.html?w=작품번호 로 열어요. 받은 카드의 "나도 카드 보내기"도 같은 작품의 빈 쓰기 화면으로 와요.
// 편지 모양 종이에 바로 쓰고, "카드 만들기"를 누르면 카드 링크와 완성된 편지가 나와요.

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

// 예전 답장 링크(?to=이름 / #to=이름)로 들어오면 이름은 안 쓰고 주소에서만 지워요 (주소창·방문 기록에 이름이 남지 않게)
if (params.has("to") || /(^|&)to=/.test(location.hash.slice(1))) {
  params.delete("to");
  history.replaceState(null, "", location.pathname + (String(params) ? `?${params}` : ""));
}

// 글자 수 제한
// 입력 칸의 maxLength 는 이모지를 두 글자로 세서 안 써요 — 대신 눈에 보이는 글자 수로 세요 (charCount: js/letter.js).
// 꽉 찬 칸에 더 쓰거나 붙여넣으면 '새로 넣은 부분'만 들어갈 만큼 잘라요 (원래 있던 글은 그대로, 커서도 제자리)
// 한글을 조합하는 중(ㅎ→하→한)에는 자르면 입력이 꼬여서, 조합이 끝난 뒤에 맞춰요
const limits = [[form.to, CARD_LIMIT.name], [form.from, CARD_LIMIT.name], [form.m, CARD_LIMIT.message]];
const lastOk = new Map(limits.map(([field]) => [field, field.value])); // 칸마다 마지막으로 괜찮았던 글
function enforceLimits() {
  for (const [field, max] of limits) {
    const now = field.value, before = lastOk.get(field);
    if (charCount(now) <= max) { lastOk.set(field, now); continue; }
    // 이전 글과 비교해서 앞·뒤로 같은 부분을 빼면 → 그 사이가 새로 넣은 부분
    let pre = 0;
    while (pre < before.length && pre < now.length && before[pre] === now[pre]) pre++;
    let suf = 0;
    while (suf < before.length - pre && suf < now.length - pre && before[before.length - 1 - suf] === now[now.length - 1 - suf]) suf++;
    // 이모지 같은 두 칸짜리 글자 한가운데서 끊기지 않게 경계를 살짝 물려요
    const isHigh = c => c >= 0xd800 && c <= 0xdbff, isLow = c => c >= 0xdc00 && c <= 0xdfff;
    if (pre > 0 && isHigh(now.charCodeAt(pre - 1))) pre--;
    if (suf > 0 && isLow(now.charCodeAt(now.length - suf))) suf--;
    const head = now.slice(0, pre), tail = now.slice(now.length - suf);
    const room = Math.max(0, max - charCount(head + tail));
    const added = cutChars(now.slice(pre, now.length - suf), room);
    field.value = head + added + tail;
    const caret = head.length + added.length;
    field.setSelectionRange(caret, caret);
    lastOk.set(field, field.value);
  }
}

// 미리보기 편지
const letter = buildLetter(wi);
document.querySelector(".preview").appendChild(letter.el);

// 편지에 바로 쓰는 화면 — 쓰는 칸 위에 전시 정보·우표를 붙여요
// 편지에 찍히는 쓴 날짜 — 페이지를 연 날이 아니라 '지금' 날짜 (밤 12시를 넘겨 쓰면 다음 날로)
const head = buildLetter(wi);
document.querySelector(".paper-head").append(head.el.querySelector(".letter-head")); // 편지 위쪽(전시 정보 · 우표)만 옮겨 붙여요
// 메시지 칸이 쓴 만큼 늘어나요 (스크롤 안 생기게)
function autosize() {
  const y = scrollY; // 잠깐 줄이는 사이 페이지가 짧아지면 화면이 위로 튀어서, 스크롤 위치를 기억해 뒀다가
  form.m.style.height = "0px"; // 한 번 줄였다가 글 높이만큼 다시 늘려요 (최소 높이는 CSS)
  form.m.style.height = `${form.m.scrollHeight + form.m.offsetHeight - form.m.clientHeight}px`; // + 밑줄 두께
  if (scrollY !== y) scrollTo(0, y); // 제자리로
}
// 폰을 가로·세로로 돌리면 한 줄에 들어가는 글자가 달라져서 다시 맞춰요 (주소창이 들어갔다 나올 때는 폭이 그대로라 안 해요)
let lastW = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; autosize(); } });
// 한글 글꼴은 쓰는 글자에 따라 조금씩 늦게 불러와져요 → 다 오면 줄바꿈이 달라질 수 있어서 다시 맞춰요
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", autosize);

// 글자 수 제한까지만 — 아이폰 한글 입력은 가끔 한 글자 넘쳐서, 받는 쪽에서 잘리기 전에 여기서 맞춰요 (cutChars: js/letter.js)
const cut = cutChars;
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
  head.fill(v);                     // 편지 위쪽(전시 정보 · 우표)의 날짜 · 소인 날짜
  count.textContent = `${charCount(v.m)} / ${CARD_LIMIT.message}`; // 실제로 보내지는 글자 수
  makeBtn.disabled = !(v.to && v.m && v.from); // 세 칸 다 써야 만들 수 있어요
  autosize();
}
form.addEventListener("input", e => { if (!e.isComposing) enforceLimits(); update(); });
form.addEventListener("compositionend", () => { enforceLimits(); update(); });
update();
// 쓰다가 자리를 비웠다 돌아오면(밤 12시를 넘겼을 수도) 날짜를 다시 맞춰요
document.addEventListener("visibilitychange", () => { if (!document.hidden && !form.hidden) update(); });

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
  page.classList.add("made"); // 다 만들면 완성된 편지를 보여줘요
  track("Card Made", { work_no: wi + 1 });
});
result.querySelector(".edit").addEventListener("click", () => { result.hidden = true; form.hidden = false; page.classList.remove("made"); autosize(); });

// 링크 복사
const copyBtn = result.querySelector(".copy");
const COPY_LABEL = "링크 복사";
let copyTimer = 0;
function setCopyLabel(text) { // 잠깐 바꿨다가 2초 뒤 원래대로 (연달아 눌러도 마지막 것 기준으로)
  copyBtn.textContent = text;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyBtn.textContent = COPY_LABEL; }, 2000);
}
// 복사가 막혔을 때: 링크를 끝까지 다 보여주고 선택해 둬요 → 길게 눌러 직접 복사
function showLinkToCopy() {
  linkBox.classList.add("full");
  const range = document.createRange();
  range.selectNodeContents(linkBox);
  getSelection().removeAllRanges(); getSelection().addRange(range);
  setCopyLabel("링크를 길게 눌러 복사해 주세요");
}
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
  if (ok) setCopyLabel("복사했어요!");
  else showLinkToCopy();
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
    navigator.share({ title: "크리스마스 카드가 도착했어요", text: `To. ${values().to} — 크리스마스 카드가 도착했어요.`, url: cardUrl })
      .then(() => track("Card Shared", { work_no: wi + 1 }))          // 실제로 공유했을 때만 기록
      .catch(err => {
        // 직접 취소(AbortError)했거나 공유 창이 이미 열려 있으면(InvalidStateError) 그냥 둬요.
        // 그 밖의 실패는 자동 복사가 막혀 있어서(누른 순간이 지나서) 바로 링크를 펼쳐 보여줘요
        if (err && (err.name === "AbortError" || err.name === "InvalidStateError")) return;
        showLinkToCopy();
      });
  });
}
