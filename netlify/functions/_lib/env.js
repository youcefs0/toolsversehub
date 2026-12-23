'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/env.js : configuration, réponses HTTP, erreurs.
   AUCUNE valeur secrète ici : tout vient des variables d'environnement Netlify.
   ════════════════════════════════════════════════════════════ */

const { parsePrivateKey, parseClientEmail } = require('./gkey');

// Le mode TEST du dépôt (simulateurs locaux) n'est JAMAIS activé sur Netlify : la variable n'y existe pas.
const LOCAL_TEST = () => process.env.TVH_TEST_MODE === '1';

function env(name) {
  const v = process.env[name];
  return (typeof v === 'string' && v.trim()) ? v.trim() : '';
}

class HttpError extends Error {
  constructor(status, code, message) { super(message || code); this.status = status; this.code = code; }
}

function json(status, body, extraHeaders) {
  return {
    statusCode: status,
    headers: Object.assign({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    }, extraHeaders || {}),
    body: JSON.stringify(body),
  };
}

/** Enveloppe commune : erreurs HttpError → JSON propre ; autres → 500 sans détail (jamais de secret dans les journaux). */
function wrap(handler) {
  return async (event, context) => {
    try {
      return await handler(event, context || {});
    } catch (err) {
      if (err instanceof HttpError) {
        if (err.status >= 500) console.error('[fn] refus ' + err.status + ' ' + err.code);          // la cause apparaît dans les journaux Netlify (code seul)
        return json(err.status, { error: err.code });
      }
      console.error('[fn] erreur interne :', (err && err.code) || (err && err.name) || 'inconnue');
      return json(500, { error: 'server_error' });
    }
  };
}

function header(event, name) {
  const h = (event && event.headers) || {};
  const k = Object.keys(h).find(x => x.toLowerCase() === name.toLowerCase());
  return k ? String(h[k]) : '';
}

function bearer(event) {
  const m = /^Bearer\s+([A-Za-z0-9._~+\/-]+=*)$/.exec(header(event, 'authorization').trim());
  return m ? m[1] : '';
}

/** Adresses autorisées pour les requêtes venant d'un navigateur (défense en plus du jeton). */
function allowedOrigins() {
  const out = new Set();
  ['SITE_URL', 'URL', 'DEPLOY_PRIME_URL', 'DEPLOY_URL'].forEach(n => {
    const v = env(n);
    if (v) { try { out.add(new URL(v).origin); } catch (e) { /* valeur invalide ignorée */ } }
  });
  if (LOCAL_TEST()) ['http://localhost:8080', 'http://localhost:8081', 'http://localhost:8095'].forEach(o => out.add(o));
  return out;
}

function checkOrigin(event) {
  const origin = header(event, 'origin');
  if (!origin) return;                              // appel hors navigateur : le jeton reste obligatoire
  if (!allowedOrigins().has(origin)) throw new HttpError(403, 'bad_origin');
}

/** Adresse publique du site, pour les retours de paiement. */
function siteUrl() {
  const raw = env('SITE_URL') || env('URL') || '';
  if (!raw) throw new HttpError(503, 'site_url_missing');
  try { return new URL(raw).origin; } catch (e) { throw new HttpError(503, 'site_url_invalid'); }
}

function readJson(event, maxBytes) {
  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  if (Buffer.byteLength(raw) > (maxBytes || 20000)) throw new HttpError(413, 'body_too_large');
  if (!raw) return {};
  try { const v = JSON.parse(raw); return (v && typeof v === 'object') ? v : {}; }
  catch (e) { throw new HttpError(400, 'bad_json'); }
}

function endpoint(name, productionUrl) {
  // Remplacements d'adresses réservés aux simulateurs locaux.
  return (LOCAL_TEST() && env(name)) ? env(name) : productionUrl;
}

const PRICE_VARS = {
  STRIPE_PRICE_PREMIUM_MONTHLY: ['premium', 'month'],
  STRIPE_PRICE_PREMIUM_YEARLY: ['premium', 'year'],
  STRIPE_PRICE_PLUS_MONTHLY: ['plus', 'month'],
  STRIPE_PRICE_PLUS_YEARLY: ['plus', 'year'],
};

/** Contrôle de configuration : renvoie les noms (jamais les valeurs) des variables manquantes ou invalides. */
function billingConfig() {
  const problems = [];
  const key = env('STRIPE_SECRET_KEY');
  if (!key) problems.push('STRIPE_SECRET_KEY');
  else if (!/^(sk|rk)_test_[A-Za-z0-9]+$/.test(key)) problems.push('STRIPE_SECRET_KEY:cle_de_test_obligatoire');
  if (!/^whsec_[A-Za-z0-9]+$/.test(env('STRIPE_WEBHOOK_SECRET'))) problems.push('STRIPE_WEBHOOK_SECRET');
  Object.keys(PRICE_VARS).forEach(n => { if (!/^price_[A-Za-z0-9]+$/.test(env(n))) problems.push(n); });
  const mail = parseClientEmail(env('FIREBASE_CLIENT_EMAIL'));                   // noms et catégories seulement : jamais une valeur
  if (mail.problem === 'absent') problems.push('FIREBASE_CLIENT_EMAIL');
  else if (mail.problem) problems.push('FIREBASE_CLIENT_EMAIL:' + mail.problem);
  const pk = parsePrivateKey(env('FIREBASE_PRIVATE_KEY'));
  if (pk.problem === 'absente') problems.push('FIREBASE_PRIVATE_KEY');
  else if (pk.problem) problems.push('FIREBASE_PRIVATE_KEY:' + pk.problem);
  if (!(env('SITE_URL') || env('URL'))) problems.push('SITE_URL');
  return { ok: problems.length === 0, mode: 'test', problems };
}

/** Identifiant du projet Firebase : public (il figure déjà dans js/firebase-auth.js), donc valeur par défaut sûre. */
function projectId() { return env('FIREBASE_PROJECT_ID') || 'toolsverse-59d46'; }

function requireBilling() {
  const c = billingConfig();
  if (!c.ok) throw new HttpError(503, 'billing_disabled');
}

module.exports = { env, HttpError, json, wrap, header, bearer, checkOrigin, siteUrl, readJson, endpoint, billingConfig, requireBilling, projectId, PRICE_VARS, LOCAL_TEST };
