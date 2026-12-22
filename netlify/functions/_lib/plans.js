'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/plans.js : offres, limites, correspondance prix Stripe → offre, calcul du droit.
   Les limites sont des PROPOSITIONS à valider par le propriétaire (un seul endroit : ici).
   Le client affiche les mêmes valeurs (js/plans.js) ; un test vérifie qu'elles sont identiques.
   ════════════════════════════════════════════════════════════ */
const { env, PRICE_VARS } = require('./env');

const DAY = 86400000;

const PLANS = {
  free:    { rank: 0, sync: false, batch: false, historyMax: 200,  historyDays: 90,  favoritesMax: 200  },
  premium: { rank: 1, sync: true,  batch: false, historyMax: 500,  historyDays: 365, favoritesMax: 500,  amounts: { month: 599, year: 5999 } },
  plus:    { rank: 2, sync: true,  batch: true,  historyMax: 2000, historyDays: 730, favoritesMax: 2000, amounts: { month: 899, year: 8999 } },
};
const CURRENCY = 'eur';

function limitsFor(plan) {
  const p = PLANS[plan] || PLANS.free;
  return { sync: p.sync, batch: p.batch, historyMax: p.historyMax, historyDays: p.historyDays, favoritesMax: p.favoritesMax };
}

/** Liste blanche côté serveur : identifiant de prix Stripe → { plan, interval }. Le client ne choisit JAMAIS un identifiant de prix. */
function priceMap() {
  const m = {};
  Object.keys(PRICE_VARS).forEach(name => {
    const id = env(name);
    if (id) m[id] = { plan: PRICE_VARS[name][0], interval: PRICE_VARS[name][1] };
  });
  return m;
}
function priceIdFor(plan, interval) {
  const name = Object.keys(PRICE_VARS).find(n => PRICE_VARS[n][0] === plan && PRICE_VARS[n][1] === interval);
  return name ? env(name) : '';
}

function graceDays() {
  const n = parseInt(env('GRACE_DAYS'), 10);
  return Number.isFinite(n) && n >= 0 && n <= 30 ? n : 3;
}

const iso = s => (Number.isFinite(s) ? new Date(s * 1000).toISOString() : null);

/**
 * Droit dérivé d'un abonnement Stripe (objet Subscription).
 *  · active / trialing  → offre payée, accès jusqu'à la fin de période + 3 jours de marge (renouvellement en cours).
 *  · past_due           → accès conservé GRACE_DAYS jours à partir du DÉBUT de la période impayée (pas de mois offert).
 *  · le reste           → Free.
 * `accessUntil` est relu à chaque contrôle : si un webhook était perdu, l'accès finit quand même par expirer.
 */
function deriveEntitlement(sub, nowMs) {
  const map = priceMap();
  const items = (sub && sub.items && sub.items.data) || [];
  const hit = items.map(i => map[i && i.price && i.price.id]).find(Boolean);
  const base = {
    plan: 'free', status: String((sub && sub.status) || 'none'), interval: null,
    currentPeriodEnd: iso(sub && sub.current_period_end), currentPeriodStart: iso(sub && sub.current_period_start),
    cancelAtPeriodEnd: !!(sub && sub.cancel_at_period_end), accessUntil: null,
    stripeSubscriptionId: (sub && sub.id) || null,
    priceId: (items[0] && items[0].price && items[0].price.id) || null,
  };
  if (!hit) return base;                                          // prix inconnu : jamais d'offre payée par défaut
  const status = base.status;
  const end = sub.current_period_end * 1000, start = sub.current_period_start * 1000;
  if ((status === 'active' || status === 'trialing') && Number.isFinite(end)) {
    base.plan = hit.plan; base.interval = hit.interval; base.accessUntil = new Date(end + 3 * DAY).toISOString();
  } else if (status === 'past_due' && Number.isFinite(start)) {
    const until = start + graceDays() * DAY;
    if (until > nowMs) { base.plan = hit.plan; base.interval = hit.interval; base.accessUntil = new Date(until).toISOString(); }
    else { base.interval = hit.interval; }
  } else { base.interval = hit.interval; }
  return base;
}

/** Offre EFFECTIVE d'un document de droit stocké (tient compte de l'expiration). */
function effectivePlan(doc, nowMs) {
  if (!doc || !PLANS[doc.plan] || doc.plan === 'free') return 'free';
  const until = Date.parse(doc.accessUntil || '');
  return Number.isFinite(until) && until > nowMs ? doc.plan : 'free';
}

module.exports = { PLANS, CURRENCY, limitsFor, priceMap, priceIdFor, graceDays, deriveEntitlement, effectivePlan, DAY };
