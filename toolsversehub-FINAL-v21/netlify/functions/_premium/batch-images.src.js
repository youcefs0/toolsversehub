/* Lots d'images (offre Premium Plus).
   Ce code est livré par la fonction « premium-module » APRÈS contrôle de l'offre sur le serveur ; il s'exécute ensuite
   entièrement dans le navigateur : les images ne sont envoyées nulle part.
   Fait pour de vrai : décodage, redimensionnement, ré-encodage (JPEG, WebP, PNG) par le moteur du navigateur,
   archive ZIP écrite ici (sans compression, avec CRC-32). Les métadonnées (GPS, appareil photo) ne sont pas conservées :
   l'image est redessinée puis ré-encodée. */
(function () {
  'use strict';
  window.TVHPremium = window.TVHPremium || {};

  var MAX_FILES = 50, MAX_FILE = 25 * 1048576, MAX_TOTAL = 300 * 1048576, MAX_PIXELS = 100e6;
  var TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/avif'];
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

  var TXT = {
    fr: {
      title: 'Lots d\'images',
      intro: 'Compressez, redimensionnez et convertissez plusieurs images d\'un coup. Tout se passe dans votre navigateur : vos images ne sont envoyées nulle part. Les métadonnées (position GPS, appareil photo) ne sont pas conservées.',
      drop: 'Déposez vos images ici ou parcourez', dropHint: 'JPEG, PNG, WebP, GIF, BMP, AVIF. Jusqu\'à {n} images de {m} Mo.',
      format: 'Format de sortie', quality: 'Qualité', maxW: 'Largeur maximale (px)', maxH: 'Hauteur maximale (px)',
      noResize: 'vide = taille d\'origine', suffix: 'Ajout au nom du fichier',
      run: 'Traiter {n} image(s)', stop: 'Arrêter', zip: 'Tout télécharger (ZIP)', clear: 'Vider la liste', remove: 'Retirer',
      st: { wait: 'En attente', work: 'Traitement…', ok: 'Terminé', err: 'Échec', skip: 'Ignorée' },
      e: { type: 'Type de fichier non pris en charge.', big: 'Fichier de plus de {m} Mo.', total: 'Volume total de {m} Mo dépassé.', many: 'Maximum {n} images : les suivantes sont ignorées.', decode: 'Image illisible ou corrompue.', pixels: 'Image trop grande pour être traitée.', encode: 'Ce navigateur ne peut pas produire ce format.', dup: 'Déjà dans la liste.' },
      done: '{ok} image(s) traitée(s), {ko} en échec. Poids total : {a} → {b}.',
      dl: 'Télécharger', heavier: ' : plus lourd que l\'original', jpgNote: 'JPEG ne garde pas la transparence : le fond devient blanc.',
      empty: 'Aucune image dans la liste.'
    },
    en: {
      title: 'Image batches',
      intro: 'Compress, resize and convert several images at once. Everything happens in your browser: your images are never uploaded. Metadata (GPS position, camera) is not kept.',
      drop: 'Drop your images here or browse', dropHint: 'JPEG, PNG, WebP, GIF, BMP, AVIF. Up to {n} images of {m} MB.',
      format: 'Output format', quality: 'Quality', maxW: 'Maximum width (px)', maxH: 'Maximum height (px)',
      noResize: 'empty = original size', suffix: 'Added to the file name',
      run: 'Process {n} image(s)', stop: 'Stop', zip: 'Download all (ZIP)', clear: 'Clear list', remove: 'Remove',
      st: { wait: 'Waiting', work: 'Processing…', ok: 'Done', err: 'Failed', skip: 'Skipped' },
      e: { type: 'Unsupported file type.', big: 'File larger than {m} MB.', total: 'Total size of {m} MB exceeded.', many: 'Maximum {n} images: the next ones are skipped.', decode: 'Unreadable or corrupted image.', pixels: 'Image too large to process.', encode: 'This browser cannot produce this format.', dup: 'Already in the list.' },
      done: '{ok} image(s) processed, {ko} failed. Total size: {a} → {b}.',
      dl: 'Download', heavier: ': larger than the original', jpgNote: 'JPEG has no transparency: the background becomes white.',
      empty: 'No images in the list.'
    }
  };

  // ── CRC-32 et archive ZIP « stockée » (sans compression : les images le sont déjà) ──
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function zipStore(entries) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    entries.forEach(function (e) {
      var name = enc.encode(e.name), crc = crc32(e.data), size = e.data.length;
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(lh.buffer, name, e.data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(ch.buffer, name);
      offset += 30 + name.length + size;
    });
    var cdSize = central.reduce(function (n, p) { return n + (p.byteLength !== undefined ? p.byteLength : p.length); }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end.buffer]), { type: 'application/zip' });
  }

  // ── Traitement d'une image ──
  function decode(file) {
    if (window.createImageBitmap) return createImageBitmap(file).catch(function () { return viaImg(file); });
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), i = new Image();
      i.onload = function () { URL.revokeObjectURL(u); res(i); };
      i.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
      i.src = u;
    });
  }
  function toBlob(cv, type, q) { return new Promise(function (r) { cv.toBlob(r, type, q); }); }

  async function convert(file, o) {
    var bmp;
    try { bmp = await decode(file); } catch (e) { throw new Error('decode'); }
    var w = bmp.width, h = bmp.height;
    if (!w || !h) throw new Error('decode');
    var r = Math.min(o.maxW ? o.maxW / w : 1, o.maxH ? o.maxH / h : 1, 1);       // jamais d'agrandissement
    if (r < 1) { w = Math.max(1, Math.round(w * r)); h = Math.max(1, Math.round(h * r)); }
    if (w * h > MAX_PIXELS) throw new Error('pixels');
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    if (o.type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    var blob = await toBlob(cv, o.type, o.type === 'image/png' ? undefined : o.quality);
    cv.width = cv.height = 0;
    if (!blob || blob.type !== o.type) throw new Error('encode');                   // le navigateur a produit un autre format
    return { blob: blob, w: w, h: h };
  }

  function cleanName(s) { return String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').slice(0, 120) || 'image'; }
  function sizeLabel(n, fr) {
    if (n < 1024) return n + (fr ? ' o' : ' B');
    if (n < 1048576) return (n / 1024).toFixed(0) + (fr ? ' Ko' : ' KB');
    return (n / 1048576).toFixed(1) + (fr ? ' Mo' : ' MB');
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function mount(root, opts) {
    var fr = !opts || opts.fr !== false, X = fr ? TXT.fr : TXT.en;
    var items = [], running = false, stopFlag = false, summary = '';
    var uid = 'bt' + Math.random().toString(36).slice(2, 7);

    root.innerHTML =
      '<p class="bt-intro">' + esc(X.intro) + '</p>'
      + '<label class="bt-drop" id="' + uid + '-drop" for="' + uid + '-in"><span>' + esc(X.drop) + '</span><small>' + esc(X.dropHint.replace('{n}', MAX_FILES).replace('{m}', MAX_FILE / 1048576)) + '</small>'
      + '<input type="file" id="' + uid + '-in" accept="image/*" multiple class="visually-hidden"></label>'
      + '<div class="bt-opts">'
      + '<div class="cg"><label class="lbl" for="' + uid + '-fmt">' + esc(X.format) + '</label><select class="ifield" id="' + uid + '-fmt"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div>'
      + '<div class="cg"><label class="lbl" for="' + uid + '-q">' + esc(X.quality) + ' <span class="cval" id="' + uid + '-qv">80 %</span></label><input type="range" id="' + uid + '-q" min="10" max="100" value="80"></div>'
      + '<div class="cg"><label class="lbl" for="' + uid + '-w">' + esc(X.maxW) + '</label><input class="ifield" type="number" min="1" max="20000" id="' + uid + '-w" placeholder="' + esc(X.noResize) + '"></div>'
      + '<div class="cg"><label class="lbl" for="' + uid + '-h">' + esc(X.maxH) + '</label><input class="ifield" type="number" min="1" max="20000" id="' + uid + '-h" placeholder="' + esc(X.noResize) + '"></div>'
      + '<div class="cg"><label class="lbl" for="' + uid + '-sfx">' + esc(X.suffix) + '</label><input class="ifield" type="text" maxlength="30" id="' + uid + '-sfx" value="_optimise" autocomplete="off"></div>'
      + '</div>'
      + '<p class="bt-note" id="' + uid + '-jpg">' + esc(X.jpgNote) + '</p>'
      + '<div class="bt-actions"><button type="button" class="btn-run" id="' + uid + '-run" disabled></button>'
      + '<button type="button" class="pl-btn2" id="' + uid + '-zip" hidden>' + esc(X.zip) + '</button>'
      + '<button type="button" class="ps-link" id="' + uid + '-clear" hidden>' + esc(X.clear) + '</button></div>'
      + '<p class="bt-sum" id="' + uid + '-sum" role="status" aria-live="polite"></p>'
      + '<ul class="bt-list" id="' + uid + '-list"></ul>';

    var $ = function (s) { return root.querySelector('#' + uid + '-' + s); };
    var drop = $('drop'), input = $('in'), fmt = $('fmt'), q = $('q'), qv = $('qv'), run = $('run'), zip = $('zip'), clear = $('clear'), list = $('list'), sum = $('sum'), jpg = $('jpg');

    function opts2() {
      var type = fmt.value, quality = Math.min(1, Math.max(0.1, (+q.value || 80) / 100));
      var mw = parseInt($('w').value, 10), mh = parseInt($('h').value, 10);
      return { type: type, quality: quality, maxW: mw > 0 ? mw : 0, maxH: mh > 0 ? mh : 0, suffix: $('sfx').value ? cleanName($('sfx').value) : '' };
    }
    function render() {
      list.innerHTML = '';
      if (!items.length) { var li0 = document.createElement('li'); li0.className = 'bt-empty'; li0.textContent = X.empty; list.appendChild(li0); }
      items.forEach(function (it, i) {
        var li = document.createElement('li'); li.className = 'bt-row bt-' + it.state;
        var info = it.state === 'ok' ? sizeLabel(it.file.size, fr) + ' → ' + sizeLabel(it.out.blob.size, fr) + ' (' + it.out.w + '×' + it.out.h + ')' + (it.out.blob.size > it.file.size ? X.heavier : '')
          : it.state === 'err' || it.state === 'skip' ? X.e[it.err] || '' : sizeLabel(it.file.size, fr);
        li.innerHTML = '<span class="bt-name">' + esc(it.file.name) + '</span><span class="bt-info">' + esc(info) + '</span><span class="bt-st">' + esc(X.st[it.state]) + '</span>';
        var act = document.createElement('span'); act.className = 'bt-act';
        if (it.state === 'ok') {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'ps-link'; b.textContent = X.dl; b.setAttribute('aria-label', X.dl + ' : ' + it.outName);
          b.onclick = function () { save(it.out.blob, it.outName); }; act.appendChild(b);
        }
        if (!running) { var r = document.createElement('button'); r.type = 'button'; r.className = 'ps-link'; r.textContent = X.remove; r.setAttribute('aria-label', X.remove + ' : ' + it.file.name); r.onclick = function () { items.splice(i, 1); render(); }; act.appendChild(r); }
        li.appendChild(act); list.appendChild(li);
      });
      var waiting = items.filter(function (it) { return it.state === 'wait'; }).length;
      run.textContent = running ? X.stop : X.run.replace('{n}', waiting);
      run.disabled = !running && !waiting;
      zip.hidden = !items.some(function (it) { return it.state === 'ok'; });
      clear.hidden = !items.length || running;
      sum.textContent = summary;
      jpg.hidden = fmt.value !== 'image/jpeg';
    }
    function save(blob, name) {
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }

    function add(files) {
      var total = items.reduce(function (n, it) { return n + it.file.size; }, 0), skippedMany = false;
      Array.prototype.forEach.call(files, function (f) {
        var st = { file: f, state: 'wait', err: '', out: null, outName: '' };
        if (items.length >= MAX_FILES) { skippedMany = true; return; }
        if (items.some(function (it) { return it.file.name === f.name && it.file.size === f.size && it.file.lastModified === f.lastModified; })) return;
        if (TYPES.indexOf(f.type) < 0) { st.state = 'skip'; st.err = 'type'; }
        else if (f.size > MAX_FILE) { st.state = 'skip'; st.err = 'big'; }
        else if (total + f.size > MAX_TOTAL) { st.state = 'skip'; st.err = 'total'; }
        else total += f.size;
        items.push(st);
      });
      summary = skippedMany ? X.e.many.replace('{n}', MAX_FILES) : '';
      render();
    }

    async function process() {
      if (running) { stopFlag = true; return; }
      var o = opts2(), used = {};
      items.forEach(function (it) { if (it.state === 'ok') used[it.outName.toLowerCase()] = 1; });
      running = true; stopFlag = false; summary = ''; render();
      for (var i = 0; i < items.length && !stopFlag; i++) {
        var it = items[i]; if (it.state !== 'wait') continue;
        it.state = 'work'; render();
        try {
          it.out = await convert(it.file, o);
          var base = cleanName(it.file.name.replace(/\.[^.]*$/, '')) + (o.suffix || ''), n = 1, name = base + '.' + EXT[o.type];
          while (used[name.toLowerCase()]) { n++; name = base + ' (' + n + ').' + EXT[o.type]; }
          used[name.toLowerCase()] = 1; it.outName = name; it.state = 'ok';
        } catch (e) { it.state = 'err'; it.err = (e && e.message) || 'decode'; if (!X.e[it.err]) it.err = 'decode'; }
        render();
        await new Promise(function (r) { setTimeout(r, 0); });                       // laisse respirer l'interface
      }
      running = false;
      items.forEach(function (it) { if (it.state === 'work') it.state = 'wait'; });
      var ok = items.filter(function (it) { return it.state === 'ok'; }), ko = items.filter(function (it) { return it.state === 'err'; }).length;
      summary = X.done.replace('{ok}', ok.length).replace('{ko}', ko)
        .replace('{a}', sizeLabel(ok.reduce(function (n, it) { return n + it.file.size; }, 0), fr)).replace('{b}', sizeLabel(ok.reduce(function (n, it) { return n + it.out.blob.size; }, 0), fr));
      render();
    }

    async function makeZip() {
      var ok = items.filter(function (it) { return it.state === 'ok'; });
      var entries = [];
      for (var i = 0; i < ok.length; i++) entries.push({ name: ok[i].outName, data: new Uint8Array(await ok[i].out.blob.arrayBuffer()) });
      save(zipStore(entries), 'lots-images-' + new Date().toISOString().slice(0, 10) + '.zip');
    }

    input.onchange = function () { add(input.files); input.value = ''; };
    drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = function () { drop.classList.remove('over'); };
    drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); };
    q.oninput = function () { qv.textContent = q.value + ' %'; };
    fmt.onchange = function () { q.disabled = fmt.value === 'image/png'; jpg.hidden = fmt.value !== 'image/jpeg'; };
    run.onclick = process; zip.onclick = makeZip;
    clear.onclick = function () { items = []; summary = ''; render(); };
    render();

    return { destroy: function () { stopFlag = true; items = []; root.innerHTML = ''; }, _add: add, _zip: zipStore, _crc: crc32 };
  }

  window.TVHPremium.batchImages = { mount: mount, title: function (fr) { return (fr ? TXT.fr : TXT.en).title; }, _zipStore: zipStore, _crc32: crc32 };
})();
