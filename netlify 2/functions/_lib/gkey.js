'use strict';
/* ════════════════════════════════════════════════════════════
   _lib/gkey.js : lecture tolérante de l'identité du compte de service Firebase.
   Les valeurs collées dans Netlify arrivent sous plusieurs formes (valeur seule, ligne « "private_key": "…", »,
   fichier JSON entier, « \n » littéraux ou vrais retours à la ligne) : on en extrait la clé PEM dans tous les cas.
   Rien de secret n'est jamais renvoyé ni journalisé : seules des catégories d'erreur (« absente », « coupee »…) sortent d'ici.
   Révision 2 (23/12/2026) : mêmes règles de lecture ; fichier renvoyé pour déclencher un nouveau déploiement.
   ════════════════════════════════════════════════════════════ */
const crypto = require('crypto');

const memo = { raw: null, res: null };

function compute(raw) {
  let s = String(raw || '').trim();
  if (!s) return { pem: '', problem: 'absente' };
  if (s[0] === '{') {                                   // fichier JSON du compte de service collé en entier
    try { const j = JSON.parse(s); if (j && typeof j.private_key === 'string') s = j.private_key; } catch (e) { /* texte brut */ }
  }
  s = s.replace(/\\r/g, '').replace(/\\n/g, '\n').replace(/^\s*"?private_key"?\s*:\s*/i, '');
  const m = /-----BEGIN ((?:RSA )?PRIVATE KEY)-----([\s\S]*?)-----END (?:RSA )?PRIVATE KEY-----/.exec(s);
  const label = m ? m[1] : 'PRIVATE KEY';
  const body = (m ? m[2] : s).replace(/[^A-Za-z0-9+\/=]/g, '');   // guillemets, virgules, espaces, retours : tout ce qui n'est pas du base64 saute
  if (body.length < 100) return { pem: '', problem: 'illisible' };
  const pem = '-----BEGIN ' + label + '-----\n' + (body.match(/.{1,64}/g) || []).join('\n') + '\n-----END ' + label + '-----\n';
  try { crypto.createPrivateKey(pem); return { pem, problem: null }; }
  catch (e) { return { pem, problem: body.length < 1400 ? 'coupee' : 'illisible' }; }   // une clé RSA 2048 fait environ 1620 caractères
}

/** { pem, problem } — problem vaut null quand la clé est utilisable. Résultat mémorisé (la lecture coûte quelques millisecondes). */
function parsePrivateKey(raw) {
  if (memo.raw === raw && memo.res) return memo.res;
  const res = compute(raw);
  memo.raw = raw; memo.res = res;
  return res;
}

/** { email, problem } — accepte aussi la ligne « "client_email": "…", » collée en entier. */
function parseClientEmail(raw) {
  const s = String(raw || '').trim();
  if (!s) return { email: '', problem: 'absent' };
  const m = /[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.gserviceaccount\.com/.exec(s);
  return m ? { email: m[0], problem: null } : { email: s, problem: 'format_inattendu' };
}

module.exports = { parsePrivateKey, parseClientEmail };
