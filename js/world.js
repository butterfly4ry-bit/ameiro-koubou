/* ============================================================
   world.js — お店と森の、立体の舞台
   ============================================================ */
(function (global) {
  'use strict';
  var M = G3.M, V = G3.V, Geo = G3.Geo, PI = Math.PI, sh = PX.shade;
  var G = null, cv = null, W = {};
  var calm = global.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  var out = function (k) { return 1 - Math.pow(1 - k, 3); };

  /* ---------------------------------------------------- 一日の光 */
  var MOODS = [
    { id: 'asa', name: '朝もや', sun: [-.30, .46, -.84], sunC: [2.5, 2.35, 2.15], sky: [.50, .56, .66], gnd: [.34, .30, .28], fill: [.50, .49, .50], amb: [.5, .52, .56], a: [.9, 1.35, 1.8], b: [2.1, 2.0, 1.7], lamp: .5, exp: 1.35,
      lines: ['朝もやが、まだ窓の外に残っています。', 'しめった空気に、薬草の匂いがまじります。', '窓ガラスがうっすら曇っています。'] },
    { id: 'komorebi', name: '木もれ日', sun: [-.24, .46, -.86], sunC: [3.5, 3.0, 2.1], sky: [.50, .52, .48], gnd: [.38, .32, .22], fill: [.52, .48, .40], amb: [.52, .5, .44], a: [.8, 1.4, 1.8], b: [2.2, 2.2, 1.4], lamp: .45, exp: 1.3,
      lines: ['木もれ日が、床の上でゆれています。', '棚のガラス瓶が、ちいさく光っています。', '外で小鳥が鳴いています。'] },
    { id: 'hiru', name: '昼さがり', sun: [-.18, .50, -.85], sunC: [3.6, 3.2, 2.6], sky: [.56, .56, .56], gnd: [.38, .32, .25], fill: [.56, .52, .46], amb: [.55, .53, .5], a: [.7, 1.3, 2.0], b: [1.9, 2.2, 2.1], lamp: .35, exp: 1.25,
      lines: ['しずかな昼さがり。', 'かまどの火が、ぱちりと鳴りました。', '遠くで、だれかの鼻歌が聞こえます。'] },
    { id: 'yuu', name: '夕あかり', sun: [-.34, .30, -.89], sunC: [4.2, 2.2, 1.0], sky: [.46, .38, .44], gnd: [.38, .25, .18], fill: [.50, .38, .32], amb: [.5, .4, .36], a: [1.1, .75, 1.1], b: [3.2, 1.6, .7], lamp: .85, exp: 1.3,
      lines: ['夕あかりが、壁をあたたかく染めています。', '影がながく伸びています。', '鐘の音が、遠くで鳴りました。'] },
    { id: 'hoshi', name: '星あかり', night: true, sun: [-.26, .50, -.83], sunC: [.85, 1.05, 1.9], sky: [.20, .22, .40], gnd: [.17, .14, .18], fill: [.24, .22, .30], amb: [.30, .30, .42], a: [.015, .03, .12], b: [.09, .11, .32], lamp: 1.6, exp: 1.5,
      lines: ['星あかりが、床に落ちています。', '夜の空気に、魔法がすこし溶けています。', '瓶の中の飴が、ひとりでに光っています。'] }
  ];
  MOODS.forEach(function (m) { m.sun = V.norm(m.sun); });
  function moodOf(day) { return MOODS[((day || 1) - 1) % MOODS.length]; }

  /* ---------------------------------------------------- 小道具 */
  function jar(g, r, h) { g.lathe([[0, .004], [r * .92, .004], [r, .02], [r, h * .74], [r * .72, h * .9], [r * .72, h]], 20); }
  function lid(g, r, h, c) { g.at(0, h - .01, 0, function () { g.col(c || '#c49a66', { ro: .85, pa: 4 }).cyl(r * .76, r * .8, .045, 16); }); }
  function flower(g, c, r, n) { for (var i = 0; i < (n || 6); i++) { g.push().ry(i / (n || 6) * PI * 2).rx(1.2).col(c, { ro: .95 }).petal(r, r * .42, r * .15); g.pop(); } g.col('#f2c64a', { ro: .8 }).at(0, r * .05, 0, function () { g.ball(r * .24, 8); }); }
  function pot(g, r, h, c) { g.col(c, { ro: .75, pa: 4 }).lathe([[0, 0], [r * .7, 0], [r * .98, h * .82], [r * 1.08, h * .84], [r * 1.08, h], [r * .92, h], [r * .88, h * .85], [0, h * .85]], 22); }
  function bush(g, c, r, n, seed, sw) {
    var R = PX.rng(seed || 'b');
    for (var i = 0; i < n; i++) { var f = MODEL.fib(i, n); g.push().t(f[0] * r * .62, f[1] * r * .5, f[2] * r * .62); g.col(i % 3 ? c : sh(c, .1), { ro: .95, pa: 13, sw: sw || 0 }).ball(r * (.42 + R() * .16), 12); g.pop(); }
  }
  function tree(g, h, c, seed) {
    g.col('#8a6644', { ro: .9, pa: 2 }).tube([[0, 0, 0], [.02, h * .3, 0], [-.02, h * .62, .02]], function (k) { return h * .075 * (1.4 - k * .8); }, 10);
    g.push().t(0, h * .78, 0); bush(g, c, h * .46, 13, seed, .006); g.pop();
  }
  function fir(g, h, c) { g.col('#7d5b3c', { ro: .9 }).cyl(h * .05, h * .04, h * .3, 8); for (var i = 0; i < 4; i++) { var k = i / 4; g.push().t(0, h * (.2 + k * .72 * .85), 0); g.col(i % 2 ? c : sh(c, .07), { ro: .95, pa: 13, sw: .004 }).lathe([[0, .0], [h * .27 * (1 - k * .72), -h * .01], [h * .2 * (1 - k * .75), h * .09], [0, h * .32 * (1 - k * .3)]], 14); g.pop(); } }
  function stone(g, x, y, z, r, c, s) { g.push().t(x, y, z).ry(s || 1).s(1, .62, .82).col(c || '#aaa59a', { ro: .85, pa: 13 }).ball(r, 12); g.pop(); }
  function grass(g, n, R, seed, c, y, r0) { var q = PX.rng(seed); for (var i = 0; i < n; i++) { var a = q() * 6.28, r = Math.sqrt((r0 || 0) + (1 - (r0 || 0)) * q()) * R; g.push().t(Math.cos(a) * r, y || 0, Math.sin(a) * r).ry(q() * 6.28).rx(.1 + q() * .4); g.col(q() > .5 ? c : sh(c, .12), { ro: .95, sw: .008 }).petal(.09 + q() * .1, .012, .03, 1.4); g.pop(); } }
  function herbs(g, c, n) { g.col('#c9a05c', { ro: .9 }).torus(.022, .009, 12, 5); for (var i = 0; i < (n || 14); i++) { var a = i * 2.4, k = .2 + (i % 5) * .07; g.push().ry(a).rx(PI - k); g.col(i % 3 ? c[0] : c[1], { ro: .95, sw: .004 }).petal(.24 + (i % 4) * .03, .022, .04, .8); g.pop(); } }
  function book(g, w, h, d, c) { g.at(0, h / 2, 0, function () { g.col(c, { ro: .65 }).box(w, h, d, .006); g.t(0, 0, .006).col('#efe2c2', { ro: .9 }).box(w * .72, h * .93, d * .995, .002); g.t(0, 0, d / 2 - .002).col(c, { ro: .65 }).box(w * 1.01, h, .012, .005); g.t(0, h * .25, .006).col('#e4c06a', { ro: .4, me: .6 }).box(w * .8, .012, .006, 0); }); }
  function lantern(g) { g.col('#6d5136', { ro: .5 }).tube([[0, .75, 0], [0, .2, 0]], .006, 5); g.at(0, .13, 0, function () { g.cyl(.075, .02, .07, 14); }); g.col('#ffe2a0', { ro: .2, em: 3.2 }).at(0, .04, 0, function () { g.ball(.07, 14); }); g.col('#6d5136', { ro: .5 }).at(0, -.07, 0, function () { g.cyl(.05, .07, .025, 14); }); for (var i = 0; i < 4; i++) { var a = i * PI / 2 + .4; g.tube([[Math.cos(a) * .07, -.05, Math.sin(a) * .07], [Math.cos(a) * .088, .04, Math.sin(a) * .088], [Math.cos(a) * .07, .14, Math.sin(a) * .07]], .005, 5); } }

  var WALL = { w_plain: ['#f3e3c6', 4], w_wood: ['#cfa06c', 7], w_mint: ['#c9dfc0', 4], w_rose: ['#efc4b8', 4], w_night: ['#3a4378', 12] };
  var FLOOR = { f_plank: ['#bd8c5b', 8], f_tile: ['#ffffff', 9], f_rug: ['#bd8c5b', 8], f_stone: ['#c0b8a8', 11] };
  var POT = [-1.35, .62, -1.12], CT = .78;                       /* なべの位置・カウンターの高さ */
  var SLOT = [-.66, -.33, 0, .33, .66].map(function (x) { return [x, 1.112, -1.56]; });

  /* 置きものは、ひとつずつ原点に作る（アイコンにも使う） */
  var OBJ = {
    p_none: function (g) { g.col('#d9c39a', { ro: .9, pa: 5 }).box(.5, .02, .4, .01); },
    p_fern: function (g) { pot(g, .2, .3, '#c47d5a'); for (var i = 0; i < 26; i++) { g.push().t(0, .28, 0).ry(i * 2.4).rx(.25 + (i % 6) * .17); g.col(i % 3 ? '#6f9e56' : '#8bb86a', { ro: .95, sw: .006 }).petal(.62 - (i % 6) * .04, .055, .22, 1); g.pop(); } },
    p_lamp: function (g) { g.col('#7a5a3a', { ro: .6, pa: 2 }).cyl(.17, .14, .04, 20); g.lathe([[.03, .04], [.022, .4], [.035, .5], [.02, .8]], 12); g.col('#d6a84e', { ro: .3, me: .8 }).at(0, .82, 0, function () { g.torus(.07, .016, 20, 6); }); g.col('#ffe9b4', { ro: .15, em: 2.6 }).at(0, .99, 0, function () { g.ball(.17, 22); }); for (var i = 0; i < 5; i++) { var a = i * 1.257; g.push().t(Math.cos(a) * .26, 1 + .08 * Math.sin(i * 2), Math.sin(a) * .26); g.col('#fff0b8', { ro: .2, em: 2 }); MODEL.star3(g, .035, .014); g.pop(); } },
    p_cat: function (g) {
      g.col('#c98f8f', { ro: .95, pa: 5 }).push().s(1, .32, .85).at(0, .28, 0, function () { g.ball(.36, 22); }); g.pop();
      var f = '#efe3cf', o = '#d9a066'; g.col(f, { ro: .95, pa: 13 }).push().t(0, .24, 0).s(1.12, .62, .9).ball(.25, 22); g.pop();
      g.col(o, { ro: .95, pa: 13 }).push().t(.08, .3, -.03).s(1, .52, .75).ball(.215, 18); g.pop();
      g.push().t(-.2, .3, .12).rz(.12); g.col(f, { ro: .95 }).push().s(1.1, .92, 1).ball(.125, 18); g.pop();
      [-1, 1].forEach(function (s) { g.push().t(s * .075, .085, 0).rz(-s * .25).col(s > 0 ? o : f, { ro: .95 }).lathe([[.05, 0], [.028, .045], [0, .09]], 10); g.pop(); g.col('#5a4030', { ro: .6 }).tube([[s * .068, .012, .118], [s * .05, -.002, .125], [s * .03, .01, .125]], .0045, 5); });
      g.col('#e29a92').at(0, -.018, .13, function () { g.ball(.011, 8); }); g.pop();
      g.col(o, { ro: .95 }).tube([[.24, .2, .05], [.2, .17, .2], [.05, .16, .27], [-.1, .18, .25]], function (k) { return .042 * (1 - k * .35); }, 10);
    },
    c_wood: function (g) { counter(g, '#a9753f', null); }, c_marble: function (g) { counter(g, '#c49a6c', 'm'); }, c_flower: function (g) { counter(g, '#a9753f', 'f'); },
    s_jars: function (g, gl) { shelf(g, gl, 's_jars'); }, s_herb: function (g, gl) { shelf(g, gl, 's_herb'); }, s_books: function (g, gl) { shelf(g, gl, 's_books'); },
    bigpot: function (g) { cauldron(g, .42); }, kiln: function (g) {
      g.col('#c9967c', { ro: .85, pa: 13 }).lathe([[.3, 0], [.32, .5], [.3, .72], [.2, .92], [.08, 1.0], [.07, 1.25], [.09, 1.27], [.06, 1.27]], 24);
      g.push().t(0, .42, .27).rx(-.03); g.col('#ffb45c', { ro: .5, em: 3 }).push().s(.13, .16, .06).ball(1, 16); g.pop(); g.col('#8a5f4c', { ro: .8 }).push().rx(PI / 2).torus(.15, .03, 22, 8); g.pop(); g.pop();
      for (var i = 0; i < 5; i++) { var a = PI / 2 + (i - 2) * .32; g.push().t(Math.cos(a) * .315, .72 - Math.abs(i - 2) * .02, Math.sin(a) * .315).col(['#ff9eb4', '#ffd980', '#a5e6a0', '#8fd0ff', '#cfa8ff'][i], { ro: .15, em: 1.4 }).ball(.024, 8); g.pop(); }
    },
    sign: function (g) { g.col('#7a5630', { ro: .7 }); [-.24, .24].forEach(function (x) { g.tube([[x, .5, 0], [x, .16, 0]], .006, 5); }); g.col('#b98a5c', { ro: .7, pa: 1 }).box(.72, .34, .05, .03); g.t(0, 0, .035); g.col('#f0949c', { ro: .2 }).ball(.085, 18); [-1, 1].forEach(function (s) { g.push().t(s * .085, 0, 0).rz(-s * PI / 2); g.col('#fbe3c4', { ro: .8 }).petal(.12, .07, .02, .5); g.pop(); g.push().t(s * .27, 0, 0); g.col('#fff0b8', { ro: .4, em: .5 }); MODEL.star3(g, .035, .014); g.pop(); }); },
    shelf2: function (g, gl) { g.col('#a9753f', { ro: .6, pa: 1 }).box(1.9, .045, .24, .01); [-.82, -.6, -.38, -.12, .14, .4, .62, .84].forEach(function (x, i) { g.push().t(x, .023, 0); var c = ['#8fc0e0', '#f0c86a', '#e2919a', '#a9cf8a', '#c0a8dd'][i % 5], h = .13 + (i % 3) * .035; g.col(c, { ro: .08, em: .25 }).lathe([[0, 0], [.05, 0], [.055, .02], [.05, h * .6], [.02, h * .78], [.02, h]], 14); g.col('#b98a5c').at(0, h - .005, 0, function () { g.cyl(.018, .022, .03, 10); }); g.pop(); }); [-.95, .95].forEach(function (x) { for (var i = 0; i < 12; i++) { g.push().t(x + Math.sin(i) * .03, .02 - i * .045, .1).ry(i * 2).rx(1.8); g.col(i % 2 ? '#7da765' : '#93bd74', { ro: .95, sw: .005 }).petal(.08, .03, .02); g.pop(); } }); },
    coldcase: function (g, gl) { g.col('#8fb0bd', { ro: .5 }).at(0, .06, 0, function () { g.box(1.1, .12, .42, .02); }); g.at(0, .8, 0, function () { g.box(1.14, .06, .46, .02); }); [-.54, .54].forEach(function (x) { g.at(x, .45, 0, function () { g.box(.035, .7, .4, .01); }); }); g.col('#d6eefa', { ro: .3, em: .7 }).at(0, .45, -.19, function () { g.box(1.06, .68, .02, 0); }); g.col('#c8e0ea', { ro: .2, em: .2 }).at(0, .44, 0, function () { g.box(1.06, .015, .36, 0); }); for (var i = 0; i < 12; i++) { g.at(-.42 + (i % 6) * .168, .165 + Math.floor(i / 6) * .33, .06, function () { g.col(['#f3a9b8', '#bfe2f6', '#f6de96', '#c7e6b2', '#d6c2ee', '#fbf6ea'][(i * 5) % 6], { ro: .06, em: .3 }).ball(.052, 14); }); } if (gl) gl.col('#dff2fa', { em: .06 }).at(0, .45, .2, function () { gl.box(1.05, .68, .012, 0); }); },
    wreath: function (g) { g.col('#9a7a4c', { ro: .9 }); g.push().rx(PI / 2).torus(.2, .026, 30, 7); g.pop(); for (var i = 0; i < 26; i++) { var a = i / 26 * PI * 2; g.push().t(Math.cos(a) * .2, Math.sin(a) * .2, .015).rz(a + (i % 2 ? .5 : -2.4)).rx(.5); g.col(['#a9b98a', '#c2c79a', '#8fa878'][i % 3], { ro: .95 }).petal(.12, .03, .03); g.pop(); } for (i = 0; i < 7; i++) { a = i * .9 + .3; g.push().t(Math.cos(a) * .2, Math.sin(a) * .2, .045).rx(PI / 2); flower(g, ['#e8b0b4', '#f3dfae', '#c9b4dc'][i % 3], .052, 6); g.pop(); } }
  };
  function counter(g, c, k) {
    var top = k === 'm' ? ['#f0ede8', { ro: .12, pa: 6 }] : [sh(c, .08), { ro: .45, pa: 1 }];
    g.at(0, .37, .92, function () { g.col(c, { ro: .7, pa: 7 }).box(2.6, .74, .5, .02); });
    g.at(0, CT - .035, .92, function () { g.col(top[0], top[1]).box(2.8, .07, .68, .025); });
    g.at(0, .04, .94, function () { g.col(sh(c, -.25), { ro: .7 }).box(2.64, .08, .52, .01); });
    if (k === 'f') { for (var i = 0; i < 27; i++) { var x = -1.3 + i * .1, y = .66 - Math.abs(Math.sin(i * PI / 9)) * .12; g.push().t(x, y, 1.18).rz(i % 2 ? .9 : -.9).rx(.3); g.col(i % 2 ? '#7da765' : '#93bd74', { ro: .95, sw: .003 }).petal(.13, .035, .04); g.pop(); if (i % 3 === 0) { g.push().t(x, y, 1.21).rx(PI / 2); flower(g, ['#f0949c', '#fff1dc', '#c0a8dd'][(i / 3) % 3], .06, 6); g.pop(); } }
      g.push().t(-.62, CT, .8); g.col('#a9c9d8', { ro: .15 }).lathe([[0, 0], [.05, 0], [.07, .06], [.03, .15], [.04, .18]], 16); [-.3, .1, .4].forEach(function (a, i) { g.push().t(0, .15, 0).rz(a); g.col('#6f9a5c').tube([[0, 0, 0], [0, .16, 0]], .006, 5); g.t(0, .16, 0).rx(.5); flower(g, ['#f0949c', '#fff1dc', '#c0a8dd'][i], .065, 7); g.pop(); }); g.pop(); }
  }
  function shelf(g, gl, k) {
    g.col('#a9753f', { ro: .6, pa: 1 }); [.95, 1.42, 1.89].forEach(function (y) { g.at(0, y, 0, function () { g.box(1.26, .045, .32, .01); }); });
    [-.61, .61].forEach(function (x) { g.col('#94632f', { ro: .6, pa: 2 }).at(x, 1.45, 0, function () { g.box(.05, 1.12, .32, .01); }); });
    var rows = k === 's_jars' ? [.973, 1.443] : [1.443], R = PX.rng(k);
    rows.forEach(function (y) { [-.4, 0, .4].forEach(function (x) { if (gl) gl.at(x, y, .02, function () { gl.col('#eef6f4', { em: .05 }); jar(gl, .13, .29); }); g.at(x, y, .02, function () { lid(g, .13, .29); }); }); });
    if (k === 's_jars') [-.42, -.14, .16, .44].forEach(function (x, i) { g.push().t(x, 1.913, 0); if (i % 2) { pot(g, .08, .11, '#d9b48a'); g.t(0, .16, 0); bush(g, '#86ad69', .11, 9, 'q' + i, .003); } else { g.col(['#c9a4c4', '#9fc3cc'][i / 2], { ro: .3 }).lathe([[0, 0], [.07, 0], [.09, .08], [.04, .17], [.05, .2]], 16); } g.pop(); });
    if (k === 's_herb') { [-.45, -.15, .15, .45].forEach(function (x, i) { g.push().t(x, 2.62, .12); g.col('#8a6a44').tube([[0, .3, 0], [0, 0, 0]], .004, 4); herbs(g, [['#a08cc8', '#8fae76'], ['#9ab07a', '#c7b980'], ['#d8a9a4', '#a9b98a'], ['#8fae76', '#d9c98a']][i]); g.pop(); g.push().t(x, .973, .02); pot(g, .09, .12, i % 2 ? '#c47d5a' : '#d9b48a'); g.t(0, .19, 0); bush(g, i % 2 ? '#86ad69' : '#9dbd7c', .12, 9, 'h' + i, .003); g.pop(); }); [-.35, .1, .42].forEach(function (x, i) { g.push().t(x, 1.913, 0); g.col(['#d8c49a', '#b98a5c', '#e2d2b0'][i], { ro: .9, pa: 15 }).lathe([[0, 0], [.1, 0], [.13, .1], [.12, .11], [0, .09]], 18); g.pop(); }); }
    if (k === 's_books') {
      [[.973, -.55, .55], [1.913, -.55, .1]].forEach(function (r) { var x = r[1]; while (x < r[2]) { var w = .05 + R() * .035, h = .2 + R() * .12; g.push().t(x + w / 2, r[0], 0); if (R() < .15) g.rz(-.12); book(g, w, h, .2, ['#8a4a4f', '#4f6b7a', '#6f7f4a', '#7a5a8a', '#b5793f', '#3f5a5a'][Math.floor(R() * 6)]); g.pop(); x += w + .006; } });
      g.push().t(.32, 1.913, 0); g.col('#8a6a3c', { ro: .3, me: .7 }).cyl(.07, .05, .04, 16); g.col('#b9c4f4', { ro: .04, em: .8 }).at(0, .14, 0, function () { g.ball(.1, 20); }); g.pop();
    }
  }
  function cauldron(g, R) {
    g.col('#c9794a', { ro: .28, me: .85 }).lathe([[0, 0], [R * .55, .0], [R * .88, .08], [R, .2], [R * .97, .32], [R * 1.06, .36], [R * 1.07, .385], [R * 1.0, .39]], 36);
    g.col('#a85f3a', { ro: .4, me: .8 }).lathe([[0, .015], [R * .53, .015], [R * .85, .09], [R * .95, .2], [R * .93, .33], [R * 1.0, .39]], 36);
    [-1, 1].forEach(function (s) { g.push().t(s * R * 1.06, .3, 0).rz(PI / 2).ry(PI / 2).col('#8a5a34', { ro: .4, me: .8 }).torus(.06, .014, 16, 7); g.pop(); });
  }

  /* ---------------------------------------------------- お店の組み立て */
  var room = null;
  function freeRoom() { if (!room) return; room.items.forEach(function (i) { G.freeMesh(i.mesh); }); G.freeMesh(room.syr); }
  function buildRoom() {
    var S = ENG.state(), d = S.decor, u = S.upgrades, g = new Geo(), gl = new Geo(), lace = new Geo(), fr = new Geo(), i;
    var wl = WALL[d.wall] || WALL.w_plain, fl = FLOOR[d.floor] || FLOOR.f_plank, night = d.wall === 'w_night';
    var wc = function () { g.col(wl[0], { ro: .92, pa: wl[1] }); }, bw = function (x0, x1, y0, y1) { g.at((x0 + x1) / 2, (y0 + y1) / 2, -1.9, function () { g.box(x1 - x0, y1 - y0, .2, 0); }); };
    wc(); bw(-2.7, -.85, 0, 3.05); bw(.85, 2.7, 0, 3.05); bw(-.85, .85, 0, 1.15); bw(-.85, .85, 2.35, 3.05);
    [-1, 1].forEach(function (s) { g.at(s * 2.7, 1.5, 2.1, function () { g.box(.2, 3.1, 8.2, 0); }); });
    g.col(night ? '#4a4a78' : '#ecdab6', { ro: .95, pa: 4 }).at(0, 3.1, 2.1, function () { g.box(5.6, .1, 8.2, 0); });
    g.col(fl[0], { ro: .55, pa: fl[1] }).at(0, 0, 2.1, function () { g.slab(5.6, 8.2); });
    if (d.floor === 'f_rug') g.col('#ffffff', { ro: .95, pa: 10 }).at(0, .012, -.35, function () { g.push().s(1.36, 1, 1.0); g.latheHard([[1, 0], [0, .004]], 40); g.pop(); });
    /* 腰板・梁 */
    g.col('#a5754a', { ro: .65, pa: 7 }).at(0, .38, -1.79, function () { g.box(5.2, .76, .04, .005); }); [-1, 1].forEach(function (s) { g.at(s * 2.585, .38, 2.1, function () { g.box(.04, .76, 8, .005); }); });
    g.col('#8f6238', { ro: .6, pa: 1 }).at(0, .78, -1.77, function () { g.box(5.2, .05, .08, .01); }); [-1, 1].forEach(function (s) { g.at(s * 2.565, .78, 2.1, function () { g.box(.08, .05, 8, .01); }); });
    [-1.2, .2, 1.6].forEach(function (z) { g.col('#8a6038', { ro: .7, pa: 1 }).at(0, 2.97, z, function () { g.box(5.4, .17, .17, .02); }); });
    [-2.5, 2.5].forEach(function (x) { g.col('#8a6038', { ro: .7, pa: 2 }).at(x, 1.5, -1.76, function () { g.box(.16, 3, .14, .02); }); });
    /* 窓 */
    var wd = '#94632f'; g.col(wd, { ro: .6, pa: 1 }); [1.13, 2.37].forEach(function (y) { g.at(0, y, -1.82, function () { g.box(1.86, .08, .16, .012); }); }); g.col(wd, { ro: .6, pa: 2 });[-.89, .89].forEach(function (x) { g.at(x, 1.75, -1.82, function () { g.box(.08, 1.3, .16, .012); }); });
    [-.283, .283].forEach(function (x) { g.at(x, 1.75, -1.86, function () { g.box(.032, 1.2, .04, .006); }); }); g.col(wd, { ro: .6, pa: 1 }).at(0, 1.78, -1.86, function () { g.box(1.7, .032, .04, .006); });
    g.col('#b98148', { ro: .4, pa: 1 }).at(0, 1.085, -1.48, function () { g.box(1.96, .05, .62, .015); });
    [-.7, .7].forEach(function (x) { g.at(x, .93, -1.62, function () { g.col(wd, { ro: .6 }).box(.05, .26, .26, .01); }); });
    SLOT.forEach(function (p) { g.push().t(p[0], p[1], p[2]).col('#d6a84e', { ro: .3, me: .8 }).torus(.052, .011, 22, 7); g.pop(); });
    if (d.window === 'v_curtain') { [-1, 1].forEach(function (s) { lace.col('#fffaf0', { ro: .95, em: .06, sw: .004 }).grid(26, 8, function (a, b) { var x = s * (.93 - a * (.5 + .1 * b)), z = -1.7 + .03 * Math.sin(a * 24); return [[x, 1.14 + b * 1.24, z], [s * .3 * Math.cos(a * 24), 0, 1]]; }); }); g.col('#d6a84e', { ro: .3, me: .8 }).tube([[-1.02, 2.41, -1.69], [1.02, 2.41, -1.69]], .014, 8); }
    if (d.window === 'v_stained') { var C = ['#ff5a6e', '#ffc04a', '#5a9cff', '#6fd07a', '#b482ff', '#ff9a58']; for (i = 0; i < 36; i++) { var cx = i % 6, cy = Math.floor(i / 6); lace.col(C[(cx * 2 + cy * 3 + (cx * cy) % 2) % 6], { ro: .2, em: night ? .5 : .95 }).at(-.708 + cx * .2833, 1.25 + cy * .2, -1.88, function () { lace.quad(.27, .188); }); } }
    /* かまど */
    var R = u.bigpot ? .42 : .34; g.col('#b87a5e', { ro: .9, pa: 13 }).at(POT[0], .3, POT[2], function () { g.box(.98, .6, .86, .04); }); g.col('#8c5a48', { ro: .9, pa: 13 }).at(POT[0], .6, POT[2], function () { g.box(1.04, .05, .92, .02); });
    g.push().t(POT[0], .25, POT[2] + .425); g.col('#3a241c', { ro: .95 }).push().s(.25, .2, .02).ball(1, 20); g.pop(); g.col('#ff9a3c', { ro: .9, em: 3.4 }).push().t(0, -.05, .012).s(.17, .12, .02).ball(1, 16); g.pop(); g.col('#d8a184', { ro: .9 }); for (i = 0; i < 9; i++) { var a = i / 8 * PI; g.push().t(Math.cos(a) * .27, Math.sin(a) * .22, .01).rz(a).box(.085, .09, .05, .015); g.pop(); } g.pop();
    g.col('#d9b896', { ro: .92, pa: 4 }).at(POT[0], 2.45, -1.62, function () { g.lathe([[.46, -.45], [.48, -.4], [.2, .05], [.19, .7]], 24); });
    g.at(POT[0], POT[1], POT[2], function () { cauldron(g, R); });
    if (u.kiln) g.at(-2.2, 0, -1.4, function () { OBJ.kiln(g); });
    else g.at(-2.2, 0, -1.4, function () { g.col('#b98a5c', { ro: .8, pa: 15 }).lathe([[0, 0], [.2, 0], [.24, .3], [.25, .32], [.21, .32], [.2, .28], [0, .27]], 22); g.col('#8a6644', { ro: .9, pa: 2 }); for (i = 0; i < 7; i++) { g.push().t(Math.cos(i * 2.4) * .1, .2, Math.sin(i * 2.4) * .1).rz(Math.cos(i) * .2).rx(Math.sin(i) * .2).cyl(.036, .036, .36, 9); g.pop(); } });
    if (u.wreath) g.at(POT[0], 1.75, -1.76, function () { OBJ.wreath(g); });
    if (u.sign) g.at(1.45, 2.38, .15, function () { OBJ.sign(g); });
    if (u.shelf2) g.at(0, 2.56, -1.66, function () { OBJ.shelf2(g, gl); });
    if (u.coldcase) g.at(1.86, 0, -1.55, function () { gl.push().t(1.86, 0, -1.55); OBJ.coldcase(g, gl); gl.pop(); });
    else { [[1.5, .2, '#b98a5c'], [2.1, .24, '#a07448']].forEach(function (q) { g.push().t(q[0], 0, -1.5).col(q[2], { ro: .7, pa: 2 }).lathe([[0, 0], [q[1], 0], [q[1] * 1.18, .25], [q[1], .5], [q[1] * .9, .49], [0, .48]], 22); g.col('#7d8a90', { ro: .4, me: .7 }); [.1, .4].forEach(function (y) { g.at(0, y, 0, function () { g.torus(q[1] * 1.09, .012, 24, 5); }); }); g.pop(); }); }
    g.push().t(1.86, 0, -1.6); gl.push().t(1.86, 0, -1.6); (OBJ[d.shelf] || OBJ.s_jars)(g, gl); g.pop(); gl.pop();
    (OBJ[d.counter] || OBJ.c_wood)(g);
    if (d.corner !== 'p_none') g.push().t(1.92, 0, -.4).ry(-.3).s(d.corner === 'p_cat' ? 1.25 : 1), OBJ[d.corner](g), g.pop();
    /* 扉 */
    g.push().t(-2.58, 0, .15).ry(PI / 2); g.col('#8f6238', { ro: .6, pa: 2 }).at(0, 1.02, 0, function () { g.box(1.06, 2.06, .06, .02); }); g.col('#b98a5c', { ro: .6, pa: 7 }).at(0, 1, .03, function () { g.box(.86, 1.92, .05, .02); }); g.col('#d6a84e', { ro: .3, me: .8 }).at(.32, .95, .08, function () { g.ball(.035, 10); }); g.col('#fff2cc', { ro: .3, em: .9 }).push().t(0, 1.5, .06).s(.18, .18, .02).ball(1, 20); g.pop(); g.pop();
    /* カウンターの上: のし台・ベル・ろうそく */
    g.col('#f3f0ea', { ro: .1, pa: 6 }).at(0, CT + .012, .9, function () { g.box(.62, .024, .42, .01); });
    g.push().t(-1.12, CT, .78); g.col('#d6a84e', { ro: .2, me: .9 }).lathe([[.085, 0], [.085, .012], [.075, .015], [.07, .045], [.035, .075], [.012, .08], [.012, .095], [0, .1]], 20); g.pop();
    g.push().t(-1.26, CT, 1.04); g.col('#c9a05c', { ro: .3, me: .7 }).lathe([[0, 0], [.07, 0], [.075, .015], [.03, .02]], 18); g.col('#fbf3df', { ro: .5, em: .15 }).cyl(.026, .024, .11, 12); g.col('#ffd98a', { em: 5 }).push().t(0, .135, 0).s(.6, 1.5, .6).ball(.016, 8); g.pop(); g.pop();
    /* 飴をのせるガラスの皿 */
    TRAY.forEach(function (t) { gl.push().t(t[0], CT, t[1]); gl.col('#eef6f6', { em: .05 }).lathe([[0, .004], [.06, .004], [.02, .02], [.018, .08], [.05, .1], [.145, .108], [.155, .125]], 24); gl.pop(); });
    [[.95, 2.28, .2], [-.62, 2.36, .2]].forEach(function (p) { g.at(p[0], p[1], p[2], function () { lantern(g); }); });
    if (d.shelf !== 's_herb') [-.1, .28].forEach(function (x, k) { g.at(x - 1.95, 2.78, .15, function () { herbs(g, k ? ['#a08cc8', '#8fae76'] : ['#d8a9a4', '#a9b98a'], 16); }); });
    /* 外の景色 */
    var o = new Geo(); o.push().t(0, -.4, -6).col('#86a868', { ro: .95, pa: 13 }).s(1, .22, .6).ball(5, 24); o.pop();
    [[-1.6, -4.6, 1.7], [1.5, -5.2, 2.1], [.45, -6.6, 1.5], [-.5, -7.4, 1.6], [2.7, -4.2, 1.6], [-3, -5.6, 2.1]].forEach(function (t, k) { o.push().t(t[0], .25, t[1]); k % 2 ? fir(o, t[2] * 1.05, '#6f9a68') : tree(o, t[2], ['#8fb56c', '#a4bf72', '#c4b76a'][k / 2], 't' + k); o.pop(); });
    /* 手前の壁（ガラス玉に映るためだけのもの） */
    fr.col(wl[0], { ro: .9 }).at(0, 1.5, 6.1, function () { fr.box(5.6, 3.1, .1, 0); }); fr.col('#fff4d8', { em: 1.6 }).at(1.2, 1.7, 6, function () { fr.box(.9, 1.1, .02, 0); }); fr.col('#94632f').at(1.2, 1.7, 5.98, function () { fr.box(.05, 1.1, .02, 0); fr.box(.9, .05, .02, 0); });
    freeRoom();
    room = { items: [{ mesh: G.mesh(g), m: M.id() }, { mesh: G.mesh(o), m: M.id(), cast: false }, { mesh: G.mesh(fr), m: M.id(), envOnly: true }, { mesh: G.mesh(gl), m: M.id(), kind: 'glass' }], R: R, candies: [] };
    if (lace.i.length) room.items.push({ mesh: G.mesh(lace), m: M.id(), cast: false });
    /* 瓶のなか */
    var keys = Object.keys(S.recipes).slice(-6), ys = d.shelf === 's_jars' ? [.973, 1.443] : [1.443];
    keys.forEach(function (k, n) { var y = ys[Math.floor(n / 3)]; if (y === undefined) return; var x = 1.86 + [-.4, 0, .4][n % 3];
      [[-.05, .055, .03], [.055, .055, .02], [0, .06, -.06], [-.03, .138, -.01], [.045, .14, .02]].forEach(function (q, j) { room.candies.push(candyObj(k, [x + q[0], y + q[1], -1.58 + q[2]], .05, false, j)); }); });
  }
  var TRAY = [[.62, .84], [.98, .98], [1.24, .78]];

  function candyObj(key, p, r, hq, rnd, look) {
    var cd = ENG.makeCandy(key), S = ENG.state(); look = look || (S.looks && S.looks[key]);
    return { p: p.slice(), r: r, hq: hq, u: MODEL.candyU(cd, look), cd: cd, key: key, q: rnd === undefined ? M.mul(M.rotX(.4), M.rotY(.5)) : M.mul(M.rotY(rnd * 2.1 + .4), M.rotX(rnd * 1.3)) };
  }

  /* ---------------------------------------------------- 舞台の状態 */
  var A = { view: '', t: 0, day: 1, yaw: 0, tw: [], parts: [], decals: [], tray: [], sill: [], drops: [], shards: [], lightMul: 1 };
  var env = null, dirty = true, mood = MOODS[0], S3 = { items: [], candies: [], parts: [], decals: [], gems: [] };
  var VIEWS = {
    shop: { e: [.1, 1.86, 4.5], t: [.1, 1.22, -.5], w: 3.7, h: 2.5 },
    serve: { e: [0, 1.5, 2.9], t: [0, 1.13, 0], w: 1.75, h: 1.42 },
    craft: { e: [-1.28, 2.0, .02], t: [-1.35, .93, -1.08], w: 1.15, h: 1.02 },
    roll: { e: [0, 1.62, 2.0], t: [0, .9, .9], w: .86, h: .74 },
    crack: { e: [0, 1.32, 2.0], t: [0, .98, .9], w: .7, h: .66 },
    view: { e: [0, 1.5, 1.5], t: [0, 1.44, .1], w: .62, h: .62 },
    hold: { e: [.16, 1.34, 1.35], t: [0, 1.52, .1], w: .62, h: .62 },
    display: { e: [0, 1.72, .55], t: [0, 1.24, -1.5], w: 1.72, h: .95 },
    explore: { e: [0, 1.95, 4.6], t: [0, .34, 0], w: 3.75, h: 2.5 }
  };
  var cam = null, camA = null, camK = 1, inset = { t: 56, b: 300, r: 0 }, insetNow = null, zoom = 1;

  function tween(dur, fn, done, delay) { var o = { t: -(delay || 0), d: calm ? Math.min(dur, .25) : dur, f: fn, done: done }; A.tw.push(o); return o; }
  function after(t, fn) { return tween(.001, null, fn, t); }
  function setView(n, jump) {
    if (n === A.view && !jump) return;
    var was = A.view; A.view = n; zoom = 1; if (n !== 'shop') A.pan = 0;
    var sceneCut = (was === 'explore') !== (n === 'explore');
    if (cam && !jump && !sceneCut && !calm) { camA = cam; camK = 0; } else { camA = null; camK = 1; if (sceneCut) insetNow = null; }
  }

  /* ---- 粒 ---- */
  function emit(o) { if (A.parts.length < 420) A.parts.push(o); }
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  function burst(p, n, o) {
    if (calm) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      var f = MODEL.fib(Math.floor(Math.random() * 40), 40), v = rnd(.2, 1) * (o.v || .5);
      emit({ p: [p[0] + f[0] * (o.r || .05), p[1] + f[1] * (o.r || .05), p[2] + f[2] * (o.r || .05)], vel: [f[0] * v, f[1] * v + (o.up || 0), f[2] * v], g: o.g || 0, s0: (o.s || .04) * rnd(.6, 1.3), c: Array.isArray(o.c[0]) ? o.c[i % o.c.length] : o.c, a0: o.a || 1, k: o.k || 0, rot: o.rot === 0 ? 0 : rnd(-.6, .6), rv: o.rot === 0 ? 0 : rnd(-1.5, 1.5), add: o.add === undefined ? 1 : o.add, life: rnd(.7, 1.3) * (o.l || 1), age: -Math.random() * (o.spread || 0), drag: o.drag || 1.5 });
    }
  }
  var RB = [[1, .5, .6], [1, .8, .4], [.6, 1, .5], [.5, .8, 1], [.8, .6, 1]];
  /* 特徴ごとの、食べたときのふしぎ */
  var FX = {
    sweet: { k: 3, c: [1, .5, .6], n: 7, s: .045, up: .35, add: 0 }, mellow: { k: 3, c: [1, .72, .75], n: 5, s: .04, up: .3, add: 0 }, sour: { k: 1, c: [1, .95, .3], n: 14, s: .07, v: .9 }, bitter: { k: 8, c: [.45, .33, .2], n: 7, s: .045, up: .2, add: 0 },
    salty: { k: 6, c: [.8, .95, 1], n: 9, s: .035, up: .3, add: 0 }, rich: { k: 0, c: [1, .6, .2], n: 16, s: .1, up: .2 }, spicy: { k: 0, c: [1, .35, .1], n: 22, s: .06, up: .7 }, deep: { k: 0, c: [.8, .45, .2], n: 14, s: .13, up: .12 },
    fresh: { k: 8, c: [.45, .8, .5], n: 10, s: .045, v: .7, up: .25, add: 0 }, floral: { k: 2, c: [1, .68, .76], n: 20, s: .042, v: .6, up: .25, add: 0, l: 1.8 }, forest: { k: 8, c: [.4, .6, .3], n: 12, s: .05, up: .25, add: 0, l: 1.6 }, sweetsmell: { k: 7, c: [1, .85, .65], n: 9, s: .12, up: .3, add: 0, a: .5 },
    milky: { k: 7, c: [1, .98, .94], n: 10, s: .13, up: .25, add: 0, a: .6 }, herbal: { k: 8, c: [.55, .75, .4], n: 12, s: .045, up: .3, add: 0 }, spice: { k: 1, c: [1, .6, .25], n: 14, s: .06, up: .35 }, water: { k: 6, c: [.6, .85, 1], n: 14, s: .045, up: .35, add: 0 },
    sparkle: { k: 1, c: [1, .92, .6], n: 30, s: .085, v: .9 }, clear: { k: 6, c: [.9, .97, 1], n: 10, s: .06, up: .25, add: 0 }, rainbow: { k: 0, c: RB, n: 36, s: .09, v: .9, up: .2 }, pale: { k: 0, c: [1, .9, .92], n: 14, s: .12, up: .15 }, vivid: { k: 9, c: RB, n: 14, s: .045, v: .9, add: 0 }, moonlit: { k: 1, c: [.8, .85, 1], n: 22, s: .08, up: .15, l: 1.6 },
    smooth: { k: 0, c: [.8, .9, 1], n: 12, s: .07 }, crunch: { k: 9, c: [1, .85, .5], n: 12, s: .035, v: 1, g: -1.6, add: 0 }, melt: { k: 7, c: [1, .8, .7], n: 8, s: .12, up: .1, add: 0, a: .5 }, chewy: { k: 0, c: [1, .7, .8], n: 10, s: .1 }, fizzy: { k: 6, c: [1, .98, .9], n: 26, s: .032, up: .7, add: 0 }, soft: { k: 7, c: [1, 1, 1], n: 12, s: .12, up: .15, add: 0, a: .7 },
    sleepy: { k: 5, c: [.62, .6, .95], n: 6, s: .06, up: .4, add: 0, l: 2, rot: 0 }, cheer: { k: 4, c: [[1, .6, .3], [1, .5, .6], [.5, .7, 1]], n: 10, s: .06, up: .6, add: 0, l: 1.4 }, calm: { k: 0, c: [.6, .85, .9], n: 16, s: .13, up: .1, l: 2 }, glow: { k: 0, c: [1, .75, .3], n: 26, s: .14, up: .25, l: 1.8 }, memory: { k: 7, c: [1, .88, .68], n: 12, s: .16, up: .2, add: 0, a: .5, l: 2 },
    warm: { k: 0, c: [1, .5, .2], n: 20, s: .1, up: .5 }, lucky: { k: 9, c: [1, .85, .3], n: 14, s: .05, up: .5, add: 0 }, clearmind: { k: 1, c: [.6, .95, 1], n: 18, s: .08, up: .4 }, quiet: { k: 0, c: [.6, .6, .9], n: 14, s: .15, up: .05, l: 2.2 }, aftertaste: { k: 1, c: [.8, 1, .9], n: 12, s: .06, up: .3 }, complex: { k: 0, c: RB, n: 18, s: .08, v: .6 }
  };
  function traitFX(t, p) { var f = FX[t]; if (f) burst(p, f.n, { k: f.k, c: f.c, s: f.s, v: f.v || .45, up: f.up || .1, add: f.add, a: f.a, l: (f.l || 1.2), r: .2, spread: .5, g: f.g, rot: f.rot }); }

  /* ---- 人 ---- */
  var ppl = {};
  var HERO = { hero: 1, skin: '#f6d7ba', hair: '#8a6a4a', style: 'long', cloth: '#a8bfd0', hat: 'point', acc: null };
  function personMesh(id, look) { if (!ppl[id]) { var q = MODEL.person(look, look.hero); ppl[id] = {}; Object.keys(q).forEach(function (k) { if (q[k]) ppl[id][k] = G.mesh(q[k]); }); } return ppl[id]; }
  function putPerson(P, items) {
    var t = A.t, s = P.s || 1.16, br = calm ? 0 : Math.sin(t * 1.9 + (P.ph || 0)) * .006, w = P.walk || 0;
    var m = M.mul(M.trs([P.p[0], P.p[1] + (P.jump || 0) + Math.abs(Math.sin(t * 8)) * .025 * w, P.p[2]], [0, P.ry || 0, Math.sin(t * 8) * .035 * w]), M.scale(s, s * (1 + br), s)), q = P.mesh;
    var it = function (mesh, mm) { items.push({ mesh: mesh, m: mm }); };
    it(q.body, m);
    var hd = M.mul(m, M.trs([0, .84, 0], [(P.nod || 0), (P.turn || 0), (P.tilt || 0) + Math.sin(t * .8 + (P.ph || 0)) * .02], P.puff ? [1 + P.puff * .05, 1 - P.puff * .03, 1 + P.puff * .03] : 1));
    it(q.head, hd);
    var bl = P.shut || ((t + (P.ph || 0)) % 3.7 < .11) ? .12 : 1; it(q.eyes, M.mul(hd, M.trs([0, .295, 0], null, [1, bl, 1])));
    [-1, 1].forEach(function (sd) { var up = sd < 0 ? P.armL || 0 : P.armR || 0; var am = M.mul(m, M.trs([sd * .19, .74, .02], [-.12 - up * 1.75, sd * -up * .55, sd * (.42 - up * .25)])); it(q.arm, am); if (sd > 0 && q.hold) it(q.hold, M.mul(m, M.trs([.33, .72, .02], [-.12, 0, 0]))); });
  }

  /* ---- お客さん ---- */
  function guest(c, cb) {
    A.guest = { mesh: personMesh(c.id, c.look), p: [-2.2, 0, .12], ry: PI / 2, walk: 1, ph: PX.hash(c.id) % 7, id: c.id };
    var g = A.guest; SND.bell();
    tween(1.5, function (k) { g.p[0] = -2.2 + 2.2 * ease(k); g.ry = PI / 2 * (1 - clamp((k - .75) * 4, 0, 1)); g.walk = k < .92 ? 1 : (1 - k) * 12; }, function () { g.walk = 0; g.ry = 0; if (cb) cb(); });
  }
  function leave(cb) {
    var g = A.guest; A.held = null; if (!g) { if (cb) cb(); return; }
    tween(.9, function (k) { g.ry = -PI / 2 * Math.min(1, k * 4); g.walk = 1; g.p[0] = -2.5 * k * k; }, function () { A.guest = null; if (cb) cb(); });
  }
  function give(key, r, cb) {
    var g = A.guest, c = A.held = candyObj(key, [0, CT + .1, 1.0], .085, true); SND.clink();
    tween(.6, function (k) { var e = ease(k); c.p = [0, CT + .1 + .36 * e + Math.sin(k * PI) * .12, 1.0 - .5 * e]; g.armL = g.armR = e; g.nod = .12 * e; });
    tween(1.2, function (k) { c.q = M.mul(M.rotY(k * 5), M.rotX(.4)); c.p[1] = CT + .46 + .12 * Math.sin(k * PI / 2); g.nod = .12 - .2 * k; }, null, .6);
    tween(.35, function (k) { var e = ease(k); c.p = [0, CT + .58 - .02 * e, .5 - .04 * e]; c.r = .085 * (1 - .75 * e); g.armL = g.armR = 1; }, function () { A.held = null; SND.pop(); }, 1.8);
    tween(1.0, function (k) { g.puff = Math.sin(k * PI) * (1 + .5 * Math.sin(k * 26)); g.shut = 1; g.armL = g.armR = 1 - ease(k); g.tilt = Math.sin(k * 6) * .05; }, function () {
      g.puff = 0; g.nod = 0; g.shut = r.verdict === 'great' || r.verdict === 'good'; g.armL = g.armR = 0;
      var top = [0, 1.5, .3]; (r.found.length ? r.found : []).forEach(function (t, i) { after(i * .55 + .01, function () { traitFX(t, top); SND.trait(i); }); });
      if (r.verdict === 'great') { burst(top, 14, { k: 3, c: [1, .45, .55], s: .05, up: .5, v: .5, add: 0, l: 1.4, r: .25 }); tween(1.1, function (k) { g.jump = Math.abs(Math.sin(k * PI * 2)) * .13 * (1 - k * .4); g.armL = g.armR = Math.sin(k * PI) * .8; }, function () { g.jump = 0; g.armL = g.armR = 0; g.shut = 0; }); }
      else if (r.verdict === 'meh') tween(1.2, function (k) { g.nod = .22 * Math.sin(k * PI); }); else after(1.4, function () { g.shut = 0; });
      SND.verdict(r.verdict); if (cb) cb();
    }, 2.1);
  }

  /* ---- 飴づくり ---- */
  var C = null;   /* {stage, mats, ang, mix, stir, ...} */
  function craftReset(mats) { C = { stage: 'pot', mats: [], cols: [], ang: 0, mix: 0, heat: .25, spoon: [.12, 0, 0], sp: 0, vis: 0 }; (mats || []).forEach(function (m) { C.mats.push(m); }); A.drops = []; A.blob = null; A.shards = []; syncCols(); }
  function syncCols() { C.cols = C.mats.map(function (id) { return PX.lin(DATA.MAT[id].c.main); }); }
  function potAdd(id) {
    if (!C) craftReset(); C.mats.push(id); var a = Math.random() * 6.28, d = { id: id, mesh: matMesh(id), a: a, k: 0, x: Math.cos(a) * .1, z: Math.sin(a) * .1 }; A.drops.push(d);
    tween(.55, function (k) { d.k = k; }, function () { var di = A.drops.indexOf(d); if (di < 0 || !C) return; A.drops.splice(di, 1); syncCols(); SND.plop(); burst([POT[0] + d.x, POT[1] + .34, POT[2] + d.z], 12, { k: 6, c: PX.lin(DATA.MAT[id].c.light), s: .025, up: .7, v: .35, g: -2.2, add: 0, l: .8, r: .03 }); });
  }
  function potRemove(id) { var i = C.mats.indexOf(id); if (i >= 0) C.mats.splice(i, 1); syncCols(); }
  function startStir() { C.stage = 'stir'; C.stir = 0; C.auto = 0; }
  function startRoll(key) {
    var c = candyObj(key, [0, CT + .2, .9], .16, true, undefined, { mix: C.mix, twist: 1.2, gloss: .3 });
    c.h = [1, 0, 1]; c.sc = [1.3, .62, 1.12]; A.blob = c; C.stage = 'roll'; C.roll = 0; C.twist = 0; C.key = key; C.off = [0, 0]; setView('roll');
    c.r = .01; tween(.7, function (k) { c.r = .16 * out(k); }, null, .5);
  }
  function startCrack() {
    var c = A.blob; c.sc = [1, 1, 1]; c.h = [0, 0, 0]; c.p = [0, CT + .205, .9]; C.stage = 'crack'; C.taps = 0; C.off = [0, 0]; setView('crack'); buildShards(); SND.frost();
    A.shellK = 0; tween(.8, function (k) { A.shellK = k; });
    c.u.uL[0] = C.mix; c.u.uL[1] = 1 + C.twist; c.u.uL[2] = [.45, .7, 1][C.stars - 1];
  }
  /* 砂糖の殻: 正二十面体をふぞろいに割ったもの */
  function buildShards() {
    A.shards.forEach(function (s) { G.freeMesh(s.mesh); }); A.shards = [];
    var N = 26, R = PX.rng(C.key + Math.random()), seeds = []; for (var i = 0; i < N; i++) { var f = MODEL.fib(i, N); seeds.push(V.norm([f[0] + (R() - .5) * .35, f[1] + (R() - .5) * .35, f[2] + (R() - .5) * .35])); }
    seeds.forEach(function (n, si) {
      /* 近いとなりとの垂直二等分面で、多角形を切り出す */
      var x = V.norm(V.cross(Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], n)), y = V.cross(n, x), poly = []; for (var k = 0; k < 28; k++) { var a = k / 28 * PI * 2, d = [Math.cos(a), Math.sin(a)], lo = 0, hi = 1.0; for (var q = 0; q < 12; q++) { var md = (lo + hi) / 2, p = V.norm(V.add(n, V.add(V.mul(x, d[0] * md), V.mul(y, d[1] * md)))), own = V.dot(p, n), ok = true; for (var j = 0; j < N; j++) if (j !== si && V.dot(p, seeds[j]) > own) { ok = false; break; } ok ? lo = md : hi = md; } poly.push(V.norm(V.add(n, V.add(V.mul(x, d[0] * lo * .985), V.mul(y, d[1] * lo * .985))))); }
      var g = new Geo(), ro = .182, ri = .163;
      var lump = function (p) { return ro + .008 * Math.sin(p[0] * 23 + p[1] * 17) * Math.sin(p[2] * 21 + p[1] * 11); };
      g.col('#fdf4ea', { ro: .6, pa: 13, em: .05 }); var cId = g.vert(V.mul(n, lump(n)), n), ring = [], mid = []; poly.forEach(function (p) { var m = V.norm(V.add(p, n)); mid.push(g.vert(V.mul(m, lump(m)), m)); }); poly.forEach(function (p) { ring.push(g.vert(V.mul(p, lump(p)), p)); });
      for (k = 0; k < 28; k++) { var k2 = (k + 1) % 28; g.tri(cId, mid[k], mid[k2]); g.tri(mid[k], ring[k], ring[k2]); g.tri(mid[k], ring[k2], mid[k2]); }
      g.col(PX.mix(ENG.makeCandy(C.key).color1, '#ffffff', .35), { ro: .15, em: .2 }); for (k = 0; k < 28; k++) { k2 = (k + 1) % 28; var nn = V.norm(V.sub(poly[k], n)), a0 = g.vert(V.mul(poly[k], lump(poly[k])), nn), a1 = g.vert(V.mul(poly[k2], lump(poly[k2])), nn), b0 = g.vert(V.mul(poly[k], ri), nn), b1 = g.vert(V.mul(poly[k2], ri), nn); g.tri(a0, a1, b1); g.tri(a0, b1, b0); }
      var bi = g.vert(V.mul(n, ri), V.mul(n, -1)), br = poly.map(function (p) { return g.vert(V.mul(p, ri), V.mul(p, -1)); }); for (k = 0; k < 28; k++) g.tri(bi, br[(k + 1) % 28], br[k]);
      A.shards.push({ n: n, mesh: G.mesh(g), off: 0, on: true, hp: 2, p: [0, 0, 0], v: null, r: [0, 0, 0] });
    });
  }
  function hitShell(d) {
    var live = A.shards.filter(function (s) { return s.on; }); if (!live.length) return; C.taps++;
    live.sort(function (a, b) { return V.dot(b.n, d) - V.dot(a.n, d); });
    var q = live.slice(0, 5); q.forEach(function (s, i) { s.hp -= i < 2 ? 2 : 1; s.off = Math.min(.012, s.off + .006); if (s.hp <= 0) flyShard(s, 1); });
    SND.crack(); buzz(18); A.shake = 1; var p = V.add(A.blob.p, V.mul(d, .19)); burst(p, 16, { k: 0, c: [1, .95, .85], s: .028, v: .8, g: -1.5, l: .6 }); burst(p, 6, { k: 1, c: [1, .95, .8], s: .07, v: .4, l: .6 });
    var left = A.shards.filter(function (s) { return s.on; }).length; W.on.crack && W.on.crack(1 - left / A.shards.length);
    if (left <= 9) { C.stage = 'done'; A.shards.forEach(function (s, i) { if (s.on) after(i * .012, function () { flyShard(s, 1.5); }); }); after(.25, reveal); }
  }
  function flyShard(s, k) { s.on = false; s.v = [s.n[0] * rnd(.5, .9) * k, s.n[1] * .5 * k + rnd(.5, .9), s.n[2] * rnd(.5, .9) * k + .2]; s.w = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)]; s.age = 0; }
  function reveal() {
    var c = A.blob; SND.reveal(); buzz([12, 40, 24]); burst(c.p, 40, { k: 1, c: [1, .92, .7], s: .11, v: .9, l: 1.3 }); burst(c.p, 26, { k: 0, c: PX.lin(c.cd.color1), s: .12, v: .7, l: 1.4 });
    A.spin = 2.2; after(1.0, function () { W.on.done && W.on.done(); });
  }
  function buzz(n) { try { if (navigator.vibrate && ENG.state().opt.snd) navigator.vibrate(n); } catch (e) { } }

  /* ---- 眺める ---- */
  function showCandy(key, from) { var c = A.blob && from ? A.blob : candyObj(key, [0, 1.44, .1], .19, true); c.h = [0, 0, 0]; c.sc = null; var a = c.p.slice(), r0 = c.r; A.show = c; A.blob = null; A.spin = A.spin || .5; if (from) tween(1, function (k) { var e = ease(k); c.p = V.lerp(a, [0, 1.44, .1], e); c.r = r0 + (.19 - r0) * e; }); A.night = false; setView('view'); }
  function setHold(on) { setView(on ? 'hold' : 'view'); tween(.9, function (k) { A.lightMul = on ? 1 + .9 * k : 1.9 - .9 * k; }); }
  function setNight(on) { A.night = on; dirty = true; }

  /* ---------------------------------------------------- 外の世界（ちいさな島） */
  var isles = {}, E = null;
  function island(g, c, c2, R) {
    g.col(c, { ro: .95, pa: 13 }).lathe([[R * 1.0, -.1], [R * 1.02, -.04], [R * .98, 0], [R * .6, .012], [0, .02]], 48);
    g.col(c2, { ro: .95, pa: 13 }); g.grid(40, 9, function (u, v) { var a = -u * PI * 2, k = v, r = R * 1.0 * Math.pow(k, .55) * (1 + .09 * Math.sin(a * 5 + k * 6) * (1 - k)) + .001; return [[Math.cos(a) * r, -.1 - (1 - k) * 1.0 * (1 + .18 * Math.sin(a * 3)), Math.sin(a) * r], V.norm([Math.cos(a), -.8, Math.sin(a)])]; });
  }
  var ISLE = {
    forest: function (g) {
      island(g, '#8fae62', '#96714e', 1.55); [[-.95, -.55, 1.35], [.85, -.75, 1.6], [.05, -1.15, 1.45], [1.2, .15, 1.0], [-1.25, .3, .95]].forEach(function (t, i) { g.push().t(t[0], 0, t[1]); i % 2 ? fir(g, t[2] * 1.1, '#5f8f5c') : tree(g, t[2], ['#86b063', '#a3bd68', '#cdb35e'][i / 2], 'f' + i); g.pop(); });
      stone(g, -.35, .06, -.45, .2, '#a5a796'); stone(g, .5, .04, .7, .13, '#b0ad9e', 2); g.push().t(.35, .1, -.2).rz(PI / 2).ry(.4).col('#8a6644', { ro: .9, pa: 1 }).cyl(.12, .11, .6, 14); g.pop();
      [[-.7, .55], [.95, .55], [-.15, .95]].forEach(function (q, i) { g.push().t(q[0], .17, q[1]).s(.36 - i * .07); MODEL_mush(g); g.pop(); }); grass(g, 230, 1.45, 'fo', '#7da04f', .01);
    },
    meadow: function (g) {
      island(g, '#a9c26a', '#a57e55', 1.55); g.push().t(.95, 0, -.75); g.col('#efe3cd', { ro: .9, pa: 4 }).lathe([[.26, 0], [.17, .8], [.16, .82]], 20); g.col('#c4735c', { ro: .7 }).at(0, .82, 0, function () { g.cyl(.2, .01, .2, 20); }); g.col('#8f6238').at(0, .16, .235, function () { g.box(.13, .28, .04, .01); }); g.push().t(0, .74, .2).rz(.4); for (var i = 0; i < 4; i++) { g.push().rz(i * PI / 2).t(0, .28, .02).col('#f8efdc', { ro: .9 }).box(.1, .46, .012, .004); g.pop(); } g.pop(); g.pop();
      g.push().t(-.95, 0, -.7); tree(g, 1.25, '#a8c46c', 'm1'); g.pop(); var q = PX.rng('mw'), cs = ['#f0949c', '#fff1dc', '#c0a8dd', '#f6d36a', '#9fc3ea']; for (i = 0; i < 62; i++) { var a = q() * 6.28, r = Math.sqrt(q()) * 1.4, h = .1 + q() * .14, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > .6 && z < -.4) continue; g.push().t(x, 0, z); g.col('#7a9c58', { ro: .95 }).tube([[0, 0, 0], [0, h, 0]], .006, 4); g.t(0, h, 0).rx(.4); flower(g, cs[i % 5], .055, 5); g.pop(); }
      grass(g, 420, 1.48, 'me', '#93b355', .01); for (i = 0; i < 7; i++) { g.push().t(-1.35 + i * .2, 0, 1.05 + Math.sin(i * .5) * .22).ry(.2).col('#e9dcc2', { ro: .85 }).at(0, .14, 0, function () { g.box(.05, .3, .04, .01); }); if (i < 6) g.at(.1, .18, 0, function () { g.box(.2, .035, .025, .006); }); g.pop(); }
    },
    water: function (g) {
      island(g, '#a3b978', '#8f7d66', 1.55); g.col('#6fb4cc', { ro: .1, pa: 14 }).push().t(.15, .03, .1).s(1.0, 1, .8).latheHard([[1, 0], [0, .001]], 44); g.pop(); g.col('#d9cba4', { ro: .95, pa: 13 }).push().t(.15, .012, .1).s(1.1, 1, .8).torus(1.0, .05, 44, 8); g.pop();
      for (var i = 0; i < 15; i++) { var a = i * .43 + .4, k = 1.12 + (i % 3) * .08; stone(g, .15 + Math.cos(a) * k, .04, .1 + Math.sin(a) * k * .82, .07 + (i % 4) * .025, i % 2 ? '#b4b3aa' : '#9fa7a6', i); }
      [[-.35, .35, .2], [.5, -.25, .16], [.15, .5, .13]].forEach(function (q, i) { g.push().t(q[0], .045, q[1]).col('#74a874', { ro: .6 }).latheHard([[q[2], 0], [0, .008]], 22); g.t(0, .01, 0); if (i < 2) { for (var j = 0; j < 9; j++) { g.push().ry(j * .7).rx(.4 + (j % 3) * .4).col(j % 2 ? '#f6c9d4' : '#fdeef0', { ro: .95 }).petal(.12, .032, -.03); g.pop(); } } g.pop(); });
      g.push().t(-1.0, 0, -.72); g.col('#8a6644', { ro: .9 }).tube([[0, 0, 0], [.05, .5, 0], [.16, .95, .05]], .06, 9); for (i = 0; i < 46; i++) { a = i * 2.4; var rr = .08 + (i % 7) * .07; g.push().t(.16 + Math.cos(a) * rr, 1.05 - rr * .25, .05 + Math.sin(a) * rr).ry(a).rx(PI - .15); g.col(i % 3 ? '#a4c07a' : '#bcd08a', { ro: .95, sw: .014 }).petal(.6 - rr * .4, .025, .06, 1.2); g.pop(); } g.pop();
      for (i = 0; i < 20; i++) { g.push().t(1.02 + Math.cos(i * 2.4) * .2, 0, -.55 + Math.sin(i * 2.4) * .16).rz((i % 5 - 2) * .05); g.col('#7f9f58', { ro: .95, sw: .008 }).petal(.55 + (i % 4) * .08, .014, .04, 1.6); if (i % 4 === 0) g.col('#8a5f3c').push().t(0, .5, .02).s(1, 2.6, 1).ball(.026, 9), g.pop(); g.pop(); } grass(g, 200, 1.46, 'wa', '#8aa85c', .01, .72);
    },
    town: function (g) {
      island(g, '#c9b795', '#8f7d66', 1.6); g.col('#cbbba0', { ro: .8, pa: 11 }).at(0, .03, 0, function () { g.latheHard([[1.5, 0], [0, .001]], 44); });
      [[-1.0, -.6, .7, 1.15, '#f0dcc0', '#b9685a', .35], [-.12, -.98, .72, 1.35, '#e6cfd0', '#6f86a0', 0], [.82, -.72, .72, 1.05, '#d8e0c8', '#a9764c', -.4]].forEach(function (h) { g.push().t(h[0], 0, h[1]).ry(h[6]); g.at(0, h[3] * .33, 0, function () { g.col(h[4], { ro: .9, pa: 4 }).box(h[2], h[3] * .66, .55, .02); }); g.push().t(0, h[3] * .66, 0); g.col(h[5], { ro: .85, pa: 15 }); [1, -1].forEach(function (s) { g.push().t(0, .15, s * .17).rx(s * .72).box(h[2] + .12, .04, .5, .01); g.pop(); }); g.col(h[4], { ro: .9 }).push().t(0, .1, 0).s(1, .72, 1).rx(PI / 4).box(h[2] - .02, .36, .36, 0); g.pop(); g.pop(); g.col('#8f6238', { ro: .7 }).at(.16, .2, .28, function () { g.box(.17, .38, .03, .01); }); g.col('#ffdf98', { ro: .3, em: 1.5 }); [[-.17, .3], [-.17, .62], [.17, .62]].forEach(function (w) { g.at(w[0], w[1] * h[3] / 1.15, .28, function () { g.box(.14, .16, .02, .01); }); }); g.pop(); });
      g.push().t(.95, 0, .45).ry(-.5); g.col('#a9753f', { ro: .7, pa: 1 }).at(0, .28, 0, function () { g.box(.72, .06, .34, .01); g.t(0, -.14, 0).box(.66, .24, .28, .01); }); [-.32, .32].forEach(function (x) { g.at(x, .45, .12, function () { g.box(.03, .9, .03, .005); }); }); for (var i = 0; i < 6; i++) { g.col(i % 2 ? '#fdf3e0' : '#e58c8c', { ro: .92 }).push().t(-.33 + i * .132, .9, .1).rx(.45).box(.132, .016, .5, .004); g.pop(); } ['#e2919a', '#f0c86a', '#a9cf8a', '#c0a8dd'].forEach(function (c, k) { g.push().t(-.24 + k * .16, .34, .02).col(c, { ro: .3 }).ball(.055, 12); g.pop(); }); g.pop();
      g.push().t(-.95, 0, .55); g.col('#5a5048', { ro: .5, me: .4 }).tube([[0, 0, 0], [0, .85, 0]], .022, 8); g.col('#ffe2a0', { em: 3 }).at(0, .95, 0, function () { g.ball(.075, 14); }); g.col('#5a5048').at(0, 1.0, 0, function () { g.cyl(.1, .01, .09, 12); }); g.pop(); [[-.45, .95], [.35, 1.0]].forEach(function (q) { g.push().t(q[0], .03, q[1]); pot(g, .1, .14, '#c47d5a'); g.t(0, .22, 0); bush(g, '#86ad69', .15, 9, 'tp', .003); g.pop(); });
    }
  };
  function MODEL_mush(g) { g.push(); g.col('#f6ead2', { ro: .85 }).lathe([[0, -.46], [.13, -.45], [.1, -.25], [.09, .02]], 14); g.col('#d9705f', { ro: .5 }).lathe([[.06, -.02], [.3, -.03], [.38, .02], [.36, .14], [.24, .29], [.1, .35], [0, .36]], 20); g.col('#fff6e4'); [[.2, .22, .17], [-.17, .24, .18], [0, .33, .05], [-.3, .1, .1], [.04, .15, .33]].forEach(function (d) { g.push().t(d[0], d[1], d[2]).s(1, .6, 1).ball(.045, 8); g.pop(); }); g.pop(); }
  var SPOTS = { forest: [[-.35, .32, -.4], [.4, .3, -.15], [-.75, .2, .3], [.15, .16, .75], [.8, .2, .3]], meadow: [[-.3, .28, .2], [.45, .28, .35], [.1, .28, -.5], [-.8, .28, .25], [.05, .28, .85]], water: [[-.2, .2, .0], [.6, .2, .3], [-.85, .25, .4], [.2, .2, .65], [.3, .2, -.4]], town: [[-.4, .25, .1], [.15, .25, .45], [.92, .55, .5], [-.65, .25, .75], [.35, .25, -.15]] };
  function explore(id, got) {
    if (!isles[id]) { var g = new Geo(); ISLE[id](g); isles[id] = G.mesh(g); }
    var sp = SPOTS[id].slice().sort(function () { return Math.random() - .5; });
    E = { id: id, yaw: .35, vy: 0, left: (got || []).length, spots: (got || []).map(function (m, i) { return { id: m, p: sp[i % sp.length], st: 0, k: 0, y: 0 }; }) };
    setView('explore'); dirty = true;
  }
  function pickSpot(s, i) {
    if (s.st) return; s.st = 1; E.left--; SND.pick(i); buzz(10); var w = M.pt(M.rotY(E.yaw), s.p); burst(w, 18, { k: 1, c: [1, .92, .6], s: .1, v: .6, l: 1 }); burst(w, 8, { k: 8, c: [.5, .7, .35], s: .04, v: .5, up: .3, add: 0, g: -.6 });
    tween(1.7, function (k) { s.k = k; }, function () { s.st = 2; if (E && !E.left) W.on.allPicked && W.on.allPicked(); }); W.on.pick && W.on.pick(s.id);
  }
  function pickAll() { var n = 0; E && E.spots.forEach(function (s, i) { if (!s.st) after(.12 * n++, function () { pickSpot(s, i); }); }); }

  /* ---------------------------------------------------- 絵（アイコン） */
  var mats = {}, urls = {}, thEnv = null;
  function matMesh(id) { return mats[id] || (mats[id] = G.mesh(MODEL.material(DATA.MAT[id]))); }
  var TL = { sun: V.norm([-.5, .8, .6]), sunC: [1.9, 1.75, 1.5], sky: [.75, .75, .8], gnd: [.45, .38, .32], fill: [.45, .42, .4], amb: [.75, .72, .7], points: [], exp: 1.45, noShadow: true };
  var tcam = null;
  function thumb(k, sc, size) { if (!tcam) tcam = G.camera([0, .55, 4.4], [0, 0, 0], .27, 1); sc.light = TL; sc.env = thEnv; sc.t = 1; sc.items = sc.items || []; return (urls[k] = G.thumb(sc, tcam, size)); }
  function matURL(id) { return urls['m' + id] || thumb('m' + id, { items: [{ mesh: matMesh(id), m: M.trs([0, 0, 0], [.1, .4, 0], 1.02) }] }); }
  function candyURL(key) { var lk = (ENG.state().looks || {})[key], k = 'c' + key + (lk ? [lk.mix, lk.twist, lk.gloss].join() : ''); if (urls[k]) return urls[k]; var c = candyObj(key, [0, 0, 0], .53, true); c.q = M.mul(M.rotX(.3), M.rotY(.45)); return thumb(k, { candies: [c] }); }
  function objURL(id) {
    if (urls['o' + id]) return urls['o' + id]; var g = new Geo(), gl = new Geo();
    if (WALL[id]) g.col(WALL[id][0], { ro: .9, pa: WALL[id][1] }).box(1.2, 1.2, .1, .03);
    else if (FLOOR[id]) { g.col(FLOOR[id][0], { ro: .55, pa: FLOOR[id][1] }).box(1.5, .1, 1.5, .02); if (id === 'f_rug') g.col('#ffffff', { ro: .95, pa: 10 }).at(0, .052, 0, function () { g.s(.52, 1, .52); g.latheHard([[1.36, 0], [0, .004]], 40); }); }
    else if (id[0] === 'v') { g.col('#94632f', { ro: .6, pa: 1 }); [-.5, 0, .5].forEach(function (y) { g.at(0, y, 0, function () { g.box(1.1, .07, .08, .01); }); g.at(y, 0, 0, function () { g.box(.07, 1.05, .08, .01); }); }); var C2 = ['#ff5a6e', '#ffc04a', '#5a9cff', '#6fd07a']; [0, 1, 2, 3].forEach(function (i) { g.col(id === 'v_stained' ? C2[i] : '#cfe8f2', { ro: .2, em: .7 }).at(i % 2 ? .25 : -.25, i > 1 ? .25 : -.25, 0, function () { g.box(.45, .45, .01, 0); }); }); if (id === 'v_curtain') [-1, 1].forEach(function (s) { g.col('#fffaf0', { ro: .95, em: .1 }).grid(24, 4, function (a, b) { return [[s * (.62 - a * .42), -.58 + b * 1.16, .1 + .03 * Math.sin(a * 24)], [s * .3 * Math.cos(a * 24), 0, 1]]; }); }); }
    else (OBJ[id] || OBJ.p_none)(g, gl);
    var lo = [9, 9, 9], hi = [-9, -9, -9]; for (var i = 0; i < g.v.length; i += 14) for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], g.v[i + a]); hi[a] = Math.max(hi[a], g.v[i + a]); }
    var c = V.mul(V.add(lo, hi), -.5), s = 1.04 / Math.max(hi[0] - lo[0], hi[1] - lo[1], (hi[2] - lo[2]) * .9), mm = M.mul(M.trs([0, 0, 0], [FLOOR[id] ? .45 : .12, .5, 0], s), M.trans(c[0], c[1], c[2])), a1 = G.mesh(g), its = [{ mesh: a1, m: mm }], a2 = null;
    if (gl.i.length) { a2 = G.mesh(gl); its.push({ mesh: a2, m: mm, kind: 'glass' }); } var u = thumb('o' + id, { items: its }); G.freeMesh(a1); G.freeMesh(a2); return u;
  }
  function isleURL(id) { if (urls['i' + id]) return urls['i' + id]; if (!isles[id]) { var g = new Geo(); ISLE[id](g); isles[id] = G.mesh(g); } return thumb('i' + id, { items: [{ mesh: isles[id], m: M.mul(M.trs([0, .02, 0], [.32, .4, 0], .36), M.id()) }] }); }

  /* ---------------------------------------------------- 毎コマ */
  function light() {
    var m = A.night ? MOODS[4] : mood, S = ENG.state(), L = A.lightMul, f = calm ? 1 : .92 + .08 * Math.sin(A.t * 9) * Math.sin(A.t * 5.3), pt = [];
    if (A.view === 'explore') return { sun: V.norm([-.55, .75, .5]), sunC: m.night ? [.9, 1.05, 1.7] : m.id === 'yuu' ? [3.6, 2.2, 1.3] : [3.0, 2.7, 2.2], sky: m.night ? [.32, .36, .6] : [.75, .8, .88], gnd: m.night ? [.2, .18, .26] : [.42, .4, .32], fill: m.night ? [.2, .2, .3] : [.3, .3, .3], amb: [.6, .6, .6], points: E && E.id === 'town' ? [{ p: M.pt(M.rotY(E.yaw), [-.95, .95, .55]), i: 1.6, c: [1.6, 1.0, .45] }] : [], exp: 1.2, shC: [0, .3, 0], shS: 2.3 };
    pt.push({ p: [POT[0], .32, POT[2] + .75], i: 1.5 * f, c: [2.0, .85, .28] }, { p: [.95, 2.2, .32], i: 2.0 * m.lamp, c: [1.9, 1.3, .65] }, { p: [-.62, 2.28, .32], i: 2.0 * m.lamp, c: [1.9, 1.3, .65] }, { p: [-1.26, CT + .2, 1.04], i: .8 * f, c: [1.8, 1.0, .4] });
    if (S.decor.corner === 'p_lamp') pt.push({ p: [2.0, 1.05, -.2], i: 2.2, c: [1.9, 1.4, .7] });
    var gc = A.show || A.held || A.blob; if (gc && pt.length < 6) { var gw = Math.max(gc.u.uF2[1], gc.h ? gc.h[0] : 0); if (gw > .05) pt.push({ p: gc.p, i: gw * 1.2, c: [1.7, .9, .35] }); }
    var fk = V.mul(m.fill, A.view === 'craft' ? 1.25 : 1);
    return { sun: m.sun, sunC: V.mul(m.sunC, L), sky: m.sky, gnd: m.gnd, fill: fk, amb: m.amb, points: pt, exp: m.exp, shC: [0, .9, .1], shS: 3.3, room: [2.6, 0, -1.8, 1], stain: S.decor.window === 'v_stained' };
  }
  function skyOf() { var m = A.night ? MOODS[4] : mood; if (A.view === 'explore') return m.night ? { a: [.06, .09, .3], b: [.32, .34, .7], mode: 1, night: true } : m.id === 'yuu' ? { a: [.6, .5, .95], b: [1.9, 1.0, .65], mode: 1 } : { a: [.42, .82, 1.35], b: [1.5, 1.45, 1.15], mode: 1 }; return { a: m.a, b: m.b, mode: 0, night: m.night }; }

  function syncStock() {
    var S = ENG.state(); A.tray = []; Object.keys(S.stock).slice(-3).forEach(function (k, i) { var t = TRAY[i], n = Math.min(3, S.stock[k]); [[-.058, .175, .02], [.058, .175, .02], [0, .175, -.07]].slice(0, n).forEach(function (q, j) { A.tray.push(candyObj(k, [t[0] + q[0], CT + q[1], t[1] + q[2]], .056, true, j)); }); });
    A.sill = SLOT.map(function (p, i) { var d = S.display[i]; if (!d) return null; var c = candyObj(d.key, [p[0], p[1] + .118, p[2]], .115, true, i, d.look); return c; });
  }
  function assemble() {
    var s = S3, inE = A.view === 'explore'; s.t = A.t; s.light = light(); s.sky = skyOf(); s.items = []; s.candies = []; s.gems = []; s.decals = []; s.env = env;
    var add = function (c) { if (c) s.candies.push(c); }, gem = function (c, r) { if (c && s.gems.length < 6) s.gems.push({ p: c.p, r: r || c.r, c: MODEL.candyLight(c.cd) }); };
    if (inE) {
      var rm = M.mul(M.trans(0, calm ? 0 : Math.sin(A.t * .7) * .03, 0), M.rotY(E.yaw)); s.items.push({ mesh: isles[E.id], m: rm });
      E.spots.forEach(function (q, i) {
        var w = M.pt(rm, q.p); if (q.st === 0) { var tw = .75 + .25 * Math.sin(A.t * 3 + i * 2); s.items.push({ mesh: matMesh(q.id), m: M.mul(rm, M.trs([q.p[0], q.p[1] - .02 + .02 * Math.sin(A.t * 2 + i), q.p[2]], [0, A.t * .8 + i, 0], .3)) }); s.parts0.push({ p: V.add(w, [0, .13, .12]), s: .2 * tw, c: [1, .92, .55], k: 1, a: .95 }, { p: w, s: .34, c: [1, .85, .5], k: 0, a: .4 * tw }); }
        else if (q.st === 1) { var k = q.k, up = out(Math.min(1, k * 2.2)), fly = ease(clamp((k - .62) / .38, 0, 1)), p = V.lerp(V.add(w, [0, .55 * up, .25 * up]), [0, -1.3, 2.4], fly); s.items.push({ mesh: matMesh(q.id), m: M.trs(p, [0, A.t * 2.4, 0], (.3 + .32 * up) * (1 - fly * .6)), cast: false }); }
      });
      return s;
    }
    if (s.sky.night) { if (!A.moon) { var mg = new Geo(); mg.col('#fff3cf', { ro: .9, em: 2.2, pa: 13 }).ball(.42, 24); A.moon = G.mesh(mg); } s.items.push({ mesh: A.moon, m: M.trans(.72, 2.75, -9), cast: false }); }
    room.items.forEach(function (i) { s.items.push(i); }); room.candies.forEach(add); if (A.view !== 'roll' && A.view !== 'crack') A.tray.forEach(add); A.sill.forEach(function (c) { add(c); gem(c); });
    if ((A.view === 'shop' || A.view === 'display') && !A.guest) { if (!A.hero) A.hero = { mesh: personMesh('hero', HERO), p: [-.84, 0, -.3], ry: .26, ph: 1, s: 1.04 }; A.hero.p[0] = A.view === 'display' ? -1.9 : -.84; if (A.view !== 'display') putPerson(A.hero, s.items); }
    if (A.guest) putPerson(A.guest, s.items);
    /* なべ */
    var R = room.R * .93, on = !!C, cols = on ? C.cols : [], u = new Float32Array(15), n = cols.length; if (!n) { cols = [[.62, .74, .80]]; n = 1; } cols.slice(0, 5).forEach(function (c, i) { u.set(c, i * 3); });
    if (!room.syr) { var g = new Geo(); g.latheHard([[R, 0], [R * .5, 0], [0, 0]], 48); room.syr = G.mesh(g); room.items0 = 1; }
    s.items.push({ mesh: room.syr, m: M.trans(POT[0], POT[1] + .315, POT[2]), kind: 'syrup', cast: false, u: { uK: u, uKN: n, uAng: on ? C.ang : 0, uMix: on ? C.mix : 0, uHeat: on ? C.heat : .12, uSpoon: on ? [C.spoon[0], C.spoon[1], Math.min(1, C.sp), 0] : [9, 9, 0, 0] } });
    if (on && C.stage === 'stir') { if (!A.spoonM) { var sg = new Geo(); sg.col('#c08a52', { ro: .55, pa: 2 }).tube([[0, 0, 0], [0, .35, 0], [0, .78, 0]], function (k) { return .014 + .006 * k; }, 10); sg.push().s(1, .55, 1).at(0, 0, 0, function () { sg.ball(.062, 14); }); sg.pop(); A.spoonM = G.mesh(sg); } s.items.push({ mesh: A.spoonM, m: M.trs([POT[0] + C.spoon[0], POT[1] + .29, POT[2] + C.spoon[1]], [.18 + C.spoon[1] * .6, 0, -.32 - C.spoon[0] * .8]) }); }
    A.drops.forEach(function (d) { var k = d.k, y = 1.75 - .78 * k * k; s.items.push({ mesh: d.mesh, m: M.trs([POT[0] + d.x, y, POT[2] + d.z], [k * 3, d.a, k * 2], .3 * (1 - Math.max(0, k - .85) * 4)) }); });
    if (A.blob) { add(A.blob); gem(A.blob, A.blob.r); }
    A.shards.forEach(function (q) { var b = A.blob || A.show; if (!b || q.age > 1.6) return; if (q.on) { var o = V.mul(q.n, q.off - (1 - A.shellK) * .02); s.items.push({ mesh: q.mesh, m: M.mul(M.trans(b.p[0] + o[0], b.p[1] + o[1], b.p[2] + o[2]), C.shellQ || M.id()), fade: A.shellK }); } else s.items.push({ mesh: q.mesh, m: M.mul(M.trs([.0 + q.p[0], CT + .205 + q.p[1], .9 + q.p[2]], q.r), M.id()), fade: 1 - clamp((q.age - 1.1) * 2, 0, 1) }); });
    if (A.held) { add(A.held); gem(A.held); } if (A.show) { add(A.show); gem(A.show); }
    /* 足もとの、やわらかい影 */
    [A.guest, A.hero && !A.guest && A.view === 'shop' ? A.hero : null].forEach(function (q) { if (q) s.decals.push({ p: [q.p[0], .02, q.p[2]], s: .62, c: [.12, .08, .06], a: .5, k: 0, add: 0 }); });
    if (A.blob) s.decals.push({ p: [A.blob.p[0], CT + .027, A.blob.p[2]], s: .24, c: [.15, .09, .06], a: .55, k: 0, add: 0 });
    return s;
  }
  function visibleCam() {
    var w = cv.clientWidth || 1, h = cv.clientHeight || 1, i = insetNow || inset, vw = Math.max(120, w - i.r), vh = Math.max(120, h - i.t - i.b), v = VIEWS[A.view] || VIEWS.shop, z = zoom;
    var hh = Math.max(v.h, v.w * vh / vw) * h / vh / z, tg = { e: v.e, t: v.t, H: hh, s: [(vw / w) - 1, 1 - (i.t + vh / 2) / h * 2] };
    if (camA && camK < 1) { var k = ease(camK); tg = { e: V.lerp(camA.e, tg.e, k), t: V.lerp(camA.t, tg.t, k), H: camA.H + (tg.H - camA.H) * k, s: [camA.s[0] + (tg.s[0] - camA.s[0]) * k, camA.s[1] + (tg.s[1] - camA.s[1]) * k] }; if (camK + .02 < 1) camA.now = tg; }
    cam = tg; var d = V.len(V.sub(tg.e, tg.t)), e = tg.e; if (A.view === 'shop' && !calm) e = [e[0] + Math.sin(A.t * .22) * .07, e[1] + Math.sin(A.t * .17) * .02, e[2]];
    var T1 = tg.t; if (A.view === 'shop' && A.pan) { e = [e[0] + A.pan * .55, e[1], e[2]]; T1 = [T1[0] + A.pan, T1[1], T1[2]]; }
    if (A.shake > 0) e = [e[0] + Math.sin(A.t * 70) * .008 * A.shake, e[1] + Math.cos(A.t * 63) * .008 * A.shake, e[2]];
    return G.camera(e, T1, 2 * Math.atan(tg.H / 2 / d), w / h, [-tg.s[0], -tg.s[1]], .06, 30);
  }
  var steam = 0, motes = 0;
  function step(dt) {
    A.t += dt; var i, t = A.t;
    if (!insetNow) insetNow = { t: inset.t, b: inset.b, r: inset.r }; else ['t', 'b', 'r'].forEach(function (k) { insetNow[k] += (inset[k] - insetNow[k]) * (calm ? 1 : 1 - Math.exp(-dt * 7)); });
    if (camK < 1) camK = Math.min(1, camK + dt / 1.05);
    A.shake = Math.max(0, (A.shake || 0) - dt * 5);
    A.tw.slice().forEach(function (o) { o.t += dt; if (o.t < 0) return; var k = Math.min(1, o.t / o.d); if (o.f) o.f(k); if (k >= 1) { A.tw.splice(A.tw.indexOf(o), 1); if (o.done) o.done(); } });
    /* 眺めているとき・できたての回転 */
    var sp = A.show || (C && C.stage === 'done' && A.blob); if (sp && !drag) { A.vx = (A.vx || 0) * Math.exp(-dt * 1.6); A.vy = (A.vy || 0) * Math.exp(-dt * 1.6); A.spin = (A.spin || 0) + (.35 - (A.spin || 0)) * (1 - Math.exp(-dt * .9)); sp.q = M.mul(M.mul(M.rotX(A.vy * dt), M.rotY((A.vx + (calm ? 0 : A.spin)) * dt)), sp.q); }
    if (A.show) A.show.p[1] += (1.44 + (calm ? 0 : Math.sin(t * 1.3) * .008) - A.show.p[1]) * (A.tw.length ? 0 : .08);
    if (E && A.view === 'explore' && !drag) { E.vy *= Math.exp(-dt * 2); E.yaw += (E.vy + (calm ? 0 : .06)) * dt; }
    if (C) { C.sp = Math.max(0, C.sp - dt * 1.4); C.heat += ((C.stage === 'stir' ? .75 : C.mats.length ? .35 : .15) - C.heat) * dt * 2; if (C.auto) { stirBy(dt * 7); C.spA = (C.spA || 0) + dt * 7; C.spoon = [Math.cos(C.spA) * .17, Math.sin(C.spA) * .17, 0]; C.sp = 1; } else if (C.stage === 'stir' && !drag) { C.spoon[0] += (.13 - C.spoon[0]) * dt * 2; C.spoon[1] += (.05 - C.spoon[1]) * dt * 2; } if (C.rollAuto) rollBy(Math.sin(t * 9) * dt * 1.4 + dt * .5, Math.cos(t * 7) * dt * 1.0); if (A.blob && C.stage === 'roll' && !drag) { C.off[0] *= Math.exp(-dt * 3); C.off[1] *= Math.exp(-dt * 3); A.blob.p[0] = C.off[0]; A.blob.p[2] = .9 + C.off[1]; } }
    A.shards.forEach(function (q) { if (q.on || !q.v) return; q.age += dt; q.v[1] -= 4.2 * dt; for (var a = 0; a < 3; a++) { q.p[a] += q.v[a] * dt; q.r[a] += q.w[a] * dt; } if (q.p[1] < -.17 && Math.abs(q.p[0]) < 1.3 && Math.abs(q.p[2]) < .3 && q.v[1] < 0) { q.p[1] = -.17; q.v = [q.v[0] * .5, -q.v[1] * .28, q.v[2] * .5]; q.w = q.w.map(function (x) { return x * .4; }); } });
    /* 粒 */
    if (A.view !== 'explore') {
      steam += dt * (C && C.mats.length ? 7 : 2.5); if (steam > 1) { steam = 0; emit({ p: [POT[0] + rnd(-.15, .15), POT[1] + .36, POT[2] + rnd(-.12, .12)], vel: [rnd(-.02, .04), rnd(.16, .26), 0], s0: .07, grow: .09, c: [1, .97, .92], a0: .16, k: 7, rot: 0, rv: 0, add: 0, life: 2.4, age: 0, drag: 0 }); }
      motes += dt * (calm ? 1 : 4); if (motes > 1) { motes = 0; emit({ p: [rnd(-1.2, 1.5), rnd(.5, 2.4), rnd(-1.5, 1.5)], vel: [rnd(-.03, .03), rnd(-.015, .04), rnd(-.03, .03)], s0: rnd(.008, .017), c: [1, .9, .62], a0: .75, k: 0, rot: 0, rv: 0, add: 1, life: 5, age: 0, drag: 0, soft: 1 }); }
    } else { motes += dt * 5; if (motes > 1) { motes = 0; var a1 = rnd(0, 6.28); emit({ p: [Math.cos(a1) * rnd(.3, 1.8), rnd(-.1, 1), Math.sin(a1) * rnd(.3, 1.8)], vel: [rnd(-.05, .05), rnd(.02, .1), 0], s0: rnd(.012, .026), c: [1, .95, .65], a0: .8, k: 0, rot: 0, rv: 0, add: 1, life: 4, age: 0, drag: 0, soft: 1 }); } }
    for (i = A.parts.length - 1; i >= 0; i--) { var q = A.parts[i]; q.age += dt; if (q.age >= q.life) { A.parts.splice(i, 1); continue; } if (q.age < 0) continue; var df = Math.exp(-q.drag * dt); q.vel[0] *= df; q.vel[2] *= df; q.vel[1] = q.vel[1] * df + (q.g || 0) * dt; for (var b = 0; b < 3; b++) q.p[b] += q.vel[b] * dt; q.rot += (q.rv || 0) * dt; }
  }
  function draw() {
    if (!G || G.gl.isContextLost()) return; var w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    S3.parts0 = [];
    if (dirty) { dirty = false; if (!room || A.roomKey !== roomKey()) { A.roomKey = roomKey(); buildRoom(); } capEnv(); }
    var sc = assemble(); sc.parts = S3.parts0; A.parts.forEach(function (q) { if (q.age < 0) return; var k = q.age / q.life, a = q.soft ? Math.sin(k * PI) : Math.min(1, k * 8) * (1 - k * k); sc.parts.push({ p: q.p, s: q.s0 + (q.grow || 0) * q.age, c: q.c, a: q.a0 * a, k: q.k, rot: q.rot, add: q.add }); });
    G.render(sc, visibleCam(), w, h);
  }
  function capEnv() { var v = A.view, g = A.guest, b = A.blob, sh2 = A.show; if (v === 'explore') { S3.parts0 = []; var s = assemble(); s.sky.mode = 0; env = G.capture(s, [0, .5, 0], env); return; } A.guest = A.blob = A.show = null; A.view = 'shop'; var sc = assemble(); env = G.capture(sc, v === 'display' || v === 'shop' ? [0, 1.45, -.3] : [0, 1.35, .5], env); A.view = v; A.guest = g; A.blob = b; A.show = sh2; }
  function roomKey() { var S = ENG.state(); return JSON.stringify([S.decor, S.upgrades, Object.keys(S.recipes).slice(-6).map(function (k) { return [k, S.looks[k]]; })]); }
  function refresh() { mood = moodOf(ENG.state().day); syncStock(); dirty = true; }

  /* ---------------------------------------------------- さわる */
  var drag = null, ptrs = {}, dpr = 1;
  function project(p) { var c = visibleCam(), q = M.pt(c.vp, p); return [(q[0] * .5 + .5) * cv.clientWidth, (.5 - q[1] * .5) * cv.clientHeight]; }
  function ray(x, y, py) { var c = visibleCam(), iv = M.inv(c.vp), n = [x / cv.clientWidth * 2 - 1, 1 - y / cv.clientHeight * 2], a = M.pt(iv, [n[0], n[1], -1]), b = M.pt(iv, [n[0], n[1], 1]), d = V.norm(V.sub(b, a)); if (py !== undefined) { var k = (py - a[1]) / d[1]; return V.add(a, V.mul(d, k)); } return { o: a, d: d }; }
  function stirBy(a) { C.ang += a * .55; C.stir += Math.abs(a); C.mix = 1 - Math.exp(-C.stir / 20); W.on.stir && W.on.stir(C.stir); }
  function rollBy(dx, dy) {
    var b = A.blob, l = Math.sqrt(dx * dx + dy * dy); if (!l) return; var ax = V.norm([dy, 0, -dx]), a = l / .16; b.q = M.mul(axis(ax, a), b.q); C.roll += l; C.twist = clamp(C.twist + dx * .35, 0, 3.2);
    var k = clamp(C.roll / 2.2, 0, 1), k2 = clamp((C.roll - 2.2) / 3.2, 0, 1), wob = (1 - k); b.sc = [1 + .3 * wob, 1 - .38 * wob, 1 + .12 * wob]; b.h = [1 - .75 * k - .2 * k2, 0, wob]; b.p[1] = CT + .024 + .16 * b.sc[1]; b.u.uL[2] = .3 + .3 * k + .4 * k2; b.u.uL[1] = 1 + C.twist; C.stars = k < 1 ? 0 : k2 < .45 ? 1 : k2 < 1 ? 2 : 3; W.on.roll && W.on.roll(k, k2, C.stars);
  }
  function axis(u, a) { var c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = u[0], y = u[1], z = u[2]; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; }
  function down(x, y, id) { ptrs[id] = [x, y]; if (Object.keys(ptrs).length === 2) { var k = Object.keys(ptrs); A.pin = [Math.hypot(ptrs[k[0]][0] - ptrs[k[1]][0], ptrs[k[0]][1] - ptrs[k[1]][1]), zoom]; } drag = { x: x, y: y, x0: x, y0: y, t: A.t, mv: 0 }; SND.wake(); }
  function move(x, y, id) {
    if (ptrs[id]) ptrs[id] = [x, y]; var ks = Object.keys(ptrs); if (ks.length === 2 && A.show) { zoom = clamp(A.pin[1] * Math.hypot(ptrs[ks[0]][0] - ptrs[ks[1]][0], ptrs[ks[0]][1] - ptrs[ks[1]][1]) / A.pin[0], .7, 2.6); return; }
    if (!drag) return; var dx = x - drag.x, dy = y - drag.y; drag.mv += Math.abs(dx) + Math.abs(dy);
    if (A.show) { var c = A.show, k = .009; c.q = M.mul(M.mul(M.rotX(dy * k), M.rotY(dx * k)), c.q); A.vx = clamp(dx * .35, -9, 9); A.vy = clamp(dy * .35, -9, 9); }
    else if (A.view === 'explore' && E) { E.yaw += dx * .008; E.vy = clamp(dx * .25, -4, 4); }
    else if (C && C.stage === 'stir' && A.view === 'craft') { var p = ray(x, y, POT[1] + .315), q = [p[0] - POT[0], p[2] - POT[2]], r = Math.hypot(q[0], q[1]), mx = room.R * .74; if (r > mx) q = [q[0] * mx / r, q[1] * mx / r]; var a0 = Math.atan2(C.spoon[1], C.spoon[0]), a1 = Math.atan2(q[1], q[0]), da = a1 - a0; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; if (r > .035) stirBy(clamp(da, -.7, .7)); C.sp = Math.min(1, C.sp + Math.abs(da) * .5); C.spoon = [q[0], q[1], 0]; SND.stir(Math.abs(da)); }
    else if (C && C.stage === 'roll' && A.blob) { var w0 = ray(drag.x, drag.y, CT + .18), w1 = ray(x, y, CT + .18), mx2 = w1[0] - w0[0], mz = w1[2] - w0[2]; C.off[0] = clamp(C.off[0] + mx2, -.2, .2); C.off[1] = clamp(C.off[1] + mz, -.1, .1); A.blob.p[0] = C.off[0]; A.blob.p[2] = .9 + C.off[1]; rollBy(mx2, mz); SND.roll(Math.hypot(mx2, mz)); }
    else if (A.view === 'shop') A.pan = clamp((A.pan || 0) - dx * .0075, -1.25, 1.25);
    drag.x = x; drag.y = y;
  }
  function up(x, y, id) {
    delete ptrs[id]; if (!drag) return; var tap = drag.mv < 9; drag = null; if (!tap) return;
    if (C && C.stage === 'crack' && A.blob && A.view === 'crack') { var r = ray(x, y), oc = V.sub(r.o, A.blob.p), b = V.dot(oc, r.d), h = b * b - V.dot(oc, oc) + .036; if (h > -.03) hitShell(V.norm(V.add(oc, V.mul(r.d, -b - Math.sqrt(Math.max(h, 0)))))); return; }
    if (A.view === 'explore' && E) { var best = null, bd = 56, bi = 0; E.spots.forEach(function (s, i) { if (s.st) return; var q = project(M.pt(M.rotY(E.yaw), s.p)), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = s; bi = i; } }); if (best) pickSpot(best, bi); return; }
    if (A.view === 'display' || A.view === 'shop') { var n = -1, m = A.view === 'shop' ? 26 : 60; SLOT.forEach(function (s, i) { var q = project([s[0], s[1] + .1, s[2]]), d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; n = i; } }); if (n >= 0) { W.on.slot && W.on.slot(n); return; } }
    W.on.tap && W.on.tap(x, y);
  }
  function snapshot() { draw(); return cv.toDataURL('image/png'); }

  /* ---------------------------------------------------- はじまり */
  function init(canvas) {
    cv = canvas; try { G = G3.create(cv); } catch (e) { console.error(e); G = null; } if (!G) return false; A.dbg = G;
    dpr = Math.min(global.devicePixelRatio || 1, 2);
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) { } down(e.clientX, e.clientY, e.pointerId); });
    cv.addEventListener('pointermove', function (e) { move(e.clientX, e.clientY, e.pointerId); }); cv.addEventListener('pointerup', function (e) { up(e.clientX, e.clientY, e.pointerId); }); cv.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; });
    cv.addEventListener('wheel', function (e) { if (A.show) { e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * .0012), .7, 2.6); } }, { passive: false });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', function () { ENG.save(); location.reload(); });
    A.view = 'shop'; refresh(); insetNow = null; draw(); thEnv = G.capture((function () { S3.parts0 = []; return assemble(); })(), [0, 1.35, .5]);
    var last = 0, slow = 0, cnt = 0; (function loop(ts) { requestAnimationFrame(loop); if (document.hidden || W.pause) { last = 0; return; } var dt = last ? (ts - last) / 1000 : .016; last = ts; if (dt > .034) slow++; if (++cnt >= 60) { if (slow > 40 && dpr > 1) dpr = Math.max(1, dpr - .25); cnt = slow = 0; } step(Math.min(dt, .05)); draw(); })(0);
    return true;
  }
  /* 試し書き・裏での確認用: s秒ぶん進めて描く */
  function advance(s) { for (var i = 0; i < s * 30; i++) step(1 / 30); draw(); }

  global.WORLD = W; var api = {
    on: {}, init: init, setView: setView, refresh: refresh, moodOf: moodOf, inset: function (o) { Object.keys(o).forEach(function (k) { inset[k] = o[k]; }); },
    guest: guest, leave: leave, give: give, clearGuest: function () { A.guest = A.held = null; }, craftReset: craftReset, potAdd: potAdd, potRemove: potRemove, startStir: startStir, stirInfo: function () { return C; }, startRoll: startRoll, startCrack: startCrack,
    craftEnd: function () { C = null; A.blob = null; A.drops = []; A.shards.forEach(function (s) { G.freeMesh(s.mesh); }); A.shards = []; }, show: showCandy, hold: setHold, night: setNight, hideShow: function () { A.show = null; if (A.night) { A.night = false; dirty = true; } A.lightMul = 1; },
    explore: explore, pickAll: pickAll, matURL: matURL, candyURL: candyURL, objURL: objURL, isleURL: isleURL, snapshot: snapshot, advance: advance, project: project, slots: SLOT, hitShell: hitShell, sparkle: function (p) { burst(p, 16, { k: 1, c: [1, .92, .65], s: .08, v: .5 }); }, dbg: A
  }; Object.keys(api).forEach(function (k) { W[k] = api[k]; });
})(window);
