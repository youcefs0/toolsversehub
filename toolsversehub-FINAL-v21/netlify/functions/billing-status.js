'use strict';
/* Sonde publique : le paiement est-il configuré ? (jamais de valeur secrète : seulement des noms de variables manquantes) */
const { json, wrap, billingConfig } = require('./_lib/env');

exports.handler = wrap(async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'method_not_allowed' });
  const c = billingConfig();
  const body = { enabled: c.ok, mode: 'test' };
  if (event.queryStringParameters && event.queryStringParameters.diag === '1') body.missing = c.problems;
  return json(200, body);
});
