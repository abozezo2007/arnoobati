// v14 of the app's service worker.
//   - CACHE renamed so the v13 cache is dropped on activate, which is what makes this build reach
//     the phones. v14 ships the notice at the top of the support page pointing at the newer app
//     «أرنوباتي برو» with its download page, styled as one of the page's own cards.
// v13 of the app's service worker.
//   - CACHE renamed so the v12 cache is dropped on activate, which is what makes this build reach
//     the phones. v13 ships the back-button model: every dialog that opens now pushes its own
//     history entry and takes it back when it closes, so a back press on the rabbit sheet (or any
//     other sheet) closes the sheet and can never reach the app and close it, whatever route the
//     sheet was opened from. The instructions sheet and the activation screen also close on back.
//   - CACHE renamed so the v11 cache is dropped on activate, which is what makes this build reach
//     the phones. v12 ships three fixes on the rabbit page: the vaccination dialog and the
//     sale/death dialog opened underneath the rabbit sheet because every dialog is z-index 50 and
//     those two are written earlier in the page (so the buttons looked dead); the back button
//     closed the first dialog in the page instead of the one on screen, which swallowed presses
//     and ended in the app closing; and the sheet had no safe-area space, so on a phone that draws
//     the app edge to edge its first lines sat under the status bar.
//   - CACHE renamed so the v9 cache is dropped on activate. v10 ships the cleanup: the thirteen
//     superseded duplicate function definitions are gone (each name now has one definition), and
//     the build is guarded against a stage length being typed into the code again.
//   - CACHE renamed so the v8 cache is dropped on activate. v9 ships the stage-settings fix: every
//     projected date (expected birth, expected weaning, palpation, buck rest) is worked out from
//     the numbers in إعدادات المراحل each time it is drawn, so changing a stage moves the dates
//     that are still projections and leaves recorded dates alone.
//   - CACHE renamed so the v7 cache is dropped on activate, which is what makes this build reach
//     the phones. v8 ships the trial anchor: the app asks his Apps Script sheet for the first date
//     it ever saw this device code and takes the earlier date, so clearing the app does not reset
//     the 30 days. The endpoint URL lives in one constant at the top of index.html.
//   - CACHE renamed so the v6 cache is dropped on activate, which is what makes the free-tier
//     build reach the phones. v7 ships the free tier: the trial no longer locks the app, the herd
//     is capped at 3 males and 2 females, and backup plus Drive sync wait for the activation code.
//   - CACHE renamed so the v5 cache is dropped on activate. v6 ships the stable device code:
//     the activation code is worked out from the phone and browser, so it comes back the same
//     after the app is deleted and installed again from the same browser.
//   - CACHE renamed so the v4 cache is dropped on activate (that is what makes the new
//     index.html appear at all). v5 ships the backup tab with a single «المزامنة مع جوجل درايف»
//     card that holds the Google account method only; the Apps Script URL+secret method is gone.
//   - index.html is still in ASSETS, so the new build is precached on install and opens
//     offline from the first launch after the update.
//   - Navigation requests are now network-first with a cache fallback, so every release
//     after this one lands on the first open instead of waiting on the browser's
//     throttled update check. Offline still opens from cache.
//   - Everything else stays cache-first with fill-on-miss.
const CACHE = 'arnoobati-v15';
const ASSETS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => clients.claim())
));

function remember(request, resp) {
  if (resp && resp.ok) {
    const copy = resp.clone();
    caches.open(CACHE).then(c => c.put(request, copy)).catch(() => {});
  }
  return resp;
}

function fromCache(request) {
  return caches.match(request, { ignoreSearch: true })
    .then(hit => hit || caches.match('./'));
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(resp => (resp && resp.ok ? remember(e.request, resp) : fromCache(e.request).then(hit => hit || resp)))
        .catch(() => fromCache(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(resp => remember(e.request, resp)))
  );
});
