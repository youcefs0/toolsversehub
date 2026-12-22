'use strict';
/* Portail client Stripe : changer d'offre, mettre à jour la carte, résilier, voir les factures (MODE TEST). */
const { json, wrap, checkOrigin, requireBilling, siteUrl, HttpError, LOCAL_TEST } = require('./_lib/env');
const { requireUser } = require('./_lib/auth');
const { stripe } = require('./_lib/stripe');
const { readRaw } = require('./_lib/billing');

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });
  checkOrigin(event);
  requireBilling();
  const user = await requireUser(event);
  const cur = await readRaw(user.uid);
  if (!cur || !cur.stripeCustomerId) throw new HttpError(404, 'no_customer');
  const session = await stripe('POST', '/v1/billing_portal/sessions', { customer: cur.stripeCustomerId, return_url: siteUrl() + '/offres' });
  const url = String(session.url || '');
  if (!(LOCAL_TEST() ? /^https?:\/\//.test(url) : /^https:\/\/billing\.stripe\.com\//.test(url))) throw new HttpError(502, 'stripe_error');
  return json(200, { url });
});
