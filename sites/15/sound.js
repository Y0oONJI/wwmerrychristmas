(() => {
  const audio = document.getElementById('holiday-audio');
  const button = document.getElementById('sound-toggle');
  const story = document.getElementById('story');
  if (!audio || !button) return;
  let userChose = false;
  let playPending = false;
  let startAttempted = false;
  const sync = () => {
    const playing = !audio.paused && !audio.ended && !audio.error;
    button.setAttribute('aria-pressed', String(playing));
    const label = playing ? '배경음악 끄기' : '배경음악 켜기';
    button.setAttribute('aria-label', label);
    button.title = label;
  };
  const start = () => {
    if (playPending || !audio.paused) return;
    playPending = true;
    try {
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        result.catch(() => {}).finally(() => { playPending = false; sync(); });
      } else { playPending = false; sync(); }
    } catch (_) { playPending = false; sync(); }
  };
  audio.volume = 0.8;
  ['play', 'playing', 'pause', 'ended', 'error'].forEach(e => audio.addEventListener(e, sync));
  button.addEventListener('click', e => {
    e.stopPropagation();
    userChose = true;
    if (!audio.paused || playPending) audio.pause();
    else start();
    sync();
  });
  // Browsers that disallow autoplay can start the soundtrack with the first
  // user-initiated story click. An explicit sound choice always takes priority.
  if (story) story.addEventListener('click', () => {
    if (!userChose && !startAttempted) {
      startAttempted = true;
      start();
    }
  }, { capture:true });
  sync();
  if (document.visibilityState === 'visible') start();
})();
