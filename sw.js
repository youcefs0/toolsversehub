/* ════════════════════════════════════════════════════════
   ToolsVerseHub — service worker
   But : permettre l'installation et l'ouverture hors connexion de l'application.
   Les outils s'exécutent dans le navigateur : une fois le code en cache, la plupart fonctionnent sans réseau.

   Règles :
   · pages (navigations) : RÉSEAU D'ABORD, en revalidant toujours (cache: 'no-cache') ; copie locale seulement en secours
   · fichiers du site : cache d'abord s'ils sont versionnés (?v=), sinon « périmé pendant la revalidation » ;
     les nouveautés (notifications.json) : réseau d'abord
   · bibliothèques déjà utilisées par le site (cdnjs, unpkg) : copiées au premier usage
   · JAMAIS interceptés ni stockés : méthodes autres que GET, /.netlify/ (fonctions serveur), authentification Firebase,
     publicité, mesure d'audience, et toute autre origine, ainsi que les réponses « no-store » / « private »
   · aucune mise à jour automatique : la nouvelle version attend le clic de l'utilisateur
     (recharger en pleine tâche ferait perdre les fichiers ouverts dans un outil)
   VERSION : à changer quand ce fichier change (il nettoie les anciens caches).
   ════════════════════════════════════════════════════════ */
const VERSION = '2026-12-19-d1';
const SHELL = 'tvh-shell-' + VERSION;
const ASSETS = 'tvh-assets-' + VERSION;
const SHELL_KEY = '/index.html';
const OFFLINE = '/offline.html';
const CDN_HOSTS = ['cdnjs.cloudflare.com', 'unpkg.com'];
const MAX_ASSETS = 150;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    // La page d'accueil est indispensable : si elle échoue, l'installation échoue et sera retentée.
    const res = await fetch('/', { cache: 'no-cache' });
    if (!res.ok) throw new Error('shell ' + res.status);
    const html = await res.clone().text();
    await shell.put(SHELL_KEY, res);
    // Les fichiers référencés par la page (scripts, styles, icône, manifeste) : liste lue dans la page elle-même
    const urls = new Set(['/offline.html', '/manifest.webmanifest', '/notifications.json', '/icons/icon-192.png']);
    const re = /<(?:script|link)\b[^>]*?(?:src|href)="([^"#]+)"/g;
    let m;
    while ((m = re.exec(html))) {
      let u;
      try { u = new URL(m[1], self.location.origin); } catch (e) { continue; }
      if (u.origin === self.location.origin) urls.add(u.pathname + u.search);
      else if (CDN_HOSTS.includes(u.hostname)) urls.add(u.href);
    }
    const assets = await caches.open(ASSETS);
    await Promise.allSettled([...urls].map(async u => {
      const req = new Request(u, { mode: u.startsWith('http') ? 'cors' : 'same-origin' });
      const r = await fetch(req);
      if (cacheable(r)) await (u === OFFLINE ? shell : assets).put(u, r);
    }));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = [SHELL, ASSETS];
    for (const k of await caches.keys()) if (k.startsWith('tvh-') && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function cacheable(res) {
  if (!res || res.status !== 200) return false;
  const cc = (res.headers.get('cache-control') || '').toLowerCase();
  return !/no-store|private/.test(cc);
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_ASSETS; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);

  if (url.origin !== self.location.origin) {
    if (CDN_HOSTS.includes(url.hostname) && /\.(js|css)$/.test(url.pathname)) event.respondWith(cdn(req));
    return; // toute autre origine (Firebase, publicité, mesure, polices) : le navigateur gère seul
  }
  if (url.pathname.startsWith('/.netlify/') || url.pathname === '/sw.js') return;

  if (req.mode === 'navigate') { event.respondWith(page(req)); return; }
  if (url.pathname === '/notifications.json') { event.respondWith(networkFirst(req)); return; }   // les nouveautés doivent être à jour
  event.respondWith(url.search.includes('v=') ? cacheFirst(req) : staleWhileRevalidate(req));
});

async function networkFirst(req) {
  const cache = await caches.open(ASSETS);
  try {
    const res = await fetch(req.url, { cache: 'no-cache' });
    if (cacheable(res)) cache.put(req.url, res.clone());
    return res;
  } catch (e) {
    return (await cache.match(req.url)) || Response.error();
  }
}

// Pages statiques du centre de ressources (/ressources/…, /resources/…) : ce ne sont PAS l'application.
// Elles ne doivent jamais remplacer la copie de /index.html, et hors ligne on ne leur sert pas l'accueil de l'application.
const STATIC_PAGES = /^\/(ressources|resources)(\/|$)/;

async function page(req) {
  const isStatic = STATIC_PAGES.test(new URL(req.url).pathname);
  try {
    const res = await fetch(req.url, { cache: 'no-cache' });   // revalider auprès du serveur (le cache HTTP peut garder index.html 1 h)
    const type = res.headers.get('content-type') || '';
    if (!isStatic && res.ok && type.includes('text/html')) (await caches.open(SHELL)).put(SHELL_KEY, res.clone());
    return res;
  } catch (e) {
    if (isStatic) return (await caches.match(OFFLINE)) || Response.error();
    return (await caches.match(SHELL_KEY)) || (await caches.match(OFFLINE)) || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (cacheable(res)) { cache.put(req, res.clone()); trim(cache); }
  return res;
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => { if (cacheable(res)) { cache.put(req, res.clone()); trim(cache); } return res; });
  if (hit) { net.catch(() => {}); return hit; }
  return net;
}

async function cdn(req) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    const res = await fetch(req.url, { mode: 'cors' });   // réponse lisible : on peut la stocker (une réponse « opaque » gaspillerait le quota)
    if (cacheable(res)) { cache.put(req.url, res.clone()); trim(cache); }
    return res;
  } catch (e) {
    return fetch(req);
  }
}
