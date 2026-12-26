(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var MB = (root.MB = root.MB || {});
  MB.scenes = MB.scenes || {};

  var STYLE_ID = 'mb-cake-styles';
  var STAGE_W = 360;
  var STAGE_H = 380;
  var DRAG_OFFSET_Y = 36;
  var DRAG_THRESHOLD_PX = 8;
  var MAX_TOPPINGS = 24;

  var CANDLE_OPTIONS = [
    { id: '18', glyph: '18', label: '永远18岁金烛' },
    { id: 'trio', glyph: '🕯️×3', label: '三支法式细烛' },
    { id: 'star', glyph: '★', label: '璀璨星愿金烛' }
  ];

  var PLAQUE_PRESETS = [
    '妈妈永远18岁',
    '妈妈生日快乐',
    '小羽最爱妈妈',
    '岁岁常欢愉'
  ];

  var FLAVOR_WHISPERS = {
    rosepeach: '大马士革玫瑰配清甜白桃香缇！粉粉嫩嫩的，最衬妈妈温柔明媚的气质啦 🌸',
    earlgrey: '伯爵红茶与紫罗兰戚风！带着淡淡的佛手柑茶香，优雅又高级 🫖',
    pistachio: '西西里开心果配宇治千层！浓郁坚果香一点都不甜腻，妈妈一定超喜欢 🌿'
  };

  var TOPPING_WHISPERS = {
    rosette: '挤上一朵轻盈的香缇奶油花，像云朵一样软乎乎的 ☁️',
    fig: '蜜糖无花果切瓣摆上去好有巴黎甜品屋的感觉，甜进心里啦 ✨',
    berry: '金箔红颜草莓亮晶晶的！每一口都是小羽对妈妈满满的爱 🍓',
    goldleaf: '撒上 24K 食用金箔糖珠，像把夜晚的星光落在了妈妈的蛋糕上 ✨',
    macaron: '酥脆玫瑰马卡龙点缀在蛋糕边，少女心满分 🎀',
    plaque: '白巧烫金爱心铭牌放好啦，这可是独属于妈妈的高定印记 💛'
  };

  var CANDLE_WHISPERS = {
    '18': '换上「18」鎏金数字金烛！在小羽心里，妈妈永远是闪闪发光的十八岁少女 ✨',
    trio: '三支法式螺旋细金烛点亮啦，烛火轻轻摇曳的样子好浪漫呀 🕯️',
    star: '璀璨星愿金烛就位！一会儿妈妈许下的生日愿望一定会全部实现 🌟'
  };

  var NATURAL_TIER_SPOTS = [
    { x: 126, y: 136, rot: -8 },
    { x: 234, y: 136, rot: 8 },
    { x: 154, y: 142, rot: -6 },
    { x: 206, y: 142, rot: 10 },
    { x: 122, y: 218, rot: -12 },
    { x: 238, y: 220, rot: 10 },
    { x: 180, y: 132, rot: 0 },
    { x: 152, y: 225, rot: -5 },
    { x: 208, y: 225, rot: 6 },
    { x: 180, y: 228, rot: 0 },
    { x: 140, y: 178, rot: -5 },
    { x: 220, y: 178, rot: 5 },
    { x: 108, y: 266, rot: -10 },
    { x: 252, y: 266, rot: 10 }
  ];

  var PLAQUE_FOCAL_SPOTS = [
    { x: 180, y: 184, rot: 0 },
    { x: 180, y: 230, rot: 0 }
  ];

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mb-cake-scene {',
      '  max-width: 1140px;',
      '  margin: 0 auto;',
      '  display: grid;',
      '  grid-template-columns: minmax(340px, 420px) minmax(0, 1fr);',
      '  gap: 18px;',
      '  align-items: start;',
      '  animation: mbFadeUp 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '@media (max-width: 920px) {',
      '  .mb-cake-scene {',
      '    grid-template-columns: 1fr;',
      '    max-width: 680px;',
      '  }',
      '}',
      '.mb-cake-stage-col {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '  padding: 18px;',
      '}',
      '@media (min-width: 921px) {',
      '  .mb-cake-stage-col {',
      '    position: sticky;',
      '    top: 4px;',
      '  }',
      '}',
      '.mb-cake-stage-head {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '}',
      '.mb-cake-stage-title {',
      '  font-size: 1.24rem;',
      '  margin-top: 2px;',
      '}',
      '.mb-cake-chef-card {',
      '  display: grid;',
      '  grid-template-columns: 54px minmax(0, 1fr);',
      '  align-items: center;',
      '  gap: 11px;',
      '  padding: 10px 13px;',
      '  border-radius: 16px;',
      '  background: linear-gradient(135deg, #fffdf9 0%, #f8ecee 100%);',
      '  border: 1px solid rgba(200, 155, 72, 0.42);',
      '  box-shadow: 0 6px 16px rgba(84, 52, 42, 0.08);',
      '}',
      '.mb-cake-chef-avatar {',
      '  width: 54px;',
      '  height: 54px;',
      '  border-radius: 50%;',
      '  padding: 2px;',
      '  background: radial-gradient(circle, #fffdf8 0%, #f2e1c5 100%);',
      '  border: 1.5px solid var(--gold-foil);',
      '  overflow: hidden;',
      '  box-shadow: 0 4px 10px rgba(64, 38, 22, 0.16);',
      '}',
      '.mb-cake-chef-avatar img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  object-position: center 18%;',
      '  display: block;',
      '}',
      '.mb-cake-chef-tag {',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  color: var(--camellia-dark);',
      '  letter-spacing: 0.04em;',
      '  margin-bottom: 2px;',
      '}',
      '.mb-cake-chef-text {',
      '  font-size: 0.84rem;',
      '  line-height: 1.44;',
      '  color: var(--ink);',
      '  font-weight: 500;',
      '  transition: opacity 0.16s ease;',
      '}',
      '.mb-cake-turntable-well {',
      '  position: relative;',
      '  border-radius: 22px;',
      '  padding: 10px 10px 22px;',
      '  background:',
      '    radial-gradient(circle at 50% 34%, rgba(255, 240, 204, 0.65) 0%, rgba(248, 236, 238, 0.34) 48%, rgba(235, 222, 204, 0.45) 100%),',
      '    linear-gradient(180deg, #faf4ea 0%, #efe3d0 100%);',
      '  border: 1.5px solid rgba(200, 155, 72, 0.44);',
      '  box-shadow: inset 0 2px 14px rgba(96, 68, 34, 0.09);',
      '  overflow: hidden;',
      '  transition: border-color 0.2s ease, box-shadow 0.2s ease;',
      '}',
      '.mb-cake-turntable-well.is-drop-target {',
      '  border-color: var(--camellia);',
      '  box-shadow: inset 0 0 0 2px rgba(200, 107, 116, 0.34), 0 0 22px rgba(227, 188, 114, 0.42);',
      '}',
      '.mb-cake-marble-disc {',
      '  position: absolute;',
      '  left: 50%;',
      '  bottom: 14px;',
      '  width: 82%;',
      '  height: 46px;',
      '  transform: translateX(-50%);',
      '  border-radius: 50%;',
      '  background:',
      '    linear-gradient(125deg, rgba(255,255,255,0.92) 0%, rgba(243,238,232,0.96) 42%, rgba(226,219,212,0.92) 50%, rgba(249,246,242,0.96) 76%, rgba(233,225,214,0.94) 100%);',
      '  border: 2px solid var(--gold-foil);',
      '  box-shadow:',
      '    0 6px 0 var(--gold-deep),',
      '    0 14px 24px rgba(46, 30, 20, 0.24),',
      '    inset 0 2px 6px rgba(255, 255, 255, 0.9);',
      '  pointer-events: none;',
      '  z-index: 1;',
      '}',
      '.mb-cake-marble-pedestal {',
      '  position: absolute;',
      '  left: 50%;',
      '  bottom: 4px;',
      '  width: 34%;',
      '  height: 16px;',
      '  transform: translateX(-50%);',
      '  border-radius: 0 0 18px 18px;',
      '  background: linear-gradient(90deg, #b88a38 0%, #f1d490 50%, #a5792b 100%);',
      '  box-shadow: 0 4px 10px rgba(46, 30, 20, 0.22);',
      '  pointer-events: none;',
      '  z-index: 0;',
      '}',
      '.mb-cake-stage-mount {',
      '  position: relative;',
      '  z-index: 2;',
      '  width: 100%;',
      '  max-width: 346px;',
      '  margin: 0 auto;',
      '  touch-action: none;',
      '}',
      '.mb-cake-stage-mount.is-flavor-swap {',
      '  animation: mbCakeTurn 0.34s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '@keyframes mbCakeTurn {',
      '  0% { transform: scale(0.95); opacity: 0.72; }',
      '  100% { transform: scale(1); opacity: 1; }',
      '}',
      '.mb-cake-well-badge {',
      '  position: absolute;',
      '  top: 10px;',
      '  right: 10px;',
      '  z-index: 8;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 247, 240, 0.9);',
      '  border: 1px solid rgba(200, 155, 72, 0.45);',
      '  font-size: 0.74rem;',
      '  font-weight: 700;',
      '  color: var(--ink-soft);',
      '  pointer-events: none;',
      '}',
      '.mb-cake-trash-cue {',
      '  position: absolute;',
      '  top: 10px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  z-index: 9;',
      '  padding: 4px 14px;',
      '  border-radius: 999px;',
      '  background: rgba(156, 70, 80, 0.94);',
      '  color: #fffaf7;',
      '  font-size: 0.76rem;',
      '  font-weight: 700;',
      '  box-shadow: 0 4px 12px rgba(74, 20, 26, 0.28);',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 0.16s ease;',
      '}',
      '.mb-cake-turntable-well.is-trash-hover .mb-cake-trash-cue {',
      '  opacity: 1;',
      '}',
      '.mb-cake-scene .mb-cake-topping-item.is-interactive {',
      '  min-width: 48px;',
      '  min-height: 48px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: filter 0.16s ease, opacity 0.16s ease;',
      '}',
      '.mb-cake-scene .mb-cake-topping-item.is-selected {',
      '  z-index: 7;',
      '  filter: drop-shadow(0 0 8px rgba(227, 188, 114, 0.96)) drop-shadow(0 6px 12px rgba(46, 26, 22, 0.28));',
      '}',
      '.mb-cake-scene .mb-cake-topping-item.is-dragging {',
      '  z-index: 9;',
      '  cursor: grabbing;',
      '  filter: drop-shadow(0 0 12px rgba(227, 188, 114, 1)) drop-shadow(0 12px 18px rgba(46, 26, 22, 0.34));',
      '}',
      '.mb-cake-scene .mb-cake-topping-item.is-just-placed img {',
      '  animation: mbToppingPop 0.32s cubic-bezier(0.2, 0.95, 0.3, 1.25) both;',
      '}',
      '@keyframes mbToppingPop {',
      '  0% { transform: scale(0.35); opacity: 0.2; }',
      '  100% { transform: scale(1); opacity: 1; }',
      '}',
      '.mb-cake-stage-footer {',
      '  min-height: 52px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '  padding: 6px 10px;',
      '  border-radius: 14px;',
      '  background: rgba(243, 234, 220, 0.72);',
      '  border: 1px solid rgba(200, 155, 72, 0.32);',
      '}',
      '.mb-cake-stage-hint {',
      '  width: 100%;',
      '  text-align: center;',
      '  font-size: 0.8rem;',
      '  color: var(--ink-soft);',
      '  font-weight: 600;',
      '}',
      '.mb-cake-selected-label {',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '}',
      '.mb-cake-nudge-group {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-cake-nudge-btn {',
      '  min-height: 48px;',
      '  min-width: 48px;',
      '  padding: 6px 11px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(200, 155, 72, 0.48);',
      '  background: #fffdf9;',
      '  color: var(--ink);',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.12s ease, background 0.15s ease;',
      '}',
      '.mb-cake-nudge-btn:active {',
      '  transform: scale(0.95);',
      '}',
      '.mb-cake-nudge-btn.is-danger {',
      '  color: var(--camellia-dark);',
      '  border-color: rgba(200, 107, 116, 0.48);',
      '  background: #fff7f8;',
      '}',
      '.mb-cake-workbench {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 15px;',
      '  padding: 18px 20px;',
      '}',
      '.mb-cake-section {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 9px;',
      '}',
      '.mb-cake-sec-head {',
      '  display: flex;',
      '  align-items: baseline;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-cake-sec-title {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  font-family: var(--font-serif);',
      '  font-size: 1.02rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  margin: 0;',
      '}',
      '.mb-cake-sec-num {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  width: 23px;',
      '  height: 23px;',
      '  border-radius: 50%;',
      '  background: linear-gradient(135deg, #edd08e 0%, var(--gold-foil) 100%);',
      '  color: #261c12;',
      '  font-family: Georgia, serif;',
      '  font-size: 0.75rem;',
      '  font-weight: 700;',
      '  flex-shrink: 0;',
      '}',
      '.mb-cake-sec-sub {',
      '  font-size: 0.77rem;',
      '  color: var(--ink-soft);',
      '  font-weight: 600;',
      '}',
      '.mb-cake-flavor-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 10px;',
      '}',
      '@media (max-width: 560px) {',
      '  .mb-cake-flavor-grid {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}',
      '.mb-flavor-card {',
      '  position: relative;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  text-align: center;',
      '  gap: 5px;',
      '  min-height: 112px;',
      '  padding: 10px 8px;',
      '  border-radius: 16px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background: linear-gradient(180deg, #fffefb 0%, #f6ede0 100%);',
      '  color: var(--ink);',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.14s ease, border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-flavor-card:hover {',
      '  transform: translateY(-1px);',
      '  border-color: rgba(200, 155, 72, 0.65);',
      '}',
      '.mb-flavor-card.is-active {',
      '  border-color: var(--gold-deep);',
      '  background: linear-gradient(180deg, #fffdf6 0%, #f5e5c6 100%);',
      '  box-shadow: 0 0 0 2px rgba(227, 188, 114, 0.42), 0 8px 18px rgba(150, 110, 38, 0.16);',
      '}',
      '.mb-flavor-thumb {',
      '  width: 54px;',
      '  height: 54px;',
      '  object-fit: contain;',
      '  filter: drop-shadow(0 5px 8px rgba(46, 28, 22, 0.2));',
      '}',
      '.mb-flavor-name {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  line-height: 1.25;',
      '  color: var(--ink);',
      '}',
      '.mb-flavor-sub {',
      '  font-size: 0.7rem;',
      '  line-height: 1.25;',
      '  color: var(--ink-soft);',
      '}',
      '.mb-flavor-check {',
      '  position: absolute;',
      '  top: 6px;',
      '  right: 6px;',
      '  width: 20px;',
      '  height: 20px;',
      '  border-radius: 50%;',
      '  background: var(--gold-foil);',
      '  color: #fffdf8;',
      '  font-size: 0.7rem;',
      '  font-weight: 800;',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-flavor-card.is-active .mb-flavor-check {',
      '  display: inline-flex;',
      '}',
      '.mb-cake-topping-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 9px;',
      '}',
      '.mb-topping-tile {',
      '  position: relative;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 9px;',
      '  min-height: 70px;',
      '  min-width: 48px;',
      '  padding: 8px 10px;',
      '  border-radius: 15px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background: linear-gradient(180deg, #fffefb 0%, #f7efe3 100%);',
      '  color: var(--ink);',
      '  text-align: left;',
      '  cursor: grab;',
      '  touch-action: none;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  transition: transform 0.13s ease, border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '@media (max-width: 540px) {',
      '  .mb-topping-tile {',
      '    flex-direction: column;',
      '    text-align: center;',
      '    justify-content: center;',
      '    padding: 8px 6px;',
      '    gap: 5px;',
      '  }',
      '}',
      '.mb-topping-tile:hover {',
      '  border-color: var(--gold-foil);',
      '  box-shadow: 0 5px 12px rgba(120, 86, 34, 0.12);',
      '}',
      '.mb-topping-tile:active {',
      '  transform: scale(0.97);',
      '}',
      '.mb-topping-thumb {',
      '  width: 44px;',
      '  height: 44px;',
      '  object-fit: contain;',
      '  flex-shrink: 0;',
      '  filter: drop-shadow(0 4px 6px rgba(46, 26, 22, 0.18));',
      '}',
      '.mb-topping-info {',
      '  display: flex;',
      '  flex-direction: column;',
      '  min-width: 0;',
      '}',
      '.mb-topping-name {',
      '  font-size: 0.82rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  line-height: 1.25;',
      '}',
      '.mb-topping-action-hint {',
      '  font-size: 0.68rem;',
      '  color: var(--ink-faint);',
      '}',
      '.mb-topping-count {',
      '  position: absolute;',
      '  top: 5px;',
      '  right: 6px;',
      '  padding: 1px 7px;',
      '  border-radius: 999px;',
      '  background: rgba(200, 107, 116, 0.16);',
      '  border: 1px solid rgba(200, 107, 116, 0.38);',
      '  color: var(--camellia-dark);',
      '  font-size: 0.69rem;',
      '  font-weight: 800;',
      '}',
      '.mb-candle-row {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '@media (max-width: 520px) {',
      '  .mb-candle-row {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}',
      '.mb-candle-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 7px;',
      '  min-height: 48px;',
      '  padding: 8px 10px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background: #fffdf9;',
      '  color: var(--ink);',
      '  font-size: 0.82rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.15s ease;',
      '}',
      '.mb-candle-btn.is-active {',
      '  border-color: var(--gold-deep);',
      '  background: linear-gradient(180deg, #fffdf5 0%, #f4e3c1 100%);',
      '  box-shadow: 0 0 0 2px rgba(227, 188, 114, 0.38);',
      '}',
      '.mb-candle-glyph {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  min-width: 28px;',
      '  height: 24px;',
      '  padding: 0 6px;',
      '  border-radius: 999px;',
      '  background: rgba(227, 188, 114, 0.25);',
      '  color: var(--gold-deep);',
      '  font-family: Georgia, serif;',
      '  font-size: 0.78rem;',
      '  font-weight: 800;',
      '}',
      '.mb-plaque-box {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  padding: 10px 12px;',
      '  border-radius: 15px;',
      '  background: rgba(243, 234, 220, 0.55);',
      '  border: 1px solid rgba(200, 155, 72, 0.32);',
      '}',
      '.mb-plaque-presets {',
      '  display: grid;',
      '  grid-template-columns: repeat(4, minmax(0, 1fr));',
      '  gap: 7px;',
      '}',
      '@media (max-width: 640px) {',
      '  .mb-plaque-presets {',
      '    grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  }',
      '}',
      '.mb-plaque-chip {',
      '  min-height: 48px;',
      '  min-width: 48px;',
      '  padding: 6px 8px;',
      '  border-radius: 11px;',
      '  border: 1px solid rgba(200, 155, 72, 0.42);',
      '  background: #fffdf9;',
      '  color: var(--ink);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.14s ease;',
      '}',
      '.mb-plaque-chip.is-active {',
      '  background: linear-gradient(180deg, #d77c85 0%, var(--camellia) 100%);',
      '  color: #fffaf7;',
      '  border-color: var(--camellia-dark);',
      '  box-shadow: 0 3px 10px rgba(156, 70, 80, 0.24);',
      '}',
      '.mb-plaque-input-wrap {',
      '  position: relative;',
      '  display: flex;',
      '  align-items: center;',
      '}',
      '.mb-cake-plaque-input {',
      '  width: 100%;',
      '  min-height: 48px;',
      '  padding: 8px 54px 8px 14px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.5);',
      '  background: #fffefb;',
      '  color: var(--ink);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.92rem;',
      '  font-weight: 700;',
      '  outline: none;',
      '  transition: border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-cake-plaque-input:focus {',
      '  border-color: var(--camellia);',
      '  box-shadow: 0 0 0 3px rgba(200, 107, 116, 0.16);',
      '}',
      '.mb-plaque-counter {',
      '  position: absolute;',
      '  right: 12px;',
      '  font-size: 0.73rem;',
      '  font-weight: 700;',
      '  color: var(--ink-faint);',
      '  pointer-events: none;',
      '}',
      '.mb-cake-actions {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  padding-top: 4px;',
      '  border-top: 1px dashed rgba(200, 155, 72, 0.42);',
      '}',
      '.mb-cake-utility-row {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-cake-curate-btn {',
      '  flex: 1.4;',
      '  min-width: 190px;',
      '  background: linear-gradient(180deg, #fff8f8 0%, #f6dfe2 100%);',
      '  border-color: rgba(200, 107, 116, 0.55);',
      '  color: var(--camellia-dark);',
      '  font-size: 0.88rem;',
      '}',
      '.mb-cake-util-btn {',
      '  flex: 0.8;',
      '  min-width: 108px;',
      '  font-size: 0.85rem;',
      '  padding: 10px 14px;',
      '}',
      '.mb-cake-finish-btn {',
      '  width: 100%;',
      '  min-height: 54px;',
      '  font-size: 1.02rem;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function dom(tag, props, children) {
    var node = document.createElement(tag);
    var opts = props || {};
    var keys = Object.keys(opts);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = opts[k];
      if (v === undefined || v === null) continue;
      if (k === 'class' || k === 'className') {
        node.className = v;
      } else if (k === 'text') {
        node.textContent = v;
      } else if (k === 'html') {
        node.innerHTML = v;
      } else if (k === 'dataset') {
        var dKeys = Object.keys(v);
        for (var d = 0; d < dKeys.length; d++) {
          node.dataset[dKeys[d]] = v[dKeys[d]];
        }
      } else if (k === 'attrs') {
        var aKeys = Object.keys(v);
        for (var a = 0; a < aKeys.length; a++) {
          node.setAttribute(aKeys[a], v[aKeys[a]]);
        }
      } else if (k === 'style' && typeof v === 'object') {
        var sKeys = Object.keys(v);
        for (var s = 0; s < sKeys.length; s++) {
          node.style[sKeys[s]] = v[sKeys[s]];
        }
      } else if (k.indexOf('on') === 0 && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node[k] = v;
      }
    }
    if (Array.isArray(children)) {
      for (var c = 0; c < children.length; c++) {
        appendChildSafe(node, children[c]);
      }
    } else if (children !== undefined && children !== null) {
      appendChildSafe(node, children);
    }
    return node;
  }

  function appendChildSafe(parent, child) {
    if (child === undefined || child === null || child === false) return;
    if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(document.createTextNode(String(child)));
    } else if (child.nodeType) {
      parent.appendChild(child);
    }
  }

  function cloneToppings(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (!t) continue;
      out.push({
        id: String(t.id || ('top-' + (i + 1))),
        type: String(t.type || 'rosette'),
        x: Number(t.x) || 180,
        y: Number(t.y) || 165,
        scale: Number(t.scale) || 1,
        rot: Number(t.rot) || 0
      });
    }
    return out;
  }

  function cloneCakeDesign(d) {
    var src = d || {};
    return {
      flavor: src.flavor || 'rosepeach',
      candleStyle: src.candleStyle || '18',
      toppings: cloneToppings(src.toppings),
      plaqueText: typeof src.plaqueText === 'string' ? src.plaqueText : '妈妈永远18岁'
    };
  }

  function playSfx(name, param) {
    if (MB.audio && typeof MB.audio.sfx === 'function') {
      MB.audio.sfx(name, param);
    }
  }

  function findToppingMeta(toppingMetaList, typeId) {
    for (var i = 0; i < toppingMetaList.length; i++) {
      if (toppingMetaList[i].id === typeId) return { meta: toppingMetaList[i], index: i };
    }
    return { meta: toppingMetaList[0], index: 0 };
  }

  function pickNaturalSpot(typeId, existingToppings) {
    var candidates = typeId === 'plaque'
      ? PLAQUE_FOCAL_SPOTS.concat(NATURAL_TIER_SPOTS)
      : NATURAL_TIER_SPOTS;

    for (var i = 0; i < candidates.length; i++) {
      var spot = candidates[i];
      var occupied = false;
      for (var j = 0; j < existingToppings.length; j++) {
        var dx = (existingToppings[j].x || 0) - spot.x;
        var dy = (existingToppings[j].y || 0) - spot.y;
        if (Math.sqrt(dx * dx + dy * dy) < 22) {
          occupied = true;
          break;
        }
      }
      if (!occupied) {
        return { x: spot.x, y: spot.y, rot: spot.rot };
      }
    }

    var base = candidates[existingToppings.length % candidates.length] || { x: 180, y: 165, rot: 0 };
    var angle = (existingToppings.length * 2.39996) % (Math.PI * 2);
    return {
      x: Math.round(clamp(base.x + Math.cos(angle) * 14, 52, 308)),
      y: Math.round(clamp(base.y + Math.sin(angle) * 11, 96, 318)),
      rot: base.rot
    };
  }

  MB.scenes.cake = function renderCakeScene(containerEl) {
    if (!containerEl) return function () {};
    injectStyles();

    var art = MB.art;
    if (art && typeof art.preload === 'function') {
      art.preload([
        'xiaoyuHost',
        'charmCake',
        'cakeRosepeach',
        'cakeEarlgrey',
        'cakePistachio',
        'topRosette',
        'topFig',
        'topBerry',
        'topGoldleaf',
        'topMacaron',
        'topPlaque'
      ]);
    }

    if (MB.audio && typeof MB.audio.playTrack === 'function') {
      var curTrack = MB.state && MB.state.currentTrack;
      if (!curTrack || curTrack === 'birthday_nocturne') {
        MB.audio.playTrack('la_vie_en_rose', 750);
      }
    }

    var savedDesign = (MB.state && MB.state.cakeDesign) || {};
    var workingCake = cloneCakeDesign({
      flavor: savedDesign.flavor || 'rosepeach',
      candleStyle: savedDesign.candleStyle || '18',
      toppings: Array.isArray(savedDesign.toppings) ? savedDesign.toppings : [],
      plaqueText: typeof savedDesign.plaqueText === 'string' ? savedDesign.plaqueText : '妈妈永远18岁'
    });

    var cakeMetaList = (art && art.CAKE_META) || [];
    var toppingMetaList = (art && art.TOPPING_META) || [];

    var undoStack = [];
    var selectedToppingId = null;
    var justPlacedToppingId = null;
    var seqCounter = workingCake.toppings.length + 1;
    var activeTimers = [];
    var activeDrag = null;
    var currentStageEl = null;
    var destroyed = false;

    function scheduleTimer(fn, ms) {
      var id = setTimeout(function () {
        var idx = activeTimers.indexOf(id);
        if (idx !== -1) activeTimers.splice(idx, 1);
        if (!destroyed) fn();
      }, ms);
      activeTimers.push(id);
      return id;
    }

    function pushUndoSnapshot(snapshotToppings) {
      undoStack.push(cloneToppings(snapshotToppings || workingCake.toppings));
      if (undoStack.length > 30) undoStack.shift();
    }

    function persistDraftQuietly() {
      if (MB.state) {
        MB.state.cakeDesign = cloneCakeDesign(workingCake);
      }
      if (typeof MB.saveState === 'function') {
        MB.saveState();
      }
    }

    function playToppingSound(typeId) {
      if (typeId === 'rosette') {
        playSfx('creamPipe');
      } else {
        var found = findToppingMeta(toppingMetaList, typeId);
        playSfx('toppingPlop', found.index % 6);
      }
    }

    var charmUnlocked = Boolean(MB.state && MB.state.charms && MB.state.charms.cake);

    var statusPillEl = dom('span', {
      className: 'mb-status-pill' + (charmUnlocked ? ' is-done' : ''),
      text: charmUnlocked ? '✦ 已获甜品徽章' : '✦ 法式高定甜品'
    });

    var chefTextEl = dom('div', {
      className: 'mb-cake-chef-text',
      text: workingCake.toppings.length > 0
        ? '哇，妈妈设计的专属蛋糕正在大理石转盘上闪闪发光呢！还可以继续微调点缀哦 🎂'
        : '妈妈欢迎来到微光甜品台！先选一款喜欢的法式双层蛋糕底，小羽帮妈妈递奶油袋 ✨'
    });

    function setChefComment(message) {
      if (!message) return;
      chefTextEl.style.opacity = '0.45';
      scheduleTimer(function () {
        chefTextEl.textContent = message;
        chefTextEl.style.opacity = '1';
      }, 75);
    }

    var wellBadgeEl = dom('div', {
      className: 'mb-cake-well-badge',
      text: '点缀 ' + workingCake.toppings.length + ' 枚'
    });

    var trashCueEl = dom('div', {
      className: 'mb-cake-trash-cue',
      text: '松手即可取下这颗装饰'
    });

    var stageMountEl = dom('div', { className: 'mb-cake-stage-mount' });

    var turntableWellEl = dom('div', { className: 'mb-cake-turntable-well' }, [
      wellBadgeEl,
      trashCueEl,
      stageMountEl,
      dom('div', { className: 'mb-cake-marble-disc', attrs: { 'aria-hidden': 'true' } }),
      dom('div', { className: 'mb-cake-marble-pedestal', attrs: { 'aria-hidden': 'true' } })
    ]);

    var stageFooterEl = dom('div', { className: 'mb-cake-stage-footer' });

    var leftCol = dom('section', {
      className: 'mb-card mb-cake-stage-col',
      attrs: { 'aria-label': '微光甜品台大理石蛋糕转盘' }
    }, [
      dom('div', { className: 'mb-cake-stage-head' }, [
        dom('div', null, [
          dom('div', { className: 'mb-kicker', text: 'ATELIER II · 微光甜品台' }),
          dom('h2', { className: 'mb-serif-title mb-cake-stage-title', text: '法式高定生日蛋糕工坊' })
        ]),
        statusPillEl
      ]),
      dom('div', { className: 'mb-cake-chef-card' }, [
        dom('div', { className: 'mb-cake-chef-avatar' }, [
          dom('img', {
            src: (art && art.ASSETS && art.ASSETS.xiaoyuHost) || 'assets/xiaoyu-host.png',
            alt: '甜品主厨小羽',
            decoding: 'async'
          })
        ]),
        dom('div', null, [
          dom('div', { className: 'mb-cake-chef-tag', text: '✦ 主厨小羽的甜品笔记' }),
          chefTextEl
        ])
      ]),
      turntableWellEl,
      stageFooterEl
    ]);

    var flavorButtons = [];
    var flavorGridEl = dom('div', { className: 'mb-cake-flavor-grid' });
    for (var f = 0; f < cakeMetaList.length; f++) {
      (function (cakeItem) {
        var btn = dom('button', {
          type: 'button',
          className: 'mb-flavor-card' + (workingCake.flavor === cakeItem.id ? ' is-active' : ''),
          attrs: { 'aria-pressed': workingCake.flavor === cakeItem.id ? 'true' : 'false' },
          onClick: function () {
            if (workingCake.flavor === cakeItem.id) return;
            workingCake.flavor = cakeItem.id;
            playSfx('tap');
            syncFlavorCards();
            stageMountEl.classList.remove('is-flavor-swap');
            void stageMountEl.offsetWidth;
            stageMountEl.classList.add('is-flavor-swap');
            refreshCakeStage();
            persistDraftQuietly();
            setChefComment(FLAVOR_WHISPERS[cakeItem.id] || ('换上' + cakeItem.name + '啦 ✨'));
          }
        }, [
          dom('span', { className: 'mb-flavor-check', text: '✓', attrs: { 'aria-hidden': 'true' } }),
          dom('img', {
            className: 'mb-flavor-thumb',
            src: cakeItem.src,
            alt: cakeItem.name,
            decoding: 'async'
          }),
          dom('span', { className: 'mb-flavor-name', text: cakeItem.name }),
          dom('span', { className: 'mb-flavor-sub', text: cakeItem.subtitle })
        ]);
        flavorButtons.push({ id: cakeItem.id, el: btn });
        flavorGridEl.appendChild(btn);
      })(cakeMetaList[f]);
    }

    function syncFlavorCards() {
      for (var i = 0; i < flavorButtons.length; i++) {
        var isAct = flavorButtons[i].id === workingCake.flavor;
        flavorButtons[i].el.classList.toggle('is-active', isAct);
        flavorButtons[i].el.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      }
    }

    var toppingCountBadges = {};
    var toppingGridEl = dom('div', { className: 'mb-cake-topping-grid' });
    for (var t = 0; t < toppingMetaList.length; t++) {
      (function (tMeta, paletteIdx) {
        var countBadge = dom('span', { className: 'mb-topping-count', hidden: true, text: '×0' });
        toppingCountBadges[tMeta.id] = countBadge;

        var tile = dom('button', {
          type: 'button',
          className: 'mb-topping-tile',
          dataset: { toppingType: tMeta.id },
          onPointerdown: function (ev) {
            startPaletteGesture(ev, tMeta, paletteIdx);
          },
          onClick: function (ev) {
            if (ev.detail === 0) {
              placeToppingAtNaturalSpot(tMeta);
            }
          }
        }, [
          countBadge,
          dom('img', {
            className: 'mb-topping-thumb',
            src: tMeta.src,
            alt: tMeta.name,
            decoding: 'async'
          }),
          dom('span', { className: 'mb-topping-info' }, [
            dom('span', { className: 'mb-topping-name', text: tMeta.name }),
            dom('span', { className: 'mb-topping-action-hint', text: '轻点或拖入' })
          ])
        ]);

        toppingGridEl.appendChild(tile);
      })(toppingMetaList[t], t);
    }

    var candleButtons = [];
    var candleRowEl = dom('div', { className: 'mb-candle-row' });
    for (var c = 0; c < CANDLE_OPTIONS.length; c++) {
      (function (cOpt) {
        var btn = dom('button', {
          type: 'button',
          className: 'mb-candle-btn' + (workingCake.candleStyle === cOpt.id ? ' is-active' : ''),
          attrs: { 'aria-pressed': workingCake.candleStyle === cOpt.id ? 'true' : 'false' },
          onClick: function () {
            if (workingCake.candleStyle === cOpt.id) return;
            workingCake.candleStyle = cOpt.id;
            playSfx('tap');
            syncCandleButtons();
            refreshCakeStage();
            persistDraftQuietly();
            setChefComment(CANDLE_WHISPERS[cOpt.id]);
          }
        }, [
          dom('span', { className: 'mb-candle-glyph', text: cOpt.glyph }),
          dom('span', { text: cOpt.label })
        ]);
        candleButtons.push({ id: cOpt.id, el: btn });
        candleRowEl.appendChild(btn);
      })(CANDLE_OPTIONS[c]);
    }

    function syncCandleButtons() {
      for (var i = 0; i < candleButtons.length; i++) {
        var active = candleButtons[i].id === workingCake.candleStyle;
        candleButtons[i].el.classList.toggle('is-active', active);
        candleButtons[i].el.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    var plaquePresetButtons = [];
    var plaquePresetsEl = dom('div', { className: 'mb-plaque-presets' });
    var plaqueCounterEl = dom('span', {
      className: 'mb-plaque-counter',
      text: Array.from(workingCake.plaqueText || '').length + '/14'
    });

    var plaqueInputEl = dom('input', {
      type: 'text',
      className: 'mb-cake-plaque-input',
      maxLength: 14,
      value: workingCake.plaqueText || '',
      placeholder: '自定义巧克力铭牌祝福（最多14字）',
      attrs: { 'aria-label': '自定义巧克力铭牌题字' },
      onInput: function () {
        var raw = plaqueInputEl.value || '';
        var chars = Array.from(raw);
        if (chars.length > 14) {
          raw = chars.slice(0, 14).join('');
          plaqueInputEl.value = raw;
        }
        workingCake.plaqueText = raw;
        plaqueCounterEl.textContent = Array.from(raw).length + '/14';
        syncPlaquePresetChips();
        updateLivePlaqueBanner();
        persistDraftQuietly();
      },
      onChange: function () {
        var clean = (workingCake.plaqueText || '').trim();
        if (clean) {
          setChefComment('巧克力烫金铭牌刻上「' + clean + '」啦，看着心里就暖洋洋的 💛');
        }
      }
    });

    for (var p = 0; p < PLAQUE_PRESETS.length; p++) {
      (function (presetText) {
        var chip = dom('button', {
          type: 'button',
          className: 'mb-plaque-chip' + (workingCake.plaqueText === presetText ? ' is-active' : ''),
          text: presetText,
          onClick: function () {
            workingCake.plaqueText = presetText;
            plaqueInputEl.value = presetText;
            plaqueCounterEl.textContent = Array.from(presetText).length + '/14';
            playSfx('tap');
            syncPlaquePresetChips();
            updateLivePlaqueBanner();
            persistDraftQuietly();
            setChefComment('巧克力烫金铭牌写上「' + presetText + '」啦，越看越甜 💛');
          }
        });
        plaquePresetButtons.push({ text: presetText, el: chip });
        plaquePresetsEl.appendChild(chip);
      })(PLAQUE_PRESETS[p]);
    }

    function syncPlaquePresetChips() {
      for (var i = 0; i < plaquePresetButtons.length; i++) {
        var match = plaquePresetButtons[i].text === workingCake.plaqueText;
        plaquePresetButtons[i].el.classList.toggle('is-active', match);
      }
    }

    function updateLivePlaqueBanner() {
      if (!currentStageEl) return;
      var banner = currentStageEl.querySelector('.mb-cake-plaque-banner');
      var txt = (workingCake.plaqueText || '').trim();
      if (!txt) {
        if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
        return;
      }
      if (!banner) {
        banner = document.createElement('div');
        banner.className = 'mb-cake-plaque-banner';
        var candlesLayer = currentStageEl.querySelector('.mb-cake-candles-layer');
        if (candlesLayer) {
          currentStageEl.insertBefore(banner, candlesLayer);
        } else {
          currentStageEl.appendChild(banner);
        }
      }
      banner.textContent = '♥ ' + txt + ' ♥';
    }

    var undoBtnEl = dom('button', {
      type: 'button',
      className: 'mb-btn mb-cake-util-btn',
      text: '↩ 撤回装饰',
      onClick: function () {
        if (undoStack.length > 0) {
          workingCake.toppings = undoStack.pop();
        } else if (workingCake.toppings.length > 0) {
          workingCake.toppings.pop();
        } else {
          return;
        }
        if (selectedToppingId && !findPlacedToppingById(selectedToppingId)) {
          selectedToppingId = null;
        }
        playSfx('tap');
        refreshCakeStage();
        syncCountersAndButtons();
        persistDraftQuietly();
        setChefComment('已帮妈妈撤回上一步装饰调整～');
      }
    });

    var clearBtnEl = dom('button', {
      type: 'button',
      className: 'mb-btn mb-cake-util-btn',
      text: '清空装饰',
      onClick: function () {
        if (!workingCake.toppings.length) return;
        pushUndoSnapshot(workingCake.toppings);
        workingCake.toppings = [];
        selectedToppingId = null;
        playSfx('tap');
        refreshCakeStage();
        syncCountersAndButtons();
        persistDraftQuietly();
        setChefComment('蛋糕台面已经整理干净啦，妈妈可以重新自由发挥创意 ✨');
      }
    });

    var curateBtnEl = dom('button', {
      type: 'button',
      className: 'mb-btn mb-cake-curate-btn',
      text: '✨ 主厨小羽一键精致摆盘',
      onClick: function () {
        pushUndoSnapshot(workingCake.toppings);
        var curated = (art && typeof art.buildCuratedToppings === 'function')
          ? art.buildCuratedToppings()
          : [];
        workingCake.toppings = cloneToppings(curated).map(function (item, idx) {
          item.id = 'curated-' + Date.now() + '-' + idx;
          return item;
        });
        selectedToppingId = null;
        justPlacedToppingId = null;

        playSfx('creamPipe');
        var chordDegrees = [0, 2, 4, 7];
        for (var n = 0; n < chordDegrees.length; n++) {
          (function (deg, delay) {
            scheduleTimer(function () {
              playSfx('pianoNote', deg);
            }, delay);
          })(chordDegrees[n], 65 * (n + 1));
        }
        if (typeof MB.shimmerBurst === 'function') {
          MB.shimmerBurst({ count: 24 });
        }

        refreshCakeStage();
        syncCountersAndButtons();
        persistDraftQuietly();
        setChefComment('锵锵！主厨小羽按照巴黎沙龙黄金比例摆好盘啦，妈妈也可以拖动任意一颗微调哦 ✨');
      }
    });

    var finishBtnEl = dom('button', {
      type: 'button',
      className: 'mb-btn mb-btn-gold mb-cake-finish-btn',
      text: '🎂 点亮生日烛光，完成高定蛋糕 →',
      onClick: function () {
        if (!workingCake.toppings || workingCake.toppings.length === 0) {
          var fallbackToppings = (art && typeof art.buildCuratedToppings === 'function')
            ? art.buildCuratedToppings()
            : [];
          workingCake.toppings = cloneToppings(fallbackToppings);
        }
        if (!workingCake.plaqueText || !workingCake.plaqueText.trim()) {
          workingCake.plaqueText = '妈妈永远18岁';
          plaqueInputEl.value = workingCake.plaqueText;
          plaqueCounterEl.textContent = Array.from(workingCake.plaqueText).length + '/14';
          syncPlaquePresetChips();
        }

        selectedToppingId = null;
        refreshCakeStage();
        syncCountersAndButtons();

        var finalizedCake = cloneCakeDesign(workingCake);
        if (MB.state) {
          MB.state.cakeDesign = finalizedCake;
          MB.state.candlesBlown = false;
        }
        if (typeof MB.saveState === 'function') {
          MB.saveState();
        }

        statusPillEl.className = 'mb-status-pill is-done';
        statusPillEl.textContent = '✦ 已获甜品徽章';
        setChefComment('烛光点亮啦！妈妈专属的法式高定生日蛋糕真好看，一会儿吹蜡烛许愿一定超幸福 🎂✨');

        if (typeof MB.awardCharm === 'function') {
          MB.awardCharm('cake');
        }
      }
    });

    var rightCol = dom('section', {
      className: 'mb-card mb-cake-workbench',
      attrs: { 'aria-label': '法式高定甜品工作台' }
    }, [
      dom('div', { className: 'mb-cake-section' }, [
        dom('div', { className: 'mb-cake-sec-head' }, [
          dom('h3', { className: 'mb-cake-sec-title' }, [
            dom('span', { className: 'mb-cake-sec-num', text: '1' }),
            '选择法式蛋糕风味'
          ]),
          dom('span', { className: 'mb-cake-sec-sub', text: '三款巴黎沙龙手工双层蛋糕坯' })
        ]),
        flavorGridEl
      ]),
      dom('div', { className: 'mb-cake-section' }, [
        dom('div', { className: 'mb-cake-sec-head' }, [
          dom('h3', { className: 'mb-cake-sec-title' }, [
            dom('span', { className: 'mb-cake-sec-num', text: '2' }),
            '点缀高定甜品装饰'
          ]),
          dom('span', { className: 'mb-cake-sec-sub', text: '轻点自动摆盘 · 按住可拖上蛋糕' })
        ]),
        toppingGridEl
      ]),
      dom('div', { className: 'mb-cake-section' }, [
        dom('div', { className: 'mb-cake-sec-head' }, [
          dom('h3', { className: 'mb-cake-sec-title' }, [
            dom('span', { className: 'mb-cake-sec-num', text: '3' }),
            '鎏金生日蜡烛与巧克力铭牌'
          ]),
          dom('span', { className: 'mb-cake-sec-sub', text: '点亮专属烛光与烫金祝福语' })
        ]),
        candleRowEl,
        dom('div', { className: 'mb-plaque-box' }, [
          plaquePresetsEl,
          dom('div', { className: 'mb-plaque-input-wrap' }, [
            plaqueInputEl,
            plaqueCounterEl
          ])
        ])
      ]),
      dom('div', { className: 'mb-cake-actions' }, [
        dom('div', { className: 'mb-cake-utility-row' }, [
          curateBtnEl,
          undoBtnEl,
          clearBtnEl
        ]),
        finishBtnEl
      ])
    ]);

    var sceneRoot = dom('div', { className: 'mb-cake-scene' }, [leftCol, rightCol]);
    containerEl.innerHTML = '';
    containerEl.appendChild(sceneRoot);

    function findPlacedToppingById(id) {
      if (!id) return null;
      for (var i = 0; i < workingCake.toppings.length; i++) {
        if (workingCake.toppings[i].id === id) return workingCake.toppings[i];
      }
      return null;
    }

    function addNewTopping(tMeta, x, y, rot) {
      if (workingCake.toppings.length >= MAX_TOPPINGS) {
        if (typeof MB.toast === 'function') {
          MB.toast('蛋糕上的甜品点缀已经满满当当啦 ✨');
        }
        setChefComment('哇，装饰已经好丰盛啦！可以拖动或轻点蛋糕上的甜品微调位置哦 ✨');
        return;
      }
      pushUndoSnapshot(workingCake.toppings);
      var newId = 'cake-top-' + Date.now() + '-' + (++seqCounter);
      var item = {
        id: newId,
        type: tMeta.id,
        x: Math.round(clamp(x, 42, 318)),
        y: Math.round(clamp(y, 84, 334)),
        scale: Number(tMeta.defaultScale) || 1,
        rot: typeof rot === 'number' ? rot : 0
      };
      workingCake.toppings.push(item);
      selectedToppingId = newId;
      justPlacedToppingId = newId;

      playToppingSound(tMeta.id);
      refreshCakeStage();
      syncCountersAndButtons();
      persistDraftQuietly();
      setChefComment(TOPPING_WHISPERS[tMeta.id] || ('点缀了一枚' + tMeta.name + ' ✨'));
    }

    function placeToppingAtNaturalSpot(tMeta) {
      var spot = pickNaturalSpot(tMeta.id, workingCake.toppings);
      addNewTopping(tMeta, spot.x, spot.y, spot.rot);
    }

    function renderStageFooter() {
      stageFooterEl.innerHTML = '';
      var sel = findPlacedToppingById(selectedToppingId);
      if (!sel) {
        stageFooterEl.appendChild(
          dom('div', {
            className: 'mb-cake-stage-hint',
            text: '💡 轻点或拖动右侧甜品上台 · 拖动蛋糕上的装饰可移位，轻点可微调或取下'
          })
        );
        return;
      }

      var found = findToppingMeta(toppingMetaList, sel.type);
      var labelName = (found.meta && found.meta.name) || '甜品装饰';

      var rotateBtn = dom('button', {
        type: 'button',
        className: 'mb-cake-nudge-btn',
        text: '↻ 旋转',
        onClick: function () {
          pushUndoSnapshot(workingCake.toppings);
          var nextRot = ((Math.round((sel.rot || 0) + 14 + 28) % 56) - 28);
          sel.rot = nextRot;
          playSfx('tap');
          refreshCakeStage();
          persistDraftQuietly();
        }
      });

      var scaleBtn = dom('button', {
        type: 'button',
        className: 'mb-cake-nudge-btn',
        text: '🔍 大小',
        onClick: function () {
          pushUndoSnapshot(workingCake.toppings);
          var base = (found.meta && found.meta.defaultScale) || 1;
          var steps = [0.85, 1.0, 1.15, 1.26];
          var curRatio = (sel.scale || base) / base;
          var nextIdx = 0;
          for (var i = 0; i < steps.length; i++) {
            if (Math.abs(curRatio - steps[i]) < 0.08) {
              nextIdx = (i + 1) % steps.length;
              break;
            }
          }
          sel.scale = Number((base * steps[nextIdx]).toFixed(2));
          playSfx('tap');
          refreshCakeStage();
          persistDraftQuietly();
        }
      });

      var removeBtn = dom('button', {
        type: 'button',
        className: 'mb-cake-nudge-btn is-danger',
        text: '✕ 取下',
        onClick: function () {
          pushUndoSnapshot(workingCake.toppings);
          workingCake.toppings = workingCake.toppings.filter(function (item) {
            return item.id !== sel.id;
          });
          selectedToppingId = null;
          playSfx('tap');
          refreshCakeStage();
          syncCountersAndButtons();
          persistDraftQuietly();
          setChefComment('好哒，帮妈妈轻轻取下这颗' + labelName + '，留出清爽的呼吸感～');
        }
      });

      stageFooterEl.appendChild(
        dom('span', { className: 'mb-cake-selected-label', text: '已选：' + labelName })
      );
      stageFooterEl.appendChild(
        dom('div', { className: 'mb-cake-nudge-group' }, [rotateBtn, scaleBtn, removeBtn])
      );
    }

    function syncStageSelectionClasses() {
      if (!currentStageEl) return;
      var nodes = currentStageEl.querySelectorAll('.mb-cake-topping-item');
      for (var i = 0; i < nodes.length; i++) {
        var tid = nodes[i].dataset.toppingId;
        nodes[i].classList.toggle('is-selected', Boolean(selectedToppingId && tid === selectedToppingId));
        if (justPlacedToppingId && tid === justPlacedToppingId) {
          nodes[i].classList.add('is-just-placed');
        }
      }
      justPlacedToppingId = null;
      renderStageFooter();
    }

    function refreshCakeStage() {
      if (!art || typeof art.renderCakeStage !== 'function') return;
      var rendered = art.renderCakeStage(workingCake, {
        interactiveToppings: true,
        candlesLit: true,
        onToppingPointerDown: handlePlacedToppingPointerDown
      });
      currentStageEl = rendered;
      stageMountEl.innerHTML = '';
      stageMountEl.appendChild(rendered);
      syncStageSelectionClasses();
    }

    function syncCountersAndButtons() {
      var counts = {};
      for (var i = 0; i < workingCake.toppings.length; i++) {
        var tp = workingCake.toppings[i].type;
        counts[tp] = (counts[tp] || 0) + 1;
      }
      var keys = Object.keys(toppingCountBadges);
      for (var k = 0; k < keys.length; k++) {
        var typeKey = keys[k];
        var badge = toppingCountBadges[typeKey];
        var cnt = counts[typeKey] || 0;
        if (cnt > 0) {
          badge.hidden = false;
          badge.textContent = '×' + cnt;
        } else {
          badge.hidden = true;
        }
      }
      wellBadgeEl.textContent = '点缀 ' + workingCake.toppings.length + ' 枚';
      undoBtnEl.disabled = undoStack.length === 0 && workingCake.toppings.length === 0;
      clearBtnEl.disabled = workingCake.toppings.length === 0;
    }

    function removeGhostIfAny(dragRef) {
      var target = dragRef || activeDrag;
      if (target && target.ghostEl && target.ghostEl.parentNode) {
        target.ghostEl.parentNode.removeChild(target.ghostEl);
      }
      turntableWellEl.classList.remove('is-drop-target');
      turntableWellEl.classList.remove('is-trash-hover');
    }

    function startPaletteGesture(ev, tMeta, paletteIdx) {
      if (activeDrag) return;
      if (ev.button !== undefined && ev.button !== 0) return;
      ev.preventDefault();

      activeDrag = {
        mode: 'palette',
        pointerId: ev.pointerId,
        meta: tMeta,
        paletteIdx: paletteIdx,
        startX: ev.clientX,
        startY: ev.clientY,
        moved: false,
        ghostEl: null
      };
    }

    function handlePlacedToppingPointerDown(ev, topItem, itemEl) {
      if (activeDrag) return;
      if (ev.button !== undefined && ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();

      activeDrag = {
        mode: 'placed',
        pointerId: ev.pointerId,
        item: topItem,
        itemEl: itemEl,
        origX: Number(topItem.x) || 180,
        origY: Number(topItem.y) || 165,
        snapshot: cloneToppings(workingCake.toppings),
        startX: ev.clientX,
        startY: ev.clientY,
        moved: false,
        outsideTrash: false
      };
    }

    function isOverStageRect(visualX, visualY, rawX, rawY, pad) {
      if (!currentStageEl) return null;
      var rect = currentStageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      var hitVisual =
        visualX >= rect.left - pad &&
        visualX <= rect.right + pad &&
        visualY >= rect.top - pad &&
        visualY <= rect.bottom + pad;
      var hitRaw =
        rawX >= rect.left - pad &&
        rawX <= rect.right + pad &&
        rawY >= rect.top - pad &&
        rawY <= rect.bottom + pad;
      if (!hitVisual && !hitRaw) return null;
      return rect;
    }

    function onGlobalPointerMove(ev) {
      if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;

      var dx = ev.clientX - activeDrag.startX;
      var dy = ev.clientY - activeDrag.startY;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (activeDrag.mode === 'palette') {
        if (!activeDrag.moved && dist >= DRAG_THRESHOLD_PX) {
          activeDrag.moved = true;
          var ghost = dom('div', { className: 'mb-drag-ghost' }, [
            dom('img', { src: activeDrag.meta.src, alt: activeDrag.meta.name })
          ]);
          document.body.appendChild(ghost);
          activeDrag.ghostEl = ghost;
        }
        if (activeDrag.moved && activeDrag.ghostEl) {
          activeDrag.ghostEl.style.left = ev.clientX + 'px';
          activeDrag.ghostEl.style.top = ev.clientY + 'px';
          var overRect = isOverStageRect(ev.clientX, ev.clientY - DRAG_OFFSET_Y, ev.clientX, ev.clientY, 24);
          turntableWellEl.classList.toggle('is-drop-target', Boolean(overRect));
        }
        return;
      }

      if (activeDrag.mode === 'placed') {
        if (!activeDrag.moved && dist >= 6) {
          activeDrag.moved = true;
          selectedToppingId = activeDrag.item.id;
          syncStageSelectionClasses();
          activeDrag.itemEl.classList.add('is-dragging');
        }
        if (activeDrag.moved && currentStageEl) {
          var rect = currentStageEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          var farOutside =
            ev.clientX < rect.left - 36 ||
            ev.clientX > rect.right + 36 ||
            ev.clientY < rect.top - 36 ||
            ev.clientY > rect.bottom + 36;

          activeDrag.outsideTrash = farOutside;
          turntableWellEl.classList.toggle('is-trash-hover', farOutside);
          activeDrag.itemEl.style.opacity = farOutside ? '0.35' : '1';

          if (!farOutside) {
            var nx = clamp(activeDrag.origX + (dx / rect.width) * STAGE_W, 40, 320);
            var ny = clamp(activeDrag.origY + (dy / rect.height) * STAGE_H, 82, 336);
            activeDrag.item.x = Math.round(nx);
            activeDrag.item.y = Math.round(ny);
            activeDrag.itemEl.style.left = ((activeDrag.item.x / STAGE_W) * 100).toFixed(2) + '%';
            activeDrag.itemEl.style.top = ((activeDrag.item.y / STAGE_H) * 100).toFixed(2) + '%';
          }
        }
      }
    }

    function onGlobalPointerEnd(ev) {
      if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;
      var drag = activeDrag;
      activeDrag = null;
      var cancelled = ev.type === 'pointercancel';

      if (drag.mode === 'palette') {
        removeGhostIfAny(drag);
        if (cancelled) return;

        if (!drag.moved) {
          placeToppingAtNaturalSpot(drag.meta);
          return;
        }

        var dropY = ev.clientY - DRAG_OFFSET_Y;
        var dropRect = isOverStageRect(ev.clientX, dropY, ev.clientX, ev.clientY, 26);
        if (dropRect) {
          var lx = ((ev.clientX - dropRect.left) / dropRect.width) * STAGE_W;
          var ly = ((dropY - dropRect.top) / dropRect.height) * STAGE_H;
          var naturalTilt = (drag.meta.id === 'plaque' || drag.meta.id === 'goldleaf')
            ? 0
            : Math.round(clamp((lx - 180) * 0.07, -12, 12));
          addNewTopping(drag.meta, lx, ly, naturalTilt);
        }
        return;
      }

      if (drag.mode === 'placed') {
        drag.itemEl.classList.remove('is-dragging');
        drag.itemEl.style.opacity = '1';
        turntableWellEl.classList.remove('is-trash-hover');

        if (cancelled) {
          drag.item.x = drag.origX;
          drag.item.y = drag.origY;
          refreshCakeStage();
          return;
        }

        if (!drag.moved) {
          pushUndoSnapshot(drag.snapshot);
          selectedToppingId = drag.item.id;
          var nudgedRot = ((Math.round((drag.item.rot || 0) + 12 + 24) % 48) - 24);
          drag.item.rot = nudgedRot;
          var foundMeta = findToppingMeta(toppingMetaList, drag.item.type);
          var sc = Number(drag.item.scale) || (foundMeta.meta && foundMeta.meta.defaultScale) || 1;
          drag.itemEl.style.transform =
            'translate(-50%, -50%) rotate(' + nudgedRot.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';
          playSfx('tap');
          syncStageSelectionClasses();
          persistDraftQuietly();
          setChefComment('轻轻转了个俏皮角度！也可以在下方微调大小或取下这颗装饰哦 ✨');
          return;
        }

        if (drag.outsideTrash) {
          pushUndoSnapshot(drag.snapshot);
          workingCake.toppings = workingCake.toppings.filter(function (item) {
            return item.id !== drag.item.id;
          });
          if (selectedToppingId === drag.item.id) {
            selectedToppingId = null;
          }
          playSfx('tap');
          refreshCakeStage();
          syncCountersAndButtons();
          persistDraftQuietly();
          setChefComment('好哒，帮妈妈轻轻取下这颗点缀，留出清爽的呼吸感～');
          return;
        }

        pushUndoSnapshot(drag.snapshot);
        selectedToppingId = drag.item.id;
        playToppingSound(drag.item.type);
        syncStageSelectionClasses();
        persistDraftQuietly();
      }
    }

    root.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
    root.addEventListener('pointerup', onGlobalPointerEnd);
    root.addEventListener('pointercancel', onGlobalPointerEnd);

    refreshCakeStage();
    syncCountersAndButtons();

    return function cleanupCakeScene() {
      destroyed = true;
      root.removeEventListener('pointermove', onGlobalPointerMove);
      root.removeEventListener('pointerup', onGlobalPointerEnd);
      root.removeEventListener('pointercancel', onGlobalPointerEnd);
      removeGhostIfAny();
      activeDrag = null;
      for (var i = 0; i < activeTimers.length; i++) {
        clearTimeout(activeTimers[i]);
      }
      activeTimers.length = 0;
    };
  };
})();
