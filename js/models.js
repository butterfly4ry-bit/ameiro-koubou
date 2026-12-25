/* ============================================================
   models.js — 素材・人・飴のかたち（ぜんぶ計算で作る）
   ============================================================ */
(function (global) {
  'use strict';
  var Geo = G3.Geo, V = G3.V, sh = PX.shade;
  var PI = Math.PI;

  /* 平らな面でカットされた結晶 */
  function gem(g, r, h, tip, n, r0) {
    var ring = function (y, rr) { var a = []; for (var i = 0; i < n; i++) a.push([Math.cos(i / n * PI * 2) * rr, y, Math.sin(i / n * PI * 2) * rr]); return a; };
    var L = [ring(0, r0 || r * .75), ring(h * .22, r), ring(h - tip, r * .92)], top = [r * .12, h, 0], bot = [0, 0, 0];
    var face = function (p) { var nn = V.norm(V.cross(V.sub(p[2], p[0]), V.sub(p[1], p[0]))), id = p.map(function (q) { return g.vert(q, nn); }); g.tri(id[0], id[1], id[2]); if (id[3] !== undefined) g.tri(id[0], id[2], id[3]); };
    for (var i = 0; i < n; i++) { var j = (i + 1) % n; face([bot, L[0][i], L[0][j]].reverse()); for (var k = 0; k < 2; k++) face([L[k][i], L[k][j], L[k + 1][j], L[k + 1][i]]); face([L[2][i], L[2][j], top]); }
  }
  /* 立体の星 */
  function star3(g, R, th) {
    var pt = []; for (var i = 0; i < 10; i++) { var a = PI / 2 + i * PI / 5, r = i % 2 ? R * .46 : R; pt.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
    [1, -1].forEach(function (s) {
      for (var i = 0; i < 10; i++) { var p = pt[i], q = pt[(i + 1) % 10], c = [0, 0, th * s], n = V.norm(V.cross(V.sub(q, p), V.sub(c, p))); if (n[2] * s < 0) n = V.mul(n, -1); g.tri(g.vert(p, n), g.vert(q, n), g.vert(c, n)); }
    });
  }
  function fib(i, n) { var y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }
  function leafPair(g, y, a, L, W, c, ro) {
    [0, PI].forEach(function (k) { g.push().t(0, y, 0).ry(a + k).rx(1.0); g.col(c, { ro: ro || .95 }).petal(L, W, L * .25); g.pop(); });
  }
  function heap(g, r, h, c, o) {
    var pr = []; for (var i = 0; i <= 8; i++) { var k = i / 8; pr.push([r * Math.cos(k * PI / 2), h * Math.pow(Math.sin(k * PI / 2), 1.3)]); }
    g.col(c, o).lathe(pr, 20);
  }
  function woodDish(g, r) {
    g.col('#9a6a40', { ro: .6, pa: 1 }).latheHard([[0, -.36], [r * .55, -.36]], 24);
    g.lathe([[r * .55, -.36], [r * .8, -.28], [r, -.12], [r * 1.02, -.08], [r * .96, -.08], [r * .86, -.16], [0, -.2]], 28);
  }

  var SP = {
    berry: function (g, m) {
      var c = m.c;
      [[-.2, -.14, .05, .25], [.2, -.1, .02, .24], [.0, -.2, .28, .22]].forEach(function (b, k) {
        if (m.id === 'fieldberry') {
          g.push().t(b[0], b[1], b[2]).rz(k ? -.2 : .25).col(c.main, { ro: .28 }).lathe([[0, -.26], [.08, -.23], [.17, -.1], [.2, .04], [.15, .15], [0, .18]], 20);
          g.col('#f7d98a', { ro: .5 }); for (var i = 0; i < 20; i++) { var q = fib(i, 20), yy = q[1] * .19 - .03, rr = .195 * Math.sqrt(Math.max(0, 1 - q[1] * q[1])) * (1 - Math.max(0, -q[1]) * .1) + .004; g.at(q[0] * rr, yy, q[2] * rr, function () { g.ball(.012, 6); }); }
          for (var s = 0; s < 6; s++) { g.push().t(0, .16, 0).ry(s * PI / 3).rx(1.25).col('#5f9a4c', { ro: .95 }).petal(.15, .04, -.03); g.pop(); }
          g.pop();
        } else {
          g.push().t(b[0], b[1], b[2]);
          for (var n = 0; n < 26; n++) { var f = fib(n, 26); g.at(f[0] * b[3] * .72, f[1] * b[3] * .85, f[2] * b[3] * .72, function () { g.col(n % 3 ? c.main : sh(c.main, .08), { ro: .22 }).ball(b[3] * .36, 9); }); }
          g.pop();
        }
      });
      g.col('#6b4a2c', { ro: .8 }).tube([[-.2, .05, .05], [-.1, .28, 0], [0, .42, -.02]], .014); g.tube([[.2, .08, .02], [.1, .3, 0], [0, .42, -.02]], .014);
      g.push().t(0, .4, 0).rz(-1).rx(.4).col(c.accent, { ro: .95 }).petal(.34, .12, .08); g.pop();
      g.push().t(0, .4, 0).rz(1.1).rx(.5).petal(.28, .1, .08); g.pop();
    },
    flower: function (g, m) {
      var c = m.c, i, gr = { ro: .95 };
      if (m.id === 'lavender') {
        for (var s = 0; s < 3; s++) {
          var dx = (s - 1) * .17, lean = (s - 1) * -.22; g.push().t(dx * .4, -.5, 0).rz(lean);
          g.col('#7d9a63', gr).tube([[0, 0, 0], [0, .4, .01], [0, .95, 0]], .012);
          for (i = 0; i < 26; i++) { var y = .42 + i * .021, a = i * 2.4, rr = .055 * Math.sin((i + 3) / 30 * PI) + .012; g.push().t(Math.cos(a) * rr, y, Math.sin(a) * rr).s(1, 1.35, 1); g.col(i % 4 ? c.main : c.light, { ro: .7 }).ball(.032, 7); g.pop(); }
          g.pop();
        }
        return;
      }
      if (m.id === 'bellflower') {
        g.col('#6f9a5c', gr).tube([[-.12, -.5, 0], [-.1, -.1, 0], [0, .3, 0], [.16, .4, 0], [.24, .32, 0]], .016);
        [[.24, .3, 0, 1], [-.02, .16, .06, .8], [-.16, -.06, -.02, .62]].forEach(function (b, k) {
          g.push().t(b[0], b[1], b[2]).rz(k ? .35 : -.15).s(b[3]).rx(PI);
          g.col(c.main, { ro: .94, em: .08 }).lathe([[.02, 0], [.09, .03], [.13, .14], [.14, .25], [.2, .35], [.24, .38]], 20);
          g.col(c.accent, { ro: .5, em: .5 }).at(0, .3, 0, function () { g.ball(.035, 8); }); g.pop();
        });
        g.push().t(-.12, -.4, 0).rz(.9).col('#7da765', gr).petal(.36, .08, .08); g.pop(); return;
      }
      var lily = m.id === 'waterlily', cham = m.id === 'chamomile';
      if (lily) {
        g.push().t(0, -.22, 0).col('#5f9a72', { ro: .55 }).cyl(.48, .46, .03, 28); g.pop();
        [[8, .42, 1.12], [8, .38, .78], [6, .3, .42]].forEach(function (L, k) { for (i = 0; i < L[0]; i++) { g.push().t(0, -.18, 0).ry(i / L[0] * PI * 2 + k * .4).rx(L[2]).col(k ? c.light : c.main, gr).petal(L[1], .1, -.1, 1.2); g.pop(); } });
        g.col('#f2c64a', { ro: .8 }).at(0, -.1, 0, function () { g.ball(.08, 10); }); return;
      }
      g.col('#7a9c58', gr).tube([[.06, -.52, 0], [.02, -.2, 0], [0, .1, 0]], .018);
      leafPair(g, -.34, .3, .3, .07, '#7fa765');
      g.push().t(0, .12, 0).rx(.75);
      var n = cham ? 13 : 5;
      for (i = 0; i < n; i++) { g.push().ry(i / n * PI * 2).rx(cham ? 1.45 : 1.1).col(i % 2 ? c.main : c.light, gr).petal(cham ? .34 : .36, cham ? .055 : .17, cham ? .03 : -.06, cham ? 1.3 : 1); g.pop(); }
      g.col(cham ? '#e9b32e' : c.accent, { ro: .8 }).push().s(1, .6, 1).ball(cham ? .12 : .07, 14); g.pop(); g.pop();
    },
    leaf: function (g, m) {
      var c = m.c, i, gr = { ro: .95 };
      if (m.id === 'lemongrass') {
        for (i = 0; i < 11; i++) { var a = i * 2.4; g.push().t(Math.cos(a) * .05, -.5, Math.sin(a) * .05).ry(a).rx(.1 + .028 * i).col(i % 3 ? c.main : c.light, gr).petal(1.0 - i * .03, .035, .16 + i * .02, 1.6); g.pop(); }
        g.at(0, -.3, 0, function () { g.col('#c9a05c', { ro: .9 }).torus(.075, .016, 18, 6); }); return;
      }
      if (m.id === 'firbud') {
        g.col('#7a5a3a').tube([[-.05, -.5, 0], [0, 0, 0], [.02, .42, 0]], .02);
        for (i = 0; i < 90; i++) { var k = i / 90, an = i * 2.4; g.push().t(k * .02, -.34 + k * .78, 0).ry(an).rx(.95 - k * .55).col(k > .6 ? c.light : (i % 3 ? c.main : c.dark), gr).petal(.24 * (1.1 - k * .7), .014, .02, 1.2); g.pop(); } return;
      }
      if (m.id === 'clover') {
        g.col('#6fa552', gr).tube([[.05, -.5, 0], [.02, -.15, .02], [0, .12, 0]], .018);
        g.push().t(0, .12, 0).rx(.7);
        for (i = 0; i < 4; i++) { g.push().ry(i * PI / 2 + .4).rx(1.35); [-1, 1].forEach(function (s) { g.push().rz(s * .34).col(c.main, gr).petal(.36, .12, .04, 1.5); g.pop(); g.push().rz(s * .3).t(0, 0, .012).col(c.light, gr).petal(.2, .025, .02, 1.5); g.pop(); }); g.pop(); }
        g.pop(); return;
      }
      g.col('#4f8a62', gr).tube([[0, -.5, 0], [.02, 0, 0], [0, .36, 0]], .02);
      [[-.28, 0, .34, .15], [-.04, 1.5, .32, .14], [.16, .2, .26, .115], [.3, 1.6, .18, .08]].forEach(function (l, k) { leafPair(g, l[0], l[1], l[2], l[3], k % 2 ? c.light : c.main); });
      g.push().t(0, .34, 0).col(c.light, gr).petal(.14, .05, .03); g.pop();
    },
    crystal: function (g, m) {
      var c = m.c;
      if (m.id === 'stardust') { g.col(c.main, { ro: .18, em: .45, me: .25 }); g.push().rx(-.15).ry(.25); star3(g, .46, .17); g.pop(); [[.38, .34], [-.4, .26], [.36, -.34]].forEach(function (q) { g.push().t(q[0], q[1], .05).col(c.accent, { ro: .2, em: .7 }); star3(g, .09, .04); g.pop(); }); return; }
      if (m.id === 'sapgem') { g.push().t(0, -.36, 0).rz(.16).col(c.main, { ro: .1, em: .22 }); gem(g, .3, .74, .24, 7, .2); g.pop(); g.push().t(.2, -.36, .14).rz(-.35).col(c.light, { ro: .1, em: .2 }); gem(g, .14, .36, .14, 6); g.pop(); return; }
      [[0, 0, 0, .17, .9, 0], [.2, 0, .06, .11, .58, -.34], [-.19, 0, .08, .12, .64, .3], [.03, 0, .2, .09, .4, 0]].forEach(function (q, i) { g.push().t(q[0], -.46, q[2]).rz(q[5]).rx(i === 3 ? .4 : 0).col(i % 2 ? c.accent : c.main, { ro: .06, em: .18 }); gem(g, q[3], q[4], q[4] * .3, 6); g.pop(); });
    },
    drop: function (g, m) {
      var c = m.c, pr = []; for (var i = 0; i <= 20; i++) { var a = i / 20 * PI, r = Math.sin(a) * Math.pow(Math.sin(a / 2), i > 10 ? 0 : 0); pr.push([.3 * Math.sin(a) * Math.pow(1 - i / 20 * .999, .62) * 1.35, -.42 + i / 20 * .92]); }
      g.col(c.main, { ro: .04, em: .28 }).lathe(pr, 28);
      g.at(.26, -.34, .16, function () { g.col(c.light, { ro: .04, em: .28 }).ball(.08, 14); }); g.at(-.28, -.36, .1, function () { g.ball(.055, 12); });
    },
    jar: function (g, m) {
      var c = m.c;
      if (m.id === 'oldbook') { [[0, .1, 0], [.05, -.25, .06], [-.04, .5, .12]].forEach(function (q, i) { g.push().t(q[0], -.1 + q[2] * .6, q[2]).rx(-.35).rz(q[1]).col(i === 1 ? c.light : c.main, { ro: .95, pa: 4 }).box(.56, .72, .012, .004); g.col(c.accent, { ro: .9 }); for (var k = 0; k < 6; k++) { g.at(-.03 * (k % 2), .24 - k * .09, .009, function () { g.box(.38 - (k % 3) * .06, .014, .003, 0); }); } g.pop(); }); return; }
      g.col(c.main, { ro: .07, em: .2 }).lathe([[0, -.44], [.24, -.44], [.31, -.38], [.33, -.1], [.3, .1], [.22, .18]], 28);
      g.col('#f4e6c8', { ro: .9, pa: 5 }).lathe([[.36, .1], [.31, .19], [.27, .24], [.26, .32], [.2, .36], [0, .37]], 24);
      g.at(0, .22, 0, function () { g.col('#b8653f', { ro: .8 }).torus(.265, .018, 24, 6); });
      g.push().t(0, -.14, .325).col('#f8efd8', { ro: .9 }).box(.26, .2, .01, .004); g.pop();
      g.push().t(.3, .34, -.1).rz(-.7).col('#a8774a', { ro: .6, pa: 2 }).cyl(.018, .018, .34, 8); g.pop();
    },
    root: function (g, m) {
      var c = m.c;
      if (m.id === 'vanilla') { for (var i = 0; i < 6; i++) { var a = (i - 2.5) * .13; g.push().ry(i * .5).rz(a).col(i % 2 ? c.main : c.dark, { ro: .42 }).tube([[0, -.5, 0], [.02, -.2, .02], [0, .2, 0], [.05, .5, .02]], function (k) { return .034 * (1 - Math.pow(Math.abs(k - .5) * 2, 6) * .7); }, 7); g.pop(); } g.col('#e9d3a6', { ro: .9 }).at(0, -.02, 0, function () { g.torus(.1, .022, 20, 6); }); g.push().t(.2, .22, .1).col('#fbf3dc', { ro: .95 }); for (var p = 0; p < 5; p++) { g.push().rz(p * PI * .4).petal(.2, .05, .06); g.pop(); } g.pop(); return; }
      [[0, 0, 0, .27, .19, .18, .2], [.25, .1, 0, .17, .13, .13, .7], [-.24, .02, .03, .17, .12, .12, -.5], [.05, .2, .02, .11, .17, .11, .1], [-.13, -.17, .02, .11, .14, .1, .5], [.34, .24, 0, .08, .1, .08, .2]].forEach(function (q) { g.push().t(q[0], q[1], q[2]).rz(q[6]).s(q[3], q[4], q[5]).col(c.main, { ro: .75, pa: 4 }).ball(1, 18); g.pop(); g.push().t(q[0], q[1], q[2]).rz(q[6]).rx(PI / 2).col(c.dark, { ro: .85 }).torus(q[3] * .99 * .8, .006, 20, 5); g.pop(); });
    },
    powder: function (g, m) {
      var c = m.c; woodDish(g, .44); g.push().t(0, -.17, 0);
      heap(g, .36, .3, c.main, { ro: m.id === 'sugar' || m.id === 'riversalt' ? .55 : .85, pa: 4 });
      var R = PX.rng(m.id), rb = ['#ff9eb4', '#ffd980', '#a5e6a0', '#8fd0ff', '#cfa8ff'];
      for (var i = 0; i < 46; i++) { var a = R() * 6.28, k = Math.sqrt(R()), y = .3 * Math.pow(Math.max(0, 1 - k * k), .6); g.push().t(Math.cos(a) * k * .36, y, Math.sin(a) * k * .36).ry(R() * 3).rx(R() * 3).col(m.id === 'rainbowdust' ? rb[i % 5] : (i % 3 ? c.light : c.main), { ro: .2, em: m.id === 'rainbowdust' ? .5 : .06 }).box(.034, .034, .034, .004); g.pop(); }
      g.pop();
    },
    mushroom: function (g, m) {
      var c = m.c; [[0, 0, 0, 1], [.27, -.14, .1, .55]].forEach(function (q) {
        g.push().t(q[0], q[1], q[2]).s(q[3]); g.col(c.light, { ro: .85 }).lathe([[0, -.46], [.13, -.45], [.1, -.25], [.09, .02]], 18);
        g.col(c.main, { ro: .5 }).lathe([[.06, -.02], [.3, -.03], [.38, .02], [.36, .14], [.24, .29], [.1, .35], [0, .36]], 26);
        g.col('#fff6e4', { ro: .8 });[[.2, .22, .17], [-.17, .24, .18], [0, .33, .05], [.32, .1, -.03], [-.3, .1, .1], [.02, .17, .32]].forEach(function (d, i) { g.push().t(d[0], d[1], d[2]).s(1, .6, 1).ball(.045 + .015 * (i % 2), 10); g.pop(); }); g.pop();
      });
    },
    acorn: function (g, m) {
      var c = m.c;
      if (m.id === 'cacao') { g.push().rz(.7).col(c.main, { ro: .5 }); g.grid(40, 16, function (u, v) { var a = -u * PI * 2, b = (v - .5) * PI, r = (.2 + .018 * Math.cos(a * 9)) * Math.pow(Math.cos(b), .75); return [[r * Math.cos(a), Math.sin(b) * .44, r * Math.sin(a)], V.norm([Math.cos(a) * Math.cos(b), Math.sin(b) * .5, Math.sin(a) * Math.cos(b)])]; }); g.pop(); [[.26, -.32, .16], [.05, -.38, .26], [-.2, -.34, .2]].forEach(function (q, i) { g.push().t(q[0], q[1], q[2]).ry(i).s(.11, .065, .07).col(c.dark, { ro: .5 }).ball(1, 12); g.pop(); }); return; }
      [[-.12, 0, 0, 1, .18], [.24, -.12, .1, .72, -.4]].forEach(function (q) {
        g.push().t(q[0], q[1], q[2]).s(q[3]).rz(q[4]); g.col(c.main, { ro: .22 }).lathe([[0, -.42], [.03, -.38], [.14, -.29], [.22, -.1], [.22, .06]], 24);
        g.col(c.dark, { ro: .85 }).lathe([[.2, .0], [.27, .03], [.27, .1], [.2, .2], [.05, .26], [0, .26]], 24);
        g.col(c.accent, { ro: .85 }); for (var i = 0; i < 34; i++) { var f = i / 34, a = i * 2.4, r = .265 * Math.cos(f * 1.4), y = .06 + f * .17; g.push().t(Math.cos(a) * r, y, Math.sin(a) * r).s(1, .6, 1).ball(.034, 6); g.pop(); }
        g.tube([[0, .25, 0], [.02, .34, 0], [.05, .4, 0]], .02, 6); g.pop();
      });
    },
    fluff: function (g, m) {
      g.col('#8fae66', { ro: .9 }).tube([[.05, -.52, 0], [.02, -.2, 0], [0, .08, 0]], .016); g.push().t(0, .12, 0);
      g.col('#a89a6c', { ro: .9 }).ball(.05, 10);
      for (var i = 0; i < 70; i++) { var f = fib(i, 70), e = V.mul(f, .3); g.col('#d9d0b8', { ro: .95 }).tube([V.mul(f, .05), e], .0028, 3); g.push().t(e[0], e[1], e[2]).col('#ffffff', { ro: .95, em: .12 }).ball(.026, 5); g.pop(); }
      g.pop();
    },
    shell: function (g, m) {
      var c = m.c;[1, -1].forEach(function (s) {
        g.push().t(0, -.32, 0).rx(-.35); g.col(s > 0 ? c.main : c.light, { ro: .25 });
        g.grid(44, 10, function (u, v) { var a = (u - .5) * 2.35, rg = Math.cos(a * 15) * .018 * v, r = .78 * v * (1 - .06 * Math.abs(a)); return [[Math.sin(a) * r, Math.cos(a) * r, s * .006 + .17 * Math.sin(v * PI * .8) + rg], V.norm([Math.sin(a) * .3 + Math.sin(a * 15) * .5 * v, -.3 + v * .8, s])]; }); g.pop();
      });
      g.push().t(0, -.33, .05).s(.13, .07, .06).col(c.accent, { ro: .4 }).ball(1, 12); g.pop();
    },
    citrus: function (g, m) {
      var c = m.c; g.push().t(-.08, .02, -.06).rz(.5).col(c.main, { ro: .4, pa: 4 }).lathe([[0, -.42], [.04, -.4], [.09, -.35], [.22, -.23], [.28, 0], [.22, .23], [.09, .35], [.05, .4], [0, .42]], 28); g.pop();
      g.push().t(.2, -.22, .22).rx(.5).ry(.3); g.push().rx(PI / 2).col(c.main, { ro: .4 }).cyl(.23, .23, .05, 28); g.pop(); g.push().t(0, 0, .052); g.col('#fff6cf', { ro: .5 }); g.push().rx(PI / 2).cyl(.21, .21, .003, 28); g.pop();
      for (var i = 0; i < 9; i++) { g.push().rz(i * PI * 2 / 9).t(0, .02, .005).col('#ffe05a', { ro: .15, em: .12 }).petal(.18, .058, .0, 1.9); g.pop(); } g.pop(); g.pop();
      g.push().t(-.28, .36, -.05).rz(.9).col('#6fa552', { ro: .95 }).petal(.32, .1, .08); g.pop();
    },
    bottle: function (g) {
      g.col('#fdfaf2', { ro: .12, em: .06 }).lathe([[0, -.48], [.2, -.48], [.23, -.44], [.23, .02], [.2, .13], [.11, .24], [.1, .34]], 26);
      g.col('#dfe8ea', { ro: .06 }).lathe([[.105, .33], [.125, .35], [.125, .39], [.1, .4], [0, .4]], 22);
      g.col('#e8b9c4', { ro: .85, pa: 5 }).lathe([[.17, .33], [.145, .39], [.13, .43], [0, .44]], 22); g.at(0, .36, 0, function () { g.col('#8a6a44').torus(.135, .012, 20, 5); });
      g.push().t(0, -.18, .228).col('#a9c9d8', { ro: .8 }).box(.2, .16, .012, .004); g.pop();
    }
  };
  function material(m) { var g = new Geo(); (SP[m.shape] || SP.berry)(g, m); return g; }

  /* ==================================================== 人
     背の高さ およそ1.5。顔は+Z向き */
  function person(look, hero) {
    var o = {}, g = new Geo(), cl = look.cloth, sk = look.skin, hr = look.hair, i;
    var dk = sh(cl, -.28), lt = sh(cl, .3);
    /* 体 */
    g.col(cl, { ro: .88, pa: 5 }).lathe([[0, .06], [.33, .06], [.35, .1], [.31, .3], [.25, .55], [.2, .74], [.13, .84], [0, .86]], 30);
    g.col(dk, { ro: .88 }).lathe([[.335, .055], [.362, .085], [.35, .125], [.33, .13]], 30);
    g.col(lt, { ro: .88 }); g.push().t(0, .8, 0).s(1, .6, 1).torus(.135, .045, 26, 10); g.pop();
    g.col('#5d4630', { ro: .5 }); [-.12, .12].forEach(function (x) { g.egg(x, .04, .1, 12); g.push().t(x, .045, .09).s(.085, .05, .13).ball(1, 12); g.pop(); });
    /* 金ボタン */
    [.68, .58, .48].forEach(function (y, k) { g.push().t(0, y, .225 + k * .024).col('#d9a94a', { ro: .3, me: .8 }).ball(.018, 8); g.pop(); });
    if (look.acc === 'apron') { g.col('#fbf4e4', { ro: .92, pa: 5 }).push().grid(12, 6, function (u, v) { var a = (u - .5) * 1.7, y = .14 + v * .5, r = .365 - v * .125; return [[Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a), .25, Math.cos(a)]]; }); g.pop(); g.push().t(0, .33, .335).rx(-.2).col('#f0d9dc', { ro: .9 }).box(.16, .11, .012, .005); g.pop(); }
    if (look.acc === 'scarf' || hero) { g.col(hero ? '#b9a4dc' : '#cfc0eb', { ro: .93, pa: 5 }); g.push().t(0, .82, 0).torus(.15, .058, 26, 10); g.pop(); g.push().t(.09, .8, .15).rz(PI - .15).rx(-.12).petal(.36, .06, .03, 1.7); g.pop(); }
    if (look.acc === 'bag') { g.col('#8a5f3a', { ro: .6 }).push().t(.3, .36, .14).ry(.5).box(.24, .2, .1, .03); g.t(0, .05, .052).col('#6b4526', { ro: .6 }).box(.24, .11, .012, .01); g.pop(); g.col('#6b4526').tube([[.26, .46, .16], [.1, .68, .23], [-.12, .82, .1]], .014, 6); g.push().t(.24, .5, .2).rz(.2).col('#fdf6e6').box(.13, .09, .006, .002); g.pop(); }
    o.body = g;
    /* 頭（首のつけ根が原点） */
    g = new Geo(); var hy = .3;
    g.push().t(0, hy, 0);
    g.col(sk, { ro: .78 }).push().s(1.04, .98, .98).ball(.3, 30); g.pop();
    g.egg(0, 0, 0, 4);
    [-1, 1].forEach(function (s) { g.push().t(s * .305, -.03, 0).s(.045, .065, .05).col(sk, { ro: .78 }).ball(1, 10); g.pop(); });
    g.col(sh(sk, -.1), { ro: .7 }).push().t(0, -.055, .297).s(.022, .018, .02).ball(1, 8); g.pop();
    g.col('#f0949c', { ro: .95 }); [-1, 1].forEach(function (s) { g.push().ry(s * .62).rx(.24).t(0, 0, .2925).s(.052, .034, .008).ball(1, 12); g.pop(); });
    g.col('#a85a50', { ro: .9 }).tube([[-.034, -.112, .279], [-.016, -.126, .2805], [.016, -.126, .2805], [.034, -.112, .279]], .0062, 6);
    /* 髪 */
    var H = { ro: .55 }, st = look.style, hd = sh(hr, -.18);
    var cap = function (r, yb, zf) { /* 後頭部をつつむ髪。前は額をあける */
      g.col(hr, H).grid(72, 14, function (u, v) {
        var a = -u * PI * 2, f = Math.sin(a), low = f > 0 ? yb + (zf - yb) * Math.pow(f, .4) : yb;
        if (f > 0) low += (Math.abs(Math.sin((a + .22) * 3.5)) * .17 - .12) * Math.min(1, f * 3);
        var b = low + (PI / 2 - low) * v;
        var w = 1 + .012 * Math.sin(a * 17) * (1 - v), n = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
        return [[n[0] * r * w * 1.03, n[1] * r * w, n[2] * r * w], n];
      });
    };
    if (st === 'bald') {
      g.col(hr, H); if (look.hat !== 'chef') [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) { g.push().ry(s * (1.25 + i * .22)).t(0, -.02 - (i % 2) * .03, .28).s(.075, .1, .05).ball(1, 10); g.pop(); } });
      [-1, 1].forEach(function (s) { g.push().t(s * .055, -.082, .285).rz(s * .3).s(.062, .024, .022).ball(1, 10); g.pop(); g.push().t(s * .11, .095, .278).rz(-s * .18).s(.045, .014, .014).ball(1, 8); g.pop(); });
      if (look.hat === 'chef') cap(.312, -.1, .75);
    } else if (st === 'long') {
      cap(.324, -.35, .5);
      g.col(hr, H).grid(26, 8, function (u, v) { var a = PI + (u - .5) * -3.5 + PI * .5 + PI, r = .315 + v * .03, y = .02 - v * .58; a = -PI / 2 + (u - .5) * 3.5; var w = 1 + .02 * Math.sin(u * 60); return [[Math.cos(a) * r * w, y, Math.sin(a) * r * w * .92], [Math.cos(a), .1, Math.sin(a)]]; });
    } else if (st === 'twin') {
      cap(.324, -.25, .5);
      [-1, 1].forEach(function (s) { g.push().t(s * .33, .0, -.04); g.col('#f0c86a', { ro: .5 }).ball(.036, 10); g.col(hr, H); [[.03, -.09, .095], [.05, -.2, .09], [.05, -.3, .07], [.04, -.37, .04]].forEach(function (q) { g.push().t(s * q[0], q[1], 0).s(q[2], q[2] * 1.05, q[2]).ball(1, 14); g.pop(); }); g.pop(); });
    } else if (st === 'bun') {
      cap(.324, -.4, .5);
      if (!look.hat) { g.col(hr, H).push().t(0, .33, -.05).s(1, .85, 1).ball(.125, 18); g.pop(); g.push().t(0, .25, -.04).col(look.acc === 'flower' ? '#e2919a' : hd, H).torus(.09, .02, 20, 6); g.pop(); }
      else g.col(hr, H).push().t(0, -.16, -.29).ball(.1, 14), g.pop();
    } else {
      cap(.324, -.32, .5);
      [[0, .33, 0, .1], [.08, .3, -.1, -.5], [-.09, .31, -.05, .6]].forEach(function (q) { g.push().t(q[0], q[1] - .03, q[2]).rz(q[3]).petal(.12, .04, .04); g.pop(); });
    }
    /* 帽子 */
    var hc = hero ? '#7f93b8' : sh(cl, -.22), hb = sh(hc, -.25);
    if (look.hat === 'point') {
      g.push().t(0, .15, -.02).rx(-.12);
      g.col(hc, { ro: .9, pa: 5 }).lathe([[.31, .0], [.5, -.02], [.53, .0], [.5, .025], [.3, .05]], 34);
      g.grid(28, 12, function (u, v) { var a = -u * PI * 2, r = .305 * Math.pow(1 - v, .8) + .012, by = v * v; return [[Math.cos(a) * r + by * .13, .02 + v * .5 - by * .05, Math.sin(a) * r - by * .1], V.norm([Math.cos(a), .55, Math.sin(a)])]; });
      g.col(hero ? '#e9d9a4' : hb, { ro: .6 }).lathe([[.302, .03], [.318, .045], [.298, .115], [.28, .12]], 32);
      g.push().t(.142, .475, -.1).col('#f6dc82', { ro: .25, em: .7 }).ball(.04, 12); g.pop();
      if (hero) { [[.24, .09, .2, '#e2919a'], [.17, .075, .26, '#fff1d6'], [.28, .07, .13, '#c0a8dd']].forEach(function (q) { g.push().t(q[0], q[1], q[2]).ry(.8).rx(-.1); for (i = 0; i < 5; i++) { g.push().rz(i * PI * .4).col(q[3], { ro: .95 }).petal(.055, .024, .012); g.pop(); } g.col('#f2c64a').ball(.013, 8); g.pop(); }); }
      g.pop();
    } else if (look.hat === 'cap') {
      g.push().t(0, .1, 0).col(hc, { ro: .85, pa: 5 }).lathe([[.325, 0], [.35, .06], [.35, .14], [.26, .24], [.1, .27], [0, .272]], 30);
      g.col(hb, { ro: .7 }).lathe([[.327, -.01], [.337, 0], [.337, .05], [.327, .055]], 30); g.push().t(0, .0, .26).rx(.18).s(.25, .02, .17).ball(1, 18); g.pop(); g.pop();
    } else if (look.hat === 'wide') {
      g.push().t(0, .13, 0).rx(-.08).col(hc, { ro: .85, pa: 15 }).lathe([[.3, .01], [.45, -.01], [.6, .0], [.62, .015], [.45, .02], [.31, .04]], 36); g.lathe([[.32, .02], [.3, .16], [.25, .24], [.1, .25], [0, .24]], 30); g.col('#c98f45', { ro: .6 }).lathe([[.322, .03], [.33, .04], [.318, .1], [.308, .1]], 30); g.pop();
    } else if (look.hat === 'chef') {
      g.push().t(0, .17, 0).col('#fbf8f0', { ro: .9 }).lathe([[.26, 0], [.275, .01], [.275, .17], [.26, .18]], 28); for (i = 0; i < 9; i++) { var a = i / 9 * PI * 2; g.push().t(Math.cos(a) * .18, .25, Math.sin(a) * .18).ball(.145, 14); g.pop(); } g.push().t(0, .3, 0).ball(.2, 16); g.pop(); g.pop();
    } else if (look.hat === 'crown') {
      for (i = 0; i < 14; i++) { var b = i / 14 * PI * 2; g.push().t(Math.cos(b) * .285, .165, Math.sin(b) * .285).ry(-b + PI / 2).rx(-.3); for (var k = 0; k < 5; k++) { g.push().rz(k * PI * .4).col(['#f08fa2', '#fbd36a', '#fffaf0', '#c0a8dd'][i % 4], { ro: .95 }).petal(.075, .032, .014); g.pop(); } g.col('#f2b83a').ball(.016, 8); g.pop(); g.push().t(Math.cos(b + .2) * .29, .15, Math.sin(b + .2) * .29).ry(-b + PI / 2).rz(1).col('#7da765', { ro: .95 }).petal(.1, .028, .02); g.pop(); }
    }
    if (look.acc === 'glasses') { g.col('#7a5a34', { ro: .3, me: .7 }); [-1, 1].forEach(function (s) { g.push().t(s * .108, -.005, .305).ry(s * .3).rx(PI / 2).torus(.072, .0075, 26, 6); g.pop(); g.tube([[s * .175, .0, .285], [s * .27, .01, .16], [s * .31, .0, .02]], .006, 5); }); g.tube([[-.038, .005, .318], [0, .014, .325], [.038, .005, .318]], .007, 5); }
    if (look.acc === 'flower' && !look.hat) { g.push().t(.24, .18, .14).ry(.9).rx(-.3); for (i = 0; i < 6; i++) { g.push().rz(i * PI / 3).col('#f0949c', { ro: .95 }).petal(.09, .036, .02); g.pop(); } g.col('#f2c64a').ball(.022, 8); g.pop(); }
    g.pop(); o.head = g;
    /* 目（まばたきで縦にちぢむ。原点は目の高さ） */
    g = new Geo(); [-1, 1].forEach(function (s) { g.push().ry(s * .36).t(0, 0, .289); g.col('#3d2a1e', { ro: .12 }).push().s(.03, .043, .014).ball(1, 14); g.pop(); g.col('#ffffff', { ro: .2, em: .8 }); g.at(.009, .015, .013, function () { g.ball(.0095, 8); }); g.at(-.009, -.013, .0135, function () { g.ball(.005, 6); }); g.pop(); });
    o.eyes = g;
    /* 腕（肩が原点、下向き） */
    g = new Geo(); g.col(cl, { ro: .88, pa: 5 }).push().rx(PI).lathe([[0, -.05], [.05, -.045], [.068, .03], [.075, .2], [.085, .26], [.07, .265], [0, .25]], 18); g.pop(); g.col(lt, { ro: .88 }).at(0, -.255, 0, function () { g.torus(.076, .013, 20, 6); }); g.col(sk, { ro: .75 }).at(0, -.3, 0, function () { g.push().s(1, 1.05, .9).ball(.056, 14); g.pop(); });
    if (hero) o.staff = null;
    o.arm = g;
    /* 手にもつもの */
    g = new Geo(); var held = false;
    if (look.acc === 'book') { held = true; g.push().t(.02, -.3, .09).rx(-.35).col('#7a4a5c', { ro: .6 }).box(.2, .26, .06, .012); g.t(.008, 0, 0).col('#f3e8ce', { ro: .9 }).box(.196, .24, .045, .004); g.pop(); }
    if (look.acc === 'umbrella') { held = true; g.push().t(0, -.32, .06).rz(.12); g.col('#8a6a4a', { ro: .5 }).cyl(.011, .011, .6, 8); g.push().t(0, .5, 0).col('#7fa9c4', { ro: .6 }).lathe([[.03, -.36], [.075, -.1], [.06, .08], [.014, .16], [0, .2]], 16); g.pop(); g.pop(); }
    if (hero) { held = true; g.push().t(0, -.32, .06).rx(.25); g.col('#a8774a', { ro: .6, pa: 2 }).tube([[0, -.32, 0], [.01, .1, 0], [0, .52, 0], [.04, .62, 0], [.1, .62, 0], [.11, .54, 0]], .014, 8); g.at(.075, .51, 0, function () { g.col('#ffe9a8', { ro: .15, em: 1.4 }).ball(.042, 14); }); g.pop(); }
    o.hold = held ? g : null;
    return o;
  }

  /* ==================================================== 飴の中身
     特徴の強さ → ガラス玉のなかの景色 */
  function candyU(cd, look) {
    var w = cd.weights, f = function (t, k) { return Math.min(1, (w[t] || 0) / (k || 4)); };
    look = look || {};
    var ms = cd.mats.map(function (i) { return DATA.MAT[i]; }), ns = ms.filter(function (m) { return !m.sweetener; });
    var src = ns.length ? ns : ms, cs = [];
    src.forEach(function (m) { cs.push(m.c.main); }); src.forEach(function (m) { cs.push(m.c.accent); cs.push(m.c.light); });
    var vivid = function (h, k) { var c = PX.lin(h), a = (c[0] + c[1] + c[2]) / 3; return c.map(function (v) { return Math.max(.004, Math.min(1, a + (v - a) * k)); }); };
    var bd = [1, 1, 1]; ms.forEach(function (m) { if (m.sweetener) { var s = m.id === 'sugar' ? '#ffffff' : m.c.light; bd = V.mul(V.add(bd, PX.lin(s)), .5); } });
    var tint = PX.lin(PX.mix(cs[0], '#ffffff', .62)); bd = bd.map(function (v, i) { return v * (.35 + .65 * tint[i]); });
    /* かたまりの飾りは、いちばん強いもの2つまで（ごちゃつかないように） */
    var inc = [['fl', f('floral', 4)], ['st', Math.max(f('sparkle', 7) > .55 ? 1 : 0, cd.mats.indexOf('stardust') >= 0 ? 1 : 0)], ['lf', Math.max(f('forest', 4), f('herbal', 3)) * .9],
      ['cl', (w.lucky || 0) >= 3 ? .95 : 0], ['mo', (w.moonlit || 0) >= 3 ? .97 : 0], ['ri', (w.complex || 0) >= 2 ? .8 : 0]].filter(function (q) { return q[1] >= .45; });
    inc.sort(function (a, b) { return b[1] - a[1]; }); var I = {}; inc.slice(0, 2).forEach(function (q) { I[q[0]] = q[1]; });
    var bub = Math.min(1, (w.fizzy || 0) * .3 + (w.water || 0) * .06 + (w.fresh || 0) * .045 + .08);
    var mk = Math.min(1, (w.milky || 0) * .2 + (w.mellow || 0) * .08 + (w.pale || 0) * .10 + (w.soft || 0) * .08 + (w.moonlit || 0) * .06);
    if (I.fl || I.lf || I.cl || I.mo || I.st) mk *= .45;
    return {
      uK1: vivid(cs[0], 1.55), uK2: vivid(cs[1] || cs[0], 1.5), uK3: vivid(cs[2] || cs[0], 1.4), uBody: bd,
      uL: [look.mix === undefined ? .4 : look.mix, look.twist === undefined ? 1.6 : look.twist, look.gloss === undefined ? .8 : look.gloss, (PX.hash(cd.key) % 628) / 100],
      uF1: [I.fl || 0, I.st || 0, bub, I.lf || 0],
      uF2: [I.mo || 0, f('glow', 4), mk, f('rich', 7) * .7 + f('deep', 8) * .5],
      uF3: [Math.min(1, f('warm', 6) * .8 + f('spicy', 6) * .7), f('rainbow', 5), I.cl || 0, Math.min(1, f('memory', 4) + f('spice', 8))],
      uF4: [Math.min(1, f('sleepy', 6) * .7 + f('quiet', 6) * .6), f('water', 4) * ((w.water || 0) >= 2 ? 1 : 0), f('crunch', 4), I.ri || 0],
      sparkle: f('sparkle', 5)
    };
  }
  /* 光を通したときの色 */
  function candyLight(cd) { var c = PX.lin(cd.color1), m = Math.max(c[0], c[1], c[2]); return c.map(function (v) { var k = v / m; return .06 + 1.25 * Math.pow(k, 1.35); }); }

  global.MODEL = { material: material, person: person, candyU: candyU, candyLight: candyLight, gem: gem, star3: star3, fib: fib, woodDish: woodDish, heap: heap };
})(window);
