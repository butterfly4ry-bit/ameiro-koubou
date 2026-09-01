/* ============================================================
   data.js — 世界のデータ（特徴・素材・お客さん・依頼・お店）
   ============================================================ */
(function (global) {
  'use strict';

  /* -------------------------------------------------- 特徴 */
  // cat: taste 味 / aroma 香り / look 見た目 / texture 食感 / magic 魔法
  var TRAITS = {
    /* --- 味 --- */
    sweet:     { label: '甘い',           cat: 'taste',   note: 'まるい甘さがふわりとひろがる' },
    mellow:    { label: '少し甘い',       cat: 'taste',   note: 'ひかえめな甘さがのこる' },
    sour:      { label: 'すっぱい',       cat: 'taste',   note: 'きゅっとすっぱさが走る' },
    bitter:    { label: 'ほろにが',       cat: 'taste',   note: 'ほんのり苦みが顔を出す' },
    salty:     { label: 'ほんのり塩気',   cat: 'taste',   note: 'かすかな塩気が甘さを引き立てる' },
    rich:      { label: 'こっくり',       cat: 'taste',   note: 'こっくりと濃い味がつづく' },
    spicy:     { label: 'ぴりり',         cat: 'taste',   note: 'したの先がぴりりとしびれる' },
    deep:      { label: '深い味わい',     cat: 'taste',   note: '奥のほうに味の層がある' },
    /* --- 香り --- */
    fresh:     { label: 'さわやか',       cat: 'aroma',   note: 'すうっと涼しい風のような香り' },
    floral:    { label: '花のような香り', cat: 'aroma',   note: '花びらみたいな香りが立つ' },
    forest:    { label: '森の香り',       cat: 'aroma',   note: '木もれ日と土のにおいがする' },
    sweetsmell:{ label: '甘い香り',       cat: 'aroma',   note: '焼き菓子みたいな甘い香り' },
    milky:     { label: 'ミルクの香り',   cat: 'aroma',   note: 'あたたかいミルクの香り' },
    herbal:    { label: '草の香り',       cat: 'aroma',   note: '青い草をちぎった時の香り' },
    spice:     { label: 'スパイスの香り', cat: 'aroma',   note: '遠い国の香辛料の香り' },
    water:     { label: '水辺の香り',     cat: 'aroma',   note: '雨あがりの川べりの匂い' },
    /* --- 見た目 --- */
    sparkle:   { label: 'きらきら',       cat: 'look',    note: '光をうけて粒がきらめく' },
    clear:     { label: 'すきとおる',     cat: 'look',    note: '向こう側がすけて見える' },
    rainbow:   { label: 'にじいろ',       cat: 'look',    note: '角度でいろが移りかわる' },
    pale:      { label: 'やわらかな色',   cat: 'look',    note: 'ぼんやりやさしい色あい' },
    vivid:     { label: 'あざやか',       cat: 'look',    note: 'はっとするほど色が濃い' },
    moonlit:   { label: '月あかりの色',   cat: 'look',    note: '夜の月みたいに白く光る' },
    /* --- 食感 --- */
    smooth:    { label: 'つるつる',       cat: 'texture', note: '舌の上をつるりと転がる' },
    crunch:    { label: 'ぱりぱり',       cat: 'texture', note: '噛むとぱりんと割れる' },
    melt:      { label: 'とろける',       cat: 'texture', note: '口の中でゆっくりとける' },
    chewy:     { label: 'もちもち',       cat: 'texture', note: 'むにっと歯にくっつく' },
    fizzy:     { label: 'しゅわしゅわ',   cat: 'texture', note: '小さな泡がはじける' },
    soft:      { label: 'ふんわり',       cat: 'texture', note: 'かるくてやわらかい' },
    /* --- 魔法 --- */
    sleepy:    { label: 'ねむけをさそう',       cat: 'magic', note: 'まぶたがゆっくり重くなる' },
    cheer:     { label: '元気がわく',           cat: 'magic', note: '足の先まで元気がめぐる' },
    calm:      { label: '心が落ちつく',         cat: 'magic', note: '胸のざわつきが静まっていく' },
    glow:      { label: '小さな灯りがともる',   cat: 'magic', note: '指先がぽうっと光る' },
    memory:    { label: 'やさしい記憶がよみがえる', cat: 'magic', note: '昔の日のことを思い出す' },
    warm:      { label: 'からだがぽかぽか',     cat: 'magic', note: 'おなかの奥があたたかくなる' },
    lucky:     { label: '小さな幸運',           cat: 'magic', note: 'なんだかいい事がありそうな気がする' },
    clearmind: { label: '頭がすっきり',         cat: 'magic', note: '考えごとの霧が晴れる' },
    quiet:     { label: '音がやわらぐ',         cat: 'magic', note: 'まわりの音がやさしく遠のく' },
    aftertaste:{ label: '後味すっきり',         cat: 'magic', note: '食べたあとが気持ちいい' },
    complex:   { label: '複雑な味',             cat: 'taste', note: 'いくつもの味がかさなっている' }
  };
  var CAT_LABEL = { taste: '味', aroma: '香り', look: '見た目', texture: '食感', magic: '魔法' };

  /* -------------------------------------------------- 素材 */
  // shape: berry/flower/leaf/crystal/drop/jar/root/powder/mushroom/acorn/fluff/shell/citrus/bottle
  var MATERIALS = [
    /* ---- 森 ---- */
    { id:'acorn', name:'どんぐり', shape:'acorn', c:{main:'#b98450',dark:'#8a5c31',light:'#dcb182',accent:'#6d4623'},
      traits:{bitter:2,forest:2,crunch:3,deep:1}, rarity:1, places:['forest'],
      desc:'ころんと固い、森の子。噛むとぱりんと鳴る。' },
    { id:'firbud', name:'もみの若芽', shape:'leaf', c:{main:'#6fa25c',dark:'#456b39',light:'#a7cd8e',accent:'#d7e8b6'},
      traits:{forest:3,fresh:2,herbal:1,clearmind:1}, rarity:2, places:['forest'],
      desc:'春さきの木のてっぺんにだけ出る、やわらかい芽。' },
    { id:'wildberry', name:'木いちご', shape:'berry', c:{main:'#d1495b',dark:'#963044',light:'#eb8393',accent:'#6fa25c'},
      traits:{sweet:2,sour:2,vivid:2,sweetsmell:1}, rarity:1, places:['forest'],
      desc:'とげのある枝のかげに、こっそり実っている。' },
    { id:'foresthoney', name:'森のはちみつ', shape:'jar', c:{main:'#e0a437',dark:'#a97318',light:'#f5cd76',accent:'#7a5630'},
      traits:{sweet:4,sweetsmell:3,melt:2,warm:1}, rarity:2, places:['forest'], sweetener:true,
      desc:'木のうろの中。分けてもらうときは、そっと。' },
    { id:'mossdrop', name:'こけのしずく', shape:'drop', c:{main:'#8fc0a8',dark:'#4f8570',light:'#c6e6d6',accent:'#eaf7f0'},
      traits:{water:2,clear:2,calm:2,smooth:1}, rarity:2, places:['forest','water'],
      desc:'朝いちばん、こけの先にたまる小さな水。' },
    { id:'sapgem', name:'樹液のかけら', shape:'crystal', c:{main:'#c98a3c',dark:'#8a5a20',light:'#f0c179',accent:'#fff0cd'},
      traits:{sweet:2,deep:2,chewy:3,forest:1,memory:1}, rarity:3, places:['forest'],
      desc:'長い時間をかけて固まった樹の涙。琥珀色。' },
    { id:'mushroom', name:'やさしいきのこ', shape:'mushroom', c:{main:'#e5c6a0',dark:'#a98863',light:'#f6e5cd',accent:'#c98d8d'},
      traits:{deep:2,forest:2,soft:2,quiet:2}, rarity:2, places:['forest'],
      desc:'ふまれても怒らない、まるい傘のきのこ。' },
    /* ---- 草原 ---- */
    { id:'mint', name:'ミント', shape:'leaf', c:{main:'#63b58b',dark:'#3a7a58',light:'#9fdcb8',accent:'#dff5e8'},
      traits:{fresh:4,herbal:2,clearmind:2,aftertaste:2}, rarity:1, places:['meadow'], price:8,
      desc:'風の通り道にいっぱい生えている。すうっとする。' },
    { id:'chamomile', name:'カモミール', shape:'flower', c:{main:'#f6ecc9',dark:'#c9b477',light:'#fffbe9',accent:'#e6b93c'},
      traits:{floral:3,mellow:1,calm:3,sleepy:2,soft:1}, rarity:1, places:['meadow'], price:10,
      desc:'りんごに似た香り。夜のお茶によく使われる。' },
    { id:'lemongrass', name:'レモングラス', shape:'leaf', c:{main:'#a8c46a',dark:'#71903e',light:'#d3e6a2',accent:'#f0f5c9'},
      traits:{fresh:3,herbal:2,sour:1,cheer:1}, rarity:2, places:['meadow'],
      desc:'細長い葉。手でこすると、明るい香りが立つ。' },
    { id:'clover', name:'よつばのクローバー', shape:'leaf', c:{main:'#7db85e',dark:'#4f7d38',light:'#b3dd97',accent:'#f2f7c4'},
      traits:{herbal:2,pale:2,lucky:3,soft:1}, rarity:3, places:['meadow'],
      desc:'見つけると、その日はちょっとだけ機嫌がよくなる。' },
    { id:'dandelion', name:'たんぽぽの綿毛', shape:'fluff', c:{main:'#f2ead6',dark:'#c6b894',light:'#ffffff',accent:'#d8c78e'},
      traits:{soft:3,pale:2,quiet:1,fresh:1}, rarity:1, places:['meadow'],
      desc:'息をふきかけると、レシピ帳の上まで飛んでいく。' },
    { id:'lavender', name:'ラベンダー', shape:'flower', c:{main:'#a58fce',dark:'#6d5a99',light:'#cfc0eb',accent:'#7d9a63'},
      traits:{floral:4,calm:2,sleepy:2,pale:2}, rarity:2, places:['meadow'], price:14,
      desc:'紫の穂。ほすと、香りだけがいつまでも残る。' },
    { id:'fieldberry', name:'野いちご', shape:'berry', c:{main:'#e2596b',dark:'#a63348',light:'#f79aa6',accent:'#78ad5f'},
      traits:{sweet:3,sour:1,vivid:3,sweetsmell:2}, rarity:1, places:['meadow'],
      desc:'太陽をいっぱい浴びた、小さくて赤い実。' },
    /* ---- 水辺 ---- */
    { id:'waterlily', name:'すいれんの花', shape:'flower', c:{main:'#f3c3d2',dark:'#c0879b',light:'#fde6ee',accent:'#7fb08a'},
      traits:{floral:3,water:2,clear:1,calm:2}, rarity:2, places:['water'],
      desc:'水の上でしずかに開く。夕方には閉じてしまう。' },
    { id:'riverdrop', name:'川のしずく', shape:'drop', c:{main:'#87c3dd',dark:'#4c8aa8',light:'#c2e5f3',accent:'#eefaff'},
      traits:{water:3,clear:3,smooth:2,fizzy:1}, rarity:1, places:['water'],
      desc:'流れの速いところの水は、少しだけ泡を含んでいる。' },
    { id:'crystal', name:'水晶のかけら', shape:'crystal', c:{main:'#cfe6f2',dark:'#8fb3c6',light:'#ffffff',accent:'#e9d9ff'},
      traits:{sparkle:3,clear:3,smooth:2,glow:1}, rarity:3, places:['water'], price:38,
      desc:'川底で光るもの。飴に入れると音が澄む、という噂。' },
    { id:'primrose', name:'月見草', shape:'flower', c:{main:'#f7f2c8',dark:'#c8bd7e',light:'#fffdec',accent:'#b9c4e8'},
      traits:{floral:2,moonlit:3,sleepy:2,quiet:2}, rarity:3, places:['water'],
      desc:'日が落ちてから咲く花。朝にはもうしぼんでいる。' },
    { id:'riversalt', name:'川べりの塩', shape:'powder', c:{main:'#f0f2ee',dark:'#bcc2bd',light:'#ffffff',accent:'#d8e4e2'},
      traits:{salty:3,water:1,crunch:1,clearmind:1}, rarity:1, places:['water'], price:7,
      desc:'岩のくぼみで水が乾いてできた、ざらざらの結晶。' },
    { id:'shell', name:'あおい貝がら', shape:'shell', c:{main:'#a9c9d8',dark:'#6b93a6',light:'#dceef5',accent:'#f0e2d0'},
      traits:{water:2,pale:2,smooth:2,quiet:2,memory:1}, rarity:2, places:['water'],
      desc:'耳にあてると、遠くの波の音がする気がする。' },
    /* ---- 街 / 商店 ---- */
    { id:'sugar', name:'砂糖', shape:'powder', c:{main:'#fbf6ea',dark:'#cfc4ab',light:'#ffffff',accent:'#efe4c9'},
      traits:{sweet:4,clear:1,smooth:1}, rarity:1, places:[], price:6, staple:true, sweetener:true,
      desc:'飴づくりの土台。これがないと、飴はかたちにならない。' },
    { id:'brownsugar', name:'きび砂糖', shape:'powder', c:{main:'#d8ab6b',dark:'#a67c3c',light:'#f0d3a4',accent:'#8a5f28'},
      traits:{sweet:3,rich:3,deep:2,warm:1}, rarity:2, places:[], price:13, staple:true, sweetener:true,
      desc:'こっくりした甘さ。冬の飴によく合う。' },
    { id:'lemon', name:'レモン', shape:'citrus', c:{main:'#f2d34a',dark:'#c2a018',light:'#fbee9d',accent:'#a8c04a'},
      traits:{sour:4,fresh:3,vivid:2}, rarity:1, places:[], price:10, staple:true,
      desc:'南の島から船で来る。切ると部屋じゅうが明るくなる。' },
    { id:'milk', name:'ミルク', shape:'bottle', c:{main:'#fbf7ee',dark:'#d3cbb8',light:'#ffffff',accent:'#e8d9b4'},
      traits:{milky:3,mellow:2,smooth:2,soft:2,calm:1}, rarity:1, places:[], price:12, staple:true,
      desc:'となりの牧場から毎朝とどく。あたたかいうちに使う。' },
    { id:'vanilla', name:'バニラの鞘', shape:'root', c:{main:'#6a4b33',dark:'#432d1c',light:'#9c7550',accent:'#f0e0c0'},
      traits:{sweetsmell:4,mellow:2,rich:1,calm:1}, rarity:3, places:[], price:26,
      desc:'黒い鞘の中に、小さな種がぎっしり。香りの王さま。' },
    { id:'cacao', name:'カカオ', shape:'acorn', c:{main:'#7c4a2c',dark:'#4d2b16',light:'#a9714a',accent:'#e0b581'},
      traits:{bitter:3,rich:3,deep:2,spice:1}, rarity:2, places:[], price:22,
      desc:'苦くて濃い。おとなのお客さんに人気がある。' },
    { id:'ginger', name:'しょうが', shape:'root', c:{main:'#e0c38a',dark:'#a98d55',light:'#f4e2bb',accent:'#c98f45'},
      traits:{spicy:4,spice:2,warm:3,cheer:1}, rarity:1, places:[], price:14, staple:true,
      desc:'ぴりっとして、からだの奥からあたたかくなる。' },
    { id:'stardust', name:'星のかけら', shape:'crystal', c:{main:'#f6e9a8',dark:'#c9ab4f',light:'#fffbe0',accent:'#bfa8e8'},
      traits:{sparkle:4,moonlit:2,glow:3,lucky:2,rainbow:1}, rarity:3, places:[], price:62,
      desc:'流れ星が落ちた朝にだけ、市場にならぶ。' },
    { id:'rainbowdust', name:'虹の粉', shape:'powder', c:{main:'#e8b8d8',dark:'#b184a8',light:'#fbe6f2',accent:'#8fd0e0'},
      traits:{rainbow:4,sparkle:3,vivid:2,cheer:2}, rarity:3, places:[], price:70,
      desc:'雨あがりの虹の足もとを、そっと削って集めたもの。' },
    { id:'beehoney', name:'はちみつ', shape:'jar', c:{main:'#eeb43c',dark:'#b8811a',light:'#f9d987',accent:'#7a5630'},
      traits:{sweet:3,sweetsmell:2,melt:2,warm:1}, rarity:1, places:[], price:16, staple:true, sweetener:true,
      desc:'町の養蜂家のもの。とろりと重い。' },
    /* ---- 街のうら通り（あとから解放） ---- */
    { id:'oldbook', name:'古い紙のかけら', shape:'jar', c:{main:'#e0d2ae',dark:'#ab9a74',light:'#f4ead0',accent:'#8a7550'},
      traits:{memory:3,quiet:2,deep:1,pale:1}, rarity:3, places:['town'],
      desc:'読めない文字が書いてある。飴に溶かすと記憶の味がする。' },
    { id:'bellflower', name:'鐘の花', shape:'flower', c:{main:'#8fb8e0',dark:'#5a7fa8',light:'#c6dcf2',accent:'#f0e8c0'},
      traits:{floral:2,quiet:3,clear:2,glow:1}, rarity:3, places:['town'],
      desc:'風がふくと本当にちいさく鳴る。街の塔のふもとに咲く。' },
    { id:'chimneysoot', name:'やさしい煤', shape:'powder', c:{main:'#8d8a8a',dark:'#5c5a5a',light:'#c0bcbc',accent:'#e0b581'},
      traits:{bitter:2,warm:2,deep:2,quiet:1}, rarity:2, places:['town'],
      desc:'パン屋の煙突の。焦げの香りが、なぜかなつかしい。' }
  ];
  var MAT = {}; MATERIALS.forEach(function (m) { MAT[m.id] = m; });

  /* -------------------------------------------------- 場所 */
  var PLACES = [
    { id:'forest', name:'木もれ日の森',  desc:'苔と木の実と、静けさ。',       unlockDay:1 },
    { id:'meadow', name:'風のとおる草原', desc:'ハーブと花がゆれている。',     unlockDay:1 },
    { id:'water',  name:'ほとりの水辺',  desc:'透きとおったものが見つかる。', unlockDay:2 },
    { id:'town',   name:'街のうら通り',  desc:'古いものと、めずらしいもの。', unlockDay:5 }
  ];

  /* -------------------------------------------------- 組み合わせの秘密 */
  // need: 素材ID、add: 追加される特徴、name: 特別な名前
  var COMBOS = [
    { need:['lemon','mint'],            add:{aftertaste:3,fresh:2},  name:'そよ風のレモン飴' },
    { need:['chamomile','milk'],        add:{sleepy:3,calm:3,soft:1},name:'おやすみ飴' },
    { need:['cacao','brownsugar'],      add:{deep:3,rich:2},         name:'夜色のカカオ飴' },
    { need:['lemon','riversalt'],       add:{cheer:2,clearmind:2},   name:'夏の塩レモン飴' },
    { need:['stardust','crystal'],      add:{glow:3,sparkle:3},      name:'星屑の飴' },
    { need:['lavender','foresthoney'],  add:{calm:3,sleepy:2},       name:'野原のまどろみ飴' },
    { need:['ginger','beehoney'],       add:{warm:3,cheer:2},        name:'ぽかぽか飴' },
    { need:['wildberry','fieldberry'],  add:{vivid:2,sweetsmell:2},  name:'ふたつぶ苺の飴' },
    { need:['acorn','mushroom'],        add:{forest:3,memory:2},     name:'森のささやき飴' },
    { need:['primrose','riverdrop'],    add:{moonlit:3,quiet:2},     name:'月あかりの飴' },
    { need:['rainbowdust','sugar'],     add:{rainbow:2,sparkle:1},   name:'にじいろ飴' },
    { need:['mint','riverdrop'],        add:{fizzy:2,fresh:2},       name:'せせらぎ飴' },
    { need:['clover','dandelion'],      add:{lucky:2,soft:2},        name:'しあわせの綿毛飴' },
    { need:['vanilla','milk'],          add:{mellow:3,soft:2},       name:'まんげつミルク飴' },
    { need:['crystal','riverdrop'],     add:{clear:3,smooth:2},      name:'しずくの飴' },
    { need:['oldbook','vanilla'],       add:{memory:3,deep:2},       name:'読みかけの飴' },
    { need:['bellflower','crystal'],    add:{quiet:3,glow:2},        name:'鐘の音の飴' },
    { need:['chimneysoot','milk'],      add:{warm:2,memory:2},       name:'煙突のミルク飴' },
    { need:['sapgem','foresthoney'],    add:{chewy:3,deep:2},        name:'こはくの飴' },
    { need:['lemon','ginger'],          add:{spicy:1,cheer:2},       name:'風邪っぴきの飴' },
    { need:['shell','riversalt'],       add:{memory:2,water:2},      name:'波の音の飴' },
    { need:['firbud','mint'],           add:{clearmind:3,forest:2},  name:'ふかい森の息の飴' }
  ];

  /* -------------------------------------------------- お客さん */
  // focus: 最初に気づく特徴カテゴリの優先順
  var CUSTOMERS = [
    { id:'milka', name:'ミルカ', title:'パン屋の娘',
      likes:['sweet','sweetsmell','milky','melt','soft','mellow'], dislikes:['bitter','spicy'],
      focus:['taste','texture'], rareLove:.15, budget:1.0, unlockDay:1,
      look:{skin:'#f6d7ba',hair:'#c98a4b',style:'twin',cloth:'#e6b7c2',hat:null,acc:'apron'},
      greet:['「こんにちは！　今日のあめ、どれにしようかな」','「あまいの、ありますか？」','「パンを焼いてきたところなの。甘いものがほしくて」'],
      voice:'bright' },
    { id:'tobias', name:'トビアス', title:'時計なおしの老人',
      likes:['bitter','deep','rich','quiet','memory','complex'], dislikes:['vivid','fizzy'],
      focus:['taste','magic'], rareLove:.35, budget:1.25, unlockDay:1,
      look:{skin:'#e8cbb0',hair:'#d9d4cb',style:'bald',cloth:'#7c8a7a',hat:'cap',acc:'glasses'},
      greet:['「ふむ……今日は、どんなのがあるかね」','「歳をとるとな、苦いのが旨くなる」','「時計の音を聞きながら食べたいのだが」'],
      voice:'old' },
    { id:'noa', name:'ノア', title:'いたずらな男の子',
      likes:['sparkle','rainbow','vivid','fizzy','cheer','sour'], dislikes:['bitter','quiet'],
      focus:['look','texture'], rareLove:.3, budget:.8, unlockDay:1,
      look:{skin:'#f3cfa8',hair:'#5c4433',style:'short',cloth:'#7fa8d8',hat:null,acc:null},
      greet:['「いちばん光ってるやつ、ちょうだい！」','「へんな飴ある？　へんなやつ！」','「今日のおこづかい、ぜんぶ持ってきた」'],
      voice:'child' },
    { id:'lily', name:'リリ', title:'花屋さん',
      likes:['floral','sweetsmell','fresh','pale','calm','herbal'], dislikes:['spice','salty'],
      focus:['aroma','look'], rareLove:.2, budget:1.05, unlockDay:2,
      look:{skin:'#f6d7ba',hair:'#8a6a4a',style:'bun',cloth:'#cfe0b8',hat:null,acc:'flower'},
      greet:['「香りのいい飴、さがしてるんです」','「お店に花を活けてきました。おすそわけ」','「鼻から先に味わう質(たち)なの」'],
      voice:'gentle' },
    { id:'sage', name:'セージ', title:'旅の学者',
      likes:['complex','deep','forest','memory','clearmind','spice'], dislikes:[],
      focus:['magic','taste'], rareLove:.65, budget:1.3, unlockDay:3,
      look:{skin:'#e0bb96',hair:'#3d3630',style:'long',cloth:'#a08a6a',hat:'wide',acc:'book'},
      greet:['「記録に残っていない飴を探している」','「ここの飴は、書物より面白い」','「めずらしい組み合わせほど、対価は惜しまない」'],
      voice:'calm' },
    { id:'yui', name:'ユイ', title:'眠れない詩人',
      likes:['sleepy','calm','quiet','moonlit','soft','floral'], dislikes:['cheer','spicy','fizzy'],
      focus:['magic','aroma'], rareLove:.25, budget:1.1, unlockDay:3,
      look:{skin:'#efd0bb',hair:'#4a4358',style:'long',cloth:'#8f8ab0',hat:null,acc:'scarf'},
      greet:['「三日、眠れていないんです」','「夜のあいだ、ずっと言葉をさがしていて」','「静かな味の飴が、あればいいのだけど」'],
      voice:'quiet' },
    { id:'ben', name:'ベン', title:'郵便屋',
      likes:['cheer','warm','salty','crunch','fresh','spicy'], dislikes:['sleepy','melt'],
      focus:['texture','magic'], rareLove:.1, budget:.95, unlockDay:2,
      look:{skin:'#d9a877',hair:'#2f2a26',style:'short',cloth:'#c07a5a',hat:'cap',acc:'bag'},
      greet:['「配達のとちゅう！　元気の出るやつを！」','「歩きながら食べられるのがいいな」','「手紙、置いていくよ。あと飴ひとつ」'],
      voice:'bright' },
    { id:'marle', name:'マール', title:'森のこびと',
      likes:['forest','herbal','chewy','lucky','warm','deep'], dislikes:['rainbow','sparkle'],
      focus:['aroma','texture'], rareLove:.4, budget:.9, unlockDay:4,
      look:{skin:'#e8c49c',hair:'#8a9c58',style:'short',cloth:'#7e6b4a',hat:'point',acc:null},
      greet:['「森のにおいがする飴、ないかね」','「街の味は、どうも落ちつかんでな」','「木の実を持ってきた。交換でもいい」'],
      voice:'old' },
    { id:'anne', name:'アン', title:'魔法学校の先生',
      likes:['glow','clearmind','clear','sparkle','complex','fresh'], dislikes:['spicy'],
      focus:['magic','look'], rareLove:.5, budget:1.2, unlockDay:5,
      look:{skin:'#f2d3bb',hair:'#6b4f7a',style:'bun',cloth:'#6f7fa8',hat:'point',acc:'glasses'},
      greet:['「授業で見せられる飴を探しています」','「効果のはっきりしたものが好ましいですね」','「生徒たちが、ここの噂をしていました」'],
      voice:'polite' },
    { id:'sora', name:'ソラ', title:'雨やどりの少女',
      likes:['water','pale','clear','quiet','memory','sour'], dislikes:['rich','spicy'],
      focus:['look','magic'], rareLove:.3, budget:.95, unlockDay:4,
      look:{skin:'#f4d5c0',hair:'#4f6b7a',style:'twin',cloth:'#a8c6d8',hat:null,acc:'umbrella'},
      greet:['「……雨が止むまで、いてもいいですか」','「窓のそとを見ながら食べたくて」','「静かな飴が、すきです」'],
      voice:'quiet' },
    { id:'gustav', name:'グスタフ', title:'旅の料理人',
      likes:['salty','spicy','rich','complex','crunch','spice'], dislikes:['soft','pale'],
      focus:['taste','texture'], rareLove:.45, budget:1.15, unlockDay:6,
      look:{skin:'#d8a172',hair:'#3a2f28',style:'bald',cloth:'#e8e2d4',hat:'chef',acc:null},
      greet:['「味の設計を見せてもらおうか」','「甘いだけの菓子には興味がない」','「塩と甘みの境目が、いちばん面白い」'],
      voice:'calm' },
    { id:'poppy', name:'ポピー', title:'花冠の女の子',
      likes:['vivid','floral','sweet','pale','lucky','soft'], dislikes:['bitter','salty'],
      focus:['look','aroma'], rareLove:.2, budget:.85, unlockDay:3,
      look:{skin:'#f8dcc4',hair:'#e0b45a',style:'bun',cloth:'#f2c8d4',hat:'crown',acc:'flower'},
      greet:['「きれいな飴がいい！」','「花かんむり、作ってきたの」','「お母さんにもひとつ買っていくの」'],
      voice:'child' }
  ];
  var CUST = {}; CUSTOMERS.forEach(function (c) { CUST[c.id] = c; });

  /* -------------------------------------------------- 依頼 */
  var REQUESTS = [
    { id:'q_forest', from:'marle', day:2,
      text:'森を思い出させるような、香りの飴がほしい。街にいると、たまに苦しくなるのでな。',
      want:['forest'], gold:120, unlockMat:'sapgem' },
    { id:'q_sleep', from:'yui', day:3,
      text:'眠るまえに、ひとつだけ口に入れられるような、やさしい飴を。夢のじゃまをしないものがいいの。',
      want:['sleepy','calm'], gold:180, unlockMat:'primrose' },
    { id:'q_child', from:'poppy', day:3,
      text:'あまくて、きれいな飴がほしいの！　お母さんにも見せたいから、光るのがいいな。',
      want:['sweet','sparkle'], gold:170, unlockMat:'rainbowdust' },
    { id:'q_sourfresh', from:'ben', day:4,
      text:'すっぱいけど、後味は爽やかな飴ってできる？　坂道をのぼるときに舐めたいんだ。',
      want:['sour','aftertaste'], gold:200 },
    { id:'q_bitter', from:'tobias', day:5,
      text:'苦くて、深い味の飴を頼みたい。歯にやさしいと、なおよい。',
      want:['bitter','deep'], gold:230, unlockMat:'oldbook' },
    { id:'q_flower', from:'lily', day:5,
      text:'花のような香りで、色までやわらかい飴を。お店のカウンターに飾りたいんです。',
      want:['floral','pale'], gold:210 },
    { id:'q_rare', from:'sage', day:6,
      text:'三つ以上の素材を使い、なおかつ複雑な味をもつ飴を求めている。値は張っても構わない。',
      want:['complex'], gold:320, unlockMat:'bellflower' },
    { id:'q_moon', from:'sora', day:7,
      text:'月あかりみたいな色の飴、ありますか。……静かなのが、いいです。',
      want:['moonlit','quiet'], gold:280 },
    { id:'q_warm', from:'gustav', day:8,
      text:'塩気とあたたかさを両立させた飴を作れ。できたら、俺の店でも出す。',
      want:['salty','warm'], gold:340, unlockMat:'chimneysoot' },
    { id:'q_glow', from:'anne', day:9,
      text:'授業で使いたいのです。灯りがともる飴を、確かな効果のあるものを。',
      want:['glow'], gold:300 },
    { id:'q_memory', from:'sage', day:11,
      text:'記憶にはたらきかける飴の存在を、書物で読んだ。実在するなら、この目で確かめたい。',
      want:['memory','deep'], gold:420 },
    { id:'q_lucky', from:'milka', day:12,
      text:'妹の誕生日なんです。しあわせになれる飴、なんて……できますか？',
      want:['lucky','sweet'], gold:380 },
    { id:'q_rainbow', from:'noa', day:13,
      text:'にじいろで、しゅわしゅわして、げんきが出るやつ！　ぜったいだよ！',
      want:['rainbow','fizzy','cheer'], gold:520 },
    { id:'q_quietnight', from:'yui', day:15,
      text:'詩が書きあがりました。お礼に、いちばん静かな夜の味の飴を注文させてください。',
      want:['quiet','moonlit','calm'], gold:600 }
  ];

  /* -------------------------------------------------- お店の設備・内装 */
  var UPGRADES = [
    { id:'bigpot',   name:'大きな銅のなべ', price:320, desc:'素材を4つまで入れられるようになる。' },
    { id:'kiln',     name:'魔法のかまど',   price:600, desc:'一度に作れる飴が3個から5個になる。' },
    { id:'sign',     name:'新しい木の看板', price:220, desc:'お客さんがひとり多く来てくれる。' },
    { id:'shelf2',   name:'追加の陳列棚',   price:520, desc:'お客さんがさらにひとり増える。' },
    { id:'coldcase', name:'ひんやり棚',     price:460, desc:'飴の状態がよくなり、売値が1割あがる。' },
    { id:'wreath',   name:'ドライフラワーの輪', price:380, desc:'店の空気がやわらぎ、売値が5%あがる。' }
  ];

  var DECOR = [
    /* wall */
    { id:'w_plain',  slot:'wall',    name:'しっくいの壁',   price:0,   desc:'はじめからある、やさしい生成りの壁。' },
    { id:'w_wood',   slot:'wall',    name:'木の板の壁',     price:180, desc:'あたたかい色の板を張った壁。' },
    { id:'w_mint',   slot:'wall',    name:'うすみどりの壁', price:240, desc:'森の光を写したような淡い緑。' },
    { id:'w_rose',   slot:'wall',    name:'ばら色の壁',     price:300, desc:'夕焼けをうすめたような色。' },
    { id:'w_night',  slot:'wall',    name:'夜空の壁',       price:480, desc:'星の粉を混ぜた塗料。ほんのり光る。' },
    /* floor */
    { id:'f_plank',  slot:'floor',   name:'木の床',         price:0,   desc:'歩くとことりと鳴る、古い床板。' },
    { id:'f_tile',   slot:'floor',   name:'市松のタイル',   price:200, desc:'白と蜜色のタイル。掃きやすい。' },
    { id:'f_rug',    slot:'floor',   name:'草模様のじゅうたん', price:340, desc:'草原を編みこんだ絨毯。' },
    { id:'f_stone',  slot:'floor',   name:'丸石の床',       price:280, desc:'川原の石を敷きつめた床。' },
    /* window */
    { id:'v_plain',  slot:'window',  name:'ただの窓',       price:0,   desc:'外の木が見える、四角い窓。' },
    { id:'v_curtain',slot:'window',  name:'レースのカーテン', price:220, desc:'光をやわらかくほどく。' },
    { id:'v_stained',slot:'window',  name:'色ガラスの窓',   price:520, desc:'床に色とりどりの光が落ちる。' },
    /* shelf */
    { id:'s_jars',   slot:'shelf',   name:'ガラス瓶の棚',   price:0,   desc:'作った飴が並ぶ、いつもの棚。' },
    { id:'s_herb',   slot:'shelf',   name:'吊るし薬草の棚', price:260, desc:'干した薬草が天井から下がる。' },
    { id:'s_books',  slot:'shelf',   name:'古書と道具の棚', price:360, desc:'魔法道具と本がぎっしり。' },
    /* counter */
    { id:'c_wood',   slot:'counter', name:'木のカウンター', price:0,   desc:'使い込まれた、なめらかな天板。' },
    { id:'c_marble', slot:'counter', name:'白石のカウンター', price:420, desc:'ひんやりして、飴を冷ますのに向く。' },
    { id:'c_flower', slot:'counter', name:'花かざりの台',   price:300, desc:'季節の花をいつも一輪。' },
    /* corner */
    { id:'p_none',   slot:'corner',  name:'なにも置かない', price:0,   desc:'すみは、あけておくのも良いもの。' },
    { id:'p_fern',   slot:'corner',  name:'大きなシダの鉢', price:240, desc:'葉の影が壁でゆれる。' },
    { id:'p_lamp',   slot:'corner',  name:'魔法のランプ',   price:400, desc:'火を使わずに灯る、まるい灯り。' },
    { id:'p_cat',    slot:'corner',  name:'まるくなった猫', price:560, desc:'いつのまにか住みついた。名前はまだない。' }
  ];
  var DECOR_SLOTS = [
    { id:'wall', name:'壁' }, { id:'floor', name:'床' }, { id:'window', name:'窓' },
    { id:'shelf', name:'棚' }, { id:'counter', name:'カウンター' }, { id:'corner', name:'すみっこ' }
  ];

  global.DATA = {
    TRAITS: TRAITS, CAT_LABEL: CAT_LABEL,
    MATERIALS: MATERIALS, MAT: MAT,
    PLACES: PLACES, COMBOS: COMBOS,
    CUSTOMERS: CUSTOMERS, CUST: CUST,
    REQUESTS: REQUESTS, UPGRADES: UPGRADES,
    DECOR: DECOR, DECOR_SLOTS: DECOR_SLOTS
  };
})(window);
