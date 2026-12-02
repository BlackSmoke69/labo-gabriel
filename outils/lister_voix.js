/* Écrit voix/liste.js = la liste des MP3 présents dans voix/mp3 (le jeu et le mode hors-ligne s'en servent).
   Usage : node outils/lister_voix.js  (à relancer après chaque génération de voix) */
'use strict';
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..');
const dossier = path.join(RACINE, 'voix', 'mp3');
const cles = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort() : [];
const obj = {}; cles.forEach(k => { obj[k] = 1; });
fs.writeFileSync(path.join(RACINE, 'voix', 'liste.js'),
  '/* Généré par outils/lister_voix.js — voix enregistrées de Volt (' + cles.length + ' phrases) */\n' +
  'var L = (self.L = self.L || {});\nL.voixMp3 = ' + JSON.stringify(obj) + ';\n', 'utf8');
console.log(cles.length + ' voix → voix/liste.js');
