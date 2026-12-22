/* ToolsVerseHub — App core functions */

// State (depends on tools-data.js being loaded first)

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
const state = {
  theme: localStorage.getItem('tc_theme') || 'light',
  lang: localStorage.getItem('tc_lang') || 'fr',
  user: null, // renseigné par _tvhSetUser() quand Firebase Authentication confirme la session
  activeMeta: 'Tous',
  activeTab: 'Tous'
};
// Exposé explicitement : firebase-auth.js est un module ES et lit window.state
// (un « const » global n'est pas une propriété de window → la connexion Google plantait).
window.state = state;
const LIVE_COUNT = TOOLS.filter(x => x.cat !== 'En développement').length;
function _esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
/* Nettoie du HTML provenant d'un fichier (EPUB…) avant affichage : analyse sans exécution (DOMParser),
   retire scripts, styles, cadres, formulaires, SVG, attributs on*, style et URL javascript:/data: (hors images raster). */
function _sanitizeHtml(html){
  const doc=new DOMParser().parseFromString(String(html==null?'':html),'text/html');
  doc.querySelectorAll('script,style,iframe,frame,frameset,object,embed,applet,link,meta,base,form,input,button,textarea,select,svg,math,template,noscript,audio,video,source,track').forEach(n=>n.remove());
  doc.querySelectorAll('*').forEach(el=>{
    Array.from(el.attributes).forEach(a=>{
      const n=a.name.toLowerCase(),v=a.value.replace(/[\u0000-\u0020]+/g,'').toLowerCase();
      const bad=n.startsWith('on')||n==='style'||n==='srcdoc'||n==='formaction'||n==='xlink:href'||
        ((n==='href'||n==='src'||n==='action')&&/^(javascript|data|vbscript):/.test(v)&&!(n==='src'&&/^data:image\/(png|jpe?g|gif|webp);/.test(v)));
      if(bad)el.removeAttribute(a.name);
    });
  });
  return doc.body.innerHTML;
}
// SEO : canonical + meta description propres à chaque page (avant : toujours l'accueil)
const _DEFAULT_DESC = (document.querySelector('meta[name=description]')||{}).content || '';
function _setSeo(desc){
  const c=document.querySelector('link[rel=canonical]'); if(c) c.href='https://toolsversehub.netlify.app'+location.pathname;
  const m=document.querySelector('meta[name=description]'); if(m) m.content=desc||_DEFAULT_DESC;
}

// ══════════════════════════════════════════════
// TRANSLATIONS
// ══════════════════════════════════════════════


// App functions
function t(key){ return T[state.lang][key] || T['fr'][key] || key; }
function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    { const v = T[state.lang][k]; if (v) el.textContent = v.replace(/\{n\}/g, LIVE_COUNT); }
  });
  // Liens vers des pages statiques qui existent par langue (ex. /ressources/ en français, /resources/ en anglais)
  document.querySelectorAll('a[data-href-fr][data-href-en]').forEach(a => a.setAttribute('href', state.lang === 'en' ? a.dataset.hrefEn : a.dataset.hrefFr));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (T[state.lang][k]) el.placeholder = T[state.lang][k];
  });
  // Si une page catégorie est affichée, régénérer son en-tête (breadcrumb/titre)
  // dans la nouvelle langue — ces éléments n'ont plus de data-i18n une fois
  // sur une page catégorie (cf. _renderToolsHeader), donc la boucle ci-dessus
  // ne les couvre pas.
  if (state.activeMeta !== 'Tous' && typeof _renderToolsHeader === 'function') {
    _renderToolsHeader(_metaOf(state.activeMeta));
  }
  document.getElementById('lang-btn').textContent = state.lang === 'fr' ? 'FR' : 'EN';
  const _mml = document.getElementById('mm-lang-icon'); if (_mml) _mml.textContent = state.lang === 'fr' ? 'FR' : 'EN';
  if (typeof heroSearchHandler === 'function') heroSearchHandler();
  renderTabs();
  filterTools();
  // Favoris : libellés des cœurs et page /favoris dans la nouvelle langue
  document.querySelectorAll('[data-fav]').forEach(_favSync);
  const fp = document.getElementById('favPage');
  if (fp && !fp.hidden) {
    renderFavorites();
    document.title = (state.lang !== 'en' ? 'Mes favoris' : 'My favorites') + ' — ToolsVerseHub';
  }
  // Offres (page + bande de l'accueil) et page Historique dans la nouvelle langue
  if (typeof renderPlansAll === 'function') renderPlansAll();
  const hp = document.getElementById('histPage');
  if (hp && !hp.hidden) {
    renderHistoryPage();
    document.title = (state.lang !== 'en' ? 'Historique' : 'History') + ' — ToolsVerseHub';
  }
}
function toggleLang() {
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  localStorage.setItem('tc_lang', state.lang);
  // Mettre à jour le bouton langue
  const lb = document.getElementById('lang-btn');
  if (lb) lb.textContent = state.lang === 'fr' ? 'FR' : 'EN';
  const mml = document.getElementById('mm-lang-icon');
  if (mml) mml.textContent = state.lang === 'fr' ? 'FR' : 'EN';
  // Appliquer toutes les traductions
  applyLang();
  // Reconstruire les tabs et la grille avec la nouvelle langue
  renderTabs();
  filterTools();
  // Mettre à jour le profil si ouvert
  if (document.getElementById('pSidebar').classList.contains('open')) renderProfileSidebar();
}

// ══════════════════════════════════════════════
// THEME
// ══════════════════════════════════════════════
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const scrim = document.getElementById('mobileMenuScrim');
  const btn = document.getElementById('navHamburger');
  const open = !menu.classList.contains('open');
  menu.classList.toggle('open', open);
  scrim.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  document.body.style.overflow = open ? 'hidden' : '';
}
function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('mobileMenuScrim').classList.remove('open');
  document.getElementById('navHamburger').setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}
// Fermer le menu mobile si l'écran repasse en desktop, et à chaque navigation SPA
window.addEventListener('resize', () => { if (window.innerWidth > 768) { closeMobileMenu(); closeMobileSearch(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });

// ══════════════════════════════════════════════
// BULLE DE RECHERCHE MOBILE — panneau bas d'écran, résultats en direct
// ══════════════════════════════════════════════
function openMobileSearch() {
  document.getElementById('mobileSearchSheet').classList.add('open');
  document.getElementById('mobileSearchScrim').classList.add('open');
  document.getElementById('mobileSearchFab').style.display = 'none';
  document.body.style.overflow = 'hidden';
  const input = document.getElementById('mobileSearchInput');
  _renderMobileSearchResults('');
  setTimeout(() => input.focus(), 200);
}
function closeMobileSearch() {
  document.getElementById('mobileSearchSheet').classList.remove('open');
  document.getElementById('mobileSearchScrim').classList.remove('open');
  document.getElementById('mobileSearchFab').style.display = '';
  document.body.style.overflow = '';
  document.getElementById('mobileSearchInput').value = '';
}
let _mssDebounce;
function mobileSearchInputHandler() {
  clearTimeout(_mssDebounce);
  _mssDebounce = setTimeout(() => {
    _renderMobileSearchResults(document.getElementById('mobileSearchInput').value.trim());
  }, 220);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileSearch(); });
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('tc_theme', state.theme);
  applyTheme();
}
applyTheme();

// ══════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════
// L'authentification est assurée par Firebase Authentication (js/firebase-auth.js, window.TVHAuth).
// Le site ne lit, ne copie et ne stocke JAMAIS de mot de passe. state.user est un reflet de la
// session Firebase ; le plan est toujours « free » ici : un plan payant ne pourra venir que d'un
// droit vérifié côté serveur (bloc monétisation), jamais d'une valeur stockée dans le navigateur.

// ── Anciens comptes « locaux » (mots de passe en clair dans localStorage) : retirés ──
// On supprime la session locale et tous les mots de passe. Seul l'historique d'outils est
// conservé le temps d'être repris quand la personne se connecte avec la même adresse e-mail.
(function _tvhRetireLocalAccounts() {
  try {
    localStorage.removeItem('tc_user');
    const raw = localStorage.getItem('tc_users');
    if (!raw) return;
    localStorage.removeItem('tc_users');
    localStorage.setItem('tvh_legacy_notice', '1'); // informer une fois (modale de connexion)
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return;
    const kept = list
      .map(u => ({ email: String((u && u.email) || '').toLowerCase(), history: Array.isArray(u && u.history) ? u.history : [] }))
      .filter(u => u.email && u.history.length);
    if (kept.length) localStorage.setItem('tvh_legacy_history', JSON.stringify(kept));
  } catch (e) { try { localStorage.removeItem('tc_users'); } catch (_) {} }
})();

// Reprend l'historique d'un ancien compte local ayant la même adresse e-mail, puis l'efface.
function _tvhAdoptLegacyHistory(u) {
  try {
    const raw = localStorage.getItem('tvh_legacy_history');
    const em = String(u.email || '').toLowerCase();
    if (!raw || !em) return;
    const list = JSON.parse(raw);
    const i = list.findIndex(x => x.email === em);
    if (i < 0) return;
    if (window.TVHPersonal) TVHPersonal.history.merge(list[i].history);
    list.splice(i, 1);
    if (list.length) localStorage.setItem('tvh_legacy_history', JSON.stringify(list));
    else localStorage.removeItem('tvh_legacy_history');
  } catch (e) { /* non bloquant */ }
}

// Appelée par firebase-auth.js à chaque changement d'état (chargement, connexion, déconnexion).
function _tvhSetUser(fb) {
  if (!fb) {
    state.user = null;
    if (window.TVHPersonal) TVHPersonal.reload();
  } else {
    const provider = (fb.providerData && fb.providerData[0] && fb.providerData[0].providerId) || 'password';
    state.user = {
      id: fb.uid,
      name: fb.displayName || String(fb.email || '').split('@')[0] || (state.lang === 'en' ? 'User' : 'Utilisateur'),
      email: fb.email || '',
      photo: fb.photoURL || null,
      provider: provider === 'google.com' ? 'google' : 'password',
      emailVerified: !!fb.emailVerified,
      plan: 'free',
    };
    if (window.TVHPersonal) TVHPersonal.reload();
    _tvhAdoptLegacyHistory(state.user);
    try { localStorage.removeItem('tvh_legacy_notice'); } catch (e) {}
  }
  updateAvatar();
  renderProfileSidebar();
  // Prévient js/entitlements.js (offre) et js/sync.js : l'identité vient d'être connue ou a changé
  window._tvhUserResolved = true;
  try { document.dispatchEvent(new CustomEvent('tvh-user', { detail: { uid: state.user ? state.user.id : null } })); } catch (e) {}
}
window._tvhSetUser = _tvhSetUser;

function logout() {
  state.user = null; // réponse immédiate ; Firebase confirmera via onAuthStateChanged
  if (typeof firebaseSignOutIfNeeded === 'function') firebaseSignOutIfNeeded();
  updateAvatar();
  renderProfileSidebar();
}
function updateAvatar() {
  const btn = document.getElementById('profile-avatar');
  if (state.user) {
    btn.textContent = state.user.name.charAt(0).toUpperCase();
    btn.title = state.user.name;
  } else {
    btn.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-user"/></svg>';
    btn.title = 'Mon profil';
  }
}
updateAvatar();

// ══════════════════════════════════════════════
// PROFILE SIDEBAR
// ══════════════════════════════════════════════
function openProfile() {
  renderProfileSidebar();
  document.getElementById('pOverlay').classList.add('open');
  document.getElementById('pSidebar').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeProfile() {
  document.getElementById('pOverlay').classList.remove('open');
  document.getElementById('pSidebar').classList.remove('open');
  document.body.style.overflow = '';
}
function renderProfileSidebar() {
  const body = document.getElementById('pSidebarBody');
  const L = state.lang;
  const fr = L === 'fr';
  body.innerHTML = '';

  // Settings section
  const settingsSection = document.createElement('div');
  settingsSection.className = 'ps-section';
  settingsSection.innerHTML = `
    <div class="ps-section-title">${fr?'Paramètres':'Settings'}</div>
    <div class="ps-toggle-row" style="margin-bottom:var(--space-md)">
      <span>${fr?'Mode sombre':'Dark mode'}</span>
      <label class="toggle">
        <input type="checkbox" id="ps-dark-toggle" ${state.theme==='dark'?'checked':''} onchange="toggleTheme()" aria-label="${fr?'Mode sombre':'Dark mode'}">
        <div class="toggle-track"></div>
        <div class="toggle-thumb"></div>
      </label>
    </div>
    <div>
      <div class="ps-section-title">${fr?'Langue':'Language'}</div>
      <div class="lang-btns">
        <button class="lang-btn ${L==='fr'?'active':''}" onclick="setLang('fr')">Français</button>
        <button class="lang-btn ${L==='en'?'active':''}" onclick="setLang('en')">English</button>
      </div>
    </div>`;
  body.appendChild(settingsSection);

  // Auth section
  const authSection = document.createElement('div');
  authSection.className = 'ps-section';
  const gIcon = '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>';
  if (state.user) {
    authSection.innerHTML = `
      <div class="ps-section-title">${fr?'Mon compte':'My account'}</div>
      <div class="ps-user-card">
        <div class="ps-avatar">${_esc(state.user.name.charAt(0).toUpperCase())}</div>
        <div style="min-width:0">
          <div class="ps-user-name">${_esc(state.user.name)}</div>
          <div class="ps-user-email">${_esc(state.user.email)}</div>
          <span class="ps-plan">${_esc(window.TVHEntitlements ? TVHEntitlements.planName() : 'Free')}</span>
        </div>
      </div>
      ${window.TVHEntitlements ? TVHEntitlements.profileHtml(fr) : ''}
      ${state.user.provider === 'password' && !state.user.emailVerified ? `
      <div class="al al-info" id="ps-verify" style="margin-top:var(--space-sm)">
        <span>${fr?'Adresse e-mail non vérifiée. Ouvrez le lien reçu par e-mail pour la confirmer.':'E-mail address not verified. Open the link we sent you to confirm it.'}</span>
        <button class="ps-link" onclick="resendVerification()">${fr?'Renvoyer l\'e-mail':'Resend e-mail'}</button>
      </div>` : ''}
      <button class="bp" style="margin-top:var(--space-sm)" onclick="logout()">${fr?'Se déconnecter':'Logout'}</button>`;
  } else {
    authSection.innerHTML = `
      <div class="ps-section-title">${fr?'Compte':'Account'}</div>
      <p style="font-size:var(--text-sm);color:var(--color-muted);margin-bottom:var(--space-md)">${fr?'Connectez-vous pour accéder à toutes les fonctionnalités.':'Sign in to access all features.'}</p>
      <button class="bp pp2" onclick="closeProfile();openAuthModal('auth')">${fr?'Se connecter / Créer un compte':'Sign in / Create account'}</button>
      <button class="bp" style="margin-top:var(--space-xs)" onclick="closeProfile();amSocialDirect('Google')">${gIcon}Google</button>`;
  }
  body.appendChild(authSection);

  // Favoris : accès à la page dédiée
  const P = window.TVHPersonal;
  const favN = P ? P.favorites.count() : 0;
  const favSection = document.createElement('div');
  favSection.className = 'ps-section';
  favSection.innerHTML = `
    <div class="ps-section-title">${fr?'Favoris':'Favorites'}</div>
    <a class="bp" href="/favoris" onclick="return openFavorites()">${fr?'Mes favoris':'My favorites'} (${favN})</a>`;
  body.appendChild(favSection);

  // Historique : propre à cet appareil (et au compte si connecté), visiteurs inclus
  const history = P ? P.history.list() : [];
  const histSection = document.createElement('div');
  histSection.className = 'ps-section';
  if (history.length) {
    const items = history.slice(0, 12).map(h => {
      const tool = TOOLS.find(x => x.id === h.id);
      if (!tool) return '';
      const name = t('t.'+tool.id) || tool.id;
      const when = _psRelTime(h.ts, L);
      return `<div class="ps-hist-row">
        <a class="ps-hist" href="${_toolHref(tool)}" onclick="closeProfile();openTool('${tool.id}');return false">
          <div class="ps-hist-ic">${_toolIcon(tool)}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:var(--text-sm);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${_esc(name)}</div>
            <div style="font-size:var(--text-xs);color:var(--color-muted)">${when}</div>
          </div>
        </a>
        <button type="button" class="ps-hist-x" data-hid="${tool.id}" data-hts="${h.ts}" aria-label="${fr?'Supprimer de l\'historique : ':'Remove from history: '}${_esc(name)}" onclick="removeHistoryEntry(this)"><svg aria-hidden="true" class="ic"><use href="#i-close"/></svg></button>
      </div>`;
    }).join('');
    histSection.innerHTML = `
      <div class="ps-section-title" style="display:flex;justify-content:space-between;align-items:center">
        <span>${fr?'Historique récent':'Recent history'}</span>
        <button class="ps-link" onclick="clearToolHistory()">${fr?'Tout effacer':'Clear all'}</button>
      </div>
      <div style="max-height:260px;overflow-y:auto">${items}</div>
      <a class="ps-link" href="/historique" onclick="return openHistory()">${fr?"Voir tout l'historique":'See full history'}</a>
      <p class="ps-note">${_historyNote(fr)}</p>`;
  } else {
    histSection.innerHTML = `
      <div class="ps-section-title">${fr?'Historique récent':'Recent history'}</div>
      <p style="font-size:var(--text-sm);color:var(--color-muted)">${fr?"Aucun outil utilisé pour l'instant.":"No tools used yet."}</p>`;
  }
  body.appendChild(histSection);

  // Stats section
  const statsSection = document.createElement('div');
  statsSection.className = 'ps-section';
  const realUsageCount = state.user && window.TVHPersonal ? TVHPersonal.history.list().length : usageCount;
  statsSection.innerHTML = `
    <div class="ps-section-title">${fr?'Statistiques session':'Session stats'}</div>
    <div style="display:flex;justify-content:space-between;gap:var(--space-sm)">
      <div class="ps-stat"><b id="ps-usage-count">${realUsageCount}</b><span>${fr?'Outils utilisés':'Tools used'}</span></div>
      <div class="ps-stat"><b>${LIVE_COUNT}</b><span>${fr?'Outils dispo.':'Available'}</span></div>
      <div class="ps-stat"><b>0€</b><span>${fr?'Coût total':'Total cost'}</span></div>
    </div>`;
  body.appendChild(statsSection);
}
function _psRelTime(ts, L) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return L === 'fr' ? 'À l\'instant' : 'Just now';
  if (min < 60) return L === 'fr' ? `il y a ${min} min` : `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return L === 'fr' ? `il y a ${h} h` : `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return L === 'fr' ? `il y a ${d} j` : `${d}d ago`;
  return new Date(ts).toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-US');
}
function setLang(l) {
  state.lang = l;
  localStorage.setItem('tc_lang', l);
  applyLang();
  renderProfileSidebar();
}
async function resendVerification() {
  const fr = state.lang !== 'en';
  const box = document.getElementById('ps-verify');
  if (!window.TVHAuth) { if (box) box.firstElementChild.textContent = fr ? 'Service de connexion indisponible.' : 'Sign-in service unavailable.'; return; }
  const res = await window.TVHAuth.resendVerification();
  if (box) box.firstElementChild.textContent = res.ok
    ? (fr ? 'E-mail de vérification renvoyé. Pensez à vérifier vos courriers indésirables.' : 'Verification e-mail sent again. Check your spam folder too.')
    : res.msg;
}

// ══════════════════════════════════════════════
// AUTH MODAL SYSTEM
// ══════════════════════════════════════════════
function openAuthModal(screen) {
  document.getElementById('authModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  amShowScreen(screen || 'auth');
  amLocalize();
}
function amLocalize() {
  const fr = state.lang === 'fr';
  const set = (sel, fr_, en_) => document.querySelectorAll(sel).forEach(el => el.textContent = fr ? fr_ : en_);
  set('#amt-login', 'Connexion', 'Sign in');
  set('#amt-reg', 'Créer un compte', 'Create account');
  set('.am-or', 'ou', 'or');
  const ll = document.querySelectorAll('#am-form-login .lbl'); if (ll[1]) ll[1].textContent = fr ? 'Mot de passe' : 'Password';
  const rl = document.querySelectorAll('#am-form-reg .lbl'); if (rl[0]) rl[0].textContent = fr ? 'Nom complet' : 'Full name'; if (rl[2]) rl[2].textContent = fr ? 'Mot de passe' : 'Password';
  const rp = document.getElementById('am-rpwd'); if (rp) rp.placeholder = fr ? '8 caractères minimum' : 'At least 8 characters';
  const rn = document.getElementById('am-rname'); if (rn) rn.placeholder = fr ? 'Jean Dupont' : 'John Smith';
  set('.forgot-btn', 'Mot de passe oublié ?', 'Forgot password?');
  set('#am-btn-login', 'Continuer', 'Continue');
  set('#am-btn-reg', 'Créer mon compte', 'Create my account');
  set('#am-form-login .btn-copy', 'Créer un compte', 'Create an account');
  set('#am-form-reg .btn-copy', "J'ai déjà un compte", 'I already have an account');
  // Information unique si d'anciens comptes « locaux » ont été retirés de ce navigateur
  const lg = document.getElementById('am-legacy');
  if (lg) {
    let on = false; try { on = localStorage.getItem('tvh_legacy_notice') === '1'; } catch (e) {}
    lg.hidden = !on;
    lg.textContent = fr
      ? "Les anciens comptes créés uniquement dans ce navigateur ne sont plus utilisables et leurs mots de passe ont été effacés. Créez un compte ou connectez-vous avec Google : votre historique d'outils sera repris si vous utilisez la même adresse e-mail."
      : "Accounts that only existed in this browser can no longer be used, and their passwords have been erased. Create an account or sign in with Google: your tool history will be carried over if you use the same e-mail address.";
  }
  const regOpen = document.getElementById('am-form-reg').style.display === 'block';
  amTab(regOpen ? 'reg' : 'login');
}
function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
  document.body.style.overflow = '';
  // If user just logged in (not paying), refresh sidebar
  if (state.user) { updateAvatar(); renderProfileSidebar(); }
}
function authMoClick(e) {
  if (e.target === document.getElementById('authModal')) closeAuthModal();
}

// ── Screen navigation ──
function amShowScreen(name) {
  ['auth'].forEach(s => {
    document.getElementById('am-'+s).classList.toggle('active', s === name);
  });
  amUpdateSteps(name);
}

function amUpdateSteps(name) {}

// ── Tab switch ──
function amTab(tab) {
  ['login','reg'].forEach(t => {
    document.getElementById('amt-'+t).classList.toggle('active', t===tab);
    document.getElementById('am-form-'+t).style.display = t===tab ? 'block' : 'none';
  });
  const fr = state.lang === 'fr';
  document.getElementById('am-title').textContent = tab==='login'
    ? (fr ? 'Bienvenue sur ToolsVerseHub' : 'Welcome to ToolsVerseHub')
    : (fr ? 'Créer un compte' : 'Create account');
  document.getElementById('am-sub').textContent = tab==='login'
    ? (fr ? 'Connectez-vous à votre compte' : 'Sign in to your account')
    : (fr ? 'Rejoignez des milliers d\'utilisateurs' : 'Join thousands of users');
  amClearErr();
}

// ── Errors ──
function amClearErr() {
  document.getElementById('am-err').classList.add('hidden');
}
function amShowErr(msg) {
  const el = document.getElementById('am-err');
  document.getElementById('am-err-txt').textContent = msg;
  el.classList.remove('hidden', 'is-ok');
  if (el.firstElementChild) el.firstElementChild.textContent = '✕';
}
function amShowRegErr(msg) {
  const el = document.getElementById('am-rerr');
  document.getElementById('am-rerr-txt').textContent = msg;
  el.classList.remove('hidden');
}

// ── Connexion / inscription : Firebase Authentication via window.TVHAuth ──
// Google est le seul fournisseur social : Apple et Facebook n'ont jamais été branchés
// (l'ancien code créait un faux compte) ; ils ne reviendront que s'ils sont réellement connectés.
function _amSvc() {
  if (window.TVHAuth) return window.TVHAuth;
  const fr = state.lang !== 'en';
  return { _down: true, msg: fr ? 'Le service de connexion est momentanément indisponible. Réessayez dans un instant.' : 'The sign-in service is temporarily unavailable. Please try again shortly.' };
}
function _amBusy(btn, on, label) {
  btn.disabled = on;
  btn.innerHTML = on ? '<div class="aspin"></div> ' + label : btn.dataset.idle;
}

async function amSocial(provider) {
  if (provider !== 'Google') return;
  const btn = event && event.target && event.target.closest ? event.target.closest('.soc-btn') : null;
  const orig = btn ? btn.innerHTML : '';
  if (btn) { btn.style.opacity = '.5'; btn.style.pointerEvents = 'none'; btn.innerHTML = '<div class="aspin"></div>'; }
  const svc = _amSvc();
  const res = svc._down ? { ok: false, msg: svc.msg } : await svc.signInGoogle();
  if (btn) { btn.innerHTML = orig; btn.style.opacity = ''; btn.style.pointerEvents = ''; }
  if (res.ok) closeAuthModal();
  else if (res.msg) { amShowErr(res.msg); amShowRegErrIfOpen(res.msg); }
}
// Bouton Google du panneau profil (modale fermée) : si ça échoue, on ouvre la modale pour afficher l'erreur.
async function amSocialDirect(provider) {
  if (provider !== 'Google') return;
  const svc = _amSvc();
  const res = svc._down ? { ok: false, msg: svc.msg } : await svc.signInGoogle();
  if (res.ok) { closeAuthModal(); return; }
  if (res.msg) { openAuthModal('auth'); amShowErr(res.msg); }
}
function amShowRegErrIfOpen(msg) {
  const reg = document.getElementById('am-form-reg');
  if (reg && reg.style.display === 'block') amShowRegErr(msg);
}

// ── Login ──
async function amLogin() {
  const email = document.getElementById('am-email').value.trim();
  const pwd   = document.getElementById('am-pwd').value;
  const fr = state.lang !== 'en';
  if (!email || !email.includes('@')) { amShowErr(fr ? 'Adresse e-mail invalide.' : 'Invalid e-mail address.'); return; }
  if (!pwd) { amShowErr(fr ? 'Mot de passe requis.' : 'Password required.'); return; }
  const btn = document.getElementById('am-btn-login');
  btn.dataset.idle = fr ? 'Continuer' : 'Continue';
  const svc = _amSvc();
  if (svc._down) { amShowErr(svc.msg); return; }
  _amBusy(btn, true, fr ? 'Connexion…' : 'Signing in…');
  const res = await svc.signIn(email, pwd);
  _amBusy(btn, false);
  if (res.ok) { document.getElementById('am-pwd').value = ''; closeAuthModal(); }
  else amShowErr(res.msg);
}

// ── Register ──
async function amRegister() {
  const name  = document.getElementById('am-rname').value.trim();
  const email = document.getElementById('am-remail').value.trim();
  const pwd   = document.getElementById('am-rpwd').value;
  const fr = state.lang !== 'en';
  if (!name)  { amShowRegErr(fr ? 'Nom requis' : 'Name required'); return; }
  if (!email || !email.includes('@')) { amShowRegErr(fr ? 'Adresse e-mail invalide.' : 'Invalid e-mail address.'); return; }
  if (!pwd || pwd.length < 8) { amShowRegErr(fr ? '8 caractères minimum' : 'Min 8 characters'); return; }
  const btn = document.getElementById('am-btn-reg');
  btn.dataset.idle = fr ? 'Créer mon compte' : 'Create my account';
  const svc = _amSvc();
  if (svc._down) { amShowRegErr(svc.msg); return; }
  _amBusy(btn, true, fr ? 'Création…' : 'Creating…');
  const res = await svc.signUp(name, email, pwd);
  _amBusy(btn, false);
  if (res.ok) {
    document.getElementById('am-rpwd').value = '';
    closeAuthModal();
    if (res.verificationSent) openProfile(); // le panneau rappelle de confirmer l'adresse e-mail
  } else amShowRegErr(res.msg);
}

// ── Forgot ──
async function amForgot() {
  const email = document.getElementById('am-email').value.trim();
  const fr = state.lang !== 'en';
  if (!email || !email.includes('@')) { amShowErr(fr ? 'Entrez d\'abord votre adresse e-mail.' : 'Enter your e-mail address first.'); return; }
  const svc = _amSvc();
  if (svc._down) { amShowErr(svc.msg); return; }
  const res = await svc.resetPassword(email);
  if (!res.ok) { amShowErr(res.msg); return; }
  // Même message que le compte existe ou non (on ne révèle pas quelles adresses sont inscrites)
  const el = document.getElementById('am-err');
  document.getElementById('am-err-txt').textContent = fr
    ? 'Si un compte existe pour cette adresse, un e-mail de réinitialisation vient d\'être envoyé.'
    : 'If an account exists for this address, a reset e-mail has just been sent.';
  if (el.firstElementChild) el.firstElementChild.textContent = 'ℹ';
  el.classList.remove('hidden'); el.classList.add('is-ok');
  clearTimeout(window._amForgotT);
  window._amForgotT = setTimeout(() => { el.classList.add('hidden'); el.classList.remove('is-ok'); }, 8000);
}






// ══════════════════════════════════════════════
// TOOL DEFINITIONS
// ══════════════════════════════════════════════

// ══════════════════════════════════════════════
// ICÔNES, RECHERCHE DU HERO, PAGES LÉGALES
// ══════════════════════════════════════════════
const _META_ICON = { PDF:'pdf', Images:'images', Video:'video', Audio:'audio', QR:'qr', Conversion:'conversion', Texte:'text', Securite:'security', Dev:'dev', Utilitaires:'utilities', Calculateur:'calc', Tous:'all' };
function _metaForTool(tool) { return META.find(m => m.cats && m.cats.includes(tool.cat)); }
function _toolIcon(tool, size) {
  const m = _metaForTool(tool);
  const s = size || 20;
  return '<svg class="ic" width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#i-' + (_META_ICON[m ? m.id : 'Utilitaires'] || 'utilities') + '"/></svg>';
}
function _toolHref(tool) { const m = _metaForTool(tool); return '/tools/' + (m ? m.slug : 'tools') + '/' + tool.id; }

// Le catalogue du hero : outils phares par défaut, se filtre en direct pendant la frappe
const HERO_POPULAR = ['compress-img', 'merge-pdf', 'csv-excel', 'gen-password'];
// ══════════════════════════════════════════════
// RECHERCHE : interface (le moteur est dans js/search.js, l'historique dans js/personal.js)
// ══════════════════════════════════════════════
function _toolRowHtml(tool, pickFn) {
  const m = _metaForTool(tool);
  return '<a class="find-row" href="' + _toolHref(tool) + '" onclick="' + pickFn + '(\'' + tool.id + '\');return false">'
    + '<span class="find-ic">' + _toolIcon(tool) + '</span>'
    + '<span class="find-tx"><span class="find-name">' + _esc(t('t.' + tool.id) || tool.id) + '</span>'
    + '<span class="find-desc">' + _esc(t('t.' + tool.id + '.d') || '') + '</span></span>'
    + '<span class="tag">' + (m ? _esc(t('meta.' + m.id) || m.id) : '') + '</span></a>';
}
// Ligne « Récentes » : chaque recherche est un bouton, avec sa croix pour la retirer
function _recentSearchesHtml(list, fr) {
  return '<div class="find-recent"><span class="find-h">' + (fr ? 'Récentes' : 'Recent') + '</span>'
    + list.map(q => '<span class="chip-w"><button type="button" class="chip-q" data-q="' + _esc(q) + '">' + _esc(q) + '</button>'
      + '<button type="button" class="chip-x" data-rq="' + _esc(q) + '" aria-label="' + (fr ? 'Retirer la recherche : ' : 'Remove search: ') + _esc(q) + '"><svg aria-hidden="true" class="ic"><use href="#i-close"/></svg></button></span>').join('')
    + '<button type="button" class="ps-link" data-act="clear-searches">' + (fr ? 'Tout effacer' : 'Clear all') + '</button></div>';
}
function _noResultsHtml(q, cls) {
  const fr = state.lang !== 'en';
  const sug = window.TVHSearch ? TVHSearch.suggest(q) : null;
  return '<div class="' + cls + '">' + (fr ? 'Aucun outil trouvé pour « ' : 'No tool found for “') + _esc(q) + (fr ? ' ».' : '”.')
    + (sug ? ' ' + (fr ? 'Vouliez-vous dire ' : 'Did you mean ') + '<button type="button" class="ps-link" data-q="' + _esc(sug) + '">' + _esc(sug) + '</button> ?' : '') + '</div>';
}
function recordSearch(v) {
  v = String(v || '').trim();
  if (v.length >= 2 && window.TVHSearch && window.TVHPersonal && TVHSearch.rank(v).length) TVHPersonal.searches.add(v);
}

function heroSearchHandler() {
  const box = document.getElementById('heroResults');
  if (!box) return;
  const input = document.getElementById('heroSearch');
  const raw = (input && input.value || '').trim();
  const fr = state.lang !== 'en';
  const P = window.TVHPersonal;
  let html = '', list = [], total = 0;
  if (!raw) {
    const rq = P ? P.searches.list().slice(0, 4) : [];
    if (rq.length) html += _recentSearchesHtml(rq, fr);
    const recent = P ? P.history.recentTools(4) : [];
    if (recent.length) html += '<div class="find-h find-h-block">' + (fr ? 'Utilisés récemment' : 'Recently used') + '</div>';
    list = (recent.length ? recent : HERO_POPULAR).map(id => TOOLS.find(x => x.id === id)).filter(Boolean);
  } else {
    const ranked = window.TVHSearch ? TVHSearch.rank(raw, { includeDev: false }) : TOOLS.filter(x => x.cat !== 'En développement' && _matchesQuery(x, raw.toLowerCase())).map(tool => ({ tool }));
    total = ranked.length;
    list = ranked.slice(0, 6).map(r => r.tool);
    if (ranked.length && ranked[0].partial) html += '<div class="find-note">' + (fr ? 'Aucun outil ne contient tous ces mots : voici ceux qui en contiennent au moins un.' : 'No tool contains all these words: these match at least one.') + '</div>';
  }
  if (!list.length) { box.innerHTML = html + _noResultsHtml(raw, 'find-empty'); return; }
  html += list.map(tool => _toolRowHtml(tool, 'heroPick')).join('');
  if (total > list.length) {
    html += '<button type="button" class="find-more" onclick="heroShowAll()">' + (fr ? 'Afficher les ' + total + ' résultats' : 'Show all ' + total + ' results') + '</button>';
  }
  box.innerHTML = html;
}
function heroPick(id) {
  const i = document.getElementById('heroSearch');
  if (i) recordSearch(i.value);
  openTool(id);
}
// Clavier : Entrée ouvre le premier résultat, ↓ descend dans la liste, Échap efface la saisie
function heroSearchKey(e) {
  const box = document.getElementById('heroResults');
  const first = box && box.querySelector('.find-row');
  if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
  else if (e.key === 'Enter' && first && e.target.value.trim()) { e.preventDefault(); first.click(); }
  else if (e.key === 'Escape' && e.target.value) { e.preventDefault(); e.target.value = ''; heroSearchHandler(); }
}
function _searchListKey(e, boxId, inputId, rowSel) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const box = document.getElementById(boxId);
  if (!box || !box.contains(e.target)) return;
  const rows = Array.from(box.querySelectorAll(rowSel));
  const i = rows.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  if (e.key === 'ArrowDown') { if (rows[i + 1]) rows[i + 1].focus(); }
  else if (i === 0) { const inp = document.getElementById(inputId); if (inp) inp.focus(); }
  else rows[i - 1].focus();
}
document.addEventListener('keydown', e => { _searchListKey(e, 'heroResults', 'heroSearch', '.find-row'); _searchListKey(e, 'mobileSearchResults', 'mobileSearchInput', '.mss-item'); });
// Clics sur les puces « récentes » et les suggestions (délégation : aucun texte utilisateur dans un attribut onclick)
document.addEventListener('click', e => {
  const host = e.target.closest('#heroResults, #mobileSearchResults, #searchResultsNote, #toolGrid');
  if (!host) return;
  const b = e.target.closest('[data-q],[data-rq],[data-act]');
  if (!b || !host.contains(b)) return;
  const isMobile = host.id === 'mobileSearchResults', isGrid = host.id === 'toolGrid';
  const inputId = isMobile ? 'mobileSearchInput' : isGrid ? 'searchInput' : 'heroSearch';
  const rerender = isMobile ? () => _renderMobileSearchResults((document.getElementById(inputId).value || '').trim()) : isGrid ? filterTools : heroSearchHandler;
  if (b.dataset.rq !== undefined) { TVHPersonal.searches.remove(b.dataset.rq); rerender(); return; }
  if (b.dataset.act === 'clear-searches') { TVHPersonal.searches.clear(); rerender(); return; }
  if (b.dataset.q !== undefined) { const inp = document.getElementById(inputId); inp.value = b.dataset.q; inp.focus(); rerender(); }
});

// ── Filtres et tri des résultats (page « Tous les outils ») ──
function setSearchMeta(id) { state.searchMeta = (state.searchMeta === id) ? null : id; filterTools(); }
function setSearchSort(v) { state.searchSort = v; filterTools(); }
function _searchResults(q) {
  if (!state.searchSort) state.searchSort = 'relevance';
  const ranked = TVHSearch.rank(q, { includeDev: true, meta: state.searchMeta || undefined });
  let list = ranked.map(r => r.tool);
  if (state.searchSort !== 'relevance') list = TVHSearch.sort(list, state.searchSort);
  _renderSearchFilters(q, list.length, ranked.length && ranked[0].partial);
  return list;
}
function _renderSearchFilters(q, count, partial) {
  const box = document.getElementById('searchFilters');
  const tabs = document.getElementById('tabsBar'), sub = document.getElementById('subTabsBar');
  if (!box) return;
  if (!q) {
    box.hidden = true; state.searchMeta = null;
    if (tabs) tabs.style.display = ''; if (sub) sub.style.display = '';
    return;
  }
  if (tabs) tabs.style.display = 'none'; if (sub) sub.style.display = 'none';
  const fr = state.lang !== 'en';
  const facets = TVHSearch.facets(q, { includeDev: true });
  const totalAll = Object.values(facets).reduce((a, b) => a + b, 0);
  const chips = [{ id: null, n: totalAll, label: fr ? 'Toutes' : 'All' }]
    .concat(META.filter(m => m.cats && facets[m.id]).map(m => ({ id: m.id, n: facets[m.id], label: t('meta.' + m.id) || m.id })));
  document.getElementById('searchChips').innerHTML = chips.map(c =>
    '<button type="button" class="tab' + ((state.searchMeta || null) === c.id ? ' active' : '') + '" aria-pressed="' + ((state.searchMeta || null) === c.id) + '" onclick="setSearchMeta(' + (c.id ? "'" + c.id + "'" : 'null') + ')">' + _esc(c.label) + ' (' + c.n + ')</button>').join('');
  const sel = document.getElementById('searchSort');
  sel.innerHTML = [['relevance', fr ? 'Pertinence' : 'Relevance'], ['alpha', fr ? 'A → Z' : 'A → Z'], ['popular', fr ? 'Les plus utilisés (cet appareil)' : 'Most used (this device)']]
    .map(o => '<option value="' + o[0] + '"' + (state.searchSort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  document.getElementById('searchSortLabel').textContent = fr ? 'Trier par' : 'Sort by';
  document.getElementById('searchCount').textContent = (count === 1 ? (fr ? '1 outil' : '1 tool') : count + (fr ? ' outils' : ' tools'))
    + (partial ? (fr ? ' — au moins un des mots saisis' : ' — at least one of the words typed') : '');
  box.hidden = false;
}

// ── Recherche mobile ──
function _renderMobileSearchResults(q) {
  const box = document.getElementById('mobileSearchResults');
  if (!box) return;
  const fr = state.lang !== 'en';
  q = String(q || '').trim();
  if (!q) {
    const rq = window.TVHPersonal ? TVHPersonal.searches.list() : [];
    box.innerHTML = (rq.length ? _recentSearchesHtml(rq, fr) : '')
      + '<div class="mss-empty">' + (fr ? 'Tapez pour rechercher parmi les ' + LIVE_COUNT + ' outils…' : 'Type to search across ' + LIVE_COUNT + ' tools…') + '</div>';
    return;
  }
  const ranked = window.TVHSearch ? TVHSearch.rank(q) : TOOLS.filter(x => _matchesQuery(x, q.toLowerCase())).map(tool => ({ tool }));
  const results = ranked.slice(0, 40);
  if (!results.length) { box.innerHTML = _noResultsHtml(q, 'mss-empty'); return; }
  box.innerHTML = (results[0].partial ? '<div class="find-note">' + (fr ? 'Aucun outil ne contient tous ces mots : voici ceux qui en contiennent au moins un.' : 'No tool contains all these words: these match at least one.') + '</div>' : '')
    + results.map(r => {
      const tool = r.tool;
      return '<a class="mss-item" href="' + _toolHref(tool) + '" onclick="mobilePick(\'' + tool.id + '\');return false">'
        + '<span class="mss-ic">' + _toolIcon(tool) + '</span>'
        + '<span class="mss-info"><span class="mss-name">' + _esc(t('t.' + tool.id) || tool.id) + '</span>'
        + '<span class="mss-cat">' + _esc(t('cat.' + tool.cat) || tool.cat) + '</span></span>'
        + '</a>';
    }).join('');
}
function mobilePick(id) {
  const q = document.getElementById('mobileSearchInput').value;
  closeMobileSearch();
  recordSearch(q);
  openTool(id);
}
function heroShowAll() {
  const q = document.getElementById('heroSearch').value;
  recordSearch(q);
  goHomeSection('tools');
  const si = document.getElementById('searchInput');
  if (si) { si.value = q; filterTools(); }
}
function fillCategoryCounts() {
  document.querySelectorAll('.cat-card[data-nav-meta]').forEach(a => {
    const meta = _metaOf(a.getAttribute('data-nav-meta'));
    if (!meta.cats) return;
    const n = TOOLS.filter(x => meta.cats.includes(x.cat)).length;
    const c = a.querySelector('.cat-count');
    if (c && n) c.textContent = n;
  });
}
// Pages légales : /privacy et /terms (netlify.toml les sert déjà via index.html)
// Renseigne l'éditeur et le contact depuis js/site-config.js (textContent : aucune injection possible)
function _tvhApplySiteConfig() {
  const cfg = window.TVH_SITE || {};
  document.querySelectorAll('#legalPage [data-site]').forEach(el => {
    const v = String(cfg[el.dataset.site] || '').trim();
    if (v) el.textContent = v;
  });
}
function showLegal(which) {
  const lp = document.getElementById('legalPage');
  if (!lp) return;
  state.activeMeta = 'Tous'; state.activeTab = 'Tous';
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('page', 'open');
  _showHomeSections(false);
  const ts = document.getElementById('tools'); if (ts) ts.style.display = 'none';
  lp.hidden = false;
  _tvhApplySiteConfig();
  ['privacy', 'terms'].forEach(w => { const el = document.getElementById('legal-' + w); if (el) el.hidden = (w !== which); });
  const fr = state.lang !== 'en';
  const name = which === 'privacy' ? (fr ? 'Politique de confidentialité' : 'Privacy policy') : (fr ? "Conditions d'utilisation" : 'Terms of use');
  document.title = name + ' — ToolsVerseHub';
  _setSeo(name + ' de ToolsVerseHub.');
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function openLegal(which) {
  if (typeof closeAnyModal === 'function') closeAnyModal();
  history.pushState({ legal: which }, '', '/' + which);
  showLegal(which);
  return false;
}

// ══════════════════════════════════════════════
// TAXONOMIE À DEUX NIVEAUX (façon iLovePDF : intention → sous-filtre)
// Niveau 1 = catégories principales (noms usuels, reconnaissables)
// Niveau 2 = sous-onglets = les catégories réelles utilisées par TOOLS[i].cat
// Chaque catégorie principale a un "slug" = sa propre page /tools/<slug>
// ══════════════════════════════════════════════
const META = [
  { id:'Tous',        icon:'✦',  cats:null,                slug:null },
  { id:'PDF',         icon:'📄', cats:['PDF'],              slug:'pdf' },
  { id:'Images',      icon:'🖼️', cats:['Image','GIF'],      slug:'images' },
  { id:'Video',       icon:'🎬', cats:['Vidéo'],            slug:'video' },
  { id:'Audio',       icon:'🎧', cats:['Audio'],            slug:'audio' },
  { id:'QR',          icon:'◼',  cats:['QR'],               slug:'qr-code' },
  { id:'Conversion',  icon:'🔄', cats:['Conversion'],       slug:'conversion' },
  { id:'Texte',       icon:'📝', cats:['Texte','eBook'],    slug:'texte' },
  { id:'Securite',    icon:'🔐', cats:['Sécurité'],         slug:'securite' },
  { id:'Dev',         icon:'💻', cats:['Dev','SEO'],        slug:'dev-seo' },
  { id:'Utilitaires', icon:'🧰', cats:['Utilitaires'],      slug:'utilitaires' },
  { id:'Calculateur', icon:'🧮', cats:['Calculateur'],      slug:'calculateurs' },
];
function _metaOf(id){ return META.find(m=>m.id===id) || META[0]; }
function _metaForSlug(slug){ return META.find(m=>m.slug===slug); }

// ══════════════════════════════════════════════
// ROUTAGE PAR CATÉGORIE — chaque catégorie a sa propre page /tools/<slug>
// (SPA : netlify.toml redirige déjà /tools/* vers index.html en 200,
//  donc un lien direct ou un partage d'URL fonctionne dès le chargement.)
// ══════════════════════════════════════════════
function _showHomeSections(show) {
  ['heroSection','featuredSection','forYouSection','categories','plansHome','whySection','trustSection','faqSection'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? '' : 'none';
  });
  const lp = document.getElementById('legalPage');
  if (lp) lp.hidden = true;
  const fp = document.getElementById('favPage');
  if (fp) fp.hidden = true;
  const cp = document.getElementById('cmpPage');
  if (cp) cp.hidden = true;
  const pp = document.getElementById('plansPage');
  if (pp) pp.hidden = true;
  const hp = document.getElementById('histPage');
  if (hp) hp.hidden = true;
  _setNoindex(false);
  _syncNav();
}
// Onglet courant de l'en-tête (aria-current) d'après l'adresse affichée
function _syncNav() {
  const p = location.pathname.replace(/\/+$/, '') || '/';
  let key = 'tools';
  if (p === '/offres' || p === '/plans') key = 'plans';
  else if (p === '/favoris' || p === '/favorites') key = 'favs';
  else if (p === '/historique' || p === '/history') key = 'history';
  else if (p === '/comparer' || p === '/compare' || p === '/privacy' || p === '/terms') key = '';
  document.querySelectorAll('[data-nav-key]').forEach(a => {
    if (a.dataset.navKey === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function _renderToolsHeader(meta) {
  const bc = document.getElementById('toolsBreadcrumb');
  const title = document.getElementById('toolsTitle');
  const sub = document.getElementById('toolsSub');
  const back = document.getElementById('toolsBackBtn');
  if (!bc || !title || !sub) return;
  if (back) back.style.display = meta ? 'inline-flex' : 'none';
  const fr = state.lang !== 'en';
  if (meta) {
    bc.style.display = 'block';
    bc.innerHTML = '<a href="/" data-nav-home>' + (fr ? 'Accueil' : 'Home') + '</a> <span style="opacity:.5">/</span> '
      + (t('meta.' + meta.id) || meta.id);
    title.removeAttribute('data-i18n');
    title.textContent = t('meta.' + meta.id) || meta.id;
    sub.removeAttribute('data-i18n');
    sub.textContent = t('meta.' + meta.id + '.d') || '';
    document.title = (t('meta.' + meta.id) || meta.id) + ' — ToolsVerseHub';
    _setSeo((t('meta.' + meta.id + '.d') || '') + ' Outils gratuits, 100% dans votre navigateur.');
  } else {
    bc.style.display = 'none';
    title.setAttribute('data-i18n', 'sec.all');
    title.textContent = t('sec.all');
    sub.setAttribute('data-i18n', 'sec.all.sub');
    sub.textContent = t('sec.all.sub');
    document.title = 'ToolsVerseHub : 300+ outils en ligne gratuits | PDF, Image, Vidéo, Dev, SEO';
    _setSeo();
  }
}
function navigateToMeta(metaId, push) {
  const meta = _metaOf(metaId);
  state.activeMeta = metaId;
  state.activeTab = 'Tous';
  // Repartir d'un état propre : vider la recherche (sinon filterTools()
  // reste en recherche globale et affiche TOUS les outils au lieu de la
  // catégorie cliquée) et sortir du mode "page outil" si on y était.
  const si = document.getElementById('searchInput');
  if (si) si.value = '';
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('page', 'open');
  const toolsSection = document.getElementById('tools');
  if (toolsSection) toolsSection.style.display = '';
  if (push !== false) {
    const url = (metaId === 'Tous' || !meta.slug) ? '/' : '/tools/' + meta.slug;
    history.pushState({ meta: metaId }, '', url);
  }
  _showHomeSections(metaId === 'Tous');
  _renderToolsHeader(metaId === 'Tous' ? null : meta);
  renderTabs();
  filterTools();
}
function _routeFromLocation() {
  const path = location.pathname.replace(/\/+$/, '');
  if (path === '/privacy' || path === '/terms') { showLegal(path.slice(1)); return; }
  if (path === '/favoris' || path === '/favorites') { showFavorites(); return; }
  if ((path === '/offres' || path === '/plans') && typeof showPlans === 'function') { showPlans(); return; }
  if (path === '/historique' || path === '/history') { showHistory(); return; }
  if ((path === '/comparer' || path === '/compare') && typeof showCompare === 'function') { showCompare(); return; }
  // /tools/<cat-slug>/<tool-id> → page dédiée à l'outil
  const mTool = path.match(/^\/tools\/([a-z0-9-]+)\/([a-z0-9-]+)$/i);
  if (mTool) {
    const tool = TOOLS.find(x => x.id === mTool[2]);
    if (tool) {
      const meta = META.find(m => m.cats && m.cats.includes(tool.cat));
      state.activeMeta = meta ? meta.id : 'Tous';
      state.activeTab = 'Tous';
      navigateToTool(tool.id, false);
      return;
    }
  }
  // /tools/<cat-slug> → page catégorie
  const m = path.match(/^\/tools\/([a-z0-9-]+)$/i);
  const meta = m ? _metaForSlug(m[1]) : null;
  navigateToMeta(meta ? meta.id : 'Tous', false);
}
window.addEventListener('popstate', _routeFromLocation);
document.addEventListener('click', e => {
  const a = e.target.closest('[data-nav-home]');
  if (a) { e.preventDefault(); navigateToMeta('Tous', true); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const b = e.target.closest('[data-nav-meta]');
  if (b) { e.preventDefault(); navigateToMeta(b.getAttribute('data-nav-meta'), true); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});

let usageCount = 0;

function renderTabs() {
  const bar = document.getElementById('tabsBar');
  const subBar = document.getElementById('subTabsBar');
  if(!bar) return;
  bar.innerHTML = '';
  META.forEach(m => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (state.activeMeta === m.id ? ' active' : '');
    btn.textContent = t('meta.' + m.id) || m.id;
    btn.onclick = () => navigateToMeta(m.id, true);
    bar.appendChild(btn);
  });

  // ── Sous-onglets : uniquement si la méta-catégorie active a plus d'une cat. réelle ──
  if(!subBar) return;
  subBar.innerHTML = '';
  const meta = _metaOf(state.activeMeta);
  if(!meta.cats || meta.cats.length < 2) {
    subBar.classList.add('hidden');
    return;
  }
  subBar.classList.remove('hidden');
  const allBtn = document.createElement('button');
  allBtn.className = 'tab sub-tab' + (state.activeTab === 'Tous' ? ' active' : '');
  allBtn.textContent = t('cat.Tous') || 'Tous';
  allBtn.onclick = () => { state.activeTab = 'Tous'; renderTabs(); filterTools(); };
  subBar.appendChild(allBtn);
  meta.cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'tab sub-tab' + (state.activeTab === cat ? ' active' : '');
    btn.textContent = t('cat.' + cat) || cat;
    btn.onclick = () => { state.activeTab = cat; renderTabs(); filterTools(); };
    subBar.appendChild(btn);
  });
}
// ── Recherche : matche nom, description, catégorie ET méta-catégorie ──
// (avant : ne matchait que le nom/desc traduits, ce qui limitait la recherche
//  à l'onglet actif. Désormais la recherche est globale, cf. filterTools.)
function _matchesQuery(x, q) {
  if (window.TVHSearch) return TVHSearch.matches(x, q);
  if((t('t.'+x.id)||x.id).toLowerCase().includes(q)) return true;
  if((t('t.'+x.id+'.d')||'').toLowerCase().includes(q)) return true;
  if((t('cat.'+x.cat)||x.cat).toLowerCase().includes(q)) return true;
  const meta = META.find(m => m.cats && m.cats.includes(x.cat));
  if(meta && (t('meta.'+meta.id)||meta.id).toLowerCase().includes(q)) return true;
  return false;
}

// ── Batched render for 172+ tools (infinite scroll) ──
let _ftList=[], _ftPage=0;
const _ftBatch=24;
function filterTools() {
  const q=(document.getElementById('searchInput')?.value||'').trim();
  let list;
  if(q && window.TVHSearch) {
    // Recherche globale : ignore l'onglet/méta actif, cherche dans TOUS les
    // outils (y compris ceux "en développement", pour ne rien cacher à
    // l'utilisateur qui cherche précisément par nom). Résultats classés par pertinence.
    list = _searchResults(q);
  } else if(q) {
    list = TOOLS.filter(x => _matchesQuery(x, q.toLowerCase()));
  } else {
    _renderSearchFilters('', 0, null);
    list = TOOLS;
    const meta = _metaOf(state.activeMeta);
    if(meta.cats) {
      list = list.filter(x => meta.cats.includes(x.cat));
      if(state.activeTab !== 'Tous') list = list.filter(x => x.cat === state.activeTab);
    } else {
      list = list.filter(x => x.cat !== 'En développement');
    }
  }
  _ftList=list; _ftPage=0;
  const grid=document.getElementById('toolGrid');
  if(!grid) return;
  grid.innerHTML='';
  if(!list.length){grid.innerHTML = _noResultsHtml(q, 'tg-empty'); return;}

  // Affichage groupé par sous-catégorie : uniquement quand une seule
  // catégorie réelle est visible (onglet précis, ou méta à 1 seule cat.),
  // sans recherche en cours, et si une taxonomie SUBCATS existe pour elle.
  const meta = _metaOf(state.activeMeta);
  const singleCat = state.activeTab !== 'Tous' ? state.activeTab
                    : (meta.cats && meta.cats.length === 1 ? meta.cats[0] : null);
  if(!q && singleCat && typeof SUBCATS !== 'undefined' && SUBCATS[singleCat]) {
    _renderGrouped(grid, list, SUBCATS[singleCat]);
    window._tvh_showDev = (state.activeMeta==='Tous' && !q);
    return;
  }

  _renderBatch(grid);
  // La section En développement est rendue après tous les outils normaux
  // Elle est ajoutée par _renderDevSection() appelée depuis _renderBatch au dernier batch
  window._tvh_showDev = (state.activeMeta==='Tous' && !q);
}
function _cardEl(tool) {
  const wrap=document.createElement('div');
  wrap.className='tc-w';
  const card=document.createElement('a');
  card.className='tc';
  card.href=_toolHref(tool);
  card.style.animation='fadeUp .25s both';
  card.onclick=(e)=>{ e.preventDefault(); openTool(tool.id); };
  card.innerHTML='<span class="ti">'+_toolIcon(tool)+'</span>'
    +'<span class="tn">'+(t('t.'+tool.id)||tool.id)+'</span>'
    +'<span class="td">'+(t('t.'+tool.id+'.d')||'')+'</span>';
  wrap.appendChild(card);
  wrap.appendChild(_favBtn(tool.id));
  return wrap;
}
// ── Favoris : bouton cœur (cartes, page outil) ──
function _favBtn(id, cls) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'fav-btn' + (cls ? ' ' + cls : '');
  b.dataset.fav = id;
  b.innerHTML = '<svg aria-hidden="true" class="ic"><use href="#i-heart"/></svg>';
  b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(id); };
  _favSync(b);
  return b;
}
function _favSync(b) {
  const id = b.dataset.fav;
  if (!id) return;
  const on = !!(window.TVHPersonal && TVHPersonal.favorites.has(id));
  const fr = state.lang !== 'en', name = t('t.' + id) || id;
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.setAttribute('aria-label', (on ? (fr ? 'Retirer des favoris : ' : 'Remove from favorites: ') : (fr ? 'Ajouter aux favoris : ' : 'Add to favorites: ')) + name);
  b.title = on ? (fr ? 'Retirer des favoris' : 'Remove from favorites') : (fr ? 'Ajouter aux favoris' : 'Add to favorites');
}
function toggleFavorite(id) {
  if (!window.TVHPersonal) return;
  const r = TVHPersonal.favorites.toggle(id);
  if (r.full) {
    const fr = state.lang !== 'en';
    const msg = fr ? 'Limite de ' + TVHPersonal.LIMITS.favoritesMax + ' favoris atteinte : retirez-en un pour en ajouter.' : 'Limit of ' + TVHPersonal.LIMITS.favoritesMax + ' favorites reached: remove one to add another.';
    if (window.TVHA11y) TVHA11y.notice(msg); else alert(msg);
  }
}
// Durée de conservation lisible : 90 jours, 1 an, 2 ans
function _retentionLabel(days, fr) {
  if (days % 365 === 0) { const y = days / 365; return fr ? (y === 1 ? '1 an' : y + ' ans') : (y === 1 ? '1 year' : y + ' years'); }
  return fr ? days + ' jours' : days + ' days';
}
function _historyNote(fr) {
  const P = window.TVHPersonal, dl = _retentionLabel(P ? P.LIMITS.historyDays : 90, fr);
  return P && P.syncActive()
    ? (fr ? `Synchronisé avec votre compte (outil et date, jamais vos fichiers), conservé ${dl}.` : `Synced with your account (tool and date, never your files), kept ${dl}.`)
    : (fr ? `Enregistré sur cet appareil seulement (outil et date, jamais vos fichiers), conservé ${dl}.` : `Stored on this device only (tool and date, never your files), kept ${dl}.`);
}
// L'offre ou l'état de synchronisation change : textes et panneau profil à jour (le focus clavier est conservé)
let _lastSyncFlag = null;
function _refreshPlanViews() {
  const keep = document.activeElement && document.activeElement.id;
  const sb = document.getElementById('pSidebar');
  if (sb && sb.classList.contains('open')) { renderProfileSidebar(); const el = keep && document.getElementById(keep); if (el) el.focus(); }
  const fp = document.getElementById('favPage'); if (fp && !fp.hidden) renderFavorites();
  const hp = document.getElementById('histPage'); if (hp && !hp.hidden) renderHistoryPage();
}
document.addEventListener('tvh-sync', () => {
  const on = !!(window.TVHPersonal && TVHPersonal.syncActive());
  if (on === _lastSyncFlag) return;
  _lastSyncFlag = on; _refreshPlanViews();
});
document.addEventListener('tvh-entitlement', () => {
  const sb = document.getElementById('pSidebar');
  if (sb && sb.classList.contains('open')) { const keep = document.activeElement && document.activeElement.id; renderProfileSidebar(); const el = keep && document.getElementById(keep); if (el) el.focus(); }
});

// Tout ce qui dépend des données personnelles se met à jour quand elles changent
document.addEventListener('tvh-personal', e => {
  const k = e.detail && e.detail.kind;
  if (k === 'favorites') {
    document.querySelectorAll('[data-fav]').forEach(_favSync);
    const fp = document.getElementById('favPage');
    if (fp && !fp.hidden) renderFavorites();
  }
  if (k === 'history') {
    const hp = document.getElementById('histPage');
    if (hp && !hp.hidden) renderHistoryPage();
  }
  const sb = document.getElementById('pSidebar');
  if (sb && sb.classList.contains('open') && (k === 'history' || k === 'favorites')) renderProfileSidebar();
  if (k === 'searches' || k === 'history') {
    const hs = document.getElementById('heroSearch');
    if (hs && !hs.value.trim()) heroSearchHandler();
  }
});

// ── Page « Mes favoris » (/favoris) ──
function renderFavorites() {
  const fr = state.lang !== 'en';
  const P = window.TVHPersonal;
  const ids = P ? P.favorites.ids() : [];
  const tools = ids.map(id => TOOLS.find(x => x.id === id)).filter(Boolean);
  document.getElementById('favTitle').textContent = fr ? 'Mes favoris' : 'My favorites';
  const synced = !!(P && P.syncActive());
  document.getElementById('favSub').textContent = synced
    ? (fr ? 'Synchronisés avec votre compte : seuls l\'outil et la date sont envoyés, jamais vos fichiers.' : 'Synced with your account: only the tool and the date are sent, never your files.')
    : (fr
      ? 'Enregistrés sur cet appareil' + (state.user ? ', pour votre compte' : '') + '. Ils ne quittent pas votre navigateur.'
      : 'Saved on this device' + (state.user ? ', for your account' : '') + '. They never leave your browser.');
  const grid = document.getElementById('favGrid');
  grid.innerHTML = '';
  tools.forEach(tool => grid.appendChild(_cardEl(tool)));
  const empty = document.getElementById('favEmpty');
  empty.hidden = tools.length > 0;
  empty.innerHTML = fr
    ? 'Aucun favori pour l\'instant. Touchez le cœur d\'un outil pour le retrouver ici. <a href="/#tools" onclick="return goHomeSection(\'tools\')">Explorer les outils</a>'
    : 'No favorites yet. Tap the heart on a tool to find it here. <a href="/#tools" onclick="return goHomeSection(\'tools\')">Explore the tools</a>';
  const clr = document.getElementById('favClear');
  clr.hidden = !tools.length;
  clr.textContent = fr ? 'Tout retirer' : 'Remove all';
  // Favoris enregistrés hors connexion : import explicite (jamais automatique, l'appareil peut être partagé)
  const g = P ? P.favorites.guestCount() : 0, imp = document.getElementById('favImport');
  imp.hidden = !g;
  if (g) imp.innerHTML = '<span>' + (fr
    ? g + ' favori' + (g > 1 ? 's' : '') + ' enregistré' + (g > 1 ? 's' : '') + ' sur cet appareil hors connexion.'
    : g + ' favorite' + (g > 1 ? 's' : '') + ' saved on this device while signed out.')
    + '</span> <button type="button" class="ps-link" onclick="importGuestFavorites()">' + (fr ? 'Les importer dans mon compte' : 'Import them into my account') + '</button>';
}
function importGuestFavorites() { if (window.TVHPersonal) TVHPersonal.favorites.importGuest(); renderFavorites(); }
function clearFavorites() {
  const fr = state.lang !== 'en';
  if (!window.TVHPersonal) return;
  const q = fr ? 'Retirer tous vos favoris ?' : 'Remove all your favorites?';
  const go = window.TVHA11y ? TVHA11y.confirm(q, { ok: fr ? 'Tout retirer' : 'Remove all' }) : Promise.resolve(confirm(q));
  go.then(yes => { if (yes) { TVHPersonal.favorites.clear(); if (window.TVHA11y) TVHA11y.announce(fr ? 'Favoris retirés.' : 'Favorites removed.'); } });
}
function _setNoindex(on) {
  let m = document.querySelector('meta[name=robots][data-tvh]');
  if (on && !m) { m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; m.setAttribute('data-tvh', '1'); document.head.appendChild(m); }
  else if (!on && m) m.remove();
}
function showFavorites() {
  const fp = document.getElementById('favPage');
  if (!fp) return;
  state.activeMeta = 'Tous'; state.activeTab = 'Tous';
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('page', 'open');
  _showHomeSections(false);
  const ts = document.getElementById('tools'); if (ts) ts.style.display = 'none';
  fp.hidden = false;
  _setNoindex(true); // page personnelle : pas dans les moteurs de recherche
  renderFavorites();
  const fr = state.lang !== 'en';
  document.title = (fr ? 'Mes favoris' : 'My favorites') + ' — ToolsVerseHub';
  _setSeo(fr ? 'Vos outils favoris sur ToolsVerseHub.' : 'Your favorite tools on ToolsVerseHub.');
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function openFavorites() {
  if (typeof closeProfile === 'function') closeProfile();
  history.pushState({ fav: 1 }, '', '/favoris');
  showFavorites();
  return false;
}
// ── Page « Historique » (/historique) : l'historique local déjà tenu par js/personal.js ──
function _histDayLabel(ts, fr) {
  const day0 = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day0(new Date()) - day0(new Date(ts))) / 86400000);
  if (diff === 0) return fr ? "Aujourd'hui" : 'Today';
  if (diff === 1) return fr ? 'Hier' : 'Yesterday';
  return new Date(ts).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
function renderHistoryPage() {
  const fr = state.lang !== 'en';
  const P = window.TVHPersonal;
  const list = (P ? P.history.list() : []).filter(h => TOOLS.find(x => x.id === h.id));
  document.getElementById('histTitle').textContent = fr ? 'Historique' : 'History';
  const days = P ? P.LIMITS.historyDays : 90, dl = _retentionLabel(days, fr);
  document.getElementById('histSub').textContent = (P && P.syncActive())
    ? (fr ? 'Les outils ouverts, synchronisés avec votre compte. Seuls l\'outil et la date sont gardés, jamais vos fichiers ; conservation ' + dl + '.'
          : 'Tools you opened, synced with your account. Only the tool and the date are kept, never your files; kept ' + dl + '.')
    : (fr ? 'Les outils ouverts sur cet appareil' + (state.user ? ', pour votre compte' : '') + '. Seuls l\'outil et la date sont gardés, jamais vos fichiers ; conservation ' + dl + '.'
          : 'Tools opened on this device' + (state.user ? ', for your account' : '') + '. Only the tool and the date are kept, never your files; kept ' + dl + '.');
  const box = document.getElementById('histList');
  let html = '', last = '';
  list.forEach(h => {
    const tool = TOOLS.find(x => x.id === h.id);
    const name = t('t.' + tool.id) || tool.id;
    const day = _histDayLabel(h.ts, fr);
    if (day !== last) { if (last) html += '</ul>'; html += '<h2 class="hist-day">' + _esc(day) + '</h2><ul class="hist-list">'; last = day; }
    const time = new Date(h.ts).toLocaleTimeString(fr ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    html += '<li class="hist-row"><a class="hist-link" href="' + _toolHref(tool) + '" onclick="openTool(\'' + tool.id + '\');return false">'
      + '<span class="hist-ic">' + _toolIcon(tool) + '</span><span class="hist-name">' + _esc(name) + '</span><time class="hist-time" datetime="' + new Date(h.ts).toISOString() + '">' + time + '</time></a>'
      + '<button type="button" class="hist-x" data-hid="' + tool.id + '" data-hts="' + h.ts + '" aria-label="' + (fr ? 'Supprimer de l\'historique : ' : 'Remove from history: ') + _esc(name) + ' (' + _esc(day) + ', ' + time + ')" onclick="removeHistoryRow(this)">'
      + '<svg aria-hidden="true" class="ic"><use href="#i-close"/></svg></button></li>';
  });
  if (last) html += '</ul>';
  box.innerHTML = html;
  const empty = document.getElementById('histEmpty');
  empty.hidden = list.length > 0;
  empty.innerHTML = fr
    ? 'Aucun outil ouvert pour l\'instant. <a href="/#tools" onclick="return goHomeSection(\'tools\')">Explorer les outils</a>'
    : 'No tool opened yet. <a href="/#tools" onclick="return goHomeSection(\'tools\')">Explore the tools</a>';
  const clr = document.getElementById('histClear');
  clr.hidden = !list.length;
  clr.textContent = fr ? 'Tout effacer' : 'Clear all';
}
function removeHistoryRow(btn) {
  const fr = state.lang !== 'en';
  const all = Array.from(document.querySelectorAll('#histList .hist-x'));
  const i = all.indexOf(btn);
  removeHistoryEntry(btn);   // la page se redessine via l'événement « tvh-personal »
  const now = document.querySelectorAll('#histList .hist-x');
  const f = now[Math.min(i, now.length - 1)] || document.getElementById('histTitle');
  if (f) { if (f.id === 'histTitle') f.setAttribute('tabindex', '-1'); f.focus(); }
  if (window.TVHA11y) TVHA11y.announce(fr ? 'Entrée supprimée de l\'historique.' : 'Entry removed from history.');
}
function clearHistoryPage() {
  const fr = state.lang !== 'en';
  if (!window.TVHPersonal) return;
  const q = fr ? 'Effacer tout votre historique ?' : 'Clear all of your history?';
  const go = window.TVHA11y ? TVHA11y.confirm(q, { ok: fr ? 'Tout effacer' : 'Clear all' }) : Promise.resolve(confirm(q));
  go.then(yes => {
    if (!yes) return;
    TVHPersonal.history.clear();
    const h = document.getElementById('histTitle'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    if (window.TVHA11y) TVHA11y.announce(fr ? 'Historique effacé.' : 'History cleared.');
  });
}
function showHistory() {
  const hp = document.getElementById('histPage');
  if (!hp) return;
  state.activeMeta = 'Tous'; state.activeTab = 'Tous';
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('page', 'open');
  _showHomeSections(false);
  const ts = document.getElementById('tools'); if (ts) ts.style.display = 'none';
  hp.hidden = false;
  _setNoindex(true); // page personnelle : pas dans les moteurs de recherche
  renderHistoryPage();
  const fr = state.lang !== 'en';
  document.title = (fr ? 'Historique' : 'History') + ' — ToolsVerseHub';
  _setSeo(fr ? 'Votre historique d\'outils sur ToolsVerseHub.' : 'Your tool history on ToolsVerseHub.');
  window.scrollTo({ top: 0, behavior: 'auto' });
}
function openHistory() {
  if (typeof closeProfile === 'function') closeProfile();
  history.pushState({ hist: 1 }, '', '/historique');
  showHistory();
  return false;
}
// ── Rendu groupé par sous-catégorie (catégorie unique, liste courte : pas d'infinite scroll nécessaire) ──
function _renderGrouped(grid, list, groups) {
  const byId = {}; list.forEach(x => byId[x.id] = x);
  const frag = document.createDocumentFragment();
  const fr = state.lang !== 'en';
  groups.forEach(g => {
    const items = g.ids.map(id => byId[id]).filter(Boolean);
    if(!items.length) return;
    const header = document.createElement('div');
    header.className = 'tg-group';
    header.textContent = (fr ? g.fr : g.en) + ' ';
    const cnt = document.createElement('span'); cnt.textContent = '(' + items.length + ')';
    header.appendChild(cnt);
    frag.appendChild(header);
    items.forEach(tool => frag.appendChild(_cardEl(tool)));
  });
  grid.appendChild(frag);
}
function _renderBatch(grid) {
  if(!grid) grid=document.getElementById('toolGrid');
  if(!grid) return;
  const start=_ftPage*_ftBatch, end=Math.min(start+_ftBatch,_ftList.length);
  const frag=document.createDocumentFragment();
  for(let i=start;i<end;i++){
    frag.appendChild(_cardEl(_ftList[i]));
  }
  grid.appendChild(frag);
  _ftPage++;
  const old=document.getElementById('_fts');
  if(old) old.remove();
  if(end<_ftList.length){
    const s=document.createElement('div');
    s.id='_fts';s.style.cssText='height:1px;grid-column:1/-1';
    grid.appendChild(s);
    const io=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){io.disconnect();_renderBatch();}
    },{rootMargin:'300px'});
    io.observe(s);
  } else {
    // Dernier batch : ajouter la section En développement tout en bas
    if(window._tvh_showDev) {
      _renderDevSection(grid);
      window._tvh_showDev = false;
    }
  }
}
// ── Sous-section "En développement" dans la vue Tous ──
function _renderDevSection(grid) {
  const devTools = TOOLS.filter(x => x.cat === 'En développement');
  if (!devTools.length) return;
  const fr = state.lang === 'fr';
  const divider = document.createElement('div');
  divider.className = 'tg-dev';
  divider.innerHTML = '<b>' + (fr ? 'En développement' : 'In Development') + '</b> '
    + '<span class="ss">(' + devTools.length + ' ' + (fr ? 'outils à venir' : 'tools coming soon') + ')</span>'
    + '<p>' + (fr ? 'Ces outils sont en cours de développement. Revenez bientôt !' : 'These tools are under development. Check back soon!') + '</p>';
  grid.appendChild(divider);
  const frag = document.createDocumentFragment();
  devTools.forEach(tool => {
    const card = document.createElement('div');
    card.className = 'tc soon';
    card.title = fr ? 'En développement…' : 'Coming soon…';
    card.innerHTML = '<span class="ti">' + _toolIcon(tool) + '</span>'
      + '<span class="tn">' + (t('t.'+tool.id)||tool.id) + '</span>'
      + '<span class="td">' + (t('t.'+tool.id+'.d')||'') + '</span>'
      + '<span class="tag">' + (fr ? 'Bientôt' : 'Soon') + '</span>';
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

// L'affichage initial est désormais géré par _routeFromLocation()
// (appelé au DOMContentLoaded, cf. index.html) selon l'URL courante.

// ══════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════
// ══════════════════════════════════════════════
// PAGE OUTIL — chaque outil a sa propre page /tools/<cat-slug>/<tool-id>
// (remplace l'ancien modal centré : même contenu (TH[id].html()/init(),
//  inchangé — donc les outils continuent de fonctionner à l'identique),
//  affiché en pleine page avec fil d'Ariane + sidebar au lieu d'une popup.)
// ══════════════════════════════════════════════
function _relatedTools(tool, limit) {
  return TOOLS.filter(x => x.id !== tool.id && x.cat === tool.cat).slice(0, limit || 6);
}
function _renderToolSidebar(tool) {
  const sb = document.getElementById('toolSidebar');
  if (!sb) return;
  const fr = state.lang !== 'en';
  // Suggestions par règles (js/compare.js) ; sans ce module, l'ancienne liste « même catégorie » reste en secours
  const rules = window.TVHReco && TVHReco.sidebarHtml(tool);
  const rel = rules ? [] : _relatedTools(tool, 6);
  let html = rules || '';
  if (rel.length) {
    html += '<div class="sb-block"><h4>' + (fr ? 'Outils similaires' : 'Related tools') + '</h4><div class="sb-list">';
    rel.forEach(r => {
      html += '<a class="sb-item" href="' + _toolHref(r) + '" onclick="openTool(\'' + r.id + '\');return false">'
        + '<span class="sb-ic">' + _toolIcon(r) + '</span>'
        + '<span>' + (t('t.' + r.id) || r.id) + '</span></a>';
    });
    html += '</div></div>';
  }
  html += '<div class="sb-block sb-trust"><h4>' + (fr ? 'Confidentialité' : 'Privacy') + '</h4>'
    + '<p>' + (fr
      ? "La majorité de nos outils traitent vos fichiers directement dans votre navigateur : rien n'est envoyé sur un serveur."
      : 'Most of our tools process your files directly in your browser: nothing is sent to a server.')
    + '</p></div>';
  sb.innerHTML = html;
}
function navigateToTool(id, push) {
  const tool = TOOLS.find(x => x.id === id); if (!tool) return;
  usageCount++;
  trackToolUsage(tool);
  const elc = document.getElementById('ps-usage-count');
  if (elc) elc.textContent = state.user && window.TVHPersonal ? TVHPersonal.history.list().length : usageCount;

  const meta = META.find(m => m.cats && m.cats.includes(tool.cat));
  if (push !== false) {
    const slug = meta ? meta.slug : 'tools';
    history.pushState({ tool: id }, '', '/tools/' + slug + '/' + tool.id);
  }
  // Masquer accueil + grille catégorie : c'est une page dédiée à cet outil
  _showHomeSections(false);
  const toolsSection = document.getElementById('tools');
  if (toolsSection) toolsSection.style.display = 'none';

  document.getElementById('mIcon').innerHTML = _toolIcon(tool, 24);
  document.getElementById('mTitle').textContent = t('t.' + tool.id) || tool.id;
  document.getElementById('mSub').textContent = t('t.' + tool.id + '.d') || '';
  const fh = document.getElementById('toolFav');
  if (fh) { fh.dataset.fav = tool.id; fh.onclick = () => toggleFavorite(tool.id); _favSync(fh); }

  const bc = document.getElementById('toolBreadcrumb');
  if (bc) {
    const fr = state.lang !== 'en';
    bc.style.display = 'block';
    bc.innerHTML = '<a href="/" data-nav-home>' + (fr ? 'Accueil' : 'Home') + '</a> <span style="opacity:.5">/</span> '
      + (meta ? '<a href="#" data-nav-meta="' + meta.id + '">' + (t('meta.' + meta.id) || meta.id) + '</a> <span style="opacity:.5">/</span> ' : '')
      + (t('t.' + tool.id) || tool.id);
  }
  document.title = (t('t.' + tool.id) || tool.id) + ' — ToolsVerseHub';
  _setSeo((t('t.' + tool.id) || tool.id) + ' gratuit en ligne : ' + (t('t.' + tool.id + '.d') || '') + ' Traitement local dans votre navigateur.');

  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('open');
  overlay.classList.add('page');
  document.body.style.overflow = '';

  const body = document.getElementById('mBody');
  body.innerHTML = '';
  const h = TH[id];
  if (h) { body.innerHTML = h.html(); if (h.init) setTimeout(h.init, 60); }
  else body.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted)">'+(state.lang==='fr'?'En développement…':'Coming soon…')+'</div>';

  _renderToolSidebar(tool);
  window.scrollTo({ top: 0, behavior: 'auto' });
}
// openTool() reste le point d'entrée utilisé par toutes les cartes existantes
// (onclick="openTool('...')") — il navigue maintenant vers une page dédiée.
function openTool(id) { navigateToTool(id, true); }

// ── Historique des outils utilisés : stocké par js/personal.js (appareil + compte) ──
function trackToolUsage(tool) {
  if (window.TVHPersonal) TVHPersonal.history.add(tool.id);
}
function clearToolHistory() {
  if (window.TVHPersonal) TVHPersonal.history.clear();
}
function removeHistoryEntry(btn) {
  if (window.TVHPersonal) TVHPersonal.history.remove(btn.dataset.hid, Number(btn.dataset.hts));
}
function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('open');
  // En mode page-outil, "fermer" = revenir à la catégorie d'origine (ou l'accueil)
  if (overlay.classList.contains('page')) { navigateToMeta(state.activeMeta, true); return; }
  document.body.style.overflow = '';
}
function moClick(e) {
  const overlay = document.getElementById('modalOverlay');
  if (overlay.classList.contains('page')) return; // pas de "clic dehors pour fermer" en mode page
  if (e.target === overlay) closeModal();
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  // Échap ferme la couche du dessus — sans jamais quitter une page-outil (on perdait sa saisie)
  const am = document.getElementById('authModal');
  if (am && am.classList.contains('open')) { closeAuthModal(); return; }
  if (document.getElementById('pSidebar').classList.contains('open')) { closeProfile(); return; }
  const overlay = document.getElementById('modalOverlay');
  if (overlay.classList.contains('open') && !overlay.classList.contains('page')) closeModal();
});

// ══════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════
function fmtSz(b) { if(b<1024)return b+' B'; if(b<1048576)return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(2)+' MB'; }
function dlBlob(blob, name) { const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000); }
function dlUrl(url, name) { const a=document.createElement('a');a.href=url;a.download=name;a.click(); }
function setupDrop(zid, fid, accept, cb) {
  const z=document.getElementById(zid), f=document.getElementById(fid); if(!z||!f)return;
  z.dataset.accept=accept||'';   // lu par tool-ux.js (validation du type, limites, messages)
  z.onclick=()=>f.click();
  f.onchange=e=>{if(e.target.files[0])cb(e.target.files[0]);};
  z.ondragover=e=>{e.preventDefault();z.classList.add('over');};
  z.ondragleave=()=>z.classList.remove('over');
  z.ondrop=e=>{e.preventDefault();z.classList.remove('over');if(e.dataTransfer.files[0])cb(e.dataTransfer.files[0]);};
}
function imgFromFile(file, cb) {
  const r=new FileReader();
  r.onload=e=>{const i=new Image();i.onload=()=>cb(i,e.target.result);i.src=e.target.result;};
  r.readAsDataURL(file);
}
function showAl(id, msg, type) {
  const p=document.getElementById(id); if(!p)return;
  p.innerHTML=`<div class="al al-${type}">${msg}</div>`;
}

// ══════════════════════════════════════════════
// TOOL HANDLERS
// ══════════════════════════════════════════════
/* COMPRESS IMAGE */