/* ============================================================
   main.js — はじまり
   ============================================================ */
(function () {
  'use strict';

  var loaded = ENG.load();
  if (!loaded) ENG.setState(ENG.freshState());
  ENG.refreshQuests();
  if (!ENG.state().market) ENG.rollMarket();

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
        '<p><b>素材をあつめて</b> → <b>飴をつくって</b> → <b>お客さんに食べてもらう</b>。<br>' +
        'できたばかりの飴が、どんな飴なのかは まだ分かりません。<br>' +
        'お客さんの感想を聞くたびに、レシピ帳に少しずつ書きこまれていきます。</p>' +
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
