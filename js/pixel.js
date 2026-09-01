/* ============================================================
   pixel.js — ちいさなドット絵エンジン
   1ドット=1pxのオフスクリーンに描き、拡大して使います。
   ============================================================ */
(function (global) {
  'use strict';

  /* ---- 決定論的な乱数（同じ飴はいつも同じ見た目に） ---- */
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rngFrom(seed) {
    var a = (typeof seed === 'string') ? hashStr(seed) : (seed >>> 0);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- 色ユーティリティ ---- */
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgb2hex(r, g, b) {
    var f = function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); };
    return '#' + f(r) + f(g) + f(b);
  }
  function shade(hex, amt) { // amt: -1..1
    var c = hex2rgb(hex);
    if (amt >= 0) return rgb2hex(c[0] + (255 - c[0]) * amt, c[1] + (255 - c[1]) * amt, c[2] + (255 - c[2]) * amt);
    return rgb2hex(c[0] * (1 + amt), c[1] * (1 + amt), c[2] * (1 + amt));
  }
  function mix(a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }
  function mixMany(list) {
    if (!list.length) return '#cccccc';
    var r = 0, g = 0, b = 0;
    list.forEach(function (h) { var c = hex2rgb(h); r += c[0]; g += c[1]; b += c[2]; });
    return rgb2hex(r / list.length, g / list.length, b / list.length);
  }

  /* ---- ドットキャンバス ---- */
  function Pix(w, h) {
    this.w = w; this.h = h;
    this.cv = document.createElement('canvas');
    this.cv.width = w; this.cv.height = h;
    this.ctx = this.cv.getContext('2d');
  }
  Pix.prototype.px = function (x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return this;
    this.ctx.fillStyle = c; this.ctx.fillRect(x, y, 1, 1); return this;
  };
  Pix.prototype.rect = function (x, y, w, h, c) {
    if (!c) return this;
    this.ctx.fillStyle = c;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return this;
  };
  Pix.prototype.frame = function (x, y, w, h, c) {
    this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); return this;
  };
  Pix.prototype.disc = function (cx, cy, r, c) { return this.oval(cx, cy, r, r, c); };
  Pix.prototype.oval = function (cx, cy, rx, ry, c) {
    if (!c) return this;
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        var dx = (x + .5 - cx) / (rx + .001), dy = (y + .5 - cy) / (ry + .001);
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
    }
    return this;
  };
  Pix.prototype.ring = function (cx, cy, rx, ry, c) {
    for (var y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry) + 1; y++) {
      for (var x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx) + 1; x++) {
        var dx = (x + .5 - cx) / (rx + .001), dy = (y + .5 - cy) / (ry + .001);
        var d = dx * dx + dy * dy;
        if (d <= 1.0 && d >= .48) this.px(x, y, c);
      }
    }
    return this;
  };
  Pix.prototype.line = function (x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    var dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy;
    for (var g = 0; g < 4096; g++) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  };
  Pix.prototype.poly = function (pts, c) {
    if (!c || pts.length < 3) return this;
    var minY = 1e9, maxY = -1e9, i;
    for (i = 0; i < pts.length; i++) { minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]); }
    for (var y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      var xs = [];
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + .5 && b[1] > y + .5) || (b[1] <= y + .5 && a[1] > y + .5)) {
          xs.push(a[0] + (y + .5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort(function (p, q) { return p - q; });
      for (i = 0; i + 1 < xs.length; i += 2) {
        for (var x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]) - 1; x++) this.px(x, y, c);
      }
    }
    return this;
  };
  /* きらきら（十字の光） */
  Pix.prototype.sparkle = function (x, y, size, c) {
    this.px(x, y, c);
    for (var i = 1; i <= size; i++) {
      this.px(x + i, y, c); this.px(x - i, y, c);
      this.px(x, y + i, c); this.px(x, y - i, c);
    }
    return this;
  };
  Pix.prototype.toURL = function () { return this.cv.toDataURL('image/png'); };

  /* 拡大してターゲットcanvasへ */
  function blit(pix, targetCanvas) {
    var t = targetCanvas.getContext('2d');
    t.imageSmoothingEnabled = false;
    t.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    t.drawImage(pix.cv, 0, 0, targetCanvas.width, targetCanvas.height);
  }

  /* データURLのキャッシュ */
  var cache = {};
  function cached(key, w, h, draw) {
    if (cache[key]) return cache[key];
    var p = new Pix(w, h);
    draw(p, rngFrom(key));
    var u = p.toURL();
    cache[key] = u;
    return u;
  }

  global.PX = {
    Pix: Pix, rng: rngFrom, hash: hashStr,
    shade: shade, mix: mix, mixMany: mixMany, hex2rgb: hex2rgb, rgb2hex: rgb2hex,
    blit: blit, cached: cached, cache: cache
  };
})(window);
