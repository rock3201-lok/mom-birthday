(function () {
  'use strict';

  var globalRoot = typeof window !== 'undefined' ? window : globalThis;
  var MB = (globalRoot.MB = globalRoot.MB || {});
  MB.scenes = MB.scenes || {};

  var STYLE_ID = 'mb-finale-styles';

  var LOVE_VOUCHERS = [
    {
      id: 'massage',
      icon: '💆‍♀️',
      title: '小羽专属捏肩捶背 20 分钟券',
      toast: '💆‍♀️ 已盖章生效！妈妈累了随时召唤小羽捏肩捶背 20 分钟 ✨'
    },
    {
      id: 'hug',
      icon: '🫂',
      title: '随时随地超大熊抱充能券',
      toast: '🫂 已盖章生效！小羽的温暖超大熊抱随时待命，不限次数 ✨'
    },
    {
      id: 'homework',
      icon: '📚',
      title: '今日小羽自觉写完作业免操心券',
      toast: '📚 已盖章生效！今天小羽自觉完成作业，妈妈尽管安心休息 ✨'
    },
    {
      id: 'teatime',
      icon: '🍰',
      title: '陪妈妈吃漂亮下午茶拍照夸夸券',
      toast: '🍰 已盖章生效！专属摄影师兼夸夸官小羽随时陪妈妈喝下午茶 ✨'
    }
  ];

  var WISH_PRESETS = [
    '✨ 永远18岁明媚自在',
    '🌙 每天睡到自然醒',
    '🌸 岁岁平安万事顺遂',
    '🥂 烦恼全消笑口常开'
  ];

  var CHARM_SLOTS = [
    { key: 'bouquet', assetKey: 'charmBouquet', fallbackSrc: 'assets/charm-bouquet.png', label: '晨露花房', scene: 'bouquet' },
    { key: 'cake', assetKey: 'charmCake', fallbackSrc: 'assets/charm-cake.png', label: '微光甜品', scene: 'cake' },
    { key: 'melody', assetKey: 'charmMelody', fallbackSrc: 'assets/charm-melody.png', label: '星光琴房', scene: 'melody' }
  ];

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mb-finale-scene {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 1160px;',
      '  margin: 0 auto;',
      '  padding: 6px 4px calc(28px + env(safe-area-inset-bottom, 0px));',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-sky-layer {',
      '  position: fixed;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '  z-index: 80;',
      '}',
      '@keyframes mbFinaleReveal {',
      '  0% { opacity: 0; transform: translateY(14px) scale(0.985); }',
      '  100% { opacity: 1; transform: translateY(0) scale(1); }',
      '}',

      '.mb-finale-salon {',
      '  position: relative;',
      '  max-width: 880px;',
      '  margin: 4px auto 0;',
      '  border-radius: 28px;',
      '  padding: 20px 22px 22px;',
      '  overflow: hidden;',
      '  background:',
      '    radial-gradient(ellipse 72% 56% at 52% 14%, rgba(227, 188, 114, 0.28) 0%, rgba(200, 107, 116, 0.12) 44%, transparent 75%),',
      '    linear-gradient(165deg, rgba(38, 30, 54, 0.96) 0%, rgba(24, 19, 35, 0.98) 65%, rgba(19, 15, 28, 0.99) 100%);',
      '  border: 2px solid rgba(227, 188, 114, 0.48);',
      '  box-shadow: 0 24px 54px rgba(8, 5, 15, 0.6), inset 0 0 0 4px rgba(251, 247, 240, 0.05), inset 0 1px 0 rgba(255, 246, 224, 0.32);',
      '  animation: mbFinaleReveal 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '.mb-finale-salon-bg {',
      '  position: absolute;',
      '  inset: 0;',
      '  background-size: cover;',
      '  background-position: center;',
      '  opacity: 0.17;',
      '  mix-blend-mode: screen;',
      '  pointer-events: none;',
      '}',
      '.mb-finale-topbar {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  flex-wrap: wrap;',
      '  gap: 10px;',
      '  margin-bottom: 14px;',
      '}',
      '.mb-finale-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '  padding: 6px 14px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 247, 240, 0.11);',
      '  border: 1px solid rgba(227, 188, 114, 0.46);',
      '  color: #fff8ec;',
      '  font-size: 0.82rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.02em;',
      '}',
      '.mb-finale-skip-btn {',
      '  min-height: 44px;',
      '  padding: 6px 16px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(227, 188, 114, 0.42);',
      '  background: rgba(23, 19, 32, 0.62);',
      '  color: #fdf5e6;',
      '  font-size: 0.83rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: background 0.18s ease, border-color 0.18s ease, transform 0.12s ease;',
      '}',
      '.mb-finale-skip-btn:hover {',
      '  background: rgba(227, 188, 114, 0.2);',
      '  border-color: var(--champagne, #e3bc72);',
      '}',
      '.mb-finale-skip-btn:active {',
      '  transform: scale(0.97);',
      '}',

      '.mb-finale-cue-grid {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: grid;',
      '  grid-template-columns: 196px minmax(0, 1fr);',
      '  align-items: center;',
      '  gap: 20px;',
      '  margin: 8px 0 18px;',
      '}',
      '@media (max-width: 700px) {',
      '  .mb-finale-cue-grid {',
      '    grid-template-columns: 1fr;',
      '    gap: 12px;',
      '  }',
      '}',
      '.mb-finale-host-col {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.mb-finale-host-frame {',
      '  position: relative;',
      '  width: 176px;',
      '  padding: 10px 10px 4px;',
      '  border-radius: 999px 999px 26px 26px;',
      '  background: radial-gradient(circle at 50% 42%, rgba(255, 236, 194, 0.26) 0%, rgba(251, 247, 240, 0.05) 72%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.4);',
      '  box-shadow: 0 14px 30px rgba(7, 4, 14, 0.45);',
      '  transition: transform 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.2);',
      '}',
      '.mb-finale-host-frame.is-nodding {',
      '  transform: translateY(-5px) rotate(-1.8deg) scale(1.02);',
      '}',
      '.mb-finale-host-frame img {',
      '  width: 100%;',
      '  height: auto;',
      '  display: block;',
      '  filter: drop-shadow(0 10px 18px rgba(14, 8, 22, 0.46));',
      '}',
      '@media (max-width: 700px) {',
      '  .mb-finale-host-frame {',
      '    width: 128px;',
      '    padding: 6px 6px 2px;',
      '  }',
      '}',
      '.mb-finale-host-tag {',
      '  padding: 3px 12px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 247, 240, 0.12);',
      '  border: 1px solid rgba(227, 188, 114, 0.32);',
      '  color: #f9eedc;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.76rem;',
      '  font-weight: 700;',
      '}',

      '.mb-finale-stack-wrap {',
      '  position: relative;',
      '  perspective: 1180px;',
      '  width: 100%;',
      '  max-width: 560px;',
      '  margin: 0 auto;',
      '  padding: 8px 6px 14px;',
      '}',
      '.mb-finale-card-back {',
      '  position: absolute;',
      '  inset: 10px 10px 12px;',
      '  border-radius: 22px;',
      '  background: linear-gradient(180deg, var(--paper-warm, #f3eadc) 0%, var(--paper-cream, #efe2ce) 100%);',
      '  border: 1.5px solid var(--paper-line, #dfd0ba);',
      '  box-shadow: 0 10px 24px rgba(8, 5, 16, 0.32);',
      '  pointer-events: none;',
      '}',
      '.mb-finale-card-back.is-b1 { transform: rotate(1.6deg) translate(5px, 6px); }',
      '.mb-finale-card-back.is-b2 { transform: rotate(-1.5deg) translate(-4px, 11px); opacity: 0.84; }',

      '.mb-finale-cue-card {',
      '  position: relative;',
      '  min-height: 258px;',
      '  padding: 30px 28px 22px;',
      '  border-radius: 22px;',
      '  background:',
      '    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.86) 0%, transparent 62%),',
      '    linear-gradient(180deg, var(--paper, #fbf7f0) 0%, var(--paper-warm, #f3eadc) 100%);',
      '  border: 2px solid var(--paper-line, #dfd0ba);',
      '  box-shadow:',
      '    0 18px 40px rgba(8, 5, 16, 0.48),',
      '    inset 0 0 0 5px var(--paper, #fbf7f0),',
      '    inset 0 0 0 6.5px rgba(200, 155, 72, 0.48);',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: center;',
      '  align-items: center;',
      '  text-align: center;',
      '  cursor: pointer;',
      '  touch-action: none;',
      '}',
      '@media (max-width: 600px) {',
      '  .mb-finale-cue-card {',
      '    min-height: 228px;',
      '    padding: 26px 18px 18px;',
      '  }',
      '}',
      '.mb-finale-card-ornament {',
      '  position: absolute;',
      '  top: 13px;',
      '  left: 18px;',
      '  font-size: 0.86rem;',
      '  color: var(--camellia, #c86b74);',
      '}',
      '.mb-finale-card-count {',
      '  position: absolute;',
      '  top: 14px;',
      '  right: 18px;',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.14em;',
      '  color: var(--gold-deep, #966e26);',
      '}',
      '.mb-finale-card-en {',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-style: italic;',
      '  font-size: clamp(1.15rem, 2.3vw, 1.42rem);',
      '  font-weight: 700;',
      '  color: var(--camellia-dark, #9c4650);',
      '  margin-bottom: 12px;',
      '  letter-spacing: 0.02em;',
      '}',
      '.mb-finale-card-cn {',
      '  font-family: var(--font-serif);',
      '  font-size: clamp(1.06rem, 2.15vw, 1.26rem);',
      '  line-height: 1.72;',
      '  font-weight: 700;',
      '  color: var(--ink, #282120);',
      '  max-width: 460px;',
      '  white-space: pre-line;',
      '}',
      '.mb-finale-card-cn.is-custom {',
      '  padding: 12px 16px;',
      '  border-radius: 14px;',
      '  background: rgba(227, 188, 114, 0.15);',
      '  border: 1px dashed rgba(150, 110, 38, 0.48);',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-card-hint {',
      '  margin-top: 16px;',
      '  font-size: 0.76rem;',
      '  color: var(--ink-soft, #6e615d);',
      '}',
      '.mb-finale-card-dropping {',
      '  position: absolute;',
      '  inset: 8px 6px 14px;',
      '  z-index: 8;',
      '  pointer-events: none;',
      '  transform-origin: 50% 92%;',
      '  animation: mbCueCardDrop 0.46s cubic-bezier(0.32, 0.04, 0.62, 0.98) forwards;',
      '}',
      '@keyframes mbCueCardDrop {',
      '  0% { transform: translateY(0) rotateX(0deg) rotateZ(0deg); opacity: 1; }',
      '  45% { transform: translateY(40px) rotateX(-16deg) rotateZ(-3.2deg); opacity: 0.92; }',
      '  100% { transform: translateY(142px) rotateX(-35deg) rotateZ(-6.8deg); opacity: 0; }',
      '}',

      '.mb-finale-cue-controls {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 11px;',
      '}',
      '.mb-finale-dots {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '}',
      '.mb-finale-dot {',
      '  width: 8px;',
      '  height: 8px;',
      '  border-radius: 50%;',
      '  background: rgba(251, 247, 240, 0.25);',
      '  transition: all 0.22s ease;',
      '}',
      '.mb-finale-dot.is-active {',
      '  width: 24px;',
      '  border-radius: 999px;',
      '  background: var(--champagne, #e3bc72);',
      '}',
      '.mb-finale-dot.is-done {',
      '  background: rgba(227, 188, 114, 0.64);',
      '}',
      '.mb-finale-next-btn {',
      '  min-width: 260px;',
      '  min-height: 52px;',
      '  font-size: 1rem;',
      '}',

      '.mb-finale-candle-salon {',
      '  position: relative;',
      '  max-width: 780px;',
      '  margin: 4px auto 0;',
      '  border-radius: 28px;',
      '  padding: 22px 20px 26px;',
      '  text-align: center;',
      '  overflow: hidden;',
      '  background:',
      '    radial-gradient(circle at 50% 44%, rgba(255, 206, 112, 0.34) 0%, rgba(200, 107, 116, 0.12) 42%, rgba(24, 19, 36, 0.96) 76%),',
      '    linear-gradient(180deg, #241d33 0%, #171320 100%);',
      '  border: 2px solid rgba(227, 188, 114, 0.52);',
      '  box-shadow: 0 26px 58px rgba(7, 4, 14, 0.64), inset 0 1px 0 rgba(255, 245, 218, 0.3);',
      '  transition: background 0.7s ease;',
      '  animation: mbFinaleReveal 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '.mb-finale-candle-salon.is-blown {',
      '  background:',
      '    radial-gradient(circle at 50% 38%, rgba(227, 188, 114, 0.2) 0%, rgba(200, 107, 116, 0.16) 46%, rgba(24, 19, 36, 0.97) 78%),',
      '    linear-gradient(180deg, #261e36 0%, #171320 100%);',
      '}',
      '.mb-finale-candle-prompt {',
      '  max-width: 600px;',
      '  margin: 12px auto 10px;',
      '  padding: 12px 18px;',
      '  border-radius: 18px;',
      '  background: rgba(251, 247, 240, 0.11);',
      '  border: 1px solid rgba(227, 188, 114, 0.38);',
      '  color: #fff9ee;',
      '  font-family: var(--font-serif);',
      '  font-size: clamp(0.96rem, 2vw, 1.12rem);',
      '  font-weight: 700;',
      '  line-height: 1.6;',
      '  transition: all 0.35s ease;',
      '}',
      '.mb-finale-candle-salon.is-blown .mb-finale-candle-prompt {',
      '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.28), rgba(200, 107, 116, 0.28));',
      '  border-color: #f5d896;',
      '  color: #fffdf6;',
      '  box-shadow: 0 0 26px rgba(227, 188, 114, 0.34);',
      '}',
      '.mb-finale-cake-zone {',
      '  position: relative;',
      '  width: min(370px, 100%);',
      '  margin: 4px auto 14px;',
      '  touch-action: none;',
      '  cursor: pointer;',
      '}',
      '.mb-finale-breeze-mote {',
      '  position: absolute;',
      '  width: 8px;',
      '  height: 8px;',
      '  border-radius: 50%;',
      '  background: radial-gradient(circle, #fffdf4 0%, #f3cf7e 62%, rgba(227, 188, 114, 0) 100%);',
      '  pointer-events: none;',
      '  z-index: 12;',
      '  animation: mbBreezeDrift 0.75s ease-out forwards;',
      '}',
      '@keyframes mbBreezeDrift {',
      '  0% { opacity: 0.95; transform: translate(-50%, -50%) scale(0.7); }',
      '  100% { opacity: 0; transform: translate(calc(-50% + var(--bx, 26px)), calc(-50% - 18px)) scale(1.6); }',
      '}',
      '.mb-finale-blow-btn {',
      '  min-height: 54px;',
      '  padding: 12px 26px;',
      '  font-size: 1rem;',
      '}',

      '.mb-finale-keepsake-wrap {',
      '  animation: mbFinaleReveal 0.56s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '.mb-finale-book {',
      '  position: relative;',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  border-radius: 28px;',
      '  background: var(--paper, #fbf7f0);',
      '  border: 2.5px solid var(--gold-foil, #c89b48);',
      '  box-shadow:',
      '    0 26px 60px rgba(7, 4, 15, 0.58),',
      '    inset 0 0 0 5px rgba(255, 252, 246, 0.88);',
      '  overflow: hidden;',
      '}',
      '@media (min-width: 840px) {',
      '  .mb-finale-book {',
      '    grid-template-columns: minmax(320px, 43%) minmax(380px, 57%);',
      '  }',
      '}',

      '.mb-finale-page-left {',
      '  position: relative;',
      '  padding: 22px 20px 20px;',
      '  background:',
      '    radial-gradient(circle at 50% 34%, rgba(227, 188, 114, 0.22) 0%, rgba(50, 39, 68, 0.92) 64%, rgba(24, 19, 34, 0.98) 100%);',
      '  color: #fdf7ec;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 14px;',
      '  border-bottom: 2px solid rgba(200, 155, 72, 0.42);',
      '}',
      '@media (min-width: 840px) {',
      '  .mb-finale-page-left {',
      '    border-bottom: none;',
      '    border-right: 2px solid rgba(200, 155, 72, 0.48);',
      '    box-shadow: inset -14px 0 24px rgba(8, 5, 16, 0.34);',
      '  }',
      '}',
      '.mb-finale-left-header {',
      '  padding: 6px 16px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.56);',
      '  background: rgba(251, 247, 240, 0.1);',
      '  color: var(--champagne, #e3bc72);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.05em;',
      '  text-align: center;',
      '}',
      '.mb-finale-bouquet-frame {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 328px;',
      '  padding: 10px 8px 6px;',
      '  border-radius: 170px 170px 24px 24px;',
      '  background:',
      '    radial-gradient(circle at 50% 42%, rgba(251, 247, 240, 0.18) 0%, rgba(251, 247, 240, 0.04) 72%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.36);',
      '  box-shadow: inset 0 0 28px rgba(227, 188, 114, 0.12);',
      '}',
      '.mb-finale-atomizer-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  min-height: 46px;',
      '  padding: 6px 16px 6px 10px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.55);',
      '  background: linear-gradient(135deg, rgba(251, 247, 240, 0.16), rgba(227, 188, 114, 0.22));',
      '  color: #fff9ee;',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.14s ease, background 0.18s ease;',
      '}',
      '.mb-finale-atomizer-btn:hover {',
      '  background: linear-gradient(135deg, rgba(251, 247, 240, 0.24), rgba(227, 188, 114, 0.32));',
      '}',
      '.mb-finale-atomizer-btn:active {',
      '  transform: scale(0.96);',
      '}',
      '.mb-finale-atomizer-btn img {',
      '  width: 28px;',
      '  height: 28px;',
      '  object-fit: contain;',
      '  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35));',
      '}',

      '.mb-finale-heirloom-strip {',
      '  width: 100%;',
      '  padding-top: 12px;',
      '  border-top: 1px dashed rgba(227, 188, 114, 0.34);',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',
      '.mb-finale-embrace-card {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 14px;',
      '  width: 100%;',
      '  padding: 10px 14px;',
      '  border-radius: 18px;',
      '  background: linear-gradient(135deg, rgba(251, 247, 240, 0.16) 0%, rgba(227, 188, 114, 0.14) 100%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.58);',
      '  box-shadow: 0 8px 20px rgba(8, 5, 16, 0.32);',
      '  color: #fff9ef;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: background 0.18s ease, transform 0.14s ease, border-color 0.18s ease;',
      '}',
      '.mb-finale-embrace-card:hover {',
      '  background: linear-gradient(135deg, rgba(251, 247, 240, 0.22) 0%, rgba(227, 188, 114, 0.22) 100%);',
      '  border-color: var(--champagne, #e3bc72);',
      '}',
      '.mb-finale-embrace-card:active {',
      '  transform: scale(0.98);',
      '}',
      '.mb-finale-embrace-thumb {',
      '  width: 102px;',
      '  height: 102px;',
      '  border-radius: 15px;',
      '  overflow: hidden;',
      '  border: 2px solid var(--champagne, #e3bc72);',
      '  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.42);',
      '  flex-shrink: 0;',
      '}',
      '.mb-finale-embrace-thumb img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '}',
      '.mb-finale-embrace-title {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.88rem;',
      '  font-weight: 700;',
      '  color: #fff8eb;',
      '}',
      '.mb-finale-embrace-sub {',
      '  font-size: 0.73rem;',
      '  color: rgba(251, 247, 240, 0.74);',
      '}',
      '.mb-finale-charms-row {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '.mb-finale-charm-slot {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 7px 4px;',
      '  border-radius: 14px;',
      '  border: 1px dashed rgba(227, 188, 114, 0.35);',
      '  background: rgba(17, 13, 25, 0.38);',
      '  color: rgba(251, 247, 240, 0.65);',
      '  font-size: 0.72rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.18s ease;',
      '}',
      '.mb-finale-charm-slot img {',
      '  width: 40px;',
      '  height: 40px;',
      '  object-fit: contain;',
      '  filter: grayscale(0.85) opacity(0.45);',
      '  transition: filter 0.24s ease, transform 0.2s ease;',
      '}',
      '.mb-finale-charm-slot.is-unlocked {',
      '  border-style: solid;',
      '  border-color: rgba(227, 188, 114, 0.68);',
      '  background: rgba(227, 188, 114, 0.15);',
      '  color: #fff8eb;',
      '}',
      '.mb-finale-charm-slot.is-unlocked img {',
      '  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.32));',
      '}',

      '.mb-finale-page-right {',
      '  padding: 22px 22px 20px;',
      '  background:',
      '    radial-gradient(rgba(200, 155, 72, 0.16) 1px, transparent 0),',
      '    linear-gradient(180deg, var(--paper, #fbf7f0) 0%, var(--paper-warm, #f3eadc) 100%);',
      '  background-size: 20px 20px, 100% 100%;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 16px;',
      '}',
      '@media (max-width: 600px) {',
      '  .mb-finale-page-right { padding: 18px 14px 16px; }',
      '}',

      '.mb-finale-letter {',
      '  position: relative;',
      '  padding: 20px 20px 16px;',
      '  border-radius: 20px;',
      '  background: linear-gradient(180deg, #fffdf9 0%, #fbf4e8 100%);',
      '  border: 1.5px solid var(--gold-foil, #c89b48);',
      '  box-shadow:',
      '    inset 0 0 0 4px #fffdf9,',
      '    inset 0 0 0 5px rgba(200, 155, 72, 0.34),',
      '    0 8px 20px rgba(84, 58, 34, 0.08);',
      '}',
      '.mb-finale-letter-seal {',
      '  position: absolute;',
      '  top: 12px;',
      '  right: 14px;',
      '  width: 38px;',
      '  height: 38px;',
      '  object-fit: contain;',
      '  opacity: 0.9;',
      '  pointer-events: none;',
      '}',
      '.mb-finale-salutation {',
      '  margin: 0 0 10px;',
      '  padding-right: 40px;',
      '  font-family: var(--font-serif);',
      '  font-size: 1.22rem;',
      '  font-weight: 700;',
      '  color: var(--camellia-dark, #9c4650);',
      '}',
      '.mb-finale-letter-body {',
      '  font-size: 0.93rem;',
      '  line-height: 1.76;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-letter-body p {',
      '  margin: 0 0 9px;',
      '  text-indent: 2em;',
      '}',
      '.mb-finale-letter-ps {',
      '  margin-top: 10px;',
      '  padding: 9px 13px;',
      '  border-radius: 12px;',
      '  background: rgba(227, 188, 114, 0.16);',
      '  border-left: 3px solid var(--camellia, #c86b74);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  color: var(--ink, #282120);',
      '  white-space: pre-line;',
      '}',
      '.mb-finale-signoff {',
      '  margin-top: 10px;',
      '  text-align: right;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.96rem;',
      '  font-weight: 700;',
      '  color: var(--gold-deep, #966e26);',
      '}',

      '.mb-finale-vouchers-box {',
      '  padding: 15px 16px;',
      '  border-radius: 20px;',
      '  background: linear-gradient(180deg, #fdf9f2 0%, #f5ead8 100%);',
      '  border: 1.5px solid rgba(200, 155, 72, 0.48);',
      '  box-shadow: 0 6px 16px rgba(84, 58, 34, 0.08);',
      '}',
      '.mb-finale-section-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 10px;',
      '}',
      '.mb-finale-section-title {',
      '  margin: 0;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.98rem;',
      '  font-weight: 700;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-count-pill {',
      '  padding: 2px 10px;',
      '  border-radius: 999px;',
      '  font-size: 0.74rem;',
      '  font-weight: 700;',
      '  background: rgba(200, 155, 72, 0.18);',
      '  color: var(--gold-deep, #966e26);',
      '  border: 1px solid rgba(200, 155, 72, 0.36);',
      '}',
      '.mb-finale-voucher-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 9px;',
      '}',
      '@media (max-width: 560px) {',
      '  .mb-finale-voucher-grid { grid-template-columns: 1fr; }',
      '}',
      '.mb-finale-voucher {',
      '  position: relative;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 7px;',
      '  min-height: 76px;',
      '  padding: 10px 13px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--gold-foil, #c89b48);',
      '  background: linear-gradient(135deg, #fffefb 0%, #f9efe1 100%);',
      '  color: var(--ink, #282120);',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  overflow: hidden;',
      '  box-shadow: 0 3px 10px rgba(84, 58, 34, 0.08);',
      '  transition: transform 0.14s ease, border-color 0.18s ease, box-shadow 0.18s ease;',
      '}',
      '.mb-finale-voucher::before,',
      '.mb-finale-voucher::after {',
      '  content: "";',
      '  position: absolute;',
      '  top: 50%;',
      '  width: 12px;',
      '  height: 12px;',
      '  border-radius: 50%;',
      '  background: #f6ede0;',
      '  border: 1.5px solid var(--gold-foil, #c89b48);',
      '  transform: translateY(-50%);',
      '  pointer-events: none;',
      '}',
      '.mb-finale-voucher::before { left: -7px; }',
      '.mb-finale-voucher::after { right: -7px; }',
      '.mb-finale-voucher:active { transform: scale(0.97); }',
      '.mb-finale-voucher.is-redeemed {',
      '  background: linear-gradient(135deg, #fff9f8 0%, #f7e6e4 100%);',
      '  border-color: var(--camellia, #c86b74);',
      '}',
      '.mb-finale-voucher-name {',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  line-height: 1.38;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-voucher-foot {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  padding-top: 5px;',
      '  border-top: 1px dashed rgba(200, 155, 72, 0.45);',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  color: var(--gold-deep, #966e26);',
      '}',
      '.mb-finale-voucher-seal {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  background: linear-gradient(135deg, var(--camellia, #c86b74), var(--camellia-dark, #9c4650));',
      '  border: 1px solid #f4d38c;',
      '  color: #fffaf5;',
      '  font-size: 0.7rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.01em;',
      '  animation: mbStampPop 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.25) both;',
      '}',
      '@keyframes mbStampPop {',
      '  0% { transform: scale(1.32) rotate(-6deg); opacity: 0; }',
      '  100% { transform: scale(1) rotate(0deg); opacity: 1; }',
      '}',

      '.mb-finale-lantern-box {',
      '  padding: 15px 16px;',
      '  border-radius: 20px;',
      '  background: linear-gradient(165deg, #272038 0%, #191424 100%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.52);',
      '  color: #fdf6ea;',
      '}',
      '.mb-finale-lantern-box .mb-finale-section-title {',
      '  color: #ffe6aa;',
      '}',
      '.mb-finale-lantern-box .mb-finale-count-pill {',
      '  background: rgba(251, 247, 240, 0.12);',
      '  color: #f9e6b8;',
      '  border-color: rgba(227, 188, 114, 0.36);',
      '}',
      '.mb-finale-wish-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 7px;',
      '  margin-bottom: 10px;',
      '}',
      '.mb-finale-wish-chip {',
      '  min-height: 40px;',
      '  padding: 5px 12px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(227, 188, 114, 0.42);',
      '  background: rgba(251, 247, 240, 0.1);',
      '  color: #fdf6ea;',
      '  font-size: 0.79rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.16s ease;',
      '}',
      '.mb-finale-wish-chip.is-selected {',
      '  background: linear-gradient(180deg, #efd291 0%, var(--champagne, #e3bc72) 100%);',
      '  border-color: #fff0c7;',
      '  color: #241a12;',
      '}',
      '.mb-finale-wish-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '}',
      '.mb-finale-wish-input {',
      '  flex: 1;',
      '  min-width: 175px;',
      '  min-height: 48px;',
      '  padding: 8px 13px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.46);',
      '  background: rgba(255, 253, 249, 0.96);',
      '  color: var(--ink, #282120);',
      '  font-size: 16px;',
      '}',
      '.mb-finale-wish-btn {',
      '  min-height: 48px;',
      '  padding: 10px 18px;',
      '  border-radius: 13px;',
      '  font-size: 0.9rem;',
      '}',

      '.mb-finale-sky-lantern {',
      '  position: absolute;',
      '  bottom: -140px;',
      '  width: 132px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  pointer-events: none;',
      '  filter: drop-shadow(0 0 20px rgba(255, 206, 108, 0.72));',
      '  animation: mbLanternAscend 7.6s cubic-bezier(0.22, 0.52, 0.36, 0.98) forwards;',
      '}',
      '.mb-finale-lantern-body {',
      '  position: relative;',
      '  width: 68px;',
      '  height: 78px;',
      '  border-radius: 26px 26px 18px 18px / 30px 30px 18px 18px;',
      '  background: radial-gradient(circle at 50% 62%, #fffdf0 0%, #ffd982 44%, #df9440 86%, #b8662c 100%);',
      '  border: 1.8px solid #fff0be;',
      '  box-shadow: inset 0 0 16px rgba(255, 252, 232, 0.9), 0 4px 18px rgba(255, 190, 86, 0.65);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-finale-lantern-body::after {',
      '  content: "";',
      '  position: absolute;',
      '  bottom: -5px;',
      '  left: 50%;',
      '  width: 30px;',
      '  height: 6px;',
      '  transform: translateX(-50%);',
      '  border-radius: 999px;',
      '  background: var(--camellia-dark, #9c4650);',
      '  border: 1px solid #ffe5a3;',
      '}',
      '.mb-finale-lantern-camellia {',
      '  width: 38px;',
      '  height: 38px;',
      '  object-fit: contain;',
      '  filter: drop-shadow(0 2px 5px rgba(120, 48, 36, 0.35));',
      '}',
      '.mb-finale-lantern-cord {',
      '  width: 1.5px;',
      '  height: 11px;',
      '  background: #ffe5a3;',
      '}',
      '.mb-finale-lantern-ribbon {',
      '  padding: 4px 10px;',
      '  border-radius: 9px;',
      '  background: linear-gradient(135deg, rgba(156, 70, 80, 0.95), rgba(200, 107, 116, 0.95));',
      '  border: 1px solid #ffe39f;',
      '  color: #fffdf8;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.74rem;',
      '  font-weight: 700;',
      '  white-space: nowrap;',
      '  max-width: 184px;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '}',
      '@keyframes mbLanternAscend {',
      '  0% { transform: translateY(0) translateX(0) scale(0.84); opacity: 0; }',
      '  10% { opacity: 1; }',
      '  55% { transform: translateY(-54vh) translateX(var(--sway-mid, 18px)) scale(1.02); opacity: 0.98; }',
      '  100% { transform: translateY(-114vh) translateX(var(--sway-end, -16px)) scale(0.78); opacity: 0; }',
      '}',

      '.mb-finale-actions-bar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 9px;',
      '  margin-top: 16px;',
      '}',
      '.mb-finale-act-btn {',
      '  min-height: 46px;',
      '  padding: 8px 15px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.48);',
      '  background: linear-gradient(180deg, #fffdf9 0%, var(--paper-warm, #f3eadc) 100%);',
      '  color: var(--ink, #282120);',
      '  font-size: 0.85rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 5px 14px rgba(10, 7, 18, 0.28);',
      '  transition: transform 0.14s ease, filter 0.15s ease;',
      '}',
      '.mb-finale-act-btn:hover { filter: brightness(1.03); }',
      '.mb-finale-act-btn:active { transform: scale(0.97); }',
      '.mb-finale-act-btn.is-subtle {',
      '  background: rgba(35, 29, 48, 0.82);',
      '  border-color: rgba(227, 188, 114, 0.42);',
      '  color: #fdf6ea;',
      '}',

      '.mb-finale-dialog {',
      '  width: min(470px, 100%);',
      '  text-align: left;',
      '  padding: 24px 22px 20px;',
      '}',
      '.mb-finale-dialog h3 {',
      '  margin: 0 0 6px;',
      '  font-family: var(--font-serif);',
      '  font-size: 1.18rem;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-finale-field {',
      '  margin-bottom: 11px;',
      '}',
      '.mb-finale-field label {',
      '  display: block;',
      '  margin-bottom: 4px;',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  color: var(--ink-soft, #6e615d);',
      '}',
      '.mb-finale-field input,',
      '.mb-finale-field textarea {',
      '  width: 100%;',
      '  padding: 9px 12px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--paper-line, #dfd0ba);',
      '  background: #fffdf9;',
      '  color: var(--ink, #282120);',
      '  font-size: 16px;',
      '}',
      '.mb-finale-dialog-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  justify-content: flex-end;',
      '  gap: 8px;',
      '  margin-top: 14px;',
      '}',
      '.mb-finale-portrait-modal {',
      '  width: min(640px, 100%);',
      '  text-align: center;',
      '  padding: 20px 20px 18px;',
      '}',
      '.mb-finale-portrait-modal img.mb-finale-album-hero {',
      '  width: 100%;',
      '  max-height: 50dvh;',
      '  object-fit: contain;',
      '  background: #fdf9f2;',
      '  border-radius: 18px;',
      '  border: 2px solid var(--gold-foil, #c89b48);',
      '  box-shadow: 0 12px 28px rgba(24, 15, 18, 0.24);',
      '}',
      '.mb-finale-album-thumbs {',
      '  display: flex;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  margin: 10px 0 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-finale-album-thumb {',
      '  width: 44px;',
      '  height: 44px;',
      '  padding: 0;',
      '  border-radius: 10px;',
      '  overflow: hidden;',
      '  border: 2px solid rgba(200, 155, 72, 0.34);',
      '  background: #fff;',
      '  cursor: pointer;',
      '  opacity: 0.68;',
      '  transition: all 0.16s ease;',
      '}',
      '.mb-finale-album-thumb.is-active {',
      '  opacity: 1;',
      '  border-color: var(--camellia, #c86b74);',
      '  transform: scale(1.08);',
      '  box-shadow: 0 4px 10px rgba(156, 70, 80, 0.28);',
      '}',
      '.mb-finale-album-thumb img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '}',
      '.mb-finale-album-nav {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '  margin-top: 8px;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function assetUrl(key, fallback) {
    return (MB.art && MB.art.ASSETS && MB.art.ASSETS[key]) ? MB.art.ASSETS[key] : fallback;
  }

  function unlockAudio() {
    if (MB.audio && typeof MB.audio.unlock === 'function') {
      MB.audio.unlock();
    }
  }

  function playTrack(trackId, fadeMs) {
    if (MB.audio && typeof MB.audio.playTrack === 'function') {
      MB.audio.playTrack(trackId, fadeMs);
    }
  }

  function sfx(name, param) {
    if (MB.audio && typeof MB.audio.sfx === 'function') {
      MB.audio.sfx(name, param);
    }
  }

  function toast(text, ms) {
    if (typeof MB.toast === 'function') {
      MB.toast(text, ms);
    }
  }

  function shimmerBurst(opts) {
    if (typeof MB.shimmerBurst === 'function') {
      MB.shimmerBurst(opts);
    }
  }

  function saveState() {
    if (typeof MB.saveState === 'function') {
      MB.saveState();
    }
  }

  function navigateTo(sceneName) {
    if (typeof MB.go === 'function') {
      MB.go(sceneName);
    }
  }

  function ensureState() {
    var st = (MB.state = MB.state || {});
    if (typeof st.recipient !== 'string' || !st.recipient.trim()) {
      st.recipient = '最爱的妈妈';
    }
    if (typeof st.sender !== 'string' || !st.sender.trim()) {
      st.sender = '永远爱你的小羽';
    }
    if (typeof st.customNote !== 'string') {
      st.customNote = '';
    }
    if (typeof st.candlesBlown !== 'boolean') {
      st.candlesBlown = false;
    }
    st.charms = st.charms || {};
    st.redeemedVouchers = st.redeemedVouchers || {};
    for (var i = 0; i < LOVE_VOUCHERS.length; i++) {
      var vid = LOVE_VOUCHERS[i].id;
      st.redeemedVouchers[vid] = !!st.redeemedVouchers[vid];
    }
    if (typeof st.wishesLaunched !== 'number' || isNaN(st.wishesLaunched)) {
      st.wishesLaunched = 0;
    }
    return st;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function formatRecipientAddress(recipient) {
    var r = (recipient || '最爱的妈妈').trim();
    return /^(亲爱|最爱|敬爱|心爱|挚爱)/.test(r) ? r : ('亲爱的' + r);
  }

  function buildCueCards(recipient, customNote) {
    var cards = [
      {
        enLead: 'Shhh... For My Dearest Mom',
        text: '嘘……' + formatRecipientAddress(recipient) + '，先别惊讶，这是小羽没忍住等到正日子、偷偷为你提前准备的生日惊喜 ✨'
      },
      {
        enLead: 'Forever 18 in My Eyes',
        text: '大人们总说一年又一年过得好快，可在小羽眼里，妈妈永远是最漂亮、最温柔、笑起来眼睛会发光的少女。'
      },
      {
        enLead: 'Thank You for Every Little Magic',
        text: '谢谢妈妈每天温暖的拥抱、耐心的陪伴，还有把平凡的日子变成花园的超能力。'
      },
      {
        enLead: 'Today Is All About You',
        text: '今天不许操心家务、不许烦恼工作——从现在开始，妈妈整个生日季只需要负责开心和被我们宠爱！'
      }
    ];

    var trimmedNote = (customNote || '').trim();
    if (trimmedNote) {
      cards.push({
        enLead: 'A Secret Note Just for You',
        text: trimmedNote,
        isCustom: true
      });
    }

    cards.push({
      enLead: 'Make a Birthday Wish',
      text: '现在，小羽亲手为你搭好了鲜花、做好了生日蛋糕——请妈妈闭上眼睛许个愿，一起来吹蜡烛吧 🎂'
    });

    return cards;
  }

  MB.scenes.finale = function (containerEl) {
    injectStyles();
    if (!containerEl) return function () {};

    ensureState();
    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'bgPrologue',
        'xiaoyuHost',
        'keepsakeEmbrace',
        'waxSeal',
        'crystalAtomizer',
        'charmBouquet',
        'charmCake',
        'charmMelody',
        'bloomCamellia'
      ]);
    }

    playTrack('birthday_nocturne', 900);

    var destroyed = false;
    var timers = [];
    var activeModal = null;
    var activeEscHandler = null;
    var stage = 'cuecards';
    var cardIndex = 0;
    var selectedWish = WISH_PRESETS[0];

    function later(fn, ms) {
      var id = setTimeout(function () {
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function closeActiveModal() {
      if (activeEscHandler && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('keydown', activeEscHandler);
      }
      activeEscHandler = null;
      if (activeModal && activeModal.parentNode) {
        activeModal.parentNode.removeChild(activeModal);
      }
      activeModal = null;
    }

    function mountModal(dialogEl) {
      closeActiveModal();
      var backdrop = document.createElement('div');
      backdrop.className = 'mb-modal-backdrop';
      backdrop.appendChild(dialogEl);
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) {
          closeActiveModal();
        }
      });
      activeEscHandler = function (ev) {
        if (ev.key === 'Escape') {
          closeActiveModal();
        }
      };
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('keydown', activeEscHandler);
      }
      activeModal = backdrop;
      document.body.appendChild(backdrop);
    }

    containerEl.innerHTML = '';
    var sceneEl = document.createElement('div');
    sceneEl.className = 'mb-finale-scene';

    var stageHost = document.createElement('div');
    var skyLayer = document.createElement('div');
    skyLayer.className = 'mb-finale-sky-layer';

    sceneEl.appendChild(stageHost);
    sceneEl.appendChild(skyLayer);
    containerEl.appendChild(sceneEl);

    function getRecipient() {
      return ensureState().recipient.trim() || '最爱的妈妈';
    }

    function getSender() {
      return ensureState().sender.trim() || '永远爱你的小羽';
    }

    function getCustomNote() {
      return ensureState().customNote.trim();
    }

    function mountCueCardStage() {
      stage = 'cuecards';
      stageHost.innerHTML = '';

      var cards = buildCueCards(getRecipient(), getCustomNote());
      if (cardIndex >= cards.length) {
        cardIndex = 0;
      }
      var transitioning = false;

      var salon = document.createElement('div');
      salon.className = 'mb-finale-salon';

      var bgOverlay = document.createElement('div');
      bgOverlay.className = 'mb-finale-salon-bg';
      bgOverlay.style.backgroundImage = 'url("' + assetUrl('bgPrologue', 'assets/bg-prologue-desk.jpg') + '")';
      salon.appendChild(bgOverlay);

      var topbar = document.createElement('div');
      topbar.className = 'mb-finale-topbar';

      var badge = document.createElement('span');
      badge.className = 'mb-finale-badge';
      badge.textContent = '🎹 星光生日夜曲 · 小羽偷偷写给妈妈的话';

      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'mb-finale-skip-btn';
      skipBtn.textContent = '跳到吹蜡烛许愿 →';
      skipBtn.addEventListener('click', function () {
        if (transitioning) return;
        transitioning = true;
        unlockAudio();
        sfx('cardFlip');
        mountCandlesStage();
      });

      topbar.appendChild(badge);
      topbar.appendChild(skipBtn);
      salon.appendChild(topbar);

      var grid = document.createElement('div');
      grid.className = 'mb-finale-cue-grid';

      var hostCol = document.createElement('div');
      hostCol.className = 'mb-finale-host-col';

      var hostFrame = document.createElement('div');
      hostFrame.className = 'mb-finale-host-frame';
      var hostImg = document.createElement('img');
      hostImg.src = assetUrl('xiaoyuHost', 'assets/xiaoyu-host.png');
      hostImg.alt = '小羽手捧生日惊喜纸卡';
      hostImg.decoding = 'async';
      hostFrame.appendChild(hostImg);

      var hostTag = document.createElement('span');
      hostTag.className = 'mb-finale-host-tag';
      hostTag.textContent = '✦ 小羽的悄悄话时间';

      hostCol.appendChild(hostFrame);
      hostCol.appendChild(hostTag);

      var stackWrap = document.createElement('div');
      stackWrap.className = 'mb-finale-stack-wrap';

      var back2 = document.createElement('div');
      back2.className = 'mb-finale-card-back is-b2';
      var back1 = document.createElement('div');
      back1.className = 'mb-finale-card-back is-b1';

      var activeCard = document.createElement('div');
      activeCard.className = 'mb-finale-cue-card';
      activeCard.setAttribute('role', 'button');
      activeCard.setAttribute('tabindex', '0');

      stackWrap.appendChild(back2);
      stackWrap.appendChild(back1);
      stackWrap.appendChild(activeCard);

      grid.appendChild(hostCol);
      grid.appendChild(stackWrap);
      salon.appendChild(grid);

      var controls = document.createElement('div');
      controls.className = 'mb-finale-cue-controls';

      var dotsRow = document.createElement('div');
      dotsRow.className = 'mb-finale-dots';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'mb-btn mb-btn-gold mb-finale-next-btn';
      nextBtn.textContent = '翻开下一张纸卡 →';

      controls.appendChild(dotsRow);
      controls.appendChild(nextBtn);
      salon.appendChild(controls);
      stageHost.appendChild(salon);

      function fillCardContent(cardEl, item, idx, total) {
        cardEl.innerHTML = '';

        var ornament = document.createElement('span');
        ornament.className = 'mb-finale-card-ornament';
        ornament.textContent = '✦';

        var countEl = document.createElement('span');
        countEl.className = 'mb-finale-card-count';
        countEl.textContent = 'CARD ' + (idx + 1) + ' / ' + total;

        var enEl = document.createElement('div');
        enEl.className = 'mb-finale-card-en';
        enEl.textContent = item.enLead;

        var cnEl = document.createElement('div');
        cnEl.className = 'mb-finale-card-cn' + (item.isCustom ? ' is-custom' : '');
        cnEl.textContent = item.text;

        var hintEl = document.createElement('div');
        hintEl.className = 'mb-finale-card-hint';
        hintEl.textContent = idx < total - 1
          ? '（轻点纸卡，或向下/向左划动翻开下一张）'
          : '（轻点翻开最后一张纸卡，点亮生日蜡烛许愿 🕯️）';

        cardEl.appendChild(ornament);
        cardEl.appendChild(countEl);
        cardEl.appendChild(enEl);
        cardEl.appendChild(cnEl);
        cardEl.appendChild(hintEl);
      }

      function syncCardUI() {
        var total = cards.length;
        fillCardContent(activeCard, cards[cardIndex], cardIndex, total);

        var remaining = total - 1 - cardIndex;
        back1.style.display = remaining >= 1 ? 'block' : 'none';
        back2.style.display = remaining >= 2 ? 'block' : 'none';

        dotsRow.innerHTML = '';
        for (var i = 0; i < total; i++) {
          var dot = document.createElement('span');
          dot.className = 'mb-finale-dot' +
            (i === cardIndex ? ' is-active' : (i < cardIndex ? ' is-done' : ''));
          dotsRow.appendChild(dot);
        }

        nextBtn.textContent = '翻开下一张纸卡 →';
      }

      function spawnDropClone(idx, total) {
        var dropping = document.createElement('div');
        dropping.className = 'mb-finale-cue-card mb-finale-card-dropping';
        fillCardContent(dropping, cards[idx], idx, total);
        stackWrap.appendChild(dropping);
        later(function () {
          if (dropping.parentNode) dropping.parentNode.removeChild(dropping);
        }, 480);
      }

      function flipNextCard() {
        if (transitioning) return;
        unlockAudio();
        sfx('cardFlip');

        hostFrame.classList.add('is-nodding');
        later(function () {
          hostFrame.classList.remove('is-nodding');
        }, 280);

        var total = cards.length;
        spawnDropClone(cardIndex, total);

        if (cardIndex >= total - 1) {
          transitioning = true;
          activeCard.style.opacity = '0';
          later(function () {
            mountCandlesStage();
          }, 260);
          return;
        }

        cardIndex += 1;
        syncCardUI();
      }

      var pointerStart = null;
      var suppressNextClick = false;

      activeCard.addEventListener('pointerdown', function (ev) {
        pointerStart = { x: ev.clientX, y: ev.clientY };
      });
      activeCard.addEventListener('pointerup', function (ev) {
        if (!pointerStart) return;
        var dx = ev.clientX - pointerStart.x;
        var dy = ev.clientY - pointerStart.y;
        pointerStart = null;
        if (dy > 26 || dx < -26 || Math.hypot(dx, dy) < 18) {
          suppressNextClick = true;
          flipNextCard();
          later(function () { suppressNextClick = false; }, 80);
        }
      });
      activeCard.addEventListener('pointercancel', function () {
        pointerStart = null;
      });
      activeCard.addEventListener('click', function () {
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
        flipNextCard();
      });
      activeCard.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          flipNextCard();
        }
      });

      nextBtn.addEventListener('click', function () {
        flipNextCard();
      });

      syncCardUI();
    }

    function mountCandlesStage() {
      stage = 'candles';
      stageHost.innerHTML = '';

      var recipient = getRecipient();
      var blownOut = false;

      var salon = document.createElement('div');
      salon.className = 'mb-finale-candle-salon';

      var badge = document.createElement('span');
      badge.className = 'mb-finale-badge';
      badge.textContent = '🕯️ 烛光吹蜡烛许愿仪式 · Make a Birthday Wish';
      salon.appendChild(badge);

      var promptEl = document.createElement('div');
      promptEl.className = 'mb-finale-candle-prompt';
      promptEl.textContent = '🕯️ 闭上眼睛在心里许个愿……然后用手指轻轻划过烛火（或点击下方吹蜡烛按钮）吹灭生日蜡烛 ✨';
      salon.appendChild(promptEl);

      var cakeZone = document.createElement('div');
      cakeZone.className = 'mb-finale-cake-zone';

      var cakeDesign = (MB.art && typeof MB.art.defaultCakeDesign === 'function')
        ? MB.art.defaultCakeDesign(recipient)
        : { flavor: 'rosepeach', candleStyle: '18', toppings: [], plaqueText: '妈妈永远18岁' };

      var cakeStage = (MB.art && typeof MB.art.renderCakeStage === 'function')
        ? MB.art.renderCakeStage(cakeDesign, { candlesLit: true })
        : document.createElement('div');

      cakeZone.appendChild(cakeStage);
      salon.appendChild(cakeZone);

      var blowBtn = document.createElement('button');
      blowBtn.type = 'button';
      blowBtn.className = 'mb-btn mb-btn-gold mb-finale-blow-btn';
      blowBtn.textContent = '🌬️ 呼——吹灭生日蜡烛，点亮心愿 ✨';
      salon.appendChild(blowBtn);

      stageHost.appendChild(salon);

      function tiltFlames(deg, scaleY) {
        if (cakeStage && typeof cakeStage.setFlameTilt === 'function') {
          cakeStage.setFlameTilt(deg, scaleY);
        }
      }

      function spawnBreezeMote(clientX, clientY, dirX) {
        var rect = cakeZone.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var mote = document.createElement('span');
        mote.className = 'mb-finale-breeze-mote';
        mote.style.left = clamp(((clientX - rect.left) / rect.width) * 100, 8, 92).toFixed(1) + '%';
        mote.style.top = clamp(((clientY - rect.top) / rect.height) * 100, 6, 85).toFixed(1) + '%';
        mote.style.setProperty('--bx', ((dirX >= 0 ? 1 : -1) * (20 + Math.random() * 24)).toFixed(1) + 'px');
        cakeZone.appendChild(mote);
        later(function () {
          if (mote.parentNode) mote.parentNode.removeChild(mote);
        }, 780);
      }

      function triggerBlowOut(finalTiltDeg) {
        if (blownOut) return;
        blownOut = true;

        unlockAudio();
        tiltFlames(finalTiltDeg || 26, 0.78);
        if (cakeStage && typeof cakeStage.extinguishCandles === 'function') {
          cakeStage.extinguishCandles();
        }

        salon.classList.add('is-blown');
        sfx('candleBlow');

        var st = ensureState();
        st.candlesBlown = true;
        saveState();

        promptEl.textContent = '✨ 生日快乐！愿妈妈所有的心愿都如约盛开 ✨';
        blowBtn.disabled = true;
        blowBtn.textContent = '✨ 生日快乐 · 正在展开珍藏贺卡…';

        later(function () {
          sfx('cheer');
          shimmerBurst({ count: 56 });
        }, 350);

        later(function () {
          mountKeepsakeStage();
        }, 1350);
      }

      var swipeState = null;

      cakeZone.addEventListener('pointerdown', function (ev) {
        if (blownOut) return;
        unlockAudio();
        swipeState = {
          pointerId: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          lastMoteTs: 0
        };
        if (cakeZone.setPointerCapture) {
          try { cakeZone.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        tiltFlames(16, 0.86);
      });

      cakeZone.addEventListener('pointermove', function (ev) {
        if (blownOut || !swipeState || ev.pointerId !== swipeState.pointerId) return;
        var dx = ev.clientX - swipeState.startX;
        var dy = ev.clientY - swipeState.startY;
        var dist = Math.hypot(dx, dy);
        var signedDeg = dx === 0 ? 24 : clamp(dx * 0.65, -42, 42);
        if (Math.abs(signedDeg) < 18) {
          signedDeg = signedDeg < 0 ? -18 : 18;
        }
        tiltFlames(signedDeg, 0.78);

        var now = Date.now();
        if (now - swipeState.lastMoteTs > 55) {
          swipeState.lastMoteTs = now;
          spawnBreezeMote(ev.clientX, ev.clientY, dx);
        }

        if (dist >= 26) {
          swipeState = null;
          triggerBlowOut(signedDeg);
        }
      });

      function finishCakePointer(ev) {
        if (blownOut || !swipeState) return;
        var dx = ev.clientX - swipeState.startX;
        var dy = ev.clientY - swipeState.startY;
        var dist = Math.hypot(dx, dy);
        var rect = cakeZone.getBoundingClientRect();
        var relY = rect.height > 0 ? (ev.clientY - rect.top) / rect.height : 1;
        swipeState = null;

        if (dist >= 14 || relY <= 0.48) {
          var deg = dx < -4 ? -26 : 26;
          triggerBlowOut(deg);
        } else {
          tiltFlames(0, 1);
        }
      }

      cakeZone.addEventListener('pointerup', finishCakePointer);
      cakeZone.addEventListener('pointercancel', function () {
        swipeState = null;
        if (!blownOut) tiltFlames(0, 1);
      });

      var holdTimer = null;
      blowBtn.addEventListener('pointerdown', function () {
        if (blownOut) return;
        unlockAudio();
        tiltFlames(26, 0.78);
        holdTimer = later(function () {
          triggerBlowOut(28);
        }, 280);
      });
      blowBtn.addEventListener('pointerup', function () {
        if (holdTimer !== null) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
      });
      blowBtn.addEventListener('click', function () {
        if (holdTimer !== null) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        triggerBlowOut(28);
      });
    }

    function launchCamelliaLantern(wishText) {
      var cleanWish = (wishText || '').trim() || WISH_PRESETS[0];
      var st = ensureState();
      st.wishesLaunched = (st.wishesLaunched || 0) + 1;
      saveState();

      unlockAudio();
      var arpeggio = [0, 2, 4, 7];
      for (var i = 0; i < arpeggio.length; i++) {
        (function (deg, delay) {
          if (delay === 0) {
            sfx('pianoNote', deg);
          } else {
            later(function () { sfx('pianoNote', deg); }, delay);
          }
        })(arpeggio[i], i * 105);
      }

      var lantern = document.createElement('div');
      lantern.className = 'mb-finale-sky-lantern';
      var leftPct = 12 + Math.round(Math.random() * 74);
      var swayDir = Math.random() < 0.5 ? -1 : 1;
      lantern.style.left = leftPct + '%';
      lantern.style.setProperty('--sway-mid', (swayDir * (14 + Math.round(Math.random() * 14))) + 'px');
      lantern.style.setProperty('--sway-end', (-swayDir * (12 + Math.round(Math.random() * 16))) + 'px');

      var body = document.createElement('div');
      body.className = 'mb-finale-lantern-body';
      var camelliaImg = document.createElement('img');
      camelliaImg.className = 'mb-finale-lantern-camellia';
      camelliaImg.src = assetUrl('bloomCamellia', 'assets/bloom-camellia.png');
      camelliaImg.alt = '';
      camelliaImg.decoding = 'async';
      body.appendChild(camelliaImg);

      var cord = document.createElement('div');
      cord.className = 'mb-finale-lantern-cord';

      var ribbon = document.createElement('div');
      ribbon.className = 'mb-finale-lantern-ribbon';
      ribbon.textContent = cleanWish;

      lantern.appendChild(body);
      lantern.appendChild(cord);
      lantern.appendChild(ribbon);
      skyLayer.appendChild(lantern);

      later(function () {
        if (lantern.parentNode) lantern.parentNode.removeChild(lantern);
      }, 7800);
    }

    function buildComicAlbumPages() {
      var pages = [
        {
          title: '生日的山茶花拥抱',
          kicker: 'COMIC ALBUM 1 / 7 · 生日主画',
          src: assetUrl('keepsakeEmbrace', 'assets/keepsake-embrace.jpg'),
          line: '“只要靠在妈妈温暖的怀里，每一天都像盛开着山茶花的春天。妈妈生日快乐！”'
        }
      ];
      var mems = (MB.art && Array.isArray(MB.art.MEMORY_META)) ? MB.art.MEMORY_META : [];
      // Put m3 (Sky Tower Journey from real photo!) right as Page 2 so Mom sees it immediately!
      var ordered = [];
      for (var i = 0; i < mems.length; i++) {
        if (mems[i].id === 'm3') ordered.unshift(mems[i]);
        else ordered.push(mems[i]);
      }
      for (var j = 0; j < ordered.length; j++) {
        pages.push({
          title: ordered[j].title,
          kicker: 'COMIC ALBUM ' + (j + 2) + ' / ' + (ordered.length + 1) + ' · ' + (ordered[j].caption || '').trim(),
          src: ordered[j].src,
          line: '“' + ordered[j].xiaoyuLine + '”'
        });
      }
      return pages;
    }

    function openPortraitModal(initialIdx) {
      var pages = buildComicAlbumPages();
      var idx = typeof initialIdx === 'number' ? clamp(initialIdx, 0, pages.length - 1) : 0;

      var card = document.createElement('div');
      card.className = 'mb-card mb-finale-portrait-modal';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');

      var kicker = document.createElement('div');
      kicker.className = 'mb-kicker';

      var title = document.createElement('h3');
      title.className = 'mb-serif-title';
      title.style.margin = '4px 0 10px';
      title.style.fontSize = '1.16rem';

      var img = document.createElement('img');
      img.className = 'mb-finale-album-hero';

      var caption = document.createElement('p');
      caption.style.margin = '10px 0 6px';
      caption.style.fontSize = '0.88rem';
      caption.style.color = 'var(--ink-soft, #6e615d)';

      var thumbsRow = document.createElement('div');
      thumbsRow.className = 'mb-finale-album-thumbs';
      var thumbBtns = [];

      function renderPage() {
        var cur = pages[idx];
        kicker.textContent = cur.kicker;
        title.textContent = cur.title;
        img.src = cur.src;
        img.alt = cur.title;
        caption.textContent = cur.line;
        for (var t = 0; t < thumbBtns.length; t++) {
          thumbBtns[t].classList.toggle('is-active', t === idx);
        }
      }

      for (var p = 0; p < pages.length; p++) {
        (function (pIndex) {
          var tb = document.createElement('button');
          tb.type = 'button';
          tb.className = 'mb-finale-album-thumb';
          var ti = document.createElement('img');
          ti.src = pages[pIndex].src;
          ti.alt = pages[pIndex].title;
          tb.appendChild(ti);
          tb.addEventListener('click', function () {
            idx = pIndex;
            sfx('cardFlip');
            renderPage();
          });
          thumbBtns.push(tb);
          thumbsRow.appendChild(tb);
        })(p);
      }

      var nav = document.createElement('div');
      nav.className = 'mb-finale-album-nav';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'mb-btn';
      prevBtn.style.minHeight = '42px';
      prevBtn.style.padding = '7px 15px';
      prevBtn.textContent = '← 上一幅';
      prevBtn.addEventListener('click', function () {
        idx = (idx - 1 + pages.length) % pages.length;
        sfx('cardFlip');
        renderPage();
      });

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'mb-btn mb-btn-camellia';
      nextBtn.style.minHeight = '42px';
      nextBtn.style.padding = '7px 16px';
      nextBtn.textContent = '下一幅漫画 →';
      nextBtn.addEventListener('click', function () {
        idx = (idx + 1) % pages.length;
        sfx('cardFlip');
        renderPage();
      });

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mb-btn mb-btn-gold';
      closeBtn.style.minHeight = '42px';
      closeBtn.style.padding = '7px 16px';
      closeBtn.textContent = '珍藏收好 ✨';
      closeBtn.addEventListener('click', function () {
        sfx('tap');
        closeActiveModal();
      });

      nav.appendChild(prevBtn);
      nav.appendChild(nextBtn);
      nav.appendChild(closeBtn);

      renderPage();
      card.appendChild(kicker);
      card.appendChild(title);
      card.appendChild(img);
      card.appendChild(caption);
      card.appendChild(thumbsRow);
      card.appendChild(nav);
      mountModal(card);
    }

    function openCustomizerModal() {
      var dialog = document.createElement('div');
      dialog.className = 'mb-card mb-finale-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-label', '定制称呼与悄悄话链接');

      var kicker = document.createElement('div');
      kicker.className = 'mb-kicker';
      kicker.textContent = 'PERSONALIZED SHARE LINK';

      var title = document.createElement('h3');
      title.textContent = '✉️ 定制称呼与专属悄悄话链接';

      var desc = document.createElement('p');
      desc.style.margin = '0 0 12px';
      desc.style.fontSize = '0.82rem';
      desc.style.color = 'var(--ink-soft, #6e615d)';
      desc.textContent = '修改对妈妈的称呼、小羽落款或添加一张专属悄悄话纸卡，一键复制分享链接发到妈妈的 iPad。';

      function buildField(labelText, controlEl) {
        var wrap = document.createElement('div');
        wrap.className = 'mb-finale-field';
        var lbl = document.createElement('label');
        lbl.textContent = labelText;
        wrap.appendChild(lbl);
        wrap.appendChild(controlEl);
        return wrap;
      }

      var toInput = document.createElement('input');
      toInput.type = 'text';
      toInput.maxLength = 24;
      toInput.value = getRecipient();

      var fromInput = document.createElement('input');
      fromInput.type = 'text';
      fromInput.maxLength = 28;
      fromInput.value = getSender();

      var msgInput = document.createElement('textarea');
      msgInput.rows = 3;
      msgInput.maxLength = 140;
      msgInput.placeholder = '选填：写一句专属悄悄话（会额外生成一张手写翻牌纸卡，并印在生日信附言里）';
      msgInput.value = getCustomNote();

      var previewInput = document.createElement('input');
      previewInput.type = 'text';
      previewInput.readOnly = true;
      previewInput.style.fontSize = '13px';
      previewInput.style.background = 'var(--paper-warm, #f3eadc)';

      function computeShareUrl() {
        var base = 'https://example.com/';
        if (typeof window !== 'undefined' && window.location) {
          if (window.location.origin && window.location.origin !== 'null') {
            base = window.location.origin + window.location.pathname;
          } else {
            base = window.location.href.split('?')[0].split('#')[0];
          }
        }
        var params = new URLSearchParams();
        if (toInput.value.trim()) params.set('to', toInput.value.trim());
        if (fromInput.value.trim()) params.set('from', fromInput.value.trim());
        if (msgInput.value.trim()) params.set('msg', msgInput.value.trim());
        var qs = params.toString();
        return qs ? (base + '?' + qs) : base;
      }

      function refreshUrlPreview() {
        previewInput.value = computeShareUrl();
      }

      toInput.addEventListener('input', refreshUrlPreview);
      fromInput.addEventListener('input', refreshUrlPreview);
      msgInput.addEventListener('input', refreshUrlPreview);
      refreshUrlPreview();

      function applyCustomValues() {
        var st = ensureState();
        st.recipient = toInput.value.trim() || '最爱的妈妈';
        st.sender = fromInput.value.trim() || '永远爱你的小羽';
        st.customNote = msgInput.value.trim();
        saveState();

        if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
          try {
            window.history.replaceState(null, '', computeShareUrl());
          } catch (e) {}
        }

        if (stage === 'keepsake') {
          mountKeepsakeStage();
        } else if (stage === 'cuecards') {
          cardIndex = 0;
          mountCueCardStage();
        }
      }

      var actions = document.createElement('div');
      actions.className = 'mb-finale-dialog-actions';

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mb-finale-act-btn';
      closeBtn.textContent = '关闭';
      closeBtn.addEventListener('click', function () {
        sfx('tap');
        closeActiveModal();
      });

      var saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'mb-finale-act-btn';
      saveBtn.textContent = '💾 保存更新';
      saveBtn.addEventListener('click', function () {
        applyCustomValues();
        sfx('tap');
        toast('✨ 贺卡称呼与悄悄话已更新');
        closeActiveModal();
      });

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'mb-btn mb-btn-gold';
      copyBtn.style.minHeight = '46px';
      copyBtn.style.padding = '8px 18px';
      copyBtn.style.fontSize = '0.88rem';
      copyBtn.textContent = '📋 保存并复制专属链接';
      copyBtn.addEventListener('click', function () {
        var url = computeShareUrl();
        var copiedAsync = false;
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          copiedAsync = true;
          navigator.clipboard.writeText(url).catch(function () {
            try {
              previewInput.focus();
              previewInput.select();
              document.execCommand('copy');
            } catch (e) {}
          });
        }
        if (!copiedAsync) {
          try {
            previewInput.focus();
            previewInput.select();
            document.execCommand('copy');
          } catch (e) {}
        }
        applyCustomValues();
        sfx('charmAward');
        toast('📋 专属生日贺卡链接已复制！发到 ' + getRecipient() + ' 的 iPad 即可打开 ✨', 2800);
        closeActiveModal();
      });

      actions.appendChild(closeBtn);
      actions.appendChild(saveBtn);
      actions.appendChild(copyBtn);

      dialog.appendChild(kicker);
      dialog.appendChild(title);
      dialog.appendChild(desc);
      dialog.appendChild(buildField('对妈妈的称呼 (?to=)', toInput));
      dialog.appendChild(buildField('落款署名 (?from=)', fromInput));
      dialog.appendChild(buildField('专属悄悄话纸卡与附言 (?msg=)', msgInput));
      dialog.appendChild(buildField('实时分享链接预览', previewInput));
      dialog.appendChild(actions);

      mountModal(dialog);
    }

    function mountKeepsakeStage() {
      stage = 'keepsake';
      stageHost.innerHTML = '';

      var st = ensureState();
      var recipient = getRecipient();
      var sender = getSender();
      var customNote = getCustomNote();

      var wrap = document.createElement('div');
      wrap.className = 'mb-finale-keepsake-wrap';

      var book = document.createElement('div');
      book.className = 'mb-finale-book';

      var leftPage = document.createElement('div');
      leftPage.className = 'mb-finale-page-left';

      var leftHeader = document.createElement('div');
      leftHeader.className = 'mb-finale-left-header';
      leftHeader.textContent = '✦ ' + recipient + '的专属高定花束 ✦';

      var bouquetFrame = document.createElement('div');
      bouquetFrame.className = 'mb-finale-bouquet-frame';

      var bouquetDesign = (MB.art && typeof MB.art.defaultBouquetDesign === 'function')
        ? MB.art.defaultBouquetDesign(recipient)
        : { vessel: 'celadon', stems: [], hasBow: true, ribbonNote: '献给' + recipient };

      var bouquetStage = (MB.art && typeof MB.art.renderBouquetStage === 'function')
        ? MB.art.renderBouquetStage(bouquetDesign, { interactiveMist: true })
        : document.createElement('div');

      bouquetFrame.appendChild(bouquetStage);

      var atomizerBtn = document.createElement('button');
      atomizerBtn.type = 'button';
      atomizerBtn.className = 'mb-finale-atomizer-btn';
      var atomizerImg = document.createElement('img');
      atomizerImg.src = assetUrl('crystalAtomizer', 'assets/crystal-atomizer.png');
      atomizerImg.alt = '';
      atomizerImg.decoding = 'async';
      var atomizerText = document.createElement('span');
      atomizerText.textContent = '✨ 轻点喷洒晨露花香';
      atomizerBtn.appendChild(atomizerImg);
      atomizerBtn.appendChild(atomizerText);
      atomizerBtn.addEventListener('click', function () {
        unlockAudio();
        if (bouquetStage && typeof bouquetStage.triggerMistBurst === 'function') {
          bouquetStage.triggerMistBurst(0.5, 0.36);
        }
        sfx('mistSpray');
        toast('✨ 清晨山茶与小苍兰的香气在花束间散开啦', 1900);
      });

      var heirloomStrip = document.createElement('div');
      heirloomStrip.className = 'mb-finale-heirloom-strip';

      var embraceCard = document.createElement('button');
      embraceCard.type = 'button';
      embraceCard.className = 'mb-finale-embrace-card';

      var embraceThumb = document.createElement('div');
      embraceThumb.className = 'mb-finale-embrace-thumb';
      var embraceImg = document.createElement('img');
      embraceImg.src = assetUrl('keepsakeEmbrace', 'assets/keepsake-embrace.jpg');
      embraceImg.alt = '小羽给妈妈的生日拥抱';
      embraceImg.decoding = 'async';
      embraceThumb.appendChild(embraceImg);

      var embraceMeta = document.createElement('div');
      var embraceTitle = document.createElement('div');
      embraceTitle.className = 'mb-finale-embrace-title';
      embraceTitle.textContent = '🎨 小羽与妈妈的专属漫画纪念册';
      var embraceSub = document.createElement('div');
      embraceSub.className = 'mb-finale-embrace-sub';
      embraceSub.textContent = '含「生日拥抱」与「云端玻璃塔牵手」等 7 幅手绘漫画 · 轻点翻阅 →';
      embraceMeta.appendChild(embraceTitle);
      embraceMeta.appendChild(embraceSub);

      embraceCard.appendChild(embraceThumb);
      embraceCard.appendChild(embraceMeta);
      embraceCard.addEventListener('click', function () {
        sfx('tap');
        openPortraitModal();
      });

      var charmsRow = document.createElement('div');
      charmsRow.className = 'mb-finale-charms-row';
      for (var c = 0; c < CHARM_SLOTS.length; c++) {
        (function (slotMeta) {
          var unlocked = !!(st.charms && st.charms[slotMeta.key]);
          var slotBtn = document.createElement('button');
          slotBtn.type = 'button';
          slotBtn.className = 'mb-finale-charm-slot' + (unlocked ? ' is-unlocked' : '');

          var cImg = document.createElement('img');
          cImg.src = assetUrl(slotMeta.assetKey, slotMeta.fallbackSrc);
          cImg.alt = slotMeta.label + '徽章';
          cImg.decoding = 'async';

          var cLbl = document.createElement('span');
          cLbl.textContent = (unlocked ? '✦ ' : '') + slotMeta.label;

          slotBtn.appendChild(cImg);
          slotBtn.appendChild(cLbl);
          slotBtn.addEventListener('click', function () {
            sfx('tap');
            if (unlocked) {
              toast('✦ 已点亮珍藏：「' + slotMeta.label + '」景泰蓝鎏金徽章');
            } else {
              toast('前往「' + slotMeta.label + '」即可点亮这枚鎏金徽章 ✨');
              navigateTo(slotMeta.scene);
            }
          });
          charmsRow.appendChild(slotBtn);
        })(CHARM_SLOTS[c]);
      }

      heirloomStrip.appendChild(embraceCard);
      heirloomStrip.appendChild(charmsRow);

      leftPage.appendChild(leftHeader);
      leftPage.appendChild(bouquetFrame);
      leftPage.appendChild(atomizerBtn);
      leftPage.appendChild(heirloomStrip);

      var rightPage = document.createElement('div');
      rightPage.className = 'mb-finale-page-right';

      var letter = document.createElement('div');
      letter.className = 'mb-finale-letter';

      var letterSeal = document.createElement('img');
      letterSeal.className = 'mb-finale-letter-seal';
      letterSeal.src = assetUrl('waxSeal', 'assets/wax-seal.png');
      letterSeal.alt = '';
      letterSeal.decoding = 'async';

      var salutation = document.createElement('h3');
      salutation.className = 'mb-finale-salutation';
      salutation.textContent = formatRecipientAddress(recipient) + '：';

      var letterBody = document.createElement('div');
      letterBody.className = 'mb-finale-letter-body';

      var p1 = document.createElement('p');
      p1.textContent = '提前祝你生日快乐！其实离正日子还有一点点时间，可小羽实在没忍住——好想早一点把沾着晨露的山茶花香、甜丝丝的法式奶油蛋糕，还有星光下叮咚流淌的钢琴曲，统统装进这张贺卡里送给你。';

      var p2 = document.createElement('p');
      p2.textContent = '在新的一岁里，小羽希望你不只是“小羽的超人妈妈”，更要先做回那个明媚、自在、无忧无虑的自己。愿你每天都健健康康、不慌不忙，有鲜花盛开，有好梦相伴，每一天都被我们稳稳地宠爱着。';

      letterBody.appendChild(p1);
      letterBody.appendChild(p2);

      if (customNote) {
        var ps = document.createElement('div');
        ps.className = 'mb-finale-letter-ps';
        ps.textContent = '✦ ' + customNote;
        letterBody.appendChild(ps);
      }

      var signoff = document.createElement('div');
      signoff.className = 'mb-finale-signoff';
      signoff.textContent = sender + ' · 提前献上的生日惊喜';

      letter.appendChild(letterSeal);
      letter.appendChild(salutation);
      letter.appendChild(letterBody);
      letter.appendChild(signoff);

      var vouchersBox = document.createElement('div');
      vouchersBox.className = 'mb-finale-vouchers-box';

      var vHead = document.createElement('div');
      vHead.className = 'mb-finale-section-head';
      var vTitle = document.createElement('h4');
      vTitle.className = 'mb-finale-section-title';
      vTitle.textContent = '🎟️ 小羽给妈妈的生日宠爱礼券';
      var vCounter = document.createElement('span');
      vCounter.className = 'mb-finale-count-pill';

      function syncVoucherCounter() {
        var count = 0;
        for (var i = 0; i < LOVE_VOUCHERS.length; i++) {
          if (st.redeemedVouchers[LOVE_VOUCHERS[i].id]) count += 1;
        }
        vCounter.textContent = '已盖章 ' + count + ' / ' + LOVE_VOUCHERS.length;
      }
      syncVoucherCounter();

      vHead.appendChild(vTitle);
      vHead.appendChild(vCounter);

      var voucherGrid = document.createElement('div');
      voucherGrid.className = 'mb-finale-voucher-grid';

      for (var v = 0; v < LOVE_VOUCHERS.length; v++) {
        (function (vMeta) {
          var vBtn = document.createElement('button');
          vBtn.type = 'button';

          function renderVoucherContent() {
            var redeemed = !!st.redeemedVouchers[vMeta.id];
            vBtn.className = 'mb-finale-voucher' + (redeemed ? ' is-redeemed' : '');
            vBtn.innerHTML = '';

            var nameEl = document.createElement('div');
            nameEl.className = 'mb-finale-voucher-name';
            nameEl.textContent = vMeta.icon + ' ' + vMeta.title;

            var footEl = document.createElement('div');
            footEl.className = 'mb-finale-voucher-foot';

            if (redeemed) {
              var sealBadge = document.createElement('span');
              sealBadge.className = 'mb-finale-voucher-seal';
              sealBadge.textContent = '✦ 已盖章生效 · 随时找小羽兑现';
              footEl.appendChild(sealBadge);
            } else {
              var hintSpan = document.createElement('span');
              hintSpan.textContent = 'NO.0' + (LOVE_VOUCHERS.indexOf(vMeta) + 1) + ' · 轻点盖章生效 →';
              footEl.appendChild(hintSpan);
            }

            vBtn.appendChild(nameEl);
            vBtn.appendChild(footEl);
          }

          renderVoucherContent();

          vBtn.addEventListener('click', function () {
            unlockAudio();
            var already = !!st.redeemedVouchers[vMeta.id];
            st.redeemedVouchers[vMeta.id] = true;
            saveState();
            sfx('voucherStamp');
            renderVoucherContent();
            syncVoucherCounter();
            toast(already ? ('✦ 「' + vMeta.title + '」已盖章生效，随时找小羽兑现哦 💕') : vMeta.toast, 2400);
          });

          voucherGrid.appendChild(vBtn);
        })(LOVE_VOUCHERS[v]);
      }

      vouchersBox.appendChild(vHead);
      vouchersBox.appendChild(voucherGrid);

      var lanternBox = document.createElement('div');
      lanternBox.className = 'mb-finale-lantern-box';

      var lHead = document.createElement('div');
      lHead.className = 'mb-finale-section-head';
      var lTitle = document.createElement('h4');
      lTitle.className = 'mb-finale-section-title';
      lTitle.textContent = '🏮 放飞山茶花星愿灯';
      var lCounter = document.createElement('span');
      lCounter.className = 'mb-finale-count-pill';
      function syncWishCount() {
        lCounter.textContent = '已放飞 ' + (st.wishesLaunched || 0) + ' 盏';
      }
      syncWishCount();
      lHead.appendChild(lTitle);
      lHead.appendChild(lCounter);

      var chipsWrap = document.createElement('div');
      chipsWrap.className = 'mb-finale-wish-chips';

      var wishInput = document.createElement('input');
      wishInput.type = 'text';
      wishInput.maxLength = 28;
      wishInput.className = 'mb-finale-wish-input';
      wishInput.placeholder = '写下妈妈的新岁心愿…';

      for (var w = 0; w < WISH_PRESETS.length; w++) {
        (function (preset) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'mb-finale-wish-chip' + (selectedWish === preset ? ' is-selected' : '');
          chip.textContent = preset;
          chip.addEventListener('click', function () {
            selectedWish = preset;
            wishInput.value = '';
            sfx('tap');
            var allChips = chipsWrap.querySelectorAll('.mb-finale-wish-chip');
            for (var k = 0; k < allChips.length; k++) {
              allChips[k].classList.toggle('is-selected', allChips[k] === chip);
            }
          });
          chipsWrap.appendChild(chip);
        })(WISH_PRESETS[w]);
      }

      wishInput.addEventListener('input', function () {
        if (wishInput.value.trim()) {
          var allChips = chipsWrap.querySelectorAll('.mb-finale-wish-chip');
          for (var k = 0; k < allChips.length; k++) {
            allChips[k].classList.remove('is-selected');
          }
        }
      });

      var wishRow = document.createElement('div');
      wishRow.className = 'mb-finale-wish-row';

      var launchBtn = document.createElement('button');
      launchBtn.type = 'button';
      launchBtn.className = 'mb-btn mb-btn-gold mb-finale-wish-btn';
      launchBtn.textContent = '✨ 放飞生日心愿';

      function triggerWishLaunch() {
        var textToLaunch = wishInput.value.trim() || selectedWish;
        launchCamelliaLantern(textToLaunch);
        syncWishCount();
        if (wishInput.value.trim()) {
          wishInput.value = '';
        }
      }

      launchBtn.addEventListener('click', triggerWishLaunch);
      wishInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          triggerWishLaunch();
        }
      });

      wishRow.appendChild(wishInput);
      wishRow.appendChild(launchBtn);

      lanternBox.appendChild(lHead);
      lanternBox.appendChild(chipsWrap);
      lanternBox.appendChild(wishRow);

      rightPage.appendChild(letter);
      rightPage.appendChild(vouchersBox);
      rightPage.appendChild(lanternBox);

      book.appendChild(leftPage);
      book.appendChild(rightPage);
      wrap.appendChild(book);

      var actionsBar = document.createElement('div');
      actionsBar.className = 'mb-finale-actions-bar';

      function addActionButton(label, extraClass, handler) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mb-finale-act-btn' + (extraClass ? ' ' + extraClass : '');
        btn.textContent = label;
        btn.addEventListener('click', handler);
        actionsBar.appendChild(btn);
      }

      addActionButton('🕯️ 重温翻牌与吹蜡烛', '', function () {
        sfx('cardFlip');
        cardIndex = 0;
        playTrack('birthday_nocturne', 900);
        mountCueCardStage();
      });

      addActionButton('💐 去改花束', '', function () {
        sfx('tap');
        navigateTo('bouquet');
      });

      addActionButton('🎂 去改蛋糕', '', function () {
        sfx('tap');
        navigateTo('cake');
      });

      addActionButton('🏛️ 回秘密花园长廊', '', function () {
        sfx('tap');
        navigateTo('hub');
      });

      addActionButton('🎵 换一首沙龙曲目', '', function () {
        unlockAudio();
        sfx('tap');
        if (MB.audio && typeof MB.audio.nextTrack === 'function') {
          var nextResult = MB.audio.nextTrack();
          var activeId = (nextResult && nextResult.id) || (typeof nextResult === 'string' ? nextResult : (MB.state && MB.state.currentTrack));
          var tracks = (MB.audio && MB.audio.tracks) || [];
          var matched = null;
          for (var i = 0; i < tracks.length; i++) {
            if (tracks[i].id === activeId) {
              matched = tracks[i];
              break;
            }
          }
          if (matched) {
            toast('🎵 正在播放：《' + (matched.cnTitle || matched.title) + '》');
          } else {
            toast('🎵 已切换下一首沙龙曲目 ✨');
          }
        }
      });

      addActionButton('✉️ 定制称呼/悄悄话链接', 'is-subtle', function () {
        sfx('tap');
        openCustomizerModal();
      });

      wrap.appendChild(actionsBar);
      stageHost.appendChild(wrap);
    }

    mountCueCardStage();

    return function cleanup() {
      destroyed = true;
      for (var i = 0; i < timers.length; i++) {
        clearTimeout(timers[i]);
      }
      timers.length = 0;
      closeActiveModal();
      if (skyLayer) {
        skyLayer.innerHTML = '';
      }
    };
  };
})();
