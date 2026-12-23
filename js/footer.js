// ── 공통 푸터 + 맨 위로 버튼 ──
// 페이지마다 </body> 바로 위에 <script src="js/footer.js"></script> 한 줄만 넣으면 같은 푸터가 들어가요.
// 문구를 바꾸려면 아래 내용만 고치면 모든 페이지에 똑같이 반영돼요.
document.currentScript.insertAdjacentHTML("beforebegin", `
  <footer class="site-footer">
    <div class="inner">
      <span>© 2026 The Materiality of Christmas</span>
      <a href="privacy.html">Privacy Policy</a>
      <p class="legal">
        <span>본 사이트의 모든 작품은 각 작가에게 저작권이 있으며, 작가의 허락 없이 <span class="nw">복제·배포·수정·상업적으로</span> 이용할 수 없습니다. 무단 이용 시 저작권법에 따라 <span class="nw">민·형사상</span> 책임을 물을 수 있습니다.</span>
        <span lang="en">All works © their respective artists. Unauthorized reproduction, distribution, or commercial use is prohibited and may result in legal action.</span>
      </p>
    </div>
  </footer>
  <button class="to-top" type="button" aria-label="Back to top">
    <span class="chev up" aria-hidden="true"></span>
  </button>
`);

// 맨 위로 버튼 — 한 화면 넘게 내려가면 오른쪽 아래에 나타나요
(() => {
  const btn = document.querySelector(".to-top");
  const footer = document.querySelector(".site-footer");
  const update = () => {
    btn.classList.toggle("on", scrollY > innerHeight * 0.8);
    // 푸터가 화면에 들어오면 푸터 위로 비켜서 글자를 가리지 않게
    const overlap = Math.max(0, innerHeight - footer.getBoundingClientRect().top);
    btn.style.marginBottom = overlap + "px";
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
  btn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
})();
