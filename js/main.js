/* ============================================================
   main.js — はじまり
   ============================================================ */
(function () {
  'use strict';

  var loaded = ENG.load();
  if (!loaded) ENG.setState(ENG.freshState());
  ENG.refreshQuests();
  if (!ENG.state().market) ENG.rollMarket();

  if (!WORLD.init(document.getElementById('stage'))) {
    var no = document.createElement('div'); no.className = 'nogl';
    no.innerHTML = '<p>ごめんなさい。この端末のブラウザでは、立体の絵（WebGL2）が表示できないようです。<br>ブラウザを新しくするか、別の端末でためしてみてください。</p>';
    document.body.appendChild(no); return;
  }
  UI.bind();
  UI.go('shop');
  document.getElementById('nameInput').value = ENG.state().shopName;

  if (!loaded) {
    UI.modal({
      title: 'ようこそ、あめいろ工房へ',
      html:
        '<p>あなたは飴がだいすきな、やさしい魔法使い。<br>' +
        '森のはずれの小さなお店で、飴をつくって暮らしています。</p>' +
        '<p class="sparkleline">✧ ・ ✧ ・ ✧</p>' +
        '<p><b>まぜて、まるめて、殻をわる</b>と、ガラス玉のような飴が出てきます。<br>' +
        'どんな飴なのかは、まだ分かりません。中の景色と、お客さんの感想がヒントです。</p>' +
        '<p class="hint">一日にできる行動は3回（探索・買いもの）。<br>' +
        '飴づくりは何度でも。「お店をひらく」と一日が終わります。</p>',
      buttons: [{ label: 'はじめる', cls: 'accent' }]
    });
  }

  /* 離れるときに自動で記録 */
  window.addEventListener('pagehide', function () { try { ENG.save(); } catch (e) { } });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { try { ENG.save(); } catch (e) { } }
  });

  /* オフラインで開けるように */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { });
    });
  }
})();
