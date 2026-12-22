/* ════════════════════════════════════════════════════════
   pwa.js — application installable et mode hors ligne (côté page)

   · Enregistre /sw.js (HTTPS ou localhost uniquement).
   · Quand une nouvelle version est prête, la propose : jamais de rechargement automatique
     (les fichiers ouverts dans un outil seraient perdus).
   · Le bouton « Installer » n'apparaît que si le navigateur le permet vraiment (événement beforeinstallprompt).
   · Signale la perte et le retour de la connexion.
   · Raccourci d'application « Rechercher » (?focus=search).
   · Mesure la hauteur du bandeau cookies (--consent-h) pour que les bandeaux d'état ne le recouvrent jamais.
   ════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);
  const announce = m => { if (window.TVHA11y) TVHA11y.announce(m); };
  const $ = id => document.getElementById(id);

  // ── Installation ─────────────────────────────────────────
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    const b = $('installApp'); if (b) b.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    const b = $('installApp'); if (b) b.hidden = true;
    announce(T('Application installée.', 'App installed.'));
  });
  window.tvhInstallApp = async function () {
    if (!deferred) return;
    const d = deferred; deferred = null;
    const b = $('installApp'); if (b) b.hidden = true;
    d.prompt();
    try { await d.userChoice; } catch (e) {}
  };

  // ── Mise à jour : proposée, jamais imposée ────────────────
  function showUpdate(reg) {
    const bar = $('updateBar'); if (!bar || !reg.waiting) return;
    bar.hidden = false;
    const go = $('updateGo'), later = $('updateLater');
    go.onclick = () => { go.disabled = true; reg.waiting.postMessage('SKIP_WAITING'); };
    later.onclick = () => { bar.hidden = true; };
    announce(T('Une nouvelle version est disponible.', 'A new version is available.'));
  }
  function register() {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(reg => {
      if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdate(reg); });
      });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => { /* hors contexte sécurisé ou bloqué : le site fonctionne normalement sans */ });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded || !navigator.serviceWorker.controller) return;
      // Premier contrôle (installation initiale) : rien à recharger. Mise à jour demandée : on recharge une fois.
      if (window.__tvhUpdateRequested) { reloaded = true; location.reload(); }
    });
    const go = $('updateGo'); if (go) go.addEventListener('click', () => { window.__tvhUpdateRequested = true; }, true);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    if (document.readyState === 'complete') register(); else window.addEventListener('load', register);
  }

  // ── Place des bandeaux d'état au-dessus du bandeau cookies (dont la hauteur varie selon la largeur) ──
  document.addEventListener('DOMContentLoaded', () => {
    const bar = $('consentBar'); if (!bar || !window.ResizeObserver) return;
    const set = () => document.documentElement.style.setProperty('--consent-h', bar.hidden ? '0px' : bar.offsetHeight + 'px');
    new ResizeObserver(set).observe(bar); set();
  });

  // ── Connexion ────────────────────────────────────────────
  function net(online) {
    const p = $('netPill'); if (!p) return;
    p.textContent = online ? T('Connexion rétablie.', 'Back online.') : T('Vous êtes hors ligne : les outils déjà chargés restent utilisables.', 'You are offline: tools that are already loaded keep working.');
    p.classList.toggle('net-off', !online);
    p.hidden = false;
    if (online) setTimeout(() => { if (navigator.onLine) p.hidden = true; }, 3500);
  }
  window.addEventListener('offline', () => net(false));
  window.addEventListener('online', () => net(true));
  document.addEventListener('DOMContentLoaded', () => {
    if (!navigator.onLine) net(false);
    // Raccourci d'application « Rechercher »
    if (/[?&]focus=search\b/.test(location.search)) { const h = $('heroSearch'); if (h) h.focus(); }
  });
})();
