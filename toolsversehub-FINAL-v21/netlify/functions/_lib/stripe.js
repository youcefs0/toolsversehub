'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/stripe.js : appels à l'API Stripe (mode TEST uniquement) et vérification de signature des webhooks.
   La clé secrète n'existe que dans les variables d'environnement Netlify : jamais dans le code, jamais dans le navigateur.
   ════════════════════════════════════════════════════════════ */
const crypto = require('crypto');
const { env, HttpError, endpoint } = require('./env');

const API_VERSION = '2024-06-20';   // version figée : la forme des objets que ce code lit ne change pas sans action de notre part

/** Encodage « formulaire » imbriqué de Stripe : a[b]=1, items[0][price]=x. */
function form(obj, prefix, out) {
  out = out || [];
  Object.keys(obj).forEach(k => {
    const v = obj[k], name = prefix ? prefix + '[' + k + ']' : k;
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach((x, i) => (x && typeof x === 'object') ? form(x, name + '[' + i + ']', out) : out.push(encodeURIComponent(name + '[' + i + ']') + '=' + encodeURIComponent(x)));
    else if (typeof v === 'object') form(v, name, out);
    else out.push(encodeURIComponent(name) + '=' + encodeURIComponent(v));
  });
  return out;
}

async function stripe(method, path, params, idempotencyKey) {
  const key = env('STRIPE_SECRET_KEY');
  if (!/^(sk|rk)_test_/.test(key)) throw new HttpError(503, 'billing_disabled');       // refus absolu d'une clé de production
  const headers = { Authorization: 'Bearer ' + key, 'Stripe-Version': env('STRIPE_API_VERSION') || API_VERSION };
  let url = endpoint('TVH_STRIPE_URL', 'https://api.stripe.com') + path, body;
  if (method === 'GET') { if (params) url += '?' + form(params).join('&'); }
  else { headers['Content-Type'] = 'application/x-www-form-urlencoded'; body = form(params || {}).join('&'); }
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  const res = await fetch(url, { method, headers, body });
  let data = null;
  try { data = await res.json(); } catch (e) { /* corps vide */ }
  if (!res.ok) {
    console.error('[stripe] ' + method + ' ' + path.replace(/\/[a-z]{2,4}_[A-Za-z0-9]+/g, '/:id') + ' → ' + res.status + ' ' + ((data && data.error && data.error.code) || ''));
    throw new HttpError(res.status === 404 ? 404 : 502, 'stripe_error');
  }
  return data;
}

/**
 * Vérifie l'en-tête Stripe-Signature sur le corps BRUT.
 * Schéma : t=<horodatage>,v1=<HMAC-SHA256 hex de "t.corps">. Tolérance 5 min (rejeu), comparaison à temps constant.
 */
function verifyWebhook(rawBody, sigHeader, secret, nowMs, toleranceSec) {
  const parts = String(sigHeader || '').split(',').map(s => s.trim());
  const t = (parts.find(p => p.startsWith('t=')) || '').slice(2);
  const sigs = parts.filter(p => p.startsWith('v1=')).map(p => p.slice(3));
  if (!/^\d{9,12}$/.test(t) || !sigs.length || !secret) throw new HttpError(400, 'bad_signature');
  const now = Math.floor((nowMs || Date.now()) / 1000);
  if (Math.abs(now - Number(t)) > (toleranceSec || 300)) throw new HttpError(400, 'signature_expired');
  const expected = crypto.createHmac('sha256', secret).update(t + '.').update(rawBody).digest();
  const okAny = sigs.some(s => {
    if (!/^[0-9a-f]{64}$/.test(s)) return false;
    return crypto.timingSafeEqual(Buffer.from(s, 'hex'), expected);
  });
  if (!okAny) throw new HttpError(400, 'bad_signature');
  return true;
}

module.exports = { stripe, verifyWebhook, form, API_VERSION };
