// ── 참여자 이름 (크레딧) ── 메인 페이지 맨 아래. 이름은 data/credits.js 에서 고쳐요.
// data/works.js, data/credits.js 다음에 불러와요.
(() => {
  const root = document.getElementById("credits");
  if (!root || typeof credits === "undefined") return;
  const artists = [...new Set(works.map(w => w.artist).filter(Boolean))]; // 작가 이름 — 같은 이름은 한 번만

  for (const { role, names } of credits) {
    const list = names === "works" ? artists : [].concat(names); // "이름" 하나만 써도 목록으로
    if (!list || !list.length) continue; // 이름이 없는 칸은 안 보여요
    const block = document.createElement("section");
    block.className = "credit" + (list.length > 8 ? " wide" : "");
    const h = document.createElement("h2");
    h.textContent = role;
    const ul = document.createElement("ul");
    for (const name of list) {
      const li = document.createElement("li");
      li.textContent = name; // 글자로만 넣어요
      ul.appendChild(li);
    }
    block.append(h, ul);
    root.appendChild(block);
  }
})();
