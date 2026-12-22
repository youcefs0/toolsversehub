/* ════════════════════════════════════════════════════════════
   search.js — recherche intelligente du catalogue (100 % locale, sans dépendance)

   · insensible aux accents et à la casse, FR + EN en même temps (nom, description, catégorie, id)
   · mots dans n'importe quel ordre (tous doivent être trouvés)
   · synonymes (« compresser » ↔ « réduire », « photo » ↔ « image »…)
   · tolérance aux fautes de frappe (distance d'édition 1 ou 2 selon la longueur du mot)
   · classement par pertinence ; tri alphabétique ; tri « les plus utilisés sur cet appareil »
   · « Vouliez-vous dire … ? » quand rien n'est trouvé
   · raccourcis : « / » et Ctrl/Cmd + K

   « Les plus utilisés » vient UNIQUEMENT de l'historique local de l'appareil (TVHPersonal),
   jamais d'une statistique globale : il n'en existe pas encore.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const STOP = new Set(['de', 'du', 'des', 'le', 'la', 'les', 'un', 'une', 'en', 'et', 'ou', 'au', 'aux', 'pour', 'sur', 'the', 'of', 'to', 'for', 'and', 'an', 'in', 'my', 'mon', 'ma', 'mes', 'a']);

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function toks(s) { return norm(s).split(/[^a-z0-9]+/).filter(Boolean); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  // ── Synonymes : un groupe = des mots équivalents (sans accents) ─────────────
  const SYN_GROUPS = [
    ['compresser', 'compression', 'compress', 'reduire', 'alleger', 'optimiser', 'shrink'],
    ['convertir', 'conversion', 'convertisseur', 'convert', 'converter', 'transformer'],
    ['fusionner', 'fusion', 'assembler', 'combiner', 'joindre', 'merge', 'combine'],
    ['diviser', 'decouper', 'separer', 'split'],
    ['supprimer', 'effacer', 'retirer', 'enlever', 'delete', 'remove', 'erase'],
    ['redimensionner', 'redimension', 'resize'],
    ['recadrer', 'rogner', 'crop'],
    ['pivoter', 'tourner', 'rotation', 'rotate'],
    ['photo', 'photos', 'image', 'images', 'img', 'picture'],
    ['jpg', 'jpeg'],
    ['video', 'videos', 'film', 'clip', 'movie'],
    ['audio', 'son', 'musique', 'music', 'sound'],
    ['password', 'mdp', 'passe', 'motdepasse'],
    ['qr', 'qrcode'],
    ['texte', 'text'],
    ['compter', 'compteur', 'count', 'counter'],
    ['calculer', 'calcul', 'calculatrice', 'calculateur', 'calculator', 'calc'],
    ['generer', 'generateur', 'generator', 'generate', 'creer', 'createur', 'create'],
    ['verifier', 'verificateur', 'checker', 'check', 'valider', 'validateur', 'validator'],
    ['formater', 'formateur', 'formatter', 'embellir', 'beautify', 'prettify'],
    ['minifier', 'minify', 'minifieur', 'minifier'],
    ['hash', 'hachage', 'empreinte', 'checksum'],
    ['couleur', 'couleurs', 'color', 'colors', 'colour'],
    ['extraire', 'extract', 'extraction'],
    ['metadonnees', 'metadata', 'exif'],
    ['filigrane', 'watermark'],
    ['apercu', 'preview', 'visionneur', 'viewer', 'lecteur'],
    ['editeur', 'editor', 'modifier', 'edit'],
    ['aleatoire', 'random', 'hasard'],
    ['majuscule', 'majuscules', 'minuscule', 'minuscules', 'casse', 'uppercase', 'lowercase'],
    ['comparer', 'comparaison', 'diff', 'difference', 'compare'],
    ['unites', 'unite', 'unit', 'units'],
    ['devise', 'devises', 'monnaie', 'currency'],
    ['pourcentage', 'percent', 'percentage'],
    ['email', 'courriel', 'mail'],
    ['lien', 'url', 'link'],
    ['chiffrer', 'chiffrement', 'crypter', 'encrypt', 'encryption', 'cipher'],
    ['voix', 'parole', 'dictee', 'speech', 'voice', 'vocal'],
    ['minuteur', 'chrono', 'chronometre', 'timer', 'stopwatch'],
    ['tableur', 'spreadsheet', 'excel'],
    ['fond', 'background', 'bg', 'arriere'],
  ];
  const SYN = {};
  SYN_GROUPS.forEach(g => {
    const n = g.map(norm);
    n.forEach(w => { (SYN[w] = SYN[w] || new Set()); n.forEach(x => { if (x !== w) SYN[w].add(x); }); });
  });

  // ── Distance d'édition (Damerau-Levenshtein restreinte) ─────────────────────
  function dist(a, b, max) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let prev2 = null, prev = new Array(lb + 1), cur = new Array(lb + 1);
    for (let j = 0; j <= lb; j++) prev[j] = j;
    for (let i = 1; i <= la; i++) {
      cur[0] = i;
      let rowMin = cur[0];
      for (let j = 1; j <= lb; j++) {
        const c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
        if (prev2 && i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      prev2 = prev; prev = cur; cur = new Array(lb + 1);
    }
    return prev[lb];
  }

  // Qualité (0..1) de la correspondance d'un mot saisi avec un mot de l'index.
  // La tolérance aux fautes (qualité < 0.5) n'est tentée que si on l'autorise, et jamais pour les
  // mots de moins de 4 lettres (« gif » ne doit pas devenir « gift »).
  function quality(q, tok, allowFuzzy) {
    if (tok === q) return 1;
    if (q.length >= 2 && tok.startsWith(q)) return q.length >= 3 ? 0.85 : 0.7;
    if (q.length >= 4 && tok.includes(q)) return 0.6;
    if (allowFuzzy && q.length >= 4) {
      const md = q.length >= 9 ? 2 : 1;
      if (dist(q, tok, md) <= md) return 0.45;
      if (tok.length > q.length && dist(q, tok.slice(0, q.length), md) <= md) return 0.4;
    }
    return 0;
  }

  // ── Index (construit à la demande, FR + EN) ────────────────────────────────
  let IDX = null, VOCAB = null;
  function label(key) {
    const out = [];
    if (typeof T !== 'undefined') ['fr', 'en'].forEach(l => { if (T[l] && T[l][key]) out.push(T[l][key]); });
    return out.join(' ');
  }
  function build() {
    IDX = []; const freq = new Map(), freqLang = { fr: new Map(), en: new Map() };
    TOOLS.forEach(tool => {
      const nameTxt = label('t.' + tool.id);
      const meta = (typeof META !== 'undefined') ? META.filter(m => m.cats && m.cats.includes(tool.cat)) : [];
      const e = {
        tool,
        dev: tool.cat === 'En développement',
        name: Array.from(new Set(toks(nameTxt))),
        names: ['fr', 'en'].map(l => norm((typeof T !== 'undefined' && T[l] && T[l]['t.' + tool.id]) || '')).filter(Boolean),
        id: tool.id.split('-').map(norm),
        desc: Array.from(new Set(toks(label('t.' + tool.id + '.d')))),
        cat: Array.from(new Set(toks(label('cat.' + tool.cat) + ' ' + meta.map(m => label('meta.' + m.id)).join(' ')))),
        metaIds: meta.map(m => m.id),
      };
      IDX.push(e);
      e.name.concat(e.id).forEach(w => { if (w.length >= 4) freq.set(w, (freq.get(w) || 0) + 1); });
      ['fr', 'en'].forEach(l => toks((typeof T !== 'undefined' && T[l] && T[l]['t.' + tool.id]) || '').forEach(w => {
        if (w.length >= 4) freqLang[l].set(w, (freqLang[l].get(w) || 0) + 1);
      }));
    });
    VOCAB = Array.from(freq.entries()).map(([w, f]) => [w, f, freqLang.fr.get(w) || 0, freqLang.en.get(w) || 0]);
  }
  function ensure() { if (!IDX) build(); }

  const W = { name: 100, id: 85, cat: 35, desc: 30 };

  // Meilleur score d'un mot de la requête pour un outil ; fz = la correspondance vient d'une faute tolérée
  // (autorisée seulement sur le nom et l'identifiant, jamais sur la description ni la catégorie).
  function bestFor(q, e, allowFuzzy) {
    let best = 0, fz = false;
    const scan = (list, w, fuzzyOk) => {
      for (let i = 0; i < list.length; i++) {
        const qv = quality(q, list[i], allowFuzzy && fuzzyOk), s = qv * w;
        if (s > best) { best = s; fz = qv > 0 && qv < 0.5; }
      }
    };
    scan(e.name, W.name, true); scan(e.id, W.id, true); scan(e.cat, W.cat, false); scan(e.desc, W.desc, false);
    return { s: best, fz };
  }
  function scoreEntry(qt, e, qnorm) {
    let total = 0, fuzzy = false;
    for (const q of qt) {
      let b = bestFor(q, e, true);
      const syn = SYN[q];
      if (syn) for (const x of syn) { const v = bestFor(x, e, false); if (v.s * 0.7 > b.s) b = { s: v.s * 0.7, fz: false }; }
      if (b.s <= 0) return null;
      if (b.fz) fuzzy = true;
      total += b.s;
    }
    if (e.names.some(n => n.startsWith(qnorm))) total += 60;
    if (qt.every(q => e.name.includes(q))) total += 40;
    if (e.names.includes(qnorm)) total += 100;
    if (e.dev) total -= 20;
    return { score: total > 0 ? total : 0.1, fuzzy };
  }

  // Expressions de plusieurs mots ramenées à un mot du catalogue
  const PHRASES = [['arriere plan', 'fond'], ['mot de passe', 'password'], ['qr code', 'qr'], ['code qr', 'qr']];
  function queryTokens(q) {
    let n = norm(q).replace(/[^a-z0-9]+/g, ' ').trim();
    PHRASES.forEach(([a, b]) => { n = n.replace(new RegExp('\\b' + a + '\\b', 'g'), b); });
    const all = n.split(' ').filter(Boolean);
    const kept = all.filter(w => !STOP.has(w));
    return kept.length ? kept : all;
  }
  function displayName(tool) { return (typeof t === 'function' ? t('t.' + tool.id) : tool.id) || tool.id; }
  function collator() { return new Intl.Collator((window.state && state.lang) || 'fr', { sensitivity: 'base', numeric: true }); }

  // ── API ────────────────────────────────────────────────────────────────────
  const api = {
    norm,
    /** Résultats classés : [{ tool, score }]. opts : { includeDev (défaut true), meta (id de méta-catégorie) } */
    rank(q, opts) {
      opts = opts || {};
      const qt = queryTokens(q);
      if (!qt.length) return [];
      ensure();
      const qnorm = norm(q).replace(/\s+/g, ' ').trim();
      const col = collator(), out = [];
      for (const e of IDX) {
        if (opts.includeDev === false && e.dev) continue;
        if (opts.meta && !e.metaIds.includes(opts.meta)) continue;
        const r = scoreEntry(qt, e, qnorm);
        if (r) out.push({ tool: e.tool, score: r.score, fuzzy: r.fuzzy });
      }
      // Les résultats « à une faute près » ne servent que si rien ne correspond exactement
      if (out.some(x => !x.fuzzy)) { for (let i = out.length - 1; i >= 0; i--) if (out[i].fuzzy) out.splice(i, 1); }
      // Rien ne contient tous les mots : on propose les outils qui en contiennent au moins un (signalés « partial »)
      if (!out.length && qt.length > 1) {
        for (const e of IDX) {
          if (opts.includeDev === false && e.dev) continue;
          if (opts.meta && !e.metaIds.includes(opts.meta)) continue;
          let total = 0, hit = 0;
          for (const q of qt) {
            let b = bestFor(q, e, true);
            const syn = SYN[q];
            if (syn) for (const x of syn) { const v = bestFor(x, e, false); if (v.s * 0.7 > b.s) b = { s: v.s * 0.7, fz: false }; }
            if (b.s > 0) { total += b.s; hit++; }
          }
          if (hit) out.push({ tool: e.tool, score: total * hit / qt.length - (e.dev ? 20 : 0), fuzzy: false, partial: true });
        }
      }
      out.sort((a, b) => b.score - a.score || col.compare(displayName(a.tool), displayName(b.tool)));
      return out;
    },
    tools(q, opts) { return api.rank(q, opts).map(r => r.tool); },
    matches(tool, q) {
      const qt = queryTokens(q);
      if (!qt.length) return true;
      ensure();
      const e = IDX.find(x => x.tool === tool || x.tool.id === tool.id);
      return !!e && !!scoreEntry(qt, e, norm(q).replace(/\s+/g, ' ').trim());
    },
    /** Nombre de résultats par méta-catégorie (pour les filtres). */
    facets(q, opts) {
      const base = Object.assign({}, opts || {}); delete base.meta;
      const counts = {};
      api.rank(q, base).forEach(r => {
        const m = (typeof META !== 'undefined') ? META.find(x => x.cats && x.cats.includes(r.tool.cat)) : null;
        if (m) counts[m.id] = (counts[m.id] || 0) + 1;
      });
      return counts;
    },
    /** 'relevance' : inchangé · 'alpha' · 'popular' (usage local) */
    sort(list, mode) {
      const col = collator();
      if (mode === 'alpha') return list.slice().sort((a, b) => col.compare(displayName(a), displayName(b)));
      if (mode === 'popular') {
        const c = (window.TVHPersonal && TVHPersonal.history.counts()) || {};
        const editorial = (typeof HERO_POPULAR !== 'undefined') ? HERO_POPULAR : [];
        const rankEd = id => { const i = editorial.indexOf(id); return i < 0 ? 99 : i; };
        return list.slice().sort((a, b) => (c[b.id] || 0) - (c[a.id] || 0) || rankEd(a.id) - rankEd(b.id) || col.compare(displayName(a), displayName(b)));
      }
      return list;
    },
    /** « Vouliez-vous dire » : propose une requête corrigée qui donne au moins un résultat, sinon null. */
    suggest(q) {
      const words = toks(q).filter(w => !STOP.has(w));
      if (!words.length) return null;
      ensure();
      let changed = false;
      const lang = (window.state && state.lang === 'en') ? 3 : 2; // colonne de fréquence de la langue affichée
      const fixed = words.map(w => {
        if (w.length < 4 || api.rank(w).length) return w; // mots courts : trop de faux amis
        let best = null, bd = 99, bl = -1, bf = 0;
        const md = w.length >= 9 ? 3 : w.length >= 6 ? 2 : 1;
        for (const v of VOCAB) {
          const d = dist(w, v[0], md);
          if (d <= md && (d < bd || (d === bd && (v[lang] > bl || (v[lang] === bl && v[1] > bf))))) { best = v[0]; bd = d; bl = v[lang]; bf = v[1]; }
        }
        if (best) { changed = true; return best; }
        return w;
      });
      if (!changed) return null;
      const s = fixed.join(' ');
      return api.rank(s).length ? s : null;
    },
    /** Ouvre le champ de recherche le plus adapté à l'écran courant. */
    focus() {
      if (window.matchMedia && matchMedia('(max-width: 768px)').matches && typeof openMobileSearch === 'function') { openMobileSearch(); return; }
      const vis = el => el && el.offsetParent !== null;
      const hero = document.getElementById('heroSearch');
      if (vis(hero)) { hero.scrollIntoView({ block: 'center' }); hero.focus(); hero.select(); return; }
      const si = document.getElementById('searchInput');
      if (vis(si)) { si.focus(); si.select(); return; }
      if (typeof navigateToMeta === 'function') {
        navigateToMeta('Tous', true);
        setTimeout(() => { const h = document.getElementById('heroSearch'); if (h) { h.focus(); } }, 80);
      }
    },
    esc,
  };
  window.TVHSearch = api;

  // ── Raccourcis clavier : « / » et Ctrl/Cmd + K ─────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    const cmdK = (e.ctrlKey || e.metaKey) && !e.altKey && e.key && e.key.toLowerCase() === 'k';
    const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!cmdK && !slash) return;
    const el = e.target;
    const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    if (slash && typing) return;
    if (document.querySelector('#authModal.open, #pSidebar.open')) return;
    e.preventDefault();
    api.focus();
  });
})();
