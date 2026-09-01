/* ============================================================
   art.js — 絵本風ドット絵
   ============================================================ */
(function (global) {
  'use strict';
  var Pix = PX.Pix, shade = PX.shade, mix = PX.mix;

  function stamp(p, src, x, y, s) {
    p.ctx.imageSmoothingEnabled = false;
    p.ctx.drawImage(src.cv, Math.round(x), Math.round(y), src.w * s, src.h * s);
  }

  /* ==========================================================
     素材スプライト（24x24）
     ========================================================== */
  var SHAPES = {
    berry: function (p, c) {
      [[8, 14, 5], [16, 12, 5], [12, 18, 4.5]].forEach(function (b) {
        p.disc(b[0], b[1], b[2], c.dark);
        p.disc(b[0], b[1] - .5, b[2] - .7, c.main);
        p.disc(b[0] - 1.4, b[1] - 1.6, 1.2, c.light);
      });
      p.line(12, 8, 12, 4, '#6b4a2c'); p.line(12, 4, 15, 3, '#6b4a2c');
      p.poly([[12, 5], [17, 2], [19, 6], [14, 7]], c.accent || '#6fa25c');
    },
    flower: function (p, c) {
      p.line(12, 22, 12, 13, shade(c.accent || '#7aa05e', -.15));
      p.poly([[12, 21], [7, 18], [9, 22]], c.accent || '#7aa05e');
      var pet = [[12, 6], [17, 9], [16, 15], [8, 15], [7, 9]];
      pet.forEach(function (q) { p.disc(q[0], q[1], 3.6, c.dark); });
      pet.forEach(function (q) { p.disc(q[0], q[1] - .4, 3, c.main); });
      pet.forEach(function (q) { p.px(q[0] - 1, q[1] - 2, c.light); });
      p.disc(12, 11, 2.4, shade(c.accent || '#e6b93c', -.1));
      p.disc(12, 10.6, 1.6, c.accent || '#e6b93c');
    },
    leaf: function (p, c) {
      p.line(12, 22, 12, 4, c.dark);
      p.poly([[12, 8], [4, 8], [3, 12], [12, 14]], c.dark);
      p.poly([[12, 8], [5, 8.6], [4.5, 11.4], [12, 13]], c.main);
      p.poly([[12, 13], [20, 12], [21, 16], [12, 18]], c.dark);
      p.poly([[12, 13], [19, 12.6], [19.6, 15.4], [12, 17]], c.main);
      p.poly([[12, 4], [7, 3], [6, 6], [12, 7]], c.main);
      p.px(7, 10, c.light); p.px(8, 10, c.light); p.px(17, 15, c.light);
    },
    crystal: function (p, c) {
      p.poly([[12, 1], [19, 9], [16, 22], [8, 22], [5, 9]], c.dark);
      p.poly([[12, 2], [18, 9.5], [15, 21], [9.5, 21], [6, 9.5]], c.main);
      p.poly([[12, 2], [12, 21], [9.5, 21], [6, 9.5]], c.light);
      p.line(12, 2, 12, 21, shade(c.main, -.2));
      p.sparkle(19, 4, 2, c.light); p.px(4, 17, c.light);
      if (c.accent) p.sparkle(6, 19, 1, c.accent);
    },
    drop: function (p, c) {
      p.poly([[12, 2], [6, 14], [18, 14]], c.dark);
      p.disc(12, 16, 6, c.dark);
      p.poly([[12, 4], [7.5, 14], [16.5, 14]], c.main);
      p.disc(12, 16, 5.2, c.main);
      p.disc(9.5, 14.5, 1.6, c.light); p.px(8, 12, c.light);
      if (c.accent) p.px(15, 19, c.accent);
    },
    jar: function (p, c) {
      p.rect(6, 8, 12, 14, shade(c.accent || '#7a5630', .1));
      p.rect(7, 9, 10, 12, c.dark);
      p.rect(7, 12, 10, 9, c.main);
      p.rect(8, 13, 2, 7, c.light);
      p.rect(5, 4, 14, 4, c.accent || '#7a5630');
      p.rect(5, 4, 14, 1, shade(c.accent || '#7a5630', .25));
      p.rect(7, 21, 10, 1, shade(c.dark, -.2));
    },
    root: function (p, c) {
      p.oval(12, 14, 4.5, 7.5, c.dark);
      p.oval(12, 13.6, 3.8, 6.8, c.main);
      p.oval(7, 11, 2.6, 2.2, c.dark); p.oval(7, 10.7, 2, 1.7, c.main);
      p.oval(17, 17, 2.6, 2.2, c.dark); p.oval(17, 16.7, 2, 1.7, c.main);
      p.line(11, 9, 11, 18, shade(c.main, -.18));
      p.px(10, 10, c.light); p.px(10, 11, c.light);
      if (c.accent) { p.px(13, 12, c.accent); p.px(14, 15, c.accent); }
    },
    powder: function (p, c) {
      var edge = PX.shade(c.dark, -.25);
      /* 紙の包み */
      p.poly([[2, 22], [5, 14], [19, 14], [22, 22]], PX.shade('#e0d2ae', -.12));
      p.poly([[3, 21], [6, 15], [18, 15], [21, 21]], '#f0e6cd');
      p.rect(2, 21, 21, 2, PX.shade('#e0d2ae', -.25));
      /* 粉の山 */
      p.poly([[5, 16], [12, 6], [19, 16]], edge);
      p.poly([[6, 16], [12, 7.5], [18, 16]], c.dark);
      p.poly([[7, 16], [12, 9], [16.5, 16]], c.main);
      p.poly([[10, 16], [12, 11], [13, 16]], c.light);
      p.rect(5, 15, 14, 1, edge);
      p.sparkle(18, 6, 1, c.light);
      if (c.accent) p.sparkle(6, 8, 1, c.accent);
    },
    mushroom: function (p, c) {
      p.rect(10, 13, 5, 9, shade(c.light, -.15));
      p.rect(10, 13, 2, 9, c.light);
      p.oval(12, 11, 8.5, 6, c.dark);
      p.oval(12, 10.4, 7.6, 5.2, c.main);
      p.oval(9, 8.5, 2, 1.4, c.light);
      p.disc(15, 10, 1.4, c.accent); p.disc(9.5, 12, 1.1, c.accent);
      p.rect(6, 13, 12, 1, shade(c.dark, -.15));
    },
    acorn: function (p, c) {
      p.oval(12, 16, 5.2, 6, c.dark);
      p.oval(12, 15.6, 4.5, 5.4, c.main);
      p.oval(10, 14, 1.4, 2, c.light);
      p.poly([[5, 11], [19, 11], [17, 6], [7, 6]], shade(c.dark, -.1));
      p.rect(5, 10, 14, 2, c.accent || shade(c.dark, -.2));
      p.rect(11, 2, 2, 4, c.accent || shade(c.dark, -.2));
      for (var i = 0; i < 5; i++) p.px(7 + i * 2, 8, shade(c.dark, -.25));
    },
    fluff: function (p, c) {
      p.line(12, 23, 12, 13, '#a8b878');
      for (var a = 0; a < 16; a++) {
        var r = a * Math.PI * 2 / 16;
        var x = 12 + Math.cos(r) * 7, y = 11 + Math.sin(r) * 7;
        p.line(12, 11, 12 + Math.cos(r) * 5, 11 + Math.sin(r) * 5, c.dark);
        p.disc(x, y, 1.2, c.main);
        p.px(x, y - 1, c.light);
      }
      p.disc(12, 11, 2, c.dark);
    },
    shell: function (p, c) {
      p.poly([[12, 21], [3, 9], [7, 5], [17, 5], [21, 9]], c.dark);
      p.poly([[12, 20], [4.5, 9.5], [8, 6], [16, 6], [19.5, 9.5]], c.main);
      [[7, 7], [10, 6], [14, 6], [17, 7]].forEach(function (q) { p.line(12, 19, q[0], q[1], shade(c.main, -.16)); });
      p.px(9, 10, c.light); p.px(10, 9, c.light);
      p.rect(10, 20, 4, 2, c.accent);
    },
    citrus: function (p, c) {
      p.disc(12, 14, 8.5, c.dark);
      p.disc(12, 13.6, 7.6, c.main);
      p.disc(9, 10.6, 2, c.light);
      for (var i = 0; i < 6; i++) {
        var r = i * Math.PI / 3 + .3;
        p.line(12, 13.6, 12 + Math.cos(r) * 6.4, 13.6 + Math.sin(r) * 6.4, shade(c.main, -.22));
      }
      p.line(12, 5, 12, 3, '#7d5a2c');
      p.poly([[12, 4], [18, 1], [19, 5], [13, 6]], c.accent || '#a8c04a');
    },
    bottle: function (p, c) {
      p.rect(9, 2, 6, 5, shade(c.dark, -.1));
      p.rect(9, 1, 6, 2, c.accent || '#e8d9b4');
      p.poly([[7, 22], [7, 10], [9, 7], [15, 7], [17, 10], [17, 22]], shade(c.dark, -.05));
      p.poly([[8, 21], [8, 10.5], [10, 8], [14, 8], [16, 10.5], [16, 21]], c.main);
      p.rect(9, 12, 2, 8, c.light);
      p.rect(8, 21, 8, 1, shade(c.dark, -.2));
    }
  };

  function matURL(id) {
    var m = DATA.MAT[id]; if (!m) return '';
    return PX.cached('mat_' + id, 24, 24, function (p) {
      (SHAPES[m.shape] || SHAPES.berry)(p, m.c);
    });
  }

  /* ==========================================================
     飴スプライト（28x28）
     ========================================================== */
  function candyPix(cd) {
    var p = new Pix(28, 28);
    drawCandyInto(p, cd, 14, 14, 1);
    return p;
  }
  function drawCandyInto(p, cd, cx, cy, k) {
    var c1 = cd.color1, c2 = cd.color2, form = cd.form, pat = cd.pattern;
    var R = 9 * k;
    var dark = shade(c1, -.3), light = shade(c1, .35);

    function body(col, r) {
      if (form === 'star') {
        var pts = [];
        for (var i = 0; i < 10; i++) {
          var a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? r * .45 : r);
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
        }
        p.poly(pts, col);
      } else if (form === 'drop') {
        p.poly([[cx, cy - r - 1], [cx - r * .8, cy + r * .3], [cx + r * .8, cy + r * .3]], col);
        p.disc(cx, cy + r * .25, r * .82, col);
      } else if (form === 'cube') {
        p.rect(cx - r * .8, cy - r * .8, r * 1.6, r * 1.6, col);
      } else if (form === 'flower') {
        for (var j = 0; j < 5; j++) {
          var b = -Math.PI / 2 + j * Math.PI * 2 / 5;
          p.disc(cx + Math.cos(b) * r * .5, cy + Math.sin(b) * r * .5, r * .55, col);
        }
        p.disc(cx, cy, r * .55, col);
      } else {
        p.disc(cx, cy, r, col);
      }
    }
    body(dark, R);
    body(c1, R - .9);

    /* 模様 */
    if (pat === 'swirl') {
      for (var t = 0; t < 42; t++) {
        var a2 = t * .32, rr2 = t * .19 * k;
        if (rr2 > R - 2.2) break;
        p.disc(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2, 1.1 * k, c2);
      }
    } else if (pat === 'stripe') {
      for (var s = -R; s < R; s += 3.2 * k) {
        for (var y = -R; y <= R; y++) {
          for (var x = -R; x <= R; x++) {
            if (x * x + y * y <= (R - 1.6) * (R - 1.6) && Math.abs(((x + y) - s) % (6.4 * k)) < 1.4 * k)
              p.px(cx + x, cy + y, c2);
          }
        }
      }
    } else if (pat === 'dots') {
      var rr = PX.rng(cd.key || 'x');
      for (var d = 0; d < 9; d++) {
        var ang = rr() * 6.28, dist = Math.sqrt(rr()) * (R - 2.6);
        p.disc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 1.2 * k, c2);
      }
    } else if (pat === 'half') {
      for (var y2 = -R; y2 <= R; y2++)for (var x2 = -R; x2 <= R; x2++) {
        if (x2 * x2 + y2 * y2 <= (R - 1.4) * (R - 1.4) && y2 > 0) p.px(cx + x2, cy + y2, c2);
      }
    } else if (pat === 'ring') {
      p.ring(cx, cy, R - 2.4, R - 2.4, c2);
    }

    /* 光沢 */
    p.disc(cx - R * .36, cy - R * .38, R * .24, shade(light, .3));
    p.px(cx - R * .55, cy - R * .2, light);

    if (cd.glow) { p.sparkle(cx + R + 1, cy - R + 1, 2 * k, '#fff3b8'); p.sparkle(cx - R - 1, cy + R - 2, 1, '#fff3b8'); }
    if (cd.sparkleLook) { p.sparkle(cx + R - 1, cy - R, 2, '#ffffff'); p.px(cx - R + 2, cy + R - 3, '#ffffff'); }
  }
  function candyURL(cd) {
    return PX.cached('cd_' + cd.key + '_' + cd.form + cd.pattern + cd.color1 + cd.color2, 28, 28, function (p) {
      drawCandyInto(p, cd, 14, 14, 1);
    });
  }

  /* ==========================================================
     お客さん（26x34の小人）
     ========================================================== */
  function charPix(look) {
    var p = new Pix(26, 34);
    var skin = look.skin, cloth = look.cloth, hair = look.hair;
    var clothD = shade(cloth, -.25), skinD = shade(skin, -.15);
    /* 足 */
    p.rect(9, 30, 3, 4, '#5d4630'); p.rect(14, 30, 3, 4, '#5d4630');
    /* 体（ゆったりした服） */
    p.poly([[9, 17], [17, 17], [20, 31], [6, 31]], clothD);
    p.poly([[9, 17], [17, 17], [19, 30], [7, 30]], cloth);
    p.rect(12, 20, 2, 10, shade(cloth, .12));
    /* 腕 */
    p.rect(5, 19, 3, 7, clothD); p.rect(18, 19, 3, 7, clothD);
    p.rect(5, 25, 3, 3, skin); p.rect(18, 25, 3, 3, skin);
    /* 首 */
    p.rect(11, 15, 4, 3, skinD);
    /* 頭 */
    p.oval(13, 10, 7, 7.5, skinD);
    p.oval(13, 9.6, 6.4, 7, skin);
    /* 髪 */
    var hd = shade(hair, -.28);
    if (look.style === 'bald') {
      p.oval(13, 4.6, 6.6, 2.6, hd);
      p.oval(13, 4.2, 6, 2, hair);
      p.rect(6, 7, 2, 6, hair); p.rect(18, 7, 2, 6, hair);
    } else if (look.style === 'long') {
      p.oval(13, 5.6, 7.4, 4.6, hd);
      p.rect(5, 6, 3, 17, hd); p.rect(18, 6, 3, 17, hd);
      p.oval(13, 5, 6.8, 3.8, hair);
      p.rect(5, 6, 2, 16, hair); p.rect(19, 6, 2, 16, hair);
    } else if (look.style === 'twin') {
      p.oval(13, 5.4, 7.4, 4.4, hd);
      p.oval(13, 4.9, 6.8, 3.6, hair);
      p.disc(4, 14, 3.4, hd); p.disc(4, 13.6, 2.8, hair);
      p.disc(22, 14, 3.4, hd); p.disc(22, 13.6, 2.8, hair);
      p.rect(5, 6, 2, 7, hair); p.rect(19, 6, 2, 7, hair);
    } else if (look.style === 'bun') {
      p.disc(13, 1.6, 3.4, hd); p.disc(13, 1.3, 2.8, hair);
      p.oval(13, 5.4, 7.4, 4.4, hd);
      p.oval(13, 4.9, 6.8, 3.6, hair);
      p.rect(5, 5, 2, 5, hair); p.rect(19, 5, 2, 5, hair);
    } else { /* short */
      p.oval(13, 5.4, 7.4, 4.6, hd);
      p.oval(13, 4.9, 6.8, 3.8, hair);
      p.rect(6, 6, 2, 5, hd); p.rect(18, 6, 2, 5, hd);
    }
    /* 目・口・ほお（髪のあとに描く） */
    p.rect(10, 10, 2, 2, '#4a3524'); p.rect(15, 10, 2, 2, '#4a3524');
    p.px(10, 10, '#ffffff'); p.px(15, 10, '#ffffff');
    p.rect(12, 13, 2, 1, shade(skin, -.35));
    p.px(9, 12, look.cheek || '#e2919a'); p.px(17, 12, look.cheek || '#e2919a');
    p.px(8, 12, look.cheek || '#e2919a'); p.px(18, 12, look.cheek || '#e2919a');
    /* 帽子 */
    if (look.hat === 'point') {
      p.poly([[13, -4], [4, 7], [22, 7]], shade(cloth, -.4));
      p.poly([[13, -2], [6, 7], [20, 7]], shade(cloth, -.15));
      p.rect(2, 6, 22, 2, shade(cloth, -.45));
      p.disc(13, -3, 1.6, '#f6e9a8');
    } else if (look.hat === 'cap') {
      p.oval(13, 4, 7.4, 3.6, shade(cloth, -.35));
      p.rect(12, 1, 4, 2, shade(cloth, -.45));
      p.rect(4, 6, 18, 2, shade(cloth, -.45));
    } else if (look.hat === 'wide') {
      p.rect(1, 6, 24, 2, shade(cloth, -.45));
      p.oval(13, 3.6, 6.4, 3.8, shade(cloth, -.3));
      p.rect(6, 5, 14, 1, '#d8b471');
    } else if (look.hat === 'chef') {
      p.rect(7, 0, 12, 6, '#f6f2e6');
      p.disc(9, 0, 3, '#f6f2e6'); p.disc(13, -1, 3.4, '#f6f2e6'); p.disc(17, 0, 3, '#f6f2e6');
      p.rect(7, 5, 12, 2, '#e2dcc9');
    } else if (look.hat === 'crown') {
      for (var f = 0; f < 5; f++) p.disc(6 + f * 3.4, 2.4, 1.9, ['#e8909f', '#f0c86a', '#a8cf88', '#e8909f', '#c0a8dd'][f]);
    }
    /* 小物 */
    if (look.acc === 'glasses') {
      p.ring(10.8, 10.8, 2.4, 2.2, '#5c4a34'); p.ring(15.2, 10.8, 2.4, 2.2, '#5c4a34');
      p.rect(13, 10, 1, 1, '#5c4a34');
    } else if (look.acc === 'flower') {
      p.disc(19.5, 4.5, 2, '#e2919a'); p.px(19, 4, '#f6e9a8'); p.px(20, 5, '#f6e9a8');
    } else if (look.acc === 'apron') {
      p.poly([[10, 20], [16, 20], [17, 30], [9, 30]], '#f6f0e0');
      p.rect(9, 23, 8, 1, '#ddd3bd');
    } else if (look.acc === 'scarf') {
      p.rect(8, 17, 10, 3, '#cfc0eb'); p.rect(15, 19, 3, 7, '#cfc0eb');
    } else if (look.acc === 'bag') {
      p.rect(19, 21, 6, 6, '#8a6a44'); p.rect(19, 21, 6, 2, '#6b5030');
      p.line(18, 18, 20, 21, '#6b5030');
    } else if (look.acc === 'book') {
      p.rect(3, 22, 7, 6, '#8a5a3c'); p.rect(4, 23, 5, 4, '#efe4c9');
    } else if (look.acc === 'umbrella') {
      /* たたんだ傘を持っている */
      p.line(23, 13, 23, 31, '#8a7a6a');
      p.poly([[23, 8], [21, 14], [25, 14]], '#7f9fb2');
      p.poly([[23, 9], [22, 14], [24, 14]], '#c6dcea');
      p.rect(21, 14, 5, 4, '#a8c6d8');
      p.rect(21, 17, 5, 1, '#7f9fb2');
      p.px(23, 7, '#8a7a6a');
      p.rect(21, 24, 3, 1, '#8a7a6a');
    }
    return p;
  }
  function custURL(id) {
    var c = DATA.CUST[id]; if (!c) return '';
    return PX.cached('cust_' + id, 26, 34, function (p) {
      var cp = charPix(c.look); p.ctx.drawImage(cp.cv, 0, 0);
    });
  }

  /* ==========================================================
     背景・場面
     ========================================================== */
  function skyGrad(p, top, bot, h) {
    for (var y = 0; y < h; y++) p.rect(0, y, p.w, 1, mix(top, bot, y / h));
  }
  function tree(p, x, y, h, col, col2) {
    p.rect(x - 1, y - h * .35, 3, h * .35, '#7a5a3a');
    p.disc(x, y - h * .55, h * .28, shade(col, -.2));
    p.disc(x - h * .16, y - h * .45, h * .22, col);
    p.disc(x + h * .18, y - h * .48, h * .2, col2 || col);
    p.disc(x, y - h * .72, h * .2, col2 || col);
  }
  function bushDots(p, x, y, w, col) {
    for (var i = 0; i < w; i += 2) p.px(x + i, y - (i % 4 === 0 ? 1 : 0), col);
  }

  function drawPlace(canvas, id, day) {
    var p = new Pix(240, 96);
    var mood = moodOf(day);
    if (id === 'forest') {
      skyGrad(p, '#cfe6d8', '#e6efd2', 96);
      p.rect(0, 62, 240, 34, '#7f9b5c');
      p.rect(0, 62, 240, 2, '#9bb673');
      for (var i = 0; i < 7; i++) tree(p, 18 + i * 36, 68, 44 + (i % 3) * 10, '#4f7d45', '#6b9a55');
      for (var j = 0; j < 40; j++) { var x = (j * 37) % 236, y = 70 + (j * 13) % 24; p.px(x, y, '#a8c47f'); }
      p.disc(60, 82, 3, '#c98a3c'); p.disc(160, 88, 3, '#b9713c');
      for (var k = 0; k < 12; k++) p.px(20 + k * 19, 10 + (k * 7) % 30, '#fff6d8');
    } else if (id === 'meadow') {
      skyGrad(p, '#bfe0ee', '#eaf3d8', 96);
      p.disc(200, 18, 11, '#fdf3c8');
      p.rect(0, 58, 240, 38, '#a3c46a');
      p.rect(0, 58, 240, 2, '#bcd684');
      for (var m = 0; m < 60; m++) {
        var mx = (m * 29) % 238, my = 62 + (m * 17) % 32;
        p.line(mx, my, mx, my - 3, '#87ab52');
      }
      var fc = ['#f0d15c', '#e8909f', '#c0a8dd', '#f6f2e6'];
      for (var f2 = 0; f2 < 16; f2++) {
        var fx = 8 + (f2 * 31) % 228, fy = 64 + (f2 * 23) % 28;
        p.disc(fx, fy, 1.8, fc[f2 % 4]); p.px(fx, fy, '#fff6d8');
      }
      for (var c2 = 0; c2 < 3; c2++) { p.oval(40 + c2 * 70, 20 + c2 * 5, 14, 6, '#ffffff'); p.oval(48 + c2 * 70, 17 + c2 * 5, 10, 6, '#ffffff'); }
    } else if (id === 'water') {
      skyGrad(p, '#bfe2ee', '#dff0e8', 96);
      p.rect(0, 40, 240, 56, '#7fb6c9');
      for (var w = 0; w < 30; w++) p.rect((w * 41) % 232, 46 + (w * 13) % 44, 8, 1, '#a9d6e2');
      p.rect(0, 36, 240, 6, '#8aa864');
      p.rect(0, 34, 240, 3, '#a0bd78');
      for (var s2 = 0; s2 < 14; s2++) p.line(10 + s2 * 17, 36, 10 + s2 * 17, 30, '#6f9152');
      p.disc(70, 62, 5, '#5f8f7a'); p.disc(150, 78, 6, '#5f8f7a');
      p.disc(70, 61, 3.2, '#f3c3d2'); p.disc(150, 77, 3.4, '#fde6ee');
      for (var g = 0; g < 10; g++) p.sparkle(16 + g * 23, 50 + (g * 11) % 36, 1, '#f2fbff');
    } else { /* town */
      skyGrad(p, '#dcd0e6', '#f2e3ce', 96);
      p.rect(0, 70, 240, 26, '#b2a189');
      for (var b = 0; b < 5; b++) {
        var bx = 6 + b * 47, bh = 34 + (b % 3) * 10;
        p.rect(bx, 70 - bh, 40, bh, ['#c9a78a', '#b58f78', '#d1b58f', '#a98d76', '#c2a17f'][b]);
        p.poly([[bx - 3, 70 - bh], [bx + 43, 70 - bh], [bx + 20, 70 - bh - 12]], '#8a6a55');
        p.rect(bx + 6, 70 - bh + 10, 8, 8, '#f6e6bd'); p.rect(bx + 24, 70 - bh + 10, 8, 8, '#f6e6bd');
        p.rect(bx + 14, 56, 10, 14, '#7a5a3c');
      }
      p.rect(0, 70, 240, 2, '#c9b89c');
      for (var l = 0; l < 8; l++) p.px(14 + l * 29, 76, '#8d8272');
      for (var st = 0; st < 10; st++) p.px((st * 53) % 238, 4 + (st * 7) % 14, '#fff6d8');
    }

    /* その日の光 */
    applyLight(p, mood);

    /* 場所ごとの、ちいさな灯り */
    if (id === 'forest') {
      [[54, 46], [138, 38], [196, 54]].forEach(function (q) {
        p.disc(q[0], q[1], 1.4, '#fff6c8');
        glow(p, q[0], q[1], 9, mood.night ? 'rgba(170,150,70,.85)' : 'rgba(110,98,44,.45)');
      });
    } else if (id === 'meadow') {
      [[36, 60], [122, 54], [206, 62]].forEach(function (q) {
        p.disc(q[0], q[1], 1.2, '#fff8dc');
        glow(p, q[0], q[1], 7, mood.night ? 'rgba(160,142,66,.8)' : 'rgba(104,92,40,.4)');
      });
    } else if (id === 'water') {
      p.disc(70, 60, 2, '#fff8dc'); glow(p, 70, 61, 12, mood.night ? 'rgba(120,140,180,.85)' : 'rgba(86,102,132,.42)');
      p.disc(150, 76, 1.6, '#fff8dc'); glow(p, 150, 77, 9, mood.night ? 'rgba(150,132,70,.8)' : 'rgba(96,86,44,.38)');
    } else {
      var lit = mood.night ? 'rgba(170,140,62,.8)' : 'rgba(96,82,36,.34)';
      for (var bw = 0; bw < 5; bw++) {
        var bx2 = 6 + bw * 47, wy2 = 70 - (34 + (bw % 3) * 10) + 14;
        glow(p, bx2 + 10, wy2, 6.5, lit);
        glow(p, bx2 + 28, wy2, 6.5, lit);
      }
      /* 通りの街灯 */
      for (var lp = 0; lp < 3; lp++) {
        var lx = 34 + lp * 78;
        p.rect(lx, 56, 2, 14, '#7a6a58');
        p.disc(lx + 1, 54, 2.4, '#fdf3c4');
        glow(p, lx + 1, 54, 9, mood.night ? 'rgba(180,152,66,.9)' : 'rgba(104,90,40,.4)');
      }
    }

    for (var vp = 0; vp < 10; vp++)
      p.frame(vp, vp, 240 - vp * 2, 96 - vp * 2, 'rgba(72,56,88,' + (0.02 * (1 - vp / 10)).toFixed(3) + ')');
    PX.blit(p, canvas);
    return p;
  }

  function placeThumb(id, day) {
    return PX.cached('place_' + id + '_' + (moodOf(day).id), 120, 48, function (p) {
      var tmp = document.createElement('canvas'); tmp.width = 240; tmp.height = 96;
      drawPlace(tmp, id, day);
      p.ctx.imageSmoothingEnabled = false;
      p.ctx.drawImage(tmp, 0, 0, 120, 48);
    });
  }


  /* ==========================================================
     その日の光のぐあい
     ========================================================== */
  var MOODS = [
    { id:'asa',      name:'朝もや',   mul:'#e4edf6', sky:['#d4e6f2','#eef4e2'], night:false,
      lines:['朝もやが、まだ窓の外に残っています。','しめった空気に、薬草の匂いがまじります。','窓ガラスがうっすら曇っています。'] },
    { id:'komorebi', name:'木もれ日', mul:'#fff6da', sky:['#bfe0ee','#e8f4d8'], night:false,
      lines:['木もれ日が、床の上でゆれています。','棚のガラス瓶が、ちいさく光っています。','外で小鳥が鳴いています。'] },
    { id:'hiru',     name:'昼さがり', mul:'#fffaec', sky:['#c9e6f2','#eef6e0'], night:false,
      lines:['しずかな昼さがり。','かまどの火が、ぱちりと鳴りました。','遠くで、だれかの鼻歌が聞こえます。'] },
    { id:'yuu',      name:'夕あかり', mul:'#ffc98e', sky:['#f6cf9e','#e6a9b8'], night:false,
      lines:['夕あかりが、壁をあたたかく染めています。','影がながく伸びています。','鐘の音が、遠くで鳴りました。'] },
    { id:'hoshi',    name:'星あかり', mul:'#5e6ec0', sky:['#1c2448','#374472'], night:true,
      lines:['星あかりが、床に落ちています。','夜の空気に、魔法がすこし溶けています。','瓶の中の飴が、ひとりでに光っています。'] }
  ];
  function moodOf(day) { return MOODS[((day || 1) - 1) % MOODS.length]; }
  /* かけ算で「その日の光」をかける */
  function applyLight(p, mood) {
    p.ctx.save();
    p.ctx.globalCompositeOperation = 'multiply';
    p.ctx.fillStyle = mood.mul;
    p.ctx.fillRect(0, 0, p.w, p.h);
    p.ctx.restore();
  }
  /* 足し算で灯りをともす */
  function glow(p, x, y, r, col) {
    var g = p.ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(.55, col.replace(/[\d.]+\)$/, '0.35)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    p.ctx.save();
    p.ctx.globalCompositeOperation = 'lighter';
    p.ctx.fillStyle = g;
    p.ctx.fillRect(x - r, y - r, r * 2, r * 2);
    p.ctx.restore();
  }
  function hexA(hex, a) {
    var c = PX.hex2rgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  /* ==========================================================
     お店の部屋（240x150）
     ========================================================== */
  var WALLS = {
    w_plain: { base: '#eadfc4', line: '#dccfae' },
    w_wood: { base: '#cfa878', line: '#b98f60' },
    w_mint: { base: '#cfe0cd', line: '#b7cdb4' },
    w_rose: { base: '#eecfcd', line: '#dcb4b2' },
    w_night: { base: '#4e5478', line: '#3f4463' }
  };
  var FLOORS = {
    f_plank: { a: '#b98a5c', b: '#a97b4e' },
    f_tile: { a: '#f0e6cd', b: '#d9b984' },
    f_rug: { a: '#8fae70', b: '#7d9c61' },
    f_stone: { a: '#c0b8a8', b: '#a89f8f' }
  };

  function drawRoom(canvas, st) {
    var p = new Pix(240, 150);
    var d = st.decor || {};
    var mood = moodOf(st.day);
    var wall = WALLS[d.wall] || WALLS.w_plain;
    var floor = FLOORS[d.floor] || FLOORS.f_plank;
    var FY = 104;

    /* 壁 */
    p.rect(0, 0, 240, FY, wall.base);
    if (d.wall === 'w_wood') { for (var y = 0; y < FY; y += 8) p.rect(0, y, 240, 1, wall.line); }
    else if (d.wall === 'w_night') {
      for (var s = 0; s < 26; s++) { var sx = (s * 47) % 238, sy = (s * 29) % (FY - 6); p.px(sx, sy, '#f6efc0'); if (s % 4 === 0) p.sparkle(sx, sy, 1, '#fff8d8'); }
    } else { for (var y2 = 0; y2 < FY; y2 += 12) p.rect(0, y2, 240, 1, wall.line); }
    p.rect(0, FY - 4, 240, 4, PX.shade(wall.base, -.18));

    /* 床 */
    for (var fy = FY; fy < 150; fy++) p.rect(0, fy, 240, 1, ((fy - FY) % 8 < 4) ? floor.a : floor.b);
    if (d.floor === 'f_tile') for (var tx = 0; tx < 240; tx += 16)for (var ty = FY; ty < 150; ty += 8) p.rect(tx + ((ty - FY) % 16 ? 8 : 0), ty, 8, 8, '#f6efd8');
    if (d.floor === 'f_stone') for (var sx2 = 0; sx2 < 240; sx2 += 12) for (var sy2 = FY + 2; sy2 < 150; sy2 += 10) p.oval(sx2 + ((sy2 % 20) ? 6 : 0), sy2, 5, 3.4, '#cdc5b6');
    if (d.floor === 'f_rug') { p.rect(20, FY + 8, 200, 34, '#7d9c61'); p.frame(20, FY + 8, 200, 34, '#5f7c46'); for (var r2 = 0; r2 < 20; r2++) p.px(28 + r2 * 10, FY + 14 + (r2 % 3) * 8, '#bcd694'); }

    /* 窓 */
    var wx = 20, wy = 18, ww = 62, wh = 52;
    p.rect(wx - 3, wy - 3, ww + 6, wh + 6, '#8a6a44');
    if (d.window === 'v_stained') {
      var cols = ['#e8909f', '#f0d15c', '#8fc0e0', '#a8cf88', '#c0a8dd', '#f6b98a'];
      for (var gy = 0; gy < wh; gy += 13) for (var gx = 0; gx < ww; gx += 15)
        p.rect(wx + gx, wy + gy, Math.min(15, ww - gx), Math.min(13, wh - gy), cols[((gx / 15) + (gy / 13)) % 6 | 0]);
      /* 床に落ちる色の光 */
      for (var li = 0; li < 4; li++)
        p.rect(wx + 6 + li * 14, FY + 4 + li, 12, 3, 'rgba(' + [232, 209, 168, 200][li] + ',' + [144, 200, 207, 168] [li] + ',' + [159, 92, 136, 221][li] + ',.35)');
    } else {
      skyGradRect(p, wx, wy, ww, wh, mood.sky[0], mood.sky[1]);
      if (mood.night) {
        p.disc(wx + 46, wy + 11, 7, '#3d4a78');
        p.disc(wx + 43, wy + 10, 6, '#f4ecc4');   /* 三日月 */
        p.disc(wx + 40, wy + 9, 4.6, '#2a3358');
        for (var stx = 0; stx < 9; stx++) p.px(wx + 4 + (stx * 17) % (ww - 6), wy + 3 + (stx * 11) % 24, '#f6efc0');
        p.sparkle(wx + 12, wy + 8, 1, '#fff8dc');
        tree(p, wx + 18, wy + wh, 34, '#2f4a35', '#3d5c42');
        tree(p, wx + 46, wy + wh, 26, '#2a4230', '#375440');
      } else {
        p.disc(wx + 46, wy + 12, 7, mood.id === 'yuu' ? '#f6c26a' : '#f6efc0');
        tree(p, wx + 18, wy + wh, 34, mood.id === 'yuu' ? '#5a7c46' : '#6b9a55', mood.id === 'yuu' ? '#7d9a52' : '#8ab86c');
        tree(p, wx + 46, wy + wh, 26, mood.id === 'yuu' ? '#4e6b3d' : '#5f8f4d', mood.id === 'yuu' ? '#6f8a4a' : '#7fae62');
      }
    }
    p.rect(wx + ww / 2 - 1, wy, 2, wh, '#8a6a44');
    p.rect(wx, wy + wh / 2 - 1, ww, 2, '#8a6a44');
    if (d.window === 'v_curtain') {
      p.rect(wx - 4, wy - 6, 12, wh + 10, 'rgba(255,255,255,.86)');
      p.rect(wx + ww - 8, wy - 6, 12, wh + 10, 'rgba(255,255,255,.86)');
      p.rect(wx - 6, wy - 7, ww + 12, 3, '#f6f2e6');
    }

    /* 棚（ガラス瓶） */
    var sx3 = 128, sy3 = 16;
    p.rect(sx3, sy3, 92, 4, '#a97b4e'); p.rect(sx3, sy3 + 30, 92, 4, '#a97b4e');
    p.rect(sx3, sy3, 3, 34, '#8a6a44'); p.rect(sx3 + 89, sy3, 3, 34, '#8a6a44');
    var jarCols = (st.jarColors && st.jarColors.length) ? st.jarColors : ['#e2919a', '#f0d15c', '#8fc0e0'];
    for (var jj = 0; jj < 5; jj++) {
      var jx = sx3 + 7 + jj * 17, col = jarCols[jj % jarCols.length];
      p.rect(jx, sy3 + 8, 12, 22, 'rgba(230,240,240,.55)');
      p.rect(jx + 1, sy3 + 16, 10, 13, col);
      p.rect(jx + 1, sy3 + 16, 3, 13, PX.shade(col, .3));
      p.rect(jx - 1, sy3 + 6, 14, 3, '#a97b4e');
      p.frame(jx, sy3 + 8, 12, 22, 'rgba(160,180,180,.5)');
    }
    if (d.shelf === 's_herb') {
      for (var hb = 0; hb < 6; hb++) {
        var hx = sx3 + 4 + hb * 15;
        p.line(hx, 0, hx, 12, '#9c8a5c');
        p.poly([[hx, 12], [hx - 4, 22], [hx + 4, 22]], ['#7d9c61', '#a58fce', '#c9a05c', '#7fae62', '#c0a8dd', '#8aa864'][hb]);
      }
    } else if (d.shelf === 's_books') {
      for (var bk = 0; bk < 8; bk++) p.rect(sx3 + 6 + bk * 10, 0, 8, 14, ['#8a5a3c', '#5f7c46', '#7a6a9c', '#a9744c'][bk % 4]);
      p.rect(sx3, 14, 92, 3, '#a97b4e');
    }

    /* カウンター */
    var cx = 96, cy = 108, cw = 116, ch = 30;
    var counterTop = d.counter === 'c_marble' ? '#eae6dc' : '#b98a5c';
    p.rect(cx, cy, cw, ch, PX.shade(counterTop, -.16));
    p.rect(cx, cy, cw, 5, counterTop);
    p.rect(cx, cy + 5, cw, 1, PX.shade(counterTop, -.34));
    for (var pn = 0; pn < 4; pn++) {
      p.rect(cx + 6 + pn * 28, cy + 10, 22, 16, PX.shade(counterTop, -.26));
      p.frame(cx + 6 + pn * 28, cy + 10, 22, 16, PX.shade(counterTop, -.38));
    }
    p.rect(cx, cy + ch - 2, cw, 2, PX.shade(counterTop, -.4));
    if (d.counter === 'c_flower') {
      p.rect(cx + 88, cy - 10, 8, 10, '#cfe0e6');
      p.line(cx + 92, cy - 10, cx + 92, cy - 18, '#7d9c61');
      p.disc(cx + 92, cy - 20, 3, '#e8909f'); p.px(cx + 92, cy - 20, '#f6e9a8');
    }
    /* カウンターの上の飴皿 */
    p.oval(cx + 24, cy + 1, 12, 4, '#d9cdb4');
    if (st.showCandies && st.showCandies.length) {
      st.showCandies.slice(0, 3).forEach(function (cd, i) { drawCandyInto(p, cd, cx + 16 + i * 8, cy - 2, .5); });
    }

    /* すみっこ */
    if (d.corner === 'p_fern') {
      p.rect(216, 126, 16, 18, '#b07a4c'); p.rect(214, 122, 20, 6, '#c98a5c');
      for (var fn = 0; fn < 7; fn++) {
        var a = -Math.PI / 2 + (fn - 3) * .34;
        p.line(224, 122, 224 + Math.cos(a) * 22, 122 + Math.sin(a) * 22, '#5f8f4d');
        p.disc(224 + Math.cos(a) * 22, 122 + Math.sin(a) * 22, 2.4, '#7fae62');
      }
    } else if (d.corner === 'p_lamp') {
      p.rect(222, 128, 6, 16, '#8a6a44'); p.rect(216, 142, 18, 4, '#8a6a44');
      p.disc(225, 120, 9, 'rgba(255,240,180,.35)');
      p.disc(225, 120, 6, '#f9edb2'); p.disc(225, 118, 3, '#fffbe0');
      p.sparkle(212, 110, 2, '#fff3b8');
    } else if (d.corner === 'p_cat') {
      p.oval(222, 138, 13, 7, '#d9c4a0');
      p.oval(222, 134, 10, 6.5, '#e8d6b6');
      p.disc(213, 132, 5, '#e8d6b6');
      p.poly([[209, 129], [211, 124], [213, 129]], '#e8d6b6');
      p.poly([[214, 129], [216, 124], [218, 129]], '#e8d6b6');
      p.rect(211, 132, 1, 1, '#5c4a34'); p.rect(215, 132, 1, 1, '#5c4a34');
      p.line(230, 132, 234, 128, '#d9c4a0');
    }

    /* 主人公（魔法使い） */
    var hero = charPix({ skin: '#f6d7ba', hair: '#8a6a4a', style: 'long', cloth: '#a8bfd0', hat: 'point', acc: 'flower', cheek: '#e2919a' });
    stamp(p, hero, 60, 92, 1.6);

    /* ---- 魔法の小物（いつでもある） ---- */
    /* 天井から下がる、月と星のモビール */
    p.line(104, 0, 104, 12, '#9c8a5c');
    p.line(96, 12, 116, 12, '#9c8a5c');
    p.line(97, 12, 97, 19, '#9c8a5c');
    p.line(104, 12, 104, 24, '#9c8a5c');
    p.line(114, 12, 114, 17, '#9c8a5c');
    p.disc(104, 28, 4.4, '#e6dcb0');
    p.disc(101.4, 26.6, 3.6, PX.shade(wall.base, -.02));
    var starC = ['#f2e6a8', '#dcd0f0'];
    [[97, 22, 0], [114, 20, 1]].forEach(function (q) {
      p.px(q[0], q[1], starC[q[2]]);
      p.px(q[0] + 1, q[1], starC[q[2]]); p.px(q[0] - 1, q[1], starC[q[2]]);
      p.px(q[0], q[1] + 1, starC[q[2]]); p.px(q[0], q[1] - 1, starC[q[2]]);
    });

    /* 宙にうかぶ、ちいさな光の玉 */
    p.disc(114, 68, 7, 'rgba(255,240,190,.16)');
    p.disc(114, 68, 4.6, 'rgba(255,242,200,.34)');
    p.disc(114, 68, 2.6, '#fdf3c4');
    p.px(113, 67, '#ffffff');
    p.sparkle(120, 62, 1, 'rgba(255,248,220,.8)');

    /* カウンターに、ひらいたままの魔法書 */
    p.poly([[166, 106], [180, 104], [194, 106], [194, 109], [180, 107], [166, 109]], '#efe4c9');
    p.poly([[166, 109], [180, 107], [194, 109], [192, 112], [180, 110], [168, 112]], '#d9cba8');
    p.line(180, 105, 180, 110, '#b8a882');
    p.px(172, 107, '#8a7a5c'); p.px(176, 108, '#8a7a5c'); p.px(186, 107, '#8a7a5c');
    p.disc(180, 100, 4.6, 'rgba(220,206,255,.2)');
    p.sparkle(180, 100, 2, 'rgba(238,230,255,.9)');

    /* 壁のすみに、ちいさな星のしるし */
    if (d.wall !== 'w_night') {
      [[228, 12], [214, 26], [236, 34]].forEach(function (q) {
        p.px(q[0], q[1], 'rgba(255,246,206,.75)');
        p.px(q[0] + 1, q[1], 'rgba(255,246,206,.4)'); p.px(q[0] - 1, q[1], 'rgba(255,246,206,.4)');
        p.px(q[0], q[1] + 1, 'rgba(255,246,206,.4)'); p.px(q[0], q[1] - 1, 'rgba(255,246,206,.4)');
      });
    }

    /* ---- 窓からの光の帯 ---- */
    var beam = mood.night ? 'rgba(198,214,255,.10)' : (mood.id === 'yuu' ? 'rgba(255,206,150,.16)' : 'rgba(255,248,206,.14)');
    p.poly([[wx + 4, wy + wh], [wx + ww, wy + wh], [wx + ww + 40, 150], [wx + 18, 150]], beam);
    p.poly([[wx + ww / 2, wy + wh], [wx + ww, wy + wh], [wx + ww + 40, 150], [wx + ww / 2 + 20, 150]], beam);

    /* ---- その日の光のいろ ---- */
    applyLight(p, mood);

    /* ---- 灯りをともす ---- */
    glow(p, 114, 68, 11, mood.night ? 'rgba(180,158,80,.8)' : 'rgba(128,112,54,.42)');
    p.disc(114, 68, 2.4, '#fffbe4');
    glow(p, 180, 100, 7, mood.night ? 'rgba(110,96,168,.7)' : 'rgba(80,70,126,.3)');
    if (mood.night) {
      glow(p, wx + ww / 2, wy + wh / 2, 40, 'rgba(96,110,180,.5)');
      glow(p, wx + 43, wy + 10, 12, 'rgba(180,180,140,.7)');
      for (var jg = 0; jg < 5; jg++) glow(p, sx3 + 13 + jg * 17, sy3 + 22, 9, 'rgba(140,124,66,.5)');
      for (var nz = 0; nz < 18; nz++) p.px((nz * 71) % 238, (nz * 43) % 100, 'rgba(255,250,214,.55)');
      p.sparkle(150, 40, 1, 'rgba(255,250,214,.8)');
      p.sparkle(96, 46, 1, 'rgba(226,214,255,.8)');
    } else if (mood.id === 'yuu') {
      glow(p, wx + ww / 2, wy + wh / 2, 44, 'rgba(150,96,40,.42)');
    } else {
      glow(p, wx + ww / 2, wy + wh / 2, 40, 'rgba(120,112,60,.3)');
    }
    if (d.corner === 'p_lamp') glow(p, 225, 120, 20, mood.night ? 'rgba(190,166,80,.9)' : 'rgba(140,122,58,.5)');

    /* ---- 周辺減光 ---- */
    for (var vi = 0; vi < 14; vi++)
      p.frame(vi, vi, 240 - vi * 2, 150 - vi * 2, 'rgba(72,56,88,' + (0.022 * (1 - vi / 14)).toFixed(3) + ')');

    /* ---- ほこりの粒 ---- */
    for (var dz = 0; dz < 10; dz++) p.px((dz * 61) % 236, 20 + (dz * 37) % 70, 'rgba(255,250,220,.7)');
    PX.blit(p, canvas);
    return p;
  }
  function skyGradRect(p, x, y, w, h, top, bot) {
    for (var i = 0; i < h; i++) p.rect(x, y + i, w, 1, mix(top, bot, i / h));
  }

  /* ==========================================================
     接客の場面（180x130）
     ========================================================== */
  function drawGuest(canvas, cust, st) {
    var p = new Pix(180, 130);
    var d = (st && st.decor) || {};
    var wall = WALLS[d.wall] || WALLS.w_plain;
    p.rect(0, 0, 180, 96, wall.base);
    for (var y = 0; y < 96; y += 12) p.rect(0, y, 180, 1, wall.line);
    p.rect(0, 92, 180, 4, PX.shade(wall.base, -.18));
    var floor = FLOORS[d.floor] || FLOORS.f_plank;
    for (var fy = 96; fy < 130; fy++) p.rect(0, fy, 180, 1, ((fy - 96) % 8 < 4) ? floor.a : floor.b);
    /* うしろの棚 */
    p.rect(8, 22, 54, 3, '#a97b4e');
    for (var j = 0; j < 3; j++) {
      var jx = 12 + j * 16;
      p.rect(jx, 6, 12, 16, 'rgba(230,240,240,.5)');
      p.rect(jx + 1, 12, 10, 9, ['#e2919a', '#f0d15c', '#8fc0e0'][j]);
      p.rect(jx - 1, 4, 14, 3, '#a97b4e');
    }
    p.rect(120, 14, 44, 3, '#a97b4e');
    for (var h2 = 0; h2 < 4; h2++) { p.line(126 + h2 * 11, 17, 126 + h2 * 11, 26, '#9c8a5c'); p.poly([[126 + h2 * 11, 26], [122 + h2 * 11, 34], [130 + h2 * 11, 34]], ['#7d9c61', '#a58fce', '#c9a05c', '#7fae62'][h2]); }
    /* お客さん */
    var cp = charPix(cust.look);
    stamp(p, cp, 90 - 26, 128 - 34 * 2.1, 2.1);

    /* 魔法の小物と、その日の光 */
    p.disc(160, 52, 3, '#fdf3c4');
    p.sparkle(166, 46, 1, 'rgba(255,248,220,.85)');
    var mood = moodOf(st && st.day);
    applyLight(p, mood);
    glow(p, 160, 52, 10, mood.night ? 'rgba(180,158,80,.8)' : 'rgba(120,106,52,.38)');
    p.disc(160, 52, 1.6, '#fffbe4');
    if (mood.night) for (var nz2 = 0; nz2 < 10; nz2++) p.px((nz2 * 53) % 178, (nz2 * 37) % 80, 'rgba(255,250,214,.5)');
    for (var vi = 0; vi < 12; vi++)
      p.frame(vi, vi, 180 - vi * 2, 130 - vi * 2, 'rgba(72,56,88,' + (0.02 * (1 - vi / 12)).toFixed(3) + ')');
    PX.blit(p, canvas);
    return p;
  }

  /* ==========================================================
     なべ（120x96）
     ========================================================== */
  function drawPot(canvas, mats, bubbling) {
    var p = new Pix(120, 96);
    p.rect(0, 0, 120, 96, 'rgba(0,0,0,0)');
    /* かまど */
    p.rect(24, 70, 72, 20, '#9c7a5c');
    p.rect(24, 70, 72, 3, '#b8946f');
    p.rect(40, 76, 40, 12, '#5c4030');
    for (var f = 0; f < 6; f++) p.poly([[44 + f * 6, 88], [47 + f * 6, 78 - (f % 2) * 4], [50 + f * 6, 88]], f % 2 ? '#f0a848' : '#f2cf6a');
    /* なべ */
    var liquid = mats.length ? PX.mixMany(mats.map(function (m) { return DATA.MAT[m].c.main; })) : '#c9b89c';
    p.oval(60, 44, 34, 12, '#8a6a52');
    p.rect(26, 44, 68, 26, '#a9805c');
    p.oval(60, 70, 34, 10, '#8a6a52');
    p.rect(26, 44, 68, 4, '#c39a72');
    p.oval(60, 44, 30, 9.5, PX.shade(liquid, -.15));
    p.oval(60, 43, 28, 8.5, liquid);
    p.oval(50, 41, 7, 2.4, PX.shade(liquid, .3));
    /* 取っ手 */
    p.ring(22, 54, 6, 6, '#8a6a52'); p.ring(98, 54, 6, 6, '#8a6a52');
    /* 泡と湯気 */
    if (bubbling) {
      for (var b = 0; b < 6; b++) p.disc(40 + (b * 13) % 42, 40 + (b * 7) % 6, 1.6, PX.shade(liquid, .35));
      for (var s = 0; s < 4; s++) p.sparkle(38 + s * 15, 20 + (s % 2) * 8, 2, '#fff3b8');
    } else {
      for (var s2 = 0; s2 < 3; s2++) { p.px(46 + s2 * 14, 30 - s2, 'rgba(255,255,255,.7)'); p.px(47 + s2 * 14, 26 - s2, 'rgba(255,255,255,.5)'); }
    }
    /* 入れた素材が浮かぶ */
    mats.forEach(function (id, i) {
      var mp = new Pix(24, 24); (SHAPES[DATA.MAT[id].shape] || SHAPES.berry)(mp, DATA.MAT[id].c);
      stamp(p, mp, 34 + i * 15, 30, .62);
    });
    PX.blit(p, canvas);
  }

  /* ==========================================================
     内装・設備のサムネイル
     ========================================================== */
  function decorThumb(item) {
    return PX.cached('dec_' + item.id, 32, 32, function (p) {
      var id = item.id;
      if (item.slot === 'wall') {
        var w = WALLS[id] || WALLS.w_plain;
        p.rect(2, 2, 28, 28, w.base);
        if (id === 'w_night') { for (var s = 0; s < 10; s++) p.px(4 + (s * 7) % 24, 4 + (s * 11) % 24, '#f6efc0'); }
        else for (var y = 4; y < 30; y += 6) p.rect(2, y, 28, 1, w.line);
        p.frame(2, 2, 28, 28, '#a97b4e');
      } else if (item.slot === 'floor') {
        var f = FLOORS[id] || FLOORS.f_plank;
        for (var fy = 2; fy < 30; fy++) p.rect(2, fy, 28, 1, ((fy) % 8 < 4) ? f.a : f.b);
        if (id === 'f_tile') for (var tx = 2; tx < 30; tx += 8)for (var ty = 2; ty < 30; ty += 8) if (((tx + ty) / 8) % 2 < 1) p.rect(tx, ty, 8, 8, '#f6efd8');
        if (id === 'f_stone') for (var q = 0; q < 9; q++) p.oval(6 + (q % 3) * 9, 7 + ((q / 3) | 0) * 9, 4, 3, '#cdc5b6');
        p.frame(2, 2, 28, 28, '#a97b4e');
      } else if (item.slot === 'window') {
        p.rect(4, 4, 24, 24, '#8a6a44');
        if (id === 'v_stained') { var cs = ['#e8909f', '#f0d15c', '#8fc0e0', '#a8cf88']; for (var gy = 0; gy < 20; gy += 10)for (var gx = 0; gx < 20; gx += 10) p.rect(6 + gx, 6 + gy, 10, 10, cs[((gx + gy) / 10) % 4 | 0]); }
        else { skyGradRect(p, 6, 6, 20, 20, '#bfe0ee', '#dff0d8'); p.disc(20, 12, 4, '#f6efc0'); tree(p, 12, 26, 16, '#6b9a55'); }
        if (id === 'v_curtain') { p.rect(4, 4, 6, 24, 'rgba(255,255,255,.85)'); p.rect(22, 4, 6, 24, 'rgba(255,255,255,.85)'); }
        p.rect(15, 4, 2, 24, '#8a6a44'); p.rect(4, 15, 24, 2, '#8a6a44');
      } else if (item.slot === 'shelf') {
        p.rect(2, 8, 28, 3, '#a97b4e'); p.rect(2, 26, 28, 3, '#a97b4e');
        if (id === 's_books') { for (var b = 0; b < 6; b++) p.rect(4 + b * 4, 12, 3, 14, ['#8a5a3c', '#5f7c46', '#7a6a9c', '#a9744c'][b % 4]); }
        else if (id === 's_herb') { for (var hb = 0; hb < 4; hb++) { p.line(6 + hb * 7, 11, 6 + hb * 7, 18, '#9c8a5c'); p.poly([[6 + hb * 7, 18], [3 + hb * 7, 25], [9 + hb * 7, 25]], ['#7d9c61', '#a58fce', '#c9a05c', '#7fae62'][hb]); } }
        else { for (var jr = 0; jr < 3; jr++) { p.rect(5 + jr * 8, 12, 6, 14, 'rgba(230,240,240,.6)'); p.rect(6 + jr * 8, 18, 4, 7, ['#e2919a', '#f0d15c', '#8fc0e0'][jr]); } }
      } else if (item.slot === 'counter') {
        var top = id === 'c_marble' ? '#eae6dc' : '#b98a5c';
        p.rect(3, 14, 26, 14, PX.shade(top, -.35)); p.rect(3, 12, 26, 3, top);
        if (id === 'c_flower') { p.rect(20, 6, 5, 7, '#cfe0e6'); p.line(22, 6, 22, 2, '#7d9c61'); p.disc(22, 2, 2.4, '#e8909f'); }
      } else {
        if (id === 'p_fern') { p.rect(11, 20, 10, 10, '#b07a4c'); for (var fn = 0; fn < 6; fn++) { var a = -Math.PI / 2 + (fn - 2.5) * .35; p.line(16, 20, 16 + Math.cos(a) * 12, 20 + Math.sin(a) * 12, '#5f8f4d'); p.disc(16 + Math.cos(a) * 12, 20 + Math.sin(a) * 12, 2, '#7fae62'); } }
        else if (id === 'p_lamp') { p.rect(14, 18, 4, 10, '#8a6a44'); p.rect(10, 27, 12, 3, '#8a6a44'); p.disc(16, 12, 7, 'rgba(255,240,180,.35)'); p.disc(16, 12, 5, '#f9edb2'); p.sparkle(26, 6, 2, '#fff3b8'); }
        else if (id === 'p_cat') { p.oval(17, 24, 11, 6, '#d9c4a0'); p.oval(17, 20, 8, 5.5, '#e8d6b6'); p.disc(9, 18, 4.4, '#e8d6b6'); p.poly([[5, 15], [7, 11], [9, 15]], '#e8d6b6'); p.poly([[10, 15], [12, 11], [14, 15]], '#e8d6b6'); p.px(7, 18, '#5c4a34'); p.px(11, 18, '#5c4a34'); }
        else { p.rect(6, 22, 20, 6, '#c9b89c'); p.px(16, 18, '#c9b89c'); }
      }
    });
  }

  function upgradeThumb(u) {
    return PX.cached('up_' + u.id, 32, 32, function (p) {
      if (u.id === 'bigpot') { p.oval(16, 12, 11, 4, '#8a6a52'); p.rect(5, 12, 22, 12, '#a9805c'); p.oval(16, 24, 11, 4, '#8a6a52'); p.oval(16, 12, 9.5, 3.2, '#e0a437'); p.ring(4, 16, 3, 3, '#8a6a52'); p.ring(28, 16, 3, 3, '#8a6a52'); }
      else if (u.id === 'kiln') { p.rect(4, 10, 24, 20, '#9c7a5c'); p.rect(8, 16, 16, 12, '#5c4030'); for (var f = 0; f < 4; f++) p.poly([[10 + f * 4, 28], [12 + f * 4, 19], [14 + f * 4, 28]], f % 2 ? '#f0a848' : '#f2cf6a'); p.sparkle(26, 6, 2, '#fff3b8'); }
      else if (u.id === 'sign') { p.rect(15, 16, 2, 14, '#8a6a44'); p.rect(3, 4, 26, 14, '#c19765'); p.frame(3, 4, 26, 14, '#7a5630'); p.rect(7, 9, 18, 1, '#f6e9c8'); p.rect(7, 12, 12, 1, '#f6e9c8'); }
      else if (u.id === 'shelf2') { p.rect(2, 6, 28, 3, '#a97b4e'); p.rect(2, 20, 28, 3, '#a97b4e'); for (var jr = 0; jr < 3; jr++) { p.rect(5 + jr * 8, 10, 6, 10, 'rgba(230,240,240,.6)'); p.rect(6 + jr * 8, 14, 4, 5, ['#e2919a', '#f0d15c', '#8fc0e0'][jr]); } p.rect(4, 24, 24, 6, '#c19765'); }
      else if (u.id === 'coldcase') { p.rect(4, 8, 24, 20, 'rgba(200,230,240,.75)'); p.frame(4, 8, 24, 20, '#8fb3c6'); p.line(6, 26, 26, 10, '#ffffff'); for (var s = 0; s < 3; s++) p.sparkle(9 + s * 7, 14 + s * 4, 1, '#ffffff'); }
      else { p.ring(16, 16, 11, 11, '#9c8a5c'); var cols = ['#e8909f', '#c0a8dd', '#f0d15c', '#a8cf88', '#f6b98a', '#8fc0e0']; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; p.disc(16 + Math.cos(a) * 11, 16 + Math.sin(a) * 11, 3, cols[i]); } }
    });
  }


  /* ==========================================================
     ただよう光の粒（アニメーション）
     ========================================================== */
  var animState = null;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stopAnim() {
    if (animState) { animState.stop = true; cancelAnimationFrame(animState.raf); animState = null; }
  }
  function animate(canvas, basePix, opts) {
    stopAnim();
    if (reduceMotion || !basePix) return;
    opts = opts || {};
    var W = basePix.w, H = basePix.h;
    var colors = opts.colors || ['#fff3b8', '#ece0ff', '#d8ecff'];
    var rnd = PX.rng(opts.seed || 'motes');
    var motes = [];
    for (var i = 0; i < (opts.count || 14); i++) motes.push({
      x: rnd() * W, y: rnd() * H,
      vy: -(1.6 + rnd() * 4.4), sp: .5 + rnd() * 1.3, ph: rnd() * 6.283,
      c: colors[Math.floor(rnd() * colors.length)], big: rnd() < .22
    });
    var work = new Pix(W, H);
    var t0 = performance.now(), last = 0;
    var st = { raf: 0, stop: false };
    function frame(now) {
      if (st.stop) return;
      if (now - last > 62) {
        last = now;
        var t = (now - t0) / 1000;
        work.ctx.clearRect(0, 0, W, H);
        work.ctx.drawImage(basePix.cv, 0, 0);
        for (var k = 0; k < motes.length; k++) {
          var m = motes[k];
          var y = ((m.y + m.vy * t) % H + H) % H;
          var x = ((m.x + Math.sin(t * m.sp + m.ph) * 7) % W + W) % W;
          work.ctx.globalAlpha = .3 + .5 * (Math.sin(t * 1.8 * m.sp + m.ph) * .5 + .5);
          work.px(x, y, m.c);
          if (m.big) { work.px(x + 1, y, m.c); work.px(x, y + 1, m.c); }
        }
        /* ときどき、ちいさなきらめき */
        var slot = Math.floor(t / 1.3);
        var r2 = PX.rng('tw' + slot + (opts.seed || ''));
        var ph = (t / 1.3) % 1;
        if (ph < .55) {
          work.ctx.globalAlpha = Math.sin(ph / .55 * Math.PI) * .9;
          work.sparkle(r2() * W, r2() * H * .85, 2, '#fff8dc');
        }
        work.ctx.globalAlpha = 1;
        PX.blit(work, canvas);
      }
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);
    animState = st;
  }

  global.ART = {
    matURL: matURL, candyURL: candyURL, custURL: custURL,
    drawPlace: drawPlace, placeThumb: placeThumb,
    drawRoom: drawRoom, drawGuest: drawGuest, drawPot: drawPot,
    decorThumb: decorThumb, upgradeThumb: upgradeThumb,
    charPix: charPix, drawCandyInto: drawCandyInto,
    MOODS: MOODS, moodOf: moodOf, animate: animate, stopAnim: stopAnim
  };
})(window);
