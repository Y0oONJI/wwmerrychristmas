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
  // 작가 인스타 계정 (data/works.js — 없으면 안 보여요). "@id" · "id" · 인스타 주소 전부 "id" 로, 여러 개면 · 로 이어서
  const handles = [].concat(w.instagram ?? []).map(h => String(h).trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?#].*$/, "").replace(/^@+/, "")).filter(Boolean);
  // 작품 웹사이트 (http·https 주소만 — 이상한 주소면 버튼을 안 만들어요)
  let site = null;
  try { const u = new URL(String(w.site ?? "").trim()); if (u.protocol === "https:" || u.protocol === "http:") site = u.href; } catch {}
  // 영상이 있으면 맨 위에 영상, 그 아래에 이미지들. 재생 전 화면은 영상 첫 장면
  // (#t=0.001 — 아이폰 사파리도 첫 장면을 그려두게. poster 를 따로 적으면 그 그림으로)
  // 목록·카드·공유 이미지는 늘 images 의 첫 장을 써요
  const media = [
    ...(w.video ? [w.poster
      ? `<video src="${esc(w.video)}" poster="${esc(w.poster)}" controls playsinline preload="none"></video>`
      : `<video src="${esc(w.video)}#t=0.001" controls playsinline preload="metadata"></video>`] : []),
    ...w.images.map(src => `<img src="${esc(src)}" alt="${esc(w.title)}">`),
  ];
  root.className = "detail";
  root.innerHTML = `
    <section class="text">
      <div class="text-inner">
        <div class="num">${String(id).padStart(2, "0")}</div>
        <div class="body">
          <h1 class="title">${esc(w.title)}</h1>
          <p class="artist">${esc(w.artist)}</p>
          ${handles.length ? `<p class="artist-handle">${handles.map(h => "@" + esc(h)).join(" · ")}</p>` : ""}
          <p class="desc">${esc(w.description)}</p>
          ${site ? `<a class="site-btn" href="${esc(site)}" target="_blank" rel="noopener noreferrer">웹사이트 보기 <span aria-hidden="true">↗</span></a>` : ""}
          <div class="actions">
            <a class="send-btn" href="send.html?w=${id}">카드 보내기</a>
            <button class="share-btn" type="button">공유하기</button>
          </div>
          <div class="nav">${prev}<a href="index.html#work">All Works</a>${next}</div>
        </div>
      </div>
    </section>
    <section class="images">
      ${media.join("")}
    </section>`;
  root.querySelector(".share-btn").addEventListener("click", () => openShare(id - 1)); // 인스타 공유 이미지 (js/share.js)
}
