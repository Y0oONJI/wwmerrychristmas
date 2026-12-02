// ── 편지(씰 카드) ── 받는 카드 페이지(card.html)와 쓰기 페이지(send.html)가 같이 써요.
// data/works.js, js/ornament.js 다음에 불러와요.

const SEAL_LABEL = "X-MAS 2026"; // 편지 위에 찍히는 문구
const CARD_LIMIT = { name: 20, message: 200 }; // 이름·메시지 최대 글자 수

// 링크 안의 글자 ↔ 카드 내용 바꾸기 (한글도 깨지지 않게)
// 카드 내용 = { w: 작품 번호, to: 받는 사람, from: 보내는 사람, m: 메시지 }
function encodeCard(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeCard(str) {
  try {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))));
  } catch { return null; }
}

// 작품 번호(1부터) → 0부터 세는 순서 (이상한 번호면 1번으로)
const workIndex = n => Math.min(Math.max(1, parseInt(n, 10) || 1), works.length) - 1;

// 씰 가장자리 물결 — 네 변을 따라 반원, 변 길이에 맞춰 물결 수를 정해요
function scallopPath(w, h, r) {
  const side = (len, dx, dy) => {
    const n = Math.max(2, Math.round(len / (r * 2))), step = len / n, rr = step / 2;
    return Array.from({ length: n }, () => `a${rr} ${rr} 0 0 1 ${dx * step} ${dy * step}`).join(" ");
  };
  return `M0 0 ${side(w, 1, 0)} ${side(h, 0, 1)} ${side(w, -1, 0)} ${side(h, 0, -1)} Z`;
}

// 편지 한 장 만들기 — 작품 wi 의 씰 + 받는 사람 / 메시지 / 보내는 사람 칸
// 돌려주는 것: { el: 편지, fill({to, m, from}): 글 채우기, ornament: 장식 }
function buildLetter(wi) {
  const work = works[wi];
  const el = document.createElement("article");
  el.className = "letter";
  el.innerHTML = `
    <div class="letter-top"><span></span><span>No. ${String(wi + 1).padStart(2, "0")}</span></div>
    <figure class="stamp"><span class="stamp-ornament"></span></figure>
    <figcaption class="stamp-caption"><span class="t"></span><span class="a"></span></figcaption>
    <p class="to"></p>
    <p class="msg"></p>
    <p class="from"></p>`;
  const $ = sel => el.querySelector(sel);
  // 글은 전부 textContent 로 넣어요 (누가 이상한 글자를 넣어도 화면이 깨지지 않게)
  $(".letter-top span").textContent = SEAL_LABEL;
  $(".stamp-caption .t").textContent = work.title;
  $(".stamp-caption .a").textContent = work.artist;
  const ornament = makeOrnamentShape(wi); // 트리에 달린 것과 같은 장식
  $(".stamp-ornament").appendChild(ornament);

  // 씰: 작품 이미지를 원래 비율 그대로, 가장자리는 물결 + 안쪽에 레이스 구멍 같은 점
  const drawStamp = (imgW, imgH) => {
    const W = 200, pad = 16, iw = W - pad * 2, ih = Math.round(iw * imgH / imgW), H = ih + pad * 2, r = 5, d = 7;
    const dots = [];
    const ring = (x1, y1, x2, y2) => {
      const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 7);
      for (let i = 0; i < n; i++) dots.push(`<circle cx="${(x1 + (x2 - x1) * i / n).toFixed(1)}" cy="${(y1 + (y2 - y1) * i / n).toFixed(1)}" r="1.1"/>`);
    };
    ring(d, d, W - d, d); ring(W - d, d, W - d, H - d); ring(W - d, H - d, d, H - d); ring(d, H - d, d, d);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `${-r} ${-r} ${W + r * 2} ${H + r * 2}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", work.title);
    svg.innerHTML = `<path d="${scallopPath(W, H, r)}" class="paper"/><g class="lace">${dots.join("")}</g>`;
    if (work.images[0]) {
      const im = document.createElementNS("http://www.w3.org/2000/svg", "image");
      im.setAttribute("href", work.images[0]);
      Object.entries({ x: pad, y: pad, width: iw, height: ih }).forEach(([k, v]) => im.setAttribute(k, v));
      svg.appendChild(im);
    }
    $(".stamp").prepend(svg);
  };
  if (work.images[0]) {
    const img = new Image();
    img.onload = () => drawStamp(img.naturalWidth, img.naturalHeight);
    img.onerror = () => drawStamp(4, 5);
    img.src = work.images[0];
  } else drawStamp(4, 5);

  const fill = ({ to, m, from }) => {
    $(".to").textContent = `To. ${to || "you"},`;
    $(".msg").textContent = m || "";
    $(".from").textContent = `From. ${from || "someone"}`;
  };
  return { el, fill, ornament };
}
