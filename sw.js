// ==================== NEXA SERVICE WORKER (PWA OFFLINE ~2MB) ====================
const CACHE_NAME = 'nexa-shell-v44';
const EXAM_CACHE_NAME = 'onthi12-exams-v1';

// Core App Shell + Full 1,734 Theory Questions + Full 2,585 ĐGNL Questions (~2 MB total)
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './js/nx-icons.js',
  './js/duo-sound.js',
  './js/duo-mascot.js',
  './js/duo-state.js',
  './js/duo-cloud.js',
  './js/duo-challenge.js',
  './js/duo-coach.js',
  './js/duo-widget.js',
  './js/duo-blitz.js',
  './js/duo-streak.js',
  './js/games/arcade-core.js',
  './js/games/pc-meteor.js',
  './js/games/pc-typeracer.js',
  './js/games/pc-tower.js',
  './js/games/pc-millionaire.js',
  './js/games/pc-boss.js',
  './js/games/pc-minesweeper.js',
  './js/games/pc-snake.js',
  './js/games/pc-monopoly.js',
  './js/games/mob-tinder.js',
  './js/games/mob-balloon.js',
  './js/games/mob-runner.js',
  './js/games/mob-bomb.js',
  './js/games/mob-tower.js',
  './js/games/mob-slot.js',
  './js/duo-scanner.js',
  './js/nexa-builder.js',
  './js/nexa-print.js',
  './js/nexa-tutor.js',
  './js/nexa-room.js',
  './js/nexa-tutorial.js',
  './js/nexa-bugreport.js',
  './js/duo-paths.js',
  './data/lesson-guides.js',
  './data.js',
  './data-tf.js',
  './data-b13.js',
  './data-b13-tf.js',
  './data/math-formulas.js',
  './data/math-theory.js',
  './data/physics-formulas.js',
  './data/physics-theory.js',
  './data/chem-formulas.js',
  './data/chem-theory.js',
  './data/english-formulas.js',
  './data/english-vocab.js',
  './data/dgnl-bank.js',
  './data/dgnl-logic.js',
  './data/dgnl-subjects.js',
  './data/mined-theory.js',
  './data/exams/math-index.js',
  './data/exams/physics-index.js',
  './data/exams/chemistry-index.js',
  './data/exams/english-index.js',
  './data/exams/dgnl-index.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(CORE_ASSETS.map(url => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== EXAM_CACHE_NAME)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache dynamic Cloudflare Worker API calls
  if (url.hostname.includes('workers.dev')) return;

  // On-demand cache for 699 PDF Exam JSONs & WebP Page-Atlas images
  if (url.pathname.includes('/data/exams/') || url.pathname.includes('/assets/exams/')) {
    event.respondWith(
      caches.open(EXAM_CACHE_NAME).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) cache.put(req, fresh.clone());
          return fresh;
        } catch {
          return hit || new Response('Offline', { status: 503 });
        }
      })
    );
    return;
  }

  // Same-origin App Shell (HTML / CSS / JS / manifest): Network-First so updates appear IMMEDIATELY when online, with seamless Offline Cache fallback!
  if (url.origin === self.location.origin) {
    const isShell =
      req.mode === 'navigate' ||
      url.pathname.endsWith('/') ||
      url.pathname.endsWith('.html') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('app.js') ||
      url.pathname.includes('/js/') ||
      url.pathname.endsWith('manifest.json');

    if (isShell) {
      event.respondWith(
        caches.open(CACHE_NAME).then(async cache => {
          try {
            const fresh = await fetch(req, { cache: 'no-cache' });
            if (fresh && fresh.ok) cache.put(req, fresh.clone());
            return fresh;
          } catch {
            return (
              (await cache.match(req)) ||
              (await cache.match(req, { ignoreSearch: true })) ||
              (await cache.match('./index.html'))
            );
          }
        })
      );
      return;
    }

    // Data files & icons: Stale-While-Revalidate (instant + works 100% offline!)
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const cached = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
        const netPromise = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => null);
        return cached || (await netPromise) || (await cache.match('./index.html'));
      })
    );
  }
});

// ==================== REAL EXTERNAL OS WEB PUSH HANDLERS ====================
self.addEventListener('push', event => {
  let data = {
    title: 'Trâu Chàm NEXA nhắc nhẹ... 🐃🔥',
    body: '3 phút làm 10 câu Anh/Lý giữ chuỗi Streak ngay kẻo cháy!',
    tag: 'nexa-streak-reminder',
    url: './?streak_save=1'
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') data = Object.assign(data, parsed);
    }
  } catch {
    try {
      const txt = event.data && event.data.text();
      if (txt) data.body = txt;
    } catch {}
  }

  event.waitUntil(
    Promise.all([
      self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge(1).catch(() => {}) : Promise.resolve(),
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: './assets/icon-192.png',
        badge: './assets/icon-192.png',
        vibrate: [200, 100, 200],
        tag: data.tag || 'd4c-streak-reminder',
        renotify: true,
        data: { url: data.url || './?streak_save=1' }
      })
    ])
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './?streak_save=1';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(winList => {
      for (const w of winList) {
        if ('focus' in w) {
          w.focus();
          w.postMessage({ type: 'D4C_OPEN_STREAK_SAVE' });
          return;
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
