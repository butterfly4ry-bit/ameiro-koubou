/* ============================================================
   sound.js — ガラスの音、なべの音、オルゴール（ぜんぶその場で合成）
   ============================================================ */
(function (global) {
  'use strict';
  var ac = null, out = null, bus = null, noise = null, bgT = null, stirN = null, rollN = null;
  var opt = function () { var s = ENG.state(); return (s && s.opt) || { snd: 1, bgm: 1 }; };
  var SC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

  function wake() {
    if (!ac) {
      var C = global.AudioContext || global.webkitAudioContext; if (!C) return;
      try { ac = new C(); } catch (e) { return; }
      out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
      /* ちいさな部屋のひびき */
      bus = ac.createGain(); bus.connect(out); var cv = ac.createConvolver(), n = Math.floor(ac.sampleRate * 1.6), b = ac.createBuffer(2, n, ac.sampleRate);
      for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      cv.buffer = b; var wet = ac.createGain(); wet.gain.value = .22; bus.connect(cv); cv.connect(wet); wet.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var q = noise.getChannelData(0); for (i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
      stirN = loopNoise('bandpass', 520, 1.4); rollN = loopNoise('lowpass', 420, .8);
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume();
    if (!bgT) music();
  }
  function loopNoise(t, f, q) { var s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = t; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(bus); s.start(); return { g: g, f: fl }; }
  function tone(f, t, d, v, type, to) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * .6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05); }
  function glass(f, t, v, d) { [[1, 1], [2.76, .5], [5.4, .22], [8.9, .08]].forEach(function (p) { if (f * p[0] < 15000) tone(f * p[0], t, (d || 1.1) / Math.sqrt(p[0]), v * p[1]); }); }
  function hiss(t, d, v, f, type) { var s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type || 'highpass'; fl.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .5, d + .05); }
  var on = function (fn) { return function (a) { if (!ac || ac.state !== 'running' || !opt().snd) return; fn(ac.currentTime + .005, a); }; };
  function gate(n, v, tc) { var t = ac.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(v, t, .03); n.g.gain.setTargetAtTime(0, t + .07, tc); }

  /* オルゴール: 五音音階を、ゆっくり気まぐれに */
  var step = 0, last = 4;
  function music() {
    var tick = function () {
      if (ac.state === 'running' && opt().bgm && !document.hidden) {
        var t = ac.currentTime + .05, b = step % 16, ch = [0, 3, 1, 2][Math.floor(step / 16) % 4];
        if (b % 8 === 0) tone([130.8, 146.8, 164.8, 196][ch], t, 3.4, .045, 'triangle');
        if (b % 4 === 0 || Math.random() < .38) { last = Math.max(0, Math.min(9, last + Math.floor(Math.random() * 5) - 2)); var f = SC[last]; tone(f, t, 2.4, .040); tone(f * 3.01, t, .7, .008); if (b % 8 === 0) tone(SC[(last + 2) % 10] / 2, t + .02, 2.2, .022); }
      }
      step++; bgT = setTimeout(tick, 410);
    };
    tick();
  }

  global.SND = {
    wake: wake,
    clink: on(function (t) { glass(2100, t, .10); glass(2650, t + .07, .05); }),
    plop: on(function (t) { tone(330, t, .22, .22, 'sine', 760); hiss(t, .12, .05, 1500, 'bandpass'); }),
    stir: on(function (t, a) { gate(stirN, Math.min(.16, a * .5), .12); if (Math.random() < a * .25) tone(260 + Math.random() * 240, t, .12, .05, 'sine', 620); }),
    roll: on(function (t, a) { gate(rollN, Math.min(.2, a * 6), .08); if (Math.random() < .05) glass(1500 + Math.random() * 500, t, .012, .3); }),
    frost: on(function (t) { for (var i = 0; i < 9; i++) glass(2600 + Math.random() * 2400, t + i * .07, .015, .4); hiss(t, .8, .025, 6000); }),
    crack: on(function (t) { hiss(t, .07, .32, 2400); hiss(t + .02, .16, .10, 5200); glass(1700 + Math.random() * 900, t, .07, .35); for (var i = 0; i < 4; i++) glass(3000 + Math.random() * 2600, t + .05 + i * .05 * Math.random() * 2, .02, .25); }),
    reveal: on(function (t) { hiss(t, .3, .14, 3800); [0, 2, 4, 5, 7, 9].forEach(function (n, i) { glass(SC[n], t + .1 + i * .085, .07, 1.8); }); }),
    pop: on(function (t) { tone(480, t, .1, .14, 'sine', 900); }),
    pick: on(function (t, i) { glass(SC[3 + (i || 0) % 5], t, .08, 1.2); glass(SC[5 + (i || 0) % 5], t + .09, .06, 1.2); }),
    trait: on(function (t, i) { [0, 1, 2].forEach(function (n) { glass(SC[(i || 0) * 2 + n * 2], t + n * .07, .05, 1.4); }); }),
    verdict: on(function (t, v) { if (v === 'great') [0, 2, 4, 7].forEach(function (n, i) { tone(SC[n], t + i * .1, .9, .07, 'triangle'); }); else if (v === 'good') [0, 4].forEach(function (n, i) { tone(SC[n], t + i * .13, .8, .06, 'triangle'); }); else tone(SC[v === 'ok' ? 2 : 0] / 2, t, .7, .05, 'triangle'); }),
    bell: on(function (t) { glass(1568, t, .08, 1.6); glass(1976, t + .16, .06, 1.6); }),
    coin: on(function (t) { glass(2349, t, .05, .5); glass(3136, t + .07, .05, .8); }),
    tap: on(function (t) { tone(620, t, .06, .035, 'triangle'); }),
    page: on(function (t) { hiss(t, .16, .05, 2600, 'bandpass'); }),
    sync: function () { if (ac && document.hidden) ac.suspend(); else if (ac) ac.resume(); }
  };
})(window);
