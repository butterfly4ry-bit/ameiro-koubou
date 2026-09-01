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
            s.actions--; inMarket = true; ENG.save(); go('market');
          }
        }]
      });
      return;
    }
    cur = name;
    ART.stopAnim();
    $$('.screen').forEach(function (el) { el.classList.toggle('on', el.id === 'scr-' + name); });
    $$('#navbar .nav').forEach(function (b) { b.classList.toggle('on', b.dataset.go === name); });
    render(name);
    refreshTop();
    window.scrollTo(0, 0);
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
  }

  /* ==========================================================
     店内
     ========================================================== */
  function renderShop() {
    var s = S();
    s.jarColors = ENG.jarColors();
    s.showCandies = ENG.showCandies();
    var pix = ART.drawRoom($('#roomCanvas'), s);
    var mood = ART.moodOf(s.day);
    ART.animate($('#roomCanvas'), pix, {
      seed: 'room' + s.day, count: mood.night ? 20 : 15,
      colors: mood.night ? ['#fff8dc', '#dcd0ff', '#c8e4ff'] : ['#fff3b8', '#ece0ff', '#d8ecff']
    });
    $('#roomCaption').textContent = '【' + mood.name + '】' +
      mood.lines[(s.day + Object.keys(s.recipes).length) % mood.lines.length];
    var stock = ENG.stockCount();
    var msg = [];
    msg.push(s.day + '日目の朝。のこりの行動は <b>' + s.actions + '</b> 回。');
    msg.push('つくった飴のストックは <b>' + stock + '</b> 個です。');
    var oq = ENG.openQuests().length;
    if (oq) msg.push('とどいた手紙が <b>' + oq + '</b> 通あります。');
    if (!stock) msg.push('<span class="hint">※ 飴がないと、お客さんに出すものがありません。</span>');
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
    $('#exploreResult').classList.add('hidden');
    $('#scr-explore .hd').classList.remove('hidden');
    box.classList.remove('hidden');
    box.innerHTML = '';
    DATA.PLACES.forEach(function (pl) {
      var unlocked = s.day >= pl.unlockDay;
      var d = document.createElement('div');
      d.className = 'placecard';
      var img = '<img src="' + ART.placeThumb(pl.id, s.day) + '" alt="">';
      d.innerHTML = img +
        '<span class="pname">' + esc(unlocked ? pl.name : '？？？') + '</span>' +
        '<span class="pdesc">' + esc(unlocked ? pl.desc : (pl.unlockDay + '日目から行けるようになります')) + '</span>';
      if (unlocked) d.onclick = function () { doExplore(pl); };
      else d.style.filter = 'grayscale(.85) brightness(.98)';
      box.appendChild(d);
    });
  }
  function doExplore(pl) {
    var s = S();
    if (s.actions <= 0) { toast('今日はもう歩きまわれません。'); return; }
    var r = ENG.exploreAt(pl.id);
    $('#placeList').classList.add('hidden');
    $('#scr-explore .hd').classList.add('hidden');
    $('#exploreResult').classList.remove('hidden');
    var ppix = ART.drawPlace($('#placeCanvas'), pl.id, S().day);
    ART.animate($('#placeCanvas'), ppix, { seed: 'place' + pl.id, count: 12 });
    var counts = {};
    r.got.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    $('#exploreText').innerHTML = esc(pl.name) + 'を歩きました。<br>' +
      (r.got.length ? 'かごの中に、' + r.got.length + 'つ。' : 'なにも見つかりませんでした。');
    var g = $('#exploreGot'); g.innerHTML = '';
    Object.keys(counts).forEach(function (id) {
      var isNew = r.news.indexOf(id) >= 0;
      g.innerHTML += '<div class="matcell"><img src="' + ART.matURL(id) + '" alt="">' +
        '<span class="mn">' + esc(MAT[id].name) + '</span>' +
        '<span class="mq">×' + counts[id] + '</span>' +
        (isNew ? '<span class="newmark">はじめて！</span>' : '') + '</div>';
    });
    ENG.save();
    refreshTop();
  }

  /* ==========================================================
     商店
     ========================================================== */
  function renderMarket() {
    var s = S(), box = $('#marketList');
    box.innerHTML = '';
    ENG.marketItems().forEach(function (id) {
      var m = MAT[id];
      var card = document.createElement('div');
      card.className = 'shopcard';
      card.innerHTML = '<img src="' + ART.matURL(id) + '" alt="">' +
        '<div class="info"><span class="nm">' + esc(m.name) + '</span>' +
        '<span class="ds">' + esc(m.desc) + '</span>' +
        '<span class="pr">' + m.price + 'G　もっている：' + (s.mats[id] || 0) + '</span></div>';
      var b = document.createElement('button');
      b.className = 'wbtn small';
      b.textContent = '買う';
      b.disabled = s.gold < m.price;
      b.onclick = function () {
        if (ENG.buyMat(id)) { toast(m.name + 'を買いました。'); ENG.save(); renderMarket(); refreshTop(); }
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
  function renderCraft() {
    var s = S(), cap = ENG.potCapacity();
    ART.drawPot($('#potCanvas'), pot, false);
    var sl = $('#potSlots'); sl.innerHTML = '';
    for (var i = 0; i < 4; i++) {
      (function (i) {
        var d = document.createElement('div');
        if (i >= cap) { d.className = 'slot locked'; }
        else if (pot[i]) {
          d.className = 'slot filled';
          d.innerHTML = '<img src="' + ART.matURL(pot[i]) + '" alt="">';
          d.onclick = function () { pot.splice(i, 1); renderCraft(); };
        } else { d.className = 'slot'; }
        sl.appendChild(d);
      })(i);
    }
    var names = pot.map(function (id) { return MAT[id].name; });
    $('#craftHint').innerHTML = pot.length
      ? 'なべの中：' + esc(names.join('　＋　')) + '<br><span class="hint">煮つめると ' + ENG.batchSize() + '個 できます。</span>'
      : '素材をえらんで、なべに入れましょう。<br><span class="hint">ちがう素材を' + cap + 'つまで。もう一度おすと取り出せます。</span>';
    $('#btnCook').disabled = pot.length === 0;

    var box = $('#matList'); box.innerHTML = '';
    var ids = Object.keys(s.mats).filter(function (id) { return s.mats[id] > 0 && MAT[id]; });
    ids.sort(function (a, b) { return (MAT[a].sweetener ? 0 : 1) - (MAT[b].sweetener ? 0 : 1) || a.localeCompare(b); });
    if (!ids.length) box.innerHTML = '<p class="hint">素材がありません。森や街へ出かけましょう。</p>';
    ids.forEach(function (id) {
      var used = pot.filter(function (x) { return x === id; }).length;
      var left = s.mats[id] - used;
      var c = document.createElement('div');
      c.className = 'matcell' + (left <= 0 ? ' dim' : '') + (used ? ' sel' : '');
      c.innerHTML = '<img src="' + ART.matURL(id) + '" alt="">' +
        '<span class="mn">' + esc(MAT[id].name) + '</span>' +
        '<span class="mq">' + left + '</span>';
      c.onclick = function () {
        if (used) { pot.splice(pot.indexOf(id), 1); renderCraft(); return; }
        if (left <= 0) { toast('もうありません。'); return; }
        if (pot.length >= ENG.potCapacity()) { toast('なべがいっぱいです。'); return; }
        pot.push(id); renderCraft();
      };
      c.oncontextmenu = function (e) { e.preventDefault(); showMatInfo(id); };
      box.appendChild(c);
    });
  }
  function showMatInfo(id) {
    var m = MAT[id];
    modal({ title: m.name, html: '<p>' + esc(m.desc) + '</p>' });
  }

  function doCook() {
    if (!pot.length) return;
    var mats = pot.slice();
    ART.drawPot($('#potCanvas'), mats, true);
    $('#btnCook').disabled = true;
    setTimeout(function () {
      var r = ENG.cook(mats);
      if (!r.ok) { toast(r.msg); renderCraft(); return; }
      pot = [];
      ENG.save();
      var cd = r.candy, rec = S().recipes[r.key];
      var known = rec.known;
      var tags = cd.traits.map(function (t) { return known.indexOf(t) >= 0 ? tagHTML(t) : unknownTag(); }).join('');
      modal({
        title: (r.isNew ? '✧ はじめての飴 ✧' : 'できあがり'),
        html: '<div style="text-align:center">' +
          '<img src="' + ART.candyURL(cd) + '" style="image-rendering:pixelated;width:88px;height:88px">' +
          '<p style="margin:4px 0 2px;font-size:1.05rem">' + esc(rec.name) + '　<span class="hint">×' + r.count + '</span></p>' +
          '<div class="tags" style="justify-content:center">' + tags + '</div>' +
          '<p class="hint" style="margin-top:8px">' +
          (r.isNew ? 'まだ、どんな飴なのか分かりません。<br>お客さんに食べてもらいましょう。'
            : (known.length >= cd.traits.length ? 'この飴のことは、もうよく知っています。' : 'まだ分かっていない特徴があります。')) +
          '</p></div>',
        buttons: [{ label: 'よし', cls: 'accent' }]
      });
      renderCraft(); refreshTop();
    }, 620);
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
      e.innerHTML = '<img src="' + ART.candyURL(cd) + '" alt="">' +
        '<div style="flex:1;min-width:0">' +
        '<span class="en">' + esc(rec.name) + (complete ? ' <span class="newmark">✓ 解明</span>' : '') + '</span>' +
        '<span class="em">' + esc(matNames) + '　／　在庫 ' + (s.stock[k] || 0) + '個</span>' +
        '<div class="tags">' + tags + '</div>' +
        '<div class="pricehint">' + price + '　（' + rec.sold + '個 売れました）</div>' +
        '</div>';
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
      e.innerHTML = '<img src="' + ART.matURL(id) + '" alt="">' +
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
    s.jarColors = ENG.jarColors(); s.showCandies = ENG.showCandies();
    var dpix = ART.drawRoom($('#decorCanvas'), s);
    ART.animate($('#decorCanvas'), dpix, { seed: 'decor' + s.day, count: 12 });

    var tabs = $('#decorTabs'); tabs.innerHTML = '';
    DATA.DECOR_SLOTS.concat([{ id: 'up', name: '設備' }]).forEach(function (sl) {
      var b = document.createElement('button');
      b.className = 'tab' + (decorTab === sl.id ? ' on' : '');
      b.textContent = sl.name;
      b.onclick = function () { decorTab = sl.id; ART.stopAnim(); renderDecor(); };
      tabs.appendChild(b);
    });

    var box = $('#decorList'); box.innerHTML = '';
    if (decorTab === 'up') {
      DATA.UPGRADES.forEach(function (u) {
        var owned = !!s.upgrades[u.id];
        var card = document.createElement('div');
        card.className = 'shopcard decorcard' + (owned ? ' equipped' : '');
        card.innerHTML = '<img src="' + ART.upgradeThumb(u) + '" alt="">' +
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
      card.innerHTML = '<img src="' + ART.decorThumb(d) + '" alt="">' +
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
    serveQ = ENG.pickGuests(); serveIdx = 0; dayGold = 0; dayLog = [];
    if (!serveQ.length) { finishDay(); return; }
    go('serve');
  }

  function renderServe() {
    var s = S(), cust = serveQ[serveIdx];
    if (!cust) { finishDay(); return; }
    var gpix = ART.drawGuest($('#guestCanvas'), cust, s);
    ART.animate($('#guestCanvas'), gpix, { seed: 'guest' + cust.id + s.day, count: 9 });
    var qs = ENG.questsFor(cust.id);
    var greet = cust.greet[Math.floor(Math.random() * cust.greet.length)];
    if (qs.length && Math.random() < .7) greet = '「先日の手紙、読んでくれましたか？　' + qs[0].want.map(function (t) { return T[t].label; }).join('で、') + 'な飴を……」';
    $('#guestSpeech').textContent = greet;

    var met = s.metCust[cust.id] || 0;
    var info = '<b>' + esc(cust.name) + '</b>（' + esc(cust.title) + '）　' + (serveIdx + 1) + '人目 / ' + serveQ.length + '人';
    var hints = [];
    if (met >= 1) hints.push(cust.focus.map(function (f) { return CL[f]; }).join('と') + 'に敏感');
    if (met >= 3 && cust.likes.length) hints.push('「' + T[cust.likes[0]].label + '」がすき');
    if (met >= 6 && cust.likes.length > 2) hints.push('「' + T[cust.likes[2]].label + '」もすき');
    if (met >= 8 && cust.dislikes.length) hints.push('「' + T[cust.dislikes[0]].label + '」は苦手');
    if (hints.length) info += '<br><span class="hint">わかっていること：' + esc(hints.join('・')) + '</span>';
    else info += '<br><span class="hint">はじめてのお客さんです。何度か会うと、好みが見えてきます。</span>';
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
      var c = document.createElement('div');
      c.className = 'candycell' + (rec.sold === 0 ? ' new' : '');
      c.innerHTML = '<img src="' + ART.candyURL(cd) + '" alt="">' +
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
  }

  function doSell(key, cust) {
    var r = ENG.sell(key, cust);
    if (!r) { toast('その飴はもうありません。'); renderServe(); return; }
    dayGold += r.price; 
    dayLog.push(cust.name + 'に「' + ENG.displayName(key) + '」を ' + r.price + 'G');
    var face = { great: '✧ とても喜んでいます ✧', good: '喜んでいます', ok: 'ふつうの反応です', meh: '少し残念そうです' }[r.verdict];
    var found = r.found.length
      ? '<div class="tags" style="justify-content:center">' + r.found.map(tagHTML).join('') + '</div>' +
        '<p class="newmark" style="text-align:center">レシピ帳に書きこみました</p>'
      : '<p class="hint" style="text-align:center">新しく分かったことはありませんでした。</p>';
    var qhtml = '';
    if (r.quest) {
      qhtml = '<div class="letter" style="margin-top:10px"><div class="from">依頼 達成！</div>' +
        '<div class="body">「' + esc(r.quest.text) + '」</div>' +
        '<div class="want">お礼に ' + r.quest.gold + 'G' +
        (r.quest.unlockMat ? ' と ' + esc(MAT[r.quest.unlockMat].name) + ' を2つ' : '') + ' もらいました。</div></div>';
    }
    var allNote = r.allKnown ? '<p class="hint" style="text-align:center">この飴の特徴は、すべて分かりました。</p>' : '';
    modal({
      title: cust.name + 'の感想',
      html: '<div style="text-align:center">' +
        '<img src="' + ART.candyURL(r.candy) + '" style="image-rendering:pixelated;width:64px;height:64px">' +
        '</div>' +
        '<p>' + r.lines.map(esc).join('<br>') + '</p>' +
        '<p style="text-align:center">' + esc(face) + '<br><b>' + r.price + 'G</b> はらってくれました。</p>' +
        found + allNote + qhtml,
      buttons: [{ label: 'つぎへ', cls: 'accent', fn: nextGuest }]
    });
    refreshTop();
  }

  function nextGuest() {
    serveIdx++;
    if (serveIdx >= serveQ.length) { finishDay(); return; }
    renderServe();
  }

  function finishDay() {
    var s = S();
    var day = s.day;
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
    $('#btnCook').onclick = doCook;
    $('#btnClearPot').onclick = function () { pot = []; renderCraft(); };
    $$('#scr-book .tab').forEach(function (t) {
      t.onclick = function () {
        $$('#scr-book .tab').forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        $('#bookRecipes').classList.toggle('hidden', t.dataset.tab !== 'recipes');
        $('#bookMats').classList.toggle('hidden', t.dataset.tab !== 'mats');
      };
    });
    $('#modal').onclick = function (e) { if (e.target.id === 'modal') closeModal(); };
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') ART.stopAnim();
      else render(cur);
    });
    bindConfig();
  }

  global.UI = { go: go, bind: bind, refreshTop: refreshTop, toast: toast, modal: modal, render: render };
})(window);
