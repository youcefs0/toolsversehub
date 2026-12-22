/* ════════════════════════════════════════════════════════════
   sync-core.js : fusion de l'état « favoris + historique » entre appareils.
   Fichier IDENTIQUE côté navigateur (window.TVHSyncCore) et côté serveur (netlify/functions/_lib/sync-core.js).
   Un test vérifie que les deux copies sont octet pour octet les mêmes.

   État : { favorites: { <id>: {ts, del?} }, history: { "<id>@<ts>": {id, ts, del?} }, clearedAt }
   · favoris supprimé : { ts: <date de la suppression>, del: 1 }
   · visite supprimée : { id, ts: <date de la visite>, del: <date de la suppression> } (la clé id@ts ne change jamais)
   Règles : pour une même clé, la valeur au ts le plus récent gagne ; à égalité, la suppression gagne
   (entre deux suppressions de la même visite : la plus récente).
   « Tout effacer » l'historique = clearedAt : toute visite plus ancienne disparaît sur tous les appareils.
   Fusion commutative, associative et idempotente : l'ordre des synchronisations n'a aucune importance.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TVHSyncCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;
  var TOMB_MS = 30 * DAY;        // une suppression est retenue 30 jours puis oubliée
  var MAX_KEYS = 6000;           // garde-fou global (favoris + historique + suppressions)
  var FUTURE_SKEW = 300000;      // un horodatage à plus de 5 min dans le futur est ramené à « maintenant + 5 min »
  var ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

  function emptyState() { return { favorites: {}, history: {}, clearedAt: 0 }; }
  function histKey(id, ts) { return id + '@' + ts; }
  function num(v) { return (typeof v === 'number' && isFinite(v)) ? Math.floor(v) : NaN; }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  /** Nettoie un état venu de l'extérieur (jamais de confiance) : ids valides, horodatages bornés, clés recalculées. */
  function clean(state, nowMs) {
    var out = emptyState();
    if (!isObj(state)) return out;
    var maxTs = nowMs + FUTURE_SKEW, k, e, ts;
    var fav = isObj(state.favorites) ? state.favorites : {};
    Object.keys(fav).forEach(function (id) {
      if (!ID_RE.test(id)) return;
      e = fav[id]; if (!isObj(e)) return;
      ts = num(e.ts); if (!(ts > 0)) return; if (ts > maxTs) ts = maxTs;
      out.favorites[id] = e.del ? { ts: ts, del: 1 } : { ts: ts };
    });
    var hist = isObj(state.history) ? state.history : {};
    Object.keys(hist).forEach(function (key) {
      e = hist[key]; if (!isObj(e) || typeof e.id !== 'string' || !ID_RE.test(e.id)) return;
      ts = num(e.ts); if (!(ts > 0)) return; if (ts > maxTs) ts = maxTs;
      k = histKey(e.id, ts);
      var d = num(e.del);
      out.history[k] = e.del ? { id: e.id, ts: ts, del: d > 1 ? Math.min(d, maxTs) : 1 } : { id: e.id, ts: ts };
    });
    var c = num(state.clearedAt);
    out.clearedAt = (c > 0) ? Math.min(c, maxTs) : 0;
    return out;
  }

  function wins(a, b) {            // b l'emporte-t-il sur a ?
    if (b.ts !== a.ts) return b.ts > a.ts;
    if (!!b.del !== !!a.del) return !!b.del;
    return (b.del || 0) > (a.del || 0);
  }
  function delAt(e) { return e.del > 1 ? e.del : e.ts; }   // date de la suppression

  function mergeMaps(a, b, out) {
    Object.keys(a).forEach(function (k) { out[k] = a[k]; });
    Object.keys(b).forEach(function (k) { if (!out[k] || wins(out[k], b[k])) out[k] = b[k]; });
    return out;
  }

  /** Fusion de deux états (déjà nettoyés ou non). Les suppressions de plus de 30 jours sont oubliées. */
  function merge(a, b, nowMs) {
    a = clean(a, nowMs); b = clean(b, nowMs);
    var out = emptyState();
    out.clearedAt = Math.max(a.clearedAt, b.clearedAt);
    mergeMaps(a.favorites, b.favorites, out.favorites);
    mergeMaps(a.history, b.history, out.history);
    var cutoff = nowMs - TOMB_MS;
    Object.keys(out.favorites).forEach(function (id) { if (out.favorites[id].del && out.favorites[id].ts < cutoff) delete out.favorites[id]; });
    Object.keys(out.history).forEach(function (key) {
      var e = out.history[key];
      if (e.ts <= out.clearedAt || (e.del && delAt(e) < cutoff)) delete out.history[key];
    });
    return out;
  }

  function newestFirst(map, keys) {
    return keys.sort(function (x, y) { return (map[y].ts - map[x].ts) || (x < y ? -1 : x > y ? 1 : 0); });
  }

  /** Applique les limites de l'offre : fenêtre de conservation, nombre maximal, garde-fou global. */
  function trim(state, limits, nowMs) {
    var out = { favorites: {}, history: {}, clearedAt: state.clearedAt };
    var favLive = [], favTomb = [], hLive = [], hTomb = [];
    Object.keys(state.favorites).forEach(function (id) { (state.favorites[id].del ? favTomb : favLive).push(id); });
    var oldest = nowMs - limits.historyDays * DAY;
    Object.keys(state.history).forEach(function (key) {
      var e = state.history[key];
      if (e.del) hTomb.push(key); else if (e.ts >= oldest) hLive.push(key);
    });
    favLive = newestFirst(state.favorites, favLive).slice(0, limits.favoritesMax);
    hLive = newestFirst(state.history, hLive).slice(0, limits.historyMax);
    var total = favLive.length + hLive.length + favTomb.length + hTomb.length;
    if (total > MAX_KEYS) {        // on oublie d'abord les plus anciennes suppressions, puis les plus anciens éléments
      var tombs = favTomb.map(function (id) { return { f: 1, k: id, ts: state.favorites[id].ts }; })
        .concat(hTomb.map(function (key) { return { f: 0, k: key, ts: delAt(state.history[key]) }; }))
        .sort(function (x, y) { return y.ts - x.ts; });
      var room = Math.max(0, MAX_KEYS - favLive.length - hLive.length);
      tombs = tombs.slice(0, room);
      favTomb = tombs.filter(function (t) { return t.f; }).map(function (t) { return t.k; });
      hTomb = tombs.filter(function (t) { return !t.f; }).map(function (t) { return t.k; });
      while (favLive.length + hLive.length > MAX_KEYS) { if (hLive.length) hLive.pop(); else favLive.pop(); }
    }
    favLive.concat(favTomb).forEach(function (id) { out.favorites[id] = state.favorites[id]; });
    hLive.concat(hTomb).forEach(function (key) { out.history[key] = state.history[key]; });
    return out;
  }

  function mergeAndTrim(a, b, limits, nowMs) { return trim(merge(a, b, nowMs), limits, nowMs); }

  function counts(state) {
    var f = 0, h = 0;
    Object.keys(state.favorites).forEach(function (id) { if (!state.favorites[id].del) f++; });
    Object.keys(state.history).forEach(function (k) { if (!state.history[k].del) h++; });
    return { favorites: f, history: h };
  }

  return { DAY: DAY, TOMB_MS: TOMB_MS, MAX_KEYS: MAX_KEYS, ID_RE: ID_RE, emptyState: emptyState, histKey: histKey, delAt: delAt, clean: clean, merge: merge, trim: trim, mergeAndTrim: mergeAndTrim, counts: counts };
});
