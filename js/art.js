/* ==========================================================================
   《小羽的秘密生日沙龙 · Jardin de Maman》
   Nano Banana Fine-Art Asset Registry & Composite Stage Renderers (js/art.js)
   ========================================================================== */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var MB = (root.MB = root.MB || {});

  var V = '?v=20261227c';
  var ASSETS = {
    bgPrologue: 'assets/bg-prologue-desk.jpg' + V,
    bgArcade: 'assets/bg-salon-arcade.jpg' + V,
    keepsakeEmbrace: 'assets/keepsake-embrace.jpg' + V,
    xiaoyuHost: 'assets/xiaoyu-host.png' + V,
    waxSeal: 'assets/wax-seal.png' + V,
    charmBouquet: 'assets/charm-bouquet.png' + V,
    charmCake: 'assets/charm-cake.png' + V,
    charmMelody: 'assets/charm-melody.png' + V,
    vesselCeladon: 'assets/vessel-celadon.png' + V,
    vesselSilk: 'assets/vessel-silk.png' + V,
    vesselHatbox: 'assets/vessel-hatbox.png' + V,
    bloomCamellia: 'assets/bloom-camellia.png' + V,
    bloomPeony: 'assets/bloom-peony.png' + V,
    bloomRose: 'assets/bloom-rose.png' + V,
    bloomLily: 'assets/bloom-lily.png' + V,
    bloomFreesia: 'assets/bloom-freesia.png' + V,
    bloomEucalyptus: 'assets/bloom-eucalyptus.png' + V,
    crystalAtomizer: 'assets/crystal-atomizer.png' + V,
    satinBow: 'assets/satin-bow.png' + V,
    cakeEarlgrey: 'assets/cake-earlgrey.png' + V,
    cakeRosepeach: 'assets/cake-rosepeach.png' + V,
    cakePistachio: 'assets/cake-pistachio.png' + V,
    topRosette: 'assets/top-rosette.png' + V,
    topFig: 'assets/top-fig.png' + V,
    topBerry: 'assets/top-berry.png' + V,
    topGoldleaf: 'assets/top-goldleaf.png' + V,
    topMacaron: 'assets/top-macaron.png' + V,
    topPlaque: 'assets/top-plaque.png' + V,
    memory1: 'assets/memory-1.jpg' + V,
    memory2: 'assets/memory-2.jpg' + V,
    memory3: 'assets/memory-3.jpg' + V,
    memory4: 'assets/memory-4.jpg' + V,
    memory5: 'assets/memory-5.jpg' + V,
    memory6: 'assets/memory-6.jpg' + V
  };

  var VESSEL_META = [
    {
      id: 'celadon',
      name: '宋韵青瓷浮雕瓶',
      subtitle: '温润如玉 · 清雅东方气韵',
      src: ASSETS.vesselCeladon
    },
    {
      id: 'silk',
      name: '香槟真丝亚麻花束',
      subtitle: '法式慵懒 · 柔光丝缎包裹',
      src: ASSETS.vesselSilk
    },
    {
      id: 'hatbox',
      name: '巴黎烫金丝绒圆盒',
      subtitle: '高定礼盒 · 典雅沙龙珍藏',
      src: ASSETS.vesselHatbox
    }
  ];

  var BLOOM_META = [
    {
      id: 'camellia',
      name: '粉白山茶花',
      meaning: '温柔坚韧 · 岁月偏爱',
      xiaoyuWhisper: '小羽说：山茶花最像妈妈啦，温柔又有力量 ✨',
      src: ASSETS.bloomCamellia,
      defaultScale: 1.05,
      layer: 'front'
    },
    {
      id: 'peony',
      name: '胭脂芍药',
      meaning: '繁花似锦 · 盛放如初',
      xiaoyuWhisper: '小羽说：愿妈妈每一天都像盛开的芍药一样灿烂 🌸',
      src: ASSETS.bloomPeony,
      defaultScale: 1.08,
      layer: 'front'
    },
    {
      id: 'rose',
      name: '香槟朱丽叶玫瑰',
      meaning: '永远浪漫 · 永远少女',
      xiaoyuWhisper: '小羽说：这朵香槟玫瑰送给永远十八岁的妈妈 🥂',
      src: ASSETS.bloomRose,
      defaultScale: 1.0,
      layer: 'front'
    },
    {
      id: 'lily',
      name: '森林铃兰',
      meaning: '幸福归来 · 岁岁平安',
      xiaoyuWhisper: '小羽说：小铃兰摇一摇，妈妈所有的烦恼都飞走啦 🔔',
      src: ASSETS.bloomLily,
      defaultScale: 0.96,
      layer: 'front'
    },
    {
      id: 'freesia',
      name: '晨光小苍兰',
      meaning: '清新明媚 · 自由舒展',
      xiaoyuWhisper: '小羽说：闻起来香香的小苍兰，愿妈妈每天心情亮晶晶 ☀️',
      src: ASSETS.bloomFreesia,
      defaultScale: 0.98,
      layer: 'back'
    },
    {
      id: 'eucalyptus',
      name: '银叶尤加利',
      meaning: '四季舒心 · 温柔守护',
      xiaoyuWhisper: '小羽说：加上清新的尤加利叶，整束花都变得好高级 🌿',
      src: ASSETS.bloomEucalyptus,
      defaultScale: 1.12,
      layer: 'back'
    }
  ];

  var CAKE_META = [
    {
      id: 'rosepeach',
      name: '大马士革玫瑰白桃香缇',
      subtitle: '清甜白桃果茸与玫瑰奶油双层蛋糕',
      src: ASSETS.cakeRosepeach
    },
    {
      id: 'earlgrey',
      name: '伯爵红茶紫罗兰戚风',
      subtitle: '佛手柑茶香奶霜配法式蓝莓紫罗兰',
      src: ASSETS.cakeEarlgrey
    },
    {
      id: 'pistachio',
      name: '西西里开心果宇治千层',
      subtitle: '浓郁翠绿开心果仁酱与轻盈香缇奶油',
      src: ASSETS.cakePistachio
    }
  ];

  var TOPPING_META = [
    { id: 'rosette', name: '香缇奶油花', src: ASSETS.topRosette, defaultScale: 0.92 },
    { id: 'fig', name: '蜜糖无花果', src: ASSETS.topFig, defaultScale: 1.0 },
    { id: 'berry', name: '金箔红颜草莓', src: ASSETS.topBerry, defaultScale: 0.98 },
    { id: 'goldleaf', name: '24K金箔糖珠', src: ASSETS.topGoldleaf, defaultScale: 0.95 },
    { id: 'macaron', name: '玫瑰马卡龙', src: ASSETS.topMacaron, defaultScale: 1.0 },
    { id: 'plaque', name: '白巧烫金铭牌', src: ASSETS.topPlaque, defaultScale: 1.08 }
  ];

  var MEMORY_META = [
    {
      id: 'm1',
      title: '清晨的阳光与早餐香',
      caption: 'Morning Sunlight',
      xiaoyuLine: '每天早上揉着眼睛醒来，看到妈妈在阳光里温柔忙碌的身影，小羽就觉得好幸福。',
      src: ASSETS.memory1
    },
    {
      id: 'm2',
      title: '暖黄台灯下的共读时光',
      caption: ' Bedtime Stories',
      xiaoyuLine: '最喜欢靠在妈妈身边看书听故事，妈妈温柔的声音比世界上任何音乐都好听。',
      src: ASSETS.memory2
    },
    {
      id: 'm3',
      title: '云端玻璃塔的牵手旅行',
      caption: 'Sky Tower Journey',
      xiaoyuLine: '站在高高的玻璃窗前和妈妈紧紧牵着双手看城市与城堡风景，只要牵着妈妈的手，去哪里都是最棒的冒险！',
      src: ASSETS.memory3
    },
    {
      id: 'm4',
      title: '把生活变成花园的魔法',
      caption: 'Blooming Home',
      xiaoyuLine: '妈妈总是能把平凡的日子打理得香香的、亮亮的，笑起来眼睛里全是星星。',
      src: ASSETS.memory4
    },
    {
      id: 'm5',
      title: '永远向小羽倾斜的大伞',
      caption: 'Safe Harbor',
      xiaoyuLine: '不管外面刮风还是下雨，只要躲进妈妈怀里，小羽就什么都不害怕啦。',
      src: ASSETS.memory5
    },
    {
      id: 'm6',
      title: '星光下的脸颊亲亲约定',
      caption: 'Starlight Promise',
      xiaoyuLine: '小羽正在一天天长大，以后换小羽来保护妈妈、宠爱妈妈，让妈妈永远开心！',
      src: ASSETS.memory6
    }
  ];

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  var _preloaded = {};
  function preload(keysOrUrls) {
    if (typeof Image === 'undefined') return;
    var arr = Array.isArray(keysOrUrls) ? keysOrUrls : Object.keys(ASSETS);
    for (var i = 0; i < arr.length; i++) {
      var k = arr[i];
      var url = ASSETS[k] || k;
      if (url && !_preloaded[url]) {
        _preloaded[url] = true;
        var img = new Image();
        img.decoding = 'async';
        img.src = url;
      }
    }
  }

  function buildCuratedStems() {
    return [
      { id: 'cur-1', type: 'eucalyptus', x: 118, y: 145, scale: 1.12, rot: -26 },
      { id: 'cur-2', type: 'eucalyptus', x: 244, y: 146, scale: 1.12, rot: 25 },
      { id: 'cur-3', type: 'freesia', x: 146, y: 124, scale: 1.0, rot: -14 },
      { id: 'cur-4', type: 'lily', x: 222, y: 128, scale: 0.98, rot: 16 },
      { id: 'cur-5', type: 'peony', x: 182, y: 136, scale: 1.12, rot: -3 },
      { id: 'cur-6', type: 'camellia', x: 136, y: 174, scale: 1.06, rot: -15 },
      { id: 'cur-7', type: 'rose', x: 226, y: 174, scale: 1.04, rot: 14 },
      { id: 'cur-8', type: 'camellia', x: 182, y: 186, scale: 1.08, rot: 3 }
    ];
  }

  function defaultBouquetDesign(recipient) {
    var st = MB.state && MB.state.bouquetDesign;
    if (st && Array.isArray(st.stems) && st.stems.length > 0) {
      return {
        vessel: st.vessel || 'celadon',
        stems: st.stems.slice(),
        hasBow: st.hasBow !== false,
        mistCount: st.mistCount || 1,
        ribbonNote: st.ribbonNote || ('献给' + (recipient || '最爱的妈妈') + ' · 永远如花般明媚自在')
      };
    }
    return {
      vessel: (st && st.vessel) || 'celadon',
      stems: buildCuratedStems(),
      hasBow: true,
      mistCount: 1,
      ribbonNote: (st && st.ribbonNote) || ('献给' + (recipient || '最爱的妈妈') + ' · 永远如花般明媚自在')
    };
  }

  function buildCuratedToppings() {
    return [
      { id: 'top-1', type: 'rosette', x: 126, y: 136, scale: 0.92, rot: -8 },
      { id: 'top-2', type: 'rosette', x: 234, y: 136, scale: 0.92, rot: 8 },
      { id: 'top-3', type: 'berry', x: 154, y: 142, scale: 0.96, rot: -6 },
      { id: 'top-4', type: 'fig', x: 206, y: 142, scale: 0.96, rot: 10 },
      { id: 'top-5', type: 'macaron', x: 122, y: 218, scale: 0.98, rot: -12 },
      { id: 'top-6', type: 'goldleaf', x: 180, y: 132, scale: 0.95, rot: 0 },
      { id: 'top-7', type: 'berry', x: 238, y: 220, scale: 0.95, rot: 10 }
    ];
  }

  function defaultCakeDesign() {
    var cd = MB.state && MB.state.cakeDesign;
    if (cd && Array.isArray(cd.toppings) && cd.toppings.length > 0) {
      return {
        flavor: cd.flavor || 'rosepeach',
        candleStyle: cd.candleStyle || '18',
        toppings: cd.toppings.slice(),
        plaqueText: cd.plaqueText || '妈妈永远18岁'
      };
    }
    return {
      flavor: (cd && cd.flavor) || 'rosepeach',
      candleStyle: (cd && cd.candleStyle) || '18',
      toppings: buildCuratedToppings(),
      plaqueText: (cd && cd.plaqueText) || '妈妈永远18岁'
    };
  }

  /* ------------------------------------------------------------------------
     Composite Bouquet Stage Renderer (360 x 420 logical coordinate space)
     ------------------------------------------------------------------------ */
  function renderBouquetStage(design, opts) {
    var options = opts || {};
    var d = design || defaultBouquetDesign();
    var vesselMeta = findById(VESSEL_META, d.vessel || 'celadon');

    var stage = document.createElement('div');
    stage.className = 'mb-bouquet-composite' + (options.className ? ' ' + options.className : '');

    var glow = document.createElement('div');
    glow.className = 'mb-bouquet-glow';
    stage.appendChild(glow);

    var backLayer = document.createElement('div');
    backLayer.className = 'mb-bouquet-stems-back';

    var vesselLayer = document.createElement('div');
    vesselLayer.className = 'mb-bouquet-vessel-layer';
    var vesselImg = document.createElement('img');
    vesselImg.src = vesselMeta.src;
    vesselImg.alt = vesselMeta.name;
    vesselImg.decoding = 'async';
    vesselLayer.appendChild(vesselImg);

    var frontLayer = document.createElement('div');
    frontLayer.className = 'mb-bouquet-stems-front';

    var stems = Array.isArray(d.stems) ? d.stems : [];
    for (var i = 0; i < stems.length; i++) {
      (function (stem, idx) {
        var bMeta = findById(BLOOM_META, stem.type || 'camellia');
        var item = document.createElement('div');
        item.className = 'mb-bouquet-stem-item' +
          (options.interactiveStems ? ' is-interactive' : '') +
          (options.selectedStemId && options.selectedStemId === stem.id ? ' is-selected' : '');
        item.dataset.stemId = stem.id || ('s-' + idx);

        var pctX = ((Number(stem.x) || 180) / 360) * 100;
        var pctY = ((Number(stem.y) || 165) / 420) * 100;
        var sc = Number(stem.scale) || bMeta.defaultScale || 1;
        var rot = Number(stem.rot) || 0;

        item.style.left = pctX.toFixed(2) + '%';
        item.style.top = pctY.toFixed(2) + '%';
        item.style.transform = 'translate(-50%, -55%) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';

        var img = document.createElement('img');
        img.src = bMeta.src;
        img.alt = bMeta.name;
        img.decoding = 'async';
        item.appendChild(img);

        if (options.onStemPointerDown) {
          item.addEventListener('pointerdown', function (ev) {
            options.onStemPointerDown(ev, stem, item);
          });
        }

        // Back foliage or higher-placed background stems sit behind the vessel lip; lower focal blooms cascade in front
        var isBack = bMeta.layer === 'back' && (Number(stem.y) || 165) < 172;
        if (isBack) {
          backLayer.appendChild(item);
        } else {
          frontLayer.appendChild(item);
        }
      })(stems[i], i);
    }

    stage.appendChild(backLayer);
    stage.appendChild(vesselLayer);
    stage.appendChild(frontLayer);

    if (d.hasBow !== false) {
      var bowLayer = document.createElement('div');
      bowLayer.className = 'mb-bouquet-bow-layer';
      var bowImg = document.createElement('img');
      bowImg.src = ASSETS.satinBow;
      bowImg.alt = '香槟丝带蝴蝶结';
      bowImg.decoding = 'async';
      bowLayer.appendChild(bowImg);
      stage.appendChild(bowLayer);
    }

    if (d.ribbonNote && options.hideRibbonTag !== true) {
      var tag = document.createElement('div');
      tag.className = 'mb-bouquet-ribbon-tag';
      tag.textContent = '✦ ' + d.ribbonNote;
      stage.appendChild(tag);
    }

    var mistLayer = document.createElement('div');
    mistLayer.className = 'mb-bouquet-mist-layer';
    stage.appendChild(mistLayer);

    function triggerMistBurst(originXRatio, originYRatio) {
      var ox = (typeof originXRatio === 'number' ? originXRatio : 0.5) * 100;
      var oy = (typeof originYRatio === 'number' ? originYRatio : 0.38) * 100;
      for (var m = 0; m < 22; m++) {
        (function () {
          var drop = document.createElement('span');
          drop.className = 'mb-mist-droplet';
          var sz = 5 + Math.random() * 9;
          var ang = Math.random() * Math.PI * 2;
          var dist = 32 + Math.random() * 88;
          drop.style.width = sz.toFixed(1) + 'px';
          drop.style.height = sz.toFixed(1) + 'px';
          drop.style.left = (ox + (Math.random() - 0.5) * 26).toFixed(1) + '%';
          drop.style.top = (oy + (Math.random() - 0.5) * 24).toFixed(1) + '%';
          drop.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
          drop.style.setProperty('--dy', (Math.sin(ang) * dist - 14).toFixed(1) + 'px');
          mistLayer.appendChild(drop);
          setTimeout(function () {
            if (drop.parentNode) drop.parentNode.removeChild(drop);
          }, 1300);
        })();
      }
    }

    stage.triggerMistBurst = triggerMistBurst;

    if (options.interactiveMist) {
      stage.style.cursor = 'pointer';
      stage.addEventListener('click', function () {
        triggerMistBurst(0.5, 0.38);
        if (MB.audio && typeof MB.audio.sfx === 'function') {
          MB.audio.sfx('mistSpray');
        }
      });
    }

    return stage;
  }

  /* ------------------------------------------------------------------------
     Composite Patisserie Cake & Candlelight Stage Renderer (360 x 380 space)
     ------------------------------------------------------------------------ */
  function buildCandleUnit(kind, label) {
    var unit = document.createElement('div');
    unit.className = 'mb-candle-unit';

    var flameWrap = document.createElement('div');
    flameWrap.className = 'mb-candle-flame-wrap';
    var halo = document.createElement('div');
    halo.className = 'mb-candle-flame-halo';
    var flame = document.createElement('div');
    flame.className = 'mb-candle-flame';
    flameWrap.appendChild(halo);
    flameWrap.appendChild(flame);

    var wick = document.createElement('div');
    wick.className = 'mb-candle-wick';

    unit.appendChild(flameWrap);
    unit.appendChild(wick);

    if (kind === 'numeral') {
      var numEl = document.createElement('div');
      numEl.className = 'mb-candle-numeral';
      numEl.textContent = label || '1';
      var pin1 = document.createElement('div');
      pin1.className = 'mb-candle-stem-pin';
      unit.appendChild(numEl);
      unit.appendChild(pin1);
    } else if (kind === 'star') {
      var starEl = document.createElement('div');
      starEl.className = 'mb-candle-star-body';
      var pin2 = document.createElement('div');
      pin2.className = 'mb-candle-stem-pin';
      unit.appendChild(starEl);
      unit.appendChild(pin2);
    } else {
      var pillar = document.createElement('div');
      pillar.className = 'mb-candle-pillar';
      if (label === 'tall') pillar.style.height = '54px';
      unit.appendChild(pillar);
    }

    return unit;
  }

  function renderCakeStage(design, opts) {
    var options = opts || {};
    var d = design || defaultCakeDesign();
    var cakeMeta = findById(CAKE_META, d.flavor || 'rosepeach');
    var candlesLit = options.candlesLit !== false;

    var stage = document.createElement('div');
    stage.className = 'mb-cake-composite' +
      (candlesLit ? ' is-lit' : ' is-unlit') +
      (options.className ? ' ' + options.className : '');

    var halo = document.createElement('div');
    halo.className = 'mb-cake-ambient-halo';
    stage.appendChild(halo);

    var baseLayer = document.createElement('div');
    baseLayer.className = 'mb-cake-base-layer';
    var baseImg = document.createElement('img');
    baseImg.src = cakeMeta.src;
    baseImg.alt = cakeMeta.name;
    baseImg.decoding = 'async';
    baseLayer.appendChild(baseImg);
    stage.appendChild(baseLayer);

    var toppingsLayer = document.createElement('div');
    toppingsLayer.className = 'mb-cake-toppings-layer';
    var toppings = Array.isArray(d.toppings) ? d.toppings : [];
    for (var i = 0; i < toppings.length; i++) {
      (function (topItem, idx) {
        var tMeta = findById(TOPPING_META, topItem.type || 'rosette');
        var el = document.createElement('div');
        el.className = 'mb-cake-topping-item' + (options.interactiveToppings ? ' is-interactive' : '');
        el.dataset.toppingId = topItem.id || ('t-' + idx);

        var px = ((Number(topItem.x) || 180) / 360) * 100;
        var py = ((Number(topItem.y) || 165) / 380) * 100;
        var sc = Number(topItem.scale) || tMeta.defaultScale || 1;
        var rot = Number(topItem.rot) || 0;

        el.style.left = px.toFixed(2) + '%';
        el.style.top = py.toFixed(2) + '%';
        el.style.transform = 'translate(-50%, -50%) rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';

        var img = document.createElement('img');
        img.src = tMeta.src;
        img.alt = tMeta.name;
        img.decoding = 'async';
        el.appendChild(img);

        if (options.onToppingPointerDown) {
          el.addEventListener('pointerdown', function (ev) {
            options.onToppingPointerDown(ev, topItem, el);
          });
        }
        toppingsLayer.appendChild(el);
      })(toppings[i], i);
    }
    stage.appendChild(toppingsLayer);

    if (d.plaqueText && options.hidePlaque !== true) {
      var plaque = document.createElement('div');
      plaque.className = 'mb-cake-plaque-banner';
      plaque.textContent = '♥ ' + d.plaqueText + ' ♥';
      stage.appendChild(plaque);
    }

    if (options.showCandles !== false) {
      var candlesLayer = document.createElement('div');
      candlesLayer.className = 'mb-cake-candles-layer';
      var style = d.candleStyle || '18';
      var units = [];

      if (style === '18') {
        units.push(buildCandleUnit('numeral', '1'));
        units.push(buildCandleUnit('numeral', '8'));
      } else if (style === 'star') {
        units.push(buildCandleUnit('star'));
      } else {
        units.push(buildCandleUnit('taper', 'normal'));
        units.push(buildCandleUnit('taper', 'tall'));
        units.push(buildCandleUnit('taper', 'normal'));
      }

      for (var u = 0; u < units.length; u++) {
        var fw = units[u].querySelector('.mb-candle-flame-wrap');
        if (fw && !candlesLit) {
          fw.style.opacity = '0';
          fw.style.pointerEvents = 'none';
        }
        candlesLayer.appendChild(units[u]);
      }
      stage.appendChild(candlesLayer);

      stage.setFlameTilt = function (deg, scaleY) {
        var wraps = candlesLayer.querySelectorAll('.mb-candle-flame-wrap');
        for (var k = 0; k < wraps.length; k++) {
          wraps[k].style.transform =
            'rotate(' + (Number(deg) || 0).toFixed(1) + 'deg) scaleY(' + (Number(scaleY) || 1).toFixed(2) + ')';
        }
      };

      stage.extinguishCandles = function () {
        stage.classList.remove('is-lit');
        stage.classList.add('is-unlit');
        var wraps = candlesLayer.querySelectorAll('.mb-candle-flame-wrap');
        for (var k = 0; k < wraps.length; k++) {
          wraps[k].style.opacity = '0';
          var unitEl = wraps[k].parentNode;
          for (var s = 0; s < 3; s++) {
            (function (host, delay) {
              setTimeout(function () {
                var smoke = document.createElement('span');
                smoke.className = 'mb-candle-smoke';
                host.appendChild(smoke);
                setTimeout(function () {
                  if (smoke.parentNode) smoke.parentNode.removeChild(smoke);
                }, 1550);
              }, delay);
            })(unitEl, s * 160 + k * 90);
          }
        }
      };
    }

    return stage;
  }

  function vinylDiscHTML() {
    return (
      '<div class="mb-vinyl-wrap" aria-hidden="true">' +
        '<div class="mb-vinyl-disc">' +
          '<div class="mb-vinyl-label" style="background-image:url(\'' + ASSETS.keepsakeEmbrace + '\')"></div>' +
        '</div>' +
      '</div>'
    );
  }

  MB.art = {
    ASSETS: ASSETS,
    VESSEL_META: VESSEL_META,
    BLOOM_META: BLOOM_META,
    CAKE_META: CAKE_META,
    TOPPING_META: TOPPING_META,
    MEMORY_META: MEMORY_META,
    preload: preload,
    buildCuratedStems: buildCuratedStems,
    buildCuratedToppings: buildCuratedToppings,
    defaultBouquetDesign: defaultBouquetDesign,
    defaultCakeDesign: defaultCakeDesign,
    renderBouquetStage: renderBouquetStage,
    renderCakeStage: renderCakeStage,
    vinylDiscHTML: vinylDiscHTML
  };
})();
