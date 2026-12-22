/* ToolsVerseHub : offres (page /offres + bande de l'accueil).

   · Les offres, prix et limites affichés ici sont ceux du serveur : netlify/functions/_lib/plans.js
     (un test compare les deux fichiers). Rien ici ne donne un droit : c'est le serveur qui décide (js/entitlements.js).
   · Les boutons de paiement n'apparaissent QUE si le serveur déclare le paiement configuré (« billing-status »).
     Sinon la page l'écrit et n'affiche aucun bouton d'achat.
   · Le paiement se fait sur la page hébergée par Stripe ; ce site ne voit jamais un numéro de carte.
   · Tant que le serveur est en MODE TEST, un bandeau permanent l'indique : aucun vrai prélèvement n'est possible. */
(function () {
  'use strict';

  // ── Configuration : montants en centimes d'euro, fournis par le propriétaire ──
  const CONFIG = {
    currency: 'EUR',
    plans: [
      { id: 'free',    monthly: 0,   yearly: 0 },
      { id: 'premium', monthly: 599, yearly: 5999 },
      { id: 'plus',    monthly: 899, yearly: 8999 }
    ]
  };
  // Limites par offre (identiques à netlify/functions/_lib/plans.js)
  const LIMITS = {
    free:    { sync: false, batch: false, historyMax: 200,  historyDays: 90,  favoritesMax: 200 },
    premium: { sync: true,  batch: false, historyMax: 500,  historyDays: 365, favoritesMax: 500 },
    plus:    { sync: true,  batch: true,  historyMax: 2000, historyDays: 730, favoritesMax: 2000 }
  };
  const ROWS = ['access', 'ads', 'favs', 'hist', 'batch'];

  const TXT = {
    fr: {
      title: 'Nos offres',
      sub: "Tous les outils restent gratuits. Les offres Premium ajoutent la synchronisation entre appareils, l'absence de publicité et des limites élargies.",
      subClosed: "Aujourd'hui, tous les outils sont gratuits. Voici les offres Premium prévues.",
      homeSub: "Tous les outils sont gratuits. Les offres Premium ajoutent la synchronisation et des limites élargies.",
      homeSubClosed: "Aujourd'hui, tous les outils sont gratuits. Les offres Premium arrivent bientôt.",
      billing: 'Facturation', monthly: 'Mensuel', yearly: 'Annuel',
      yearlyShown: 'Tarifs annuels affichés.', monthlyShown: 'Tarifs mensuels affichés.',
      name: { free: 'Free', premium: 'Premium', plus: 'Premium Plus' },
      tag: {
        free: 'Tous les outils, sans inscription.',
        premium: 'Retrouvez vos favoris et votre historique partout, sans publicité.',
        plus: 'Aller plus loin : lots d\'images et limites encore plus larges.'
      },
      status: { free: 'Disponible', premium: 'Bientôt', plus: 'Bientôt' },
      statusOpen: { free: 'Disponible', premium: 'Disponible', plus: 'Disponible' },
      current: 'Votre offre',
      perFree: 'gratuit', perMonth: 'par mois', perYear: 'par an',
      orYear: 'ou {x} par an', save: '{x} d’économie par an',
      incl: "Inclus aujourd'hui", planned: 'Prévu', inclPlan: 'Inclus',
      closed: "Pas encore ouvert : aucun paiement n'est possible pour l'instant.",
      cta: 'Utiliser les outils', all: 'Voir toutes les offres',
      buy: 'Choisir {name}', signin: 'Se connecter pour choisir', manage: 'Gérer l\'abonnement', change: 'Changer d\'offre', openBatch: 'Ouvrir les lots d\'images',
      verify: 'Confirmez votre adresse e-mail (lien reçu par e-mail) pour pouvoir souscrire.',
      loading: 'Vérification de votre offre…',
      working: 'Ouverture du paiement sécurisé…',
      cancelled: 'Paiement annulé. Aucun montant n\'a été prélevé.',
      activating: 'Retour du paiement. Activation de votre offre en cours…',
      activated: 'Votre offre {name} est active.',
      slow: 'Le paiement est enregistré, mais l\'activation prend plus de temps que prévu. Rechargez cette page dans une minute.',
      needSignin: 'Connectez-vous pour afficher votre offre.',
      test: 'Phase de test : le paiement fonctionne en mode test, aucun vrai prélèvement n\'est possible. Pour essayer, utilisez la carte 4242 4242 4242 4242, une date de fin future et un code de sécurité à trois chiffres.',
      rowLabel: {
        access: 'Tous les outils, recherche et catégories', ads: 'Publicité', favs: 'Favoris',
        hist: 'Historique', batch: 'Lots d\'images'
      },
      val: {
        yes: 'Inclus', no: 'Non inclus', consent: 'Avec votre accord', none: 'Aucune',
        batchYes: 'Compression, redimensionnement et conversion de plusieurs images à la fois'
      },
      favVal: { free: '{n}, sur cet appareil', paid: '{n}, synchronisés avec votre compte' },
      histVal: { free: '{n} visites sur {d}, sur cet appareil', paid: '{n} visites sur {d}, synchronisées' },
      d1: '1 an', dN: '{n} ans', dDays: '{n} jours',
      note: "Les offres Premium et Premium Plus ne sont pas ouvertes : aucun avantage payant n'est actif aujourd'hui. Les prix sont ceux prévus au lancement ; les conditions de vente seront publiées à l'ouverture.",
      noteOpen: "Les prix et avantages sont ceux prévus au lancement. Les conditions de vente seront publiées avant toute ouverture au public. Vos données de paiement sont saisies chez Stripe : ToolsVerseHub ne les voit jamais.",
      seoTitle: 'Nos offres', seoDesc: 'Free, Premium et Premium Plus : les offres de ToolsVerseHub. Tous les outils sont gratuits ; Premium ajoute la synchronisation et des limites élargies.'
    },
    en: {
      title: 'Our plans',
      sub: 'Every tool stays free. Premium plans add sync across devices, no ads and higher limits.',
      subClosed: 'Today, every tool is free. Here are the planned Premium plans.',
      homeSub: 'Every tool is free. Premium plans add sync and higher limits.',
      homeSubClosed: 'Today, every tool is free. Premium plans are coming soon.',
      billing: 'Billing', monthly: 'Monthly', yearly: 'Yearly',
      yearlyShown: 'Yearly prices shown.', monthlyShown: 'Monthly prices shown.',
      name: { free: 'Free', premium: 'Premium', plus: 'Premium Plus' },
      tag: {
        free: 'Every tool, no sign-up.',
        premium: 'Find your favorites and history everywhere, without ads.',
        plus: 'Go further: image batches and even higher limits.'
      },
      status: { free: 'Available', premium: 'Coming soon', plus: 'Coming soon' },
      statusOpen: { free: 'Available', premium: 'Available', plus: 'Available' },
      current: 'Your plan',
      perFree: 'free', perMonth: 'per month', perYear: 'per year',
      orYear: 'or {x} per year', save: 'saves {x} per year',
      incl: 'Included today', planned: 'Planned', inclPlan: 'Included',
      closed: 'Not open yet: no payment is possible for now.',
      cta: 'Use the tools', all: 'See all plans',
      buy: 'Choose {name}', signin: 'Sign in to choose', manage: 'Manage subscription', change: 'Change plan', openBatch: 'Open image batches',
      verify: 'Confirm your e-mail address (link sent by e-mail) to be able to subscribe.',
      loading: 'Checking your plan…',
      working: 'Opening secure payment…',
      cancelled: 'Payment cancelled. Nothing was charged.',
      activating: 'Back from payment. Activating your plan…',
      activated: 'Your {name} plan is active.',
      slow: 'The payment is recorded, but activation is taking longer than expected. Reload this page in a minute.',
      needSignin: 'Sign in to see your plan.',
      test: 'Test phase: payment runs in test mode, no real charge is possible. To try it, use card 4242 4242 4242 4242, a future expiry date and any three-digit security code.',
      rowLabel: {
        access: 'Every tool, search and categories', ads: 'Advertising', favs: 'Favorites',
        hist: 'History', batch: 'Image batches'
      },
      val: {
        yes: 'Included', no: 'Not included', consent: 'With your consent', none: 'None',
        batchYes: 'Compress, resize and convert several images at once'
      },
      favVal: { free: '{n}, on this device', paid: '{n}, synced with your account' },
      histVal: { free: '{n} visits over {d}, on this device', paid: '{n} visits over {d}, synced' },
      d1: '1 year', dN: '{n} years', dDays: '{n} days',
      note: 'The Premium and Premium Plus plans are not open: no paid benefit is active today. Prices are the ones planned for launch; the terms of sale will be published when they open.',
      noteOpen: 'Prices and benefits are the ones planned for launch. The terms of sale will be published before any public opening. Payment details are entered at Stripe: ToolsVerseHub never sees them.',
      seoTitle: 'Our plans', seoDesc: 'Free, Premium and Premium Plus: ToolsVerseHub plans. Every tool is free; Premium adds sync and higher limits.'
    }
  };

  let billing = 'monthly';

  const L = () => (typeof state !== 'undefined' && state.lang === 'en') ? 'en' : 'fr';
  const X = () => TXT[L()];
  const ENT = () => (window.TVHEntitlements ? TVHEntitlements.get() : { billing: 'unknown', loaded: false, plan: 'free', uid: null, mode: 'test' });
  const open = () => ENT().billing === 'enabled';
  const money = c => new Intl.NumberFormat(L() === 'en' ? 'en-IE' : 'fr-FR', { style: 'currency', currency: CONFIG.currency }).format(c / 100);
  const num = n => new Intl.NumberFormat(L() === 'en' ? 'en-GB' : 'fr-FR').format(n);
  const esc = s => (typeof _esc === 'function') ? _esc(s) : String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const check = '<svg aria-hidden="true" class="ic pl-ic"><use href="#i-check"/></svg>';
  const dash = '<svg aria-hidden="true" class="ic pl-ic"><use href="#i-minus"/></svg>';

  function span(days) {
    const x = X();
    if (days % 365 === 0) return days === 365 ? x.d1 : x.dN.replace('{n}', days / 365);
    return x.dDays.replace('{n}', days);
  }

  function priceBlock(p, bill, compact) {
    const x = X(), free = p.monthly === 0;
    const amount = free ? 0 : (bill === 'yearly' ? p.yearly : p.monthly);
    const per = free ? x.perFree : (bill === 'yearly' ? x.perYear : x.perMonth);
    let extra = '';
    if (!free && !compact) {
      if (bill === 'yearly') { const s = p.monthly * 12 - p.yearly; if (s > 0) extra = x.save.replace('{x}', money(s)); }
      else extra = x.orYear.replace('{x}', money(p.yearly));
    } else if (!free && compact) extra = x.orYear.replace('{x}', money(p.yearly));
    return '<p class="pl-price"><span class="pl-amt">' + money(amount) + '</span> <span class="pl-per">' + per + '</span></p>'
      + (extra ? '<p class="pl-extra">' + extra + '</p>' : '');
  }

  // Valeur d'une ligne pour une offre : { k: 'yes' | 'no' | 'text', t }
  function rowValue(rowId, planId) {
    const x = X(), lim = LIMITS[planId], paid = planId !== 'free';
    switch (rowId) {
      case 'access': return { k: 'yes' };
      case 'ads': return { k: 'text', t: paid ? x.val.none : x.val.consent };
      case 'favs': return { k: 'text', t: x.favVal[paid ? 'paid' : 'free'].replace('{n}', num(lim.favoritesMax)) };
      case 'hist': return { k: 'text', t: x.histVal[paid ? 'paid' : 'free'].replace('{n}', num(lim.historyMax)).replace('{d}', span(lim.historyDays)) };
      case 'batch': return lim.batch ? { k: 'text', t: x.val.batchYes } : { k: 'no' };
    }
    return { k: 'no' };
  }
  function cell(planId, rowId) {
    const x = X(), v = rowValue(rowId, planId);
    if (v.k === 'yes') return '<span class="pl-v pl-yes">' + check + '<span>' + x.val.yes + '</span></span>';
    if (v.k === 'no') return '<span class="pl-v pl-no">' + dash + '<span>' + x.val.no + '</span></span>';
    return '<span class="pl-v">' + esc(v.t) + '</span>';
  }

  // Zone d'action d'une offre (page /offres uniquement)
  function action(p) {
    const x = X(), e = ENT();
    if (p.id === 'free') return '<a class="btn-hero pl-cta" href="/#tools" onclick="return goHomeSection(\'tools\')">' + x.cta + '</a>';
    if (!open()) return '<p class="pl-closed">' + x.closed + '</p>';
    const name = x.name[p.id];
    if (!e.uid) return '<button type="button" class="btn-hero pl-cta" data-pl-act="signin">' + x.signin + '</button>';
    if (!e.loaded) return '<p class="pl-closed" role="status">' + x.loading + '</p>';
    if (e.plan === p.id) {
      const note = window.TVHEntitlements ? TVHEntitlements.periodNote() : '';
      return (note ? '<p class="pl-closed">' + esc(note) + '</p>' : '')
        + (LIMITS[p.id].batch ? '<button type="button" class="btn-hero pl-cta" data-pl-act="batch">' + x.openBatch + '</button>' : '')
        + '<button type="button" class="pl-btn2 pl-cta" data-pl-act="portal">' + x.manage + '</button>';
    }
    if (e.plan !== 'free') return '<button type="button" class="pl-btn2 pl-cta" data-pl-act="portal">' + x.change + '</button>';
    if (typeof state !== 'undefined' && state.user && state.user.emailVerified === false) return '<p class="pl-closed">' + x.verify + '</p>';
    return '<button type="button" class="btn-hero pl-cta" data-pl-act="checkout" data-plan="' + p.id + '">' + x.buy.replace('{name}', name) + '</button>';
  }

  function planCard(p, bill, compact) {
    const x = X(), free = p.monthly === 0, e = ENT();
    const isCurrent = open() && e.loaded && e.uid && e.plan === p.id;
    const statusText = isCurrent ? x.current : (open() ? x.statusOpen[p.id] : x.status[p.id]);
    let h = '<li class="pl-plan' + (compact ? ' pl-compact' : '') + '" data-plan="' + p.id + '">'
      + '<div class="pl-head"><h' + (compact ? '3' : '2') + ' class="pl-name">' + x.name[p.id] + '</h' + (compact ? '3' : '2') + '>'
      + '<span class="tag pl-status' + ((free || isCurrent) ? ' pl-now' : '') + '">' + statusText + '</span></div>'
      + '<p class="pl-tag">' + x.tag[p.id] + '</p>'
      + priceBlock(p, bill, compact);
    if (!compact) {
      h += '<p class="pl-lead">' + (free ? x.incl : (open() ? x.inclPlan : x.planned)) + '</p><ul class="pl-rows">';
      ROWS.forEach(r => { h += '<li><span class="pl-k">' + x.rowLabel[r] + '</span>' + cell(p.id, r) + '</li>'; });
      h += '</ul>' + action(p);
    }
    return h + '</li>';
  }

  function cards(bill, compact) {
    return CONFIG.plans.map(p => planCard(p, bill, compact)).join('');
  }

  function setMsg(text) { const m = document.getElementById('plansMsg'); if (m) m.textContent = text || ''; }

  // ── Page /offres ──
  function renderPlansPage() {
    if (!document.getElementById('plansGrid')) return;
    const x = X();
    document.getElementById('plansTitle').textContent = x.title;
    document.getElementById('plansSub').textContent = open() ? x.sub : x.subClosed;
    const bar = document.getElementById('plansBill');
    bar.setAttribute('aria-label', x.billing);
    bar.innerHTML = ['monthly', 'yearly'].map(b =>
      '<button type="button" class="pl-bill-btn" data-bill="' + b + '" aria-pressed="' + (billing === b) + '">' + x[b] + '</button>').join('');
    const test = document.getElementById('plansTest');
    if (test) { test.hidden = !(open() && ENT().mode !== 'live'); test.textContent = x.test; }
    document.getElementById('plansGrid').innerHTML = cards(billing, false);
    document.getElementById('plansNote').textContent = open() ? x.noteOpen : x.note;
    if (!document.getElementById('plansPage').hidden) {
      document.title = x.seoTitle + ' — ToolsVerseHub';
      if (typeof _setSeo === 'function') _setSeo(x.seoDesc);
    }
  }

  // ── Bande de l'accueil ──
  function renderPlansHome() {
    const sec = document.getElementById('plansHome'); if (!sec) return;
    const x = X();
    document.getElementById('plansHomeTitle').textContent = x.title;
    document.getElementById('plansHomeSub').textContent = open() ? x.homeSub : x.homeSubClosed;
    document.getElementById('plansHomeGrid').innerHTML = cards('monthly', true);
    const a = document.getElementById('plansHomeAll'); a.textContent = x.all;
  }

  window.renderPlansAll = function () { renderPlansPage(); renderPlansHome(); };

  // Retour de Stripe : /offres?checkout=success | cancel
  function handleReturn() {
    let q = '';
    try { q = new URLSearchParams(location.search).get('checkout') || ''; } catch (e) {}
    if (!q || !window.TVHEntitlements) return;
    try { history.replaceState(history.state, '', '/offres'); } catch (e) {}
    const x = X();
    if (q === 'cancel') { setMsg(x.cancelled); return; }
    if (q !== 'success') return;
    setMsg(x.activating);
    TVHEntitlements.ready(10000).then(snap => {
      if (!snap.uid) { setMsg(x.needSignin); return; }
      return TVHEntitlements.waitForPlan(30000).then(ok => {
        const name = TVHEntitlements.planName();
        setMsg(ok ? X().activated.replace('{name}', name) : X().slow);
      });
    });
  }

  window.showPlans = function () {
    const pp = document.getElementById('plansPage'); if (!pp) return;
    state.activeMeta = 'Tous'; state.activeTab = 'Tous';
    const overlay = document.getElementById('modalOverlay');
    if (overlay) overlay.classList.remove('page', 'open');
    _showHomeSections(false);
    const ts = document.getElementById('tools'); if (ts) ts.style.display = 'none';
    pp.hidden = false;
    renderPlansPage();
    document.title = X().seoTitle + ' — ToolsVerseHub';
    _setSeo(X().seoDesc);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.TVHEntitlements) TVHEntitlements.probe().then(() => { renderPlansPage(); renderPlansHome(); });
    handleReturn();
  };

  window.openPlans = function () {
    if (typeof closeProfile === 'function') closeProfile();
    history.pushState({ plans: 1 }, '', '/offres');
    showPlans();
    return false;
  };

  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('.pl-bill-btn');
    if (b) {
      billing = b.dataset.bill === 'yearly' ? 'yearly' : 'monthly';
      b.parentNode.querySelectorAll('.pl-bill-btn').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      document.getElementById('plansGrid').innerHTML = cards(billing, false);
      if (window.TVHA11y && TVHA11y.announce) TVHA11y.announce(billing === 'yearly' ? X().yearlyShown : X().monthlyShown);
      return;
    }
    const a = e.target.closest && e.target.closest('[data-pl-act]');
    if (!a || !window.TVHEntitlements) return;
    const act = a.dataset.plAct;
    if (act === 'signin') { if (typeof openAuthModal === 'function') openAuthModal('auth'); return; }
    if (act === 'batch') { if (window.TVHPremiumUI) TVHPremiumUI.openBatch(); return; }
    a.disabled = true; setMsg(X().working);
    const r = act === 'checkout'
      ? await TVHEntitlements.checkout(a.dataset.plan, billing === 'yearly' ? 'year' : 'month')
      : await TVHEntitlements.portal();
    if (!r.ok) { a.disabled = false; setMsg(TVHEntitlements.message(r.code)); }
  });

  // L'offre ou la langue change : on redessine (sans toucher au message d'état)
  document.addEventListener('tvh-entitlement', () => { renderPlansPage(); renderPlansHome(); });

  window.TVHPlans = { CONFIG, LIMITS, rows: () => ROWS.slice(), money, billing: () => billing };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderPlansHome);
  else renderPlansHome();
})();
