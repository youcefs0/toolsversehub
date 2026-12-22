'use strict';
/* Synchronisation des favoris et de l'historique entre appareils : offres Premium et Premium Plus uniquement.
   GET  : lit l'état synchronisé · POST : fusionne l'état envoyé avec celui du serveur (limites de l'offre appliquées)
   DELETE : efface définitivement les données synchronisées (toujours permis, quelle que soit l'offre : droit à l'effacement). */
const { json, wrap, checkOrigin, requireBilling, readJson, HttpError } = require('./_lib/env');
const { requireUser } = require('./_lib/auth');
const { getDoc, setDoc, deleteDoc } = require('./_lib/firestore');
const { readEntitlement } = require('./_lib/billing');
const core = require('./_lib/sync-core');

const path = uid => 'userData/' + uid;

function parseStored(d) {
  try { return JSON.parse((d && d.data) || '{}'); } catch (e) { return core.emptyState(); }
}

exports.handler = wrap(async (event) => {
  const method = event.httpMethod;
  if (!['GET', 'POST', 'DELETE'].includes(method)) return json(405, { error: 'method_not_allowed' });
  checkOrigin(event);
  requireBilling();
  const user = await requireUser(event);
  const now = Date.now();

  if (method === 'DELETE') { await deleteDoc(path(user.uid)); return json(200, { deleted: true }); }

  const ent = await readEntitlement(user.uid, now);
  if (!ent.limits.sync) throw new HttpError(403, 'plan_required');

  if (method === 'GET') {
    const d = await getDoc(path(user.uid));
    const state = core.trim(core.clean(d.exists ? parseStored(d.data) : null, now), ent.limits, now);
    return json(200, { state, rev: d.exists ? d.data.rev || 0 : 0, plan: ent.plan });
  }

  // POST : fusion avec nouvelle tentative si un autre appareil écrit en même temps (précondition sur updateTime)
  const body = readJson(event, 450000);
  const incoming = core.clean(body.state, now);
  for (let attempt = 0; attempt < 8; attempt++) {
    const d = await getDoc(path(user.uid));
    const stored = d.exists ? core.clean(parseStored(d.data), now) : core.emptyState();
    const merged = core.mergeAndTrim(stored, incoming, ent.limits, now);
    const rev = (d.exists ? d.data.rev || 0 : 0) + 1;
    const res = await setDoc(path(user.uid), { data: JSON.stringify(merged), rev, updatedAt: new Date(now) }, d.exists ? { updateTime: d.updateTime } : { exists: false });
    if (res.ok) return json(200, { state: merged, rev, plan: ent.plan });
  }
  throw new HttpError(409, 'sync_conflict');
});
