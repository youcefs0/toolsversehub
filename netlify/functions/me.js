'use strict';
/* Droits de l'utilisateur connecté (offre effective, limites, échéance). Jeton Firebase obligatoire. */
const { json, wrap, checkOrigin, requireBilling } = require('./_lib/env');
const { requireUser } = require('./_lib/auth');
const { readEntitlement } = require('./_lib/billing');

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'method_not_allowed' });
  checkOrigin(event);
  requireBilling();
  const user = await requireUser(event);
  const ent = await readEntitlement(user.uid, Date.now());
  return json(200, Object.assign({ emailVerified: user.emailVerified }, ent));
});
