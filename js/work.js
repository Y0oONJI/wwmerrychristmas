// ── 작품 상세 페이지(work.html) 스크립트 ── 작품 정보는 data/works.js 에 있어요.

// 주소의 ?id=번호 로 어떤 작품인지 알아내요 (예: work.html?id=1)
const id = parseInt(new URLSearchParams(location.search).get("id"), 10);
const w = works[id - 1];
const root = document.getElementById("detail");
// 작품 정보에 " < & 같은 글자가 있어도 화면이 깨지지 않게 바꿔줘요
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

if (!w) {
  root.innerHTML = `<p class="not-found">Work not found. <a href="index.html#work">Back to Work</a></p>`;
} else {
  document.title = `${w.title} — The Materiality of Christmas`;
  const prev = id > 1 ? `<a href="work.html?id=${id - 1}" aria-label="Previous work"><span class="chev left" aria-hidden="true"></span></a>` : `<span></span>`;
  const next = id < works.length ? `<a href="work.html?id=${id + 1}" aria-label="Next work"><span class="chev" aria-hidden="true"></span></a>` : `<span></span>`;
  const handle = String(w.instagram ?? "").trim().replace(/^@+/, ""); // 작가 인스타 계정 (data/works.js — 없으면 안 보여요)
  root.className = "detail";
  root.innerHTML = `
    <section class="text">
      <div class="text-inner">
        <div class="num">${String(id).padStart(2, "0")}</div>
        <div class="body">
          <h1 class="title">${esc(w.title)}</h1>
          <p class="artist">${esc(w.artist)}</p>
          ${handle ? `<p class="artist-handle">@${esc(handle)}</p>` : ""}
          <p class="desc">${esc(w.description)}</p>
          <div class="actions">
            <a class="send-btn" href="send.html?w=${id}">카드 보내기</a>
            <button class="share-btn" type="button">공유하기</button>
          </div>
          <div class="nav">${prev}<a href="index.html#work">All Works</a>${next}</div>
        </div>
      </div>
    </section>
    <section class="images">
      ${w.images.map(src => `<img src="${esc(src)}" alt="${esc(w.title)}">`).join("")}
    </section>`;
  root.querySelector(".share-btn").addEventListener("click", () => openShare(id - 1)); // 인스타 공유 이미지 (js/share.js)
}
