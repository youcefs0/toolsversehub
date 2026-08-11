/* ToolsVerseHub — App core functions */

// State (depends on tools-data.js being loaded first)

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
const state = {
  theme: localStorage.getItem('tc_theme') || 'light',
  lang: localStorage.getItem('tc_lang') || 'fr',
  user: JSON.parse(localStorage.getItem('tc_user') || 'null'),
  activeTab: 'Tous'
};

// ══════════════════════════════════════════════
// TRANSLATIONS
// ══════════════════════════════════════════════


// App functions
function t(key){ return T[state.lang][key] || T['fr'][key] || key; }
function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (T[state.lang][k]) el.textContent = T[state.lang][k];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (T[state.lang][k]) el.placeholder = T[state.lang][k];
  });
  document.getElementById('lang-btn').textContent = state.lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN';
  renderTabs();
  filterTools();
}
function toggleLang() {
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  localStorage.setItem('tc_lang', state.lang);
  // Mettre à jour le bouton langue
  const lb = document.getElementById('lang-btn');
  if (lb) lb.textContent = state.lang === 'fr' ? '\uD83C\uDDEB\uD83C\uDDF7 FR' : '\uD83C\uDDEC\uD83C\uDDE7 EN';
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
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.getElementById('theme-btn').textContent = state.theme === 'light' ? '🌙' : '☀️';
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
function getUsers() { return JSON.parse(localStorage.getItem('tc_users') || '[]'); }
function saveUsers(u) { localStorage.setItem('tc_users', JSON.stringify(u)); }
function register(name, email, pwd) {
  const users = getUsers();
  if (users.find(u => u.email === email)) return { ok: false, msg: t('auth.email.taken') || 'Email déjà utilisé.' };
  const user = { id: Date.now(), name, email, pwd, plan: 'free', created: new Date().toISOString() };
  users.push(user);
  saveUsers(users);
  state.user = user;
  localStorage.setItem('tc_user', JSON.stringify(user));
  updateAvatar();
  return { ok: true };
}
function login(email, pwd) {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.pwd === pwd);
  if (!user) return { ok: false, msg: state.lang === 'fr' ? 'Email ou mot de passe incorrect.' : 'Wrong email or password.' };
  state.user = user;
  localStorage.setItem('tc_user', JSON.stringify(user));
  updateAvatar();
  return { ok: true };
}
function logout() {
  state.user = null;
  localStorage.removeItem('tc_user');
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
    btn.textContent = '👤';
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
  body.innerHTML = '';

  // Settings section
  const settingsSection = document.createElement('div');
  settingsSection.className = 'ps-section';
  settingsSection.innerHTML = `
    <div class="ps-section-title">${L==='fr'?'Paramètres':'Settings'}</div>
    <div class="ps-toggle-row" style="margin-bottom:14px">
      <span>${L==='fr'?'Mode sombre':'Dark mode'}</span>
      <label class="toggle">
        <input type="checkbox" id="ps-dark-toggle" ${state.theme==='dark'?'checked':''} onchange="toggleTheme()">
        <div class="toggle-track"></div>
        <div class="toggle-thumb"></div>
      </label>
    </div>
    <div>
      <div style="font-size:.82rem;margin-bottom:8px">${L==='fr'?'Langue':'Language'}</div>
      <div class="lang-btns">
        <button class="lang-btn ${L==='fr'?'active':''}" onclick="setLang('fr')">🇫🇷 Français</button>
        <button class="lang-btn ${L==='en'?'active':''}" onclick="setLang('en')">🇬🇧 English</button>
      </div>
    </div>`;
  body.appendChild(settingsSection);

  // Auth section
  const authSection = document.createElement('div');
  authSection.className = 'ps-section';
  if (state.user) {
    authSection.innerHTML = `
      <div class="ps-section-title">${L==='fr'?'Mon compte':'My account'}</div>
      <div class="ps-user-card">
        <div class="ps-avatar">${state.user.name.charAt(0).toUpperCase()}</div>
        <div>
          <div class="ps-user-name">${state.user.name}</div>
          <div class="ps-user-email">${state.user.email}</div>
          <div style="margin-top:4px"><span style="background:rgba(14,165,233,.1);color:var(--a);font-size:.68rem;font-weight:600;padding:2px 8px;border-radius:100px">${state.user.plan === 'pro' ? 'Pro ⚡' : 'Free'}</span></div>
        </div>
      </div>
      ${state.user.plan === 'free' ? `
      <button class="bp pp2" style="margin-top:12px;width:100%;padding:10px;border-radius:8px" onclick="closeProfile();openAuthModal('auth')">⚡ ${L==='fr'?'Passer à Pro – 5€/mois':'Upgrade to Pro – €5/mo'}</button>
      ` : '<div class="al al-ok" style="margin-top:12px;font-size:.8rem">⚡ Pro actif — accès illimité</div>'}
      <button class="bp" style="margin-top:8px;font-size:.8rem;opacity:.7" onclick="logout()">${L==='fr'?'Se déconnecter':'Logout'}</button>`;
  } else {
    authSection.innerHTML = `
      <div class="ps-section-title">${L==='fr'?'Compte':'Account'}</div>
      <p style="font-size:.82rem;color:var(--muted);margin-bottom:14px">${L==='fr'?'Connectez-vous pour accéder à toutes les fonctionnalités.':'Sign in to access all features.'}</p>
      <button class="bp pp2" style="width:100%;padding:11px;border-radius:9px" onclick="closeProfile();openAuthModal('auth')">
        ${L==='fr'?'🔐 Se connecter / Créer un compte':'🔐 Sign in / Create account'}
      </button>
      <div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:7px">
        <button class="bp" style="padding:9px;border-radius:8px;font-size:.78rem" onclick="closeProfile();amSocialDirect('Google')">
          <svg width="14" height="14" viewBox="0 0 24 24" style="vertical-align:middle;margin-right:3px"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>Google
        </button>
        <button class="bp" style="padding:9px;border-radius:8px;font-size:.78rem" onclick="closeProfile();amSocialDirect('Facebook')">
          <svg width="13" height="13" viewBox="0 0 24 24" style="vertical-align:middle;margin-right:3px"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>Facebook
        </button>
      </div>`;
  }
  body.appendChild(authSection);

  // History section (only if logged in and has usage)
  if (state.user) {
    const history = Array.isArray(state.user.history) ? state.user.history : [];
    const histSection = document.createElement('div');
    histSection.className = 'ps-section';
    if (history.length) {
      const items = history.slice(0, 12).map(h => {
        const tool = TOOLS.find(x => x.id === h.id);
        if (!tool) return '';
        const name = t('t.'+tool.id) || tool.id;
        const when = _psRelTime(h.ts, L);
        return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer" onclick="closeProfile();openTool('${tool.id}')">
          <div style="width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:1rem;background:${tool.bg};flex-shrink:0">${tool.icon}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:.82rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</div>
            <div style="font-size:.7rem;color:var(--muted)">${when}</div>
          </div>
        </div>`;
      }).join('');
      histSection.innerHTML = `
        <div class="ps-section-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>${L==='fr'?'Historique récent':'Recent history'}</span>
          <button onclick="clearToolHistory()" style="background:none;border:none;color:var(--muted);font-size:.72rem;cursor:pointer;text-decoration:underline">${L==='fr'?'Effacer':'Clear'}</button>
        </div>
        <div style="max-height:260px;overflow-y:auto">${items}</div>`;
    } else {
      histSection.innerHTML = `
        <div class="ps-section-title">${L==='fr'?'Historique récent':'Recent history'}</div>
        <p style="font-size:.8rem;color:var(--muted)">${L==="fr"?"Aucun outil utilisé pour l'instant.":"No tools used yet."}</p>`;
    }
    body.appendChild(histSection);
  }

  // Stats section
  const statsSection = document.createElement('div');
  statsSection.className = 'ps-section';
  const realUsageCount = state.user ? (state.user.history || []).length : usageCount;
  statsSection.innerHTML = `
    <div class="ps-section-title">${L==='fr'?'Statistiques session':'Session stats'}</div>
    <div style="display:flex;justify-content:space-between;font-size:.83rem">
      <div style="text-align:center"><div style="font-family:'Syne',sans-serif;font-weight:800;font-size:1.4rem;background:var(--grad);-webkit-background-clip:text;-webkit-text-fill-color:transparent" id="ps-usage-count">${realUsageCount}</div><div style="color:var(--muted);font-size:.72rem">${L==='fr'?'Outils utilisés':'Tools used'}</div></div>
      <div style="text-align:center"><div style="font-family:'Syne',sans-serif;font-weight:800;font-size:1.4rem;background:var(--grad);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${TOOLS.length}</div><div style="color:var(--muted);font-size:.72rem">${L==='fr'?'Outils dispo.':'Available'}</div></div>
      <div style="text-align:center"><div style="font-family:'Syne',sans-serif;font-weight:800;font-size:1.4rem;background:var(--grad);-webkit-background-clip:text;-webkit-text-fill-color:transparent">0€</div><div style="color:var(--muted);font-size:.72rem">${L==='fr'?'Coût total':'Total cost'}</div></div>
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
function psTab(tab) {
  document.getElementById('ps-login-form').style.display = tab==='login'?'block':'none';
  document.getElementById('ps-reg-form').style.display = tab==='register'?'block':'none';
  document.getElementById('at-login').className = 'auth-tab'+(tab==='login'?' active':'');
  document.getElementById('at-reg').className = 'auth-tab'+(tab==='register'?' active':'');
}
function psLogin() {
  const email = document.getElementById('ps-email').value.trim();
  const pwd = document.getElementById('ps-pwd').value;
  const res = login(email, pwd);
  if (res.ok) { renderProfileSidebar(); }
  else { document.getElementById('ps-login-err').textContent = res.msg; }
}
function psRegister() {
  const name = document.getElementById('ps-rname').value.trim();
  const email = document.getElementById('ps-remail').value.trim();
  const pwd = document.getElementById('ps-rpwd').value;
  if (!name || !email || !pwd) { document.getElementById('ps-reg-err').textContent = state.lang==='fr'?'Tous les champs sont requis.':'All fields are required.'; return; }
  const res = register(name, email, pwd);
  if (res.ok) { renderProfileSidebar(); }
  else { document.getElementById('ps-reg-err').textContent = res.msg; }
}
function setLang(l) {
  state.lang = l;
  localStorage.setItem('tc_lang', l);
  applyLang();
  renderProfileSidebar();
}
function upgradePro() {
  alert(state.lang==='fr'?'Fonctionnalité de paiement bientôt disponible !':'Payment feature coming soon!');
}

// ══════════════════════════════════════════════
// AUTH MODAL SYSTEM
// ══════════════════════════════════════════════
function openAuthModal(screen) {
  document.getElementById('authModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  amShowScreen(screen || 'auth');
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
    ? (fr ? 'Bienvenue sur ToolCraft' : 'Welcome to ToolCraft')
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
  el.classList.remove('hidden');
}
function amShowRegErr(msg) {
  const el = document.getElementById('am-rerr');
  document.getElementById('am-rerr-txt').textContent = msg;
  el.classList.remove('hidden');
}

// ── Social login ──
async function amSocial(provider) {
  const btn = event.target.closest('.soc-btn');
  const orig = btn.innerHTML;
  btn.style.opacity = '.5'; btn.style.pointerEvents = 'none';
  btn.innerHTML = '<div class="aspin"></div>';
  if (provider === 'Google') {
    const res = await signInWithGoogleReal();
    btn.innerHTML = orig; btn.style.opacity = ''; btn.style.pointerEvents = '';
    if (res.ok) { closeAuthModal(); }
    else if (res.msg) { amShowErr(res.msg); }
    return;
  }
  // Apple / Facebook — simulation (nécessite compte développeur payant pour être réel)
  setTimeout(() => {
    state.user = { id: Date.now(), name: provider+' User', email: 'user@'+provider.toLowerCase()+'.com', plan: 'free', history: [], created: new Date().toISOString() };
    localStorage.setItem('tc_user', JSON.stringify(state.user));
    updateAvatar();
    btn.innerHTML = orig; btn.style.opacity = ''; btn.style.pointerEvents = '';
    closeAuthModal();
  }, 1200);
}
async function amSocialDirect(provider) {
  if (provider === 'Google') {
    const res = await signInWithGoogleReal();
    if (res.ok) { closeAuthModal(); updateAvatar(); renderProfileSidebar(); }
    return;
  }
  openAuthModal('auth');
  setTimeout(() => amSocial_direct(provider), 200);
}
function amSocial_direct(provider) {
  // Apple / Facebook — simulation (nécessite compte développeur payant pour être réel)
  state.user = { id: Date.now(), name: provider+' User', email: 'user@'+provider.toLowerCase()+'.com', plan: 'free', history: [], created: new Date().toISOString() };
  localStorage.setItem('tc_user', JSON.stringify(state.user));
  updateAvatar();
  closeAuthModal();
}

// ── Login ──
function amLogin() {
  const email = document.getElementById('am-email').value.trim();
  const pwd   = document.getElementById('am-pwd').value;
  const fr = state.lang === 'fr';
  if (!email || !email.includes('@')) { amShowErr(fr ? 'Email invalide' : 'Invalid email'); return; }
  if (!pwd || pwd.length < 6) { amShowErr(fr ? 'Mot de passe invalide (6 car. min)' : 'Invalid password (6 chars min)'); return; }
  const btn = document.getElementById('am-btn-login');
  btn.disabled = true; btn.innerHTML = '<div class="aspin"></div> '+(fr?'Connexion…':'Signing in…');
  // Try existing account first, else create
  let res = login(email, pwd);
  setTimeout(() => {
    if (!res.ok) {
      // Create account on the fly for demo
      res = register(email.split('@')[0], email, pwd);
    }
    btn.disabled = false; btn.innerHTML = 'Continuer →';
    if (res.ok) { closeAuthModal(); }
    else { amShowErr(res.msg); }
  }, 1300);
}

// ── Register ──
function amRegister() {
  const name  = document.getElementById('am-rname').value.trim();
  const email = document.getElementById('am-remail').value.trim();
  const pwd   = document.getElementById('am-rpwd').value;
  const fr = state.lang === 'fr';
  if (!name)  { amShowRegErr(fr ? 'Nom requis' : 'Name required'); return; }
  if (!email || !email.includes('@')) { amShowRegErr(fr ? 'Email invalide' : 'Invalid email'); return; }
  if (!pwd || pwd.length < 8) { amShowRegErr(fr ? '8 caractères minimum' : 'Min 8 characters'); return; }
  const btn = document.getElementById('am-btn-reg');
  btn.disabled = true; btn.innerHTML = '<div class="aspin"></div> '+(fr?'Création…':'Creating…');
  setTimeout(() => {
    const res = register(name, email, pwd);
    btn.disabled = false; btn.innerHTML = fr?'Créer mon compte →':'Create account →';
    if (res.ok) { closeAuthModal(); }
    else { amShowRegErr(res.msg); }
  }, 1300);
}

// ── Forgot ──
function amForgot() {
  const email = document.getElementById('am-email').value.trim();
  const fr = state.lang === 'fr';
  const err = document.getElementById('am-err');
  if (!email || !email.includes('@')) { amShowErr(fr ? 'Entrez votre email d\'abord' : 'Enter your email first'); return; }
  err.className = 'auth-ok-msg';
  err.innerHTML = '✓ '+(fr?'Email de réinitialisation envoyé à ':'Reset email sent to ')+email;
  setTimeout(() => { err.className = 'auth-err-msg hidden'; }, 4000);
}






// ══════════════════════════════════════════════
// TOOL DEFINITIONS
// ══════════════════════════════════════════════
const CATS = ['Tous','Image','GIF','Vidéo','Audio','PDF','Conversion','Document','eBook','Dev','SEO','Sécurité','Texte','Utilitaires','Calculateur','QR'];

let usageCount = 0;

function renderTabs() {
  const bar = document.getElementById('tabsBar');
  if(!bar) return;
  bar.innerHTML = '';
  CATS.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'tab' + (state.activeTab === cat ? ' active' : '');
    btn.textContent = t('cat.' + cat) || cat;
    btn.onclick = () => { state.activeTab = cat; renderTabs(); filterTools(); };
    bar.appendChild(btn);
  });
}
// ── Batched render for 172+ tools (infinite scroll) ──
let _ftList=[], _ftPage=0;
const _ftBatch=24;
function filterTools() {
  const q=(document.getElementById('searchInput')?.value||'').toLowerCase();
  let list=TOOLS;
  // Dans la vue "Tous" : inclure tout SAUF 'En développement' dans la liste principale
  // Les outils 'En développement' seront affichés séparément en bas
  if(state.activeTab!=='Tous') {
    list=list.filter(x=>x.cat===state.activeTab);
  } else {
    list=list.filter(x=>x.cat!=='En développement');
  }
  if(q) list=list.filter(x=>(t('t.'+x.id)||x.id).toLowerCase().includes(q)||(t('t.'+x.id+'.d')||'').toLowerCase().includes(q));
  _ftList=list; _ftPage=0;
  const grid=document.getElementById('toolGrid');
  if(!grid) return;
  grid.innerHTML='';
  if(!list.length){grid.innerHTML='<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:32px">'+(state.lang==='fr'?'Aucun outil trouvé.':'No tool found.')+'</p>';return;}
  _renderBatch(grid);
  // La section En développement est rendue après tous les outils normaux
  // Elle est ajoutée par _renderDevSection() appelée depuis _renderBatch au dernier batch
  window._tvh_showDev = (state.activeTab==='Tous' && !q);
}
function _renderBatch(grid) {
  if(!grid) grid=document.getElementById('toolGrid');
  if(!grid) return;
  const start=_ftPage*_ftBatch, end=Math.min(start+_ftBatch,_ftList.length);
  const frag=document.createDocumentFragment();
  for(let i=start;i<end;i++){
    const tool=_ftList[i];
    const card=document.createElement('div');
    card.className='tc';
    card.style.animation='fadeUp .25s both';
    card.onclick=()=>openTool(tool.id);
    card.innerHTML='<div class="ti" style="background:'+tool.bg+'">'+tool.icon+'</div>'
      +'<div class="tn">'+(t('t.'+tool.id)||tool.id)+'</div>'
      +'<div class="td">'+(t('t.'+tool.id+'.d')||'')+'</div>'
      +'<span class="tt" style="background:'+tool.bg+';color:'+tool.color+'">'+tool.tag+'</span>';
    frag.appendChild(card);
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

  // Divider
  const divider = document.createElement('div');
  divider.style.cssText = 'grid-column:1/-1;margin-top:36px;margin-bottom:8px;padding-top:28px;border-top:2px dashed var(--border)';
  divider.innerHTML = '<div style="display:flex;align-items:center;gap:10px">'
    + '<span style="font-size:1.1rem">🚧</span>'
    + '<span style="font-family:Syne,sans-serif;font-weight:800;font-size:1.1rem;color:var(--text)">'
    + (state.lang==='fr' ? 'En développement' : 'In Development')
    + '</span>'
    + '<span style="font-size:.78rem;color:var(--muted);margin-left:4px">'
    + '(' + devTools.length + ' ' + (state.lang==='fr' ? 'outils à venir' : 'tools coming soon') + ')'
    + '</span>'
    + '</div>'
    + '<p style="color:var(--muted);font-size:.8rem;margin-top:4px">'
    + (state.lang==='fr' 
        ? 'Ces outils sont en cours de développement. Revenez bientôt !'
        : 'These tools are under development. Check back soon!')
    + '</p>';
  grid.appendChild(divider);

  // Render dev tools (all at once, greyed out style)
  const frag = document.createDocumentFragment();
  devTools.forEach(tool => {
    const card = document.createElement('div');
    card.className = 'tc';
    card.style.cssText = 'opacity:.5;filter:grayscale(.7);cursor:not-allowed';
    card.title = state.lang==='fr' ? 'En développement…' : 'Coming soon…';
    card.innerHTML = '<div class="ti" style="background:' + tool.bg + '">' + tool.icon + '</div>'
      + '<div class="tn">' + (t('t.'+tool.id)||tool.id) + '</div>'
      + '<div class="td">' + (t('t.'+tool.id+'.d')||'') + '</div>'
      + '<span class="tt" style="background:rgba(100,116,139,.1);color:var(--muted)">🚧 ' 
      + (state.lang==='fr' ? 'Bientôt' : 'Soon') + '</span>';
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

renderTabs(); filterTools();

// ══════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════
function openTool(id) {
  const tool = TOOLS.find(x => x.id === id); if (!tool) return;
  usageCount++;
  trackToolUsage(tool);
  const el = document.getElementById('ps-usage-count');
  if (el) el.textContent = state.user ? (state.user.history || []).length : usageCount;
  document.getElementById('mIcon').style.cssText = `background:${tool.bg}`;
  document.getElementById('mIcon').textContent = tool.icon;
  document.getElementById('mTitle').textContent = t('t.'+tool.id) || tool.id;
  document.getElementById('mSub').textContent = t('t.'+tool.id+'.d') || '';
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  const body = document.getElementById('mBody');
  body.innerHTML = '';
  const h = TH[id];
  if (h) { body.innerHTML = h.html(); if (h.init) setTimeout(h.init, 60); }
  else body.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted)">🚧 '+(state.lang==='fr'?'En développement…':'Coming soon…')+'</div>';
}

// ── Historique des outils utilisés (par compte) ──
const HISTORY_MAX = 200;
function trackToolUsage(tool) {
  if (!state.user) return; // historique disponible seulement si connecté
  if (!Array.isArray(state.user.history)) state.user.history = [];
  state.user.history.unshift({ id: tool.id, ts: Date.now() });
  if (state.user.history.length > HISTORY_MAX) state.user.history.length = HISTORY_MAX;
  // Persister sur l'utilisateur courant
  localStorage.setItem('tc_user', JSON.stringify(state.user));
  // Persister aussi dans la liste globale des comptes
  const users = getUsers();
  const idx = users.findIndex(u => u.id === state.user.id);
  if (idx !== -1) { users[idx] = state.user; saveUsers(users); }
}
function clearToolHistory() {
  if (!state.user) return;
  state.user.history = [];
  localStorage.setItem('tc_user', JSON.stringify(state.user));
  const users = getUsers();
  const idx = users.findIndex(u => u.id === state.user.id);
  if (idx !== -1) { users[idx] = state.user; saveUsers(users); }
  renderProfileSidebar();
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
function moClick(e) { if (e.target === document.getElementById('modalOverlay')) closeModal(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeProfile(); } });

// ══════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════
function fmtSz(b) { if(b<1024)return b+' B'; if(b<1048576)return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(2)+' MB'; }
function dlBlob(blob, name) { const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000); }
function dlUrl(url, name) { const a=document.createElement('a');a.href=url;a.download=name;a.click(); }
function setupDrop(zid, fid, accept, cb) {
  const z=document.getElementById(zid), f=document.getElementById(fid); if(!z||!f)return;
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