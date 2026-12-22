'use strict';
/* Livre le code d'un outil réservé (ex. lots d'images) UNIQUEMENT à une offre qui y a droit.
   Le droit est vérifié ici, sur le serveur : sans jeton valide et sans offre Plus, le code n'est jamais envoyé. */
const { json, wrap, checkOrigin, requireBilling, HttpError } = require('./_lib/env');
const { requireUser } = require('./_lib/auth');
const { readEntitlement } = require('./_lib/billing');

// Liste blanche : nom demandé → droit nécessaire + chargeur du module (require statique : le code est embarqué dans la fonction).
const MODULES = {
  'batch-images': { needs: 'batch', load: () => require('./_premium/batch-images.bundle.js') },
};

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'method_not_allowed' });
  checkOrigin(event);
  requireBilling();
  const name = String((event.queryStringParameters && event.queryStringParameters.m) || '');
  const mod = Object.prototype.hasOwnProperty.call(MODULES, name) ? MODULES[name] : null;
  if (!mod) throw new HttpError(404, 'unknown_module');
  const user = await requireUser(event);
  const ent = await readEntitlement(user.uid, Date.now());
  if (!ent.limits[mod.needs]) throw new HttpError(403, 'plan_required');
  let source;
  try { source = mod.load(); } catch (e) { throw new HttpError(404, 'module_unavailable'); }
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
    body: source,
  };
});
