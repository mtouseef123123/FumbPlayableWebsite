(function(root) {
  'use strict';
  function monitor(token, waitsForScene) {
    function signalReady() {
      window.parent.postMessage({ type: 'playable-preview-ready', token }, '*');
    }
    window.addEventListener('load', () => {
      if (!waitsForScene) {
        requestAnimationFrame(() => requestAnimationFrame(signalReady));
        return;
      }
      const deadline = performance.now() + 8000;
      function waitForScene() {
        if (window.cc?.director?.getScene?.() || performance.now() >= deadline) {
          requestAnimationFrame(() => requestAnimationFrame(signalReady));
        } else {
          requestAnimationFrame(waitForScene);
        }
      }
      waitForScene();
    }, { once: true });

    const wrapped = new WeakSet();
    let last = 0;
    function report(method, url) {
      const now = Date.now();
      if (now - last < 100) return;
      last = now;
      window.parent.postMessage({ type: 'playable-preview-cta', token, method,
        url: typeof url === 'string' ? url.slice(0,2000) : typeof window.playableStoreUrl === 'string' ? window.playableStoreUrl.slice(0,2000) : '' }, '*');
    }
    function replace(object, key, method) {
      if (!object) return;
      let original;
      try { original = object[key]; } catch { return; }
      if (typeof original !== 'function' || wrapped.has(original)) return;
      const replacement = function(url) { report(method, url); return key === 'open' && object === window ? null : undefined; };
      wrapped.add(replacement);
      try { object[key] = replacement; } catch { /* Some host SDK properties are read-only. */ }
    }
    function bind() {
      replace(window,'open','window.open');
      for (const key of ['clickTAG','clickTag','install','openFbPlayableStore']) replace(window,key,key);
      replace(window.mraid,'open','mraid.open');
      replace(window.FbPlayableAd,'onCTAClick','FbPlayableAd.onCTAClick');
      replace(window.ExitApi,'exit','ExitApi.exit');
      replace(window.dapi,'openStoreUrl','dapi.openStoreUrl');
    }
    bind();
    // Ad SDKs can be installed after the embedded game bootstraps.
    setInterval(bind,100);
    window.addEventListener('pointerdown',bind,true);
    window.addEventListener('touchstart',bind,true);
    window.addEventListener('click',function(event) {
      const anchor = event.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (/^(https?:|market:|itms-apps:)/i.test(href)) {
        event.preventDefault(); report('Link click',anchor.href);
      }
    },true);
  }
  root.PlayablePreview = {
    instrument(html,token) {
      const waitsForScene = /<canvas\b[^>]*\bid=["']GameCanvas["']/i.test(html);
      const code = '(' + monitor.toString() + ')(' + JSON.stringify(token).replace(/</g,'\\u003c') + ',' + waitsForScene + ');';
      const block = '<script id="playable-preview-monitor">' + code + '</script>';
      if (!/<head\b[^>]*>/i.test(html)) throw new Error('Preview needs an HTML head element.');
      return html.replace(/<head\b[^>]*>/i,head => head + block);
    }
  };
})(typeof window === 'undefined' ? globalThis : window);
