/* Service worker : garde le jeu en mémoire pour jouer sans internet.
   Changer VERSION à chaque mise à jour du jeu. */
var VERSION = 'labo-gabriel-1.5.2';
importScripts('voix/liste.js');   // donne self.L.voixMp3 = les voix enregistrées de Volt
var FICHIERS = [
  './', './index.html', './css/style.css', './manifest.json',
  './js/sons.js', './js/circuit.js', './js/composants.js', './js/niveaux.js', './js/jeu.js',
  './voix/liste.js', './voix/silence.mp3',
  './icones/icone-180.png', './icones/icone-192.png', './icones/icone-512.png'
].concat(Object.keys((self.L && self.L.voixMp3) || {}).map(function (k) { return './voix/mp3/' + k + '.mp3'; }));
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
