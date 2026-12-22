/* 小屏的離線快取（2026-12-22）
   網站的規則分成四百多個小檔案，每次打開都要跟伺服器一一確認有沒有更新，手機網路慢時要等好幾秒。
   - 帶版本號（?v=）的程式檔：先用這台裝置存好的，改版時版本號會變，自然會抓新的。
     萬一有人改了檔案卻忘了換版本號，超過 6 小時會在背景重新確認一次，下次打開就是新的。
   - 網頁本身和 data/ 的資料：一律先抓最新的，連不上網路時才用上次存的。
   - 雲端問答（workers.dev）、外部網站：完全不經過這裡。
   要停用：把這個檔案的內容換成 self.registration.unregister()，或在網址加 ?nosw=1 清除這台裝置的快取。 */
'use strict';
const CACHE = 'pcg-v1', OLD = 6 * 3600e3;
const isScript = u => /\.js$/.test(u.pathname) && u.searchParams.has('v');
const isData = u => /\/data\//.test(u.pathname) && !/\/data\/(coop|forms-s\d)/.test(u.pathname);
const pageKey = u => u.origin + u.pathname.replace(/\/$/, '/index.html');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pcg-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
async function keep(key, res) { try { if (res && res.ok && res.type === 'basic') await (await caches.open(CACHE)).put(key, res); } catch (e) {} }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      try { const x = await fetch(r); if (x.ok) e.waitUntil(keep(pageKey(u), x.clone())); return x; }
      catch (err) { const c = await caches.match(pageKey(u)); if (c) return c; throw err; }
    })());
  } else if (isScript(u)) {
    e.respondWith((async () => {
      const c = await caches.match(r.url); if (c) return c;
      const x = await fetch(r); e.waitUntil(keep(r.url, x.clone())); return x;
    })());
  } else if (isData(u)) {
    e.respondWith((async () => {
      try { const x = await fetch(r); e.waitUntil(keep(r.url, x.clone())); return x; }
      catch (err) { const c = await caches.match(r.url); if (c) return c; throw err; }
    })());
  }
});
/* 網頁載入完成後，把這一版用到的程式檔名單傳過來：缺的補存、太久沒確認的重新確認、舊版本刪掉 */
self.addEventListener('message', e => {
  const m = e.data || {}; if (m.type !== 'warm' || !Array.isArray(m.urls)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), want = new Set(m.urls.filter(x => { try { const u = new URL(x); return u.origin === self.location.origin && isScript(u); } catch (err) { return false; } }));
    if (want.size < 50) return; // 名單不完整就不動，避免誤刪
    for (const k of await c.keys()) { const u = new URL(k.url); if (isScript(u) && !want.has(k.url)) await c.delete(k); }
    const list = [...want];
    for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(async url => {
      try {
        const old = await c.match(url), at = old && Date.parse(old.headers.get('date') || '');
        if (old && at && Date.now() - at < OLD) return;
        const x = await fetch(url, { cache: old ? 'no-cache' : 'force-cache' }); if (x.ok) await c.put(url, x);
      } catch (err) {}
    }));
  })());
});
