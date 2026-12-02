/* Le Labo de Gabriel — le jeu : écrans, plateau, fils, missions, atelier libre. */
window.L = window.L || {};
(function (L) {
  'use strict';
  var COLS = 14, ROWS = 8, SEUIL = 0.25, CLE = 'labo-gabriel-v1', MAX_PIECES = 24;
  L.VERSION = '1.5';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var MAJ = 'A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜ';
  function formater(s) { return esc(s).replace(new RegExp('([' + MAJ + '][' + MAJ + "'’\\-]+)", 'g'), '<b>$1</b>'); }
  function pourVoix(s) {
    return s.replace(new RegExp('[' + MAJ + ']{2,}[' + MAJ + "'’\\-]*", 'g'), function (m) { return m.toLowerCase(); })
      .replace(/\bled\b/g, 'lède').replace(/\+/g, ' plus ').replace(/−/g, ' moins ');
  }

  /* ---------- sauvegarde ---------- */
  function etatDefaut() { return { etoiles: {}, badges: {}, toutOuvert: false, libre: null, reglages: { voix: true, son: true, voixNom: null, vitesse: 0.95 } }; }
  function charger() {
    var e = etatDefaut();
    try {
      var s = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (s) {
        for (var k in s) e[k] = s[k];
        var r = etatDefaut().reglages;
        for (var k2 in r) if (e.reglages[k2] === undefined) e.reglages[k2] = r[k2];
      }
    } catch (er) {}
    L.etat = e;
  }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(L.etat)); } catch (er) {} }

  /* ---------- état du plateau ---------- */
  var cv, cx, W = 0, H = 0, C = 40, ox = 0, oy = 0, dpr = 1, grille = null;
  var B = { pieces: [], fils: [], biblio: [], mode: null, iNiv: -1, niv: null, etape: 0, mem: {}, fini: false,
    attente: false, res: { I: {}, IF: {}, court: false, piles: {} }, actifs: {}, court: false, next: 1, conseil: null };
  var drag = null, etincelles = [], fumees = [];
  var temps = 0, dernier = 0, ecran = 'accueil';
  var indice = { depuis: 0, actif: false };
  var dernSonnette = -9, dernAvert = -99;

  function pos(p) { if (p.dragX !== undefined) return { x: p.dragX, y: p.dragY }; return { x: ox + p.x * C, y: oy + p.y * C }; }
  function piece(id) { for (var i = 0; i < B.pieces.length; i++) if (B.pieces[i].id === id) return B.pieces[i]; return null; }
  function borne(key) {
    var k = key.split(':'), p = piece(k[0]); if (!p) return null;
    var T = L.types[p.type];
    for (var i = 0; i < T.bornes.length; i++) {
      var b = T.bornes[i];
      if (b.id === k[1]) { var q = pos(p); return { x: q.x + b.x * C, y: q.y + b.y * C, pol: b.pol, p: p }; }
    }
    return null;
  }
  function borneA(x, y, exclure) {
    var best = null, bd = 0.5 * C;
    B.pieces.forEach(function (p) {
      var T = L.types[p.type], q = pos(p);
      T.bornes.forEach(function (b) {
        var key = p.id + ':' + b.id; if (key === exclure) return;
        var dx = q.x + b.x * C - x, dy = q.y + b.y * C - y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < bd) { bd = d; best = { key: key, pol: b.pol, p: p }; }
      });
    });
    return best;
  }
  function pieceA(x, y) {
    for (var i = B.pieces.length - 1; i >= 0; i--) {
      var p = B.pieces[i], T = L.types[p.type], q = pos(p);
      if (x >= q.x && x <= q.x + T.w * C && y >= q.y && y <= q.y + T.h * C) return p;
    }
    return null;
  }
  function geo(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
    var my = Math.min(H - 6, Math.max(a.y, b.y) + 0.25 * C + d * 0.14);
    return [a, { x: a.x + dx * 0.2, y: my }, { x: a.x + dx * 0.8, y: my }, b];
  }
  function pt(g, t) {
    var u = 1 - t;
    return { x: u * u * u * g[0].x + 3 * u * u * t * g[1].x + 3 * u * t * t * g[2].x + t * t * t * g[3].x,
      y: u * u * u * g[0].y + 3 * u * u * t * g[1].y + 3 * u * t * t * g[2].y + t * t * t * g[3].y };
  }
  function echantillons(g, n) { var r = []; for (var i = 0; i <= n; i++) r.push(pt(g, i / n)); return r; }
  function filA(x, y) {
    var lim = (0.25 * C) * (0.25 * C);
    for (var i = B.fils.length - 1; i >= 0; i--) {
      var f = B.fils[i], a = borne(f.a), b = borne(f.b); if (!a || !b) continue;
      var s = echantillons(geo(a, b), 24);
      for (var k = 0; k < s.length; k++) { var dx = s[k].x - x, dy = s[k].y - y; if (dx * dx + dy * dy < lim) return f; }
    }
    return null;
  }
  function filsDe(key) { return B.fils.filter(function (f) { return f.a === key || f.b === key; }); }

  /* ---------- capteurs : soleil et aimant ---------- */
  var PORTEE_SOLEIL = 3.2, PORTEE_AIMANT = 2.4;
  function centre(p) { var T = L.types[p.type]; return { x: p.x + T.w / 2, y: p.y + T.h / 2 }; }
  function source(p, type, portee) {
    var a = centre(p), best = null, bd = portee;
    B.pieces.forEach(function (o) {
      if (o.type !== type) return;
      var b = centre(o), d = Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
      if (d <= bd) { bd = d; best = o; }
    });
    return best;
  }
  function majCapteurs() {
    B.pieces.forEach(function (p) {
      var T = L.types[p.type];
      if (T.solaire) p.lux = !!source(p, 'soleil', PORTEE_SOLEIL);
      if (T.auto === 'nuit') p.ferme = !source(p, 'soleil', PORTEE_SOLEIL);
      if (T.auto === 'aimant') p.ferme = !!source(p, 'aimant', PORTEE_AIMANT);
    });
  }

  /* ---------- fusibles : fondent si le courant dépasse leur calibre ---------- */
  function fusiblesFondent() {
    var change = false;
    B.pieces.forEach(function (p) {
      var T = L.types[p.type];
      if (T.role !== 'fusible' || p.grille) return;
      if (Math.abs(B.res.I[p.id] || 0) > T.calibre) {
        p.grille = true; change = true;
        L.son.court();
        direBulle("Pof ! Le fusible a fondu : il y a trop de courant. Il coupe le circuit pour protéger les fils. Remplace-le par un neuf.", true);
      }
    });
    return change;
  }

  /* ---------- calcul électrique ---------- */
  function calculer() {
    majCapteurs();
    B.res = L.resoudre(B.pieces, B.fils);
    for (var k = 0; k < 4 && fusiblesFondent(); k++) B.res = L.resoudre(B.pieces, B.fils);
    var nv = {};
    B.pieces.forEach(function (p) {
      var a = Math.abs(B.res.I[p.id] || 0) > SEUIL;
      if (a && !B.actifs[p.id] && L.types[p.type].role === 'charge') {
        if (p.type === 'sonnette') { L.son.sonnette(); dernSonnette = temps; } else L.son.allume();
      }
      nv[p.id] = a;
    });
    B.actifs = nv;
    if (B.res.court && !B.court) {
      L.son.court();
      if (temps - dernAvert > 8) { dernAvert = temps; direBulle("Attention, ça chauffe ! Le fil va directement du plus au moins de la pile. On ne fait jamais ça en vrai, et on ne touche jamais les prises de la maison !", true); }
    }
    B.court = B.res.court;
    verifier();
    if (B.mode === 'libre') sauverLibre();
  }

  function J() {
    var res = B.res;
    function de(type) { return B.pieces.filter(function (p) { return p.type === type; }); }
    function on(r, p) { return Math.abs(r.I[p.id] || 0) > SEUIL; }
    return {
      mem: B.mem, court: res.court,
      allume: function (type) { var l = de(type); return l.length > 0 && l.every(function (p) { return on(res, p); }); },
      eteint: function (type) { return de(type).every(function (p) { return !on(res, p); }); },
      courants: function (type) { return de(type).map(function (p) { return res.I[p.id] || 0; }); },
      nb: function (type) { return de(type).length; },
      fondu: function (type) { return de(type).some(function (p) { return p.grille; }); },
      intact: function (type) { var l = de(type); return l.length > 0 && l.every(function (p) { return !p.grille; }); },
      branche: function (type) {
        var l = de(type); return l.length > 0 && l.every(function (p) { return L.types[p.type].bornes.every(function (b) { return filsDe(p.id + ':' + b.id).length > 0; }); });
      },
      seul: function (ti, tc, autres) {
        return de(ti).some(function (s) {
          var f = {}; f[s.id] = true; var r1 = L.resoudre(B.pieces, B.fils, f);
          f[s.id] = false; var r0 = L.resoudre(B.pieces, B.fils, f);
          if (r1.court) return false;
          function cmd(t) { var l = de(t); return l.length > 0 && l.every(function (c) { return on(r1, c) && !on(r0, c); }); }
          return cmd(tc) && !autres.some(cmd);
        });
      },
      controle: function (ti, tc) {
        var ch = de(tc); if (!ch.length) return false;
        return de(ti).some(function (s) {
          var f = {}; f[s.id] = true; var r1 = L.resoudre(B.pieces, B.fils, f);
          f[s.id] = false; var r0 = L.resoudre(B.pieces, B.fils, f);
          if (r1.court) return false;
          return ch.every(function (c) { return on(r1, c) && !on(r0, c); });
        });
      }
    };
  }

  function verifier() {
    if (B.mode !== 'niveau' || B.fini || B.attente) return;
    var et = B.niv.etapes[B.etape], j = J();
    if (!B.court && et.test(j)) { B.attente = true; setTimeout(etapeReussie, 650); return; }
    if (et.conseil) {
      var c = et.conseil(j);
      if (c && c !== B.conseil) { B.conseil = c; direBulle(c, true); }
      if (!c) B.conseil = null;
    }
  }
  function etapeReussie() {
    B.attente = false;
    if (B.mode !== 'niveau' || B.fini) return;
    B.etape++; B.conseil = null;
    etincellesAutour();
    if (B.etape >= B.niv.etapes.length) { victoire(); return; }
    L.son.etape();
    afficherEtape(true);
    setTimeout(verifier, 1800);
  }

  /* ---------- bulle du robot ---------- */
  var bulleTemp = null;
  function direBulle(txt, temporaire) {
    var el = $('bulle');
    el.innerHTML = '<span class="etape">VOLT</span>' + formater(txt);
    el.className = 'bulle' + (temporaire ? ' alerte' : '');
    L.dire(pourVoix(txt));
    clearTimeout(bulleTemp);
    if (temporaire) bulleTemp = setTimeout(function () { afficherEtape(false); }, 7000);
  }
  function afficherEtape(parler) {
    var el = $('bulle');
    if (B.mode === 'libre') { el.className = 'bulle'; el.innerHTML = '<span class="etape">ATELIER LIBRE</span>Invente tes machines ! Prends les objets en bas.'; return; }
    if (B.mode !== 'niveau' || B.fini) return;
    var et = B.niv.etapes[B.etape], n = B.niv.etapes.length;
    el.className = 'bulle';
    el.innerHTML = '<span class="etape">MISSION ' + (B.iNiv + 1) + (n > 1 ? ' · ÉTAPE ' + (B.etape + 1) + '/' + n : '') + '</span>' + formater(et.texte);
    if (parler) setTimeout(function () { L.dire(pourVoix(et.texte)); }, 350);
    indice.depuis = temps; indice.actif = false;
  }

  /* ---------- bibliothèque ---------- */
  function construireBiblio() {
    var el = $('biblio'); el.innerHTML = '';
    if (!B.biblio.length) { el.innerHTML = '<div class="biblio-vide">Pas d\'objet à prendre pour cette mission</div>'; return; }
    B.biblio.forEach(function (it) { it.el = null; });
    var larg = window.innerWidth <= 900 ? 98 : 114, par = Math.max(3, Math.floor((el.clientWidth - 30) / larg));
    var liste = B.biblio;
    if (B.biblio.length > par) {
      par = Math.max(2, Math.floor((el.clientWidth - 30 - 70) / larg));
      var nbp = Math.ceil(B.biblio.length / par);
      B.page = (B.page || 0) % nbp;
      liste = B.biblio.slice(B.page * par, B.page * par + par);
    }
    liste.forEach(function (it) {
      var d = document.createElement('div'); d.className = 'objet';
      d.appendChild(L.icone(it.type, 86, 52));
      var s = document.createElement('span'); s.textContent = L.types[it.type].nom; d.appendChild(s);
      var nb = document.createElement('div'); nb.className = 'nb'; d.appendChild(nb);
      it.el = d; it.elNb = nb;
      el.appendChild(d);
      brancher(d, function (x, y) {
        if (it.n === 0) { L.son.refus(); drag = null; return; }
        drag = { kind: 'neuf', item: it, x: x, y: y };
        L.son.blip();
        if (!L.occupe()) L.dire(L.types[it.type].voix);
      });
    });
    if (liste !== B.biblio) {
      var pg = document.createElement('button'); pg.className = 'page-biblio'; pg.innerHTML = '▶';
      pg.addEventListener('click', function () { L.son.clic(); B.page = (B.page || 0) + 1; construireBiblio(); });
      el.appendChild(pg);
    }
    majBiblio();
  }
  function majBiblio() {
    B.biblio.forEach(function (it) {
      if (!it.el) return;
      it.el.className = 'objet' + (it.n === 0 ? ' vide' : '') + (indice.actif && besoin(it) ? ' indice' : '');
      it.elNb.style.display = it.n === Infinity ? 'none' : 'block';
      it.elNb.textContent = it.n;
    });
  }
  function besoin(it) { return B.mode === 'niveau' && !it.leurre && it.n > 0; }

  /* ---------- placement ---------- */
  function placeLibre(x, y, T, soi) {
    if (x < 0 || y < 0 || x + T.w > COLS || y + T.h > ROWS) return false;
    for (var i = 0; i < B.pieces.length; i++) {
      var o = B.pieces[i]; if (o === soi) continue;
      var U = L.types[o.type];
      if (x < o.x + U.w && x + T.w > o.x && y < o.y + U.h && y + T.h > o.y) return false;
    }
    return true;
  }
  function trouverPlace(cx0, cy0, T, soi) {
    cx0 = Math.max(0, Math.min(COLS - T.w, cx0)); cy0 = Math.max(0, Math.min(ROWS - T.h, cy0));
    if (placeLibre(cx0, cy0, T, soi)) return { x: cx0, y: cy0 };
    var best = null, bd = 1e9;
    for (var r = 1; r <= 4; r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        var x = cx0 + dx, y = cy0 + dy, d = dx * dx + dy * dy;
        if (d < bd && placeLibre(x, y, T, soi)) { bd = d; best = { x: x, y: y }; }
      }
      if (best) return best;
    }
    return null;
  }
  function retirer(p) {
    var pre = p.id + ':';
    B.fils = B.fils.filter(function (f) { return f.a.indexOf(pre) !== 0 && f.b.indexOf(pre) !== 0; });
    B.pieces.splice(B.pieces.indexOf(p), 1);
    var it = null;
    B.biblio.forEach(function (b) { if (b.type === p.type) it = b; });
    if (it && it.n !== Infinity) it.n++;
    majBiblio();
  }

  /* ---------- toucher ---------- */
  function coords(e) {
    var t = e.changedTouches ? e.changedTouches[0] : e, r = cv.getBoundingClientRect();
    return { x: t.clientX - r.left, y: t.clientY - r.top };
  }
  function brancher(el, surDebut) {
    function start(e) {
      if (e.touches && e.touches.length > 1) return;
      if (drag) return;
      e.preventDefault();
      L.son.debloquer();
      indice.depuis = temps; if (indice.actif) { indice.actif = false; majBiblio(); }
      var c = coords(e);
      surDebut(c.x, c.y);
      var tactile = e.type === 'touchstart';
      function mv(ev) { ev.preventDefault(); var c2 = coords(ev); bouge(c2.x, c2.y); }
      function up(ev) {
        document.removeEventListener(tactile ? 'touchmove' : 'mousemove', mv);
        document.removeEventListener(tactile ? 'touchend' : 'mouseup', up);
        if (tactile) document.removeEventListener('touchcancel', up);
        var c3 = coords(ev); fin(c3.x, c3.y);
      }
      if (tactile) {
        document.addEventListener('touchmove', mv, { passive: false });
        document.addEventListener('touchend', up); document.addEventListener('touchcancel', up);
      } else { document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); }
    }
    el.addEventListener('touchstart', start, { passive: false });
    el.addEventListener('mousedown', start);
  }

  function debutPlateau(x, y) {
    var b = borneA(x, y);
    if (b) { drag = { kind: 'fil', de: b.key, x: x, y: y }; L.son.blip(); return; }
    var p = pieceA(x, y);
    if (p) {
      var q = pos(p);
      drag = { kind: 'piece', p: p, x0: x, y0: y, dx: x - q.x, dy: y - q.y, bouge: false };
      if (L.types[p.type].poussoir) { p.ferme = true; drag.presse = true; L.son.clic(); calculer(); }
      return;
    }
    var f = filA(x, y);
    if (f) { drag = { kind: 'coupe', f: f, x0: x, y0: y }; return; }
    drag = null;
  }
  function bouge(x, y) {
    if (!drag) return;
    drag.x = x; drag.y = y;
    var biblio = $('biblio');
    if (drag.kind === 'piece') {
      var d = Math.sqrt(Math.pow(x - drag.x0, 2) + Math.pow(y - drag.y0, 2));
      if (!drag.bouge && d > 0.3 * C) {
        if (drag.p.fixe) { if (!drag.refuse) { drag.refuse = true; L.son.refus(); } return; }
        drag.bouge = true;
        if (drag.presse) { drag.p.ferme = false; drag.presse = false; calculer(); }
      }
      if (drag.bouge) {
        drag.p.dragX = x - drag.dx; drag.p.dragY = y - drag.dy;
        drag.surBiblio = y > H;
        biblio.className = 'biblio' + (drag.surBiblio ? ' retour' : '');
      }
    }
  }
  function fin(x, y) {
    if (!drag) return;
    var d = drag; drag = null;
    $('biblio').className = 'biblio';
    if (d.kind === 'fil') {
      var b = borneA(x, y, d.de);
      if (b) {
        var existe = B.fils.some(function (f) { return (f.a === d.de && f.b === b.key) || (f.b === d.de && f.a === b.key); });
        var memePiece = d.de.split(':')[0] === b.key.split(':')[0];
        if (!existe) {
          B.fils.push({ id: 'f' + (B.next++), a: d.de, b: b.key, c: couleurFil(d.de, b.key) });
          L.son.fil(); var q = borne(b.key); etincelle(q.x, q.y, 10, memePiece ? L.K.orange : L.K.jaune);
          calculer();
        } else L.son.refus();
      }
      return;
    }
    if (d.kind === 'piece') {
      var p = d.p, T = L.types[p.type];
      if (d.bouge) {
        if (d.surBiblio && !p.fixe) { retirer(p); L.son.pose(); }
        else {
          var pl = trouverPlace(Math.round((p.dragX - ox) / C), Math.round((p.dragY - oy) / C), T, p);
          if (pl) { p.x = pl.x; p.y = pl.y; L.son.pose(); } else L.son.refus();
        }
        delete p.dragX; delete p.dragY;
        calculer();
      } else if (T.auto) { if (!L.occupe()) L.dire(T.voix); }
      else if (T.poussoir) { p.ferme = false; calculer(); }
      else if (T.role === 'inter') { p.ferme = !p.ferme; L.son.clic(); calculer(); }
      else if (!L.occupe()) L.dire(T.voix);
      return;
    }
    if (d.kind === 'coupe') {
      if (Math.abs(x - d.x0) + Math.abs(y - d.y0) < 0.4 * C) {
        var i = B.fils.indexOf(d.f);
        if (i >= 0) { B.fils.splice(i, 1); L.son.coupe(); etincelle(x, y, 12, L.K.cyan); calculer(); }
      }
      return;
    }
    if (d.kind === 'neuf') {
      if (y < H - 0.1 * C && y > 0) {
        var it = d.item, U = L.types[it.type];
        if (B.pieces.length >= MAX_PIECES) { L.son.refus(); return; }
        var pl2 = trouverPlace(Math.round((x - U.w * C / 2 - ox) / C), Math.round((y - U.h * C / 2 - oy) / C), U, null);
        if (!pl2) { L.son.refus(); return; }
        B.pieces.push({ id: 'p' + (B.next++), type: it.type, x: pl2.x, y: pl2.y, ferme: false });
        if (it.n !== Infinity) it.n--;
        majBiblio(); L.son.pose(); calculer();
      }
    }
  }
  function couleurFil(a, b) {
    var pa = borne(a).pol, pb = borne(b).pol;
    if (pa) return pa === '+' ? 'r' : 'b';
    if (pb) return pb === '+' ? 'r' : 'b';
    var l = filsDe(a); if (l.length) return l[0].c;
    l = filsDe(b); if (l.length) return l[0].c;
    return 'r';
  }

  /* ---------- particules ---------- */
  function etincelle(x, y, n, col) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (0.6 + Math.random()) * C * 2.2;
      etincelles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.5 + Math.random() * 0.3, col: col });
    }
  }
  function etincellesAutour() {
    B.pieces.forEach(function (p) { if (B.actifs[p.id]) { var q = pos(p), T = L.types[p.type]; etincelle(q.x + T.w * C / 2, q.y + T.h * C / 2, 14, L.K.jaune); } });
  }

  /* ---------- animation ---------- */
  function animer(dt) {
    var sonne = false;
    B.pieces.forEach(function (p) {
      var I = B.res.I[p.id] || 0, a = Math.abs(I) > SEUIL;
      if (p.type === 'ventilateur' && a) p.ang = (p.ang || 0) + Math.min(1.6, Math.abs(I)) * dt * 14;
      if (p.type === 'moteur' && a) p.ang = (p.ang || 0) + Math.max(-1.6, Math.min(1.6, I)) * dt * 8;
      if (p.type === 'sonnette' && a) sonne = true;
      if (p.type === 'voiture' && a) { var v = Math.max(-1.6, Math.min(1.6, I)); p.ang = (p.ang || 0) + v * dt * 9; p.route = (p.route || 0) + v * dt * 2.2; }
      if (B.res.piles[p.id] && Math.random() < dt * 9) {
        var q = pos(p);
        fumees.push({ x: q.x + (0.6 + Math.random() * 1.8) * C, y: q.y + 0.2 * C, r: 0.12 * C, vie: 1.4 });
      }
    });
    if (sonne && temps - dernSonnette > 1.5) { dernSonnette = temps; L.son.sonnette(); }
    etincelles = etincelles.filter(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += C * 4 * dt; s.vie -= dt; return s.vie > 0; });
    fumees = fumees.filter(function (f) { f.y -= C * 0.9 * dt; f.r += C * 0.25 * dt; f.vie -= dt; return f.vie > 0; });
    if (B.mode === 'niveau' && !B.fini && !indice.actif && temps - indice.depuis > 25) montrerIndice(false);
  }
  function montrerIndice(parler) {
    indice.actif = true; indice.depuis = temps; majBiblio();
    if (parler && B.mode === 'niveau' && !B.fini) {
      var et = B.niv.etapes[B.etape];
      // mode réparateur : d'abord la zone où chercher, puis l'action à faire
      if (et.zone && B.zoneVue !== B.etape) { B.zoneVue = B.etape; direBulle(et.zone, true); }
      else direBulle(et.aide || et.texte, true);
    }
  }

  /* ---------- dessin du plateau ---------- */
  function preparerGrille() {
    grille = document.createElement('canvas');
    grille.width = Math.max(1, Math.round(W * dpr)); grille.height = Math.max(1, Math.round(H * dpr));
    var g = grille.getContext('2d'); g.scale(dpr, dpr);
    var bw = COLS * C, bh = ROWS * C;
    L.rr(g, ox - 8, oy - 8, bw + 16, bh + 16, 18);
    var gr = g.createLinearGradient(0, oy, 0, oy + bh); gr.addColorStop(0, '#0C1838'); gr.addColorStop(1, '#081028');
    g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(34,228,255,0.4)'; g.stroke();
    g.strokeStyle = 'rgba(34,228,255,0.07)'; g.lineWidth = 1;
    for (var i = 1; i < COLS; i++) { g.beginPath(); g.moveTo(ox + i * C + 0.5, oy); g.lineTo(ox + i * C + 0.5, oy + bh); g.stroke(); }
    for (var j = 1; j < ROWS; j++) { g.beginPath(); g.moveTo(ox, oy + j * C + 0.5); g.lineTo(ox + bw, oy + j * C + 0.5); g.stroke(); }
    g.fillStyle = 'rgba(34,228,255,0.35)';
    for (i = 0; i <= COLS; i++) for (j = 0; j <= ROWS; j++) { g.beginPath(); g.arc(ox + i * C, oy + j * C, 1.6, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = L.K.cyan; g.lineWidth = 3;
    [[ox - 8, oy - 8, 1, 1], [ox + bw + 8, oy - 8, -1, 1], [ox - 8, oy + bh + 8, 1, -1], [ox + bw + 8, oy + bh + 8, -1, -1]].forEach(function (k) {
      g.beginPath(); g.moveTo(k[0], k[1] + k[3] * 28); g.lineTo(k[0], k[1]); g.lineTo(k[0] + k[2] * 28, k[1]); g.stroke();
    });
  }
  function etatPiece(p) {
    var I = B.res.I[p.id] || 0, a = Math.abs(I) > SEUIL;
    return { I: I, actif: a, lum: a ? Math.min(1.6, Math.abs(I)) : 0, court: !!B.res.piles[p.id] };
  }
  function dessinerFil(c, f, a, b, I) {
    var g = geo(a, b), s = echantillons(g, 26), col = f.c === 'r' ? L.K.plus : L.K.moins, clair = f.c === 'r' ? '#FFB8BF' : '#B8D4FF';
    function chemin() { c.beginPath(); c.moveTo(s[0].x, s[0].y); for (var i = 1; i < s.length; i++) c.lineTo(s[i].x, s[i].y); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    var passe = Math.abs(I) > SEUIL * 0.5;
    if (passe) { chemin(); c.strokeStyle = f.c === 'r' ? 'rgba(255,77,94,0.3)' : 'rgba(61,139,255,0.3)'; c.lineWidth = 0.38 * C; c.stroke(); }
    chemin(); c.strokeStyle = '#03060F'; c.lineWidth = 0.2 * C; c.stroke();
    chemin(); c.strokeStyle = col; c.lineWidth = 0.13 * C; c.stroke();
    chemin(); c.strokeStyle = clair; c.lineWidth = 0.035 * C; c.globalAlpha = 0.7; c.stroke(); c.globalAlpha = 1;
    if (passe) {
      var cum = [0], i;
      for (i = 1; i < s.length; i++) cum.push(cum[i - 1] + Math.sqrt(Math.pow(s[i].x - s[i - 1].x, 2) + Math.pow(s[i].y - s[i - 1].y, 2)));
      var Lt = cum[cum.length - 1], esp = 0.55 * C, dec = (temps * C * 1.8 * Math.max(0.35, Math.min(1.5, Math.abs(I)))) % esp;
      c.fillStyle = '#FFF6B0';
      for (var d = dec; d < Lt; d += esp) {
        var dd = I > 0 ? d : Lt - d, k = 1;
        while (k < cum.length - 1 && cum[k] < dd) k++;
        var u = (dd - cum[k - 1]) / Math.max(0.001, cum[k] - cum[k - 1]);
        var px = s[k - 1].x + (s[k].x - s[k - 1].x) * u, py = s[k - 1].y + (s[k].y - s[k - 1].y) * u;
        c.beginPath(); c.arc(px, py, 0.065 * C, 0, Math.PI * 2); c.fill();
      }
    }
  }
  function dessiner() {
    var c = cx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    if (grille) c.drawImage(grille, 0, 0, W, H);
    // socles des pièces fixes
    B.pieces.forEach(function (p) {
      if (!p.fixe) return;
      var q = pos(p), T = L.types[p.type];
      L.rr(c, q.x - 0.06 * C, q.y - 0.06 * C, T.w * C + 0.12 * C, T.h * C + 0.12 * C, 0.2 * C);
      c.fillStyle = 'rgba(34,228,255,0.05)'; c.fill();
      if (c.setLineDash) c.setLineDash([6, 6]);
      c.strokeStyle = 'rgba(34,228,255,0.3)'; c.lineWidth = 1.5; c.stroke();
      if (c.setLineDash) c.setLineDash([]);
    });
    // pièces (celle qu'on déplace en dernier)
    var enDrag = drag && drag.kind === 'piece' && drag.bouge ? drag.p : null;
    B.pieces.forEach(function (p) { if (p !== enDrag) { var q = pos(p); L.dessinerPiece(c, p, q.x, q.y, C, etatPiece(p), temps); } });
    // rayons du soleil, ondes de l'aimant
    B.pieces.forEach(function (p) {
      var T = L.types[p.type], src = null, sol = false;
      if (T.solaire || T.auto === 'nuit') { src = source(p, 'soleil', PORTEE_SOLEIL); sol = true; }
      else if (T.auto === 'aimant') src = source(p, 'aimant', PORTEE_AIMANT);
      if (!src || p === enDrag || src === enDrag) return;
      var a = centre(src), b = centre(p);
      var ax = ox + a.x * C, ay = oy + a.y * C, bx = ox + b.x * C, by = oy + b.y * C;
      c.save();
      if (sol) {
        var ang = Math.atan2(by - ay, bx - ax), d = Math.sqrt(Math.pow(bx - ax, 2) + Math.pow(by - ay, 2));
        c.translate(ax, ay); c.rotate(ang);
        var g = c.createLinearGradient(0, 0, d, 0); g.addColorStop(0, 'rgba(255,228,92,0.45)'); g.addColorStop(1, 'rgba(255,228,92,0.05)');
        c.beginPath(); c.moveTo(0.3 * C, -0.15 * C); c.lineTo(d, -0.6 * C); c.lineTo(d, 0.6 * C); c.lineTo(0.3 * C, 0.15 * C); c.closePath();
        c.fillStyle = g; c.fill();
      } else {
        var ph = (temps * 1.2) % 1;
        for (var k = 0; k < 3; k++) {
          var u = (ph + k / 3) % 1;
          c.globalAlpha = 0.7 * (1 - u);
          c.beginPath(); c.arc(ax + (bx - ax) * u, ay + (by - ay) * u, (0.15 + 0.3 * u) * C, 0, Math.PI * 2);
          c.strokeStyle = L.K.mag; c.lineWidth = 2; c.stroke();
        }
      }
      c.restore();
    });
    // fils
    B.fils.forEach(function (f) { var a = borne(f.a), b = borne(f.b); if (a && b) dessinerFil(c, f, a, b, B.res.IF[f.id] || 0); });
    // bornes
    var clign = (temps % 1.1) < 0.75;
    var cibleFil = drag && drag.kind === 'fil' ? borneA(drag.x, drag.y, drag.de) : null;
    B.pieces.forEach(function (p) {
      if (p === enDrag) return;
      var q = pos(p), T = L.types[p.type];
      T.bornes.forEach(function (b) {
        var key = p.id + ':' + b.id, hl = false;
        if (drag && drag.kind === 'fil') hl = key !== drag.de && (clign || (cibleFil && cibleFil.key === key));
        else if (indice.actif && clign && !filsDe(key).length) hl = true;
        L.borne(c, q.x + b.x * C, q.y + b.y * C, C, b.pol, hl);
      });
    });
    // fil en cours
    if (drag && drag.kind === 'fil') {
      var a = borne(drag.de);
      if (a) {
        var bb = cibleFil ? borne(cibleFil.key) : { x: drag.x, y: drag.y };
        dessinerFil(c, { c: couleurFil(drag.de, cibleFil ? cibleFil.key : drag.de) }, a, bb, 0);
        c.beginPath(); c.arc(bb.x, bb.y, 0.14 * C, 0, Math.PI * 2); c.fillStyle = L.K.jaune; c.fill();
      }
    }
    // pièce déplacée / nouvelle pièce
    if (enDrag) {
      var T = L.types[enDrag.type], q = pos(enDrag);
      cadreCible(c, Math.round((q.x - ox) / C), Math.round((q.y - oy) / C), T, enDrag);
      c.globalAlpha = drag.surBiblio ? 0.45 : 0.9;
      L.dessinerPiece(c, enDrag, q.x, q.y, C, etatPiece(enDrag), temps);
      T.bornes.forEach(function (b) { L.borne(c, q.x + b.x * C, q.y + b.y * C, C, b.pol, false); });
      c.globalAlpha = 1;
    }
    if (drag && drag.kind === 'neuf' && drag.y < H) {
      var U = L.types[drag.item.type], nx = drag.x - U.w * C / 2, ny = drag.y - U.h * C / 2;
      cadreCible(c, Math.round((nx - ox) / C), Math.round((ny - oy) / C), U, null);
      c.globalAlpha = 0.9;
      L.dessinerPiece(c, { type: drag.item.type, ang: 0 }, nx, ny, C, null, temps);
      U.bornes.forEach(function (b) { L.borne(c, nx + b.x * C, ny + b.y * C, C, b.pol, false); });
      c.globalAlpha = 1;
    }
    // fumée et étincelles
    fumees.forEach(function (f) { c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fillStyle = 'rgba(150,160,180,' + (0.4 * f.vie / 1.4) + ')'; c.fill(); });
    etincelles.forEach(function (s) { c.globalAlpha = Math.min(1, s.vie * 2); c.fillStyle = s.col; c.fillRect(s.x - 2, s.y - 2, 4, 4); });
    c.globalAlpha = 1;
    // alerte court-circuit
    if (B.court && (temps % 0.8) < 0.55) {
      var txt = '⚠ COURT-CIRCUIT : ÇA CHAUFFE !';
      c.font = 'bold ' + Math.round(0.36 * C) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var tw = c.measureText(txt).width + 0.8 * C;
      L.rr(c, W / 2 - tw / 2, oy + 0.15 * C, tw, 0.6 * C, 0.3 * C); c.fillStyle = 'rgba(200,30,40,0.9)'; c.fill();
      c.fillStyle = '#fff'; c.fillText(txt, W / 2, oy + 0.46 * C);
    }
  }
  function cadreCible(c, gx, gy, T, soi) {
    var pl = trouverPlace(gx, gy, T, soi);
    if (!pl) return;
    L.rr(c, ox + pl.x * C, oy + pl.y * C, T.w * C, T.h * C, 0.15 * C);
    c.fillStyle = 'rgba(61,255,154,0.08)'; c.fill();
    c.strokeStyle = 'rgba(61,255,154,0.6)'; c.lineWidth = 2; c.stroke();
  }

  function redimensionner() {
    var z = $('zone'); if (!z || !cv) return;
    W = z.clientWidth; H = z.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    C = Math.floor(Math.min((W - 24) / COLS, (H - 20) / ROWS));
    ox = Math.floor((W - COLS * C) / 2); oy = Math.floor((H - ROWS * C) / 2);
    preparerGrille();
  }

  /* ---------- robot (canevas) ---------- */
  function dessinerRobot(cnv, taille) {
    if (!cnv) return;
    var r = Math.min(2, window.devicePixelRatio || 1);
    if (cnv.width !== Math.round(taille * r)) { cnv.width = Math.round(taille * r); cnv.height = Math.round(taille * r); cnv.style.width = taille + 'px'; cnv.style.height = taille + 'px'; }
    var c = cnv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, taille, taille);
    L.robot(c, taille / 2, taille * 0.56, taille * 0.92, temps, L.parle);
  }

  function boucle(ts) {
    var tt = ts / 1000, dt = Math.min(0.05, Math.max(0, tt - (dernier || tt)));
    dernier = tt; temps += dt;
    if (ecran === 'jeu') { animer(dt); dessiner(); dessinerRobot($('robot-jeu'), 60); }
    else if (ecran === 'accueil') dessinerRobot($('robot-accueil'), 130);
    requestAnimationFrame(boucle);
  }

  /* ---------- écrans ---------- */
  function aller(nom) {
    ecran = nom;
    ['accueil', 'jeu'].forEach(function (n) { $('ecran-' + n).className = 'ecran' + (n === nom ? ' actif' : '') + (n === 'accueil' ? ' defile' : ''); });
    if (nom === 'jeu') redimensionner();
    if (nom === 'accueil') majAccueil();
  }
  function niveauOuvert(i) { return L.etat.toutOuvert || i === 0 || !!L.etat.etoiles[L.niveaux[i - 1].id]; }
  function libreOuvert() { return L.etat.toutOuvert || !!L.etat.etoiles['1-2']; }

  function majAccueil() {
    $('nb-etoiles').textContent = Object.keys(L.etat.etoiles).length + ' / ' + L.niveaux.length;
    var h = '';
    L.chapitres.forEach(function (ch, ci) {
      h += '<div class="chapitre"><div class="ch-emo">' + ch.emo + '</div><div class="ch-nom">' + ch.nom + '</div><div class="ch-niveaux">';
      L.niveaux.forEach(function (n, i) {
        if (n.chap !== ci) return;
        var fait = !!L.etat.etoiles[n.id], ouvert = niveauOuvert(i);
        h += '<button class="niv ' + (fait ? 'fait' : (ouvert ? 'ouvert' : 'verrou')) + '" data-i="' + i + '">' + (fait ? '★' : (ouvert ? (i + 1) : '🔒')) + '</button>';
      });
      h += '</div></div>';
    });
    L.bientot.forEach(function (ch) {
      h += '<div class="chapitre bientot"><div class="ch-emo">' + ch.emo + '</div><div class="ch-nom">' + ch.nom + '</div><div class="ch-idee">BIENTÔT<br>' + esc(ch.idee) + '</div></div>';
    });
    $('chapitres').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('.niv'), function (bt) {
      bt.addEventListener('click', function () {
        L.son.debloquer();
        var i = +bt.getAttribute('data-i');
        if (niveauOuvert(i)) lancerNiveau(i);
        else { L.son.refus(); L.dire("Termine d'abord la mission d'avant !"); }
      });
    });
    $('btn-libre').className = 'btn-libre' + (libreOuvert() ? '' : ' verrou');
    var b = '';
    L.chapitres.forEach(function (ch, ci) {
      var ok = !!L.etat.badges[ci];
      b += '<div class="badge' + (ok ? '' : ' verrou') + '"><div class="hex"><span>' + ch.emo + '</span></div>' + esc(ch.badge) + '</div>';
    });
    $('badges').innerHTML = b;
  }

  function preparerPlateau() {
    drag = null; etincelles = []; fumees = [];
    B.actifs = {}; B.court = false; B.fini = false; B.attente = false; B.conseil = null; B.mem = {}; B.etape = 0; B.zoneVue = -1;
    indice.actif = false; indice.depuis = temps;
  }
  function lancerNiveau(i) {
    var n = L.niveaux[i];
    preparerPlateau();
    B.mode = 'niveau'; B.iNiv = i; B.niv = n; B.next = 1;
    B.pieces = n.pieces.map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, fixe: !!p.fixe, ferme: false, grille: !!p.grille }; });
    B.fils = (n.fils || []).map(function (f) { return { id: 'f' + (B.next++), a: f.a, b: f.b, c: f.c }; });
    B.biblio = n.biblio.map(function (b) { return { type: b.type, n: b.n, leurre: !!b.leurre }; });
    $('btn-effacer').className = 'rond cache';
    $('btn-aide').className = 'rond';
    aller('jeu');
    construireBiblio();
    majCapteurs();
    B.res = L.resoudre(B.pieces, B.fils); B.actifs = {};
    B.pieces.forEach(function (p) { B.actifs[p.id] = Math.abs(B.res.I[p.id] || 0) > SEUIL; });
    afficherEtape(false);
    L.dire(pourVoix('Mission ' + (i + 1) + ' : ' + n.titre + '. ' + n.etapes[0].texte));
  }
  function lancerLibre() {
    preparerPlateau();
    B.mode = 'libre'; B.niv = null; B.iNiv = -1;
    var s = L.etat.libre;
    B.pieces = s ? s.pieces.map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, ferme: L.types[p.type].poussoir ? false : !!p.ferme }; }) : [];
    B.fils = s ? s.fils.map(function (f) { return { id: f.id, a: f.a, b: f.b, c: f.c }; }) : [];
    B.next = s ? s.next : 1;
    B.biblio = L.ordreTypes.map(function (t) { return { type: t, n: Infinity }; }); B.page = 0;
    $('btn-effacer').className = 'rond';
    $('btn-aide').className = 'rond cache';
    aller('jeu');
    construireBiblio();
    calculer();
    afficherEtape(false);
    L.dire('Atelier libre ! Invente tes machines.');
  }
  function sauverLibre() {
    L.etat.libre = {
      pieces: B.pieces.map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, ferme: !!p.ferme }; }),
      fils: B.fils.map(function (f) { return { id: f.id, a: f.a, b: f.b, c: f.c }; }), next: B.next };
    sauver();
  }

  function victoire() {
    B.fini = true;
    var n = B.niv, neuf = !L.etat.etoiles[n.id];
    L.etat.etoiles[n.id] = true;
    var badge = null;
    var tous = L.niveaux.filter(function (m) { return m.chap === n.chap; }).every(function (m) { return L.etat.etoiles[m.id]; });
    if (tous && !L.etat.badges[n.chap]) { L.etat.badges[n.chap] = true; badge = L.chapitres[n.chap]; }
    sauver();
    L.son.victoire();
    etincellesAutour();
    var suivant = B.iNiv + 1 < L.niveaux.length ? B.iNiv + 1 : -1;
    var html = '<div class="etoile-gagne">⭐</div><h2>MISSION RÉUSSIE !</h2><p>' + esc(n.fin) + '</p>';
    if (badge) html += '<div class="badge grand"><div class="hex"><span>' + badge.emo + '</span></div></div><p class="gros">Nouveau badge : <b>' + esc(badge.badge) + '</b> !</p>';
    var parole = 'Mission réussie ! ' + n.fin + (badge ? ' Tu gagnes le badge ' + badge.badge + ' !' : '');
    if (n.id === '1-2' && neuf) { html += '<p class="gros">🛠️ L\'atelier libre est ouvert !</p>'; parole += " L'atelier libre est ouvert !"; }
    var boutons = [];
    if (suivant >= 0) boutons.push({ txt: 'Mission suivante ▶', cls: 'cyan', fn: function () { lancerNiveau(suivant); } });
    else boutons.push({ txt: '🛠️ Atelier libre', cls: 'cyan', fn: lancerLibre });
    boutons.push({ txt: '↻ Rejouer', fn: function () { lancerNiveau(B.iNiv); } });
    boutons.push({ txt: '⌂ Menu', fn: function () { aller('accueil'); } });
    setTimeout(function () { boite(html, boutons); L.dire(parole); confettis(); }, 700);
  }

  /* ---------- fenêtres ---------- */
  function boite(html, boutons, classe) {
    var b = $('boite');
    b.className = 'boite defile' + (classe ? ' ' + classe : '');
    b.innerHTML = html + '<div class="boutons-boite"></div>';
    var zone = b.querySelector('.boutons-boite');
    (boutons || []).forEach(function (bt) {
      var e = document.createElement('button');
      e.className = 'btn-boite' + (bt.cls ? ' ' + bt.cls : ''); e.innerHTML = bt.txt;
      e.addEventListener('click', function () { L.son.clic(); if (!bt.garder) fermer(); if (bt.fn) bt.fn(); });
      zone.appendChild(e);
    });
    $('overlay').className = 'overlay';
  }
  function fermer() { $('overlay').className = 'overlay cache'; }
  function confettis() {
    var cols = [L.K.cyan, L.K.mag, L.K.jaune, L.K.vert];
    for (var i = 0; i < 40; i++) {
      var d = document.createElement('div'); d.className = 'confetti';
      d.style.left = (Math.random() * 100) + 'vw'; d.style.background = cols[i % 4];
      d.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(d);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3800); })(d);
    }
  }

  /* ---------- espace parents ---------- */
  function parents() {
    var r = L.etat.reglages, voix = L.voixFr();
    var opts = '<option value="">🤖 Voix de Volt (enregistrée)</option>' +
      '<option value="__auto__"' + (r.voixNom === '__auto__' ? ' selected' : '') + '>Voix de l\'iPad (la meilleure trouvée)</option>' + voix.map(function (v) {
      return '<option value="' + esc(v.name) + '"' + (r.voixNom === v.name ? ' selected' : '') + '>' + esc(v.name) + '</option>';
    }).join('');
    var html = '<h2>ESPACE PARENTS</h2>' +
      '<div class="ligne"><button class="btn-boite" id="p-voix">Voix : ' + (r.voix ? 'OUI' : 'NON') + '</button>' +
      '<button class="btn-boite" id="p-son">Sons : ' + (r.son ? 'OUI' : 'NON') + '</button></div>' +
      '<select class="choix-voix" id="p-voixnom">' + opts + '</select>' +
      '<div class="ligne"><button class="btn-boite" id="p-lent">Plus lent</button><button class="btn-boite cyan" id="p-test">Tester</button><button class="btn-boite" id="p-vite">Plus vite</button></div>' +
      '<p class="petit">Vitesse : ' + r.vitesse.toFixed(2) + '. La voix de Volt est enregistrée dans le jeu (marche sans internet). Les voix de l\'iPad servent de secours si une phrase manque.</p>' +
      '<div class="ligne"><button class="btn-boite" id="p-ouvrir">' + (L.etat.toutOuvert ? 'Missions : toutes ouvertes' : 'Ouvrir toutes les missions') + '</button>' +
      '<button class="btn-boite rouge" id="p-effacer">Effacer la progression</button></div>' +
      '<p class="petit">Le Labo de Gabriel, version ' + L.VERSION + '. Les progrès sont gardés dans cet appareil.</p>';
    boite(html, [{ txt: 'Fermer', cls: 'cyan', fn: majAccueil }]);
    $('p-voix').onclick = function () { r.voix = !r.voix; sauver(); parents(); };
    $('p-son').onclick = function () { r.son = !r.son; sauver(); parents(); };
    $('p-voixnom').onchange = function () { r.voixNom = this.value || null; sauver(); L.dire('Bonjour Gabriel le Professionnel !'); };
    $('p-lent').onclick = function () { r.vitesse = Math.max(0.6, r.vitesse - 0.1); sauver(); parents(); L.dire('Comme ça ?'); };
    $('p-vite').onclick = function () { r.vitesse = Math.min(1.4, r.vitesse + 0.1); sauver(); parents(); L.dire('Comme ça ?'); };
    $('p-test').onclick = function () { L.dire('Bonjour Gabriel le Professionnel ! Prêt pour une mission ?'); };
    $('p-ouvrir').onclick = function () { L.etat.toutOuvert = !L.etat.toutOuvert; sauver(); parents(); };
    $('p-effacer').onclick = function () {
      boite('<h2>EFFACER ?</h2><p>Toutes les étoiles, badges et l\'atelier libre seront effacés.</p>', [
        { txt: 'Oui, effacer', cls: 'rouge', fn: function () { var reg = L.etat.reglages; L.etat = etatDefaut(); L.etat.reglages = reg; sauver(); majAccueil(); } },
        { txt: 'Non', cls: 'cyan', fn: parents }]);
    };
  }

  /* ---------- démarrage ---------- */
  L.init = function () {
    charger();
    cv = $('plateau'); cx = cv.getContext('2d');
    brancher(cv, debutPlateau);
    $('btn-libre').addEventListener('click', function () {
      L.son.debloquer();
      if (libreOuvert()) lancerLibre();
      else { L.son.refus(); L.dire("Termine la mission 2 pour ouvrir l'atelier libre !"); }
    });
    $('btn-menu').addEventListener('click', function () { L.son.clic(); L.taire(); aller('accueil'); });
    $('btn-redire').addEventListener('click', function () {
      L.son.debloquer();
      if (B.mode === 'niveau' && !B.fini) { afficherEtape(false); L.dire(pourVoix(B.niv.etapes[B.etape].texte)); }
      else L.dire('Invente tes machines ! Prends les objets en bas, et relie-les avec des fils.');
    });
    $('btn-aide').addEventListener('click', function () { L.son.debloquer(); montrerIndice(true); });
    $('btn-effacer').addEventListener('click', function () {
      boite('<h2>TOUT EFFACER ?</h2><p>La table de l\'atelier libre sera vidée.</p>', [
        { txt: 'Oui', cls: 'rouge', fn: function () { B.pieces = []; B.fils = []; calculer(); } },
        { txt: 'Non', cls: 'cyan' }]);
    });
    // espace parents : appui long
    var bp = $('btn-parents'), minu = null;
    function pDebut(e) { e.preventDefault(); bp.className = 'btn-parents presse'; minu = setTimeout(function () { bp.className = 'btn-parents'; parents(); }, 1500); }
    function pFin() { clearTimeout(minu); bp.className = 'btn-parents'; }
    bp.addEventListener('touchstart', pDebut, { passive: false }); bp.addEventListener('touchend', pFin);
    bp.addEventListener('mousedown', pDebut); bp.addEventListener('mouseup', pFin); bp.addEventListener('mouseleave', pFin);
    // empêcher le défilement de la page (sauf zones prévues)
    document.addEventListener('touchmove', function (e) {
      var n = e.target;
      while (n && n !== document) { if (n.classList && n.classList.contains('defile')) return; n = n.parentNode; }
      e.preventDefault();
    }, { passive: false });
    window.addEventListener('resize', function () { if (ecran === 'jeu') redimensionner(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { if (ecran === 'jeu') redimensionner(); }, 300); });
    aller('accueil');
    requestAnimationFrame(boucle);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  };
  L.debug = { B: B, lancerNiveau: function (i) { lancerNiveau(i); }, J: J, calculer: function () { calculer(); }, libre: function () { lancerLibre(); } };
  document.addEventListener('DOMContentLoaded', L.init);
})(window.L);
