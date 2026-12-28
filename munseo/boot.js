// 오피스 변환 엔진은 창이 격리된 상태에서만 돈다. 서비스 워커가 그 표시를 붙여 주므로 처음 한 번 새로 고친다.
(async () => {
  if (!('serviceWorker' in navigator)) return;
  try { const r = await navigator.serviceWorker.register('sw.js'); if (window.crossOriginIsolated) { sessionStorage.removeItem('iso'); return; }
    await navigator.serviceWorker.ready; const w = r.active; if (w && w.state !== 'activated') await new Promise((y) => { w.addEventListener('statechange', () => w.state === 'activated' && y()); });
    if (!sessionStorage.getItem('iso')) { sessionStorage.setItem('iso', '1'); location.reload(); }
  } catch (e) { console.warn(e); }
})();
