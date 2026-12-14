// ── 인스타 공유 이미지 ── 상세 페이지의 Share 버튼
// 누르면 인스타 스토리 크기(1080×1920) 이미지를 씰 디자인으로 그려서 보여줘요.
// 휴대폰은 공유 창(인스타 스토리·카톡 등)으로 바로 보낼 수 있고, 이미지를 저장할 수도 있어요.
// data/works.js, js/ornament.js, js/letter.js 다음에 불러와요.

const SHARE = {
  w: 1080, h: 1920,            // 인스타 스토리 크기
  site: "The Materiality of Christmas",
};
const C = { text: "#1a1a1a", sub: "#a3a3a3", line: "#dddddd", bg: "#ffffff" };
const MONO = '"DM Mono", monospace';
const SANS = '"Pretendard Variable", Pretendard, sans-serif';

// 작품 장식(오너먼트)을 캔버스에 그려요 — 화면의 장식과 같은 모양·색
function drawOrnament(ctx, wi, cx, cy, size) {
  const el = makeOrnamentShape(wi);
  const shapeOf = node => ["circle", "square", "diamond"].find(s => node.classList.contains(`p-${s}`));
  const paint = (shape, color, s) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape === "circle") ctx.arc(cx, cy, s / 2, 0, Math.PI * 2);
    else if (shape === "square") ctx.rect(cx - s / 2, cy - s / 2, s, s);
    else { const h = s * 0.8 * Math.SQRT2 / 2; ctx.moveTo(cx, cy - h); ctx.lineTo(cx + h, cy); ctx.lineTo(cx, cy + h); ctx.lineTo(cx - h, cy); ctx.closePath(); }
    ctx.fill();
  };
  const outer = shapeOf(el);
  paint(outer, el.style.getPropertyValue("--c"), size);
  const inner = el.querySelector(".particle-in");
  if (inner) {
    const k = parseFloat(inner.style.getPropertyValue("--k"));
    // 마름모 안의 네모는 같이 돌아가서 마름모가 돼요 (화면과 똑같이)
    const innerShape = outer === "diamond" && shapeOf(inner) === "square" ? "diamond" : shapeOf(inner);
    paint(innerShape, inner.style.getPropertyValue("--c"), size * (outer === "diamond" ? 0.8 : 1) * k / (innerShape === "diamond" ? 0.8 : 1));
  }
}

// 한글은 단어 단위로, 너무 긴 단어만 글자 단위로 줄바꿈
function wrapText(ctx, text, maxW) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxW) { line = test; continue; }
    if (line) lines.push(line);
    line = "";
    for (const ch of word) {
      if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ""; }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const loadImage = src => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fail; im.src = src; });

async function drawShareImage(wi) {
  const work = works[wi];
  const cv = document.createElement("canvas");
  cv.width = SHARE.w; cv.height = SHARE.h;
  const ctx = cv.getContext("2d");
  const W = SHARE.w, H = SHARE.h;
  const spacing = v => { if ("letterSpacing" in ctx) ctx.letterSpacing = v; };

  // 글꼴이 다 불러와진 뒤에 그려요 (안 그러면 기본 글꼴로 찍혀요)
  await Promise.all([
    document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`400 26px ${MONO}`),
    document.fonts.load(`600 56px ${SANS}`, work.title), document.fonts.load(`400 32px ${SANS}`, work.artist),
  ]).catch(() => {});
  const img = work.images[0] ? await loadImage(work.images[0]).catch(() => null) : null;

  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

  // 맨 위: 전시 이름
  ctx.fillStyle = C.text; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = `500 30px ${MONO}`; spacing("-0.6px");
  ctx.fillText(SHARE.site.toUpperCase(), W / 2, 250); // 인스타 스토리 위쪽 프로필 영역을 피해서

  // 가운데: 씰 — 작품 원래 비율 그대로, 가장자리 물결 + 레이스 점
  const pad = 40, r = 13, maxIW = 600, maxIH = 860;
  const ratio = img ? img.naturalWidth / img.naturalHeight : 4 / 5;
  let iw = maxIW, ih = iw / ratio;
  if (ih > maxIH) { ih = maxIH; iw = ih * ratio; }
  const sw = iw + pad * 2, sh = ih + pad * 2;
  // 씰 + 글(번호·제목·작가)을 한 덩어리로 보고 화면 가운데에 놓아요 (가로 작품이어도 위아래가 비지 않게)
  ctx.font = `600 56px ${SANS}`;
  const titleLines = wrapText(ctx, work.title, 860).slice(0, 2);
  const textH = 40 + titleLines.length * 76 + 58;
  const sx = (W - sw) / 2, sy = Math.max(330, (H - (sh + textH)) / 2 - 20);
  ctx.save();
  ctx.translate(sx, sy);
  const edge = new Path2D(scallopPath(sw, sh, r));
  ctx.fillStyle = C.bg; ctx.fill(edge);
  ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke(edge);
  ctx.fillStyle = C.line;
  const d = 18, ring = (x1, y1, x2, y2) => {
    const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 18);
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, 2.6, 0, Math.PI * 2); ctx.fill(); }
  };
  ring(d, d, sw - d, d); ring(sw - d, d, sw - d, sh - d); ring(sw - d, sh - d, d, sh - d); ring(d, sh - d, d, d);
  if (img) ctx.drawImage(img, pad, pad, iw, ih);
  else { ctx.fillStyle = "#f2f2f2"; ctx.fillRect(pad, pad, iw, ih); }
  ctx.restore();
  drawOrnament(ctx, wi, sx + sw - 6, sy + 6, 60); // 씰 모서리에 트리 장식

  // 씰 아래: 제목 · 작가
  let y = sy + sh + 40;
  ctx.fillStyle = C.text; ctx.font = `600 56px ${SANS}`; spacing("-0.5px");
  for (const line of titleLines) { y += 76; ctx.fillText(line, W / 2, y); }
  ctx.fillStyle = C.sub; ctx.font = `400 32px ${SANS}`; spacing("0px");
  ctx.fillText(work.artist, W / 2, y + 58);

  // 맨 아래: X-MAS 2026 · 작품 번호
  ctx.font = `400 26px ${MONO}`; spacing("-0.5px"); ctx.fillStyle = C.sub;
  ctx.textAlign = "left"; ctx.fillText(SEAL_LABEL, 72, H - 240); // 아래쪽 답장 입력창 영역을 피해서
  ctx.textAlign = "right"; ctx.fillText(`No. ${String(wi + 1).padStart(2, "0")}`, W - 72, H - 240); // 오른쪽 아래: 작품 번호

  return cv;
}

// ── 공유 창 (미리보기 + 버튼) ──
function openShare(wi) {
  const box = document.createElement("div");
  box.className = "share-sheet";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Share");
  box.innerHTML = `
    <div class="share-inner">
      <div class="share-preview"><p class="share-loading">Making your image…</p></div>
      <div class="share-actions">
        <button class="share-go" type="button" hidden>Share</button>
        <a class="share-save" download="materiality-${String(wi + 1).padStart(2, "0")}.png" hidden>Save image</a>
        <button class="share-copy" type="button">Copy link</button>
        <button class="share-close" type="button">Close</button>
      </div>
      <p class="share-hint">Copy link로 링크를 먼저 복사해두고, 이미지를 스토리에 올린 뒤 링크 스티커에 붙여넣어 주세요.</p>
    </div>`;
  document.body.appendChild(box);
  document.body.style.overflow = "hidden";
  track("Share Opened", { work_no: wi + 1 });
  let imageUrl = null; // 만든 이미지 — 닫을 때 메모리에서 지워요
  const onKey = e => { if (e.key === "Escape") close(); };
  const close = () => {
    box.remove(); document.body.style.overflow = "";
    removeEventListener("keydown", onKey);              // 어떤 방법으로 닫든 Esc 감지도 같이 끝내요
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  };
  box.querySelector(".share-close").addEventListener("click", close);

  // 이 작품 페이지 링크 복사 — 인스타 링크 스티커에 붙여넣을 용도
  const copyBtn = box.querySelector(".share-copy");
  copyBtn.addEventListener("click", async () => {
    const link = new URL(`work.html?id=${wi + 1}`, location.href).href;
    try { await navigator.clipboard.writeText(link); copyBtn.textContent = "Copied!"; }
    catch { prompt("링크를 복사해 주세요", link); } // 복사가 막힌 브라우저: 직접 복사할 수 있게 보여줘요
    setTimeout(() => { copyBtn.textContent = "Copy link"; }, 1600);
    track("Work Link Copied", { work_no: wi + 1 });
  });
  box.addEventListener("click", e => { if (e.target === box) close(); });
  addEventListener("keydown", onKey);

  drawShareImage(wi).then(cv => new Promise(ok => cv.toBlob(ok, "image/png"))).then(blob => {
    if (!blob) throw new Error("no image");
    if (!box.isConnected) return;                       // 이미지가 다 만들어지기 전에 닫았으면 그만
    const url = imageUrl = URL.createObjectURL(blob);
    const preview = box.querySelector(".share-preview");
    preview.innerHTML = `<img src="${url}" alt="Share image">`;
    const save = box.querySelector(".share-save");
    save.href = url; save.hidden = false;
    save.addEventListener("click", () => track("Share Image Saved", { work_no: wi + 1 }));
    const file = new File([blob], save.getAttribute("download"), { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      const go = box.querySelector(".share-go");
      go.hidden = false;
      go.addEventListener("click", () => {
        track("Share Image Shared", { work_no: wi + 1 });
        navigator.share({ files: [file] }).catch(() => {});
      });
    }
  }).catch(() => {
    // 컴퓨터에서 파일을 바로 열었을 때(file://)는 브라우저가 이미지 만들기를 막을 수 있어요 — 배포한 사이트에서는 돼요
    box.querySelector(".share-preview").innerHTML = `<p class="share-loading">이미지를 만들 수 없어요. 배포한 사이트에서 다시 시도해 주세요.</p>`;
  });
}
