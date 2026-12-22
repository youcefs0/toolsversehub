/* ToolsVerseHub : recherche dans la page d'accueil des ressources.
   Sans ce script la page reste complète (toute la liste est visible). Il lit /ressources/index.json (ou /resources/index.json),
   un fichier du même site : aucune requête vers un service extérieur. Pas de stockage, pas de cookie. */
(function () {
  'use strict';
  var root = document.getElementById('rs-hub'); if (!root) return;
  var input = document.getElementById('rs-q'), status = document.getElementById('rs-status'), list = document.getElementById('rs-list'), none = document.getElementById('rs-none');
  if (!input || !status || !list) return;
  var norm = function (s) { return String(s).replace(/\u2019/g, "'").normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var rows = [].slice.call(list.children);
  var haystack = {};      // adresse -> texte normalisé : l'index complet s'il est chargé, sinon le texte visible de la carte
  rows.forEach(function (li) { haystack[li.getAttribute('data-url')] = norm(li.textContent); });
  fetch(root.getAttribute('data-index'), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) { if (j && j.items) j.items.forEach(function (it) { haystack[it.u] = it.x; }); apply(); }).catch(function () { /* repli : texte visible */ });
  function label(n) { return n === 1 ? root.getAttribute('data-n1') : root.getAttribute('data-nn').replace('{n}', n); }
  function apply() {
    var words = norm(input.value).split(/\s+/).filter(Boolean), shown = 0;
    rows.forEach(function (li) {
      var h = haystack[li.getAttribute('data-url')] || '';
      var ok = words.every(function (w) { return h.indexOf(w) !== -1; });
      li.hidden = !ok; if (ok) shown++;
    });
    status.textContent = shown ? label(shown) : root.getAttribute('data-n0');
    if (none) none.hidden = shown !== 0;
  }
  input.addEventListener('input', apply);
  apply();
})();
