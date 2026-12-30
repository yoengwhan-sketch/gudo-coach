// 창 격리 표시를 붙이고, 인터넷이 끊겨도 열리게 화면 파일을 담아 둔다. 문서는 여기를 지나가지 않는다.
const NAME = 'munseo-shell-1.2.1';
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('munseo-shell-') && k !== NAME) await caches.delete(k); await clients.claim(); })()));
const mark = (r) => { const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  e.respondWith((async () => {
    const big = u.pathname.endsWith('.gz'); // 큰 부품은 api.js가 따로 담는다
    try { const r = await fetch(e.request); if (r.ok && r.status === 200 && !big) { const c = r.clone(); e.waitUntil(caches.open(NAME).then((s) => s.put(e.request, c)).catch(() => {})); } return r.status === 0 ? r : mark(r); }
    catch (x) { const c = await (await caches.open(NAME)).match(e.request, { ignoreSearch: true }); if (c) return mark(c); throw x; }
  })());
});
