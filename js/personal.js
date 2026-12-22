/* ════════════════════════════════════════════════════════════
   personal.js — données personnelles LOCALES : historique, favoris, recherches récentes

   · Tout est enregistré dans le navigateur (localStorage). Rien n'est envoyé hors de l'appareil, SAUF pour les
     offres Premium et Premium Plus : js/sync.js synchronise alors favoris et historique (outil + date) avec le compte.
   · Une « portée » par compte : l'identifiant Firebase si connecté, « guest » sinon.
     Les données d'un visiteur ne sont jamais mélangées automatiquement à celles d'un compte
     (appareil partagé) ; les favoris peuvent être importés explicitement.
   · Historique : identifiant d'outil + horodatage UNIQUEMENT (jamais de nom ni de contenu de fichier).
   · Les limites sont regroupées dans PERSONAL_LIMITS ; elles suivent l'offre vérifiée par le serveur
     (setPlanLimits, appelée par js/entitlements.js) et reviennent à celles de Free sans connexion.
   · Synchronisation : suppressions mémorisées (« tombstones ») uniquement quand elle est active ; la fusion est
     celle de js/sync-core.js, identique côté serveur.

   Chargé après app-core.js (state, TOOLS) ; émet l'évènement « tvh-personal » à chaque changement.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // Valeurs de l'offre Free (identiques à netlify/functions/_lib/plans.js : un test le vérifie)
  const FREE_LIMITS = { historyMax: 200, historyDays: 90, favoritesMax: 200 };
  const PERSONAL_LIMITS = {
    historyMax: FREE_LIMITS.historyMax,     // nombre d'entrées conservées
    historyDays: FREE_LIMITS.historyDays,   // durée de rétention
    historyDedupeMs: 5 * 60 * 1000,         // même outil rouvert dans ce délai : on met à jour la date
    favoritesMax: FREE_LIMITS.favoritesMax,
    searchesMax: 8,
  };

  const DAY = 86400000;
  const cache = { history: null, favorites: null, searches: null, scope: null };

  function scope() {
    return (window.state && window.state.user && window.state.user.id) ? String(window.state.user.id) : 'guest';
  }
  function key(kind, sc) {
    return (kind === 'history' ? 'tc_hist_' : kind === 'favorites' ? 'tvh_favs_' : 'tvh_searches_') + (sc || scope());
  }
  function read(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(k, arr) {
    try { localStorage.setItem(k, JSON.stringify(arr)); } catch (e) { /* stockage plein ou bloqué : on reste en mémoire */ }
  }
  // `system` : changement qui ne vient pas d'une action de la personne (offre, synchronisation) : js/sync.js l'ignore.
  function emit(kind, extra) {
    try { document.dispatchEvent(new CustomEvent('tvh-personal', { detail: Object.assign({ kind }, extra || {}) })); } catch (e) {}
  }
  function knownTool(id) {
    return typeof id === 'string' && /^[a-z0-9-]+$/i.test(id) && (typeof TOOLS === 'undefined' || TOOLS.some(t => t.id === id));
  }
  function ensureScope() {
    const sc = scope();
    if (cache.scope !== sc) { cache.history = cache.favorites = cache.searches = null; cache.scope = sc; meta.scope = null; }
  }

  // ── Mémoire des suppressions (utile seulement si la synchronisation est active) ──
  const meta = { on: false, scope: null, favT: {}, hisT: {}, cleared: 0 };
  const core = () => window.TVHSyncCore;
  function metaKey() { return 'tvh_sync_' + scope(); }
  function loadMeta() {
    ensureScope();
    if (meta.scope === cache.scope) return meta;
    meta.scope = cache.scope; meta.favT = {}; meta.hisT = {}; meta.cleared = 0;
    try {
      const m = JSON.parse(localStorage.getItem(metaKey()) || '{}');
      if (m && typeof m === 'object') {
        if (m.favT && typeof m.favT === 'object') Object.keys(m.favT).forEach(k => { if (/^[a-z0-9-]+$/i.test(k) && Number.isFinite(m.favT[k])) meta.favT[k] = m.favT[k]; });
        if (m.hisT && typeof m.hisT === 'object') Object.keys(m.hisT).forEach(k => { const t = m.hisT[k]; if (t && typeof t.id === 'string' && Number.isFinite(t.ts) && Number.isFinite(t.del)) meta.hisT[k] = { id: t.id, ts: t.ts, del: t.del }; });
        if (Number.isFinite(m.cleared)) meta.cleared = m.cleared;
      }
    } catch (e) { /* mémoire illisible : repart de zéro */ }
    return meta;
  }
  function saveMeta() { try { localStorage.setItem(metaKey(), JSON.stringify({ favT: meta.favT, hisT: meta.hisT, cleared: meta.cleared })); } catch (e) {} }
  const syncOn = () => meta.on && scope() !== 'guest';
  function tombFav(id) { if (!syncOn()) return; loadMeta(); meta.favT[id] = Date.now(); saveMeta(); }
  function tombHist(id, ts) { if (!syncOn()) return; loadMeta(); meta.hisT[id + '@' + ts] = { id, ts, del: Date.now() }; saveMeta(); }

  // ── Historique ──────────────────────────────────────────────
  function loadHistory() {
    ensureScope();
    if (cache.history) return cache.history;
    const cutoff = Date.now() - PERSONAL_LIMITS.historyDays * DAY;
    const arr = read(key('history'))
      .filter(h => h && knownTool(h.id) && Number.isFinite(h.ts) && h.ts >= cutoff)
      .map(h => ({ id: h.id, ts: h.ts }))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, PERSONAL_LIMITS.historyMax);
    cache.history = arr;
    return arr;
  }
  function saveHistory() { write(key('history'), cache.history || []); }

  const history = {
    list() { return loadHistory().slice(); },
    add(id) {
      if (!knownTool(id)) return;
      const h = loadHistory(), now = Date.now();
      if (h[0] && h[0].id === id && now - h[0].ts < PERSONAL_LIMITS.historyDedupeMs) { tombHist(id, h[0].ts); h[0].ts = now; }
      else h.unshift({ id, ts: now });
      if (h.length > PERSONAL_LIMITS.historyMax) h.length = PERSONAL_LIMITS.historyMax;
      saveHistory(); emit('history');
    },
    remove(id, ts) {
      const h = loadHistory(), i = h.findIndex(x => x.id === id && x.ts === ts);
      if (i < 0) return false;
      h.splice(i, 1); tombHist(id, ts); saveHistory(); emit('history'); return true;
    },
    clear() {
      loadHistory(); cache.history = [];
      if (syncOn()) { loadMeta(); meta.cleared = Date.now(); meta.hisT = {}; saveMeta(); }
      saveHistory(); emit('history');
    },
    /** Fusionne des entrées (ex. ancien compte local) sans doublon. */
    merge(entries) {
      const h = loadHistory();
      const seen = new Set(h.map(x => x.id + '@' + x.ts));
      const cutoff = Date.now() - PERSONAL_LIMITS.historyDays * DAY;   // même rétention que le reste de l'historique
      let n = 0;
      (entries || []).forEach(e => {
        if (e && knownTool(e.id) && Number.isFinite(e.ts) && e.ts >= cutoff && !seen.has(e.id + '@' + e.ts)) { h.push({ id: e.id, ts: e.ts }); seen.add(e.id + '@' + e.ts); n++; }
      });
      if (!n) return 0;
      h.sort((a, b) => b.ts - a.ts);
      if (h.length > PERSONAL_LIMITS.historyMax) h.length = PERSONAL_LIMITS.historyMax;
      saveHistory(); emit('history'); return n;
    },
    counts() { const c = {}; loadHistory().forEach(x => { c[x.id] = (c[x.id] || 0) + 1; }); return c; },
    /** Outils distincts, du plus récent au plus ancien. */
    recentTools(n) {
      const seen = new Set(), out = [];
      for (const x of loadHistory()) { if (!seen.has(x.id)) { seen.add(x.id); out.push(x.id); if (out.length >= (n || 8)) break; } }
      return out;
    },
  };

  // ── Favoris ─────────────────────────────────────────────────
  function loadFavs() {
    ensureScope();
    if (cache.favorites) return cache.favorites;
    const seen = new Set();
    cache.favorites = read(key('favorites'))
      .filter(f => f && knownTool(f.id) && Number.isFinite(f.ts) && !seen.has(f.id) && seen.add(f.id))
      .map(f => ({ id: f.id, ts: f.ts }))
      .slice(0, PERSONAL_LIMITS.favoritesMax);
    return cache.favorites;
  }
  function saveFavs() { write(key('favorites'), cache.favorites || []); }

  const favorites = {
    list() { return loadFavs().slice(); },
    ids() { return loadFavs().map(f => f.id); },
    has(id) { return loadFavs().some(f => f.id === id); },
    count() { return loadFavs().length; },
    /** Ajoute ou retire ; renvoie { on, full } (full = limite atteinte, rien ajouté). */
    toggle(id) {
      if (!knownTool(id)) return { on: false, full: false };
      const f = loadFavs(), i = f.findIndex(x => x.id === id);
      if (i >= 0) { f.splice(i, 1); tombFav(id); saveFavs(); emit('favorites'); return { on: false, full: false }; }
      if (f.length >= PERSONAL_LIMITS.favoritesMax) return { on: false, full: true };
      let ts = Date.now();
      if (syncOn()) { loadMeta(); if (meta.favT[id]) { ts = Math.max(ts, meta.favT[id] + 1); delete meta.favT[id]; saveMeta(); } }
      f.unshift({ id, ts }); saveFavs(); emit('favorites');
      return { on: true, full: false };
    },
    remove(id) { const f = loadFavs(), i = f.findIndex(x => x.id === id); if (i >= 0) { f.splice(i, 1); tombFav(id); saveFavs(); emit('favorites'); } },
    clear() { const f = loadFavs(); f.forEach(x => tombFav(x.id)); cache.favorites = []; saveFavs(); emit('favorites'); },
    /** Favoris enregistrés hors connexion sur cet appareil (proposés à l'import une fois connecté). */
    guestCount() {
      if (scope() === 'guest') return 0;
      return read(key('favorites', 'guest')).filter(f => f && knownTool(f.id)).length;
    },
    /** DÉPLACE les favoris « visiteur » vers le compte connecté (action explicite de la personne). */
    importGuest() {
      if (scope() === 'guest') return 0;
      const guest = read(key('favorites', 'guest')).filter(f => f && knownTool(f.id) && Number.isFinite(f.ts));
      const f = loadFavs(), have = new Set(f.map(x => x.id));
      let n = 0;
      guest.forEach(g => { if (!have.has(g.id) && f.length < PERSONAL_LIMITS.favoritesMax) { f.push({ id: g.id, ts: g.ts }); have.add(g.id); n++; } });
      f.sort((a, b) => b.ts - a.ts);
      saveFavs();
      try { localStorage.removeItem(key('favorites', 'guest')); } catch (e) {}
      emit('favorites');
      return n;
    },
  };

  // ── Recherches récentes ─────────────────────────────────────
  function loadSearches() {
    ensureScope();
    if (cache.searches) return cache.searches;
    cache.searches = read(key('searches')).filter(s => typeof s === 'string' && s.length >= 2 && s.length <= 60).slice(0, PERSONAL_LIMITS.searchesMax);
    return cache.searches;
  }
  function saveSearches() { write(key('searches'), cache.searches || []); }

  const searches = {
    list() { return loadSearches().slice(); },
    add(q) {
      q = String(q || '').replace(/\s+/g, ' ').trim();
      if (q.length < 2 || q.length > 60) return;
      const s = loadSearches(), low = q.toLowerCase();
      const i = s.findIndex(x => x.toLowerCase() === low);
      if (i >= 0) s.splice(i, 1);
      s.unshift(q);
      if (s.length > PERSONAL_LIMITS.searchesMax) s.length = PERSONAL_LIMITS.searchesMax;
      saveSearches(); emit('searches');
    },
    remove(q) { const s = loadSearches(), i = s.indexOf(q); if (i >= 0) { s.splice(i, 1); saveSearches(); emit('searches'); } },
    clear() { loadSearches(); cache.searches = []; saveSearches(); emit('searches'); },
  };

  // ── Offre et synchronisation ────────────────────────────────
  /** Applique les limites de l'offre (venues du serveur) ; sans argument : retour aux limites Free. */
  function setPlanLimits(l) {
    const next = Object.assign({}, FREE_LIMITS);
    if (l) ['historyMax', 'historyDays', 'favoritesMax'].forEach(k => { if (Number.isInteger(l[k]) && l[k] >= FREE_LIMITS[k] && l[k] <= 5000) next[k] = l[k]; });
    const changed = ['historyMax', 'historyDays', 'favoritesMax'].some(k => PERSONAL_LIMITS[k] !== next[k]);
    Object.assign(PERSONAL_LIMITS, next);
    if (changed) { cache.history = cache.favorites = null; emit('history', { system: true }); emit('favorites', { system: true }); }
    return changed;
  }
  /** Active / désactive la mémoire des suppressions (la synchronisation est gérée par js/sync.js). */
  function setSync(on) {
    on = !!on && scope() !== 'guest';
    if (on === meta.on) return;
    meta.on = on;
    if (!on) { meta.scope = null; meta.favT = {}; meta.hisT = {}; meta.cleared = 0; try { localStorage.removeItem(metaKey()); } catch (e) {} }
    else loadMeta();
  }
  /** État local au format de js/sync-core.js (favoris, visites, suppressions). */
  function exportState() {
    const st = core().emptyState();
    loadMeta();
    loadFavs().forEach(f => { st.favorites[f.id] = { ts: f.ts }; });
    Object.keys(meta.favT).forEach(id => { if (!st.favorites[id]) st.favorites[id] = { ts: meta.favT[id], del: 1 }; });
    loadHistory().forEach(h => { st.history[core().histKey(h.id, h.ts)] = { id: h.id, ts: h.ts }; });
    Object.keys(meta.hisT).forEach(k => { const t = meta.hisT[k]; st.history[core().histKey(t.id, t.ts)] = { id: t.id, ts: t.ts, del: t.del }; });
    st.clearedAt = meta.cleared;
    return st;
  }
  /** Fusionne l'état reçu du serveur avec l'état local, applique les limites, enregistre et prévient l'interface. */
  function applyRemote(remote) {
    if (!syncOn() || !core()) return { changed: false };
    const now = Date.now(), C = core();
    const merged = C.mergeAndTrim(exportState(), remote, PERSONAL_LIMITS, now);
    const favs = Object.keys(merged.favorites).filter(id => !merged.favorites[id].del && knownTool(id))
      .map(id => ({ id, ts: merged.favorites[id].ts })).sort((a, b) => b.ts - a.ts);
    const hist = Object.keys(merged.history).filter(k => !merged.history[k].del && knownTool(merged.history[k].id))
      .map(k => ({ id: merged.history[k].id, ts: merged.history[k].ts })).sort((a, b) => b.ts - a.ts);
    const before = JSON.stringify([loadFavs(), loadHistory()]);
    meta.favT = {}; meta.hisT = {};
    Object.keys(merged.favorites).forEach(id => { if (merged.favorites[id].del) meta.favT[id] = merged.favorites[id].ts; });
    Object.keys(merged.history).forEach(k => { const e = merged.history[k]; if (e.del) meta.hisT[k] = { id: e.id, ts: e.ts, del: e.del }; });
    meta.cleared = merged.clearedAt; saveMeta();
    cache.favorites = favs; cache.history = hist; saveFavs(); saveHistory();
    const changed = before !== JSON.stringify([favs, hist]);
    if (changed) { emit('favorites', { system: true, remote: true }); emit('history', { system: true, remote: true }); }
    return { changed };
  }

  window.TVHPersonal = {
    LIMITS: PERSONAL_LIMITS,
    FREE_LIMITS,
    history, favorites, searches,
    setPlanLimits, setSync, exportState, applyRemote,
    syncActive: () => syncOn(),
    /** À appeler quand l'identité change (connexion / déconnexion). */
    reload() {
      cache.history = cache.favorites = cache.searches = null; cache.scope = null; meta.scope = null;
      emit('history', { system: true }); emit('favorites', { system: true }); emit('searches', { system: true });
    },
  };
})();
