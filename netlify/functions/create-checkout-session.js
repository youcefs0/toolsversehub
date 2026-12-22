'use strict';
/* Ouvre une session de paiement Stripe (abonnement, MODE TEST). Le client ne choisit que l'offre et la périodicité :
   l'identifiant de prix vient d'une liste blanche serveur, et son montant est recontrôlé chez Stripe avant la session. */
const { json, wrap, checkOrigin, requireBilling, readJson, siteUrl, HttpError, LOCAL_TEST } = require('./_lib/env');
const { requireUser } = require('./_lib/auth');
const { stripe } = require('./_lib/stripe');
const { PLANS, CURRENCY, priceIdFor, effectivePlan } = require('./_lib/plans');
const { readRaw, linkCustomer } = require('./_lib/billing');

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });
  checkOrigin(event);
  requireBilling();
  const user = await requireUser(event);
  if (!user.emailVerified) throw new HttpError(403, 'email_not_verified');

  const body = readJson(event, 2000);
  const plan = String(body.plan || ''), interval = String(body.interval || '');
  if (!['premium', 'plus'].includes(plan) || !['month', 'year'].includes(interval)) throw new HttpError(400, 'bad_request');

  const now = Date.now();
  const cur = await readRaw(user.uid);
  if (cur && effectivePlan(cur, now) !== 'free') throw new HttpError(409, 'already_subscribed');   // changements d'offre : portail client

  const priceId = priceIdFor(plan, interval);
  const price = await stripe('GET', '/v1/prices/' + encodeURIComponent(priceId));
  const expected = PLANS[plan].amounts[interval];
  if (!price.active || price.type !== 'recurring' || price.currency !== CURRENCY || price.unit_amount !== expected
      || !price.recurring || price.recurring.interval !== interval || price.recurring.interval_count !== 1) {
    throw new HttpError(409, 'price_mismatch');                                                  // le prix Stripe ne correspond pas à l'offre annoncée
  }

  let customer = cur && cur.stripeCustomerId;
  if (!customer) {
    const c = await stripe('POST', '/v1/customers', { email: user.email || undefined, metadata: { uid: user.uid } }, 'tvh-cus-' + user.uid);
    customer = c.id;
    await linkCustomer(user.uid, customer, now);
  }

  const site = siteUrl();
  const session = await stripe('POST', '/v1/checkout/sessions', {
    mode: 'subscription',
    customer,
    client_reference_id: user.uid,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: { metadata: { uid: user.uid, plan, interval } },
    success_url: site + '/offres?checkout=success',
    cancel_url: site + '/offres?checkout=cancel',
    billing_address_collection: 'auto',
    locale: 'auto',
  });
  const url = String(session.url || '');
  if (!(LOCAL_TEST() ? /^https?:\/\//.test(url) : /^https:\/\/checkout\.stripe\.com\//.test(url))) throw new HttpError(502, 'stripe_error');
  return json(200, { url });
});
