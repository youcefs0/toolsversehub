/* ════════════════════════════════════════════════════════════
   firebase-auth.js — Vraie connexion "Se connecter avec Google"
   via Firebase Authentication (SDK moderne, modules ES).

   Chargé depuis index.html avec :
   <script type="module" src="/js/firebase-auth.js"></script>

   Ce fichier est un module : il s'exécute après que app-core.js
   (getUsers, saveUsers, state, updateAvatar...) soit chargé, donc
   ces fonctions globales sont bien disponibles ici.
   ════════════════════════════════════════════════════════════ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.17.0/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";

// Ta configuration Firebase (projet "toolsverse-59d46")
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
try { getAnalytics(app); } catch (e) { /* ignore en local/preview */ }

// ── Connexion Google réelle ──────────────────────────────────
async function signInWithGoogleReal() {
  const fr = window.state ? window.state.lang === 'fr' : true;
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const fbUser = result.user;
    _adoptFirebaseUser(fbUser, 'google');
    return { ok: true };
  } catch (err) {
    console.error('[Firebase Google sign-in]', err);
    const msg = err.code === 'auth/popup-closed-by-user'
      ? (fr ? 'Connexion annulée.' : 'Sign-in cancelled.')
      : err.message;
    return { ok: false, msg };
  }
}

// Associe l'utilisateur Firebase à notre système de comptes local
// (même structure que les comptes email/mot de passe, pour que le
// reste du site — profil, historique, plan — fonctionne pareil).
function _adoptFirebaseUser(fbUser, provider) {
  const users = window.getUsers();
  let user = users.find(u => u.email === fbUser.email);
  if (!user) {
    user = {
      id: Date.now(),
      name: fbUser.displayName || fbUser.email.split('@')[0],
      email: fbUser.email,
      photo: fbUser.photoURL || null,
      provider,
      plan: 'free',
      history: [],
      created: new Date().toISOString(),
    };
    users.push(user);
  } else {
    // Compte existant retrouvé par email — on met juste à jour la photo/provider
    user.photo = fbUser.photoURL || user.photo;
    user.provider = provider;
    const idx = users.findIndex(u => u.email === fbUser.email);
    users[idx] = user;
  }
  window.saveUsers(users);
  window.state.user = user;
  localStorage.setItem('tc_user', JSON.stringify(user));
  window.updateAvatar();
}

// Déconnexion Firebase (appelée depuis logout() dans app-core.js)
function firebaseSignOutIfNeeded() {
  if (auth.currentUser) {
    signOut(auth).catch(() => {});
  }
}

// Exposer les deux fonctions utilisées par le reste du site
// (app-core.js et les onclick inline ne sont PAS des modules,
// donc on les accroche explicitement à window).
window.signInWithGoogleReal = signInWithGoogleReal;
window.firebaseSignOutIfNeeded = firebaseSignOutIfNeeded;
