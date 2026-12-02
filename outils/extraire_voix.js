/* Extrait toutes les phrases que Volt peut dire, pour fabriquer les MP3 (Chatterbox).
   Usage : node outils/extraire_voix.js  → voix/repliques.txt  (cle | texte | émotion)
   La clé est calculée comme dans js/sons.js (L.cleVoix) : même texte = même fichier. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RACINE = path.join(__dirname, '..');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');

// charge les données du jeu (niveaux + composants) sans navigateur
const ctx = { window: {}, document: { createElement: () => ({ getContext: () => ({}) }) }, Math, console };
ctx.window.L = {}; ctx.L = ctx.window.L;
vm.createContext(ctx);
for (const f of ['js/composants.js', 'js/niveaux.js']) vm.runInContext(lire(f), ctx, { filename: f });
const L = ctx.window.L;

// mêmes fonctions que dans jeu.js / sons.js
const MAJ = 'A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜ';
function pourVoix(s) {
  return s.replace(new RegExp('[' + MAJ + ']{2,}[' + MAJ + "'’\\-]*", 'g'), m => m.toLowerCase())
    .replace(/\bled\b/g, 'lède').replace(/\+/g, ' plus ').replace(/−/g, ' moins ');
}
function cleVoix(s) {
  s = String(s).normalize('NFC').replace(/\s+/g, ' ').trim();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return 'v' + h.toString(36);
}
// corrections de prononciation (même liste que L.prononcer dans sons.js) : le texte affiché et la clé ne changent pas
const prononcer = s => s.replace(/\b([Ff])ils\b/g, '$1il')
  .replace(/(^|[^A-Za-zÀ-ÿ])(le|Le|du|au|côté)\s+plus\b/g, '$1$2 plusse')
  .replace(/(^|[.!?:]\s+)Plus(\s+de\s+la\s+pile)/g, '$1Plusse$2');
const litteraux = src => [...src.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g)].map(m => (m[1] ?? m[2]).replace(/\\'/g, "'").replace(/\\"/g, '"'));

const phrases = new Map();            // texte dit → émotion
function ajoute(t, emo) { if (t && t.trim()) phrases.set(pourVoix(t), emo || 0.5); }
function ajouteBrut(t, emo) { if (t && t.trim()) phrases.set(t, emo || 0.5); }   // déjà passé par pourVoix ou dit tel quel

// missions
L.niveaux.forEach((n, i) => {
  ajoute('Mission ' + (i + 1) + ' : ' + n.titre + '. ' + n.etapes[0].texte, 0.55);
  n.etapes.forEach(et => {
    ajoute(et.texte); ajoute(et.aide, 0.45); ajoute(et.zone);
    if (et.conseil) litteraux(et.conseil.toString()).filter(s => s.length > 12).forEach(s => ajoute(s, 0.5));
  });
  const chap = L.chapitres[n.chap];
  for (const badge of [null, chap]) {
    let p = 'Mission réussie ! ' + n.fin + (badge ? ' Tu gagnes le badge ' + badge.badge + ' !' : '');
    ajouteBrut(p, 0.75);
    if (n.id === '1-2') ajouteBrut(p + " L'atelier libre est ouvert !", 0.75);
  }
});
// objets (dits tels quels quand on les touche)
Object.values(L.types).forEach(T => ajouteBrut(T.voix, 0.45));
// phrases fixes de jeu.js (L.dire('...') et direBulle("..."))
const jeu = lire('js/jeu.js');
for (const m of jeu.matchAll(/L\.dire\((["'])((?:(?!\1)[^\\]|\\.)*)\1\)/g)) ajouteBrut(m[2].replace(/\\'/g, "'"), 0.55);
for (const m of jeu.matchAll(/direBulle\((["'])((?:(?!\1)[^\\]|\\.)*)\1/g)) ajoute(m[2].replace(/\\'/g, "'"), 0.55);

// clés uniques ?
const vues = new Map(); let lignes = [];
for (const [t, emo] of phrases) {
  const k = cleVoix(t);
  if (vues.has(k) && vues.get(k) !== t) throw new Error('Collision de clé ' + k);
  vues.set(k, t);
  lignes.push(k + ' | ' + prononcer(t).replace(/\|/g, ',') + ' | ' + emo);
}
fs.mkdirSync(path.join(RACINE, 'voix'), { recursive: true });
fs.writeFileSync(path.join(RACINE, 'voix', 'repliques.txt'), '# Généré par outils/extraire_voix.js — ne pas modifier à la main\n' + lignes.join('\n') + '\n', 'utf8');
console.log(lignes.length + ' phrases → voix/repliques.txt');
