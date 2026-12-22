'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/auth.js : vérification d'un jeton d'identité Firebase (RS256), sans bibliothèque.
   Règles Firebase : alg RS256, kid connu, aud = identifiant du projet, iss = securetoken.google.com/<projet>,
   exp dans le futur, iat/auth_time pas dans le futur, sub non vide.
   ════════════════════════════════════════════════════════════ */
const crypto = require('crypto');
const { HttpError, bearer, endpoint, projectId: getProjectId } = require('./env');

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let jwksCache = { keys: null, until: 0 };

async function loadJwks(force) {
  const now = Date.now();
  if (!force && jwksCache.keys && jwksCache.until > now) return jwksCache.keys;
  const res = await fetch(endpoint('TVH_JWKS_URL', JWKS_URL));
  if (!res.ok) throw new HttpError(503, 'auth_keys_unavailable');
  const body = await res.json();
  const cc = /max-age=(\d+)/.exec(res.headers.get('cache-control') || '');
  jwksCache = { keys: (body && body.keys) || [], until: now + Math.min((cc ? parseInt(cc[1], 10) : 3600), 21600) * 1000 };
  return jwksCache.keys;
}

const b64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');

async function verifyIdToken(token, nowMs) {
  const projectId = getProjectId();
  const parts = String(token || '').split('.');
  if (parts.length !== 3 || parts.some(p => !/^[A-Za-z0-9_-]+$/.test(p))) throw new HttpError(401, 'invalid_token');
  let header, claims;
  try { header = JSON.parse(b64u(parts[0]).toString('utf8')); claims = JSON.parse(b64u(parts[1]).toString('utf8')); }
  catch (e) { throw new HttpError(401, 'invalid_token'); }
  if (header.alg !== 'RS256' || !header.kid) throw new HttpError(401, 'invalid_token');

  let keys = await loadJwks(false);
  let jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) { keys = await loadJwks(true); jwk = keys.find(k => k.kid === header.kid); }   // rotation de clés
  if (!jwk) throw new HttpError(401, 'invalid_token');

  let ok = false;
  try {
    const pub = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    ok = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), pub, b64u(parts[2]));
  } catch (e) { ok = false; }
  if (!ok) throw new HttpError(401, 'invalid_token');

  const now = Math.floor((nowMs || Date.now()) / 1000);
  if (claims.aud !== projectId || claims.iss !== 'https://securetoken.google.com/' + projectId) throw new HttpError(401, 'invalid_token');
  if (!Number.isFinite(claims.exp) || claims.exp <= now) throw new HttpError(401, 'token_expired');
  if (!Number.isFinite(claims.iat) || claims.iat > now + 300) throw new HttpError(401, 'invalid_token');
  if (Number.isFinite(claims.auth_time) && claims.auth_time > now + 300) throw new HttpError(401, 'invalid_token');
  if (typeof claims.sub !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(claims.sub)) throw new HttpError(401, 'invalid_token');
  return {
    uid: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
    emailVerified: claims.email_verified === true,
  };
}

/** Utilisateur authentifié de la requête (jeton « Bearer » obligatoire). */
async function requireUser(event) {
  const t = bearer(event);
  if (!t) throw new HttpError(401, 'auth_required');
  return verifyIdToken(t);
}

module.exports = { verifyIdToken, requireUser, _resetCache: () => { jwksCache = { keys: null, until: 0 }; } };
