/* ════════════════════════════════════════════════════════════
   entitlements.js : l'offre de la personne connectée, TOUJOURS vérifiée par le serveur.

   · Aucune information d'offre n'est lue dans le navigateur (plus de drapeau « premium » modifiable) :
     la source est la fonction « me », qui contrôle le jeton Firebase puis relit les droits écrits par le webhook Stripe.
   · Sans connexion, sans paiement configuré, hors ligne ou en cas d'erreur : offre Free (jamais d'avantage payant sans preuve).
   · Le paiement lui-même se fait chez Stripe (page hébergée) : ce site ne voit et ne stocke aucun numéro de carte.
   · MODE TEST : tant que le serveur le déclare, aucun vrai prélèvement n'est possible.

   Évènements : « tvh-entitlement » (detail = instantané). Consommé par js/plans.js, js/sync.js, la publicité (index.html).
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const FN = '/.netlify/functions/';
  const FREE = { sync: false, batch: false, historyMax: 200, historyDays: 90, favoritesMax: 200 };
  const S = {
    billing: 'unknown',            // 'unknown' | 'enabled' | 'disabled'
    mode: 'test',                  // « test » tant que le serveur n'est pas en production (bandeau d'avertissement)
    loaded: false,                 // l'offre de la personne actuelle est connue (ou on y a renoncé)
    uid: null, plan: 'free', status: 'none', interval: null, currentPeriodEnd: null,
    cancelAtPeriodEnd: false, hasCustomer: false, emailVerified: false,
    limits: Object.assign({}, FREE), error: null,
  };
  let userKnown = false, probing = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fr = () => !(window.state && window.state.lang === 'en');

  function snapshot() { return Object.assign({}, S, { limits: Object.assign({}, S.limits) }); }
  function notify() {
    try { if (window.TVHPersonal) TVHPersonal.setPlanLimits(S.plan === 'free' ? null : S.limits); } catch (e) {}
    try { document.body.classList.toggle('is-premium', S.plan !== 'free'); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('tvh-entitlement', { detail: snapshot() })); } catch (e) {}
  }
  function resetPlan() {
    S.plan = 'free'; S.status = 'none'; S.interval = null; S.currentPeriodEnd = null; S.cancelAtPeriodEnd = false;
    S.hasCustomer = false; S.emailVerified = false; S.limits = Object.assign({}, FREE); S.error = null;
  }

  // ── Appels aux fonctions serveur ────────────────────────────
  async function api(name, o, retried) {
    o = o || {};
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), o.timeout || 8000);
    try {
      const headers = {};
      if (o.auth) {
        const tk = (window.TVHAuth && TVHAuth.getIdToken) ? await TVHAuth.getIdToken(!!retried) : null;
        if (!tk) return { ok: false, status: 401, code: 'auth_required' };
        headers.Authorization = 'Bearer ' + tk;
      }
      if (o.body) headers['Content-Type'] = 'application/json';
      const res = await fetch(FN + name + (o.query || ''), {
        method: o.method || 'GET', headers, body: o.body ? JSON.stringify(o.body) : undefined,
        signal: ctl.signal, cache: 'no-store', credentials: 'omit',
      });
      if (!/json/.test(res.headers.get('content-type') || '')) return { ok: false, status: res.status, code: 'not_json' };   // site sans fonctions : la page d'accueil est renvoyée
      let data = null; try { data = await res.json(); } catch (e) {}
      if (res.status === 401 && o.auth && !retried && data && (data.error === 'token_expired' || data.error === 'invalid_token')) return api(name, o, true);
      return { ok: res.ok, status: res.status, code: (data && data.error) || null, data };
    } catch (e) { return { ok: false, status: 0, code: 'network' }; }
    finally { clearTimeout(timer); }
  }

  // Le résultat de la sonde est gardé 30 min (2 min si le paiement est fermé) : il ne sert qu'à afficher ou non les boutons (le serveur contrôle tout le reste)
  // et évite un appel de fonction (donc des crédits Netlify) à chaque page vue.
  const PROBE_KEY = 'tvh_bill', PROBE_TTL = 30 * 60 * 1000, PROBE_TTL_CLOSED = 2 * 60 * 1000;   // « fermé » est relu plus vite : le propriétaire peut ouvrir le paiement sans attendre 30 min
  function probeCached() {
    try { const c = JSON.parse(localStorage.getItem(PROBE_KEY) || 'null'); if (c && typeof c.e === 'boolean' && Date.now() - c.t < (c.e ? PROBE_TTL : PROBE_TTL_CLOSED)) return c; } catch (e) {}
    return null;
  }
  function probe(force) {
    if (probing && !force) return probing;
    const hit = force ? null : probeCached();
    if (hit) { S.billing = hit.e ? 'enabled' : 'disabled'; S.mode = hit.m === 'live' ? 'live' : 'test'; probing = Promise.resolve(S.billing); return probing; }
    probing = api('billing-status', { timeout: 6000 }).then(r => {
      const answered = r.ok || r.code === 'not_json';
      S.billing = (r.ok && r.data && r.data.enabled === true) ? 'enabled' : 'disabled';
      S.mode = (r.ok && r.data && r.data.mode === 'live') ? 'live' : 'test';
      if (answered) { try { localStorage.setItem(PROBE_KEY, JSON.stringify({ t: Date.now(), e: S.billing === 'enabled', m: S.mode })); } catch (e) {} }
      else probing = null;                                       // erreur passagère : on réessaiera
      return S.billing;
    });
    return probing;
  }

  async function refresh() {
    await probe();
    const uid = S.uid;
    if (!uid || S.billing !== 'enabled') { resetPlan(); S.loaded = userKnown; notify(); return snapshot(); }
    const r = await api('me', { auth: true });
    if (S.uid !== uid) return snapshot();                       // la personne a changé entre-temps
    if (r.ok && r.data && typeof r.data.plan === 'string') {
      S.plan = r.data.plan; S.status = r.data.status || 'none'; S.interval = r.data.interval || null;
      S.currentPeriodEnd = r.data.currentPeriodEnd || null; S.cancelAtPeriodEnd = !!r.data.cancelAtPeriodEnd;
      S.hasCustomer = !!r.data.hasCustomer; S.emailVerified = !!r.data.emailVerified;
      S.limits = Object.assign({}, FREE, r.data.limits || {}); S.error = null;
    } else {
      S.error = r.code || 'error';
      if (!S.loaded) resetPlan();                               // jamais d'avantage payant sans preuve ; une erreur passagère ne retire pas une offre déjà vérifiée
    }
    S.loaded = true; notify();
    return snapshot();
  }

  function onUser(uid) {
    userKnown = true;
    if (uid === S.uid && S.loaded) return;
    S.uid = uid; S.loaded = false; resetPlan();
    if (!uid) { S.loaded = true; notify(); return; }
    notify();                                                   // retour à Free le temps de la vérification
    refresh();
  }

  function isReadyNow() { return userKnown && S.loaded; }
  function onChange(fn) { const h = e => fn(e.detail); document.addEventListener('tvh-entitlement', h); return () => document.removeEventListener('tvh-entitlement', h); }
  /** Résout quand l'identité ET l'offre sont connues, ou après le délai (offre alors Free). */
  function ready(ms) {
    return new Promise(res => {
      if (isReadyNow()) return res(snapshot());
      let off = () => {};
      const to = setTimeout(() => { off(); res(snapshot()); }, ms || 5000);
      off = onChange(() => { if (isReadyNow()) { clearTimeout(to); off(); res(snapshot()); } });
    });
  }

  // ── Actions : paiement et portail (pages hébergées par Stripe) ──
  const goodUrl = u => /^https:\/\/(checkout|billing)\.stripe\.com\//.test(u) || /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u);
  async function redirectTo(name, body) {
    if (!S.uid) return { ok: false, code: 'auth_required' };
    const o = { method: 'POST', auth: true, body: body || {}, timeout: 20000 };
    let r = await api(name, o);
    // Le jeton garde l'ancien état « e-mail non vérifié » jusqu'à son renouvellement : si le site sait que l'adresse est vérifiée, on renouvelle une fois.
    if (!r.ok && r.code === 'email_not_verified' && window.state && state.user && state.user.emailVerified) r = await api(name, o, true);
    if (r.ok && r.data && goodUrl(String(r.data.url || ''))) { window.location.assign(r.data.url); return { ok: true }; }
    return { ok: false, code: r.code || 'error' };
  }
  const checkout = (plan, interval) => redirectTo('create-checkout-session', { plan, interval });
  const portal = () => redirectTo('create-portal-session', {});

  /** Après le retour de Stripe : attend que le webhook ait écrit l'offre (quelques secondes). */
  async function waitForPlan(maxMs) {
    const end = Date.now() + (maxMs || 30000);
    while (Date.now() < end) {
      await refresh();
      if (S.plan !== 'free') return true;
      await sleep(2000);
    }
    return false;
  }

  const NAMES = { free: 'Free', premium: 'Premium', plus: 'Premium Plus' };
  function dateLabel(iso) {
    const t = Date.parse(iso || ''); if (!Number.isFinite(t)) return '';
    return new Date(t).toLocaleDateString(fr() ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function planName(p) { return NAMES[p || S.plan] || 'Free'; }
  /** Ligne d'état (« Se termine le … » / « Renouvelée le … ») de l'abonnement. */
  function periodNote() {
    if (S.plan === 'free') return '';
    const d = dateLabel(S.currentPeriodEnd); if (!d) return '';
    if (S.cancelAtPeriodEnd) return fr() ? 'Résiliée : l\'offre reste active jusqu\'au ' + d + '.' : 'Cancelled: the plan stays active until ' + d + '.';
    if (S.status === 'past_due') return fr() ? 'Paiement en attente : mettez à jour votre carte dans « Gérer l\'abonnement ».' : 'Payment pending: update your card in “Manage subscription”.';
    return fr() ? 'Renouvelée le ' + d + '.' : 'Renews on ' + d + '.';
  }

  const MSG = {
    fr: {
      auth_required: 'Connectez-vous pour continuer.', email_not_verified: 'Confirmez d\'abord votre adresse e-mail (lien reçu par e-mail), puis réessayez.',
      already_subscribed: 'Vous avez déjà un abonnement : utilisez « Gérer l\'abonnement ».', billing_disabled: 'Le paiement n\'est pas disponible pour le moment.',
      price_mismatch: 'Cette offre est momentanément indisponible. Réessayez plus tard.', no_customer: 'Aucun abonnement à gérer pour ce compte.',
      network: 'Connexion impossible. Vérifiez votre réseau puis réessayez.', error: 'Une erreur est survenue. Réessayez dans un instant.',
    },
    en: {
      auth_required: 'Sign in to continue.', email_not_verified: 'Confirm your e-mail address first (link sent by e-mail), then try again.',
      already_subscribed: 'You already have a subscription: use “Manage subscription”.', billing_disabled: 'Payment is not available right now.',
      price_mismatch: 'This plan is temporarily unavailable. Try again later.', no_customer: 'No subscription to manage for this account.',
      network: 'Cannot connect. Check your network and try again.', error: 'Something went wrong. Try again in a moment.',
    },
  };
  const message = code => (MSG[fr() ? 'fr' : 'en'][code]) || MSG[fr() ? 'fr' : 'en'].error;

  // ── Bloc « offre » du panneau profil ────────────────────────
  function profileHtml(isFr) {
    if (S.billing !== 'enabled' || !S.uid) return '';
    const e = window._esc || (x => String(x));
    if (S.plan === 'free') {
      return '<p class="ps-note">' + (isFr ? 'Offre Free : tous les outils, favoris et historique sur cet appareil.' : 'Free plan: every tool, favorites and history on this device.') + '</p>'
        + '<a class="ps-link" href="/offres" onclick="return openPlans()">' + (isFr ? 'Voir les offres' : 'See plans') + '</a>';
    }
    let h = '<p class="ps-note">' + e(periodNote()) + '</p>'
      + (S.limits.batch ? '<button type="button" class="bp" onclick="return TVHPremiumUI.openBatch()">' + (isFr ? 'Lots d\'images' : 'Image batches') + '</button>' : '')
      + '<button type="button" class="bp" id="ps-portal" onclick="TVHEntitlements.openPortalFromUi(this)">' + (isFr ? 'Gérer l\'abonnement' : 'Manage subscription') + '</button>'
      + '<p class="ps-note" id="ps-plan-msg" role="status" aria-live="polite"></p>';
    if (window.TVHSync && TVHSync.profileHtml) h += TVHSync.profileHtml(isFr);
    return h;
  }
  async function openPortalFromUi(btn) {
    const msg = document.getElementById('ps-plan-msg');
    if (btn) btn.disabled = true;
    const r = await portal();
    if (!r.ok) { if (msg) msg.textContent = message(r.code); if (btn) btn.disabled = false; }
  }

  window.TVHEntitlements = {
    FREE_LIMITS: FREE,
    get: snapshot, isPaid: () => S.plan !== 'free', can: f => S.limits[f] === true,
    ready, onChange, refresh, probe, api, checkout, portal, waitForPlan,
    planName, periodNote, dateLabel, message, profileHtml, openPortalFromUi,
  };

  document.addEventListener('tvh-user', e => onUser(e.detail && e.detail.uid ? e.detail.uid : null));
  if (window._tvhUserResolved) onUser(window.state && window.state.user ? window.state.user.id : null);
  // La sonde part tôt : l'état du paiement est connu quand la personne ouvre /offres ou se connecte.
  if (/^https?:$/.test(location.protocol)) probe();
})();
