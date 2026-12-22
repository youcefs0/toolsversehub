'use strict';
/* Réception des événements Stripe (MODE TEST). Signature vérifiée sur le corps brut, événement rejoué sans effet (idempotence),
   et l'abonnement est TOUJOURS relu chez Stripe avant d'écrire un droit : l'ordre d'arrivée des événements n'a donc pas d'importance. */
const { json, wrap, header, env, HttpError, requireBilling } = require('./_lib/env');
const { stripe, verifyWebhook } = require('./_lib/stripe');
const { getDoc, setDoc } = require('./_lib/firestore');
const { uidForCustomer, linkCustomer, applySubscription } = require('./_lib/billing');

const HANDLED = new Set([
  'checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted',
  'invoice.paid', 'invoice.payment_failed',
]);

const idOf = v => (typeof v === 'string' ? v : (v && v.id) || null);

function subscriptionIdOf(type, obj) {
  if (type === 'checkout.session.completed') return idOf(obj.subscription);
  if (type.startsWith('customer.subscription.')) return obj.id;
  // facture : champ historique ou nouvelle structure
  return idOf(obj.subscription) || idOf(obj.parent && obj.parent.subscription_details && obj.parent.subscription_details.subscription);
}

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });
  requireBilling();
  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64') : Buffer.from(event.body || '', 'utf8');
  verifyWebhook(raw, header(event, 'stripe-signature'), env('STRIPE_WEBHOOK_SECRET'), Date.now(), 300);

  let ev;
  try { ev = JSON.parse(raw.toString('utf8')); } catch (e) { throw new HttpError(400, 'bad_json'); }
  if (!ev || typeof ev.id !== 'string' || !/^evt_[A-Za-z0-9_]+$/.test(ev.id) || !ev.data || !ev.data.object) throw new HttpError(400, 'bad_event');
  if (ev.livemode === true) { console.error('[webhook] événement de production ignoré (mode test uniquement)'); return json(200, { received: true, ignored: 'livemode' }); }
  if (!HANDLED.has(ev.type)) return json(200, { received: true, ignored: 'type' });

  const seen = await getDoc('stripeEvents/' + ev.id);
  if (seen.exists) return json(200, { received: true, duplicate: true });

  const now = Date.now();
  const obj = ev.data.object;
  const subId = subscriptionIdOf(ev.type, obj);
  if (!subId || !/^sub_[A-Za-z0-9]+$/.test(subId)) return json(200, { received: true, ignored: 'no_subscription' });

  // Relire l'abonnement chez Stripe ; à défaut (supprimé), repli sur l'objet de l'événement d'abonnement.
  let sub;
  try { sub = await stripe('GET', '/v1/subscriptions/' + encodeURIComponent(subId)); }
  catch (e) {
    if (e instanceof HttpError && e.status === 404 && ev.type === 'customer.subscription.deleted') sub = obj; else throw e;
  }

  const customerId = idOf(sub.customer) || idOf(obj.customer);
  if (!customerId || !/^cus_[A-Za-z0-9]+$/.test(customerId)) return json(200, { received: true, ignored: 'no_customer' });
  let uid = await uidForCustomer(customerId);
  const claimed = (sub.metadata && sub.metadata.uid) || (ev.type === 'checkout.session.completed' ? obj.client_reference_id : null);
  if (uid && claimed && uid !== claimed) { console.error('[webhook] incohérence utilisateur/client ignorée'); return json(200, { received: true, ignored: 'uid_mismatch' }); }
  if (!uid && claimed) {
    // Premier contact : le client Stripe doit exister et porter le même uid dans ses métadonnées.
    let cus = null;
    try { cus = await stripe('GET', '/v1/customers/' + encodeURIComponent(customerId)); }
    catch (e) { if (!(e instanceof HttpError && e.status === 404)) throw e; }
    if (!cus || !cus.metadata || cus.metadata.uid !== claimed) { console.error('[webhook] client inconnu ignoré'); return json(200, { received: true, ignored: 'unknown_customer' }); }
    uid = claimed;
    await linkCustomer(uid, customerId, now);
  }
  if (!uid) return json(200, { received: true, ignored: 'unknown_customer' });

  const result = await applySubscription(uid, sub, now);
  await setDoc('stripeEvents/' + ev.id, { type: ev.type, processedAt: new Date(now) }, { exists: false });
  return json(200, Object.assign({ received: true }, result.ignored ? { ignored: result.ignored } : {}));
});
