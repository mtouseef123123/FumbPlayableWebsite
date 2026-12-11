(function () {
  'use strict';

  function attach(frame, onReady) {
    const container = frame.parentElement;
    const overlay = document.createElement('div');
    overlay.className = 'playable-loading';
    overlay.hidden = true;
    overlay.innerHTML = '<div class="playable-loading-content" role="status"><div class="playable-loading-pixels" aria-hidden="true"><i></i><i></i><i></i><i></i></div><strong>Loading playable…</strong><div class="playable-loading-track" aria-hidden="true"><span></span></div></div>';
    const label = overlay.querySelector('strong');
    container.classList.add('playable-loading-host');
    container.append(overlay);

    let started = 0;
    let timer;
    let loadHandler;
    function cleanup() {
      clearTimeout(timer);
      if (loadHandler) frame.removeEventListener('load', loadHandler);
      loadHandler = null;
    }

    function start() {
      cleanup();
      started = performance.now();
      overlay.dataset.state = 'loading';
      label.textContent = 'Loading playable…';
      overlay.hidden = false;
      frame.setAttribute('aria-busy', 'true');
    }

    function ready() {
      if (overlay.hidden || overlay.dataset.state !== 'loading') return;
      cleanup();
      timer = setTimeout(() => {
        overlay.hidden = true;
        frame.removeAttribute('aria-busy');
        onReady?.();
      }, Math.max(0, 360 - (performance.now() - started)));
    }

    function fail() {
      cleanup();
      overlay.dataset.state = 'error';
      label.textContent = 'Couldn’t load playable';
      frame.removeAttribute('aria-busy');
    }

    function navigate(url, waitForPreviewSignal = false) {
      start();
      if (!waitForPreviewSignal) {
        loadHandler = () => {
          cleanup();
          timer = setTimeout(ready, 600);
        };
        frame.addEventListener('load', loadHandler);
      }
      // Older playables can finish without sending a ready signal.
      timer = setTimeout(ready, 15000);
      frame.src = url;
    }

    return { start, navigate, ready, fail };
  }

  window.PlayableLoading = { attach };
})();
