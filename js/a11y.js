/* ════════════════════════════════════════════════════════
   a11y.js — accessibilité transversale (clavier, lecteurs d'écran)

   · Lien « Aller au contenu ».
   · Fenêtres et panneaux (connexion, profil, recherche mobile) : le focus y entre, y reste
     (Tab / Maj+Tab), le reste de la page est rendu inerte, et le focus revient à l'élément
     d'origine à la fermeture. Échap reste géré par app-core.js.
   · Boîtes de dialogue accessibles (<dialog>) à la place de alert() / confirm().
   · Annonces pour lecteurs d'écran (région polie) ; showAl() déclare ses messages (alert / status).
   · Nombre de résultats de la recherche du hero annoncé.

   Chargé après app-core.js : il enveloppe les fonctions d'ouverture / fermeture existantes.
   ════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);

  // ── Annonces ─────────────────────────────────────────────
  let live = null;
  function liveRegion() {
    if (live && document.body.contains(live)) return live;
    live = document.createElement('div');
    live.id = 'tvhLive';
    live.className = 'visually-hidden';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
    return live;
  }
  function announce(msg) {
    const r = liveRegion();
    r.textContent = '';
    setTimeout(() => { r.textContent = msg; }, 60);
  }

  // ── Lien d'évitement ─────────────────────────────────────
  function skip(e) {
    if (e) e.preventDefault();
    const m = document.getElementById('main');
    if (m) { m.focus({ preventScroll: true }); m.scrollIntoView({ block: 'start' }); }
    return false;
  }

  // ── Fenêtres : focus piégé, fond inerte, retour du focus ──
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const stack = [];                 // couches ouvertes, la dernière est au-dessus
  const marked = new WeakSet();     // éléments auxquels NOUS avons mis inert
  function focusables(root) {
    return Array.from(root.querySelectorAll(FOCUSABLE)).filter(e => !e.closest('[hidden],[inert]') && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length);
  }
  function refreshInert() {
    const top = stack[stack.length - 1];
    Array.from(document.body.children).forEach(c => {
      const exempt = !top || c === top.el || top.keep.includes(c) || c.contains(top.el) || /^(SCRIPT|STYLE|LINK|DIALOG)$/.test(c.tagName) || c.id === 'tvhLive' || c.id === 'consentBar';
      if (exempt) { if (marked.has(c)) { c.removeAttribute('inert'); marked.delete(c); } }
      else if (!c.hasAttribute('inert')) { c.setAttribute('inert', ''); marked.add(c); }
    });
  }
  function enter(el, opener, keep) {
    const i = stack.findIndex(l => l.el === el);
    if (i >= 0) stack.splice(i, 1);
    stack.push({ el, opener, keep: (keep || []).map(id => document.getElementById(id)).filter(Boolean) });
    refreshInert();
    const place = tries => {
      if (el.contains(document.activeElement)) return;
      const f = el.querySelector('[autofocus]') || focusables(el)[0];
      if (f) { f.focus({ preventScroll: true }); if (el.contains(document.activeElement)) return; }
      if (tries > 0) return setTimeout(() => place(tries - 1), 60);
      el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
    };
    setTimeout(() => place(3), 50);
  }
  function leave(el) {
    const i = stack.findIndex(l => l.el === el);
    if (i < 0) return;
    const layer = stack.splice(i, 1)[0];
    refreshInert();
    const active = document.activeElement;
    if (!active || active === document.body || el.contains(active) || (active.closest && active.closest('[inert]'))) {
      const o = layer.opener;
      if (o && document.contains(o) && !o.closest('[inert]') && o.getClientRects().length) o.focus({ preventScroll: true });
    }
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !stack.length || document.querySelector('dialog[open]')) return;
    const top = stack[stack.length - 1].el, f = focusables(top);
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!top.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });

  function wrapLayer(openName, closeName, elId, keep, isOpen) {
    const open = window[openName], close = window[closeName];
    if (typeof open !== 'function' || typeof close !== 'function') return;
    window[openName] = function () {
      const opener = document.activeElement;
      const r = open.apply(this, arguments);
      const el = document.getElementById(elId);
      if (el) enter(el, opener, keep);
      return r;
    };
    window[closeName] = function () {
      const el = document.getElementById(elId);
      const r = close.apply(this, arguments);
      if (el) leave(el);
      return r;
    };
  }

  // ── Boîtes de dialogue (à la place de alert / confirm) ────
  function dialog(message, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const d = document.createElement('dialog');
      d.className = 'tvh-dlg';
      d.setAttribute('role', opts.cancel ? 'alertdialog' : 'dialog');
      const p = document.createElement('p'); p.id = 'tvhDlgMsg' + Date.now(); p.className = 'tvh-dlg-msg'; p.textContent = message;
      d.setAttribute('aria-describedby', p.id);
      const row = document.createElement('div'); row.className = 'tvh-dlg-actions';
      let result = false;
      const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn-hero'; ok.textContent = opts.ok || 'OK';
      ok.addEventListener('click', () => { result = true; d.close(); });
      let cancel = null;
      if (opts.cancel) {
        cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn-hero-ghost'; cancel.textContent = opts.cancel;
        cancel.addEventListener('click', () => d.close());
        row.append(cancel, ok);
      } else row.append(ok);
      d.append(p, row);
      d.addEventListener('close', () => { d.remove(); resolve(result); });
      document.body.appendChild(d);
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
      (cancel || ok).focus();   // action destructrice : le focus part sur « Annuler »
    });
  }
  const confirmBox = (message, opts) => dialog(message, Object.assign({ ok: T('Confirmer', 'Confirm'), cancel: T('Annuler', 'Cancel') }, opts));
  const notice = (message, opts) => dialog(message, Object.assign({ ok: T('Compris', 'Got it') }, opts));

  // ── Brancher sur l'existant ──────────────────────────────
  function boot() {
    wrapLayer('openAuthModal', 'closeAuthModal', 'authModal', []);
    wrapLayer('openProfile', 'closeProfile', 'pSidebar', ['pOverlay']);
    wrapLayer('openMobileSearch', 'closeMobileSearch', 'mobileSearchSheet', ['mobileSearchScrim']);

    // showAl : les messages des outils sont annoncés (erreur = alert, le reste = status)
    window.showAl = function (id, msg, type) {
      const p = document.getElementById(id); if (!p) return;
      const d = document.createElement('div');
      d.className = 'al al-' + type;
      d.setAttribute('role', type === 'err' ? 'alert' : 'status');
      d.innerHTML = msg;
      p.innerHTML = '';
      p.appendChild(d);
    };

    // Menu mobile : Échap le ferme (app-core) puis le focus revient sur le bouton
    document.addEventListener('keydown', e => {
      const menu = document.getElementById('mobileMenu');
      if (e.key === 'Escape' && menu && menu.classList.contains('open')) setTimeout(() => { const b = document.getElementById('navHamburger'); if (b) b.focus(); }, 0);
    }, true);

    // Recherche du hero : nombre de résultats annoncé
    if (typeof window.heroSearchHandler === 'function') {
      const raw = window.heroSearchHandler;
      window.heroSearchHandler = function () {
        const r = raw.apply(this, arguments);
        const i = document.getElementById('heroSearch'), s = document.getElementById('heroSearchStatus');
        if (i && s) {
          const q = i.value.trim();
          if (!q) s.textContent = '';
          else {
            const box = document.getElementById('heroResults');
            const n = box ? box.querySelectorAll('.find-row').length : 0;
            const more = box && box.querySelector('.find-more');
            s.textContent = n ? (more ? T('Plus de ' + n + ' résultats', 'More than ' + n + ' results') : n + T(n > 1 ? ' résultats' : ' résultat', n > 1 ? ' results' : ' result')) : T('Aucun résultat', 'No results');
          }
        }
        return r;
      };
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.TVHA11y = { announce, skip, confirm: confirmBox, notice, _layers: () => stack.length };
})();
