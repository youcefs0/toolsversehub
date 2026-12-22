'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/firestore.js : Firestore via l'API REST, compte de service, sans bibliothèque.
   · Les règles de sécurité Firestore refusent TOUT accès client (voir firestore.rules) : seules ces fonctions écrivent.
   · Documents « plats » (chaînes, entiers, booléens, horodatages) ; les listes sont stockées en JSON dans une chaîne.
   ════════════════════════════════════════════════════════════ */
const crypto = require('crypto');
const { env, HttpError, endpoint, projectId } = require('./env');

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
let tokenCache = { token: '', until: 0 };

const b64url = b => Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

/** Accepte une clé PEM (avec \n littéraux ou vrais retours à la ligne) ou le corps base64 seul. */
function privateKeyPem() {
  let k = env('FIREBASE_PRIVATE_KEY').replace(/^"|"$/g, '').replace(/\\n/g, '\n');
  if (!/-----BEGIN/.test(k)) {
    const body = k.replace(/\s+/g, '');
    k = '-----BEGIN PRIVATE KEY-----\n' + (body.match(/.{1,64}/g) || []).join('\n') + '\n-----END PRIVATE KEY-----\n';
  }
  return k;
}

async function accessToken() {
  const now = Date.now();
  if (tokenCache.token && tokenCache.until > now + 60000) return tokenCache.token;
  const iat = Math.floor(now / 1000);
  const url = endpoint('TVH_TOKEN_URL', TOKEN_URL);
  const claims = { iss: env('FIREBASE_CLIENT_EMAIL'), scope: 'https://www.googleapis.com/auth/datastore', aud: url, iat, exp: iat + 3600 };
  const unsigned = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64url(JSON.stringify(claims));
  let sig;
  try { sig = crypto.sign('RSA-SHA256', Buffer.from(unsigned), privateKeyPem()); }
  catch (e) { throw new HttpError(503, 'firebase_key_invalid'); }
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + encodeURIComponent(unsigned + '.' + b64url(sig)),
  });
  if (!res.ok) throw new HttpError(503, 'firebase_auth_failed');
  const body = await res.json();
  tokenCache = { token: body.access_token, until: now + (Number(body.expires_in) || 3600) * 1000 };
  return tokenCache.token;
}

function base() {
  return endpoint('TVH_FIRESTORE_URL', 'https://firestore.googleapis.com') + '/v1/projects/' + encodeURIComponent(projectId()) + '/databases/(default)/documents';
}
function docPath(path) {
  const segs = String(path).split('/');
  if (segs.length % 2 !== 0 || segs.some(s => !/^[A-Za-z0-9_.@-]{1,200}$/.test(s) || s === '.' || s === '..')) throw new HttpError(500, 'bad_doc_path');
  return segs.map(encodeURIComponent).join('/');
}

function encodeValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: String(v) };
}
function decodeValue(f) {
  if ('stringValue' in f) return f.stringValue;
  if ('integerValue' in f) return Number(f.integerValue);
  if ('doubleValue' in f) return f.doubleValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return f.timestampValue;
  return null;
}
const encodeDoc = obj => ({ fields: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, encodeValue(v)])) });
const decodeDoc = d => Object.fromEntries(Object.entries((d && d.fields) || {}).map(([k, v]) => [k, decodeValue(v)]));

async function call(method, path, query, body) {
  const url = base() + '/' + docPath(path) + (query ? '?' + query : '');
  const res = await fetch(url, {
    method, headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res;
}

/** Lit un document : { exists, data, updateTime }. */
async function getDoc(path) {
  const res = await call('GET', path);
  if (res.status === 404) return { exists: false, data: null, updateTime: null };
  if (!res.ok) throw new HttpError(503, 'firestore_unavailable');
  const d = await res.json();
  return { exists: true, data: decodeDoc(d), updateTime: d.updateTime };
}

const isConflict = async res => {
  if (res.status === 409) return true;
  if (res.status !== 400 && res.status !== 412) return false;
  try { const b = await res.clone().json(); return /FAILED_PRECONDITION|ABORTED|ALREADY_EXISTS/.test(JSON.stringify(b)); } catch (e) { return false; }
};

/**
 * Écrit (remplace) un document. `pre` : { exists:false } (création seule) ou { updateTime } (modification si inchangé).
 * Renvoie { ok:true, updateTime } ou { ok:false, conflict:true }.
 */
async function setDoc(path, obj, pre) {
  let q = '';
  if (pre && pre.exists === false) q = 'currentDocument.exists=false';
  else if (pre && pre.updateTime) q = 'currentDocument.updateTime=' + encodeURIComponent(pre.updateTime);
  const res = await call('PATCH', path, q, encodeDoc(obj));
  if (res.ok) { const d = await res.json(); return { ok: true, updateTime: d.updateTime }; }
  if (await isConflict(res)) return { ok: false, conflict: true };
  throw new HttpError(503, 'firestore_unavailable');
}

async function deleteDoc(path) {
  const res = await call('DELETE', path);
  if (!res.ok && res.status !== 404) throw new HttpError(503, 'firestore_unavailable');
  return true;
}

module.exports = { getDoc, setDoc, deleteDoc, _resetToken: () => { tokenCache = { token: '', until: 0 }; } };
