/* Le Labo de Gabriel — calcul du courant (vraie loi d'Ohm, analyse nodale).
   Chaque borne est un nœud. Fils et interrupteurs fermés = presque 0 ohm.
   Pile = source de tension avec petite résistance interne.
   Ampoule, moteur, ventilateur, sonnette = 1 ohm. LED = ne passe que dans un sens. */
window.L = window.L || {};
(function (L) {
  'use strict';
  var V = 1, RINT = 0.05, RFIL = 0.01, GMIN = 1e-6;
  L.COURT = 4; // au-delà : court-circuit (la pile chauffe)

  function resoudreMatrice(n, el) {
    var G = [], J = [], i, j, k;
    for (i = 0; i < n; i++) { G.push(new Array(n + 1).fill(0)); G[i][i] = GMIN; }
    el.forEach(function (e) {
      var g = (e.diode && !e.on) ? 0 : e.g;
      if (g) { G[e.a][e.a] += g; G[e.b][e.b] += g; G[e.a][e.b] -= g; G[e.b][e.a] -= g; }
      if (e.j) { G[e.a][n] += e.j; G[e.b][n] -= e.j; }
    });
    // élimination de Gauss avec pivot partiel
    for (k = 0; k < n; k++) {
      var piv = k;
      for (i = k + 1; i < n; i++) if (Math.abs(G[i][k]) > Math.abs(G[piv][k])) piv = i;
      var tmp = G[k]; G[k] = G[piv]; G[piv] = tmp;
      var d = G[k][k]; if (Math.abs(d) < 1e-15) continue;
      for (i = k + 1; i < n; i++) {
        var f = G[i][k] / d; if (!f) continue;
        for (j = k; j <= n; j++) G[i][j] -= f * G[k][j];
      }
    }
    var X = new Array(n).fill(0);
    for (i = n - 1; i >= 0; i--) {
      var s = G[i][n];
      for (j = i + 1; j < n; j++) s -= G[i][j] * X[j];
      X[i] = Math.abs(G[i][i]) < 1e-15 ? 0 : s / G[i][i];
    }
    return X;
  }

  /* forcer = { idInterrupteur: true/false } pour tester "et si on appuyait ?" */
  L.resoudre = function (pieces, fils, forcer) {
    var idx = {}, n = 0, el = [];
    function nd(k) { if (idx[k] === undefined) idx[k] = n++; return idx[k]; }
    pieces.forEach(function (p) {
      var t = L.types[p.type];
      if (t.role === 'deco') return;
      var a = nd(p.id + ':' + t.bornes[0].id), b = nd(p.id + ':' + t.bornes[1].id);
      if (t.role === 'source') {
        var ri = t.Rint || RINT, v = (t.V || V) * (t.solaire ? (p.lux ? 1 : 0) : 1);
        el.push({ a: a, b: b, g: 1 / ri, j: v / ri, p: p });
      }
      else if (t.role === 'inter') {
        var f = (forcer && forcer[p.id] !== undefined) ? forcer[p.id] : !!p.ferme;
        if (f) el.push({ a: a, b: b, g: 1 / RFIL, p: p });
        else el.push({ a: a, b: b, g: 0, p: p });
      } else if (t.role === 'mesure') {
        // compteur : laisse passer le courant comme un fil, et mémorise ce qui le traverse
        el.push({ a: a, b: b, g: 1 / RFIL, p: p });
      } else if (t.role === 'fusible') {
        // fusible : fil tant qu'il n'a pas fondu, puis coupure
        el.push({ a: a, b: b, g: p.grille ? 0 : 1 / RFIL, p: p });
      } else el.push({ a: a, b: b, g: 1 / (t.R || 1), p: p, diode: !!t.diode, on: true });
    });
    fils.forEach(function (f) {
      if (idx[f.a] === undefined || idx[f.b] === undefined) return;
      el.push({ a: idx[f.a], b: idx[f.b], g: 1 / RFIL, f: f });
    });
    var X = [];
    for (var it = 0; it < 8; it++) {
      X = resoudreMatrice(n, el);
      var change = false;
      el.forEach(function (e) {
        if (!e.diode) return;
        var on = X[e.a] - X[e.b] > 0;
        if (on !== e.on) { e.on = on; change = true; }
      });
      if (!change) break;
    }
    var res = { I: {}, IF: {}, court: false, piles: {} };
    el.forEach(function (e) {
      var g = (e.diode && !e.on) ? 0 : e.g, i = g * (X[e.a] - X[e.b]);
      if (e.j) { i = e.j - i; if (i > L.COURT) { res.court = true; res.piles[e.p.id] = true; } }
      if (e.p) res.I[e.p.id] = i; else res.IF[e.f.id] = i;
    });
    return res;
  };
})(window.L);
