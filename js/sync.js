/* ════════════════════════════════════════════════════════════
   sync.js : synchronisation des favoris et de l'historique entre appareils (Premium et Premium Plus).

   · Active SEULEMENT si le serveur confirme une offre avec synchronisation (js/entitlements.js) ET si la personne ne l'a pas désactivée.
   · Envoyé : identifiants d'outils et dates (favoris, historique). Jamais le contenu ni le nom d'un fichier.
   · La fusion est celle de js/sync-core.js (identique côté serveur) ; en cas de conflit la modification la plus récente gagne.
   · Peu d'appels : à l'ouverture, 3 s après une modification, au retour sur l'onglet (si > 5 min), au retour de connexion.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const S = { status: 'off', last: 0, error: null };
  let timer = null, inflight = false, again = false, backoff = 0;
  const E = () => window.TVHEntitlements;
  const P = () => window.TVHPersonal;
  const fr = () => !(window.state && window.state.lang === 'en');
  const optKey = uid => 'tvh_sync_optout_' + uid;

  function optedOut(uid) { try { return localStorage.getItem(optKey(uid)) === '1'; } catch (e) { return false; } }
  function entitled() {
    const e = E() && E().get();
    return !!(e && e.uid && e.billing === 'enabled' && e.loaded && e.limits && e.limits.sync === true);
  }
  function active() { const e = E().get(); return entitled() && !optedOut(e.uid); }

  function emit() {
    try { document.dispatchEvent(new CustomEvent('tvh-sync', { detail: { status: S.status, last: S.last, error: S.error } })); } catch (e) {}
    refreshProfileLine();
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(run, ms);
  }

  async function run() {
    timer = null;
    if (!E() || !P() || !active()) return;
    if (inflight) { again = true; return; }
    if (navigator.onLine === false) { S.status = 'offline'; emit(); return; }
    inflight = true; S.status = 'syncing'; emit();
    const uid = E().get().uid;
    const r = await E().api('sync', { method: 'POST', auth: true, body: { state: P().exportState() }, timeout: 20000 });
    inflight = false;
    if (!E().get().uid || E().get().uid !== uid || !active()) { S.status = active() ? S.status : 'off'; emit(); return; }   // la personne a changé ou désactivé pendant l'appel
    if (r.ok && r.data && r.data.state) {
      P().applyRemote(r.data.state);
      S.status = 'idle'; S.last = Date.now(); S.error = null; backoff = 0;
    } else if (r.status === 403 && r.code === 'plan_required') {
      S.status = 'off'; await E().refresh();                       // l'offre a changé : on relit les droits
    } else {
      S.status = 'error'; S.error = r.code || 'error';
      backoff = Math.min((backoff || 15000) * 2, 300000); schedule(backoff);
    }
    emit();
    if (again) { again = false; schedule(1500); }
  }

  /** Réévalue l'état à chaque changement d'identité, d'offre ou de réglage. */
  function evaluate() {
    if (!E() || !P()) return;
    const on = active();
    if (on) {
      if (!P().syncActive()) P().setSync(true);
      if (S.status === 'off') { S.status = 'idle'; schedule(300); }
    } else {
      if (P().syncActive()) P().setSync(false);
      clearTimeout(timer); timer = null; again = false;
      S.status = entitled() ? 'paused' : 'off';
    }
    emit();
  }

  document.addEventListener('tvh-entitlement', evaluate);
  document.addEventListener('tvh-user', () => { S.status = 'off'; S.last = 0; S.error = null; evaluate(); });
  document.addEventListener('tvh-personal', e => {
    if (e.detail && e.detail.system) return;                          // changement venu de la synchronisation ou de l'offre
    if (active()) schedule(3000);
  });
  document.addEventListener('visibilitychange', () => {
    if (!active()) return;
    if (document.visibilityState === 'visible') { if (Date.now() - S.last > 300000) schedule(500); }
    else if (timer) schedule(0);                                       // l'onglet se cache : envoyer sans attendre
  });
  window.addEventListener('online', () => { if (active()) schedule(500); });

  // ── Réglages (panneau profil) ───────────────────────────────
  function setEnabled(on) {
    const e = E().get(); if (!e.uid) return;
    try { if (on) localStorage.removeItem(optKey(e.uid)); else localStorage.setItem(optKey(e.uid), '1'); } catch (x) {}
    evaluate();
  }
  async function erase() {
    const msg = document.getElementById('ps-sync-msg');
    const ask = fr() ? 'Effacer définitivement vos favoris et votre historique synchronisés sur nos serveurs ?\n\nVotre copie sur cet appareil est conservée. Désactivez d\'abord la synchronisation pour qu\'elle ne soit pas renvoyée.'
      : 'Permanently delete your synced favorites and history from our servers?\n\nYour copy on this device is kept. Turn synchronization off first so it is not uploaded again.';
    if (!window.confirm(ask)) return;
    const r = await E().api('sync', { method: 'DELETE', auth: true });
    if (msg) msg.textContent = r.ok
      ? (fr() ? 'Données synchronisées effacées sur le serveur.' : 'Synced data deleted from the server.')
      : E().message(r.code);
  }

  const lineText = () => {
    const f = fr(), e = E() && E().get();
    if (e && optedOut(e.uid)) return f ? 'Synchronisation désactivée sur cet appareil.' : 'Synchronization is off on this device.';
    if (S.status === 'syncing') return f ? 'Synchronisation en cours…' : 'Syncing…';
    if (S.status === 'offline') return f ? 'Hors ligne : synchronisation à la reconnexion.' : 'Offline: will sync when you reconnect.';
    if (S.status === 'error') return f ? 'La synchronisation a échoué ; nouvel essai automatique.' : 'Sync failed; retrying automatically.';
    if (S.last) return (f ? 'Synchronisé à ' : 'Synced at ') + new Date(S.last).toLocaleTimeString(f ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) + '.';
    return f ? 'Synchronisation prête.' : 'Synchronization ready.';
  };
  function refreshProfileLine() { const el = document.getElementById('ps-sync-status'); if (el) el.textContent = lineText(); }

  function profileHtml(isFr) {
    if (!entitled()) return '';
    const e = E().get(), on = !optedOut(e.uid);
    const label = isFr ? 'Synchroniser favoris et historique' : 'Sync favorites and history';
    return '<div class="ps-toggle-row ps-sync-row"><span id="ps-sync-label">' + label + '</span>'
      + '<label class="toggle"><input type="checkbox" id="ps-sync-toggle" ' + (on ? 'checked' : '') + ' aria-labelledby="ps-sync-label" onchange="TVHSync.setEnabled(this.checked)"><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>'
      + '<p class="ps-note" id="ps-sync-status" role="status" aria-live="polite">' + lineText() + '</p>'
      + '<button type="button" class="ps-link" onclick="TVHSync.erase()">' + (isFr ? 'Effacer mes données synchronisées' : 'Delete my synced data') + '</button>'
      + '<p class="ps-note" id="ps-sync-msg" role="status" aria-live="polite"></p>';
  }

  window.TVHSync = {
    status: () => Object.assign({}, S), active, now: () => schedule(0), setEnabled, erase, profileHtml,
  };
  // Si l'offre était déjà connue avant ce script (ordre de chargement), on évalue tout de suite.
  if (E()) evaluate();
})();
