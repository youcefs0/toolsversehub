/* ════════════════════════════════════════════════════════════
   firebase-auth.js — Authentification réelle (Firebase Authentication)
   · e-mail + mot de passe (création, connexion, vérification, réinitialisation)
   · Google (popup)

   Chargé depuis index.html avec :
   <script type="module" src="/js/firebase-auth.js"></script>

   Les modules s'exécutent après les scripts classiques : app-core.js
   (state, _tvhSetUser, updateAvatar…) est donc déjà disponible ici.

   Règles :
   · aucun mot de passe n'est lu, copié ni stocké par le site : il part directement
     vers Firebase Authentication ;
   · la session est gérée par le SDK Firebase (jeton), pas par le site ;
   · les messages d'erreur affichés sont ceux du site (FR/EN), jamais le texte brut du SDK.
   ════════════════════════════════════════════════════════════ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

// Configuration Firebase WEB (publique par conception : ce n'est pas un secret).
// La protection vient des domaines autorisés et des règles côté Firebase.
const firebaseConfig = {
  apiKey: "AIzaSyClw8kiZuMJcIgAw9uzrafrRfQnIjH46EY",
  authDomain: "toolsverse-59d46.firebaseapp.com",
  projectId: "toolsverse-59d46",
  storageBucket: "toolsverse-59d46.firebasestorage.app",
  messagingSenderId: "64697222004",
  appId: "1:64697222004:web:433e484fa6247d01362221",
  measurementId: "G-J98ZHEJYTW",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Analytics ne fonctionne que sur un vrai domaine déployé (pas en local) —
// on l'entoure d'un try/catch pour ne jamais bloquer le reste du site.
// Le SDK Analytics n'est même pas téléchargé avant le consentement (import dynamique)
let _analyticsStarted = false;
function _startAnalytics() {
  if (_analyticsStarted) return;
  _analyticsStarted = true;
  import("https://www.gstatic.com/firebasejs/12.17.0/firebase-analytics.js")
    .then(m => { try { m.getAnalytics(app); } catch (e) { /* ignore en local/preview */ } })
    .catch(() => {});
}
// Mesure d'audience : uniquement après « Accepter » dans le bandeau de consentement
try { if (localStorage.getItem('tvh_consent') === 'all') _startAnalytics(); } catch (e) {}
window.addEventListener('tvh-consent', (ev) => { if (ev.detail === 'all') _startAnalytics(); });

// ── Messages d'erreur (FR/EN) ────────────────────────────────
const _isFr = () => !window.state || window.state.lang !== 'en';
const ERR = {
  'auth/invalid-email':            ["Adresse e-mail invalide.", "Invalid e-mail address."],
  'auth/missing-email':            ["Adresse e-mail requise.", "E-mail address required."],
  'auth/missing-password':         ["Mot de passe requis.", "Password required."],
  'auth/weak-password':            ["Mot de passe trop faible : 8 caractères minimum.", "Password too weak: at least 8 characters."],
  'auth/email-already-in-use':     ["Cette adresse e-mail est déjà utilisée. Connectez-vous ou utilisez « Mot de passe oublié ».", "This e-mail address is already in use. Sign in or use “Forgot password”."],
  'auth/invalid-credential':       ["E-mail ou mot de passe incorrect.", "Wrong e-mail or password."],
  'auth/invalid-login-credentials':["E-mail ou mot de passe incorrect.", "Wrong e-mail or password."],
  'auth/wrong-password':           ["E-mail ou mot de passe incorrect.", "Wrong e-mail or password."],
  'auth/user-not-found':           ["E-mail ou mot de passe incorrect.", "Wrong e-mail or password."],
  'auth/user-disabled':            ["Ce compte est désactivé.", "This account has been disabled."],
  'auth/too-many-requests':        ["Trop de tentatives. Réessayez dans quelques minutes.", "Too many attempts. Try again in a few minutes."],
  'auth/network-request-failed':   ["Connexion au service impossible. Vérifiez votre réseau.", "Cannot reach the sign-in service. Check your network."],
  'auth/operation-not-allowed':    ["La connexion par e-mail n'est pas activée sur ce site. Utilisez Google ou revenez plus tard.", "E-mail sign-in is not enabled on this site. Use Google or come back later."],
  'auth/popup-closed-by-user':     ["Connexion annulée.", "Sign-in cancelled."],
  'auth/cancelled-popup-request':  ["Connexion annulée.", "Sign-in cancelled."],
  'auth/popup-blocked':            ["Le navigateur a bloqué la fenêtre de connexion. Autorisez-la puis réessayez.", "The browser blocked the sign-in window. Allow it and try again."],
  'auth/unauthorized-domain':      ["Ce domaine n'est pas autorisé pour la connexion (configuration du site).", "This domain is not allowed for sign-in (site configuration)."],
  'auth/requires-recent-login':    ["Reconnectez-vous puis réessayez.", "Sign in again, then retry."],
};
function _msg(err) {
  const code = (err && err.code) || '';
  const pair = ERR[code];
  if (pair) return pair[_isFr() ? 0 : 1];
  return _isFr() ? "Une erreur est survenue. Réessayez." : "Something went wrong. Please try again.";
}
function _fail(err, label) {
  console.warn('[auth ' + label + ']', err && err.code ? err.code : err);
  return { ok: false, code: (err && err.code) || 'unknown', msg: _msg(err) };
}
function _lang() { try { auth.languageCode = _isFr() ? 'fr' : 'en'; } catch (e) {} }

// ── API exposée au reste du site (scripts classiques) ────────
const TVHAuth = {
  /** Création de compte e-mail + mot de passe ; envoie l'e-mail de vérification. */
  async signUp(name, email, password) {
    _lang();
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      try { if (name) await updateProfile(cred.user, { displayName: name }); } catch (e) { /* non bloquant */ }
      let verificationSent = true;
      try { await sendEmailVerification(cred.user); } catch (e) { verificationSent = false; console.error('[auth verify]', e && e.code); }
      if (typeof window._tvhSetUser === 'function') window._tvhSetUser(auth.currentUser);
      return { ok: true, verificationSent };
    } catch (err) { return _fail(err, 'signUp'); }
  },
  /** Connexion e-mail + mot de passe. */
  async signIn(email, password) {
    _lang();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { ok: true };
    } catch (err) { return _fail(err, 'signIn'); }
  },
  /** Connexion Google (popup). */
  async signInGoogle() {
    _lang();
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      return { ok: true };
    } catch (err) { return _fail(err, 'google'); }
  },
  /** E-mail de réinitialisation. Réponse volontairement identique que le compte existe ou non. */
  async resetPassword(email) {
    _lang();
    try {
      await sendPasswordResetEmail(auth, email);
      return { ok: true };
    } catch (err) {
      if (err && err.code === 'auth/user-not-found') return { ok: true };
      return _fail(err, 'reset');
    }
  },
  /** Renvoie l'e-mail de vérification à l'utilisateur connecté. */
  async resendVerification() {
    _lang();
    try {
      if (!auth.currentUser) return { ok: false, code: 'no-user', msg: _isFr() ? "Vous n'êtes pas connecté." : "You are not signed in." };
      await sendEmailVerification(auth.currentUser);
      return { ok: true };
    } catch (err) { return _fail(err, 'resend'); }
  },
  /** Jeton d'identité à joindre aux appels des fonctions serveur (le SDK le renouvelle seul). Jamais stocké par le site. */
  async getIdToken(forceRefresh) {
    try { return auth.currentUser ? await auth.currentUser.getIdToken(!!forceRefresh) : null; }
    catch (e) { console.warn('[auth token]', e && e.code); return null; }
  },
  async signOut() {
    try { await signOut(auth); } catch (e) { console.error('[auth signOut]', e && e.code); }
    return { ok: true };
  },
};
window.TVHAuth = TVHAuth;
// Compatibilité avec le code existant (logout() dans app-core.js)
window.firebaseSignOutIfNeeded = () => { if (auth.currentUser) TVHAuth.signOut(); };

// ── État de session : source unique de vérité = Firebase ─────
// Se déclenche au chargement (session restaurée par le SDK), à la connexion et à la déconnexion.
onAuthStateChanged(auth, async (fbUser) => {
  if (fbUser && !fbUser.emailVerified && typeof fbUser.reload === 'function') {
    // L'utilisateur a pu cliquer sur le lien de vérification depuis un autre onglet/appareil
    try { await fbUser.reload(); } catch (e) { /* hors ligne : on garde l'état connu */ }
  }
  if (typeof window._tvhSetUser === 'function') window._tvhSetUser(fbUser || null);
});
