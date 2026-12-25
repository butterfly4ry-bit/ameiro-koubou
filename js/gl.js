/* ============================================================
   gl.js — ちいさな3Dエンジン（WebGL2・外部ライブラリなし）
   行列 / かたちづくり / 影 / 映りこみ / ガラス玉 / 光の粒
   ============================================================ */
(function (global) {
  'use strict';

  /* ==================================================== 行列（列優先） */
  var M = {
    id: function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    mul: function (a, b) {
      var o = new Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    trans: function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
    scale: function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; },
    rotX: function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    rotY: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rotZ: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    persp: function (fovy, asp, n, f) {
      var t = 1 / Math.tan(fovy / 2);
      return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
    },
    ortho: function (s, n, f) { return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; },
    look: function (e, t, up) {
      var z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1];
    },
    inv: function (m) {
      var o = new Array(16), b = [
        m[0] * m[5] - m[1] * m[4], m[0] * m[6] - m[2] * m[4], m[0] * m[7] - m[3] * m[4], m[1] * m[6] - m[2] * m[5],
        m[1] * m[7] - m[3] * m[5], m[2] * m[7] - m[3] * m[6], m[8] * m[13] - m[9] * m[12], m[8] * m[14] - m[10] * m[12],
        m[8] * m[15] - m[11] * m[12], m[9] * m[14] - m[10] * m[13], m[9] * m[15] - m[11] * m[13], m[10] * m[15] - m[11] * m[14]];
      var d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
      o[0] = (m[5] * b[11] - m[6] * b[10] + m[7] * b[9]) * d; o[1] = (m[2] * b[10] - m[1] * b[11] - m[3] * b[9]) * d;
      o[2] = (m[13] * b[5] - m[14] * b[4] + m[15] * b[3]) * d; o[3] = (m[10] * b[4] - m[9] * b[5] - m[11] * b[3]) * d;
      o[4] = (m[6] * b[8] - m[4] * b[11] - m[7] * b[7]) * d; o[5] = (m[0] * b[11] - m[2] * b[8] + m[3] * b[7]) * d;
      o[6] = (m[14] * b[2] - m[12] * b[5] - m[15] * b[1]) * d; o[7] = (m[8] * b[5] - m[10] * b[2] + m[11] * b[1]) * d;
      o[8] = (m[4] * b[10] - m[5] * b[8] + m[7] * b[6]) * d; o[9] = (m[1] * b[8] - m[0] * b[10] - m[3] * b[6]) * d;
      o[10] = (m[12] * b[4] - m[13] * b[2] + m[15] * b[0]) * d; o[11] = (m[9] * b[2] - m[8] * b[4] - m[11] * b[0]) * d;
      o[12] = (m[5] * b[7] - m[4] * b[9] - m[6] * b[6]) * d; o[13] = (m[0] * b[9] - m[1] * b[7] + m[2] * b[6]) * d;
      o[14] = (m[13] * b[1] - m[12] * b[3] - m[14] * b[0]) * d; o[15] = (m[8] * b[3] - m[9] * b[1] + m[10] * b[0]) * d;
      return o;
    },
    pt: function (m, p) {
      var w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w];
    },
    dir: function (m, p) {
      return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
    },
    /* 位置・回転(Y,X,Z)・拡大をまとめて */
    trs: function (p, r, s) {
      var m = M.trans(p[0], p[1], p[2]);
      if (r) { if (r[1]) m = M.mul(m, M.rotY(r[1])); if (r[0]) m = M.mul(m, M.rotX(r[0])); if (r[2]) m = M.mul(m, M.rotZ(r[2])); }
      if (s !== undefined) m = M.mul(m, typeof s === 'number' ? M.scale(s, s, s) : M.scale(s[0], s[1], s[2]));
      return m;
    }
  };
  var V = {
    add: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    mul: function (a, s) { return [a[0] * s, a[1] * s, a[2] * s]; },
    dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    len: function (a) { return Math.sqrt(V.dot(a, a)); },
    norm: function (a) { var l = V.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  };

  /* ==================================================== かたちづくり
     頂点: 位置3 法線3 色3 発光1 粗さ1 もよう1 金属1 ゆれ1 = 14 */
  var STRIDE = 14;
  function Geo() {
    this.v = []; this.i = []; this.m = M.id(); this.st = [];
    this.c = [1, 1, 1]; this.em = 0; this.ro = .8; this.pa = 0; this.me = 0; this.sw = 0;
  }
  Geo.prototype = {
    /* 色と質感: col('#..', {em,ro,pa,me,sw}) */
    col: function (hex, o) {
      o = o || {}; this.c = typeof hex === 'string' ? PX.lin(hex) : hex;
      this.em = o.em || 0; this.ro = o.ro === undefined ? .8 : o.ro; this.pa = o.pa || 0; this.me = o.me || 0; this.sw = o.sw || 0;
      return this;
    },
    push: function () { this.st.push(this.m); return this; },
    pop: function () { this.m = this.st.pop(); return this; },
    t: function (x, y, z) { this.m = M.mul(this.m, M.trans(x, y, z)); return this; },
    rx: function (a) { this.m = M.mul(this.m, M.rotX(a)); return this; },
    ry: function (a) { this.m = M.mul(this.m, M.rotY(a)); return this; },
    rz: function (a) { this.m = M.mul(this.m, M.rotZ(a)); return this; },
    s: function (x, y, z) { if (y === undefined) y = z = x; this.m = M.mul(this.m, M.scale(x, y, z)); return this; },
    at: function (x, y, z, fn) { this.push().t(x, y, z); fn(this); return this.pop(); },
    vert: function (p, n) {
      var m = this.m, q = M.pt(m, p);
      /* 不均一な拡大でも法線がゆがまないよう、余因子で変換 */
      var a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c = [m[8], m[9], m[10]];
      var bc = V.cross(b, c), ca = V.cross(c, a), ab = V.cross(a, b), sg = V.dot(a, bc) < 0 ? -1 : 1;
      var nn = V.norm([(bc[0] * n[0] + ca[0] * n[1] + ab[0] * n[2]) * sg, (bc[1] * n[0] + ca[1] * n[1] + ab[1] * n[2]) * sg, (bc[2] * n[0] + ca[2] * n[1] + ab[2] * n[2]) * sg]);
      this.v.push(q[0], q[1], q[2], nn[0], nn[1], nn[2], this.c[0], this.c[1], this.c[2], this.em, this.ro, this.pa, this.me, this.sw);
      return this.v.length / STRIDE - 1;
    },
    tri: function (a, b, c) { this.i.push(a, b, c); },
    /* 格子: f(u,v)->[p,n] */
    grid: function (nu, nv, f) {
      var base = this.v.length / STRIDE, u, v;
      for (v = 0; v <= nv; v++) for (u = 0; u <= nu; u++) { var r = f(u / nu, v / nv); this.vert(r[0], r[1]); }
      for (v = 0; v < nv; v++) for (u = 0; u < nu; u++) {
        var a = base + v * (nu + 1) + u, b = a + 1, c = a + nu + 1, d = c + 1;
        this.i.push(a, b, d, a, d, c);
      }
      return this;
    },
    /* 角のまるい箱（中心が原点） */
    box: function (w, h, d, r) {
      var H = [w / 2, h / 2, d / 2], self = this;
      r = Math.min(r === undefined ? .012 : r, H[0], H[1], H[2]);
      var cuts = function (x) { return r > 0 ? [-x, -x + r * .32, -x + r, x - r, x - r * .32, x] : [-x, x]; };
      [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (ax) {
        [1, -1].forEach(function (sg) {
          var U = cuts(H[ax[0]]), W = cuts(H[ax[1]]), base = self.v.length / STRIDE, a, b;
          for (b = 0; b < W.length; b++) for (a = 0; a < U.length; a++) {
            var q = [0, 0, 0]; q[ax[0]] = U[a]; q[ax[1]] = W[b]; q[ax[2]] = sg * H[ax[2]];
            var inn = q.map(function (v, k) { return Math.max(-(H[k] - r), Math.min(H[k] - r, v)); });
            var n = V.sub(q, inn), fl = [0, 0, 0]; fl[ax[2]] = sg;
            n = V.len(n) > 1e-6 ? V.norm(n) : fl;
            self.vert(r > 0 ? V.add(inn, V.mul(n, r)) : q, r > 0 ? n : fl);
          }
          for (b = 0; b < W.length - 1; b++) for (a = 0; a < U.length - 1; a++) {
            var p = base + b * U.length + a;
            if (sg > 0) self.i.push(p, p + 1, p + U.length + 1, p, p + U.length + 1, p + U.length);
            else self.i.push(p, p + U.length + 1, p + 1, p, p + U.length, p + U.length + 1);
          }
        });
      });
      return this;
    },
    /* 回転体: pr=[[半径,高さ]...] 下から上へ */
    lathe: function (pr, seg) {
      seg = seg || 24; var n = pr.length - 1;
      return this.grid(seg, n, function (u, v) {
        var k = Math.round(v * n), a = -u * Math.PI * 2, p = pr[k], q0 = pr[Math.max(0, k - 1)], q1 = pr[Math.min(n, k + 1)];
        var dr = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.sqrt(dr * dr + dy * dy) || 1;
        var c = Math.cos(a), s = Math.sin(a);
        return [[p[0] * c, p[1], p[0] * s], [dy / l * c, -dr / l, dy / l * s]];
      });
    },
    /* 角を立てたい回転体: 各区間を別々に */
    latheHard: function (pr, seg) { for (var k = 0; k < pr.length - 1; k++) this.lathe([pr[k], pr[k + 1]], seg); return this; },
    ball: function (r, seg) {
      seg = seg || 20;
      return this.grid(seg, Math.ceil(seg * .6), function (u, v) {
        var a = -u * Math.PI * 2, b = (v - .5) * Math.PI, n = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
        return [V.mul(n, r), n];
      });
    },
    egg: function (x, y, z, seg) { this.push().s(x, y, z).ball(1, seg); return this.pop(); },
    cyl: function (r0, r1, h, seg) { return this.latheHard([[0, 0], [r0, 0], [r1, h], [0, h]], seg || 20); },
    torus: function (R, r, su, sv, arc) {
      arc = arc || Math.PI * 2;
      return this.grid(su || 28, sv || 10, function (u, v) {
        var a = -u * arc, b = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        return [[(R + r * Math.cos(b)) * c, r * Math.sin(b), (R + r * Math.cos(b)) * s], [Math.cos(b) * c, Math.sin(b), Math.cos(b) * s]];
      });
    },
    tube: function (pts, r, sv) {
      var n = pts.length - 1, fr = [];
      for (var k = 0; k <= n; k++) {
        var d = V.norm(V.sub(pts[Math.min(n, k + 1)], pts[Math.max(0, k - 1)]));
        var x = V.norm(V.cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d));
        fr.push([x, V.cross(d, x)]);
      }
      return this.grid(sv || 8, n, function (u, v) {
        var k = Math.round(v * n), a = u * Math.PI * 2, f = fr[k], rr = typeof r === 'function' ? r(k / n) : r;
        var nn = V.add(V.mul(f[0], Math.cos(a)), V.mul(f[1], Math.sin(a)));
        return [V.add(pts[k], V.mul(nn, rr)), nn];
      });
    },
    /* 反りのある葉・花びら（原点から+Yへ、長さL 幅W 反りB） */
    petal: function (L, W, B, tip) {
      tip = tip || 1;
      this.grid(4, 6, function (u, v) {
        var x = (u - .5) * 2, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(v, .75 * tip) * .97 + .02)), .8);
        return [[x * w, v * L, B * v * v - x * x * W * .35], V.norm([-x * .5, -B * v * 1.4 / L, 1])];
      });
      return this;
    },
    quad: function (w, h) { /* XY平面、+Z向き */
      return this.grid(1, 1, function (u, v) { return [[(u - .5) * w, (v - .5) * h, 0], [0, 0, 1]]; });
    },
    slab: function (w, d, n) { /* XZ平面、上向き */
      n = n || 1;
      return this.grid(n, n, function (u, v) { return [[(u - .5) * w, 0, (.5 - v) * d], [0, 1, 0]]; });
    }
  };

  /* ==================================================== シェーダー共通 */
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  var NOISE = [
    'float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float h11(float n){return fract(sin(n*127.1)*43758.5453);}',
    'float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
    ' return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),',
    '  mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}'
  ].join('\n') + '\n';
  var COMMON = [
    'uniform samplerCube uEnv;uniform float uEnc,uExp;',
    'vec3 envS(vec3 d,float l){vec3 c=textureLod(uEnv,d,l).rgb;return c*c*8.;}',
    'vec3 tone(vec3 x){if(uEnc>.5)return sqrt(clamp(x/8.,0.,1.));',
    ' x=1.-exp(-x*uExp);float g=dot(x,vec3(.3,.59,.11));x=clamp(mix(vec3(g),x,1.22),0.,1.);return pow(x,vec3(1./2.2));}'
  ].join('\n') + '\n';

  /* ---- 不透明なもの全般 ---- */
  var VS = HEAD + [
    'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;',
    'layout(location=3) in vec4 aM;layout(location=4) in float aS;',
    'uniform mat4 uVP,uModel;uniform float uT;',
    'out vec3 vW,vN,vC,vL;out vec4 vM;',
    'void main(){vec4 w=uModel*vec4(aP,1.);',
    ' if(aS>0.){w.x+=sin(uT*1.1+w.z*2.+w.y*1.7)*aS;w.z+=cos(uT*.9+w.x*2.3)*aS*.6;}',
    ' vW=w.xyz;vL=aP;vN=mat3(uModel)*aN;vC=aC;vM=aM;gl_Position=uVP*w;}'
  ].join('\n');
  var FS = HEAD + NOISE + COMMON + [
    'in vec3 vW,vN,vC,vL;in vec4 vM;out vec4 o;',
    'uniform vec3 uEye,uSun,uSunC,uSky,uGnd,uFill;uniform mat4 uSM;uniform highp sampler2DShadow uSh;uniform float uT,uShOn;',
    'uniform vec4 uPL[6];uniform vec3 uPC[6];',            /* 灯り */
    'uniform vec4 uGem[6];uniform vec3 uGemC[6];uniform int uGemN;', /* 飾った飴を通った光 */
    'uniform vec4 uRoom;uniform float uStain;uniform vec4 uTint;uniform float uFade;',
    'float shadow(vec3 w,float nl){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(w,1.);vec3 p=q.xyz*.5+.5;',
    ' if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;p.z-=.0012+.0025*(1.-nl);',
    ' float s=0.;float a=h1(vec3(gl_FragCoord.xy,1.))*6.28;for(int i=0;i<6;i++){float f=a+float(i)*2.4;float r=.0006+.0011*sqrt(float(i));',
    '  s+=texture(uSh,vec3(p.xy+vec2(cos(f),sin(f))*r,p.z));}return s/6.;}',
    'vec3 pane(vec2 c){float k=h11(c.x*3.7+c.y*11.3);',
    ' vec3 a=k<.17?vec3(1.,.32,.42):k<.34?vec3(1.,.72,.2):k<.5?vec3(.3,.6,1.):k<.67?vec3(.4,.9,.45):k<.84?vec3(.68,.45,1.):vec3(1.,.55,.25);return a;}',
    'void main(){',
    ' vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<-.12)N=-N;vec3 al=vC;float em=vM.x,ro=vM.y,me=vM.w;int pa=int(vM.z+.5);',
    ' float bump=0.;',
    /* もよう */
    ' if(pa>=1&&pa<=3){vec3 g=pa==1?vL.xyz:pa==2?vL.yxz:vL.zyx;g*=vec3(1.6,13.,13.);float n=vn(g+vn(g*.6)*2.);',
    '   float l=fract(n*5.);al*=.80+.26*smoothstep(.1,.9,abs(l-.5)*2.)+.10*vn(g*vec3(3.,4.,4.));bump=n;}',
    ' else if(pa==4){float n=vn(vL*9.)*.6+vn(vL*31.)*.4;al*=.93+.12*n;N=normalize(N+.10*(vec3(vn(vL*24.),vn(vL*24.+9.),vn(vL*24.+19.))-.5));}',
    ' else if(pa==5){al*=.90+.10*vn(vL*vec3(90.,30.,90.))+.10*vn(vL*9.);}',
    ' else if(pa==6){float n=vn(vL*3.+vn(vL*7.)*1.5);float v=smoothstep(.05,.0,abs(n-.5));al=mix(al,al*vec3(.72,.74,.8),v*.6+.2*vn(vL*22.));}',
    ' else if(pa==7){vec3 vL=abs(vN.x)>.7?vL.zyx:vL;float b=vL.x*3.4;float id=floor(b),f=fract(b);vec3 g=vec3(vL.y*1.3+id*7.,vL.x*13.,id);float n=vn(g+vn(g)*1.5);',
    '   al*=(.84+.22*h11(id))*(.84+.24*fract(n*4.));al*=.45+.55*smoothstep(.0,.035,min(f,1.-f));}',
    ' else if(pa==8){float b=vL.x*3.1;float id=floor(b),f=fract(b);float z=vL.z*.6+h11(id)*3.;float e=fract(z);vec3 g=vec3(vL.z*1.4+id*5.,vL.x*14.,id);',
    '   al*=(.82+.26*h11(id+floor(z)*3.))*(.86+.2*fract(vn(g+vn(g)*1.4)*4.));al*=.42+.58*smoothstep(0.,.03,min(f,1.-f))*smoothstep(0.,.008,min(e,1.-e));}',
    ' else if(pa==9){vec2 q=vL.xz*2.5;vec2 c=floor(q),f=abs(fract(q)-.5);float k=mod(c.x+c.y,2.);al=mix(vec3(.80,.72,.56),vec3(.62,.40,.17),k);al*=.93+.1*vn(vL*8.);',
    '   al*=.6+.4*smoothstep(.5,.475,max(f.x,f.y));ro=.35;}',
    ' else if(pa==10){vec2 q=vL.xz;float r=length(q*vec2(1.,1.35));float a=atan(q.y,q.x);float w=.5+.5*sin(a*10.+sin(r*14.)*1.2);',
    '   vec3 c1=vec3(.15,.27,.10),c2=vec3(.42,.52,.22),c3=vec3(.75,.68,.48);al=mix(c1,c2,smoothstep(.3,.7,w)*smoothstep(1.1,.2,abs(fract(r*3.)-.5)*2.));',
    '   al=mix(al,c3,smoothstep(.06,.0,abs(r-1.28))+smoothstep(.03,.0,abs(r-1.1)));al*=.86+.2*vn(vL*70.);}',
    ' else if(pa==11){vec2 q=vL.xz*4.2;vec2 c=floor(q);float d=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=c+vec2(i,j);',
    '   vec2 p=k+.5+.6*(vec2(h1(vec3(k,1.)),h1(vec3(k,2.)))-.5);float e=length(q-p);if(e<d){d=e;id=h1(vec3(k,3.));}}',
    '   al*=(.7+.45*id)*(.35+.65*smoothstep(.62,.38,d));N=normalize(N+vec3(0.,.0,0.)+.0);}',
    ' else if(pa==12){vec2 q=vW.xy*7.+vW.z*7.;vec2 c=floor(q);vec2 p=vec2(h1(vec3(c,4.)),h1(vec3(c,5.)));float s=h1(vec3(c,6.));',
    '   float d=length(fract(q)-(.2+.6*p));float tw=.6+.4*sin(uT*1.4+s*40.);if(s>.55)em+=smoothstep(.09*s,.0,d)*5.*tw;al*=.85+.3*vn(vW*1.3);}',
    ' else if(pa==13){float n=vn(vW*5.)*.6+vn(vW*19.)*.4;al*=.72+.5*n;}',
    ' else if(pa==14){float n=vn(vec3(vW.xz*5.+vec2(uT*.22,uT*.13),uT*.3));float n2=vn(vec3(vW.xz*11.-vec2(uT*.3,0.),uT*.4));',
    '   N=normalize(vec3((n-.5)*.5+(n2-.5)*.25,1.,(n2-.5)*.4));ro=.08;al*=.8+.4*n;em+=smoothstep(.80,.86,n*.55+n2*.45)*.9;}',
    ' else if(pa==15){float a=atan(vL.z,vL.x)*24.;al*=.68+.4*step(0.,sin(a+3.14*floor(vL.y*60.)))*.7+.2*vn(vL*40.);}',
    ' else if(pa==16){vec2 q=vL.xy*18.;float w=min(abs(sin(q.x+sin(q.y)*.6)),abs(sin(q.y)));al*=.93+.07*w;}',
    /* 光 */
    ' float nl=dot(N,uSun);vec3 L=vec3(0.);vec3 sunC=uSunC;',
    ' if(uStain>.5&&vW.z>uRoom.z){float t=(vW.z-uRoom.z)/-uSun.z;vec2 h=vW.xy+uSun.xy*t;sunC*=pane(floor(h*4.2))*1.7;}',
    ' vec3 gem=vec3(0.);float dim=1.;',
    ' for(int i=0;i<6;i++){if(i>=uGemN)break;vec3 d=uGem[i].xyz-vW;float al2=dot(d,uSun);if(al2<.02)continue;float r=length(d-uSun*al2)/(uGem[i].w*(1.+al2*.5));',
    '   if(r<1.25){float in1=smoothstep(1.2,.9,r);dim*=1.-in1*.8;gem+=uGemC[i]*in1*(.45+3.6*exp(-r*r*9.)+1.4*smoothstep(.16,.0,abs(r-.82)))*(.8+.5*vn((d-uSun*al2)*40.));}}',
    ' float sh=nl>0.?shadow(vW,nl):0.;',
    ' L+=(sunC*dim+uSunC*gem*1.25)*max(nl,0.)*sh;',
    /* 薄い葉や布は光をとおす */
    ' if(vM.y>.93)L+=sunC*max(-nl,0.)*.55*shadow(vW+uSun*.02,1.);',
    ' float up=N.y*.5+.5;float ao=1.;if(uRoom.w>.5){ao*=.62+.38*smoothstep(0.,.55,vW.y);ao*=.6+.4*smoothstep(0.,.5,vW.z-uRoom.z);ao*=.68+.32*smoothstep(0.,.5,uRoom.x-abs(vW.x));}',
    ' L+=mix(uGnd,uSky,up)*ao;L+=uFill*pow(max(dot(N,normalize(vec3(.35,.45,.85)))*.6+.4,0.),1.3)*ao;',
    ' vec3 sp=vec3(0.);float sh2=mix(160.,8.,ro),ks=(1.-ro)*.8;',
    ' {vec3 H=normalize(uSun+V);sp+=sunC*pow(max(dot(N,H),0.),sh2)*ks*sh*max(nl,0.)*2.;}',
    ' for(int i=0;i<6;i++){vec3 d=uPL[i].xyz-vW;float r2=dot(d,d);float a=uPL[i].w/(1.+r2*5.);if(a<.004)continue;d/=sqrt(r2);float k=max(dot(N,d)*.75+.25,0.);',
    '   L+=uPC[i]*a*k;sp+=uPC[i]*a*pow(max(dot(N,normalize(d+V)),0.),sh2)*ks;}',
    ' float ndv=max(dot(N,V),0.);vec3 R=reflect(-V,N);float fr=.04+.96*pow(1.-ndv,5.);',
    ' vec3 er=envS(R,ro*5.);',
    ' vec3 c=al*L*(1.-me)+sp*mix(vec3(1.),al*2.,me);c+=er*mix(vec3(fr*(1.-ro)),al*1.7*(.45+.55*fr),me);',
    ' c+=al*em;c=mix(c,uTint.rgb,uTint.a);',
    ' o=vec4(tone(c),1.);if(uFade<1.&&h1(vec3(gl_FragCoord.xy,7.))>uFade)discard;}'
  ].join('\n');
  var FS_SH = HEAD + 'in vec3 vW;void main(){}';

  /* ---- 透明なガラス（瓶など） ---- */
  var FS_GLASS = HEAD + COMMON + [
    'in vec3 vW,vN,vC;in vec4 vM;out vec4 o;uniform vec3 uEye,uSun,uSunC;',
    'void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<0.)N=-N;float n=max(dot(N,V),0.);float f=.04+.96*pow(1.-n,3.2);',
    ' vec3 c=envS(reflect(-V,N),1.)*f*1.15;c+=uSunC*pow(max(dot(N,normalize(uSun+V)),0.),220.)*2.5;',
    ' c+=envS(vec3(.3,.6,.7),2.)*pow(max(dot(N,normalize(normalize(vec3(-.5,.7,.6))+V)),0.),90.)*1.6;',
    ' float a=clamp(f*.55+vM.x,0.,1.);c+=vC*vM.x*(envS(-V,3.)+.12);o=vec4(tone(c),a);if(uEnc<.5)o.rgb*=min(1.,a+dot(c,vec3(.33)));}'
  ].join('\n');

  /* ---- 空 ---- */
  var VS_SKY = HEAD + 'out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.99999,1.);}';
  var FS_SKY = HEAD + NOISE + COMMON + [
    'in vec2 u;out vec4 o;uniform mat4 uIVP;uniform vec3 uA,uB,uEye;uniform float uMode,uT,uNight,uLod;',
    'void main(){vec4 a=uIVP*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);',
    ' if(uMode>1.5){vec3 c=vec3(0.);for(int i=0;i<8;i++){float f=float(i)*.785;vec3 j=vec3(cos(f),sin(f),cos(f*2.))*.045;c+=envS(normalize(d+j),uLod);}o=vec4(tone(c/8.),1.);return;}',
    ' float y=uMode>.5?u.y:d.y*.5+.5;vec3 c=mix(uB,uA,smoothstep(0.,1.,y));',
    ' vec3 q=d*42.;vec3 id=floor(q);float s=h1(id);if(s>mix(.965,.90,uNight)){float r=length(fract(q)-.5);c+=smoothstep(.16,.0,r)*(.5+.5*sin(uT*1.3+s*900.))*mix(.25,1.6,uNight)*vec3(1.,.95,.8);}',
    ' o=vec4(tone(c),1.);}'
  ].join('\n');

  /* ---- 光の粒 ---- */
  var VS_PT = HEAD + [
    'layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec4 aX;', // x: shape, rot, add
    'uniform mat4 uVP;uniform vec3 uR,uU;out vec2 u;out vec4 vC;flat out vec4 vX;',
    'void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;u=q;float c=cos(aX.y),s=sin(aX.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*aP.w;',
    ' vC=aC;vX=aX;gl_Position=uVP*vec4(aP.xyz+uR*q.x+uU*q.y,1.);}'
  ].join('\n');
  var FS_PT = HEAD + [
    'in vec2 u;in vec4 vC;flat in vec4 vX;out vec4 o;',
    'float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}',
    'void main(){int k=int(vX.x+.5);float a=0.;float r=length(u);vec3 c=vC.rgb;',
    ' if(k==0){a=pow(max(0.,1.-r),2.2);}',                                               /* ぼんやり */
    ' else if(k==1){a=max(0.,1.-r)*(.25*exp(-r*7.)+.9*(exp(-abs(u.x)*26.)+exp(-abs(u.y)*26.))*max(0.,1.-r*1.1))+exp(-r*16.);}', /* きらり */
    ' else if(k==2){vec2 p=u;p.x*=1.7;float d=length(p+vec2(0.,.1))-.55*(1.-.35*p.y);a=smoothstep(.06,-.06,d);c*=.8+.35*u.y+.1;}',  /* 花びら */
    ' else if(k==3){vec2 p=u*1.25;p.y-=.15;p.x=abs(p.x);float d=length(p-vec2(clamp(p.x,0.,.36),.12))-.4;float e=max(p.x*.8+(-p.y)*.72-.5,p.y-.15);a=smoothstep(.05,-.03,min(d,e));c*=.9+.2*u.y;}', /* ハート */
    ' else if(k==4){float d=min(length((u-vec2(-.2,-.5))*vec2(1.,1.3))-.24,seg(u,vec2(.0,-.45),vec2(.0,.6))-.055);d=min(d,seg(u,vec2(.0,.6),vec2(.42,.3))-.07);a=smoothstep(.05,-.02,d);}', /* 音符 */
    ' else if(k==5){float d=min(min(seg(u,vec2(-.5,.5),vec2(.5,.5)),seg(u,vec2(.5,.5),vec2(-.5,-.5))),seg(u,vec2(-.5,-.5),vec2(.5,-.5)))-.09;a=smoothstep(.05,-.02,d);}', /* Z */
    ' else if(k==6){a=smoothstep(1.,.92,r)*(.10+.75*smoothstep(.62,.96,r))+smoothstep(.2,.05,length(u-vec2(-.4,.42)));}', /* 泡 */
    ' else if(k==7){a=smoothstep(1.,.2,r)*.55;}',                                           /* 影・湯気 */
    ' else if(k==8){vec2 p=u;p.x*=2.2;float d=length(p)-.8*(1.-.3*abs(p.y));a=smoothstep(.06,-.04,d);c*=.75+.5*smoothstep(.0,.08,abs(u.x));}', /* 葉 */
    ' else if(k==9){float g=atan(u.y,u.x);float d=r-(.42+.3*cos(g*5.));a=smoothstep(.05,-.05,d);}', /* 星 */
    ' a*=vC.a;if(a<.003)discard;o=vec4(c*a,a*(1.-vX.z));}'
  ].join('\n');

  /* ---- なべの中のシロップ ---- */
  var FS_SYR = HEAD + NOISE + COMMON + [
    'in vec3 vW,vN,vC,vL;in vec4 vM;out vec4 o;uniform vec3 uEye,uSun,uSunC;uniform float uT;',
    'uniform vec3 uK[5];uniform int uKN;uniform float uAng,uMix,uHeat;uniform vec4 uSpoon;',
    'float H(vec2 p){float w=vn(vec3(p*7.,uT*.55))*.5;float d=length(p-uSpoon.xy);w+=uSpoon.z*sin(d*42.-uT*13.)*exp(-d*7.)*.55;w-=uSpoon.z*exp(-d*d*60.)*.8;return w;}',
    'void main(){vec2 p=vL.xz;float r=length(p);vec2 e=vec2(.012,0.);float h=H(p);',
    ' vec3 N=normalize(vec3((h-H(p+e.xy))*1.3,1.,(h-H(p+e.yx))*1.3)),V=normalize(uEye-vW);',
    ' float wind=uAng*(1.25-r*1.05);float cs=cos(wind),sn=sin(wind);vec2 q=mat2(cs,-sn,sn,cs)*p;',
    ' q+=.10*(vec2(vn(vec3(q*6.,1.)),vn(vec3(q*6.,5.)))-.5)*(1.+uMix);float a=atan(q.y,q.x)/6.2832+.5;',
    ' vec3 avg=vec3(0.),c=uK[0];float n=float(max(uKN,1));for(int i=0;i<5;i++)if(i<uKN)avg+=uK[i]/n;',
    ' if(uKN>1){float k=a*(n-1.)*2.;float f=fract(k),id=floor(k);int i0=1+int(mod(id,n-1.)),i1=1+int(mod(id+1.,n-1.));',
    '  vec3 band=mix(uK[i0],uK[i1],smoothstep(.35,.65,f));float line=smoothstep(.28,.02,abs(fract(k+.25)-.5)*(1.-uMix));c=mix(mix(uK[0],band,.86),uK[0],line*.55*(1.-uMix));c=mix(c,avg,smoothstep(.15,1.,uMix)*.93);}',
    ' vec3 deep=c*c;vec3 col=mix(deep,c,.55+.5*h);float nl=max(dot(N,uSun),0.);',
    ' col*=.55+.5*nl+.4*uHeat;col+=c*vec3(1.,.55,.2)*uHeat*(.22+.4*smoothstep(.6,.8,vn(vec3(p*9.,uT*.8))));',
    ' float bub=0.;vec2 g=p*16.;vec2 id=floor(g);float s=h1(vec3(id,floor(uT*.7+h1(vec3(id,2.)))));float ph=fract(uT*.7+h1(vec3(id,2.)));',
    ' if(s>.72){float d=length(fract(g)-.5)/(.12+.32*ph);bub=smoothstep(1.,.85,d)*(.15+.85*smoothstep(.55,.95,d))*(1.-smoothstep(.88,1.,ph));}col+=bub*.55*uHeat;',
    ' float f=.05+.95*pow(1.-max(dot(N,V),0.),4.);col+=envS(reflect(-V,N),.8)*f*.9;col+=uSunC*pow(max(dot(N,normalize(uSun+V)),0.),130.)*1.6;',
    ' col+=vec3(1.,.95,.8)*pow(max(dot(N,normalize(normalize(vec3(-.4,.9,.35))+V)),0.),160.)*1.1;',
    ' o=vec4(tone(col),1.);}'
  ].join('\n');

  /* ---- ガラス玉の飴 ----
     カメラを向いた板の上で、球を1本ずつ光線でたどる。
     なかの飾りは球の座標で持っているので、回すとちゃんと立体に見える。 */
  var VS_CD = HEAD + [
    'uniform mat4 uVP;uniform vec3 uC,uR,uU,uEye;uniform float uRad;out vec3 vW;',
    'void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float d=length(uEye-uC);float k=uRad*d/sqrt(max(d*d-uRad*uRad,.0001))*1.03;',
    ' vec3 f=normalize(uEye-uC);vec3 x=normalize(cross(uU,f)),y=cross(f,x);vW=uC+(x*q.x+y*q.y)*k;gl_Position=uVP*vec4(vW,1.);}'
  ].join('\n');
  function FS_CD(hq) {
    return HEAD + (hq ? '#define HQ\n#define STEPS 26\n' : '#define STEPS 7\n') + NOISE + COMMON + [
      'in vec3 vW;out vec4 o;uniform mat4 uInv,uModel,uVP;uniform vec3 uEye,uSun,uSunC,uAmb,uUp;uniform float uT,uAlpha;',
      'uniform vec3 uK1,uK2,uK3,uBody;uniform vec4 uL;',      /* uL: まざり具合, ねじれ, つや, たね */
      'uniform vec4 uF1,uF2,uF3,uF4;',                        /* 花 星 泡 葉 | 月 灯 乳 濃 | 熱 虹 幸 煙 | 夜 水 角 環 */
      'uniform vec3 uH;',                                     /* 赤熱, 砂糖のくもり, でこぼこ */
      'vec3 hue(float h){return .55+.45*cos(6.2832*(h+vec3(0.,.33,.67)));}',
      'vec3 toW(vec3 d){return normalize(mat3(uModel)*d);}',
      'float ht[8];vec4 hc[8];int hn=0;',
      'void hit(float t,vec4 c){if(hn<8&&t>0.&&c.a>.004){ht[hn]=t;hc[hn]=c;hn++;}}',
      'vec4 petals(vec3 p,float R,float n,float ph,vec3 c){float r=length(p.xz);float a=atan(p.z,p.x)+ph;float w=pow(abs(cos(a*n*.5)),.62);float e=R*(.30+.70*w);',
      ' float m=smoothstep(e,e-.035,r)*smoothstep(.02,.06,r);float v=.86+.14*cos(a*n*6.);return vec4(mix(c*.62,mix(c,vec3(1.),.35),smoothstep(.05,R,r))*v,m*.93);}',
      'float star(vec2 p,float R){float a=atan(p.y,p.x);float k=abs(fract(a/1.25664+.25)-.5)*2.;return smoothstep(.02,-.01,length(p)-R*(.42+.58*pow(1.-k,1.35)));}',
      'void main(){',
      ' vec3 ro=(uInv*vec4(uEye,1.)).xyz,rd=normalize((uInv*vec4(vW-uEye,0.)).xyz);float b=dot(ro,rd);vec3 cp=ro-rd*b;float dc=length(cp);',
      ' float px=fwidth(dc);float cov=1.-smoothstep(1.-px*1.5,1.,dc);if(cov<=0.)discard;',
      ' float t=-b-sqrt(max(1.-dc*dc,0.));vec3 P=ro+rd*t;vec3 n=normalize(P);',
      ' vec3 wP=(uModel*vec4(P,1.)).xyz;vec4 cl=uVP*vec4(wP,1.);gl_FragDepth=clamp(cl.z/cl.w*.5+.5,0.,1.);',
      ' vec3 g=n;float seed=uL.w;',
      '#ifdef HQ',
      /* 角ばったカット */
      ' if(uF4.z>.05){float bd=-1.,b2=-1.;vec3 bn=n;for(int i=0;i<34;i++){float y=1.-(float(i)+.5)/17.;float r=sqrt(1.-y*y),a=float(i)*2.39996+seed;vec3 q=vec3(cos(a)*r,y,sin(a)*r);float d=dot(n,q);if(d>bd){b2=bd;bd=d;bn=q;}else if(d>b2)b2=d;}',
      '  g=normalize(mix(n,bn,uF4.z*.62*smoothstep(0.,.02,bd-b2)));}',
      /* 磨きが浅いと、表面がすこし波うつ */
      ' float rough=(1.-uL.z)*.10+uH.z*.55;if(rough>.004){vec3 q=n*(uH.z>.1?2.6:5.)+seed;g=normalize(g+rough*(vec3(vn(q),vn(q+7.),vn(q+13.))-.5));}',
      '#endif',
      ' vec3 sun=normalize(mat3(uInv)*uSun);vec3 rr=refract(rd,g,1./1.42);if(dot(rr,rr)<.1)rr=rd;float tl=max(-2.*dot(n,rr),.02);',
      ' vec3 up=normalize(uUp);',
      /* ---- 中の飾り（面との交点） ---- */
      ' if(uF1.x>.05){for(int l=0;l<2;l++){float R=l==0?.62:.40;vec3 C=vec3(0.,.92+float(l)*.05,0.);vec3 q=n-C;float bb=dot(q,rr),cc=dot(q,q)-1.02;float h=bb*bb-cc;if(h>0.){h=sqrt(h);for(int s=-1;s<2;s+=2){float tt=-bb+float(s)*h;vec3 p=n+rr*tt;if(p.y<.3&&tt>0.&&tt<tl){vec4 c=petals(p,R*(.75+.25*uF1.x),5.,float(l)*.63+seed,l==0?uK2:mix(uK2,vec3(1.),.35));hit(tt,c);}}}}',
      '  vec3 q=n-vec3(0.,-.03,0.);float bb=dot(q,rr),h=bb*bb-dot(q,q)+.0121;if(h>0.)hit(-bb-sqrt(h),vec4(1.,.66,.12,1.));}',
      ' if(uF1.w>.05){for(int l=0;l<2;l++){float a=seed+float(l)*1.9;vec3 pn=vec3(cos(a),.12,sin(a));float dn=dot(rr,pn);float tt=-dot(n,pn)/dn;vec3 p=n+rr*tt;if(tt>0.&&tt<tl){vec2 q=vec2(dot(p,vec3(-sin(a),0.,cos(a))),p.y+.02);',
      '   float w=.27*pow(sin(clamp((q.y+.62)/1.24,0.,1.)*3.1416),.85)*(1.-.22*(q.y+.1));float ve=smoothstep(.75,1.,abs(sin((q.y-abs(q.x)*.9)*19.)));float m=smoothstep(w,w-.025,abs(q.x))*step(abs(q.y),.62);m=max(m,smoothstep(.022,.008,abs(q.x))*step(-.78,q.y)*step(q.y,.6));',
      '   vec3 c=mix(vec3(.10,.34,.10),vec3(.34,.62,.22),smoothstep(-.5,.6,q.y))*(.8+.5*smoothstep(.03,.0,abs(q.x))+.35*ve);hit(tt,vec4(c,m*.9));}}}',
      ' if(uF3.z>.05){vec3 pn=normalize(vec3(.25,.86,.42));float tt=-(dot(n,pn)-.05)/dot(rr,pn);vec3 p=n+rr*tt;if(tt>0.&&tt<tl){vec3 x=normalize(cross(pn,vec3(0.,0.,1.))),y=cross(pn,x);vec2 q=vec2(dot(p,x),dot(p,y));float a=atan(q.y,q.x);float k=floor(a/1.5708+.5)*1.5708;float cs=cos(k),sn=sin(k);vec2 h=vec2(q.x*cs+q.y*sn,abs(-q.x*sn+q.y*cs));',
      '   float d=min(length(h-vec2(.36,.115))-.15,max(h.y-h.x*.62,h.x-.36));float m=smoothstep(.015,-.01,d);vec3 c=mix(vec3(.10,.42,.13),vec3(.45,.78,.30),smoothstep(.1,.5,h.x))+.12*smoothstep(.02,.0,abs(h.x-.30-h.y*.4));hit(tt,vec4(c,m*.94));}}',
      ' if(uF2.x>.05){vec3 C=vec3(.10,.12,.0);vec3 q=n-C;float bb=dot(q,rr),h=bb*bb-dot(q,q)+.1156;if(h>0.){float tt=-bb-sqrt(h);vec3 m=normalize(q+rr*tt);float lit=smoothstep(-.25,.35,dot(m,normalize(vec3(-.75,.35,.35))));hit(tt,vec4(mix(vec3(.16,.17,.34),vec3(1.5,1.38,1.0)*(.9+.12*vn(m*4.+3.)),lit),.96));}}',
      ' if(uF1.y>.05){for(int l=0;l<2;l++){float a=seed*2.+float(l)*1.5708;vec3 pn=vec3(cos(a),0.,sin(a));float tt=-dot(n,pn)/dot(rr,pn);vec3 p=n+rr*tt;if(tt>0.&&tt<tl){vec2 q=vec2(dot(p,vec3(-sin(a),0.,cos(a))),p.y);float m=star(q,.44);hit(tt,vec4(vec3(1.25,.92,.38)*(.65+.8*pow(abs(dot(rr,pn)),2.)),m*.95));}}}',
      ' if(uF4.w>.05){vec3 pn=normalize(vec3(.28,.9,.2));float tt=-dot(n,pn)/dot(rr,pn);vec3 p=n+rr*tt;float r=length(p);if(tt>0.&&tt<tl){float m=smoothstep(.02,.0,abs(r-.60)-.075)*(.55+.45*vn(vec3(r*60.,1.,2.)));hit(tt,vec4(mix(uK3,vec3(1.,.85,.5),.5)*1.15,m*.85));}',
      '  if(uF2.x+uF1.x+uF1.y+uF3.z<.05){float bb=dot(n,rr),h=bb*bb-1.+.0676;if(h>0.){vec3 m=normalize(n+rr*(-bb-sqrt(h)));hit(-bb-sqrt(h),vec4(mix(uK2,uK3,smoothstep(.35,.65,vn(m*2.4+seed)))*(.55+.75*max(dot(m,sun),0.)),.96));}}}',
      ' float wt=-1.;if(uF4.y>.05){float dn=dot(rr,up);float lv=-.12+.012*sin(uT*2.);float tt=(lv-dot(n,up))/dn;vec3 p=n+rr*tt;if(tt>0.&&tt<tl){float w=vn(vec3(p.x*7.+uT*.6,p.z*7.,uT*.5));hit(tt,vec4(vec3(.65,.92,1.)*(.35+.9*smoothstep(.62,.78,w)),.20+.3*smoothstep(.62,.78,w)));}}',
      /* ---- 光線にそって、色の帯ともやを積む ---- */
      ' vec3 T=vec3(1.),L=vec3(0.);float ds=tl/float(STEPS);float mx=uL.x;vec3 avg=(uK1+uK2+uK3)/3.;',
      ' float jit=h1(vec3(gl_FragCoord.xy,3.));',
      ' vec3 il=uAmb*1.05;',
      ' for(int i=0;i<STEPS;i++){float t0=float(i)*ds,t1=t0+ds;vec3 p=n+rr*(t0+ds*(.25+.5*jit));float r=length(p);',
      '  for(int k=0;k<8;k++){if(k>=hn)break;if(ht[k]>t0&&ht[k]<=t1){vec4 c=hc[k];vec3 lit=c.rgb*(il*1.15+uSunC*(.28+.25*max(dot(p,sun),0.)));L+=T*lit*c.a;T*=1.-c.a;}}',
      '  float tw=uL.y*(p.y*1.7+r*.5)+seed;float cs=cos(tw),sn=sin(tw);vec3 q=vec3(p.x*cs-p.z*sn,p.y,p.x*sn+p.z*cs);',
      '  float w1=vn(q*2.3+seed*3.);q.xz+=(w1-.5)*.34*(.4+mx);float a=atan(q.z,q.x);float rx=length(q.xz);',
      '  float band=sin(a*1.5+w1*2.*mx);float wd=mix(.16,1.1,mx*mx);float de=smoothstep(wd,wd*.25,abs(band)*(rx+.12))*smoothstep(.92,.72,r)*mix(1.,.45,mx);',
      '  float sec=fract(a/6.2832+.5+w1*.12*mx)*3.;vec3 kc=sec<1.?uK1:sec<2.?uK2:uK3;kc=mix(kc,avg,mx*mx*.75);',
      '  float dens=de*mix(9.,3.6,mx);vec3 cc=kc;',
      '  if(uF3.y>.05){float ir=uF3.y;cc=mix(cc,hue(a/6.2832+p.y*.45+r*.4),ir*.8);dens+=ir*.45*smoothstep(.95,.5,r);}',
      '  if(uF2.z>.02){float m=uF2.z*(.45+.9*vn(p*2.1+seed))*smoothstep(1.,.75,r);cc=mix(cc,mix(uK1,vec3(1.,.96,.90),.78),m/(m+dens*.35+.05));dens+=m*1.9;}',
      '  if(uF2.w>.05){float s=smoothstep(.35,.75,vn(vec3(p.xz*1.2,p.y*6.+w1*2.)));cc=mix(cc,uK3*.55,s*uF2.w*.6);dens+=s*uF2.w*1.1;}',
      '  if(uF4.x>.05){float s=smoothstep(.35,-.75,dot(p,up)+.35*(w1-.5));cc=mix(cc,vec3(.13,.14,.42),s*uF4.x*.85);dens+=s*uF4.x*1.5;}',
      '  if(uF3.w>.05){float s=smoothstep(.52,.72,vn(p*vec3(3.,1.7,3.)+vec3(0.,-uT*.12,seed)));cc=mix(cc,vec3(1.,.90,.74),s*uF3.w);dens+=s*uF3.w*1.6*smoothstep(.95,.6,r);}',
      '  if(uF4.y>.05&&dot(p,up)<-.12){cc=mix(cc,vec3(.25,.62,.85),.55*uF4.y);dens+=.55*uF4.y;}',
      '  vec3 emi=vec3(0.);if(uF3.x>.05){float s=vn(p*3.1+vec3(0.,-uT*.35,seed));emi+=vec3(1.,.34,.07)*smoothstep(.5,.85,s)*smoothstep(.85,.2,r)*uF3.x*2.6;}',
      '  if(uH.x>.01){emi+=vec3(1.,.36,.07)*uH.x*2.6*(1.15-r*.6);}',
      '  float al=1.-exp(-dens*ds);float ph=.42+.75*pow(max(dot(p,sun)*.5+.5,0.),2.);L+=T*(cc*(il+uSunC*ph*.42)*al+emi*ds);T*=1.-al;T*=exp(-(1.-uBody)*ds*1.15);}',
      /* ---- 泡・きらめき・灯り ---- */
      ' vec3 ov=vec3(0.);',
      ' if(uF2.y>.05){float d=length(n-rr*dot(n,rr));ov+=mix(vec3(1.,.82,.42),uK2,.25)*(exp(-d*d*14.)*1.5+exp(-d*d*2.2)*.42)*uF2.y*(.86+.14*sin(uT*1.6+seed));}',
      '#ifdef HQ',
      ' if(uF1.z>.02){for(int i=0;i<16;i++){float f=float(i)+seed*7.;if(float(i)>=uF1.z*16.)break;vec3 C=normalize(vec3(h11(f),h11(f+31.),h11(f+57.))-.5)*(.18+.58*h11(f+83.));C.y=mod(C.y+1.+uT*.018*(.5+h11(f+9.)),1.6)-.8;if(dot(C,C)>.74)continue;float R=.022+.05*pow(h11(f+11.),2.);vec3 q=n-C;float bb=dot(q,rr);float d=length(q-rr*bb)/R;',
      '   if(d<1.){vec3 bn=normalize(q-rr*(bb+sqrt(1.-d*d)*R));ov+=(smoothstep(.5,1.,d)*.55*(il+.35*uSunC)+pow(max(dot(bn,normalize(sun-rr)),0.),26.)*2.2+.05);T*=1.-.25*smoothstep(.6,.95,d);}}}',
      ' float gl=uF1.y*1.2+uF4.x*.55;if(gl>.05){for(int i=0;i<34;i++){float f=float(i)*1.7+seed*3.;if(float(i)>gl*30.)break;vec3 C=normalize(vec3(h11(f+2.),h11(f+41.),h11(f+67.))-.5)*pow(h11(f+93.),.5)*.86;vec3 q=n-C;float d=length(q-rr*dot(q,rr));vec3 gn=normalize(vec3(h11(f+5.),h11(f+15.),h11(f+25.))-.5);',
      '   float fl=pow(abs(dot(gn,normalize(sun-rr))),18.)*3.+.35+.35*sin(uT*1.7+f*9.);ov+=mix(vec3(1.,.9,.6),hue(h11(f+77.)),uF3.y*.7+.15)*smoothstep(.024,.004,d)*max(fl,0.)*1.5;}}',
      '#endif',
      /* ---- 向こう側へ ---- */
      ' vec3 Q=n+rr*tl;vec3 qn=normalize(Q);vec3 bg;float lod=.4+(1.-uL.z)*1.6+uH.z*2.;',
      '#ifdef HQ',
      ' vec3 r1=refract(rr,-qn,1.40),r2=refract(rr,-qn,1.425),r3=refract(rr,-qn,1.45);vec3 rf=reflect(rr,-qn);',
      ' if(dot(r1,r1)<.1)r1=rf;if(dot(r2,r2)<.1)r2=rf;if(dot(r3,r3)<.1)r3=rf;bg=vec3(envS(toW(r1),lod).r,envS(toW(r2),lod).g,envS(toW(r3),lod).b);',
      '#else',
      ' vec3 r2=refract(rr,-qn,1.42);if(dot(r2,r2)<.1)r2=reflect(rr,-qn);bg=envS(toW(r2),1.5);',
      '#endif',
      /* 光があたった反対側に、明るい集光 */
      ' float cau=pow(max(dot(qn,-sun),0.),5.);L+=T*mix(uBody,avg,.5)*uSunC*cau*.85;',
      ' vec3 c=L+T*bg*1.02+ov*(.45+.55*T);',
      ' vec3 wn=normalize(transpose(mat3(uInv))*g),wd=normalize(vW-uEye);float fr=.035+.965*pow(1.-max(-dot(wn,wd),0.),4.6);vec3 rfl=reflect(wd,wn);',
      ' vec3 re=envS(rfl,lod*.6);if(uF3.y>.05)re*=mix(vec3(1.),hue(dot(wn,wd)*1.6)*1.7,uF3.y*.8);',
      ' c=mix(c,re*1.1,fr);c+=uSunC*pow(max(dot(rfl,uSun),0.),420.*(.25+.75*uL.z))*4.;',
      ' c+=(uAmb+.25)*pow(max(dot(rfl,normalize(vec3(-.42,.78,.46))),0.),340.)*2.6;',
      ' if(uH.y>.01){float fz=vn(n*16.)*.5+vn(n*41.)*.5;c=mix(c,(uAmb*1.1+uSunC*.3*max(dot(wn,uSun),0.)+.08)*(.75+.5*fz),uH.y*(.82+.18*fz));}',
      ' cov*=uAlpha;o=vec4(tone(c)*cov,cov);}'
    ].join('\n');
  }

  /* ==================================================== 本体 */
  function create(canvas) {
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    var P = {};
    function sh(type, src, nm) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        var log = gl.getShaderInfoLog(s); console.error('shader ' + nm + ': ' + log); throw new Error('shader ' + nm + ': ' + log);
      }
      return s;
    }
    function prog(nm, vs, fs) {
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs, nm + '.vs')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs, nm + '.fs'));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link ' + nm + ': ' + gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = { l: gl.getUniformLocation(p, a.name), t: a.type }; }
      P[nm] = { p: p, u: u };
    }
    prog('std', VS, FS); prog('shadow', VS, FS_SH); prog('glass', VS, FS_GLASS); prog('syrup', VS, FS_SYR);
    prog('sky', VS_SKY, FS_SKY); prog('pt', VS_PT, FS_PT); prog('cdH', VS_CD, FS_CD(true)); prog('cdL', VS_CD, FS_CD(false));

    var curP = null;
    function use(nm) { curP = P[nm]; gl.useProgram(curP.p); return curP; }
    function set(k, v) {
      var u = curP.u[k]; if (!u || v === undefined) return;
      switch (u.t) {
        case gl.FLOAT: v.length === undefined ? gl.uniform1f(u.l, v) : gl.uniform1fv(u.l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break;
        default: gl.uniform1i(u.l, v);
      }
    }
    function setAll(o) { for (var k in o) set(k, o[k]); }

    function mesh(geo) {
      var m = { n: geo.i.length, vao: gl.createVertexArray(), bufs: [gl.createBuffer(), gl.createBuffer()] };
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.v), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 4, 9], [4, 1, 13]].forEach(function (a) {
        gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, STRIDE * 4, a[2] * 4);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bufs[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(geo.i), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return m;
    }
    function freeMesh(m) { if (!m) return; gl.deleteVertexArray(m.vao); m.bufs.forEach(function (b) { gl.deleteBuffer(b); }); }
    function drawMesh(m) { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }

    /* 影 */
    var SH = 2048, shTex = gl.createTexture(), shFB = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH, SH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
     [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFB);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

    /* 映りこみ用の箱 */
    var CS = 256;
    function cube(size) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(size) + 1, gl.RGBA8, size, size);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }
    var dummy = cube(1);
    for (var f0 = 0; f0 < 6; f0++) gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f0, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([70, 68, 66, 255]));
    var cuFB = gl.createFramebuffer(), cuRB = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, cuRB); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, CS, CS);

    /* 小さな絵（アイコン）用 */
    var TH = 256, thFB = gl.createFramebuffer(), thT = gl.createTexture(), thRB = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, thT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, TH, TH);
    gl.bindRenderbuffer(gl.RENDERBUFFER, thRB); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, TH, TH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, thFB);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, thT, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, thRB);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    var noVAO = gl.createVertexArray();
    /* 光の粒 */
    var MAXP = 700, pData = new Float32Array(MAXP * 12), pBuf = gl.createBuffer(), pVAO = gl.createVertexArray();
    gl.bindVertexArray(pVAO); gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferData(gl.ARRAY_BUFFER, pData.byteLength, gl.DYNAMIC_DRAW);
    for (var a0 = 0; a0 < 3; a0++) { gl.enableVertexAttribArray(a0); gl.vertexAttribPointer(a0, 4, gl.FLOAT, false, 48, a0 * 16); gl.vertexAttribDivisor(a0, 1); }
    gl.bindVertexArray(null);

    function bindTex(env) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, env || dummy);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.activeTexture(gl.TEXTURE0);
    }

    /* 場面 sc = { light:{...}, items:[{mesh,m,kind,tint,fade,cast}], candies:[...], parts:[...], env } */
    function lightU(sc) {
      var L = sc.light, pl = new Float32Array(24), pc = new Float32Array(18), ge = new Float32Array(24), gc = new Float32Array(18);
      (L.points || []).slice(0, 6).forEach(function (q, i) { pl.set([q.p[0], q.p[1], q.p[2], q.i], i * 4); pc.set(q.c, i * 3); });
      var gs = (sc.gems || []).slice(0, 6); gs.forEach(function (q, i) { ge.set([q.p[0], q.p[1], q.p[2], q.r], i * 4); gc.set(q.c, i * 3); });
      return { uSun: L.sun, uSunC: L.sunC, uSky: L.sky, uGnd: L.gnd, uFill: L.fill, uPL: pl, uPC: pc, uGem: ge, uGemC: gc, uGemN: gs.length,
        uRoom: L.room || [0, 0, 0, 0], uStain: L.stain ? 1 : 0, uExp: L.exp || 1.25, uT: sc.t || 0, uShOn: L.noShadow ? 0 : 1, uAmb: L.amb };
    }
    function shadowPass(sc) {
      var L = sc.light, c = L.shC || [0, .8, 0], s = L.shS || 3.4;
      var eye = V.add(c, V.mul(L.sun, 8)), vp = M.mul(M.ortho(s, .5, 18), M.look(eye, c, [0, 1, 0.01]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.viewport(0, 0, SH, SH); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      use('shadow'); set('uVP', vp); set('uT', sc.t || 0);
      sc.items.forEach(function (it) { if (it.kind || it.cast === false || it.envOnly) return; set('uModel', it.m); drawMesh(it.mesh); });
      gl.disable(gl.POLYGON_OFFSET_FILL);
      sc.shVP = vp;
    }
    var DEF_TINT = [0, 0, 0, 0];
    function pass(sc, cam, o) {
      var lu = lightU(sc), enc = o.enc ? 1 : 0;
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      bindTex(o.env);
      if (sc.sky && !o.noSky) {
        use('sky'); setAll({ uIVP: M.inv(cam.vp), uEye: cam.eye, uA: sc.sky.a, uB: sc.sky.b, uMode: o.enc ? 0 : sc.sky.mode, uT: sc.t || 0, uNight: sc.sky.night ? 1 : 0, uLod: sc.sky.lod || 3, uEnv: 0, uEnc: enc, uExp: lu.uExp });
        gl.depthMask(false); gl.bindVertexArray(noVAO); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
      }
      use('std'); setAll(lu); setAll({ uVP: cam.vp, uEye: cam.eye, uSM: sc.shVP || M.id(), uEnv: 0, uSh: 1, uEnc: enc });
      sc.items.forEach(function (it) {
        if (it.kind || (o.enc ? it.noEnv : it.envOnly)) return;
        set('uModel', it.m); set('uTint', it.tint || DEF_TINT); set('uFade', it.fade === undefined ? 1 : it.fade); drawMesh(it.mesh);
      });
      sc.items.forEach(function (it) {
        if (it.kind !== 'syrup') return;
        use('syrup'); setAll(lu); setAll(it.u); setAll({ uVP: cam.vp, uEye: cam.eye, uModel: it.m, uEnv: 0, uEnc: enc }); drawMesh(it.mesh);
      });
      if (o.enc) return;
      /* 床の影・湯気などの前に、ガラス玉 */
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (sc.decals && sc.decals.length) { gl.depthMask(false); parts(sc.decals, cam, true); gl.depthMask(true); }
      var cds = (sc.candies || []).slice().sort(function (a, b) { return V.len(V.sub(b.p, cam.eye)) - V.len(V.sub(a.p, cam.eye)); });
      ['cdL', 'cdH'].forEach(function (nm) {
        var first = true;
        cds.forEach(function (c) {
          if ((c.hq ? 'cdH' : 'cdL') !== nm) return;
          if (first) { use(nm); setAll(lu); setAll({ uVP: cam.vp, uEye: cam.eye, uU: cam.up, uEnv: 0, uEnc: 0 }); gl.bindVertexArray(noVAO); first = false; }
          var s = c.sc || [1, 1, 1], mm = M.mul(M.trans(c.p[0], c.p[1], c.p[2]), M.mul(c.pre || M.id(), M.mul(c.q || M.id(), M.scale(c.r * s[0], c.r * s[1], c.r * s[2]))));
          var iv = M.inv(mm);
          bindTex(c.env || o.env);
          setAll(c.u); setAll({ uModel: mm, uInv: iv, uC: c.p, uRad: c.r * Math.max(s[0], s[1], s[2]), uUp: V.norm(M.dir(iv, [0, 1, 0])), uAlpha: c.alpha === undefined ? 1 : c.alpha, uH: c.h || [0, 0, 0] });
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        });
      });
      bindTex(o.env);
      /* 瓶・ガラス板 */
      gl.depthMask(false); gl.enable(gl.CULL_FACE);
      var gls = sc.items.filter(function (it) { return it.kind === 'glass'; });
      if (gls.length) {
        use('glass'); setAll(lu); setAll({ uVP: cam.vp, uEye: cam.eye, uEnv: 0, uEnc: 0 });
        [gl.FRONT, gl.BACK].forEach(function (f) { gl.cullFace(f); gls.forEach(function (it) { set('uModel', it.m); drawMesh(it.mesh); }); });
      }
      gl.disable(gl.CULL_FACE);
      if (sc.parts && sc.parts.length) parts(sc.parts, cam);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    /* 粒 = {p,s,c:[r,g,b],a,k,rot,add} */
    function parts(list, cam, flat) {
      var n = Math.min(list.length, MAXP);
      for (var i = 0; i < n; i++) { var q = list[i]; pData.set([q.p[0], q.p[1], q.p[2], q.s, q.c[0], q.c[1], q.c[2], q.a === undefined ? 1 : q.a, q.k || 0, q.rot || 0, q.add === undefined ? 1 : q.add, 0], i * 12); }
      use('pt'); set('uVP', cam.vp); set('uR', flat ? [1, 0, 0] : cam.right); set('uU', flat ? [0, 0, -1] : cam.up);
      gl.bindVertexArray(pVAO); gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pData.subarray(0, n * 12));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    function camera(eye, target, fov, asp, shift, near, far) {
      var v = M.look(eye, target, [0, 1, 0]), pr = M.persp(fov, asp, near || .05, far || 40);
      if (shift) { pr[8] = shift[0]; pr[9] = shift[1]; }
      return { eye: eye, vp: M.mul(pr, v), right: [v[0], v[4], v[8]], up: [v[1], v[5], v[9]], fwd: [-v[2], -v[6], -v[10]] };
    }
    function capture(sc, at, old) {
      var t = old || cube(CS);
      shadowPass(sc);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cuFB);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, cuRB);
      var F = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
      gl.viewport(0, 0, CS, CS);
      F.forEach(function (f, i) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        pass(sc, { eye: at, vp: M.mul(M.persp(Math.PI / 2, 1, .04, 40), M.look(at, V.add(at, f[0]), f[1])), up: f[1] }, { enc: 1, env: null });
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      return t;
    }
    function render(sc, cam, w, h) {
      if (!sc.light.noShadow) shadowPass(sc);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      pass(sc, cam, { env: sc.env });
    }
    var thCv = document.createElement('canvas'), thC2 = document.createElement('canvas'); thCv.width = thCv.height = TH;
    function thumb(sc, cam, size) {
      if (!sc.light.noShadow) shadowPass(sc);
      gl.bindFramebuffer(gl.FRAMEBUFFER, thFB); gl.viewport(0, 0, TH, TH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      pass(sc, cam, { env: sc.env, noSky: true });
      var px = new Uint8Array(TH * TH * 4); gl.readPixels(0, 0, TH, TH, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      var im = new ImageData(TH, TH);
      for (var y = 0; y < TH; y++) for (var x = 0; x < TH; x++) {
        var s = ((TH - 1 - y) * TH + x) * 4, d = (y * TH + x) * 4, a = px[s + 3];
        if (!a) continue; var k = 255 / a;
        im.data[d] = px[s] * k; im.data[d + 1] = px[s + 1] * k; im.data[d + 2] = px[s + 2] * k; im.data[d + 3] = a;
      }
      thCv.getContext('2d').putImageData(im, 0, 0);
      size = size || 128; thC2.width = thC2.height = size; var c = thC2.getContext('2d'); c.clearRect(0, 0, size, size); c.imageSmoothingQuality = 'high'; c.drawImage(thCv, 0, 0, size, size);
      return thC2.toDataURL('image/png');
    }
    return { gl: gl, mesh: mesh, freeMesh: freeMesh, render: render, capture: capture, camera: camera, thumb: thumb };
  }

  global.G3 = { M: M, V: V, Geo: Geo, create: create };
})(window);
