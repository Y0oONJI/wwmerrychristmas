// ── 인스타 공유 이미지 ── 상세 페이지의 Share 버튼
// 누르면 인스타 스토리 크기(1080×1920) 이미지를 우표 디자인으로 그려서 보여줘요.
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
  // 안쪽 도형들(겹겹이) — 각자 바로 바깥 도형 크기의 --k 배. 마름모 안의 네모는 같이 돌아가서 마름모가 돼요 (화면과 똑같이)
  let box = size * (outer === "diamond" ? 0.8 : 1);       // 바깥 도형의 (돌리기 전) 한 변
  for (let inner = el.querySelector(":scope > .particle-in"); inner; inner = inner.querySelector(":scope > .particle-in")) {
    box *= parseFloat(inner.style.getPropertyValue("--k"));
    const shape = outer === "diamond" && shapeOf(inner) === "square" ? "diamond" : shapeOf(inner);
    const own = shapeOf(inner) === "diamond" ? 0.75 : 1;   // 네모 안의 마름모는 조금 작게 (css/common.css 와 같은 값)
    paint(shape, inner.style.getPropertyValue("--c"), box * own / (shape === "diamond" ? 0.8 : 1));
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

// 소인 — 편지의 동그란 도장(js/letter.js 의 POSTMARK)과 같은 모양을 캔버스에 그려요
// cx, cy: 가운데 / size: 지름 (편지 SVG 의 100칸 = size)
function drawPostmark(ctx, cx, cy, size) {
  const k = size / 100, R = 38 * k;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-14 * Math.PI / 180);         // 편지와 같이 살짝 기울여요
  ctx.globalAlpha = 0.5;                   // 흐리기 (편지의 .postmark opacity 와 같게)
  ctx.globalCompositeOperation = "multiply"; // 잉크처럼
  ctx.fillStyle = ctx.strokeStyle = "#8e949b";
  // 둘레 글자: 맨 위에서 시작해 시계 방향으로, 한 바퀴에 꼭 맞게 고르게 벌려요
  ctx.font = `500 ${8.6 * k}px ${MONO}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const chars = [...POSTMARK.ring];
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const gap = (2 * Math.PI * R - widths.reduce((a, b) => a + b, 0)) / chars.length;
  let along = 0;
  chars.forEach((ch, i) => {
    const mid = along + widths[i] / 2;
    ctx.save(); ctx.rotate(mid / R); ctx.fillText(ch, 0, -R); ctx.restore();
    along += widths[i] + gap;
  });
  ctx.restore();
}

// 공유 이미지 배경 — 메인 표지처럼: 자글자글 점 바탕 → 트리 → 유리 글자(세로) → 작품 장식들
// 우표가 주인공이라 배경은 전체적으로 연하게. 진하기는 아래 BACKDROP 숫자로 조절해요 (0~1, 클수록 진하게)
// tree: 트리 사진 (없으면 점 바탕만)
const BACKDROP = {
  tree: 0.18,        // 트리 진하기
  glassTree: 0.18,   // 유리 글자 속에 비치는 흐린 트리 진하기
  glassColor: "#f2f2f2", // 유리 글자 색
  ornament: 0.5,     // 장식 진하기
  ornamentSize: 28,  // 장식 크기
};
function drawShareBackdrop(ctx, W, H, tree) {
  // 1) 바탕 + 점 (사이트 배경처럼 흰 점 · 연한 회색 점) — 늘 같은 무늬
  ctx.fillStyle = "#f6f6f6"; ctx.fillRect(0, 0, W, H);
  const dot = dice(7);
  for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
    const v = dot();
    if (v < 0.17) ctx.fillStyle = "rgba(150, 150, 150, 0.2)";
    else if (v < 0.35) ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    else continue;
    ctx.fillRect(x, y, 2, 2);
  }
  if (!tree) return;

  // 2) 트리 — 이미지 높이에 거의 꽉, 가운데
  const th = H * 0.92, scale = th / TREE_IMG.h, tw = TREE_IMG.w * scale;
  const tx = (W - tw) / 2, ty = H - th - H * 0.02;
  ctx.globalAlpha = BACKDROP.tree;
  ctx.drawImage(tree, tx, ty, tw, th);
  ctx.globalAlpha = 1;

  // 3) 유리 글자 — 글자 모양 안에만 흐린 트리가 비쳐요 (메인 표지 휴대폰 화면처럼 90도 눕혀서)
  const glass = document.createElement("canvas");
  glass.width = W; glass.height = H;
  const g = glass.getContext("2d");
  g.fillStyle = BACKDROP.glassColor; g.fillRect(0, 0, W, H); // 유리 색
  const blur = document.createElement("canvas");               // 흐리게: 아주 작게 줄였다가 크게 늘려요 (어느 브라우저에서나 돼요)
  blur.width = Math.ceil(W / 14); blur.height = Math.ceil(H / 14);
  blur.getContext("2d").drawImage(tree, tx / 14, ty / 14, tw / 14, th / 14);
  g.globalAlpha = BACKDROP.glassTree; g.imageSmoothingQuality = "high";
  g.drawImage(blur, 0, 0, W, H);
  g.globalAlpha = 1;
  // 글자 세 줄을 따로 한 장에 그린 뒤 → 그 모양대로 한 번에 오려내요 (한 줄씩 오려내면 앞 줄이 지워져요)
  const mask = document.createElement("canvas");
  mask.width = W; mask.height = H;
  const m = mask.getContext("2d");
  m.translate(W, 0); m.rotate(Math.PI / 2);
  const w = H, h = W;                                          // 눕힌 뒤 기준 가로·세로
  m.fillStyle = "#000"; m.textAlign = "center"; m.textBaseline = "alphabetic";
  if ("letterSpacing" in m) m.letterSpacing = "-4px";
  const fit = (text, ratio) => { m.font = GLASS_FONT; return 100 * (w * ratio) / m.measureText(text).width; };
  const font = size => GLASS_FONT.replace("100px", size.toFixed(1) + "px");
  const topS = fit(GLASS_LINES.top, 0.96), botS = fit(GLASS_LINES.bottom, 0.96);
  m.font = font(topS);
  m.fillText(GLASS_LINES.top, w / 2, topS * 0.8);
  m.fillText(GLASS_LINES.middle, w / 2, h / 2 + topS * 0.35);
  m.font = font(botS);
  m.fillText(GLASS_LINES.bottom, w / 2, h - botS * 0.02);
  g.globalCompositeOperation = "destination-in";               // 글자 모양만 남기기
  g.drawImage(mask, 0, 0);
  ctx.drawImage(glass, 0, 0);
  free(glass, blur, mask);                                     // 다 쓴 큰 그림판은 바로 비워요 (아이폰은 그림판 메모리 한도가 있어요)

  // 4) 장식 — 작품마다 하나씩 트리 잎 위에 (메인과 같은 모양·색, 자리는 늘 같게)
  const pick = dice(31), placed = [];
  const [a, b, c] = TREE_AREA;
  works.forEach((_, i) => {
    let best = null, bestD = -1;
    for (let n = 0; n < 30; n++) {                              // 가장 빈 곳 고르기
      let u = pick(), v = pick();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const x = a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]), y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]);
      let d = Infinity;
      for (const p of placed) d = Math.min(d, Math.hypot(p.x - x, p.y - y));
      if (d > bestD) { bestD = d; best = { x, y }; }
    }
    placed.push(best);
    ctx.globalAlpha = BACKDROP.ornament;
    drawOrnament(ctx, i, tx + best.x * scale, ty + best.y * scale, BACKDROP.ornamentSize);
    ctx.globalAlpha = 1;
  });
}

// 다 쓴 그림판 비우기 — 크기를 0으로 만들면 브라우저가 메모리를 돌려받아요
const free = (...cs) => cs.forEach(c => { c.width = c.height = 0; });

// 폭 안에 안 들어가면 끝을 줄이고 … 붙이기 (이모지가 반쪽으로 잘리지 않게 글자 단위로 줄여요)
function clip(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  const chars = [...text];
  while (chars.length && ctx.measureText(chars.join("") + "…").width > maxW) chars.pop();
  return chars.join("").trimEnd() + "…";
}

const loadImage = src => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fail; im.src = src; });

async function drawShareImage(wi) {
  const work = works[wi];
  const cv = document.createElement("canvas");
  cv.width = SHARE.w; cv.height = SHARE.h;
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  const W = SHARE.w, H = SHARE.h;
  const spacing = v => { if ("letterSpacing" in ctx) ctx.letterSpacing = v; };

  // 글꼴이 다 불러와진 뒤에 그려요 (안 그러면 기본 글꼴로 찍혀요)
  await Promise.all([
    document.fonts.load(`500 30px ${MONO}`), document.fonts.load(`400 26px ${MONO}`), document.fonts.load(`400 40px ${MONO}`), document.fonts.load(`500 30px ${MONO}`, POSTMARK.ring),
    document.fonts.load(GLASS_FONT, GLASS_LINES.top + GLASS_LINES.bottom), document.fonts.load(`600 46px ${SANS}`, work.title), document.fonts.load(`400 30px ${SANS}`, work.artist), document.fonts.load(`400 26px ${SANS}`, `© ${work.artist}. All rights reserved.`),
  ]).catch(() => {});
  const img = thumbOf(work) ? await loadImage(thumbOf(work)).catch(() => null) : null;
  const tree = await loadImage(TREE_SRC).catch(() => null);

  drawShareBackdrop(ctx, W, H, tree); // 메인 표지처럼 화려한 배경

  // 맨 위: 전시 이름
  ctx.fillStyle = C.text; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = `500 30px ${MONO}`; spacing("-0.6px");
  ctx.fillText(SHARE.site.toUpperCase(), W / 2, 250); // 인스타 스토리 위쪽 프로필 영역을 피해서

  // 가운데: 우표 — 화면 편지의 우표(css/card.css .stamp)와 같은 모양
  // 가장자리 구멍 + 회색 바탕 + 아주 연한 테두리, 안에 작품 사진 → 아래 제목 · 작가, 오른쪽 아래 번호
  const ST = { bg: "#f3f5f7", stroke: "#e5e8ec", num: "#b4b4b4", pad: 60, padB: 52, r: 10, s: 32, maxIW: 620, maxIH: 840 };
  const ratio = img ? img.naturalWidth / img.naturalHeight : 4 / 5;
  let iw = ST.maxIW, ih = iw / ratio;
  if (ih > ST.maxIH) { ih = ST.maxIH; iw = ih * ratio; }
  const bw = Math.max(iw, 440); // 우표 안쪽 폭 — 아주 긴 세로 작품이어도 글이 들어갈 폭은 남겨요 (사진은 원래 비율 그대로 가운데에)
  const num = String(wi + 1).padStart(2, "0");
  ctx.font = `400 40px ${MONO}`; const numW = ctx.measureText(num).width;
  ctx.font = `600 46px ${SANS}`;
  const titleW = bw - numW - 24;
  const titleLines = wrapText(ctx, work.title, titleW);
  if (titleLines.length > 2) { // 두 줄이 넘으면 두 줄째 끝을 … 로 줄여요
    titleLines.length = 2;
    titleLines[1] = clip(ctx, titleLines[1] + "…", titleW);
  }
  const capH = 36 + titleLines.length * 60 + 46; // 사진과 글 사이 + 제목 줄들 + 작가
  const sw = bw + ST.pad * 2, sh = ST.pad + ih + capH + ST.padB;
  const sx = (W - sw) / 2, sy = Math.max(330, (H - sh) / 2);

  // 우표 모양(구멍 뚫린 판)을 따로 그려 두고: 테두리색으로 상하좌우 2px씩 찍은 뒤 → 바탕색으로 덮어요
  const shape = color => {
    const c = document.createElement("canvas"); c.width = sw; c.height = sh;
    const g = c.getContext("2d");
    g.fillStyle = color; g.fillRect(0, 0, sw, sh);
    g.globalCompositeOperation = "destination-out";
    const holes = (len, at) => { const n = Math.max(1, Math.round(len / ST.s)); for (let i = 0; i <= n; i++) at(len * i / n); };
    const hole = (x, y) => { g.beginPath(); g.arc(x, y, ST.r, 0, Math.PI * 2); g.fill(); };
    holes(sw, x => { hole(x, 0); hole(x, sh); });
    holes(sh, y => { hole(0, y); hole(sw, y); });
    return c;
  };
  const edge = shape(ST.stroke), body = shape(ST.bg);
  for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) ctx.drawImage(edge, sx + dx, sy + dy);
  ctx.save();                                   // 바쁜 배경 위에서 우표가 떠 보이게 그림자
  ctx.shadowColor = "rgba(0, 0, 0, 0.16)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20;
  ctx.drawImage(body, sx, sy);
  ctx.restore();
  free(edge, body);
  const ix = sx + ST.pad, iy = sy + ST.pad;
  if (img) ctx.drawImage(img, ix + (bw - iw) / 2, iy, iw, ih);
  else { ctx.fillStyle = "#f7f7f5"; ctx.fillRect(ix, iy, bw, ih); }
  drawOrnament(ctx, wi, sx + sw - 10, sy + 10, 60); // 우표 모서리에 트리 장식

  // 우표 안 아래쪽: 왼쪽 제목 · 작가, 오른쪽 아래 번호
  let y = iy + ih + 36;
  ctx.textAlign = "left";
  ctx.fillStyle = C.text; ctx.font = `600 46px ${SANS}`; spacing("-0.5px");
  for (const line of titleLines) { y += 52; ctx.fillText(line, ix, y); y += 8; }
  ctx.fillStyle = C.sub; ctx.font = `400 30px ${SANS}`; spacing("0px");
  ctx.fillText(clip(ctx, work.artist, bw - numW - 24), ix, y + 38); // 이름이 길어도 번호랑 안 겹치게
  ctx.textAlign = "right"; ctx.fillStyle = ST.num; ctx.font = `400 40px ${MONO}`; spacing("-0.5px");
  ctx.fillText(num, ix + bw, y + 38);

  // 소인 — 우표 오른쪽 아래 번호 위에 걸쳐서 (편지와 같은 자리). X-MAS 2026 은 도장 둘레에 들어 있어요
  const pm = sw * 0.42;
  drawPostmark(ctx, Math.min(sx + sw * 1.03, W - pm / 2 - 24), sy + sh - pm * 0.22, pm);

  // 맨 아래: 저작권 표시 — 인스타 스토리 아래쪽 답장 칸을 피해서
  const rights = `© ${work.artist}. All rights reserved.`;
  ctx.textAlign = "center"; ctx.fillStyle = "#7a7a7a"; ctx.font = `400 26px ${SANS}`; spacing("0px"); // 회색 트리 위에서도 읽히게 조금 진하게
  ctx.fillText(clip(ctx, rights, W - 160), W / 2, H - 260);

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
      <div class="share-preview"><p class="share-loading">이미지를 만드는 중…</p></div>
      <div class="share-actions">
        <a class="share-save" download="materiality-${String(wi + 1).padStart(2, "0")}.jpg" hidden>이미지 저장</a>
        <button class="share-copy" type="button">링크 복사</button>
        <button class="share-close" type="button">닫기</button>
      </div>
      <p class="share-hint">링크 복사로 링크를 먼저 복사해두고, 이미지를 스토리에 올린 뒤 링크 스티커에 붙여넣어 주세요.</p>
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
    try { await navigator.clipboard.writeText(link); copyBtn.textContent = "복사했어요!"; }
    catch { prompt("링크를 복사해 주세요", link); } // 복사가 막힌 브라우저: 직접 복사할 수 있게 보여줘요
    setTimeout(() => { copyBtn.textContent = "링크 복사"; }, 1600);
    track("Work Link Copied", { work_no: wi + 1 });
  });
  box.addEventListener("click", e => { if (e.target === box) close(); });
  addEventListener("keydown", onKey);

  drawShareImage(wi).then(cv => new Promise(ok => cv.toBlob(b => { free(cv); ok(b); }, "image/jpeg", 0.92))).then(blob => {
    if (!blob) throw new Error("no image");
    if (!box.isConnected) return;                       // 이미지가 다 만들어지기 전에 닫았으면 그만
    const url = imageUrl = URL.createObjectURL(blob);
    const preview = box.querySelector(".share-preview");
    preview.innerHTML = `<img src="${url}" alt="Share image">`;
    const save = box.querySelector(".share-save");
    save.href = url; save.hidden = false;
    // 이미지 저장 — 다른 앱들처럼: 휴대폰은 공유 창(→ "이미지 저장"으로 사진 앱에, 인스타로 바로 보내기도 돼요),
    // 컴퓨터는 파일로 내려받기 (윈도우 크롬·맥 사파리도 공유 창이 있지만, 거기엔 '저장'이 없어서 다운로드로)
    const file = new File([blob], save.getAttribute("download"), { type: "image/jpeg" });
    const isTouch = matchMedia("(pointer: coarse)").matches; // 손가락으로 쓰는 기기 = 휴대폰·태블릿
    const useSheet = isTouch && !!(navigator.canShare && navigator.canShare({ files: [file] }));
    save.addEventListener("click", e => {
      if (!useSheet) { track("Share Image Saved", { work_no: wi + 1, via: "download" }); return; } // 그대로 다운로드
      e.preventDefault();
      navigator.share({ files: [file] })
        .then(() => track("Share Image Saved", { work_no: wi + 1, via: "share_sheet" })) // 실제로 저장·공유했을 때만 기록
        .catch(err => {
        // 직접 닫은 게 아니라 공유 창이 실패했으면 → 파일로 내려받기
        if (err && (err.name === "AbortError" || err.name === "InvalidStateError")) return;
        const a = document.createElement("a"); a.href = url; a.download = save.getAttribute("download"); a.click();
      });
    });
  }).catch(() => {
    // 메모리가 모자라거나(아이폰), 컴퓨터에서 파일을 바로 열었을 때(file://) 실패할 수 있어요
    if (box.isConnected) box.querySelector(".share-preview").innerHTML = `<p class="share-loading">이미지를 만들 수 없어요. 잠시 뒤 다시 시도해 주세요.</p>`;
  });
}
