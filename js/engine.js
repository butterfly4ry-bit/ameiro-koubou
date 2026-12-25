/* ============================================================
   engine.js — 飴のつくりかたと、お客さんの心
   ============================================================ */
(function (global) {
  'use strict';
  var T = DATA.TRAITS, MAT = DATA.MAT;
  var SAVE_KEY = 'ameiro_save_v1';

  /* -------------------------------------------------- 状態 */
  var S = null;

  function freshState() {
    return {
      ver: 1,
      shopName: 'あめいろ工房',
      gold: 120,
      day: 1,
      actions: 3,
      mats: { sugar: 3, lemon: 2, mint: 2, fieldberry: 1 },
      stock: {},                 // key -> 個数
      recipes: {},               // key -> {name, known:[], sold, pmin, pmax, day}
      seenMat: { sugar: 1, lemon: 1, mint: 1, fieldberry: 1 },
      quests: {},                // id -> 'open' | 'done'
      upgrades: {},
      owned: { w_plain: 1, f_plank: 1, v_plain: 1, s_jars: 1, c_wood: 1, p_none: 1 },
      decor: { wall: 'w_plain', floor: 'f_plank', window: 'v_plain', shelf: 's_jars', counter: 'c_wood', corner: 'p_none' },
      market: null,
      metCust: {},
      looks: {},                 // key -> いちばん新しい仕上がり {mix, twist, gloss, stars}
      display: [null, null, null, null, null],   // 窓辺に飾った飴 {key, look}
      opt: { snd: 1, bgm: 1 },
      totalEarned: 0,
      totalSold: 0
    };
  }

  function state() { return S; }
  function setState(v) { S = v; }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); return true; }
    catch (e) { return false; }
  }
  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      var o = JSON.parse(raw);
      if (!o || !o.ver) return false;
      var f = freshState();
      Object.keys(f).forEach(function (k) { if (!(k in o)) o[k] = f[k]; });
      S = o; return true;
    } catch (e) { return false; }
  }
  function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
  function exportSave() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
  function importSave(txt) {
    try {
      var o = JSON.parse(decodeURIComponent(escape(atob(txt.trim()))));
      if (!o || !o.ver) return false;
      var f = freshState(); Object.keys(f).forEach(function (k) { if (!(k in o)) o[k] = f[k]; });
      S = o; save(); return true;
    } catch (e) { return false; }
  }

  /* -------------------------------------------------- 飴の生成 */
  var PREFIX = {
    sparkle: 'きらめく', rainbow: 'にじいろの', moonlit: '月あかりの', glow: 'ともしびの',
    sleepy: 'まどろみの', calm: 'しずかな', cheer: 'げんきの', warm: 'ぽかぽかの',
    lucky: 'しあわせの', clear: 'すきとおる', pale: 'やわらかな', vivid: 'あざやかな',
    memory: 'なつかしい', quiet: 'しずけさの', clearmind: 'すずやかな'
  };
  var CAT_ORDER = ['taste', 'aroma', 'look', 'texture', 'magic'];

  function keyOf(matIds) { return matIds.slice().sort().join('+'); }

  var candyCache = {};
  function makeCandy(key) {
    if (candyCache[key]) return candyCache[key];
    var ids = key.split('+').filter(Boolean);
    var mats = ids.map(function (i) { return MAT[i]; }).filter(Boolean);
    var w = {}, i;

    mats.forEach(function (m) {
      Object.keys(m.traits).forEach(function (t) { w[t] = (w[t] || 0) + m.traits[t]; });
    });

    /* 組み合わせの秘密 */
    var hits = [];
    DATA.COMBOS.forEach(function (c) {
      var ok = c.need.every(function (n) { return ids.indexOf(n) >= 0; });
      if (ok) {
        hits.push(c);
        Object.keys(c.add).forEach(function (t) { w[t] = (w[t] || 0) + c.add[t]; });
      }
    });

    /* 甘味がないと固まらない → 苦みが出る */
    var hasSweet = mats.some(function (m) { return m.sweetener; });
    if (!hasSweet) { w.bitter = (w.bitter || 0) + 2; w.sweet = Math.max(0, (w.sweet || 0) - 2); }

    /* 複雑さ */
    var cats = {};
    Object.keys(w).forEach(function (t) { if (w[t] >= 2 && T[t]) cats[T[t].cat] = 1; });
    if (mats.length >= 3 && Object.keys(cats).length >= 5) w.complex = (w.complex || 0) + 3;
    if (mats.length >= 4 && Object.keys(cats).length >= 4) w.complex = (w.complex || 0) + 3;

    /* 特徴の確定 */
    var list = Object.keys(w).filter(function (t) { return T[t] && w[t] >= 2; });
    list.sort(function (a, b) {
      if (w[b] !== w[a]) return w[b] - w[a];
      return CAT_ORDER.indexOf(T[a].cat) - CAT_ORDER.indexOf(T[b].cat);
    });
    if (!list.length) list = Object.keys(w).filter(function (t) { return T[t]; }).slice(0, 2);
    list = list.slice(0, 6);

    /* 名前 */
    var name = null;
    if (hits.length) {
      hits.sort(function (a, b) { return b.need.length - a.need.length; });
      name = hits[0].name;
      if (hits.length > 1 && mats.length > hits[0].need.length) {
        /* 秘密が複数重なった飴には、さらに一言のる */
        name = hits[0].name;
      }
    }
    if (!name) {
      var lead = mats.slice().sort(function (a, b) {
        var sa = (a.sweetener ? -6 : 0) + a.rarity * 2 + tsum(a);
        var sb = (b.sweetener ? -6 : 0) + b.rarity * 2 + tsum(b);
        return sb - sa;
      });
      var pick = lead.filter(function (m) { return !m.sweetener; });
      if (!pick.length) pick = lead;
      if (pick.length === 1) name = pick[0].name + '飴';
      else name = pick[0].name + 'と' + pick[1].name + 'の飴';
      var pf = null, best = 0;
      list.forEach(function (t) {
        if (PREFIX[t] && w[t] >= 4 && w[t] > best) { best = w[t]; pf = PREFIX[t]; }
      });
      if (pf) name = pf + name;
    }

    /* 色とかたち */
    var nonSweet = mats.filter(function (m) { return !m.sweetener; });
    var base = nonSweet.length ? nonSweet : mats;
    var c1 = PX.mixMany(base.map(function (m) { return m.c.main; }));
    var c2 = base.length > 1 ? base[base.length - 1].c.main : (base[0].c.accent || PX.shade(base[0].c.dark, -.05));
    if (c2 === c1) c2 = PX.shade(c1, -.3);
    if (w.pale >= 2) c1 = PX.mix(c1, '#fff8ee', .32);
    if (w.clear >= 3) c1 = PX.mix(c1, '#ffffff', .22);
    if (w.moonlit >= 2) c1 = PX.mix(c1, '#eef0ff', .28);
    if (w.vivid >= 2) c1 = PX.mix(c1, base[0].c.main, .45);
    if (w.rich >= 3 || w.deep >= 4) c1 = PX.shade(c1, -.12);

    var form = 'round';
    if ((w.sparkle || 0) >= 4 || (w.rainbow || 0) >= 3) form = 'star';
    else if ((w.clear || 0) >= 3 || (w.water || 0) >= 3) form = 'drop';
    else if ((w.crunch || 0) >= 3) form = 'cube';
    else if ((w.floral || 0) >= 3) form = 'flower';

    var pattern = 'plain';
    if ((w.rainbow || 0) >= 2) pattern = 'swirl';
    else if ((w.fizzy || 0) >= 2) pattern = 'stripe';
    else if ((w.sparkle || 0) >= 2) pattern = 'dots';
    else if ((w.aftertaste || 0) >= 3) pattern = 'ring';
    else if (mats.length >= 3) pattern = 'swirl';
    else if (mats.length === 2) pattern = 'half';

    /* 値打ち */
    var rarityScore = 0, cost = 0;
    mats.forEach(function (m) { rarityScore += m.rarity; cost += (m.price || (m.rarity * 9)); });
    var magicN = list.filter(function (t) { return T[t].cat === 'magic'; }).length;
    var value = 6 + rarityScore * 3.5 + cost * .3 + list.length * 3 + magicN * 6 + hits.length * 7;
    var pmin = Math.max(8, Math.round(value * .72 / 5) * 5);
    var pmax = Math.max(pmin + 10, Math.round(value * 1.34 / 5) * 5);

    var cd = {
      key: key, mats: ids, name: name, traits: list, weights: w,
      color1: c1, color2: c2, form: form, pattern: pattern,
      glow: (w.glow || 0) >= 3, sparkleLook: (w.sparkle || 0) >= 3,
      pmin: pmin, pmax: pmax, rarityScore: rarityScore, combos: hits.length, magicN: magicN
    };
    candyCache[key] = cd;
    return cd;
  }
  function tsum(m) { var s = 0; Object.keys(m.traits).forEach(function (k) { s += m.traits[k]; }); return s; }

  /* -------------------------------------------------- レシピ帳 */
  function recipeOf(key) { return S.recipes[key]; }
  function registerRecipe(key) {
    var cd = makeCandy(key);
    if (S.recipes[key]) return { rec: S.recipes[key], isNew: false };
    var name = cd.name, n = 2;
    var taken = function (nm) {
      return Object.keys(S.recipes).some(function (k) { return S.recipes[k].name === nm; });
    };
    while (taken(name)) { name = cd.name + '・' + '二三四五六七八九十'[Math.min(n - 2, 8)] + '番'; n++; }
    S.recipes[key] = { name: name, known: [], sold: 0, pmin: 0, pmax: 0, day: S.day, priceKnown: false };
    return { rec: S.recipes[key], isNew: true };
  }
  function displayName(key) {
    var r = S.recipes[key];
    return r ? r.name : makeCandy(key).name;
  }

  /* -------------------------------------------------- つくる */
  function potCapacity() { return S.upgrades.bigpot ? 4 : 3; }
  function batchSize() { return S.upgrades.kiln ? 5 : 3; }

  function cook(rawIds, look) {
    var matIds = [];
    (rawIds || []).forEach(function (id) { if (matIds.indexOf(id) < 0) matIds.push(id); });
    if (!matIds.length) return { ok: false, msg: '素材を入れてください。' };
    var need = {};
    matIds.forEach(function (id) { need[id] = (need[id] || 0) + 1; });
    var lack = Object.keys(need).filter(function (id) { return (S.mats[id] || 0) < need[id]; });
    if (lack.length) return { ok: false, msg: '素材がたりません。' };
    Object.keys(need).forEach(function (id) {
      S.mats[id] -= need[id];
      if (S.mats[id] <= 0) delete S.mats[id];
    });
    var key = keyOf(matIds);
    var reg = registerRecipe(key);
    var n = batchSize();
    S.stock[key] = (S.stock[key] || 0) + n;
    if (look) S.looks[key] = look;
    return { ok: true, key: key, count: n, isNew: reg.isNew, candy: makeCandy(key) };
  }

  /* -------------------------------------------------- 探索 */
  function exploreAt(placeId) {
    var pool = DATA.MATERIALS.filter(function (m) { return m.places.indexOf(placeId) >= 0; });
    if (!pool.length) return [];
    var got = [], n = 2 + (Math.random() < .55 ? 1 : 0) + (Math.random() < .22 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var weighted = [];
      pool.forEach(function (m) {
        var wt = m.rarity === 1 ? 6 : (m.rarity === 2 ? 3 : 1);
        for (var k = 0; k < wt; k++) weighted.push(m);
      });
      var m2 = weighted[Math.floor(Math.random() * weighted.length)];
      got.push(m2.id);
      S.mats[m2.id] = (S.mats[m2.id] || 0) + 1;
    }
    var news = [];
    got.forEach(function (id) { if (!S.seenMat[id]) { S.seenMat[id] = 1; news.push(id); } });
    S.actions--;
    return { got: got, news: news };
  }

  /* -------------------------------------------------- 商店 */
  function rollMarket() {
    var staples = DATA.MATERIALS.filter(function (m) { return m.staple; }).map(function (m) { return m.id; });
    var others = DATA.MATERIALS.filter(function (m) {
      return m.price && !m.staple && (!m.places.length || m.places.indexOf('town') >= 0 || S.day >= 4);
    });
    var pick = [];
    var pool = others.slice();
    var count = Math.min(3, pool.length);
    for (var i = 0; i < count; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      pick.push(pool[idx].id); pool.splice(idx, 1);
    }
    S.market = { day: S.day, items: staples.concat(pick) };
  }
  function marketItems() {
    if (!S.market || S.market.day !== S.day) rollMarket();
    return S.market.items;
  }
  function buyMat(id) {
    var m = MAT[id]; if (!m || !m.price) return false;
    if (S.gold < m.price) return false;
    S.gold -= m.price;
    S.mats[id] = (S.mats[id] || 0) + 1;
    S.seenMat[id] = 1;
    return true;
  }

  /* -------------------------------------------------- 仕上がりと、窓辺の飾り */
  function starsOf(key) { var l = S.looks[key]; return l ? l.stars || 1 : 1; }
  function putDisplay(i, key) {
    if (!S.stock[key]) return false;
    takeDisplay(i);
    S.stock[key]--; if (S.stock[key] <= 0) delete S.stock[key];
    S.display[i] = { key: key, look: S.looks[key] || null };
    save(); return true;
  }
  function takeDisplay(i) {
    var d = S.display[i]; if (!d) return false;
    S.stock[d.key] = (S.stock[d.key] || 0) + 1; S.display[i] = null; save(); return true;
  }
  /* 飾った飴が、その人の目にとまる強さ */
  function allure(cust) {
    var v = 0;
    S.display.forEach(function (d) {
      if (!d) return; var cd = makeCandy(d.key);
      cd.traits.forEach(function (t) { if (cust.likes.indexOf(t) >= 0) v += .8; });
      v += cust.rareLove * cd.rarityScore * .08;
    });
    return v;
  }
  /* 飾りについて、いま分かっている特徴 */
  function displayTraits() {
    var o = {}; S.display.forEach(function (d) { var r = d && S.recipes[d.key]; if (r) r.known.forEach(function (t) { o[t] = 1; }); });
    return Object.keys(o);
  }

  /* -------------------------------------------------- 値段とお客さん */
  function shopMult() {
    var m = 1;
    if (S.upgrades.coldcase) m += .10;
    if (S.upgrades.wreath) m += .05;
    return m;
  }

  function evaluate(cd, cust) {
    var like = 0, dislike = 0, w = cd.weights;
    cd.traits.forEach(function (t) {
      var strength = Math.min(1.4, (w[t] || 2) / 4);
      if (cust.likes.indexOf(t) >= 0) like += strength;
      if (cust.dislikes.indexOf(t) >= 0) dislike += strength;
    });
    var rec = S.recipes[cd.key];
    var novel = rec && rec.sold === 0;
    var rare = (cd.rarityScore / 8) + (cd.combos ? .35 : 0) + (cd.mats.length >= 3 ? .25 : 0);
    var score = like - dislike * 1.25 + cust.rareLove * rare + (novel ? cust.rareLove * .6 : 0);
    return { score: score, like: like, dislike: dislike, novel: novel };
  }

  function priceFor(cd, cust) {
    var e = evaluate(cd, cust);
    var base = (cd.pmin + cd.pmax) / 2;
    var factor = 1 + .17 * e.like - .16 * e.dislike + cust.rareLove * ((cd.rarityScore / 9) + (cd.combos ? .3 : 0));
    if (e.novel) factor += cust.rareLove * .3;
    factor *= cust.budget * shopMult() * (1 + .04 * (starsOf(cd.key) - 1));
    var p = Math.round(base * factor / 2) * 2;
    p = Math.max(Math.round(cd.pmin * .7), Math.min(Math.round(cd.pmax * 1.5), p));
    return { price: Math.max(4, p), ev: e };
  }

  function verdictOf(score) {
    if (score >= 1.5) return 'great';
    if (score >= .6) return 'good';
    if (score >= -.3) return 'ok';
    return 'meh';
  }

  /* お客さんが気づく特徴を選ぶ */
  function noticeTraits(cd, cust, verdict) {
    var rec = S.recipes[cd.key];
    var known = rec ? rec.known : [];
    var unknown = cd.traits.filter(function (t) { return known.indexOf(t) < 0; });
    var n = 1;
    if (verdict === 'great') n = 2;
    if (cust.rareLove >= .45) n += 1;
    if (cd.traits.length >= 5 && Math.random() < .4) n += 1;
    n = Math.min(n, 3);
    /* 得意分野の特徴を先に見つける */
    var pool = unknown.slice().sort(function (a, b) {
      var fa = cust.focus.indexOf(T[a].cat), fb = cust.focus.indexOf(T[b].cat);
      fa = fa < 0 ? 9 : fa; fb = fb < 0 ? 9 : fb;
      if (fa !== fb) return fa - fb;
      var la = (cust.likes.indexOf(a) >= 0 || cust.dislikes.indexOf(a) >= 0) ? 0 : 1;
      var lb = (cust.likes.indexOf(b) >= 0 || cust.dislikes.indexOf(b) >= 0) ? 0 : 1;
      if (la !== lb) return la - lb;
      return (cd.weights[b] || 0) - (cd.weights[a] || 0);
    });
    return pool.slice(0, n);
  }

  /* -------------------------------------------------- 感想の言葉 */
  var VERDICT_LINES = {
    bright: {
      great: ['「わあっ、これすごく好き！　また来ます！」', '「今日いちばんの当たりです！」'],
      good: ['「うん、おいしい。これ、好きですね」', '「なかなかいい飴じゃないですか」'],
      ok: ['「悪くないです。ふつうにおいしい」', '「うん、ごちそうさま」'],
      meh: ['「……ええと、私の好みではないかも」', '「ごめんなさい、ちょっと苦手かも」']
    },
    old: {
      great: ['「……これは、いい。久しぶりにいい飴を食べた」', '「うむ。これは記憶にのこる味だ」'],
      good: ['「なかなかやるじゃないか」', '「ふむ、悪くない仕上がりだ」'],
      ok: ['「まあ、こんなものだろうな」', '「ふむ。……ごちそうさん」'],
      meh: ['「わしの舌には合わんかな」', '「うーむ、少々惜しい」']
    },
    child: {
      great: ['「すっごい！　これ、ぜったいまた買う！」', '「うわー！　みんなに自慢する！」'],
      good: ['「おいしい！　やるじゃん」', '「けっこう好き、これ」'],
      ok: ['「んー、ふつう！」', '「まあまあかな」'],
      meh: ['「……にがい。ぼく、こういうのだめ」', '「うえっ、これはちょっと……」']
    },
    gentle: {
      great: ['「素敵……。お店にも飾りたいくらい」', '「こんな飴、はじめてです。うれしい」'],
      good: ['「やさしい味ですね。好きです」', '「ふふ、いい飴ですね」'],
      ok: ['「ありがとうございます、いただきますね」', '「ええ、おいしいです」'],
      meh: ['「……ごめんなさい、少し重たいかも」', '「私には、すこし強すぎるみたい」']
    },
    calm: {
      great: ['「……これは記録に残す価値がある。見事だ」', '「素晴らしい。設計として完成している」'],
      good: ['「よくできている。興味深い」', '「なるほど、この組み合わせは有効だな」'],
      ok: ['「妥当な出来だ」', '「悪くはない。改良の余地はあるが」'],
      meh: ['「方向性を見直したほうがいい」', '「うーん、これは失敗作に近いな」']
    },
    quiet: {
      great: ['「……すごい。しばらく、なにも言えなかった」', '「これなら、眠れる気がします」'],
      good: ['「……好きです、こういうの」', '「静かな味。ありがとう」'],
      ok: ['「……はい。おいしいです」', '「ん。ごちそうさまでした」'],
      meh: ['「……ちょっと、目が冴えてしまいそう」', '「……ごめんなさい。今日の気分ではなくて」']
    },
    polite: {
      great: ['「見事です。生徒たちに紹介させてください」', '「これは素晴らしい効果ですね。感服しました」'],
      good: ['「よい出来ですね。ありがとうございます」', '「授業で使えそうです」'],
      ok: ['「ええ、結構です。いただきますね」', '「基本に忠実で、よろしいかと」'],
      meh: ['「……少々、扱いが難しそうですね」', '「今回は見送らせていただこうかしら」']
    }
  };
  var CONFIRM = ['「やっぱり{L}ね」', '「うん、これは{L}」', '「思ったとおり、{L}だ」'];
  var DISCOVER = ['口に入れたとたん、{N}。', 'しばらくして、{N}。', '噛みしめると、{N}。', 'ふしぎと、{N}。', 'そのあとに、{N}。'];

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function buildFeedback(cd, cust, verdict, found) {
    var rec = S.recipes[cd.key];
    var lines = [];
    found.forEach(function (t, i) {
      var tmpl = i === 0 ? DISCOVER[Math.floor(Math.random() * 2)] : DISCOVER[2 + Math.floor(Math.random() * 3)];
      lines.push(tmpl.replace('{N}', T[t].note));
    });
    if (!found.length && rec && rec.known.length) {
      var k = pick(rec.known);
      lines.push(pick(CONFIRM).replace('{L}', T[k].label));
    }
    var v = (VERDICT_LINES[cust.voice] || VERDICT_LINES.bright)[verdict];
    lines.push(pick(v));
    return lines;
  }

  /* -------------------------------------------------- 販売 */
  function sell(key, cust) {
    if (!S.stock[key]) return null;
    var cd = makeCandy(key);
    var pr = priceFor(cd, cust);
    var verdict = verdictOf(pr.ev.score);
    var found = noticeTraits(cd, cust, verdict);
    var rec = S.recipes[key] || registerRecipe(key).rec;

    found.forEach(function (t) { if (rec.known.indexOf(t) < 0) rec.known.push(t); });
    rec.known.sort(function (a, b) { return CAT_ORDER.indexOf(T[a].cat) - CAT_ORDER.indexOf(T[b].cat); });
    rec.sold++;
    if (!rec.priceKnown) { rec.pmin = pr.price; rec.pmax = pr.price; rec.priceKnown = true; }
    else { rec.pmin = Math.min(rec.pmin, pr.price); rec.pmax = Math.max(rec.pmax, pr.price); }

    S.stock[key]--; if (S.stock[key] <= 0) delete S.stock[key];
    S.gold += pr.price;
    S.totalEarned += pr.price;
    S.totalSold++;
    S.metCust[cust.id] = (S.metCust[cust.id] || 0) + 1;

    var complete = checkQuest(cd, cust);

    return {
      price: pr.price, verdict: verdict, found: found, lines: buildFeedback(cd, cust, verdict, found),
      candy: cd, quest: complete, allKnown: rec.known.length >= cd.traits.length
    };
  }

  /* -------------------------------------------------- 依頼 */
  function openQuests() {
    return DATA.REQUESTS.filter(function (q) { return S.quests[q.id] === 'open'; });
  }
  function refreshQuests() {
    DATA.REQUESTS.forEach(function (q) {
      if (!S.quests[q.id] && S.day >= q.day) S.quests[q.id] = 'open';
    });
  }
  function questsFor(custId) {
    return openQuests().filter(function (q) { return q.from === custId; });
  }
  function candyMeetsQuest(cd, q) {
    return q.want.every(function (t) { return cd.traits.indexOf(t) >= 0; });
  }
  function checkQuest(cd, cust) {
    var qs = questsFor(cust.id);
    for (var i = 0; i < qs.length; i++) {
      if (candyMeetsQuest(cd, qs[i])) {
        var q = qs[i];
        S.quests[q.id] = 'done';
        S.gold += q.gold; S.totalEarned += q.gold;
        if (q.unlockMat) { S.mats[q.unlockMat] = (S.mats[q.unlockMat] || 0) + 2; S.seenMat[q.unlockMat] = 1; }
        return q;
      }
    }
    return null;
  }

  /* -------------------------------------------------- お店をひらく */
  function guestCount() {
    var n = 2;
    if (S.upgrades.sign) n++;
    if (S.upgrades.shelf2) n++;
    if (Math.random() < .4) n++;
    return n;
  }
  function pickGuests() {
    var avail = DATA.CUSTOMERS.filter(function (c) { return S.day >= c.unlockDay; });
    var n = Math.min(guestCount(), avail.length);
    var out = [], pool = avail.slice();
    /* 依頼を出している人は来やすい */
    var wanting = pool.filter(function (c) { return questsFor(c.id).length; });
    if (wanting.length && Math.random() < .8) {
      var wq = wanting[Math.floor(Math.random() * wanting.length)];
      out.push(wq); pool.splice(pool.indexOf(wq), 1);
    }
    while (out.length < n && pool.length) {
      var ws = pool.map(function (c) { return 1 + allure(c); });
      var x = Math.random() * ws.reduce(function (a, b) { return a + b; }, 0), i = 0;
      while (i < pool.length - 1 && (x -= ws[i]) > 0) i++;
      out.push(pool[i]); pool.splice(i, 1);
    }
    return out;
  }

  function stockCount() {
    var n = 0; Object.keys(S.stock).forEach(function (k) { n += S.stock[k]; }); return n;
  }

  function endDay() {
    S.day++;
    S.actions = 3;
    rollMarket();
    refreshQuests();
    save();
  }

  /* -------------------------------------------------- お店の発展 */
  function buyUpgrade(id) {
    var u = DATA.UPGRADES.filter(function (x) { return x.id === id; })[0];
    if (!u || S.upgrades[id] || S.gold < u.price) return false;
    S.gold -= u.price; S.upgrades[id] = 1; save(); return true;
  }
  function buyDecor(id) {
    var d = DATA.DECOR.filter(function (x) { return x.id === id; })[0];
    if (!d || S.owned[id] || S.gold < d.price) return false;
    S.gold -= d.price; S.owned[id] = 1; save(); return true;
  }
  function equipDecor(id) {
    var d = DATA.DECOR.filter(function (x) { return x.id === id; })[0];
    if (!d || !S.owned[id]) return false;
    S.decor[d.slot] = id; save(); return true;
  }

  global.ENG = {
    SAVE_KEY: SAVE_KEY,
    state: state, setState: setState, freshState: freshState,
    save: save, load: load, hasSave: hasSave, exportSave: exportSave, importSave: importSave,
    keyOf: keyOf, makeCandy: makeCandy, displayName: displayName, recipeOf: recipeOf, registerRecipe: registerRecipe,
    potCapacity: potCapacity, batchSize: batchSize, cook: cook,
    exploreAt: exploreAt, marketItems: marketItems, buyMat: buyMat, rollMarket: rollMarket,
    priceFor: priceFor, evaluate: evaluate, sell: sell, verdictOf: verdictOf,
    openQuests: openQuests, refreshQuests: refreshQuests, questsFor: questsFor, candyMeetsQuest: candyMeetsQuest,
    pickGuests: pickGuests, stockCount: stockCount, endDay: endDay,
    buyUpgrade: buyUpgrade, buyDecor: buyDecor, equipDecor: equipDecor,
    shopMult: shopMult, starsOf: starsOf, putDisplay: putDisplay, takeDisplay: takeDisplay, displayTraits: displayTraits
  };
})(window);
