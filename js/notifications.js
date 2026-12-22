/* ════════════════════════════════════════════════════════
   notifications.js — centre de nouveautés

   · Source unique : /notifications.json, un fichier versionné avec le site (modifié à la main, déployé avec lui).
   · Pas de notification push, pas d'e-mail, pas de serveur : le navigateur lit le fichier.
   · Lu / non lu : enregistré dans ce navigateur seulement, séparément pour le visiteur et pour chaque compte.
   · Le contenu est inséré en texte (jamais en HTML) ; seuls les liens internes ou https sont acceptés.
   ════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);
  const KEY = () => 'tvh_notif_read_' + ((window.state && window.state.user && window.state.user.id) || 'guest');

  let items = [], status = 'idle';   // idle | loading | ok | error
  let btn, panel, badge, list, all, title;

  function readSet() {
    try { const a = JSON.parse(localStorage.getItem(KEY()) || '[]'); return new Set(Array.isArray(a) ? a.filter(x => typeof x === 'string') : []); }
    catch (e) { return new Set(); }
  }
  function saveSet(s) { try { localStorage.setItem(KEY(), JSON.stringify([...s].slice(-200))); } catch (e) {} }
  const str = (o, max) => (o && typeof o === 'object' && typeof o.fr === 'string' && o.fr.length <= max) ? o : null;
  function valid(it) {
    return it && typeof it.id === 'string' && /^[a-z0-9-]{1,80}$/i.test(it.id)
      && typeof it.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.date)
      && str(it.title, 120) && str(it.body, 500);
  }
  const loc = (o) => (typeof o[fr() ? 'fr' : 'en'] === 'string' && o[fr() ? 'fr' : 'en']) || o.fr;
  const safeUrl = u => typeof u === 'string' && (/^\/(?!\/)/.test(u) || /^https:\/\//.test(u)) ? u : null;
  const when = d => new Date(d + 'T12:00:00').toLocaleDateString(fr() ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const unread = () => { const r = readSet(); return items.filter(i => !r.has(i.id)); };

  async function load() {
    if (status === 'loading') return;
    status = 'loading';
    try {
      const res = await fetch('/notifications.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      items = (j && Array.isArray(j.items) ? j.items : []).filter(valid).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
      status = 'ok';
    } catch (e) { status = 'error'; }
    refresh();
  }

  function refresh() {
    if (!btn) return;
    const n = status === 'ok' ? unread().length : 0;
    badge.hidden = n === 0;
    badge.textContent = n > 9 ? '9+' : String(n);
    btn.setAttribute('aria-label', n ? T('Nouveautés, ' + n + (n > 1 ? ' non lues' : ' non lue'), 'What\'s new, ' + n + ' unread') : T('Nouveautés', 'What\'s new'));
    if (!panel.hidden) render();
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    title.textContent = T('Nouveautés', 'What\'s new');
    list.textContent = '';
    const r = readSet(), un = items.filter(i => !r.has(i.id)).length;
    all.textContent = T('Tout marquer comme lu', 'Mark all as read');
    all.hidden = !(status === 'ok' && un > 0);
    if (status !== 'ok') {
      const li = el('li', 'np-empty', status === 'error' ? T('Impossible de charger les nouveautés pour le moment. Réessayez plus tard.', 'Could not load the news right now. Try again later.') : T('Chargement…', 'Loading…'));
      list.appendChild(li); return;
    }
    if (!items.length) { list.appendChild(el('li', 'np-empty', T('Aucune nouveauté pour le moment.', 'Nothing new for now.'))); return; }
    items.forEach(it => {
      const isNew = !r.has(it.id);
      const li = el('li', 'np-item' + (isNew ? ' np-unread' : ''));
      const meta = el('div', 'np-meta');
      const time = el('time', null, when(it.date)); time.dateTime = it.date;
      meta.appendChild(time);
      if (isNew) meta.appendChild(el('span', 'np-new', T('Nouveau', 'New')));
      li.append(meta, el('h3', 'np-title', loc(it.title)), el('p', 'np-body', loc(it.body)));
      const acts = el('div', 'np-actions');
      const u = safeUrl(it.url);
      if (u) {
        const a = el('a', 'ps-link', T('Voir', 'Open')); a.href = u;
        if (/^https:/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.addEventListener('click', e => {
          mark([it.id]);
          if (u.startsWith('/')) { e.preventDefault(); close(false); history.pushState({}, '', u); if (typeof _routeFromLocation === 'function') _routeFromLocation(); window.scrollTo({ top: 0 }); }
        });
        acts.appendChild(a);
      }
      if (isNew) {
        const b = el('button', 'ps-link', T('Marquer comme lu', 'Mark as read')); b.type = 'button';
        b.setAttribute('aria-label', T('Marquer comme lu : ', 'Mark as read: ') + loc(it.title));
        b.addEventListener('click', () => { mark([it.id]); const nb = list.querySelector('.np-unread button'); (nb || title).focus(); });
        acts.appendChild(b);
      }
      if (acts.children.length) li.appendChild(acts);
      list.appendChild(li);
    });
  }

  function mark(ids) { const s = readSet(); ids.forEach(i => s.add(i)); saveSet(s); refresh(); }

  function open() {
    panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
    if (status === 'idle' || status === 'error') { status = 'idle'; render(); load(); } else render();
    setTimeout(() => title.focus({ preventScroll: true }), 0);
  }
  function close(restore) {
    if (panel.hidden) return;
    panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
    if (restore !== false) btn.focus({ preventScroll: true });
  }

  function boot() {
    btn = document.getElementById('notifBtn'); panel = document.getElementById('notifPanel');
    if (!btn || !panel) return;
    badge = document.getElementById('notifBadge'); list = document.getElementById('npList');
    all = document.getElementById('npAll'); title = document.getElementById('npTitle');
    btn.addEventListener('click', () => (panel.hidden ? open() : close()));
    all.addEventListener('click', () => { mark(items.map(i => i.id)); if (window.TVHA11y) TVHA11y.announce(T('Tout est marqué comme lu.', 'Everything is marked as read.')); title.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, true);
    document.addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false); }, true);
    // Langue et identité changent le texte et la portée du « lu / non lu »
    ['applyLang', '_tvhSetUser'].forEach(n => {
      const raw = window[n]; if (typeof raw !== 'function') return;
      window[n] = function () { const r = raw.apply(this, arguments); refresh(); return r; };
    });
    refresh();
    (window.requestIdleCallback || (f => setTimeout(f, 1200)))(load);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.TVHNotifications = { reload: () => { status = 'idle'; return load(); }, unreadCount: () => unread().length };
})();
