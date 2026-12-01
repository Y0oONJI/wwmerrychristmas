// ── 공통 푸터 ──
// 페이지마다 </body> 바로 위에 <script src="js/footer.js"></script> 한 줄만 넣으면 같은 푸터가 들어가요.
// 문구를 바꾸려면 아래 내용만 고치면 모든 페이지에 똑같이 반영돼요.
document.currentScript.insertAdjacentHTML("beforebegin", `
  <footer class="site-footer">
    <div class="inner">
      <span>© 2026 The Materiality of Christmas</span>
      <a href="#" onclick="window.scrollTo({ top: 0, behavior: 'smooth' }); return false;">Back to top ↑</a>
    </div>
  </footer>
`);
