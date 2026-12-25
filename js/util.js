/* util.js — 乱数と色のちいさな道具 */
(function (global) {
  'use strict';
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
  function hex2rgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgb2hex(r, g, b) {
    var f = function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); };
    return '#' + f(r) + f(g) + f(b);
  }
  function mix(a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }
  function shade(hex, amt) { return amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#000000', -amt); }
  function mixMany(list) {
    var r = 0, g = 0, b = 0;
    list.forEach(function (h) { var c = hex2rgb(h); r += c[0]; g += c[1]; b += c[2]; });
    return rgb2hex(r / list.length, g / list.length, b / list.length);
  }
  /* sRGB の色を、光の計算につかう線形の値に */
  function lin(hex) {
    return hex2rgb(hex).map(function (v) { return Math.pow(v / 255, 2.2); });
  }
  global.PX = { rng: rngFrom, hash: hashStr, shade: shade, mix: mix, mixMany: mixMany, hex2rgb: hex2rgb, rgb2hex: rgb2hex, lin: lin };
})(window);
