'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/billing.js : lecture / écriture des droits (collection Firestore « entitlements »).
   Le serveur est le SEUL à écrire ici (webhook Stripe) ; le navigateur n'a aucun accès à Firestore.
   ════════════════════════════════════════════════════════════ */
const { getDoc, setDoc } = require('./firestore');
const { limitsFor, effectivePlan, deriveEntitlement } = require('./plans');

const entPath = uid => 'entitlements/' + uid;
const custPath = cus => 'stripeCustomers/' + cus;

/** Droits d'un utilisateur, prêts à être renvoyés au navigateur (jamais d'identifiant Stripe). */
async function readEntitlement(uid, nowMs) {
  const d = await getDoc(entPath(uid));
  return publicView(d.exists ? d.data : null, nowMs);
}

function publicView(doc, nowMs) {
  const plan = effectivePlan(doc, nowMs);
  return {
    plan,
    status: (doc && doc.status) || 'none',
    interval: plan === 'free' ? null : ((doc && doc.interval) || null),
    currentPeriodEnd: plan === 'free' ? null : ((doc && doc.currentPeriodEnd) || null),
    cancelAtPeriodEnd: plan === 'free' ? false : !!(doc && doc.cancelAtPeriodEnd),
    hasCustomer: !!(doc && doc.stripeCustomerId),
    limits: limitsFor(plan),
    mode: 'test',
  };
}

async function readRaw(uid) {
  const d = await getDoc(entPath(uid));
  return d.exists ? d.data : null;
}

async function uidForCustomer(cus) {
  if (!/^cus_[A-Za-z0-9]+$/.test(String(cus || ''))) return null;
  const d = await getDoc(custPath(cus));
  return d.exists && d.data.uid ? d.data.uid : null;
}

/** Associe un client Stripe à un utilisateur (les deux sens). */
async function linkCustomer(uid, cus, nowMs) {
  await setDoc(custPath(cus), { uid, createdAt: new Date(nowMs) });
  const cur = await readRaw(uid);
  await setDoc(entPath(uid), Object.assign({ plan: 'free', status: 'none' }, cur || {}, { stripeCustomerId: cus, updatedAt: new Date(nowMs), mode: 'test' }));
}

const MS_LIVE = new Set(['active', 'trialing', 'past_due']);

/**
 * Écrit les droits dérivés d'un abonnement Stripe (objet relu chez Stripe, donc à jour).
 * Un ancien abonnement terminé ne peut pas écraser un abonnement actuel d'un autre identifiant.
 */
async function applySubscription(uid, sub, nowMs) {
  const cur = await readRaw(uid);
  const ent = deriveEntitlement(sub, nowMs);
  if (cur && cur.stripeSubscriptionId && cur.stripeSubscriptionId !== sub.id && cur.plan !== 'free'
      && effectivePlan(cur, nowMs) !== 'free' && !MS_LIVE.has(sub.status)) {
    return { ignored: 'stale_subscription' };
  }
  const doc = {
    plan: ent.plan, status: ent.status, interval: ent.interval,
    currentPeriodEnd: ent.currentPeriodEnd, accessUntil: ent.accessUntil, cancelAtPeriodEnd: ent.cancelAtPeriodEnd,
    stripeCustomerId: (cur && cur.stripeCustomerId) || (typeof sub.customer === 'string' ? sub.customer : (sub.customer && sub.customer.id) || null),
    stripeSubscriptionId: ent.stripeSubscriptionId, priceId: ent.priceId,
    updatedAt: new Date(nowMs), mode: 'test',
  };
  await setDoc(entPath(uid), doc);
  return { plan: ent.plan, status: ent.status };
}

module.exports = { readEntitlement, readRaw, publicView, uidForCustomer, linkCustomer, applySubscription, entPath };
