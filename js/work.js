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
  // 작품 웹사이트 — 바깥 주소(https://…) 또는 우리 사이트 안 폴더("sites/05/"). http·https 만, 이상한 주소면 안 보여요
  let site = null, siteOurs = false;
  if (w.site) try {
    const u = new URL(String(w.site).trim(), location.href);
    const local = u.protocol === "file:" && location.protocol === "file:"; // 내 컴퓨터에서 파일로 열어볼 때(VS Code 미리보기)
    if (u.protocol === "https:" || u.protocol === "http:" || local) { site = u.href; siteOurs = local || u.origin === location.origin; }
  } catch {}
  // 영상이 있으면 맨 위에 영상, 그 아래에 이미지들. 재생 전 화면은 영상 첫 장면
  // (#t=0.001 — 아이폰 사파리도 첫 장면을 그려두게. poster 를 따로 적으면 그 그림으로)
  // 목록·카드·공유 이미지는 늘 images 의 첫 장을 써요
  // 웹사이트는 맨 위에 창으로 넣고(임베드), '새 창으로 보기'는 PC 에선 왼쪽 설명 칸, 휴대폰에선 맨 위 안내 줄에
  // 우리 사이트 안에 올린 작가 페이지는 sandbox 로 따로 떼어둬요 (우리 사이트 저장값·주소를 못 건드리게)
  const siteEmbed = site ? `
      <div class="site-note">
        <p>PC에서 보는 걸 추천해요</p>
        <a class="site-open" href="${esc(site)}" target="_blank" rel="noopener noreferrer">새 창으로 보기 <span aria-hidden="true">↗</span></a>
      </div>
      <figure class="site-embed">
        <iframe src="${esc(site)}" title="${esc(w.title)} — 웹사이트" loading="lazy"
          sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox${siteOurs ? "" : " allow-same-origin"}"></iframe>
      </figure>` : "";
  const media = [
    siteEmbed,
    ...(w.video ? [w.poster
      ? `<video src="${esc(w.video)}" poster="${esc(w.poster)}" controls playsinline preload="none"></video>`
      : `<video src="${esc(w.video)}#t=0.001" controls playsinline preload="metadata"></video>`] : []),
    ...w.images.map(src => `<img src="${esc(src)}" alt="${esc(w.title)}">`),
  ];
  root.className = "detail";
  root.innerHTML = `
    <section class="text">
      <div class="text-inner">
        <div class="num"><span>${String(id).padStart(2, "0")}</span><span class="cat">${esc(categoryOf(w))}</span></div>
        <div class="body">
          <h1 class="title">${esc(w.title)}</h1>
          <p class="artist">${esc(w.artist)}</p>
          ${handles.length ? `<p class="artist-handle">${handles.map(h => "@" + esc(h)).join(" · ")}</p>` : ""}
          ${site ? `<a class="site-link" href="${esc(site)}" target="_blank" rel="noopener noreferrer">새 창으로 보기 <span aria-hidden="true">↗</span></a>` : ""}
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
      ${media.join("")}
    </section>`;
  root.querySelector(".share-btn").addEventListener("click", () => openShare(id - 1)); // 인스타 공유 이미지 (js/share.js)
}
