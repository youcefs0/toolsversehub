'use strict';
/* Empaquette chaque « <nom>.src.js » de ce dossier en « <nom>.bundle.js » : une chaîne de caractères que la fonction
   premium-module envoie (après contrôle de l'offre) au navigateur. Un « require » statique garantit que Netlify
   embarque le fichier dans la fonction, sans dépendre d'un chemin sur disque.
   À relancer après toute modification d'un .src.js :  node netlify/functions/_premium/pack.js
   Le test d1-server.js vérifie que les .bundle.js sont à jour. */
const fs = require('fs'), path = require('path');
const dir = __dirname;
fs.readdirSync(dir).filter(f => f.endsWith('.src.js')).forEach(f => {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const out = f.replace(/\.src\.js$/, '.bundle.js');
  fs.writeFileSync(path.join(dir, out), "'use strict';\n// FICHIER GÉNÉRÉ par pack.js à partir de " + f + " : ne pas modifier à la main.\nmodule.exports = " + JSON.stringify(src) + ";\n");
  console.log('empaqueté', f, '→', out, '(' + src.length + ' caractères)');
});
