/* Le Labo de Gabriel — sons doux (synthèse WebAudio) et voix française */
window.L = window.L || {};
(function (L) {
  'use strict';
  var A = null, master = null, debloque = false;

  function audio() {
    if (!A) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      A = new AC();
      var lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
      master = A.createGain(); master.gain.value = 0.5;
      master.connect(lp); lp.connect(A.destination);
    }
    return A;
  }
  function actif() { return L.etat && L.etat.reglages.son; }

  function note(f, d, o) {
    o = o || {};
    if (!actif()) return;
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (o.delai || 0);
    var osc = a.createOscillator(); osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + d);
    var g = a.createGain(), v = o.vol || 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.att || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + d + 0.05);
  }
  function bruit(d, vol, freq, delai) {
    if (!actif()) return;
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delai || 0);
    var n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = a.createBufferSource(); s.buffer = buf;
    var bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq || 2000;
    var g = a.createGain(); g.gain.value = vol || 0.1;
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t0);
  }

  L.son = {
    debloquer: function () {
      if (L.debloquerVoix) L.debloquerVoix();
      var a = audio(); if (!a) return;
      if (a.state === 'suspended' && a.resume) a.resume();
      if (!debloque) {
        var b = a.createBuffer(1, 1, 22050), s = a.createBufferSource();
        s.buffer = b; s.connect(a.destination); s.start(0); debloque = true;
      }
    },
    blip: function () { note(1046, 0.08, { vol: 0.07 }); },
    clic: function () { note(660, 0.06, { type: 'triangle', vol: 0.12 }); note(990, 0.07, { type: 'triangle', vol: 0.08, delai: 0.04 }); },
    pose: function () { note(240, 0.15, { vol: 0.18, f2: 150 }); },
    fil: function () { note(784, 0.09, { type: 'triangle', vol: 0.1 }); note(1175, 0.13, { type: 'triangle', vol: 0.08, delai: 0.07 }); },
    coupe: function () { bruit(0.06, 0.2, 4200); note(520, 0.09, { vol: 0.07, f2: 260 }); },
    allume: function () { note(392, 0.35, { vol: 0.08, f2: 784, att: 0.05 }); },
    etape: function () { [523, 659, 784].forEach(function (f, i) { note(f, 0.4, { vol: 0.12, delai: i * 0.11, type: 'triangle' }); }); },
    victoire: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { note(f, 0.5, { vol: 0.12, delai: i * 0.12, type: 'triangle' }); });
      note(1568, 0.9, { vol: 0.05, delai: 0.5 }); note(2093, 0.9, { vol: 0.03, delai: 0.62 });
    },
    court: function () {
      for (var k = 0; k < 6; k++) bruit(0.04, 0.14, 2500, k * 0.07 + Math.random() * 0.03);
      note(110, 0.4, { type: 'sawtooth', vol: 0.04 });
    },
    sonnette: function () { note(784, 0.5, { vol: 0.09, att: 0.005 }); note(622, 0.6, { vol: 0.09, att: 0.005, delai: 0.32 }); },
    refus: function () { note(196, 0.16, { vol: 0.11, f2: 160 }); }
  };

  /* ---------- voix ---------- */
  function score(v) {
    var n = (v.name || '').toLowerCase(), s = 0;
    if (/enhanced|premium|améliorée|amelioree|natural|neural/.test(n)) s += 10;
    if (/google/.test(n)) s += 5;
    if (/amélie|amelie|thomas|audrey|aurélie|marie/.test(n)) s += 3;
    if (/fr[-_]fr/i.test(v.lang)) s += 2;
    if (v.localService) s += 1;
    return s;
  }
  L.voixFr = function () {
    if (!window.speechSynthesis) return [];
    return speechSynthesis.getVoices().filter(function (v) { return /^fr/i.test(v.lang); })
      .sort(function (a, b) { return score(b) - score(a); });
  };
  function choisir() {
    var l = L.voixFr(), nom = L.etat.reglages.voixNom;
    if (nom) for (var i = 0; i < l.length; i++) if (l[i].name === nom) return l[i];
    return l[0] || null;
  }
  var finParole = null;
  L.parle = false;

  /* ---------- voix enregistrée de Volt (MP3 Chatterbox, dossier voix/mp3) ----------
     Chaque phrase a une clé calculée sur son texte (même calcul dans outils/extraire_voix.js).
     Si le MP3 n'existe pas, on retombe sur la voix de l'iPad. */
  L.cleVoix = function (s) {
    s = String(s); if (s.normalize) s = s.normalize('NFC');
    s = s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'v' + h.toString(36);
  };
  // corrections de prononciation : « fils » électriques se dit « fil » (pas le fils de quelqu'un)
  // et le « plus » de la borne (+) se dit « plusse » (mais pas « plus de lumière », « plus fort »…)
  L.prononcer = function (s) {
    return String(s).replace(/\b([Ff])ils\b/g, '$1il')
      .replace(/(^|[^A-Za-zÀ-ÿ])(le|Le|du|au|côté)\s+plus\b/g, '$1$2 plusse')
      .replace(/(^|[.!?:]\s+)Plus(\s+de\s+la\s+pile)/g, '$1Plusse$2');
  };
  var lecteur = null, lecteurPret = false;
  function getLecteur() {
    if (!lecteur && window.Audio) {
      lecteur = new Audio(); lecteur.preload = 'auto';
      lecteur.addEventListener('ended', function () { L.parle = false; });
      lecteur.addEventListener('error', function () { L.parle = false; });
    }
    return lecteur;
  }
  // iPad : le lecteur doit jouer une première fois pendant un toucher pour avoir le droit de parler ensuite
  L.debloquerVoix = function () {
    var a = getLecteur(); if (!a || lecteurPret) return;
    lecteurPret = true;
    try { a.src = 'voix/silence.mp3'; var p = a.play(); if (p && p.catch) p.catch(function () { lecteurPret = false; }); } catch (e) { lecteurPret = false; }
  };
  function voixEnregistree() { var n = L.etat.reglages.voixNom; return !n && L.voixMp3; }
  L.taire = function () {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (lecteur && !lecteur.paused) { try { lecteur.pause(); } catch (e) {} }
    L.parle = false;
  };
  function direMp3(txt) {
    var cle = L.cleVoix(txt), a = getLecteur();
    if (!L.voixMp3[cle] && window.console) console.warn('Voix enregistrée manquante (' + cle + ') : ' + txt);
    if (!a || !L.voixMp3[cle]) return false;
    L.taire();
    try {
      a.src = 'voix/mp3/' + cle + '.mp3';
      var vit = Math.max(0.6, Math.min(1.4, L.etat.reglages.vitesse / 0.95));
      a.defaultPlaybackRate = vit; a.playbackRate = vit;
      L.parle = true;
      var p = a.play();
      if (p && p.catch) p.catch(function () { L.parle = false; direSynthese(txt); });
      return true;
    } catch (e) { L.parle = false; return false; }
  }

  L.dire = function (txt) {
    if (!L.etat || !L.etat.reglages.voix || !txt) return;
    if (voixEnregistree() && direMp3(txt)) return;
    direSynthese(txt);
  };
  function direSynthese(txt) {
    if (!window.speechSynthesis) return;
    try {
      L.taire();
      var u = new SpeechSynthesisUtterance(L.prononcer(txt));
      u.lang = 'fr-FR';
      var v = choisir(); if (v) u.voice = v;
      u.rate = L.etat.reglages.vitesse; u.pitch = 1.05;
      L.parle = true;
      clearTimeout(finParole);
      finParole = setTimeout(function () { L.parle = false; }, 400 + txt.length * 85);
      u.onend = u.onerror = function () { L.parle = false; };
      speechSynthesis.speak(u);
    } catch (e) { L.parle = false; }
  }
  L.occupe = function () {
    return !!(window.speechSynthesis && speechSynthesis.speaking) || !!(lecteur && !lecteur.paused && !lecteur.ended && L.parle);
  };
  if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', function () {});
})(window.L);
