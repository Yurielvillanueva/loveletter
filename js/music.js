const Music = (() => {
  function init() {
    const audio = document.getElementById('background-audio');
    if (!audio) return;

    audio.volume = 0.2;

    const stopRetrying = () => {
      document.removeEventListener('pointerdown', retryPlayback);
      document.removeEventListener('keydown', retryPlayback);
    };

    const retryPlayback = (event) => {
      if (event?.target?.closest?.('.background-audio')) return;

      const playback = audio.play();
      if (playback) {
        playback.then(stopRetrying).catch(() => {});
      }
    };

    const stopOutsidePage = () => {
      audio.pause();
      audio.currentTime = 0;
    };

    audio.addEventListener('play', stopRetrying, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopOutsidePage();
    });
    window.addEventListener('pagehide', stopOutsidePage);
    window.addEventListener('beforeunload', stopOutsidePage);
    document.addEventListener('pointerdown', retryPlayback);
    document.addEventListener('keydown', retryPlayback);
    retryPlayback();
  }

  return { init };
})();