// ── 다녀간 산타 수 ── 모든 페이지에서 불러와요
// 이 브라우저로 처음 왔을 때만 한 명 더하고(새로고침해도 다시 세지 않아요),
// 페이지에 #santaCount 자리가 있으면 "N명의 산타가 다녀갔어요!"를 띄워요. (지금은 메인 페이지에만 있어요)
// 숫자는 worker/index.js 가 세요. 실패하면 아무것도 안 보이고 사이트는 그대로 동작해요.
(() => {
  const KEY = "santa-counted";
  const box = document.getElementById("santaCount");

  // 내 컴퓨터에서 작업할 때(파일로 열기, Live Server, 같은 와이파이의 폰) 숫자를 못 받아오면
  // 디자인을 볼 수 있게 예시 숫자를 띄워요. 실제 사이트에서는 절대 안 떠요.
  const SAMPLE = 12;
  const isLocal = location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);

  const show = count => {
    if (!box || !(count > 0)) return;
    box.querySelector(".num").textContent = `${count.toLocaleString("ko-KR")}명`;
    box.classList.add("on");
  };

  let counted = false;
  try { counted = localStorage.getItem(KEY) === "1"; } catch {}

  // 이미 센 사람이고 보여줄 자리도 없으면 할 일이 없어요
  if (counted && !box) return;

  fetch("/api/santa", { method: counted ? "GET" : "POST" })
    .then(res => (res.ok ? res.json() : Promise.reject()))
    .then(({ count }) => {
      if (!counted) { try { localStorage.setItem(KEY, "1"); } catch {} }
      show(count);
    })
    .catch(() => { if (isLocal) show(SAMPLE); });
})();
