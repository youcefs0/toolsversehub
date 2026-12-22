/* ════════════════════════════════════════════════════════════
   premium.js : ouverture des outils réservés (« Lots d'images », offre Premium Plus).

   · Ce fichier est public et ne contient PAS l'outil : le code de l'outil est demandé à la fonction serveur « premium-module »,
     qui vérifie le jeton et l'offre avant de l'envoyer. Sans offre Plus, il n'est jamais téléchargé.
   · Une fois chargé, l'outil travaille entièrement dans le navigateur (aucune image n'est envoyée).
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const fr = () => !(window.state && window.state.lang === 'en');
  const T = (a, b) => (fr() ? a : b);
  const E = () => window.TVHEntitlements;
  let dlg = null, mounted = null;

  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'prem-dlg'; dlg.id = 'premDlg'; dlg.setAttribute('aria-labelledby', 'premTitle');
    dlg.innerHTML = '<div class="prem-head"><h2 id="premTitle"></h2>'
      + '<button type="button" class="prem-x" id="premClose"><svg aria-hidden="true" class="ic"><use href="#i-close"/></svg></button></div>'
      + '<div class="prem-body" id="premBody"></div>';
    document.body.appendChild(dlg);
    const close = () => { if (dlg.open) dlg.close(); };
    dlg.querySelector('#premClose').onclick = close;
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });                      // clic sur le fond
    dlg.addEventListener('close', () => { if (mounted) { try { mounted.destroy(); } catch (e) {} mounted = null; } });
    return dlg;
  }

  async function loadModule() {
    if (window.TVHPremium && TVHPremium.batchImages && TVHPremium.batchImages.mount) return { ok: true };
    const tk = window.TVHAuth && TVHAuth.getIdToken ? await TVHAuth.getIdToken() : null;
    if (!tk) return { ok: false, code: 'auth_required' };
    let res;
    try { res = await fetch('/.netlify/functions/premium-module?m=batch-images', { headers: { Authorization: 'Bearer ' + tk }, cache: 'no-store', credentials: 'omit' }); }
    catch (e) { return { ok: false, code: 'network' }; }
    if (!res.ok) {
      let code = 'error'; try { code = (await res.json()).error || code; } catch (e) {}
      return { ok: false, code };
    }
    if (!/javascript/.test(res.headers.get('content-type') || '')) return { ok: false, code: 'error' };
    const s = document.createElement('script'); s.text = await res.text();
    document.head.appendChild(s); s.remove();
    return (window.TVHPremium && TVHPremium.batchImages && TVHPremium.batchImages.mount) ? { ok: true } : { ok: false, code: 'error' };
  }

  async function openBatch() {
    const e = E(); if (!e) return false;
    if (typeof closeProfile === 'function') closeProfile();
    const snap = e.get();
    if (!snap.uid) { if (typeof openAuthModal === 'function') openAuthModal('auth'); return false; }
    if (snap.billing !== 'enabled' || !snap.limits.batch) { if (typeof openPlans === 'function') openPlans(); return false; }   // réservé : on montre l'offre
    const d = ensureDialog(), body = d.querySelector('#premBody');
    d.querySelector('#premTitle').textContent = T('Lots d\'images', 'Image batches');
    d.querySelector('#premClose').setAttribute('aria-label', T('Fermer', 'Close'));
    body.innerHTML = '<p class="bt-intro" role="status">' + T('Chargement de l\'outil…', 'Loading the tool…') + '</p>';
    if (!d.open) d.showModal();
    const r = await loadModule();
    if (!r.ok) {
      const msg = r.code === 'plan_required' ? T('Cet outil est réservé à l\'offre Premium Plus.', 'This tool is reserved for the Premium Plus plan.') : e.message(r.code);
      body.innerHTML = '<p class="bt-intro" role="alert"></p>'; body.firstChild.textContent = msg;
      return false;
    }
    if (!d.open) return false;                                                                    // fermé pendant le chargement
    mounted = TVHPremium.batchImages.mount(body, { fr: fr() });
    return false;
  }

  window.TVHPremiumUI = { openBatch };
})();
