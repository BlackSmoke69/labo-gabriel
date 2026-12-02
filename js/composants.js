/* Le Labo de Gabriel — les composants (catalogue + dessins néon) et le robot Volt.
   Pour ajouter un composant : une entrée dans L.types + une fonction dans L.dessins. */
window.L = window.L || {};
(function (L) {
  'use strict';
  var K = L.K = { fond: '#070B18', panneau: '#0E1B3D', cyan: '#22E4FF', mag: '#FF3DCB', jaune: '#FFE45C', vert: '#3DFF9A',
    plus: '#FF4D5E', moins: '#3D8BFF', metal: '#8FA3BF', sombre: '#0F1B3A', orange: '#FF8A30' };

  function B2() { return [{ id: 'p', x: 0.42, y: 1.71, pol: '+' }, { id: 'n', x: 1.58, y: 1.71, pol: '-' }]; }
  function B1() { return [{ id: 'a', x: 0.25, y: 0.5, pol: null }, { id: 'b', x: 1.75, y: 0.5, pol: null }]; }

  /* w, h = taille en cases. role : source / charge / inter */
  L.types = {
    pile:         { nom: 'PILE', voix: 'la pile', w: 3, h: 1, role: 'source', bornes: [{ id: 'p', x: 0.25, y: 0.5, pol: '+' }, { id: 'n', x: 2.75, y: 0.5, pol: '-' }] },
    ampoule:      { nom: 'AMPOULE', voix: "l'ampoule", w: 2, h: 2, role: 'charge', R: 1, bornes: B2() },
    ventilateur:  { nom: 'VENTILATEUR', voix: 'le ventilateur', w: 2, h: 2, role: 'charge', R: 1, bornes: B2() },
    moteur:       { nom: 'MOTEUR', voix: 'le moteur', w: 2, h: 2, role: 'charge', R: 1, bornes: B2() },
    sonnette:     { nom: 'SONNETTE', voix: 'la sonnette', w: 2, h: 2, role: 'charge', R: 1, bornes: B2() },
    interrupteur: { nom: 'INTERRUPTEUR', voix: "l'interrupteur", w: 2, h: 1, role: 'inter', bornes: B1() },
    bouton:       { nom: 'BOUTON', voix: 'le bouton', w: 2, h: 1, role: 'inter', poussoir: true, bornes: B1() },
    /* chapitre 5 : les inventions */
    ledR:    { nom: 'LED ROUGE', voix: 'la lède rouge', w: 2, h: 2, role: 'charge', R: 1, diode: true, col: '#FF4D5E', rgb: '255,77,94', bornes: B2() },
    ledJ:    { nom: 'LED ORANGE', voix: 'la lède orange', w: 2, h: 2, role: 'charge', R: 1, diode: true, col: '#FFB020', rgb: '255,176,32', bornes: B2() },
    ledV:    { nom: 'LED VERTE', voix: 'la lède verte', w: 2, h: 2, role: 'charge', R: 1, diode: true, col: '#3DFF9A', rgb: '61,255,154', bornes: B2() },
    solaire: { nom: 'PANNEAU SOLAIRE', voix: 'le panneau solaire', w: 2, h: 2, role: 'source', Rint: 0.5, solaire: true, bornes: B2() },
    soleil:  { nom: 'SOLEIL', voix: 'le soleil', w: 2, h: 2, role: 'deco', bornes: [] },
    /* chapitre 6 : les robots */
    capteur: { nom: 'CAPTEUR NUIT', voix: 'le capteur de nuit. Il ferme la boucle quand il fait noir', w: 2, h: 1, role: 'inter', auto: 'nuit', bornes: B1() },
    reed:    { nom: 'CAPTEUR AIMANT', voix: "le capteur à aimant. Il ferme la boucle quand l'aimant s'approche", w: 2, h: 1, role: 'inter', auto: 'aimant', bornes: B1() },
    aimant:  { nom: 'AIMANT', voix: "l'aimant", w: 2, h: 1, role: 'deco', bornes: [] },
    voiture: { nom: 'VOITURE', voix: 'la voiture robot', w: 3, h: 2, role: 'charge', R: 1, bornes: [{ id: 'p', x: 0.5, y: 1.71, pol: '+' }, { id: 'n', x: 2.5, y: 1.71, pol: '-' }] },
    /* chapitre 7 : les mesures */
    resistance: { nom: 'RÉSISTANCE', voix: 'la résistance. Elle freine le courant', w: 2, h: 1, role: 'charge', R: 2, resistif: true, bornes: B1() },
    compteur:   { nom: 'COMPTEUR', voix: 'le compteur. Il affiche le courant qui passe', w: 2, h: 2, role: 'mesure', bornes: [{ id: 'a', x: 0.25, y: 1.71, pol: null }, { id: 'b', x: 1.75, y: 1.71, pol: null }] },
    /* chapitre 8 : la sécurité. calibre = courant max en ampères avant de fondre */
    fusible:     { nom: 'FUSIBLE', voix: 'le fusible. Il fond si le courant est trop fort', w: 2, h: 1, role: 'fusible', calibre: 1.2, bornes: B1() },
    fusibleGros: { nom: 'GROS FUSIBLE', voix: 'le gros fusible. Il supporte plus de courant', w: 2, h: 1, role: 'fusible', calibre: 3, bornes: B1() }
  };
  L.ordreTypes = ['pile', 'ampoule', 'interrupteur', 'bouton', 'sonnette', 'ventilateur', 'moteur',
    'ledR', 'ledJ', 'ledV', 'solaire', 'soleil', 'capteur', 'reed', 'aimant', 'voiture', 'resistance', 'compteur',
    'fusible', 'fusibleGros'];

  /* ---------- outils de dessin ---------- */
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  L.rr = rr;
  function neon(c, col, lw) {
    c.save(); c.globalAlpha *= 0.28; c.lineWidth = lw * 3.2; c.strokeStyle = col; c.stroke(); c.restore();
    c.lineWidth = lw; c.strokeStyle = col; c.stroke();
  }
  L.neon = neon;
  function halo(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  L.halo = halo;
  function corps(c, x, y, w, h, r, col) {
    var g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#1F3266'); g.addColorStop(1, '#0F1B3A');
    rr(c, x, y, w, h, r); c.fillStyle = g; c.fill(); neon(c, col, Math.max(1.2, h * 0.035));
  }
  function socle(c, x, y, C, col) {
    rr(c, x + 0.12 * C, y + 1.47 * C, 1.76 * C, 0.48 * C, 0.16 * C);
    c.fillStyle = '#0C1733'; c.fill(); neon(c, col || 'rgba(34,228,255,0.7)', 1.5);
  }
  function trait(c, pts, col, lw) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }

  /* e = { I, actif, lum, court }  t = temps en secondes */
  L.dessins = {
    pile: function (c, x, y, C, p, e, t) {
      if (e.court) x += Math.sin(t * 70) * 0.03 * C;
      var cy = y + 0.5 * C, bh = 0.62 * C, x0 = x + 0.4 * C, x1 = x + 2.6 * C;
      if (e.court) halo(c, x + 1.5 * C, cy, 1.6 * C, 'rgba(255,90,40,A)', 0.55);
      corps(c, x0, cy - bh / 2, x1 - x0, bh, 0.2 * C, e.court ? K.orange : K.cyan);
      // bouts + et −
      c.save(); rr(c, x0, cy - bh / 2, x1 - x0, bh, 0.2 * C); c.clip();
      c.fillStyle = 'rgba(255,77,94,0.55)'; c.fillRect(x0, cy - bh / 2, 0.36 * C, bh);
      c.fillStyle = 'rgba(61,139,255,0.55)'; c.fillRect(x1 - 0.36 * C, cy - bh / 2, 0.36 * C, bh);
      c.restore();
      c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(0.34 * C) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('+', x0 + 0.18 * C, cy + 0.01 * C); c.fillText('−', x1 - 0.18 * C, cy);
      // jauge d'énergie
      var n = 5, bw = 0.17 * C, gx = x + 0.9 * C;
      for (var k = 0; k < n; k++) {
        var on = 0.35;
        if (e.actif) on = ((t * 6 - k) % n + n) % n < 1.6 ? 1 : 0.5;
        if (e.court) on = (Math.floor(t * 8) + k) % 2 ? 1 : 0.2;
        rr(c, gx + k * 0.25 * C, cy - 0.17 * C, bw, 0.34 * C, 0.05 * C);
        c.fillStyle = e.court ? 'rgba(255,138,48,' + on + ')' : 'rgba(61,255,154,' + on + ')'; c.fill();
      }
    },

    ampoule: function (c, x, y, C, p, e) {
      var cx = x + C, cy = y + 0.66 * C, r = 0.48 * C, b = Math.min(1, e.lum);
      if (b > 0) halo(c, cx, cy, (0.9 + 0.7 * b) * C, 'rgba(255,236,140,A)', 0.75 * b);
      socle(c, x, y, C);
      // culot
      for (var k = 0; k < 3; k++) { rr(c, cx - 0.22 * C, y + 1.13 * C + k * 0.11 * C, 0.44 * C, 0.1 * C, 0.04 * C); c.fillStyle = k % 2 ? '#6F819D' : '#A9B9D1'; c.fill(); }
      // verre
      var a1 = Math.acos(0.2 * C / r), a2 = Math.PI - a1;
      c.beginPath(); c.moveTo(cx + 0.2 * C, y + 1.13 * C);
      c.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
      c.arc(cx, cy, r, a1, a2, true);
      c.lineTo(cx - 0.2 * C, y + 1.13 * C); c.closePath();
      c.fillStyle = b > 0 ? 'rgba(255,246,200,' + (0.35 + 0.6 * b) + ')' : 'rgba(140,190,255,0.14)'; c.fill();
      neon(c, b > 0 ? '#FFF3B0' : 'rgba(170,215,255,0.8)', 1.6);
      // filament
      var col = b > 0 ? '#FFFFFF' : '#6E82A6';
      if (b > 0) trait(c, [cx - 0.12 * C, y + 1.12 * C, cx - 0.12 * C, cy + 0.05 * C, cx - 0.06 * C, cy - 0.08 * C, cx, cy + 0.05 * C, cx + 0.06 * C, cy - 0.08 * C, cx + 0.12 * C, cy + 0.05 * C, cx + 0.12 * C, y + 1.12 * C], 'rgba(255,214,90,0.6)', 0.12 * C);
      trait(c, [cx - 0.12 * C, y + 1.12 * C, cx - 0.12 * C, cy + 0.05 * C, cx - 0.06 * C, cy - 0.08 * C, cx, cy + 0.05 * C, cx + 0.06 * C, cy - 0.08 * C, cx + 0.12 * C, cy + 0.05 * C, cx + 0.12 * C, y + 1.12 * C], col, 0.04 * C);
      // reflet
      c.beginPath(); c.arc(cx - 0.18 * C, cy - 0.18 * C, 0.09 * C, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    },

    ventilateur: function (c, x, y, C, p, e) {
      var cx = x + C, cy = y + 0.74 * C, R = 0.6 * C;
      socle(c, x, y, C);
      rr(c, cx - 0.07 * C, cy, 0.14 * C, 0.75 * C, 0.04 * C); c.fillStyle = '#7F93B3'; c.fill();
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fillStyle = 'rgba(15,27,58,0.9)'; c.fill();
      if (e.actif) halo(c, cx, cy, R * 1.4, 'rgba(34,228,255,A)', 0.25);
      for (var k = 0; k < 3; k++) {
        c.save(); c.translate(cx, cy); c.rotate((p.ang || 0) + k * 2.0944);
        c.beginPath(); c.ellipse(R * 0.46, 0, R * 0.44, R * 0.17, 0.25, 0, Math.PI * 2);
        c.fillStyle = e.actif ? 'rgba(34,228,255,0.85)' : '#3A5A8A'; c.fill();
        c.restore();
      }
      c.beginPath(); c.arc(cx, cy, 0.13 * C, 0, Math.PI * 2); c.fillStyle = K.mag; c.fill();
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); neon(c, e.actif ? '#9FF4FF' : K.cyan, 2);
      // grille
      c.globalAlpha = 0.35;
      for (var g = -2; g <= 2; g++) { c.beginPath(); c.moveTo(cx + g * R * 0.38, cy - Math.sqrt(Math.max(0, R * R - Math.pow(g * R * 0.38, 2)))); c.lineTo(cx + g * R * 0.38, cy + Math.sqrt(Math.max(0, R * R - Math.pow(g * R * 0.38, 2)))); c.strokeStyle = K.cyan; c.lineWidth = 1; c.stroke(); }
      c.globalAlpha = 1;
    },

    moteur: function (c, x, y, C, p, e) {
      var cx = x + C, cy = y + 0.8 * C;
      socle(c, x, y, C);
      corps(c, x + 0.3 * C, y + 0.3 * C, 1.4 * C, 1.05 * C, 0.2 * C, e.actif ? K.mag : K.cyan);
      for (var k = 0; k < 4; k++) { c.fillStyle = 'rgba(143,163,191,0.35)'; c.fillRect(x + 0.42 * C, y + 0.45 * C + k * 0.22 * C, 0.14 * C, 0.1 * C); c.fillRect(x + 1.44 * C, y + 0.45 * C + k * 0.22 * C, 0.14 * C, 0.1 * C); }
      var r = 0.34 * C;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = '#081129'; c.fill(); neon(c, K.metal, 1.5);
      c.save(); c.translate(cx, cy); c.rotate(p.ang || 0);
      trait(c, [-r * 0.8, 0, r * 0.8, 0], '#A9B9D1', 0.07 * C);
      c.beginPath(); c.arc(r * 0.62, 0, 0.08 * C, 0, Math.PI * 2); c.fillStyle = K.jaune; c.fill();
      c.restore();
      c.beginPath(); c.arc(cx, cy, 0.07 * C, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
      // flèche du sens de rotation
      if (e.actif) {
        var s = e.I > 0 ? 1 : -1, ra = r + 0.12 * C, d0 = -2.3, d1 = -0.85;
        c.beginPath(); c.arc(cx, cy, ra, d0, d1); c.strokeStyle = K.jaune; c.lineWidth = 0.07 * C; c.stroke();
        var fa = s > 0 ? d1 : d0, hx = cx + Math.cos(fa) * ra, hy = cy + Math.sin(fa) * ra, tg = fa + s * Math.PI / 2;
        c.beginPath(); c.moveTo(hx + Math.cos(tg) * 0.16 * C, hy + Math.sin(tg) * 0.16 * C);
        c.lineTo(hx + Math.cos(tg + 2.4) * 0.13 * C, hy + Math.sin(tg + 2.4) * 0.13 * C);
        c.lineTo(hx + Math.cos(tg - 2.4) * 0.13 * C, hy + Math.sin(tg - 2.4) * 0.13 * C);
        c.closePath(); c.fillStyle = K.jaune; c.fill();
      }
    },

    sonnette: function (c, x, y, C, p, e, t) {
      var cx = x + C;
      socle(c, x, y, C);
      if (e.actif) {
        for (var k = 0; k < 3; k++) {
          var ph = ((t * 1.6 + k / 3) % 1), rad = (0.35 + ph * 0.55) * C;
          c.globalAlpha = 1 - ph;
          c.beginPath(); c.arc(cx, y + 0.75 * C, rad, -0.6, 0.6); c.strokeStyle = K.jaune; c.lineWidth = 2.5; c.stroke();
          c.beginPath(); c.arc(cx, y + 0.75 * C, rad, Math.PI - 0.6, Math.PI + 0.6); c.stroke();
        }
        c.globalAlpha = 1;
      }
      c.save(); c.translate(cx, y + 0.18 * C);
      if (e.actif) c.rotate(Math.sin(t * 30) * 0.14);
      var g = c.createLinearGradient(-0.5 * C, 0, 0.5 * C, 0);
      g.addColorStop(0, e.actif ? '#FFE45C' : '#8C7A3A'); g.addColorStop(0.5, e.actif ? '#FFF6C0' : '#C8B060'); g.addColorStop(1, e.actif ? '#E0A800' : '#6F5F2A');
      c.beginPath(); c.moveTo(-0.56 * C, 1.02 * C); c.lineTo(0.56 * C, 1.02 * C); c.lineTo(0.46 * C, 0.88 * C);
      c.quadraticCurveTo(0.46 * C, 0.1 * C, 0, 0.1 * C); c.quadraticCurveTo(-0.46 * C, 0.1 * C, -0.46 * C, 0.88 * C); c.closePath();
      c.fillStyle = g; c.fill(); neon(c, e.actif ? K.jaune : 'rgba(255,228,92,0.6)', 1.5);
      c.beginPath(); c.arc(0, 0.06 * C, 0.08 * C, 0, Math.PI * 2); c.fillStyle = K.metal; c.fill();
      c.beginPath(); c.arc(e.actif ? Math.sin(t * 30) * 0.12 * C : 0, 1.1 * C, 0.09 * C, 0, Math.PI * 2); c.fillStyle = K.mag; c.fill();
      c.restore();
    },

    interrupteur: function (c, x, y, C, p) {
      var cy = y + 0.5 * C, ferme = !!p.ferme;
      corps(c, x + 0.08 * C, y + 0.16 * C, 1.84 * C, 0.68 * C, 0.18 * C, K.cyan);
      var px = x + 0.62 * C, qx = x + 1.38 * C;
      trait(c, [x + 0.25 * C, cy, px, cy], K.metal, 0.06 * C);
      trait(c, [qx, cy, x + 1.75 * C, cy], K.metal, 0.06 * C);
      rr(c, qx - 0.08 * C, cy - 0.1 * C, 0.16 * C, 0.2 * C, 0.04 * C); c.fillStyle = '#A9B9D1'; c.fill();
      var ang = ferme ? 0 : -0.62, L2 = 0.8 * C, ex = px + Math.cos(ang) * L2, ey = cy + Math.sin(ang) * L2;
      trait(c, [px, cy, ex, ey], '#DDE7F7', 0.11 * C);
      c.beginPath(); c.arc(ex, ey, 0.11 * C, 0, Math.PI * 2); c.fillStyle = ferme ? K.vert : K.plus; c.fill();
      c.beginPath(); c.arc(px, cy, 0.1 * C, 0, Math.PI * 2); c.fillStyle = '#A9B9D1'; c.fill();
      // voyant
      if (ferme) halo(c, x + C, y + 0.74 * C, 0.25 * C, 'rgba(61,255,154,A)', 0.7);
      c.beginPath(); c.arc(x + C, y + 0.74 * C, 0.055 * C, 0, Math.PI * 2); c.fillStyle = ferme ? K.vert : '#7A2A35'; c.fill();
    },

    bouton: function (c, x, y, C, p) {
      var cy = y + 0.5 * C, presse = !!p.ferme, cx = x + C;
      corps(c, x + 0.08 * C, y + 0.16 * C, 1.84 * C, 0.68 * C, 0.18 * C, K.cyan);
      trait(c, [x + 0.25 * C, cy, x + 0.6 * C, cy], K.metal, 0.06 * C);
      trait(c, [x + 1.4 * C, cy, x + 1.75 * C, cy], K.metal, 0.06 * C);
      if (presse) trait(c, [x + 0.6 * C, cy, x + 1.4 * C, cy], K.jaune, 0.08 * C);
      [0.6, 1.4].forEach(function (k) { c.beginPath(); c.arc(x + k * C, cy, 0.07 * C, 0, Math.PI * 2); c.fillStyle = '#A9B9D1'; c.fill(); });
      var r = presse ? 0.22 * C : 0.27 * C;
      if (presse) halo(c, cx, cy, 0.6 * C, 'rgba(255,61,203,A)', 0.6);
      else { c.beginPath(); c.arc(cx, cy + 0.05 * C, r, 0, Math.PI * 2); c.fillStyle = '#7A1660'; c.fill(); }
      var g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r);
      g.addColorStop(0, '#FF9BE6'); g.addColorStop(1, K.mag);
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    }
  };

  /* ---------- dessins des chapitres 5 et 6 ---------- */
  function led(c, x, y, C, p, e) {
    var T = L.types[p.type], cx = x + C, cy = y + 0.72 * C, r = 0.36 * C, b = e.actif ? Math.min(1, e.lum) : 0;
    if (b > 0) halo(c, cx, cy, (0.8 + 0.6 * b) * C, 'rgba(' + T.rgb + ',A)', 0.8 * b);
    socle(c, x, y, C);
    // pattes : la longue côté +
    trait(c, [cx - 0.16 * C, y + 1.12 * C, cx - 0.16 * C, y + 1.5 * C], K.metal, 0.05 * C);
    trait(c, [cx + 0.16 * C, y + 1.12 * C, cx + 0.16 * C, y + 1.4 * C], K.metal, 0.05 * C);
    rr(c, cx - r - 0.04 * C, y + 1.02 * C, 2 * r + 0.08 * C, 0.12 * C, 0.04 * C);
    c.fillStyle = b > 0 ? T.col : 'rgba(' + T.rgb + ',0.45)'; c.fill();
    // dôme
    c.beginPath(); c.moveTo(cx - r, y + 1.04 * C); c.lineTo(cx - r, cy); c.arc(cx, cy, r, Math.PI, 0); c.lineTo(cx + r, y + 1.04 * C); c.closePath();
    c.fillStyle = b > 0 ? 'rgba(' + T.rgb + ',' + (0.55 + 0.45 * b) + ')' : 'rgba(' + T.rgb + ',0.22)'; c.fill();
    neon(c, b > 0 ? '#FFFFFF' : T.col, 1.5);
    if (b > 0) { c.beginPath(); c.arc(cx, cy, 0.14 * C, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); }
    c.beginPath(); c.arc(cx - 0.13 * C, cy - 0.12 * C, 0.06 * C, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fill();
  }
  L.dessins.ledR = led; L.dessins.ledJ = led; L.dessins.ledV = led;

  L.dessins.solaire = function (c, x, y, C, p) {
    var lux = p.lux ? 1 : 0;
    socle(c, x, y, C, lux ? 'rgba(255,228,92,0.8)' : null);
    trait(c, [x + C, y + 1.15 * C, x + C, y + 1.5 * C], K.metal, 0.08 * C);
    var x0 = x + 0.15 * C, y0 = y + 0.12 * C, w = 1.7 * C, h = 1.05 * C;
    if (lux) halo(c, x + C, y + 0.65 * C, 1.3 * C, 'rgba(255,228,92,A)', 0.3);
    rr(c, x0, y0, w, h, 0.1 * C); c.fillStyle = lux ? '#1D3F8F' : '#13234D'; c.fill(); neon(c, lux ? K.jaune : K.cyan, 1.6);
    c.strokeStyle = lux ? 'rgba(160,210,255,0.8)' : 'rgba(90,130,200,0.5)'; c.lineWidth = 1;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x0 + i * w / 4, y0); c.lineTo(x0 + i * w / 4, y0 + h); c.stroke(); }
    for (var j = 1; j < 3; j++) { c.beginPath(); c.moveTo(x0, y0 + j * h / 3); c.lineTo(x0 + w, y0 + j * h / 3); c.stroke(); }
    if (lux) { c.beginPath(); c.moveTo(x0 + 0.2 * C, y0 + h); c.lineTo(x0 + 0.7 * C, y0); c.lineTo(x0 + 0.95 * C, y0); c.lineTo(x0 + 0.45 * C, y0 + h); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill(); }
  };

  L.dessins.soleil = function (c, x, y, C, p, e, t) {
    var cx = x + C, cy = y + C, r = 0.45 * C;
    halo(c, cx, cy, 1.25 * C, 'rgba(255,214,60,A)', 0.55);
    c.save(); c.translate(cx, cy); c.rotate(t * 0.6);
    for (var k = 0; k < 10; k++) {
      c.rotate(Math.PI / 5);
      c.beginPath(); c.moveTo(r + 0.08 * C, -0.08 * C); c.lineTo(r + 0.4 * C, 0); c.lineTo(r + 0.08 * C, 0.08 * C); c.closePath();
      c.fillStyle = k % 2 ? '#FFB020' : K.jaune; c.fill();
    }
    c.restore();
    var g = c.createRadialGradient(cx - 0.12 * C, cy - 0.12 * C, 0, cx, cy, r);
    g.addColorStop(0, '#FFFBD8'); g.addColorStop(1, '#FFC930');
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
    c.fillStyle = '#9A5A00';
    c.beginPath(); c.arc(cx - 0.15 * C, cy - 0.06 * C, 0.05 * C, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx + 0.15 * C, cy - 0.06 * C, 0.05 * C, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx, cy + 0.04 * C, 0.16 * C, 0.4, Math.PI - 0.4); c.strokeStyle = '#9A5A00'; c.lineWidth = 0.04 * C; c.lineCap = 'round'; c.stroke();
  };

  function interAuto(c, x, y, C, p, icone) {
    var cy = y + 0.5 * C, ferme = !!p.ferme;
    corps(c, x + 0.08 * C, y + 0.16 * C, 1.84 * C, 0.68 * C, 0.18 * C, ferme ? K.vert : K.cyan);
    trait(c, [x + 0.25 * C, cy, x + 0.55 * C, cy], K.metal, 0.06 * C);
    trait(c, [x + 1.45 * C, cy, x + 1.75 * C, cy], K.metal, 0.06 * C);
    // tube de verre avec deux lames
    rr(c, x + 0.5 * C, cy - 0.14 * C, C, 0.28 * C, 0.14 * C); c.fillStyle = 'rgba(160,220,255,0.12)'; c.fill(); neon(c, 'rgba(160,220,255,0.6)', 1);
    trait(c, [x + 0.55 * C, cy, x + 1.02 * C, ferme ? cy : cy - 0.07 * C], ferme ? K.jaune : K.metal, 0.05 * C);
    trait(c, [x + 1.45 * C, cy, x + 0.98 * C, ferme ? cy : cy + 0.07 * C], ferme ? K.jaune : K.metal, 0.05 * C);
    if (ferme) halo(c, x + C, cy, 0.35 * C, 'rgba(61,255,154,A)', 0.5);
    icone(x + C, y + 0.06 * C);
  }
  L.dessins.capteur = function (c, x, y, C, p) {
    interAuto(c, x, y, C, p, function (ix, iy) {
      // lune quand il fait nuit (fermé), œil jaune quand il voit le soleil
      c.beginPath(); c.arc(ix, iy + 0.14 * C, 0.16 * C, 0, Math.PI * 2); c.fillStyle = '#0A1226'; c.fill(); neon(c, p.ferme ? '#B8C8FF' : K.jaune, 1.2);
      if (p.ferme) {
        c.beginPath(); c.arc(ix, iy + 0.14 * C, 0.1 * C, 0, Math.PI * 2); c.fillStyle = '#DDE5FF'; c.fill();
        c.beginPath(); c.arc(ix + 0.05 * C, iy + 0.11 * C, 0.09 * C, 0, Math.PI * 2); c.fillStyle = '#0A1226'; c.fill();
      } else { c.beginPath(); c.arc(ix, iy + 0.14 * C, 0.07 * C, 0, Math.PI * 2); c.fillStyle = K.jaune; c.fill(); }
    });
  };
  L.dessins.reed = function (c, x, y, C, p) {
    interAuto(c, x, y, C, p, function (ix, iy) {
      c.beginPath(); c.arc(ix, iy + 0.16 * C, 0.1 * C, Math.PI, 0); c.strokeStyle = K.plus; c.lineWidth = 0.06 * C; c.stroke();
      c.fillStyle = K.plus; c.fillRect(ix - 0.13 * C, iy + 0.16 * C, 0.06 * C, 0.07 * C);
      c.fillStyle = K.moins; c.fillRect(ix + 0.07 * C, iy + 0.16 * C, 0.06 * C, 0.07 * C);
    });
  };
  L.dessins.aimant = function (c, x, y, C, p, e, t) {
    var cx = x + C, cy = y + 0.38 * C, R = 0.42 * C, ep = 0.2 * C;
    halo(c, cx, cy + 0.1 * C, 0.9 * C, 'rgba(255,61,203,A)', 0.18 + 0.08 * Math.sin(t * 4));
    c.beginPath(); c.arc(cx, cy, R, Math.PI, 0); c.lineTo(cx + R, cy + 0.42 * C); c.lineTo(cx + R - ep, cy + 0.42 * C);
    c.lineTo(cx + R - ep, cy); c.arc(cx, cy, R - ep, 0, Math.PI, true); c.lineTo(cx - R + ep, cy + 0.42 * C); c.lineTo(cx - R, cy + 0.42 * C); c.closePath();
    c.fillStyle = '#C0304A'; c.fill(); neon(c, K.plus, 1.2);
    c.fillStyle = '#DDE7F7'; c.fillRect(cx - R, cy + 0.3 * C, ep, 0.14 * C); c.fillRect(cx + R - ep, cy + 0.3 * C, ep, 0.14 * C);
    c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(0.16 * C) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('N', cx - R + ep / 2, cy + 0.15 * C); c.fillText('S', cx + R - ep / 2, cy + 0.15 * C);
  };

  /* ---------- chapitre 7 : les mesures ---------- */
  L.dessins.resistance = function (c, x, y, C, p, e) {
    var cy = y + 0.5 * C, on = !!e.actif, b = Math.min(1, e.lum || 0);
    if (on) halo(c, x + C, cy, 0.95 * C, 'rgba(255,138,48,A)', 0.25 + 0.4 * b);
    trait(c, [x + 0.25 * C, cy, x + 0.5 * C, cy], K.metal, 0.06 * C);
    trait(c, [x + 1.5 * C, cy, x + 1.75 * C, cy], K.metal, 0.06 * C);
    rr(c, x + 0.5 * C, cy - 0.17 * C, C, 0.34 * C, 0.17 * C);
    c.fillStyle = on ? 'rgba(255,138,48,' + (0.3 + 0.4 * b) + ')' : '#2A3B66'; c.fill();
    neon(c, on ? K.orange : K.metal, 1.5);
    // anneaux de couleur (rouge, noir, or)
    ['#FF4D5E', '#0A0F1E', '#FFD24A'].forEach(function (col, k) {
      c.fillStyle = col; c.fillRect(x + (0.7 + k * 0.22) * C, cy - 0.17 * C, 0.1 * C, 0.34 * C);
    });
  };

  L.dessins.compteur = function (c, x, y, C, p, e) {
    var I = Math.abs(e.I || 0), on = I > SEUIL_AFF;
    trait(c, [x + 0.25 * C, y + 1.45 * C, x + 0.25 * C, y + 1.71 * C], K.metal, 0.06 * C);
    trait(c, [x + 1.75 * C, y + 1.45 * C, x + 1.75 * C, y + 1.71 * C], K.metal, 0.06 * C);
    corps(c, x + 0.1 * C, y + 0.1 * C, 1.8 * C, 1.35 * C, 0.2 * C, K.cyan);
    rr(c, x + 0.25 * C, y + 0.3 * C, 1.5 * C, 0.6 * C, 0.08 * C);
    c.fillStyle = '#03101E'; c.fill(); neon(c, on ? K.vert : 'rgba(34,228,255,0.6)', 1.2);
    c.fillStyle = on ? K.vert : '#3A6A6A';
    c.font = 'bold ' + Math.round(0.34 * C) + 'px monospace'; c.textAlign = 'right'; c.textBaseline = 'middle';
    c.fillText(I.toFixed(2) + ' A', x + 1.6 * C, y + 0.62 * C);
  };
  var SEUIL_AFF = 0.25;

  L.dessins.fusible = L.dessins.fusibleGros = function (c, x, y, C, p, e) {
    var T = L.types[p.type], cy = y + 0.5 * C, ok = !p.grille;
    trait(c, [x + 0.25 * C, cy, x + 0.5 * C, cy], K.metal, 0.06 * C);
    trait(c, [x + 1.5 * C, cy, x + 1.75 * C, cy], K.metal, 0.06 * C);
    rr(c, x + 0.5 * C, cy - 0.2 * C, C, 0.4 * C, 0.2 * C);
    c.fillStyle = ok ? 'rgba(220,235,255,0.15)' : '#2A1A10'; c.fill();
    neon(c, ok ? K.cyan : K.orange, 1.5);
    if (ok) trait(c, [x + 0.5 * C, cy, x + 1.5 * C, cy], '#C9D6EA', 0.035 * C);   // petit fil intérieur
    else trait(c, [x + 0.95 * C, cy - 0.16 * C, x + 1.0 * C, cy, x + 0.92 * C, cy + 0.16 * C], K.orange, 0.04 * C);  // fissure
    c.fillStyle = ok ? K.jaune : '#6A5A50';
    c.font = 'bold ' + Math.round(0.2 * C) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(T.calibre).replace('.', ',') + ' A', x + C, cy + 0.01 * C);
  };

  L.dessins.voiture = function (c, x, y, C, p, e) {
    var s = e.I > 0 ? 1 : -1, sol = y + 1.38 * C;
    rr(c, x + 0.1 * C, y + 1.5 * C, 2.8 * C, 0.44 * C, 0.16 * C); c.fillStyle = '#0C1733'; c.fill(); neon(c, 'rgba(34,228,255,0.7)', 1.5);
    // route qui défile
    c.save(); c.beginPath(); c.rect(x + 0.1 * C, y, 2.8 * C, 1.5 * C); c.clip();
    c.strokeStyle = 'rgba(34,228,255,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, sol + 0.02 * C); c.lineTo(x + 3 * C, sol + 0.02 * C); c.stroke();
    var pas = 0.6 * C, dec = (((p.route || 0) * C) % pas + pas) % pas;
    c.fillStyle = 'rgba(34,228,255,0.35)';
    for (var k = -1; k < 6; k++) c.fillRect(x + k * pas - dec, sol + 0.06 * C, 0.3 * C, 0.04 * C);
    if (e.actif) {
      c.strokeStyle = 'rgba(255,228,92,0.5)'; c.lineWidth = 2;
      for (var v = 0; v < 3; v++) { var lx = s > 0 ? x + 0.2 * C : x + 2.5 * C; c.beginPath(); c.moveTo(lx, y + (0.55 + v * 0.2) * C); c.lineTo(lx + 0.3 * C, y + (0.55 + v * 0.2) * C); c.stroke(); }
    }
    c.restore();
    var bx = x + 0.55 * C, bw = 1.9 * C;
    c.save();
    if (!e.actif || s > 0) { /* nez à droite */ } else { c.translate(2 * bx + bw, 0); c.scale(-1, 1); }
    c.beginPath(); c.moveTo(bx, sol - 0.22 * C); c.lineTo(bx, sol - 0.62 * C); c.lineTo(bx + 0.45 * C, sol - 0.66 * C);
    c.lineTo(bx + 0.7 * C, sol - 1.05 * C); c.lineTo(bx + 1.35 * C, sol - 1.05 * C); c.lineTo(bx + 1.65 * C, sol - 0.66 * C);
    c.lineTo(bx + bw, sol - 0.58 * C); c.lineTo(bx + bw, sol - 0.22 * C); c.closePath();
    var g = c.createLinearGradient(0, sol - 1.05 * C, 0, sol - 0.2 * C); g.addColorStop(0, '#3A1D73'); g.addColorStop(1, '#1A0F3D');
    c.fillStyle = g; c.fill(); neon(c, e.actif ? K.mag : 'rgba(255,61,203,0.6)', 1.6);
    rr(c, bx + 0.78 * C, sol - 0.97 * C, 0.5 * C, 0.27 * C, 0.06 * C); c.fillStyle = 'rgba(34,228,255,0.55)'; c.fill();
    var ph = bx + bw - 0.08 * C;
    if (e.actif) halo(c, ph, sol - 0.45 * C, 0.4 * C, 'rgba(255,240,170,A)', 0.8);
    c.beginPath(); c.arc(ph, sol - 0.45 * C, 0.06 * C, 0, Math.PI * 2); c.fillStyle = e.actif ? '#FFF6C0' : '#6F7FA0'; c.fill();
    c.restore();
    [bx + 0.42 * C, bx + bw - 0.42 * C].forEach(function (wx) {
      c.beginPath(); c.arc(wx, sol - 0.2 * C, 0.22 * C, 0, Math.PI * 2); c.fillStyle = '#05070F'; c.fill(); neon(c, K.cyan, 1.4);
      c.save(); c.translate(wx, sol - 0.2 * C); c.rotate(p.ang || 0);
      for (var r = 0; r < 3; r++) { c.rotate(2.094); trait(c, [0, 0, 0.15 * C, 0], '#A9B9D1', 0.04 * C); }
      c.restore();
    });
  };

  /* borne : rond avec + rouge, − bleu, ou gris */
  L.borne = function (c, x, y, C, pol, surbrillance) {
    var col = pol === '+' ? K.plus : (pol === '-' ? K.moins : '#9AA9C4'), r = 0.17 * C;
    if (surbrillance) { c.beginPath(); c.arc(x, y, r * 1.9, 0, Math.PI * 2); c.fillStyle = 'rgba(255,228,92,0.35)'; c.fill(); }
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#0A1226'; c.fill();
    c.lineWidth = Math.max(2, 0.06 * C); c.strokeStyle = col; c.stroke();
    if (pol) {
      c.fillStyle = col; c.font = 'bold ' + Math.round(0.26 * C) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(pol === '+' ? '+' : '−', x, y + 0.01 * C);
    } else { c.beginPath(); c.arc(x, y, 0.05 * C, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
  };

  L.dessinerPiece = function (c, p, x, y, C, e, t) {
    L.dessins[p.type](c, x, y, C, p, e || { I: 0, actif: false, lum: 0 }, t || 0);
  };

  /* icône pour la bibliothèque */
  L.icone = function (type, lw, lh) {
    var T = L.types[type], dpr = Math.min(2, window.devicePixelRatio || 1);
    var C = Math.min(lw / T.w, lh / T.h);
    var cv = document.createElement('canvas');
    cv.width = Math.round(lw * dpr); cv.height = Math.round(lh * dpr);
    cv.style.width = lw + 'px'; cv.style.height = lh + 'px';
    var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var x = (lw - T.w * C) / 2, y = (lh - T.h * C) / 2;
    var p = { type: type, ang: 0.4, ferme: false };
    L.dessinerPiece(c, p, x, y, C, null, 0);
    T.bornes.forEach(function (b) { L.borne(c, x + b.x * C, y + b.y * C, C, b.pol); });
    return cv;
  };

  /* ---------- Volt, le robot assistant ---------- */
  L.robot = function (c, cx, cy, s, t, parle) {
    cy += Math.sin(t * 2.2) * s * 0.03;
    trait(c, [cx, cy - s * 0.28, cx, cy - s * 0.42], K.metal, s * 0.03);
    var pul = 0.6 + 0.4 * Math.sin(t * 4);
    halo(c, cx, cy - s * 0.45, s * 0.14, 'rgba(255,61,203,A)', 0.7 * pul);
    c.beginPath(); c.arc(cx, cy - s * 0.45, s * 0.05, 0, Math.PI * 2); c.fillStyle = K.mag; c.fill();
    rr(c, cx - s * 0.48, cy - s * 0.12, s * 0.1, s * 0.22, s * 0.04); c.fillStyle = '#22B8D6'; c.fill();
    rr(c, cx + s * 0.38, cy - s * 0.12, s * 0.1, s * 0.22, s * 0.04); c.fill();
    var g = c.createLinearGradient(0, cy - s * 0.3, 0, cy + s * 0.26);
    g.addColorStop(0, '#2A4182'); g.addColorStop(1, '#14214A');
    rr(c, cx - s * 0.4, cy - s * 0.3, s * 0.8, s * 0.56, s * 0.16); c.fillStyle = g; c.fill(); neon(c, K.cyan, Math.max(1, s * 0.022));
    rr(c, cx - s * 0.31, cy - s * 0.21, s * 0.62, s * 0.38, s * 0.1); c.fillStyle = '#040A18'; c.fill();
    var cl = (t % 4) < 0.13 ? 0.15 : 1;
    [-1, 1].forEach(function (k) {
      rr(c, cx + k * s * 0.13 - s * 0.055, cy - s * 0.05 - s * 0.075 * cl, s * 0.11, s * 0.15 * cl, s * 0.045);
      c.fillStyle = K.cyan; c.fill();
    });
    if (parle) {
      var o = 0.3 + 0.7 * Math.abs(Math.sin(t * 14));
      c.beginPath(); c.ellipse(cx, cy + s * 0.1, s * 0.07, s * 0.04 * o + s * 0.006, 0, 0, Math.PI * 2); c.fillStyle = K.mag; c.fill();
    } else {
      c.beginPath(); c.arc(cx, cy + s * 0.05, s * 0.07, 0.4, Math.PI - 0.4); c.strokeStyle = K.mag; c.lineWidth = s * 0.025; c.lineCap = 'round'; c.stroke();
    }
    rr(c, cx - s * 0.22, cy + s * 0.29, s * 0.44, s * 0.14, s * 0.06); c.fillStyle = '#1A2B57'; c.fill(); neon(c, 'rgba(34,228,255,0.6)', 1);
  };
})(window.L);
