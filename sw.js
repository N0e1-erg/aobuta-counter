// 青ブタカウンター Service Worker
// ファイルを更新したら CACHE の番号を上げると、古いキャッシュが削除されます。
const CACHE = 'aobuta-counter-v1';
const ASSETS = ['./', './index.html', './aobuta-counter.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // 同じ github.io 上の他のアプリ（別リポジトリ）のキャッシュは消さないよう、自分の古い版だけ削除
      .then(keys => Promise.all(keys.filter(k => k.startsWith('aobuta-counter-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ネット優先：つながる時は常に最新を取得してキャッシュを更新、圏外の時だけキャッシュを使う
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./aobuta-counter.html')))
  );
});
