/* ════════════════════════════════════════════════════════
   compare.js — comparateur d'outils et suggestions par règles

   · Les caractéristiques comparées viennent de js/tools-meta.js : relevées en ouvrant chaque outil
     dans un navigateur (fichier généré, jamais écrit à la main). Quand une information n'a pas été
     relevée, l'interface écrit « non renseigné » : rien n'est déduit ni inventé.
   · Les suggestions sont calculées par des RÈGLES explicites, affichées avec leur raison :
     même catégorie, même type de fichier, nom proche, utilisé juste avant ou après dans VOTRE
     historique local, favori. Aucune IA, aucun envoi de données : tout se passe dans le navigateur.
   · La liste d'outils à comparer reste sur cet appareil (localStorage « tvh_compare », 3 outils max)
     et peut être partagée par un lien /comparer?ids=a,b,c (la liste se lit dans le lien).
   ════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const MD = window.TOOLS_META || {};
  // TOOLS, TH et META sont des « const » de scripts classiques : visibles ici par leur nom, pas via window
  const ALL = () => (typeof TOOLS !== 'undefined' ? TOOLS : []);
  const HANDLERS = () => (typeof TH !== 'undefined' ? TH : {});
  const CATS = () => (typeof META !== 'undefined' ? META : []);
  const MAX = 3, KEY = 'tvh_compare';
  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const toolOf = id => ALL().find(t => t.id === id);
  const comparable = id => { const t = toolOf(id); return !!(t && t.cat !== 'En développement' && HANDLERS()[id]); };
  const nameOf = id => (typeof window.t === 'function' ? window.t('t.' + id) : '') || id;
  const descOf = id => (typeof window.t === 'function' ? window.t('t.' + id + '.d') : '') || '';
  const catOf = id => {
    const tool = toolOf(id); if (!tool) return '';
    const m = CATS().find(x => x.cats && x.cats.includes(tool.cat));
    return (m && window.t('meta.' + m.id)) || tool.cat || '';
  };
  const hrefOf = id => { const tool = toolOf(id); return tool && window._toolHref ? window._toolHref(tool) : '/'; };

  // ── Types de fichiers ────────────────────────────────────
  function kindsOf(accept) {
    if (!accept || !accept.length) return ['any'];
    const k = [];
    const add = x => { if (!k.includes(x)) k.push(x); };
    accept.forEach(a => {
      if (/^image\//.test(a)) add('image');
      else if (/^audio\//.test(a)) add('audio');
      else if (/^video\//.test(a)) add('video');
      else if (a === 'application/pdf' || a === '.pdf') add('pdf');
      else if (/^\.(docx?|odt|rtf|epub|mobi|azw3?|pptx?|xlsx?)$/.test(a) || /officedocument|msword|epub/.test(a)) add('doc');
      else if (a.charAt(0) === '.') add(a);
      else add(a.split('/').pop().toUpperCase());
    });
    return k;
  }
  const KIND_LABEL = {
    any: ['tous types de fichiers', 'any file type'], image: ['images', 'images'], audio: ['audio', 'audio'],
    video: ['vidéos', 'videos'], pdf: ['PDF', 'PDF'], doc: ['documents', 'documents'],
  };
  const kindLabel = k => (KIND_LABEL[k] ? T(KIND_LABEL[k][0], KIND_LABEL[k][1]) : k);

  // ── Caractéristiques d'un outil (lecture de tools-meta.js) ─
  function facts(id) {
    const m = MD[id];
    if (!m) return { known: false };
    const zones = (m.z || []).map(z => ({ kinds: kindsOf(z.a), mb: z.m, multi: !!z.n }));
    return { known: true, zones, hasFile: zones.length > 0, loose: m.l || 0, proc: m.p || '', rt: m.rt || 0 };
  }
  const NR = () => ({ text: T('non renseigné', 'not available'), unk: true });
  const val = text => ({ text });

  const ROWS = [
    { k: 'what', label: ['Ce qu\'il fait', 'What it does'], get: id => descOf(id) ? val(descOf(id)) : NR() },
    { k: 'cat', label: ['Catégorie', 'Category'], get: id => catOf(id) ? val(catOf(id)) : NR() },
    { k: 'in', label: ['Fichier à fournir', 'File to provide'], get: id => {
      const f = facts(id); if (!f.known) return NR();
      if (!f.hasFile) return f.loose ? val(T('Un fichier (type non relevé)', 'A file (type not recorded)')) : val(T('Aucun fichier à déposer', 'No file to drop'));
      const seen = [];
      f.zones.forEach(z => { const s = z.kinds.map(kindLabel).join(', '); if (!seen.includes(s)) seen.push(s); });
      return val(seen.join(' + '));
    } },
    { k: 'size', label: ['Taille maximale par fichier', 'Maximum size per file'], get: id => {
      const f = facts(id); if (!f.known) return NR();
      if (!f.hasFile) return val(T('Sans objet (aucun fichier)', 'Not applicable (no file)'));
      const seen = [];
      f.zones.forEach(z => { const s = z.mb + ' ' + T('Mo', 'MB'); if (!seen.includes(s)) seen.push(s); });
      return val(seen.join(' / '));
    } },
    { k: 'multi', label: ['Plusieurs fichiers à la fois', 'Several files at once'], get: id => {
      const f = facts(id); if (!f.known) return NR();
      if (!f.hasFile) return val(T('Sans objet (aucun fichier)', 'Not applicable (no file)'));
      return val(f.zones.some(z => z.multi) ? T('Oui', 'Yes') : T('Non, un fichier à la fois', 'No, one file at a time'));
    } },
    { k: 'where', label: ['Où se fait le traitement', 'Where it is processed'], get: id => {
      const f = facts(id); if (!f.known) return NR();
      if (f.proc === 'c') return val(T('Dans votre navigateur ; la bibliothèque PDF (pdf.js) est téléchargée depuis cdnjs à l\'usage', 'In your browser; the PDF library (pdf.js) is downloaded from cdnjs when used'));
      if (f.proc === 's') return val(T('Service de reconnaissance vocale de votre navigateur : l\'audio peut être traité par un serveur (par exemple Google dans Chrome)', 'Your browser\'s speech recognition service: the audio may be processed by a server (for example Google in Chrome)'));
      if (f.proc === 'g') return val(T('Dans votre navigateur ; les polices sont demandées à Google Fonts (votre adresse IP est transmise à Google)', 'In your browser; fonts are requested from Google Fonts (your IP address is sent to Google)'));
      return val(T('Dans votre navigateur : rien n\'est envoyé', 'In your browser: nothing is uploaded'));
    } },
    { k: 'offline', label: ['Utilisable hors ligne', 'Works offline'], get: id => {
      const f = facts(id); if (!f.known) return NR();
      if (f.proc === 's') return val(T('Non : le service de reconnaissance vocale est en ligne', 'No: the speech recognition service is online'));
      if (f.proc === 'g') return val(T('Non : les polices viennent de Google Fonts', 'No: fonts come from Google Fonts'));
      if (f.proc === 'c') return val(T('Oui, après un premier usage de l\'outil en ligne', 'Yes, after using the tool once online'));
      return val(T('Oui, après une première visite en ligne', 'Yes, after a first visit online'));
    } },
    { k: 'rt', label: ['Durée du traitement', 'Processing time'], hideIfEmpty: true, get: id => {
      const f = facts(id); if (!f.known || !f.rt) return NR();
      return val(f.rt > 0
        ? T('En temps réel : aussi long que le média ; seules les ' + f.rt + ' premières secondes sont traitées', 'In real time: as long as the media; only the first ' + f.rt + ' seconds are processed')
        : T('En temps réel : aussi long que le média', 'In real time: as long as the media'));
    } },
  ];

  // ── Sélection (cet appareil) ─────────────────────────────
  function load() {
    try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(comparable).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, MAX) : []; }
    catch (e) { return []; }
  }
  let sel = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(sel)); } catch (e) { /* stockage indisponible : la liste vit le temps de la page */ } }
  function announce(msg) { if (window.TVHA11y) TVHA11y.announce(msg); }

  function add(id) {
    if (!comparable(id)) return false;
    if (sel.includes(id)) return true;
    if (sel.length >= MAX) { announce(T('Vous pouvez comparer 3 outils au maximum : retirez-en un pour en ajouter.', 'You can compare up to 3 tools: remove one to add another.')); return false; }
    sel.push(id); save(); changed(); announce(T(nameOf(id) + ' ajouté à la comparaison.', nameOf(id) + ' added to the comparison.')); return true;
  }
  function remove(id) {
    const i = sel.indexOf(id); if (i < 0) return;
    sel.splice(i, 1); save(); changed(); announce(T(nameOf(id) + ' retiré de la comparaison.', nameOf(id) + ' removed from the comparison.'));
  }
  function clear() { sel = []; save(); changed(); announce(T('Comparaison vidée.', 'Comparison cleared.')); }
  const urlFor = ids => '/comparer' + (ids.length ? '?ids=' + ids.join(',') : '');

  function changed() {
    syncUrl();
    if (!$('cmpPage').hidden) renderPage();
    syncSidebarButton();
  }
  function syncUrl() {
    if ($('cmpPage') && !$('cmpPage').hidden && /^\/compar(er|e)$/.test(location.pathname.replace(/\/+$/, ''))) history.replaceState(history.state, '', urlFor(sel));
  }

  // ── Suggestions par règles ───────────────────────────────
  const GENERIC = new Set(['to', 'de', 'en', 'and', 'the', 'tool', 'online', 'free']);
  const tokens = id => id.split('-').filter(w => w.length > 1 && !GENERIC.has(w));
  function histOrder() { const P = window.TVHPersonal; return P ? P.history.list() : []; }
  function favSet() { const P = window.TVHPersonal; return new Set(P ? P.favorites.ids() : []); }

  /** Outils proches de `id`, chacun avec la liste de ses raisons. */
  function related(id, n, opts) {
    opts = opts || {};
    const me = toolOf(id); if (!me) return [];
    const mf = facts(id), mk = mf.known && mf.hasFile ? mf.zones.flatMap(z => z.kinds) : [];
    const mt = tokens(id), favs = favSet();
    const hist = histOrder();
    // « utilisé juste avant ou après » : deux ouvertures à moins de 30 minutes d'écart dans l'historique local
    const near = new Set();
    hist.forEach((h, i) => { if (h.id === id) hist.forEach(o => { if (o.id !== id && Math.abs(o.ts - h.ts) <= 30 * 60 * 1000) near.add(o.id); }); });
    const exclude = new Set(opts.exclude || []);
    const out = [];
    ALL().forEach(c => {
      if (c.id === id || exclude.has(c.id) || !comparable(c.id)) return;
      let score = 0; const why = [];
      if (c.cat === me.cat) { score += 3; why.push(['cat', T('même catégorie', 'same category')]); }
      const cf = facts(c.id);
      if (mk.length && cf.known && cf.hasFile) {
        const shared = cf.zones.flatMap(z => z.kinds).filter(k => mk.includes(k) && k !== 'any');
        if (shared.length) { score += 3; why.push(['fmt', T('mêmes fichiers (' + kindLabel(shared[0]) + ')', 'same files (' + kindLabel(shared[0]) + ')')]); }
      }
      const sharedTok = tokens(c.id).filter(w => mt.includes(w));
      if (sharedTok.length) { score += 2; why.push(['name', T('nom proche (' + sharedTok[0] + ')', 'similar name (' + sharedTok[0] + ')')]); }
      if (score < 3) return; // au moins une raison de fond (catégorie ou type de fichier)
      if (near.has(c.id)) { score += 4; why.push(['hist', T('utilisé près de celui-ci dans votre historique', 'used around this one in your history')]); }
      if (favs.has(c.id)) { score += 1; why.push(['fav', T('dans vos favoris', 'in your favorites')]); }
      out.push({ id: c.id, score, why: why.map(w => w[1]) });
    });
    out.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    return out.slice(0, n || 6);
  }

  /** Suggestions d'après l'historique local : les outils proches des derniers utilisés. */
  function forYou(n) {
    const P = window.TVHPersonal; if (!P) return [];
    const recent = P.history.recentTools(6);
    if (recent.length < 2) return []; // pas assez d'historique : rien n'est fabriqué
    const acc = new Map();
    recent.forEach((rid, i) => {
      related(rid, 12, { exclude: recent }).forEach(r => {
        const w = (recent.length - i) * r.score;
        const cur = acc.get(r.id);
        if (!cur) acc.set(r.id, { id: r.id, score: w, from: rid, why: r.why });
        else cur.score += w;
      });
    });
    return [...acc.values()].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, n || 4);
  }

  // ── Affichage des suggestions ────────────────────────────
  function sugRow(r, withAdd) {
    const ic = window._toolIcon ? window._toolIcon(toolOf(r.id)) : '';
    const why = r.why.length ? '<span class="sg-why">' + esc(r.why.join(', ')) + '</span>' : '';
    const link = '<a class="sg-link" href="' + hrefOf(r.id) + '" onclick="openTool(\'' + r.id + '\');return false"><span class="sb-ic">' + ic + '</span><span class="sg-t"><span class="sg-n">' + esc(nameOf(r.id)) + '</span>' + why + '</span></a>';
    const btn = withAdd ? '<button type="button" class="ps-link sg-add" data-cmp-add="' + r.id + '"' + (sel.length >= MAX ? ' disabled' : '') + ' aria-label="' + esc(T('Ajouter à la comparaison : ', 'Add to comparison: ') + nameOf(r.id)) + '">' + T('Comparer', 'Compare') + '</button>' : '';
    return '<li class="sg-item">' + link + btn + '</li>';
  }
  function sidebarHtml(tool) {
    const rel = related(tool.id, 6);
    let h = '';
    if (comparable(tool.id)) {
      const on = sel.includes(tool.id);
      h += '<div class="sb-block sb-cmp"><h4>' + T('Comparer', 'Compare') + '</h4>'
        + '<button type="button" class="btn-hero-ghost cmp-toggle" id="toolCmp" data-cmp-toggle="' + tool.id + '" aria-pressed="' + on + '">' + (on ? T('Retirer de la comparaison', 'Remove from comparison') : T('Ajouter à la comparaison', 'Add to comparison')) + '</button>'
        + '<a class="ps-link cmp-go" id="toolCmpGo" href="' + urlFor(sel) + '" onclick="return openCompare()"' + (sel.length >= 2 ? '' : ' hidden') + '>' + T('Voir la comparaison (' + sel.length + ')', 'See the comparison (' + sel.length + ')') + '</a></div>';
    }
    if (rel.length) {
      h += '<div class="sb-block"><h4>' + T('Suggestions', 'Suggestions') + '</h4>'
        + '<p class="sg-note">' + T('Selon la catégorie, le type de fichier et votre historique sur cet appareil. Règles simples, sans IA.', 'Based on category, file type and your history on this device. Simple rules, no AI.') + '</p>'
        + '<ul class="sg-list">' + rel.map(r => sugRow(r, false)).join('') + '</ul></div>';
    }
    return h;
  }
  function syncSidebarButton() {
    const b = $('toolCmp'); if (!b) return;
    const id = b.dataset.cmpToggle, on = sel.includes(id);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? T('Retirer de la comparaison', 'Remove from comparison') : T('Ajouter à la comparaison', 'Add to comparison');
    const g = $('toolCmpGo');
    if (g) { g.hidden = sel.length < 2; g.href = urlFor(sel); g.textContent = T('Voir la comparaison (' + sel.length + ')', 'See the comparison (' + sel.length + ')'); }
  }

  // Accueil : suggestions d'après l'historique local, seulement s'il y en a assez pour en tirer quelque chose
  function renderForYou() {
    const box = $('forYouSection'); if (!box) return;
    const list = forYou(4);
    box.hidden = !list.length;
    if (!list.length) return;
    $('forYouTitle').textContent = T('Suggestions d\'après votre historique', 'Suggestions from your history');
    $('forYouNote').textContent = T('Calculées sur cet appareil à partir des outils que vous avez ouverts : mêmes catégories, mêmes types de fichiers. Règles simples, sans IA ; rien n\'est envoyé.', 'Computed on this device from the tools you opened: same categories, same file types. Simple rules, no AI; nothing is sent.');
    $('forYouList').innerHTML = list.map(r => {
      const row = Object.assign({}, r, { why: [T('proche de « ' + nameOf(r.from) + ' »', 'close to “' + nameOf(r.from) + '”')].concat(r.why.slice(0, 2)) });
      return sugRow(row, false);
    }).join('');
  }

  // ── Page /comparer ───────────────────────────────────────
  function renderPage() {
    $('cmpTitle').textContent = T('Comparer des outils', 'Compare tools');
    $('cmpSub').textContent = T('Jusqu\'à 3 outils côte à côte. Les informations viennent d\'un relevé automatique du code de chaque outil ; quand une information n\'a pas été relevée, elle est marquée « non renseignée ».', 'Up to 3 tools side by side. The details come from an automatic survey of each tool\'s code; when a detail was not recorded it is marked “not available”.');
    $('cmpSearchLabel').textContent = T('Ajouter un outil à comparer', 'Add a tool to compare');
    $('cmpSearch').placeholder = T('Nom d\'un outil (ex. compresser)', 'Tool name (e.g. compress)');
    // outils retenus
    $('cmpChips').innerHTML = sel.map(id => '<li class="cmp-chip"><a href="' + hrefOf(id) + '" onclick="openTool(\'' + id + '\');return false">' + esc(nameOf(id)) + '</a>'
      + '<button type="button" class="cmp-x" data-cmp-del="' + id + '" aria-label="' + esc(T('Retirer de la comparaison : ', 'Remove from comparison: ') + nameOf(id)) + '"><svg aria-hidden="true" class="ic"><use href="#i-close"/></svg></button></li>').join('');
    $('cmpClear').hidden = sel.length === 0;
    $('cmpClear').textContent = T('Tout retirer', 'Remove all');
    $('cmpFull').hidden = sel.length < MAX;
    $('cmpFull').textContent = T('3 outils maximum : retirez-en un pour en ajouter.', '3 tools maximum: remove one to add another.');
    const wrap = $('cmpWrap'), empty = $('cmpEmpty');
    if (sel.length < 2) {
      wrap.hidden = true; empty.hidden = false;
      empty.textContent = sel.length === 0
        ? T('Aucun outil choisi. Cherchez un outil ci-dessus, ou ouvrez un outil et utilisez « Ajouter à la comparaison ».', 'No tool selected. Search for a tool above, or open a tool and use “Add to comparison”.')
        : T('Ajoutez au moins un second outil pour voir la comparaison.', 'Add at least a second tool to see the comparison.');
    } else {
      empty.hidden = true; wrap.hidden = false;
      const rows = ROWS.filter(r => !(r.hideIfEmpty && sel.every(id => r.get(id).unk)));
      let h = '<caption class="visually-hidden">' + esc(T('Comparaison de ' + sel.map(nameOf).join(', '), 'Comparison of ' + sel.map(nameOf).join(', '))) + '</caption>';
      h += '<thead><tr><th scope="col" class="cmp-corner"><span class="visually-hidden">' + T('Critère', 'Criterion') + '</span></th>'
        + sel.map(id => '<th scope="col"><a href="' + hrefOf(id) + '" onclick="openTool(\'' + id + '\');return false">' + esc(nameOf(id)) + '</a></th>').join('') + '</tr></thead><tbody>';
      rows.forEach(r => {
        h += '<tr><th scope="row">' + esc(T(r.label[0], r.label[1])) + '</th>';
        sel.forEach(id => { const v = r.get(id); h += '<td data-label="' + esc(nameOf(id)) + '"' + (v.unk ? ' class="cmp-unk"' : '') + '>' + esc(v.text) + '</td>'; });
        h += '</tr>';
      });
      $('cmpTable').innerHTML = h + '</tbody>';
    }
    $('cmpNote').textContent = T('Les tailles maximales sont celles de l\'outil dans votre navigateur (elles protègent la mémoire de votre appareil), pas un quota de serveur. « Hors ligne » suppose une première visite en ligne : le site conserve alors une copie de lui-même dans votre navigateur.', 'Maximum sizes are the tool\'s limits in your browser (they protect your device\'s memory), not a server quota. “Offline” assumes a first visit online: the site then keeps a copy of itself in your browser.');
    // suggestions autour de la sélection
    const sg = $('cmpSugg');
    if (sel.length) {
      const acc = new Map();
      sel.forEach(id => related(id, 8, { exclude: sel }).forEach(r => { const c = acc.get(r.id); if (!c) acc.set(r.id, Object.assign({ from: id }, r)); else c.score += r.score; }));
      const list = [...acc.values()].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, 6);
      sg.hidden = !list.length;
      $('cmpSuggT').textContent = T('Suggestions à comparer', 'Suggestions to compare');
      $('cmpSuggNote').textContent = T('Outils proches de votre sélection (catégorie, type de fichier, nom, votre historique). Règles simples, sans IA.', 'Tools close to your selection (category, file type, name, your history). Simple rules, no AI.');
      $('cmpSuggList').innerHTML = list.map(r => sugRow(r, true)).join('');
    } else sg.hidden = true;
    renderResults();
  }
  function renderResults() {
    const q = $('cmpSearch').value.trim(), box = $('cmpResults'), st = $('cmpSearchStatus');
    if (!q) { box.innerHTML = ''; st.textContent = ''; return; }
    const list = (window.TVHSearch ? TVHSearch.tools(q, { includeDev: false }) : []).filter(x => comparable(x.id) && !sel.includes(x.id)).slice(0, 8);
    box.innerHTML = list.map(x => '<li class="sg-item"><span class="sg-t"><span class="sg-n">' + esc(nameOf(x.id)) + '</span><span class="sg-why">' + esc(catOf(x.id)) + '</span></span>'
      + '<button type="button" class="ps-link sg-add" data-cmp-add="' + x.id + '"' + (sel.length >= MAX ? ' disabled' : '') + ' aria-label="' + esc(T('Ajouter à la comparaison : ', 'Add to comparison: ') + nameOf(x.id)) + '">' + T('Ajouter', 'Add') + '</button></li>').join('');
    st.textContent = list.length ? T(list.length + ' outil' + (list.length > 1 ? 's' : '') + ' trouvé' + (list.length > 1 ? 's' : ''), list.length + ' tool' + (list.length > 1 ? 's' : '') + ' found') : T('Aucun outil trouvé', 'No tool found');
  }

  function show() {
    const pg = $('cmpPage'); if (!pg) return;
    state.activeMeta = 'Tous'; state.activeTab = 'Tous';
    const overlay = $('modalOverlay'); if (overlay) overlay.classList.remove('page', 'open');
    _showHomeSections(false);
    const ts = $('tools'); if (ts) ts.style.display = 'none';
    // la liste se lit d'abord dans le lien partagé
    const q = new URLSearchParams(location.search).get('ids');
    if (q) { sel = q.split(',').map(s => s.trim()).filter(comparable).filter((x, i, a) => a.indexOf(x) === i).slice(0, MAX); save(); }
    else sel = load();
    pg.hidden = false;
    _setNoindex(true); // page de travail : pas dans les moteurs de recherche
    renderPage();
    document.title = T('Comparer des outils', 'Compare tools') + ' — ToolsVerseHub';
    _setSeo(T('Comparez des outils ToolsVerseHub côte à côte.', 'Compare ToolsVerseHub tools side by side.'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function open(ids) {
    if (typeof closeProfile === 'function') closeProfile();
    if (ids && ids.length) { sel = ids.filter(comparable).slice(0, MAX); save(); }
    history.pushState({ cmp: 1 }, '', urlFor(sel));
    show();
    return false;
  }

  // ── Événements ───────────────────────────────────────────
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-cmp-add],[data-cmp-del],[data-cmp-toggle]');
    if (!a) return;
    if (a.dataset.cmpAdd) { add(a.dataset.cmpAdd); if (!$('cmpPage').hidden) { const s = $('cmpSearch'); renderResults(); } }
    else if (a.dataset.cmpDel) { remove(a.dataset.cmpDel); const g = $('cmpSearch'); if (g) g.focus(); }
    else if (a.dataset.cmpToggle) { sel.includes(a.dataset.cmpToggle) ? remove(a.dataset.cmpToggle) : add(a.dataset.cmpToggle); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    sel = load();
    const s = $('cmpSearch'); if (s) s.addEventListener('input', renderResults);
    const c = $('cmpClear'); if (c) c.addEventListener('click', clear);
    renderForYou();
  });
  document.addEventListener('tvh-personal', renderForYou);

  // Changement de langue : on redessine ce qui est affiché
  const baseLang = window.applyLang;
  if (typeof baseLang === 'function') {
    window.applyLang = function () {
      const r = baseLang.apply(this, arguments);
      try { renderForYou(); if ($('cmpPage') && !$('cmpPage').hidden) renderPage(); syncSidebarButton(); } catch (e) { /* ne bloque jamais le changement de langue */ }
      return r;
    };
  }

  window.openCompare = open;
  window.showCompare = show;
  window.TVHCompare = { MAX, add, remove, clear, ids: () => sel.slice(), rows: ROWS, facts, kindsOf, open, show };
  window.TVHReco = { related, forYou, sidebarHtml, renderForYou };
})();
