/* ════════════════════════════════════════════════════════
   tool-ux.js — confort et sécurité d'usage des outils qui reçoivent des fichiers

   Couche CENTRALE : elle s'applique à toutes les zones de dépôt (.dz), y compris celles
   que chaque outil construit lui-même, sans modifier les outils un par un.

   · Validation avant traitement : type de fichier (attribut accept de la zone), fichier vide,
     taille maximale par fichier. Aucun fichier invalide n'est transmis à l'outil.
   · Messages d'erreur explicites, annoncés aux lecteurs d'écran (role="alert").
   · Limites visibles dans la zone de dépôt.
   · Zones utilisables au clavier (Entrée / Espace).
   · Un fichier lâché à côté d'une zone n'est plus ouvert par le navigateur (la saisie en cours serait perdue).
   · Images illisibles : message au lieu d'un échec silencieux.
   · Traitements en temps réel (MediaRecorder) : progression réelle et bouton Annuler ;
     avertissement quand la sortie s'arrête avant la fin du média.

   Rien n'est envoyé nulle part : tout reste dans le navigateur.
   ════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // Limites par fichier, en Mo. Elles protègent le navigateur (mémoire), pas un quota serveur :
  // le traitement est 100 % local. Réglables ici ; une zone peut aussi porter data-max-mb.
  const LIMITS_MB = { video: 500, audio: 200, image: 50, pdf: 100, office: 50, data: 25, other: 100 };

  const EXT_TYPE = {
    pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
    bmp: 'image/bmp', svg: 'image/svg+xml', avif: 'image/avif', ico: 'image/x-icon', mp3: 'audio/mpeg', wav: 'audio/wav',
    ogg: 'audio/ogg', m4a: 'audio/mp4', flac: 'audio/flac', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
    txt: 'text/plain', csv: 'text/csv', json: 'application/json', md: 'text/markdown',
    // types que certains systèmes ne renseignent pas : on les déduit de l'extension
    heic: 'image/heic', heif: 'image/heif', tif: 'image/tiff', tiff: 'image/tiff', jfif: 'image/jpeg',
    aac: 'audio/aac', opus: 'audio/opus', wma: 'audio/x-ms-wma', avi: 'video/x-msvideo', mkv: 'video/x-matroska', m4v: 'video/mp4', '3gp': 'video/3gpp', mpeg: 'video/mpeg', mpg: 'video/mpeg',
  };

  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);
  const mb = n => (n >= 1 ? Math.round(n) : n.toFixed(1)) + ' ' + T('Mo', 'MB');
  const size = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' ' + T('Ko', 'KB') : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + ' ' + T('Mo', 'MB');

  // ── Accept ───────────────────────────────────────────────
  function parseAccept(a) { return String(a || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean); }
  function anyAccept(list) { return !list.length || list.includes('*') || list.includes('*/*'); }
  function fileType(f) {
    if (f.type) return f.type.toLowerCase();
    const m = /\.([a-z0-9]+)$/i.exec(f.name || '');
    return (m && EXT_TYPE[m[1].toLowerCase()]) || '';
  }
  function accepted(f, list) {
    if (anyAccept(list)) return true;
    const name = (f.name || '').toLowerCase(), type = fileType(f);
    return list.some(a => a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a);
  }
  function humanAccept(list) {
    if (anyAccept(list)) return '';
    const seen = [];
    list.forEach(a => {
      const h = a === 'image/*' ? T('images', 'images') : a === 'video/*' ? T('vidéos', 'videos') : a === 'audio/*' ? 'audio'
        : a === 'application/pdf' ? 'PDF' : a === 'image/gif' ? 'GIF' : a === 'text/plain' ? '.txt' : a.startsWith('.') ? a : a.split('/').pop().toUpperCase();
      if (!seen.includes(h)) seen.push(h);
    });
    return seen.join(', ');
  }
  function limitFor(z, list) {
    const own = parseFloat(z.dataset.maxMb);
    if (own > 0) return own;
    const has = p => list.some(a => a.startsWith(p));
    if (has('video/')) return LIMITS_MB.video;
    if (has('audio/')) return LIMITS_MB.audio;
    if (has('image/')) return LIMITS_MB.image;
    if (list.includes('application/pdf') || list.includes('.pdf')) return LIMITS_MB.pdf;
    if (list.some(a => /^\.(docx?|odt|epub|mobi|azw3?|rtf|pptx?)$/.test(a))) return LIMITS_MB.office;
    if (!anyAccept(list) ) return LIMITS_MB.data;
    return LIMITS_MB.other;
  }

  // ── Zones ────────────────────────────────────────────────
  let seq = 0, lastZone = null;
  function inputFor(z) {
    let i = z.querySelector('input[type=file]');
    if (i) return i;
    if (z.id && /^dz-/.test(z.id)) i = document.getElementById(z.id.replace(/^dz-/, 'fi-'));
    if (i && i.type === 'file') return i;
    const m = /getElementById\('([^']+)'\)/.exec(z.getAttribute('onclick') || '');
    i = m && document.getElementById(m[1]);
    return i && i.type === 'file' ? i : null;
  }
  function zoneOf(node) { return node && node.closest ? node.closest('.dz') : null; }
  function zoneForInput(inp) {
    const own = inp.closest('.dz');
    if (own) return own;
    return Array.from(document.querySelectorAll('.dz')).find(z => inputFor(z) === inp) || null;
  }
  function acceptList(z) {
    if (z.dataset.accept != null) return parseAccept(z.dataset.accept);
    const inp = inputFor(z);
    return parseAccept(inp ? inp.getAttribute('accept') : '');
  }
  function msgBox(z) {
    let m = z.nextElementSibling;
    if (m && m.classList.contains('dz-msg')) return m;
    m = document.createElement('div');
    m.className = 'dz-msg';
    m.id = 'dzm-' + (z.dataset.ux || ++seq);
    m.setAttribute('role', 'alert');
    m.hidden = true;
    z.after(m);
    return m;
  }
  function say(z, lines) {
    const m = msgBox(z);
    m.textContent = '';
    if (!lines || !lines.length) { m.hidden = true; return; }
    lines.forEach(l => { const p = document.createElement('p'); p.textContent = l; m.appendChild(p); });
    m.hidden = false;
  }
  function enhance(z) {
    const list = acceptList(z), max = limitFor(z, list), lang = fr() ? 'fr' : 'en';
    if (z.dataset.ux && z.dataset.uxLang === lang) return;
    const first = !z.dataset.ux;
    if (first) {
      z.dataset.ux = String(++seq);
      z.setAttribute('role', 'button');
      z.setAttribute('tabindex', '0');
      z.addEventListener('keydown', e => {
        if (e.target !== z || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault(); z.click();
      });
    }
    z.dataset.uxLang = lang;
    let meta = z.querySelector('.dz-meta');
    if (!meta) { meta = document.createElement('div'); meta.className = 'dz-meta'; (z.querySelector('input[type=file]') ? z.insertBefore(meta, z.querySelector('input[type=file]')) : z.appendChild(meta)); }
    const kinds = humanAccept(list);
    meta.textContent = (kinds ? kinds + ' · ' : '') + T('max. ', 'max ') + mb(max) + T(' par fichier', ' per file') + T(' · traité sur votre appareil', ' · processed on your device');
    const title = (z.querySelector('.dz-title') || {}).textContent || T('Déposer un fichier', 'Drop a file');
    z.setAttribute('aria-label', title.trim() + '. ' + meta.textContent + '. ' + T('Entrée pour choisir un fichier.', 'Press Enter to choose a file.'));
  }
  function scan(root) { (root || document).querySelectorAll('.dz').forEach(enhance); }

  // ── Validation ───────────────────────────────────────────
  function check(z, files) {
    const list = acceptList(z), max = limitFor(z, list) * 1048576, bad = [];
    files.forEach(f => {
      if (!f.size) bad.push(T('« ' + f.name + ' » est vide : il n\'y a rien à traiter.', '“' + f.name + '” is empty: there is nothing to process.'));
      else if (!accepted(f, list)) bad.push(T('« ' + f.name + ' » n\'est pas un format accepté par cet outil. Formats acceptés : ', '“' + f.name + '” is not a format this tool accepts. Accepted formats: ') + humanAccept(list) + '.');
      else if (f.size > max) bad.push(T('« ' + f.name + ' » pèse ' + size(f.size) + ' : la limite est de ' + mb(max / 1048576) + ' par fichier.', '“' + f.name + '” is ' + size(f.size) + ': the limit is ' + mb(max / 1048576) + ' per file.'));
    });
    if (!bad.length) { say(z, null); lastZone = z; return true; }
    const shown = bad.slice(0, 3);
    if (bad.length > 3) shown.push(T('… et ' + (bad.length - 3) + ' autre(s) fichier(s).', '… and ' + (bad.length - 3) + ' more file(s).'));
    shown.push(files.length > 1
      ? T('Aucun fichier n\'a été traité. Retirez ceux-ci puis recommencez.', 'No file was processed. Remove these and try again.')
      : T('Rien n\'a été traité.', 'Nothing was processed.'));
    say(z, shown);
    return false;
  }

  const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');

  // Le clic sur le champ fichier (caché dans la zone) remonte jusqu'à la zone, dont le gestionnaire relance input.click() :
  // le sélecteur serait demandé deux fois par action. On arrête la remontée ; l'ouverture du sélecteur, elle, n'est pas touchée.
  document.addEventListener('click', e => {
    const t = e.target;
    if (t && t.tagName === 'INPUT' && t.type === 'file' && t.closest('.dz')) e.stopPropagation();
  }, true);
  document.addEventListener('change', e => {
    const inp = e.target;
    if (!inp || inp.type !== 'file') return;
    const z = zoneForInput(inp);
    if (!z) return;
    scan(z.parentNode);
    const files = Array.from(inp.files || []);
    if (!files.length) return;
    if (!check(z, files)) { e.stopImmediatePropagation(); inp.value = ''; }
  }, true);

  document.addEventListener('dragover', e => {
    if (!hasFiles(e)) return;
    if (!zoneOf(e.target)) { e.preventDefault(); e.dataTransfer.dropEffect = 'none'; } // pas de zone ici : on ne laisse pas le navigateur ouvrir le fichier
  }, true);

  document.addEventListener('drop', e => {
    if (!hasFiles(e)) return;
    const z = zoneOf(e.target);
    if (!z) { e.preventDefault(); return; }
    const files = Array.from(e.dataTransfer.files || []);
    if (!files.length) return;
    enhance(z);
    if (!check(z, files)) { e.preventDefault(); e.stopPropagation(); z.classList.remove('over'); }
  }, true);

  // Les zones sont créées à la volée quand un outil s'ouvre : on les prépare dès leur apparition
  let pending = 0;
  function schedule() { if (pending) return; pending = setTimeout(() => { pending = 0; scan(); }, 40); }
  function boot() {
    scan();
    const host = document.getElementById('mBody') || document.body;
    new MutationObserver(schedule).observe(host, { childList: true, subtree: true });
    document.addEventListener('click', e => { const z = zoneOf(e.target); if (z) enhance(z); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // ── Images illisibles : message au lieu d'un échec silencieux ──
  function report(msg) {
    const z = lastZone && document.contains(lastZone) ? lastZone : document.querySelector('#mBody .dz');
    if (z) say(z, [msg]);
  }
  window.imgFromFile = function (file, cb) {
    const r = new FileReader();
    const fail = () => report(T('Impossible de lire « ' + (file && file.name) + ' » : le fichier est corrompu ou son format n\'est pas pris en charge par ce navigateur.', 'Cannot read “' + (file && file.name) + '”: the file is damaged or its format is not supported by this browser.'));
    r.onerror = fail;
    r.onload = e => { const i = new Image(); i.onload = () => cb(i, e.target.result); i.onerror = fail; i.src = e.target.result; };
    r.readAsDataURL(file);
  };

  // ── Traitements en temps réel (MediaRecorder) : progression, annulation, durée tronquée ──
  const MR = window.MediaRecorder && window.MediaRecorder.prototype;
  if (MR) {
    const rawStart = MR.start, rawStop = MR.stop;
    // Un arrêt tardif sur un enregistreur déjà arrêté ne doit pas lever d'exception
    MR.stop = function () { if (this.state === 'inactive') return; return rawStop.apply(this, arguments); };
    MR.start = function () {
      const r = rawStart.apply(this, arguments);
      const mr = this;
      setTimeout(() => track(mr), 150);
      return r;
    };
  }
  function playingMedia() {
    return Array.from(document.querySelectorAll('#mBody video, #mBody audio')).find(el => !el.paused && !el.ended) || null;
  }
  function track(mr) {
    if (mr.state !== 'recording') return;
    const el = playingMedia();
    if (!el || !isFinite(el.duration) || el.duration <= 0) return; // pas de média mesurable : on ne fabrique pas de faux pourcentage
    const body = document.getElementById('mBody');
    if (!body) return;
    const box = document.createElement('div');
    box.className = 'job';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', T('Traitement en cours', 'Processing'));
    const row = document.createElement('div'); row.className = 'job-row';
    const txt = document.createElement('span'); txt.className = 'job-txt'; txt.setAttribute('role', 'status');
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn-hero-ghost job-cancel'; cancel.textContent = T('Annuler', 'Cancel');
    row.append(txt, cancel);
    const bar = document.createElement('progress'); bar.className = 'job-bar'; bar.max = 100; bar.value = 0; bar.setAttribute('aria-label', T('Progression', 'Progress'));
    const note = document.createElement('p'); note.className = 'job-note';
    const dur = el.duration, rate = el.playbackRate || 1;
    note.textContent = T('Le navigateur ré-encode en temps réel : le traitement dure aussi longtemps que le média (' + Math.ceil(dur / rate) + ' s).', 'The browser re-encodes in real time: processing lasts as long as the media (' + Math.ceil(dur / rate) + ' s).');
    box.append(row, bar, note);
    body.appendChild(box);
    let cancelled = false, lastPct = -1;
    const tick = setInterval(() => {
      const pct = Math.min(100, Math.floor((el.currentTime / dur) * 100));
      bar.value = pct;
      if (pct !== lastPct && (pct % 10 === 0 || pct === 100)) { txt.textContent = T('Traitement en cours : ', 'Processing: ') + pct + ' %'; lastPct = pct; }
      else if (lastPct < 0) { txt.textContent = T('Traitement en cours…', 'Processing…'); lastPct = 0; }
    }, 250);
    const done = () => {
      clearInterval(tick);
      const covered = el.currentTime, short = !cancelled && dur - covered > 1.5;
      if (short) {
        note.textContent = T('Le traitement s\'est arrêté à ' + Math.round(covered) + ' s sur ' + Math.round(dur) + ' s : cet outil limite la durée qu\'il traite. Le fichier obtenu ne contient que le début.', 'Processing stopped at ' + Math.round(covered) + ' s of ' + Math.round(dur) + ' s: this tool limits the length it processes. The resulting file only contains the beginning.');
        box.classList.add('job-warn'); box.setAttribute('role', 'alert');
        txt.textContent = T('Terminé, mais incomplet', 'Finished, but incomplete');
        bar.hidden = true; cancel.hidden = true;
      } else box.remove();
    };
    mr.addEventListener('stop', done, { once: true });
    cancel.addEventListener('click', () => {
      cancelled = true;
      mr.onstop = null;                                  // pas de fichier partiel présenté comme un résultat
      try { el.pause(); } catch (e) {}
      try { mr.stop(); } catch (e) {}
      clearInterval(tick);
      box.remove();
      document.querySelectorAll('#mBody .al-info').forEach(a => { if (/^⏳/.test(a.textContent.trim())) a.textContent = T('Traitement annulé. Rien n\'a été produit.', 'Processing cancelled. Nothing was produced.'); });
      document.querySelectorAll('#mBody button[disabled]').forEach(b => { if (b.classList.contains('btn-run')) b.disabled = false; });
      if (window.TVHA11y) TVHA11y.announce(T('Traitement annulé.', 'Processing cancelled.'));
    });
  }

  window.TVHToolUX = { LIMITS_MB, accepted, parseAccept, check, scan, say, acceptList, limitFor, inputFor };
})();
