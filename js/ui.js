/* ============================================================
   ui.js — 絵本のページをめくるように
   ============================================================ */
(function (global) {
  'use strict';
  var T = DATA.TRAITS, MAT = DATA.MAT, CL = DATA.CAT_LABEL;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var S = function () { return ENG.state(); };

  var cur = 'shop';
  var inMarket = false;   // いま街に滞在しているか（もどると閉店）
  var pot = [];
  var serveQ = [], serveIdx = 0, dayGold = 0, dayLog = [];

  /* -------------------------------------------------- 小物 */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var toastT = null;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.add('hidden'); }, 2100);
  }
  function modal(opt) {
    $('#modalTitle').textContent = opt.title || '';
    $('#modalBody').innerHTML = opt.html || '';
    var b = $('#modalBtns'); b.innerHTML = '';
    (opt.buttons || [{ label: 'とじる' }]).forEach(function (btn) {
      var el = document.createElement('button');
      el.className = 'wbtn ' + (btn.cls || '');
      el.textContent = btn.label;
      el.onclick = function () { closeModal(); if (btn.fn) btn.fn(); };
      b.appendChild(el);
    });
    $('#modal').classList.remove('hidden');
  }
  function closeModal() { $('#modal').classList.add('hidden'); }
  function speak(t) { var e = $('#speech'); e.classList.toggle('hidden', !t); if (t) e.textContent = t; }
  function starsHTML(n) { return n ? '<span class="stars" title="つや">' + '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n) + '</span>' : ''; }

  function tagHTML(t) { return '<span class="tag t-' + T[t].cat + '">' + esc(T[t].label) + '</span>'; }
  function unknownTag() { return '<span class="tag unknown">？？？</span>'; }

  /* -------------------------------------------------- 上部 */
  function refreshTop() {
    var s = S();
    $('#statGold').textContent = s.gold;
    $('#statDay').textContent = s.day;
    $('#statAct').textContent = s.actions;
    $('#statCandy').textContent = ENG.stockCount();
    $('#shopName').textContent = s.shopName;
    var open = ENG.openQuests().length;
    $('#questBadge').classList.toggle('hidden', open === 0);
  }

  /* -------------------------------------------------- 画面切りかえ */
  function go(name) {
    if (name !== 'market') inMarket = false;
    if (name === 'market' && !inMarket) {
      var s = S();
      if (s.actions <= 0) { toast('今日はもう出かけられません。お店をひらきましょう。'); return; }
      modal({
        title: '街まで歩きますか？',
        html: '<p>街の商店まで出かけます。<br><b>行動を1つ</b> つかいます。</p>' +
          '<p class="hint">お店にもどるまでは、何度でも買いものができます。<br>' +
          'のこりの行動：' + s.actions + '回</p>',
        buttons: [{ label: 'やめておく' }, {
          label: '行く', cls: 'accent', fn: function () {
            s.actions--; inMarket = {}; ENG.save(); go('market');
          }
        }]
      });
      return;
    }
    if (cur === 'craft' && name !== 'craft') { WORLD.craftEnd(); stage = 'pot'; }
    if (cur === 'view' && name !== 'view') WORLD.hideShow();
    if (name !== 'serve') { speak(''); WORLD.clearGuest(); }
    if (cur !== name) SND.page();
    cur = name;
    $$('.screen').forEach(function (el) { el.classList.toggle('on', el.id === 'scr-' + name); });
    $$('#navbar .nav').forEach(function (b) { b.classList.toggle('on', b.dataset.go === name); });
    $('#app').classList.toggle('tall', ['book', 'quest', 'config'].indexOf(name) >= 0);
    $('#app').classList.toggle('bare', ['serve', 'walk', 'market', 'view'].indexOf(name) >= 0);
    if (['shop', 'explore', 'book', 'quest', 'config', 'decor'].indexOf(name) >= 0) WORLD.setView('shop');
    render(name);
    refreshTop();
    $('#screens').scrollTop = 0;
    layout();
  }
  /* 紙にかくれていない場所のまんなかに、舞台をあわせる */
  function layout() {
    var wide = innerWidth >= 900, sc = $('#screens').getBoundingClientRect(), tb = $('#topbar').getBoundingClientRect();
    if (wide) WORLD.inset({ t: 0, b: 0, r: 440 });
    else WORLD.inset({ t: tb.bottom, b: Math.min(innerHeight * .56, innerHeight - sc.top - 14), r: 0 });
  }

  function render(name) {
    if (name === 'shop') renderShop();
    else if (name === 'explore') renderExplore();
    else if (name === 'market') renderMarket();
    else if (name === 'craft') renderCraft();
    else if (name === 'book') renderBook();
    else if (name === 'quest') renderQuest();
    else if (name === 'decor') renderDecor();
    else if (name === 'serve') renderServe();
    else if (name === 'display') renderDisplay();
  }

  /* ==========================================================
     店内
     ========================================================== */
  function renderShop() {
    var s = S(), mood = WORLD.moodOf(s.day), stock = ENG.stockCount(), msg = [];
    WORLD.refresh();
    msg.push('<span class="mood">【' + mood.name + '】' + mood.lines[(s.day + Object.keys(s.recipes).length) % mood.lines.length] + '</span>');
    var oq = ENG.openQuests().length;
    if (!stock) msg.push('<span class="hint">飴がありません。まずは、つくってみましょう。</span>');
    else if (oq) msg.push('とどいた手紙が <b>' + oq + '</b> 通あります。');
    $('#shopLead').innerHTML = msg.join('<br>');
    $$('#scr-shop .wbtn.big').forEach(function (b) {
      if (b.dataset.go === 'explore' || b.dataset.go === 'market') b.disabled = s.actions <= 0;
    });
  }

  /* ==========================================================
     探索
     ========================================================== */
  function renderExplore() {
    var s = S(), box = $('#placeList');
    box.innerHTML = '';
    DATA.PLACES.forEach(function (pl) {
      var unlocked = s.day >= pl.unlockDay;
      var d = document.createElement('button');
      d.className = 'placecard pick';
      d.innerHTML = '<img src="' + WORLD.isleURL(pl.id) + '" alt="">' +
        '<span class="pname">' + esc(unlocked ? pl.name : '？？？') + '</span>' +
        '<span class="pdesc">' + esc(unlocked ? pl.desc : (pl.unlockDay + '日目から行けるようになります')) + '</span>';
      if (unlocked) d.onclick = function () { doExplore(pl); };
      else { d.disabled = true; d.style.filter = 'grayscale(.85)'; d.style.opacity = .7; }
      box.appendChild(d);
    });
  }
  function doExplore(pl) {
    var s = S();
    if (s.actions <= 0) { toast('今日はもう歩きまわれません。'); return; }
    var r = ENG.exploreAt(pl.id), left = r.got.length, seen = {};
    ENG.save();
    go('walk');
    WORLD.explore(pl.id, r.got);
    $('#walkText').innerHTML = esc(pl.name) + 'に着きました。<br><span class="hint">なぞると景色がまわります。光っているところに、ふれてみて。</span>';
    $('#walkGot').innerHTML = '';
    var b = $('#walkBtns'); b.innerHTML = '';
    var all = document.createElement('button'); all.className = 'wbtn'; all.textContent = 'まとめて拾う'; all.onclick = WORLD.pickAll;
    var back = document.createElement('button'); back.className = 'wbtn accent hidden'; back.textContent = 'お店にもどる'; back.onclick = function () { go('shop'); };
    b.appendChild(all); b.appendChild(back);
    WORLD.on.pick = function (id) {
      left--;
      var isNew = r.news.indexOf(id) >= 0 && !seen[id]; seen[id] = 1;
      $('#walkGot').insertAdjacentHTML('beforeend', '<div class="matcell"><img src="' + WORLD.matURL(id) + '" alt=""><span class="mn">' + esc(MAT[id].name) + '</span>' + (isNew ? '<span class="newmark">はじめて！</span>' : '') + '</div>');
      if (left <= 0) { all.classList.add('hidden'); back.classList.remove('hidden'); $('#walkText').innerHTML = 'かごの中に、' + r.got.length + 'つ。<br><span class="hint">風が気持ちいい。もう少し眺めていても大丈夫。</span>'; }
      layout();
    };
    layout();
  }

  /* ==========================================================
     商店
     ========================================================== */
  function renderMarket() {
    var s = S(), box = $('#marketList');
    if (!inMarket.seen) { WORLD.explore('town', []); inMarket = { seen: 1 }; }
    box.innerHTML = '';
    ENG.marketItems().forEach(function (id) {
      var m = MAT[id];
      var card = document.createElement('div');
      card.className = 'shopcard';
      card.innerHTML = '<img src="' + WORLD.matURL(id) + '" alt="">' +
        '<div class="info"><span class="nm">' + esc(m.name) + '</span>' +
        '<span class="ds">' + esc(m.desc) + '</span>' +
        '<span class="pr">' + m.price + 'G　もっている：' + (s.mats[id] || 0) + '</span></div>';
      var b = document.createElement('button');
      b.className = 'wbtn small';
      b.textContent = '買う';
      b.disabled = s.gold < m.price;
      b.onclick = function () {
        if (ENG.buyMat(id)) { toast(m.name + 'を買いました。'); SND.coin(); ENG.save(); renderMarket(); refreshTop(); }
        else toast('お金がたりません。');
      };
      card.appendChild(b);
      box.appendChild(card);
    });
    $('#marketSub').innerHTML = '「いらっしゃい。今日は' + ENG.marketItems().length + '種類、ならんでるよ」' +
      '<br><span class="hint">お店にもどると、今日の買いものは終わりです。（のこりの行動：' + s.actions + '回）</span>';
  }

  /* ==========================================================
     飴づくり
     ========================================================== */
  var stage = 'pot';
  function renderCraft() {
    var s = S(), cap = ENG.potCapacity();
    if (stage !== 'pot') return;
    pot = pot.filter(function (id) { return s.mats[id] > 0; });
    WORLD.setView('craft');
    if (!WORLD.stirInfo()) WORLD.craftReset(pot);
    $('#craftPot').classList.remove('hidden'); $('#craftWork').classList.add('hidden');
    $('#app').classList.remove('bare');
    var sl = $('#potSlots'); sl.innerHTML = '';
    for (var i = 0; i < cap; i++) {
      (function (i) {
        var d = document.createElement('button');
        d.className = 'slot' + (pot[i] ? ' filled' : '');
        if (pot[i]) { d.innerHTML = '<img src="' + WORLD.matURL(pot[i]) + '" alt="' + esc(MAT[pot[i]].name) + 'を取り出す">'; d.onclick = function () { WORLD.potRemove(pot[i]); pot.splice(i, 1); renderCraft(); }; }
        else d.disabled = true;
        sl.appendChild(d);
      })(i);
    }
    var key = pot.length ? ENG.keyOf(pot) : '', rec = key && s.recipes[key];
    $('#craftHint').innerHTML = !pot.length ? 'ちがう素材を' + cap + 'つまで、なべに入れましょう。'
      : rec ? 'これは <b>' + esc(rec.name) + '</b> の組み合わせ。' : 'まだ作ったことのない組み合わせです。';
    $('#btnStir').disabled = !pot.length;
    $('#btnQuick').classList.toggle('hidden', !(rec && s.looks[key]));

    var box = $('#matList'); box.innerHTML = '';
    var ids = Object.keys(s.mats).filter(function (id) { return s.mats[id] > 0 && MAT[id]; });
    ids.sort(function (a, b) { return (MAT[a].sweetener ? 0 : 1) - (MAT[b].sweetener ? 0 : 1) || a.localeCompare(b); });
    if (!ids.length) box.innerHTML = '<p class="hint" style="grid-column:1/-1">素材がありません。森や街へ出かけましょう。</p>';
    ids.forEach(function (id) {
      var used = pot.indexOf(id) >= 0;
      var c = document.createElement('button');
      c.className = 'matcell pick' + (used ? ' sel' : '');
      c.innerHTML = '<img src="' + WORLD.matURL(id) + '" alt=""><span class="mn">' + esc(MAT[id].name) + '</span><span class="mq">' + (s.mats[id] - (used ? 1 : 0)) + '</span>';
      c.onclick = function () {
        if (used) { pot.splice(pot.indexOf(id), 1); WORLD.potRemove(id); renderCraft(); return; }
        if (pot.length >= cap) { toast('なべがいっぱいです。'); return; }
        pot.push(id); WORLD.potAdd(id); renderCraft();
      };
      c.oncontextmenu = function (e) { e.preventDefault(); modal({ title: MAT[id].name, html: '<p>' + esc(MAT[id].desc) + '</p>' }); };
      box.appendChild(c);
    });
    layout();
  }

  /* ---- まぜる → まるめる → わる ---- */
  function work(n, text, hint, next, nextOn) {
    $('#craftPot').classList.add('hidden'); $('#craftWork').classList.remove('hidden');
    $('#app').classList.add('bare');
    $$('.steps li').forEach(function (l, i) { l.className = i < n ? 'ok' : i === n ? 'on' : ''; });
    $('#workText').textContent = text; $('#workHint').textContent = hint;
    $('#workBar').style.width = '0'; $('#workMarks').textContent = '';
    $('#btnNext').textContent = next || ''; $('#btnNext').classList.toggle('hidden', !next); $('#btnNext').disabled = !nextOn;
    $('#btnAuto').classList.remove('hidden', 'on'); $('#btnWorkQuit').classList.remove('hidden');
    layout();
  }
  function doStir() {
    if (!pot.length) return;
    stage = 'stir'; WORLD.startStir();
    work(0, 'なべの中を、くるくるまぜましょう', '早めにやめると色の帯がのこり、よくまぜると溶けあいます。', 'これでよし', false);
    WORLD.on.stir = function (v) {
      $('#workBar').style.width = Math.min(100, v / 50 * 100) + '%'; $('#btnNext').disabled = v < 5;
      $('#workMarks').textContent = v < 5 ? '' : v < 16 ? 'マーブル' : v < 34 ? 'ゆらめき' : 'とけあい';
      if (v > 52 && WORLD.stirInfo()) WORLD.stirInfo().auto = 0;
    };
    $('#btnAuto').onclick = function () { var c = WORLD.stirInfo(); c.auto = !c.auto; $('#btnAuto').classList.toggle('on', c.auto); };
    $('#btnNext').onclick = doRoll;
  }
  function doRoll() {
    stage = 'roll'; WORLD.stirInfo().auto = 0; WORLD.startRoll(ENG.keyOf(pot));
    work(1, '熱いうちに、ころころまるめましょう', 'まるくなったあとも転がすと、つやが出ます。横に転がすと模様がねじれます。', '冷ます', false);
    WORLD.on.roll = function (k, k2, st) {
      $('#workBar').style.width = (k * 40 + k2 * 60) + '%'; $('#btnNext').disabled = st < 1;
      $('#workMarks').textContent = st ? 'つや ' + '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st) : 'まだ でこぼこ';
      var c = WORLD.stirInfo(); if (st >= 3 && c) c.rollAuto = 0;
    };
    $('#btnAuto').onclick = function () { var c = WORLD.stirInfo(); c.rollAuto = !c.rollAuto; $('#btnAuto').classList.toggle('on', c.rollAuto); };
    $('#btnNext').onclick = doCrack;
  }
  function doCrack() {
    stage = 'crack'; WORLD.stirInfo().rollAuto = 0; WORLD.startCrack();
    work(2, '砂糖の殻を、こんこんと割りましょう', 'なにが出てくるかは、割ってからのおたのしみ。', '', false);
    WORLD.on.crack = function (k) { $('#workBar').style.width = Math.min(100, k * 150) + '%'; if (k > .62) $('#btnAuto').classList.add('hidden'); $('#btnWorkQuit').classList.add('hidden'); };
    $('#btnAuto').onclick = function () { WORLD.hitShell([Math.random() - .5, Math.random() * .6, .8]); };
    WORLD.on.done = function () { if (cur === 'craft' && stage === 'crack') finishCook(true); };
  }
  function finishCook(fresh) {
    var c = WORLD.stirInfo(), key = ENG.keyOf(pot), look = fresh ? { mix: c.mix, twist: 1 + c.twist, gloss: [.45, .7, 1][c.stars - 1], stars: c.stars } : S().looks[key];
    var r = ENG.cook(pot, look);
    if (!r.ok) { toast(r.msg); stage = 'pot'; WORLD.craftEnd(); renderCraft(); return; }
    pot = []; ENG.save();
    openView(key, { fresh: fresh, count: r.count, isNew: r.isNew, back: 'craft' });
  }

  /* ==========================================================
     眺める
     ========================================================== */
  var viewing = null;
  function openView(key, o) {
    viewing = { key: key, o: o }; WORLD.show(key, o.fresh); stage = 'pot'; go('view');
    if (!o.fresh && o.count) { SND.reveal(); WORLD.sparkle([0, 1.44, .25]); }
    var cd = ENG.makeCandy(key), rec = S().recipes[key], unk = cd.traits.length - rec.known.length;
    $('#viewInfo').innerHTML = (o.isNew ? '<p class="sparkleline">✧ はじめての飴 ✧</p>' : '') +
      '<p class="vname">' + esc(rec.name) + (o.count ? '　<span class="hint">×' + o.count + '</span>' : '') + ' ' + starsHTML(ENG.starsOf(key)) + '</p>' +
      '<div class="tags vtags">' + cd.traits.map(function (t) { return rec.known.indexOf(t) >= 0 ? tagHTML(t) : unknownTag(); }).join('') + '</div>' +
      '<p class="hint">' + (unk ? 'まわして、中をのぞいてみて。どんな飴なのかは、お客さんが教えてくれます。' : 'この飴のことは、もうよく知っています。') + '</p>';
    ['#btnHold', '#btnNight'].forEach(function (b) { $(b).classList.remove('on'); });
    var b = $('#viewBtns'); b.innerHTML = '';
    var add = function (l, cls, fn) { var e = document.createElement('button'); e.className = 'wbtn ' + cls; e.textContent = l; e.onclick = fn; b.appendChild(e); };
    if (S().stock[key]) add('🪟 窓辺に飾る', '', function () { var i = S().display.indexOf(null); if (i >= 0) { ENG.putDisplay(i, key); toast('窓辺に、ひとつ飾りました。'); } else toast('窓辺がいっぱいです。入れかえましょう。'); go('display'); });
    add(o.back === 'craft' ? 'つづけて作る' : 'もどる', '', function () { go(o.back || 'book'); });
    if (o.back === 'craft') add('お店へ', 'accent', function () { go('shop'); });
    layout();
  }
  function bindView() {
    $('#btnHold').onclick = function () { var on = this.classList.toggle('on'); WORLD.hold(on); };
    $('#btnNight').onclick = function () { var on = this.classList.toggle('on'); WORLD.night(on); };
    $('#btnPhoto').onclick = function () {
      var a = document.createElement('a'); a.href = WORLD.snapshot(); a.download = ENG.displayName(viewing.key) + '.png';
      document.body.appendChild(a); a.click(); a.remove(); toast('写真を保存しました。');
    };
  }

  /* ==========================================================
     窓辺に飾る
     ========================================================== */
  var dSlot = 0;
  function renderDisplay() {
    var s = S(), row = $('#dispSlots'), box = $('#dispList'); WORLD.refresh(); WORLD.setView('display');
    WORLD.on.slot = function (i) { if (cur === 'shop') { go('display'); } dSlot = i; SND.tap(); renderDisplay(); };
    var tr = ENG.displayTraits();
    $('#dispText').innerHTML = tr.length ? '<b>' + tr.slice(0, 3).map(function (t) { return T[t].label; }).join('・') + '</b> が好きな人の、目にとまりそうです。'
      : s.display.some(Boolean) ? 'だれの目にとまるかな。飴の特徴が分かると、見当がつきます。' : '飾った飴は光をとおして、それを好きな人をお店に呼びます。';
    row.innerHTML = '';
    s.display.forEach(function (d, i) {
      var b = document.createElement('button'); b.className = 'slot' + (d ? ' filled' : '') + (i === dSlot ? ' sel' : ''); b.setAttribute('aria-label', '窓辺の' + (i + 1) + '番目');
      if (d) b.innerHTML = '<img src="' + WORLD.candyURL(d.key) + '" alt="">'; else b.textContent = i + 1;
      b.onclick = function () { dSlot = i; renderDisplay(); }; row.appendChild(b);
    });
    box.innerHTML = '';
    if (s.display[dSlot]) { var t = document.createElement('button'); t.className = 'candycell pick'; t.innerHTML = '<span class="cn" style="padding:22px 0">ここから<br>おろす</span>'; t.onclick = function () { ENG.takeDisplay(dSlot); SND.clink(); renderDisplay(); refreshTop(); }; box.appendChild(t); }
    var keys = Object.keys(s.stock);
    if (!keys.length && !s.display[dSlot]) box.innerHTML = '<p class="hint" style="grid-column:1/-1;text-align:center">飾れる飴がありません。</p>';
    keys.forEach(function (k) {
      var c = document.createElement('button'); c.className = 'candycell pick';
      c.innerHTML = '<img src="' + WORLD.candyURL(k) + '" alt=""><span class="cn">' + esc(s.recipes[k].name) + '</span><span class="cq">' + s.stock[k] + '</span>';
      c.onclick = function () { ENG.putDisplay(dSlot, k); SND.clink(); var p = WORLD.slots[dSlot]; WORLD.sparkle([p[0], p[1] + .12, p[2] + .1]); var n = s.display.indexOf(null); if (n >= 0) dSlot = n; renderDisplay(); refreshTop(); };
      box.appendChild(c);
    });
    layout();
  }

  /* ==========================================================
     レシピ帳
     ========================================================== */
  function renderBook() {
    var s = S();
    var rb = $('#bookRecipes'); rb.innerHTML = '';
    var keys = Object.keys(s.recipes);
    if (!keys.length) rb.innerHTML = '<p class="hint" style="text-align:center">まだ何も書かれていません。<br>飴をつくると、このページが増えていきます。</p>';
    keys.sort(function (a, b) { return s.recipes[a].day - s.recipes[b].day; });
    keys.forEach(function (k) {
      var cd = ENG.makeCandy(k), rec = s.recipes[k];
      var tags = cd.traits.map(function (t) { return rec.known.indexOf(t) >= 0 ? tagHTML(t) : unknownTag(); }).join('');
      var matNames = cd.mats.map(function (m) { return MAT[m].name; }).join('＋');
      var price = rec.priceKnown
        ? '売れた値段：' + rec.pmin + (rec.pmax !== rec.pmin ? '〜' + rec.pmax : '') + 'G'
        : 'まだ売ったことがありません';
      var complete = rec.known.length >= cd.traits.length;
      var e = document.createElement('div');
      e.className = 'entry';
      e.innerHTML = '<img src="' + WORLD.candyURL(cd.key) + '" alt="">' +
        '<div style="flex:1;min-width:0">' +
        '<span class="en">' + esc(rec.name) + ' ' + starsHTML(s.looks[k] ? ENG.starsOf(k) : 0) + (complete ? ' <span class="newmark">✓ 解明</span>' : '') + '</span>' +
        '<span class="em">' + esc(matNames) + '　／　在庫 ' + (s.stock[k] || 0) + '個</span>' +
        '<div class="tags">' + tags + '</div>' +
        '<div class="pricehint">' + price + (rec.sold ? '　（' + rec.sold + '個 売れました）' : '') + '</div>' +
        '</div>';
      var vb = document.createElement('button'); vb.className = 'wbtn small'; vb.textContent = '👁 眺める';
      vb.onclick = function () { openView(k, { back: 'book' }); };
      e.children[1].appendChild(vb);
      rb.appendChild(e);
    });

    var mb = $('#bookMats'); mb.innerHTML = '';
    var seen = Object.keys(s.seenMat).filter(function (id) { return MAT[id]; });
    if (!seen.length) mb.innerHTML = '<p class="hint">まだ素材を見ていません。</p>';
    seen.forEach(function (id) {
      var m = MAT[id];
      var knownTraits = {};
      Object.keys(s.recipes).forEach(function (k) {
        if (k.split('+').indexOf(id) < 0) return;
        s.recipes[k].known.forEach(function (t) { knownTraits[t] = 1; });
      });
      var tags = Object.keys(m.traits).sort(function (a, b) { return m.traits[b] - m.traits[a]; })
        .map(function (t) { return T[t] ? (knownTraits[t] ? tagHTML(t) : unknownTag()) : ''; }).join('');
      var e = document.createElement('div');
      e.className = 'entry';
      e.innerHTML = '<img src="' + WORLD.matURL(id) + '" alt="">' +
        '<div style="flex:1;min-width:0">' +
        '<span class="en">' + esc(m.name) + '</span>' +
        '<span class="em">' + esc(m.desc) + '</span>' +
        '<div class="tags">' + tags + '</div>' +
        '<div class="pricehint">もっている数：' + (s.mats[id] || 0) + (m.price ? '　／　商店では ' + m.price + 'G' : '') + '</div>' +
        '</div>';
      mb.appendChild(e);
    });
  }

  /* ==========================================================
     手紙（依頼）
     ========================================================== */
  /* いま分かっている特徴だけで、依頼に合いそうなレシピをさがす */
  function knownMatches(q) {
    var s = S(), out = [];
    Object.keys(s.recipes).forEach(function (k) {
      var known = s.recipes[k].known;
      if (q.want.every(function (t) { return known.indexOf(t) >= 0; })) out.push(k);
    });
    return out;
  }
  function questHint(q) {
    var s = S(), m = knownMatches(q);
    if (!m.length) return 'レシピ帳の中には、まだ当てはまる飴が見あたりません。';
    return 'レシピ帳では　' + m.map(function (k) {
      return esc(s.recipes[k].name) + '（在庫' + (s.stock[k] || 0) + '）';
    }).join('・') + '　が当てはまりそうです。';
  }

  function renderQuest() {
    var s = S(), box = $('#questList'); box.innerHTML = '';
    var any = false;
    var list = DATA.REQUESTS.filter(function (q) { return !!s.quests[q.id]; });
    list.sort(function (a, b) {
      var da = s.quests[a.id] === 'done' ? 1 : 0, db = s.quests[b.id] === 'done' ? 1 : 0;
      return da - db || a.day - b.day;
    });
    list.forEach(function (q) {
      var st = s.quests[q.id];
      any = true;
      var c = DATA.CUST[q.from];
      var want = q.want.map(function (t) { return tagHTML(t); }).join('');
      var d = document.createElement('div');
      d.className = 'letter' + (st === 'done' ? ' done' : '');
      d.innerHTML = '<div class="from">' + esc(c.name) + '（' + esc(c.title) + '）より</div>' +
        '<div class="body">「' + esc(q.text) + '」</div>' +
        '<div class="want">ほしい特徴：' + want + '</div>' +
        '<div class="pricehint">お礼：' + q.gold + 'G' + (q.unlockMat ? '　＋　' + esc(MAT[q.unlockMat].name) : '') + '</div>' +
        (st === 'done' ? '<div class="newmark">✓ とどけました</div>'
          : '<div class="hint">この特徴をぜんぶ持つ飴を、' + esc(c.name) + 'さんに売ると達成です。<br>' +
            questHint(q) + '</div>');
      box.appendChild(d);
    });
    if (!any) box.innerHTML = '<p class="hint" style="text-align:center">まだ手紙はとどいていません。<br>日がすぎると、誰かが書いてくれます。</p>';
  }

  /* ==========================================================
     模様がえ
     ========================================================== */
  var decorTab = 'wall';
  function renderDecor() {
    var s = S();
    WORLD.refresh();

    var tabs = $('#decorTabs'); tabs.innerHTML = '';
    DATA.DECOR_SLOTS.concat([{ id: 'up', name: '設備' }]).forEach(function (sl) {
      var b = document.createElement('button');
      b.className = 'tab' + (decorTab === sl.id ? ' on' : '');
      b.textContent = sl.name;
      b.onclick = function () { decorTab = sl.id; renderDecor(); $('#screens').scrollTop = 0; };
      tabs.appendChild(b);
    });

    var box = $('#decorList'); box.innerHTML = '';
    if (decorTab === 'up') {
      DATA.UPGRADES.forEach(function (u) {
        var owned = !!s.upgrades[u.id];
        var card = document.createElement('div');
        card.className = 'shopcard decorcard' + (owned ? ' equipped' : '');
        card.innerHTML = '<img src="' + WORLD.objURL(u.id) + '" alt="">' +
          '<div class="info"><span class="nm">' + esc(u.name) + '</span>' +
          '<span class="ds">' + esc(u.desc) + '</span>' +
          '<span class="pr">' + (owned ? '導入ずみ' : u.price + 'G') + '</span></div>';
        if (!owned) {
          var b = document.createElement('button');
          b.className = 'wbtn small'; b.textContent = '買う';
          b.disabled = s.gold < u.price;
          b.onclick = function () {
            if (ENG.buyUpgrade(u.id)) { toast(u.name + 'を手に入れました。'); renderDecor(); refreshTop(); }
            else toast('お金がたりません。');
          };
          card.appendChild(b);
        }
        box.appendChild(card);
      });
      return;
    }

    DATA.DECOR.filter(function (d) { return d.slot === decorTab; }).forEach(function (d) {
      var owned = !!s.owned[d.id], eq = s.decor[d.slot] === d.id;
      var card = document.createElement('div');
      card.className = 'shopcard decorcard' + (eq ? ' equipped' : (owned ? ' owned' : ''));
      card.innerHTML = '<img src="' + WORLD.objURL(d.id) + '" alt="">' +
        '<div class="info"><span class="nm">' + esc(d.name) + '</span>' +
        '<span class="ds">' + esc(d.desc) + '</span>' +
        '<span class="pr">' + (eq ? 'いま使っています' : (owned ? '持っています' : d.price + 'G')) + '</span></div>';
      if (!eq) {
        var b = document.createElement('button');
        b.className = 'wbtn small';
        b.textContent = owned ? 'かざる' : '買う';
        b.disabled = !owned && s.gold < d.price;
        b.onclick = function () {
          if (owned) { ENG.equipDecor(d.id); toast(d.name + 'にしました。'); }
          else if (ENG.buyDecor(d.id)) { ENG.equipDecor(d.id); toast(d.name + 'を手に入れました。'); }
          else { toast('お金がたりません。'); return; }
          renderDecor(); refreshTop();
        };
        card.appendChild(b);
      }
      box.appendChild(card);
    });
  }

  /* ==========================================================
     接客
     ========================================================== */
  function openShop() {
    var s = S();
    if (ENG.stockCount() === 0) {
      modal({
        title: 'お店をひらきますか？',
        html: '<p>飴のストックがひとつもありません。<br>このままお店をひらいても、何も売れません。</p>',
        buttons: [{ label: 'やめる' }, { label: 'それでもひらく', cls: 'accent', fn: startServe }]
      });
      return;
    }
    startServe();
  }
  function startServe() {
    serveQ = ENG.pickGuests(); serveIdx = 0; dayGold = 0; dayLog = []; busy = leaving = false;
    if (!serveQ.length) { finishDay(); return; }
    go('serve');
  }

  function renderServe() {
    var s = S(), cust = serveQ[serveIdx];
    if (!cust) { finishDay(); return; }
    $('#serveReview').classList.add('hidden'); $('#serveChoose').classList.remove('hidden');
    WORLD.refresh(); WORLD.setView('serve'); speak('');
    var qs = ENG.questsFor(cust.id);
    var greet = cust.greet[Math.floor(Math.random() * cust.greet.length)];
    if (qs.length && Math.random() < .7) greet = '「先日の手紙、読んでくれましたか？　' + qs[0].want.map(function (t) { return T[t].label; }).join('で、') + 'な飴を……」';
    WORLD.guest(cust, function () { if (cur === 'serve' && !busy) speak(greet); });

    var met = s.metCust[cust.id] || 0;
    var info = '<b>' + esc(cust.name) + '</b>（' + esc(cust.title) + '）　' + (serveIdx + 1) + '人目 / ' + serveQ.length + '人';
    var hints = [];
    if (met >= 1) hints.push(cust.focus.map(function (f) { return CL[f]; }).join('と') + 'に敏感');
    if (met >= 3 && cust.likes.length) hints.push('「' + T[cust.likes[0]].label + '」がすき');
    if (met >= 6 && cust.likes.length > 2) hints.push('「' + T[cust.likes[2]].label + '」もすき');
    if (met >= 8 && cust.dislikes.length) hints.push('「' + T[cust.dislikes[0]].label + '」は苦手');
    if (hints.length) info += '<br><span class="hint">わかっていること：' + esc(hints.join('・')) + '</span>';
    else info += '<br><span class="hint">はじめてのお客さんです。</span>';
    $('#guestInfo').innerHTML = info;

    var box = $('#serveChoices'); box.innerHTML = '';
    var keys = Object.keys(s.stock);
    if (!keys.length) box.innerHTML = '<p class="hint">出せる飴がありません……。</p>';
    /* 依頼に合う飴 → まだ謎の多い飴 → 新しい飴 の順にならべる */
    keys.sort(function (a, b) {
      var ra = s.recipes[a], rb = s.recipes[b];
      var fa = qs.some(function (q) { return q.want.every(function (t) { return ra.known.indexOf(t) >= 0; }); }) ? 0 : 1;
      var fb = qs.some(function (q) { return q.want.every(function (t) { return rb.known.indexOf(t) >= 0; }); }) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      var ua = ENG.makeCandy(a).traits.length - ra.known.length;
      var ub = ENG.makeCandy(b).traits.length - rb.known.length;
      if ((ua > 0) !== (ub > 0)) return ub > 0 ? 1 : -1;
      if (ua !== ub) return ub - ua;
      return rb.day - ra.day;
    });
    keys.forEach(function (k) {
      var cd = ENG.makeCandy(k), rec = s.recipes[k];
      var unknownN = cd.traits.length - rec.known.length;
      var fitQuest = qs.some(function (q) {
        return q.want.every(function (t) { return rec.known.indexOf(t) >= 0; });
      });
      var c = document.createElement('button');
      c.className = 'candycell pick' + (rec.sold === 0 ? ' new' : '');
      c.innerHTML = '<img src="' + WORLD.candyURL(cd.key) + '" alt="">' +
        '<span class="cn">' + esc(rec.name) + '</span>' +
        '<span class="cq">' + s.stock[k] + '</span>' +
        (fitQuest ? '<span class="newmark" style="font-size:.66rem">✉ 依頼に合う</span>' : '') +
        (unknownN > 0 ? '<span class="hint" style="font-size:.62rem">？が' + unknownN + 'つ</span>' : '');
      c.onclick = function () { doSell(k, cust); };
      box.appendChild(c);
    });

    var act = $('#serveActions'); act.innerHTML = '';
    var skip = document.createElement('button');
    skip.className = 'wbtn'; skip.textContent = '見送る';
    skip.onclick = function () { nextGuest(); };
    act.appendChild(skip);
    layout();
  }

  var busy = false;
  function doSell(key, cust) {
    if (busy) return;
    var r = ENG.sell(key, cust);
    if (!r) { toast('その飴はもうありません。'); renderServe(); return; }
    ENG.save();
    busy = true; speak('');
    dayGold += r.price + (r.quest ? r.quest.gold : 0);
    dayLog.push(cust.name + 'に「' + ENG.displayName(key) + '」を ' + r.price + 'G');
    var rv = $('#serveReview');
    $('#serveChoose').classList.add('hidden'); rv.classList.remove('hidden');
    rv.innerHTML = '<p class="center lead">' + esc(cust.name) + 'が、飴を光にすかして見ています……</p>'; layout();
    WORLD.give(key, r, function () { if (cur !== 'serve') { busy = false; return; } SND.coin(); showReview(key, cust, r); });
  }
  function showReview(key, cust, r) {
    var face = { great: '✧ とても喜んでいます ✧', good: '喜んでいます', ok: 'ふつうの反応です', meh: '少し残念そうです' }[r.verdict];
    speak(r.lines[r.lines.length - 1]);
    var html = '<div class="review center"><p>' + r.lines.slice(0, -1).map(esc).join('<br>') + '</p>';
    html += r.found.length
      ? '<div class="tags">' + r.found.map(function (t, i) { return '<span class="got" style="animation-delay:' + (.3 + i * .55) + 's">' + tagHTML(t) + '</span>'; }).join('') + '</div><p class="newmark">レシピ帳に書きこみました</p>'
      : '<p class="hint">新しく分かったことはありませんでした。</p>';
    html += '<p>' + esc(face) + '　<b>' + r.price + 'G</b> はらってくれました。</p>';
    if (r.allKnown && r.found.length) html += '<p class="sparkleline">✧ この飴の正体が、ぜんぶ分かりました ✧</p>';
    if (r.quest) html += '<div class="letter"><div class="from">依頼 達成！</div><div class="want">お礼に ' + r.quest.gold + 'G' + (r.quest.unlockMat ? ' と ' + esc(MAT[r.quest.unlockMat].name) + ' を2つ' : '') + ' もらいました。</div></div>';
    html += '</div><div class="btnrow"><button class="wbtn accent" id="btnRevNext">つぎへ</button></div>';
    $('#serveReview').innerHTML = html; $('#btnRevNext').onclick = nextGuest; busy = false;
    refreshTop(); $('#screens').scrollTop = 0; layout();
  }

  var leaving = false;
  function nextGuest() {
    if (leaving) return; leaving = true; speak('');
    WORLD.leave(function () {
      leaving = false; if (cur !== 'serve') return; serveIdx++;
      if (serveIdx >= serveQ.length) finishDay(); else { renderServe(); $('#screens').scrollTop = 0; }
    });
  }

  function finishDay() {
    var s = S();
    var day = s.day;
    speak(''); WORLD.clearGuest(); WORLD.setView('shop');
    ENG.endDay();
    var log = dayLog.length ? '<ul style="margin:6px 0;padding-left:18px">' + dayLog.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '<p class="hint">今日は何も売れませんでした。</p>';
    var newq = ENG.openQuests().length;
    modal({
      title: day + '日目が終わりました',
      html: '<p style="text-align:center">売り上げ　<b>' + dayGold + 'G</b><br>所持金　' + s.gold + 'G</p>' + log +
        '<p class="sparkleline">✧ ・ ✧ ・ ✧</p>' +
        '<p class="hint">記録しました。' + (newq ? '手紙が ' + newq + ' 通あります。' : '') + '</p>',
      buttons: [{ label: 'つぎの日へ', cls: 'accent', fn: function () { go('shop'); } }]
    });
    refreshTop();
  }

  /* ==========================================================
     設定まわり
     ========================================================== */
  function bindConfig() {
    [['#btnSnd', 'snd', '🔔 効果音'], ['#btnBgm', 'bgm', '🎵 オルゴール']].forEach(function (q) {
      var show = function () { var on = S().opt[q[1]]; $(q[0]).textContent = q[2] + '：' + (on ? 'あり' : 'なし'); $(q[0]).classList.toggle('on', !!on); };
      $(q[0]).onclick = function () { S().opt[q[1]] = S().opt[q[1]] ? 0 : 1; ENG.save(); show(); }; show();
    });
    $('#btnRename').onclick = function () {
      var v = $('#nameInput').value.trim();
      if (!v) { toast('名前を入れてください。'); return; }
      S().shopName = v; ENG.save(); refreshTop(); toast('お店の名前をかえました。');
    };
    $('#btnSave').onclick = function () { ENG.save() ? toast('記録しました。') : toast('記録できませんでした。'); };
    $('#btnLoad').onclick = function () {
      modal({
        title: '読みこみますか？', html: '<p>いまの状態は消えて、記録した時点にもどります。</p>',
        buttons: [{ label: 'やめる' }, {
          label: '読みこむ', cls: 'accent', fn: function () {
            if (ENG.load()) { toast('記録を読みこみました。'); pot = []; go('shop'); }
            else toast('記録が見つかりません。');
          }
        }]
      });
    };
    $('#btnExport').onclick = function () {
      var box = $('#saveBox'); box.classList.remove('hidden');
      box.value = ENG.exportSave(); box.select();
      toast('この文字列をコピーして保管してください。');
    };
    $('#btnImport').onclick = function () {
      var box = $('#saveBox');
      if (box.classList.contains('hidden') || !box.value.trim()) {
        box.classList.remove('hidden'); box.value = ''; box.focus();
        toast('書き出した文字列を貼りつけて、もう一度おしてください。'); return;
      }
      if (ENG.importSave(box.value)) { toast('読みこみました。'); pot = []; go('shop'); }
      else toast('うまく読めませんでした。');
    };
    $('#btnReset').onclick = function () {
      modal({
        title: '最初からやりなおしますか？',
        html: '<p>レシピ帳も、お店も、ぜんぶ消えます。<br>もとにはもどせません。</p>',
        buttons: [{ label: 'やめる' }, {
          label: 'やりなおす', cls: 'danger', fn: function () {
            ENG.setState(ENG.freshState()); ENG.refreshQuests(); ENG.rollMarket(); ENG.save();
            pot = []; go('shop'); toast('新しい一日がはじまりました。');
          }
        }]
      });
    };
  }

  /* ==========================================================
     配線
     ========================================================== */
  function bind() {
    $$('[data-go]').forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
    $('#btnOpenShop').onclick = openShop;
    $('#btnStir').onclick = doStir;
    $('#btnQuick').onclick = function () { finishCook(false); };
    $('#btnWorkQuit').onclick = function () { stage = 'pot'; WORLD.craftEnd(); renderCraft(); };
    WORLD.on.slot = function (i) { if (cur === 'shop' || cur === 'display') { dSlot = i; if (cur === 'shop') go('display'); else renderDisplay(); } };
    bindView();
    addEventListener('resize', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe($('#screens'));
    document.addEventListener('pointerdown', function (e) { SND.wake(); if (e.target.closest && e.target.closest('button')) SND.tap(); }, true);
    $$('#scr-book .tab').forEach(function (t) {
      t.onclick = function () {
        $$('#scr-book .tab').forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        $('#bookRecipes').classList.toggle('hidden', t.dataset.tab !== 'recipes');
        $('#bookMats').classList.toggle('hidden', t.dataset.tab !== 'mats');
      };
    });
    $('#modal').onclick = function (e) { if (e.target.id === 'modal' && $$('#modalBtns .wbtn').length > 1) closeModal(); };
    document.addEventListener('visibilitychange', SND.sync);
    bindConfig();
  }

  global.UI = { go: go, bind: bind, refreshTop: refreshTop, toast: toast, modal: modal, render: render };
})(window);
