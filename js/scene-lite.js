/* ==========================================================================
   《小羽的秘密生日沙龙 · Jardin de Maman》
   Simple Hero Birthday Card Edition (js/scene-lite.js)
   Luxury Editorial Single-Spread Keepsake Card — Personalized Artwork First
   ========================================================================== */
(function () {
  'use strict';

  var globalRoot = typeof window !== 'undefined' ? window : globalThis;
  var MB = (globalRoot.MB = globalRoot.MB || {});
  MB.scenes = MB.scenes || {};

  var STYLE_ID = 'mb-lite-styles';

  var LOVE_VOUCHERS = [
    {
      id: 'massage',
      icon: '💆‍♀️',
      title: '捏肩捶背20分钟券',
      toast: '💆‍♀️ 已盖章生效！妈妈累了随时召唤小羽捏肩捶背 20 分钟 ✨'
    },
    {
      id: 'hug',
      icon: '🫂',
      title: '超大熊抱充能券',
      toast: '🫂 已盖章生效！小羽的温暖超大熊抱随时待命，不限次数 ✨'
    },
    {
      id: 'homework',
      icon: '📚',
      title: '自觉写作业免操心券',
      toast: '📚 已盖章生效！今天小羽自觉完成作业，妈妈尽管安心休息 ✨'
    },
    {
      id: 'teatime',
      icon: '🍰',
      title: '下午茶拍照夸夸券',
      toast: '🍰 已盖章生效！专属摄影师兼夸夸官小羽随时陪妈妈喝下午茶 ✨'
    }
  ];

  var FALLBACK_MEMORIES = [
    {
      id: 'm1',
      title: '清晨的阳光与早餐香',
      caption: 'Morning Sunlight',
      xiaoyuLine: '每天早上揉着眼睛醒来，看到妈妈在阳光里温柔忙碌的身影，小羽就觉得好幸福。',
      src: 'assets/memory-1.jpg'
    },
    {
      id: 'm2',
      title: '暖黄台灯下的共读时光',
      caption: 'Bedtime Stories',
      xiaoyuLine: '最喜欢靠在妈妈身边看书听故事，妈妈温柔的声音比世界上任何音乐都好听。',
      src: 'assets/memory-2.jpg'
    },
    {
      id: 'm4',
      title: '把生活变成花园的魔法',
      caption: 'Blooming Home',
      xiaoyuLine: '妈妈总是能把平凡的日子打理得香香的、亮亮的，笑起来眼睛里全是星星。',
      src: 'assets/memory-4.jpg'
    },
    {
      id: 'm5',
      title: '永远向小羽倾斜的大伞',
      caption: 'Safe Harbor',
      xiaoyuLine: '不管外面刮风还是下雨，只要躲进妈妈怀里，小羽就什么都不害怕啦。',
      src: 'assets/memory-5.jpg'
    },
    {
      id: 'm6',
      title: '星光下的脸颊亲亲约定',
      caption: 'Starlight Promise',
      xiaoyuLine: '小羽正在一天天长大，以后换小羽来保护妈妈、宠爱妈妈，让妈妈永远开心！',
      src: 'assets/memory-6.jpg'
    }
  ];

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mb-lite-scene {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 1120px;',
      '  margin: 0 auto;',
      '  padding: 2px 0 calc(14px + env(safe-area-inset-bottom, 0px));',
      '  animation: mbLiteEntrance 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '@keyframes mbLiteEntrance {',
      '  0% { opacity: 0; transform: translateY(10px) scale(0.992); }',
      '  100% { opacity: 1; transform: translateY(0) scale(1); }',
      '}',

      /* Single-Spread Florentine Ivory & Velvet Keepsake Card */
      '.mb-lite-spread {',
      '  position: relative;',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  border-radius: 26px;',
      '  background: var(--paper, #fbf7f0);',
      '  border: 2.5px solid var(--gold-foil, #c89b48);',
      '  box-shadow:',
      '    0 24px 56px rgba(7, 4, 15, 0.56),',
      '    0 0 36px rgba(227, 188, 114, 0.14),',
      '    inset 0 0 0 4px rgba(255, 252, 246, 0.9);',
      '  overflow: hidden;',
      '}',
      '@media (min-width: 840px) {',
      '  .mb-lite-spread {',
      '    grid-template-columns: minmax(0, 54%) minmax(0, 46%);',
      '    align-items: stretch;',
      '  }',
      '}',

      /* Left / Top Column: Hero Painting Stage */
      '.mb-lite-gallery-col {',
      '  position: relative;',
      '  padding: 16px 18px 15px;',
      '  background:',
      '    radial-gradient(circle at 50% 34%, rgba(227, 188, 114, 0.24) 0%, rgba(44, 34, 62, 0.94) 68%, rgba(23, 18, 34, 0.99) 100%);',
      '  color: #fdf7ec;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  border-bottom: 2px solid rgba(200, 155, 72, 0.44);',
      '}',
      '@media (min-width: 840px) {',
      '  .mb-lite-gallery-col {',
      '    border-bottom: none;',
      '    border-right: 2px solid rgba(200, 155, 72, 0.48);',
      '    box-shadow: inset -12px 0 24px rgba(8, 5, 16, 0.28);',
      '  }',
      '}',
      '@media (max-width: 839px) {',
      '  .mb-lite-gallery-col {',
      '    padding: 16px 14px 16px;',
      '  }',
      '}',

      '.mb-lite-gallery-inner {',
      '  width: 100%;',
      '  max-width: 540px;',
      '  margin: 0 auto;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',

      '.mb-lite-stage-topline {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 0 2px;',
      '}',
      '.mb-lite-museum-kicker {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.04em;',
      '  color: var(--champagne, #e3bc72);',
      '}',
      '.mb-lite-zoom-hint {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 2px 10px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 247, 240, 0.11);',
      '  border: 1px solid rgba(227, 188, 114, 0.34);',
      '  color: rgba(253, 247, 236, 0.88);',
      '  font-size: 0.72rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',

      /* Gold-Foiled Museum Mat Frame */
      '.mb-lite-mat-frame {',
      '  position: relative;',
      '  width: 100%;',
      '  padding: 10px;',
      '  border-radius: 22px;',
      '  background: linear-gradient(145deg, #fdfaf3 0%, #f3e7d3 100%);',
      '  border: 2px solid var(--champagne, #e3bc72);',
      '  box-shadow:',
      '    0 16px 36px rgba(6, 3, 12, 0.52),',
      '    0 0 28px rgba(227, 188, 114, 0.28),',
      '    inset 0 0 0 3px rgba(200, 155, 72, 0.32);',
      '  cursor: zoom-in;',
      '  touch-action: pan-y;',
      '  transition: transform 0.18s ease, box-shadow 0.22s ease;',
      '}',
      '.mb-lite-mat-frame:hover {',
      '  box-shadow:',
      '    0 18px 40px rgba(6, 3, 12, 0.58),',
      '    0 0 34px rgba(227, 188, 114, 0.4),',
      '    inset 0 0 0 3px rgba(200, 155, 72, 0.46);',
      '}',
      '.mb-lite-mat-frame:active {',
      '  transform: scale(0.994);',
      '}',
      '.mb-lite-art-viewport {',
      '  position: relative;',
      '  width: 100%;',
      '  border-radius: 18px;',
      '  overflow: hidden;',
      '  background: #faf7f1;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.52);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-lite-hero-img {',
      '  display: block;',
      '  width: 100%;',
      '  height: auto;',
      '  border-radius: 16px;',
      '  object-fit: contain;',
      '  background: #faf7f1;',
      '  transition: opacity 0.24s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '@media (min-width: 840px) {',
      '  .mb-lite-hero-img {',
      '    max-height: min(440px, 53dvh);',
      '  }',
      '}',
      '.mb-lite-hero-img.is-switching {',
      '  opacity: 0.32;',
      '  transform: scale(0.988);',
      '}',

      /* Caption Plaque */
      '.mb-lite-art-caption-box {',
      '  text-align: center;',
      '  padding: 2px 6px 0;',
      '}',
      '.mb-lite-art-title {',
      '  margin: 0 0 3px;',
      '  font-family: var(--font-serif);',
      '  font-size: clamp(1.04rem, 1.9vw, 1.2rem);',
      '  font-weight: 700;',
      '  color: #fff9ee;',
      '  letter-spacing: 0.03em;',
      '}',
      '.mb-lite-art-caption {',
      '  margin: 0;',
      '  font-size: 0.84rem;',
      '  line-height: 1.5;',
      '  color: rgba(253, 246, 233, 0.86);',
      '}',

      /* Prominent Quick-Switch Pills right under the main painting */
      '.mb-lite-quick-pills {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 7px;',
      '}',
      '.mb-lite-pill-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 4px;',
      '  min-height: 38px;',
      '  padding: 6px 13px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.45);',
      '  background: rgba(251, 247, 240, 0.1);',
      '  color: #fdf6e9;',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.16s ease;',
      '}',
      '.mb-lite-pill-btn:hover {',
      '  background: rgba(227, 188, 114, 0.22);',
      '  border-color: var(--champagne, #e3bc72);',
      '}',
      '.mb-lite-pill-btn:active {',
      '  transform: scale(0.96);',
      '}',
      '.mb-lite-pill-btn.is-active {',
      '  background: linear-gradient(135deg, #edd08e 0%, var(--champagne, #e3bc72) 55%, var(--gold-foil, #c89b48) 100%);',
      '  color: #251a10;',
      '  border-color: #fff1c9;',
      '  box-shadow: 0 4px 14px rgba(227, 188, 114, 0.38);',
      '}',
      '.mb-lite-pill-btn.is-next {',
      '  background: linear-gradient(135deg, rgba(200, 107, 116, 0.34), rgba(227, 188, 114, 0.24));',
      '  border-color: rgba(237, 208, 211, 0.56);',
      '}',

      /* Mini 7-Painting Thumbnail Strip */
      '.mb-lite-thumbs {',
      '  display: grid;',
      '  grid-template-columns: repeat(7, minmax(0, 1fr));',
      '  gap: 6px;',
      '  width: 100%;',
      '  padding-top: 2px;',
      '}',
      '.mb-lite-thumb-btn {',
      '  position: relative;',
      '  aspect-ratio: 1 / 1;',
      '  padding: 0;',
      '  border-radius: 10px;',
      '  overflow: hidden;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.32);',
      '  background: rgba(17, 13, 25, 0.5);',
      '  opacity: 0.7;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.16s ease, opacity 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-lite-thumb-btn img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '}',
      '.mb-lite-thumb-btn:hover {',
      '  opacity: 0.92;',
      '}',
      '.mb-lite-thumb-btn.is-active {',
      '  opacity: 1;',
      '  border: 2px solid #ffe4a3;',
      '  transform: translateY(-2px);',
      '  box-shadow: 0 4px 12px rgba(227, 188, 114, 0.48);',
      '}',

      /* Right / Bottom Column: Letter, 1-Tap Candle Wish, 4 Love Vouchers & Footer */
      '.mb-lite-story-col {',
      '  padding: 16px 18px 15px;',
      '  background:',
      '    radial-gradient(rgba(200, 155, 72, 0.14) 1px, transparent 0),',
      '    linear-gradient(180deg, var(--paper, #fbf7f0) 0%, var(--paper-warm, #f3eadc) 100%);',
      '  background-size: 20px 20px, 100% 100%;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 11px;',
      '}',
      '@media (max-width: 839px) {',
      '  .mb-lite-story-col {',
      '    padding: 16px 14px 16px;',
      '  }',
      '}',
      '.mb-lite-story-inner {',
      '  width: 100%;',
      '  max-width: 540px;',
      '  margin: 0 auto;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 11px;',
      '  height: 100%;',
      '  justify-content: space-between;',
      '}',

      /* Inline Music Box Pill */
      '.mb-lite-music-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '}',
      '.mb-lite-music-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '  min-height: 34px;',
      '  padding: 5px 13px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(200, 155, 72, 0.52);',
      '  background: linear-gradient(135deg, #fffdf8 0%, #f5ead7 100%);',
      '  color: var(--gold-deep, #966e26);',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 3px 10px rgba(84, 58, 34, 0.08);',
      '  transition: transform 0.14s ease, border-color 0.18s ease;',
      '}',
      '.mb-lite-music-pill:hover {',
      '  border-color: var(--gold-foil, #c89b48);',
      '}',
      '.mb-lite-music-pill:active {',
      '  transform: scale(0.97);',
      '}',
      '.mb-lite-music-pill.is-playing {',
      '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.24) 0%, rgba(255, 251, 243, 0.95) 100%);',
      '  color: var(--camellia-dark, #9c4650);',
      '  border-color: var(--gold-foil, #c89b48);',
      '}',
      '.mb-lite-music-dot {',
      '  width: 7px;',
      '  height: 7px;',
      '  border-radius: 50%;',
      '  background: var(--gold-foil, #c89b48);',
      '  flex-shrink: 0;',
      '}',
      '.mb-lite-music-pill.is-playing .mb-lite-music-dot {',
      '  background: var(--camellia, #c86b74);',
      '  animation: mbLiteNotePulse 1.3s ease-in-out infinite;',
      '}',
      '@keyframes mbLiteNotePulse {',
      '  0%, 100% { transform: scale(0.9); opacity: 0.65; }',
      '  50% { transform: scale(1.35); opacity: 1; }',
      '}',

      /* Xiaoyu Concise Letter */
      '.mb-lite-letter {',
      '  position: relative;',
      '  padding: 15px 17px 13px;',
      '  border-radius: 18px;',
      '  background: linear-gradient(180deg, #fffdf9 0%, #fbf3e6 100%);',
      '  border: 1.5px solid var(--gold-foil, #c89b48);',
      '  box-shadow:',
      '    inset 0 0 0 3px #fffdf9,',
      '    inset 0 0 0 4px rgba(200, 155, 72, 0.3),',
      '    0 6px 18px rgba(84, 58, 34, 0.08);',
      '}',
      '.mb-lite-letter-seal {',
      '  position: absolute;',
      '  top: 10px;',
      '  right: 12px;',
      '  width: 36px;',
      '  height: 36px;',
      '  object-fit: contain;',
      '  opacity: 0.92;',
      '  pointer-events: none;',
      '}',
      '.mb-lite-salutation {',
      '  margin: 0 0 7px;',
      '  padding-right: 40px;',
      '  font-family: var(--font-serif);',
      '  font-size: 1.14rem;',
      '  font-weight: 700;',
      '  color: var(--camellia-dark, #9c4650);',
      '}',
      '.mb-lite-letter-body {',
      '  font-size: 0.88rem;',
      '  line-height: 1.66;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-lite-letter-body p {',
      '  margin: 0 0 6px;',
      '  text-indent: 2em;',
      '}',
      '.mb-lite-letter-body p:last-child {',
      '  margin-bottom: 0;',
      '}',
      '.mb-lite-custom-note {',
      '  margin-top: 8px;',
      '  padding: 8px 12px;',
      '  border-radius: 11px;',
      '  background: rgba(227, 188, 114, 0.17);',
      '  border-left: 3px solid var(--camellia, #c86b74);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.86rem;',
      '  font-weight: 700;',
      '  color: var(--ink, #282120);',
      '  white-space: pre-line;',
      '}',
      '.mb-lite-signoff {',
      '  margin-top: 8px;',
      '  text-align: right;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  color: var(--gold-deep, #966e26);',
      '}',

      /* 1-Tap Inline Candle Wish Ceremony Bar */
      '.mb-lite-wish-bar {',
      '  position: relative;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 13px;',
      '  width: 100%;',
      '  min-height: 64px;',
      '  padding: 10px 15px;',
      '  border-radius: 18px;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.68);',
      '  background:',
      '    radial-gradient(circle at 14% 50%, rgba(255, 206, 112, 0.34) 0%, rgba(36, 28, 52, 0.95) 55%),',
      '    linear-gradient(135deg, #271f39 0%, #191425 100%);',
      '  color: #fff9ee;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 8px 20px rgba(14, 9, 24, 0.28);',
      '  transition: transform 0.14s ease, box-shadow 0.25s ease, border-color 0.25s ease;',
      '}',
      '.mb-lite-wish-bar:hover {',
      '  border-color: #f4d99b;',
      '  box-shadow: 0 10px 24px rgba(14, 9, 24, 0.35), 0 0 18px rgba(227, 188, 114, 0.24);',
      '}',
      '.mb-lite-wish-bar:active {',
      '  transform: scale(0.985);',
      '}',
      '.mb-lite-wish-bar.is-blown {',
      '  background:',
      '    radial-gradient(circle at 50% 50%, rgba(227, 188, 114, 0.24) 0%, rgba(200, 107, 116, 0.22) 52%, rgba(28, 22, 42, 0.97) 100%),',
      '    linear-gradient(135deg, #29203b 0%, #1a1426 100%);',
      '  border-color: #f5d896;',
      '}',
      '.mb-lite-candle-stage {',
      '  position: relative;',
      '  width: 34px;',
      '  height: 46px;',
      '  flex-shrink: 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: flex-end;',
      '}',
      '.mb-lite-flame-wrap {',
      '  position: relative;',
      '  width: 18px;',
      '  height: 22px;',
      '  margin-bottom: -1px;',
      '  transition: opacity 0.28s ease, transform 0.28s ease;',
      '}',
      '.mb-lite-wish-bar.is-blown .mb-lite-flame-wrap {',
      '  opacity: 0;',
      '  transform: scale(0.3) translateY(-6px);',
      '  pointer-events: none;',
      '}',
      '.mb-lite-flame-halo {',
      '  position: absolute;',
      '  left: 50%;',
      '  top: 50%;',
      '  width: 36px;',
      '  height: 36px;',
      '  transform: translate(-50%, -50%);',
      '  border-radius: 50%;',
      '  background: radial-gradient(circle, rgba(255, 216, 120, 0.72) 0%, rgba(255, 166, 77, 0.18) 58%, transparent 76%);',
      '  animation: mbLiteHaloPulse 1.4s ease-in-out infinite alternate;',
      '}',
      '.mb-lite-flame {',
      '  position: absolute;',
      '  left: 50%;',
      '  bottom: 0;',
      '  width: 11px;',
      '  height: 19px;',
      '  transform: translateX(-50%);',
      '  border-radius: 50% 50% 38% 38% / 68% 68% 32% 32%;',
      '  background: radial-gradient(ellipse at 50% 72%, #ffffff 0%, #fff2a6 38%, #ffae42 75%, rgba(235, 94, 40, 0.88) 100%);',
      '  box-shadow: 0 0 12px rgba(255, 190, 76, 0.9);',
      '  transform-origin: 50% 100%;',
      '  animation: mbLiteFlameFlicker 0.88s ease-in-out infinite alternate;',
      '}',
      '@keyframes mbLiteFlameFlicker {',
      '  0% { transform: translateX(-50%) scale(0.94, 1.04) rotate(-2.5deg); }',
      '  50% { transform: translateX(-50%) scale(1.05, 0.95) rotate(2.5deg); }',
      '  100% { transform: translateX(-50%) scale(0.98, 1.06) rotate(-1.5deg); }',
      '}',
      '@keyframes mbLiteHaloPulse {',
      '  from { opacity: 0.72; transform: translate(-50%, -50%) scale(0.92); }',
      '  to { opacity: 1; transform: translate(-50%, -50%) scale(1.12); }',
      '}',
      '.mb-lite-wick {',
      '  width: 2px;',
      '  height: 4px;',
      '  background: #423127;',
      '}',
      '.mb-lite-pillar {',
      '  width: 10px;',
      '  height: 20px;',
      '  border-radius: 3px 3px 2px 2px;',
      '  background: repeating-linear-gradient(-32deg, #fff8e6 0 4px, #e5bd6d 4px 8px, #c6963e 8px 10px);',
      '  border: 1px solid rgba(255, 240, 200, 0.65);',
      '}',
      '.mb-lite-smoke {',
      '  position: absolute;',
      '  left: 50%;',
      '  top: 12px;',
      '  width: 8px;',
      '  height: 8px;',
      '  border-radius: 50%;',
      '  background: rgba(255, 248, 234, 0.8);',
      '  filter: blur(1.8px);',
      '  pointer-events: none;',
      '  animation: mbLiteSmokeRise 1.4s ease-out forwards;',
      '}',
      '@keyframes mbLiteSmokeRise {',
      '  0% { opacity: 0.88; transform: translate(-50%, 0) scale(0.55); }',
      '  55% { opacity: 0.52; transform: translate(calc(-50% + var(--sx, 9px)), -20px) scale(1.45); }',
      '  100% { opacity: 0; transform: translate(calc(-50% - var(--sx, 7px)), -40px) scale(2.2); }',
      '}',
      '.mb-lite-wish-copy {',
      '  flex: 1;',
      '  min-width: 0;',
      '}',
      '.mb-lite-wish-main {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  line-height: 1.45;',
      '  color: #fff9ee;',
      '}',
      '.mb-lite-wish-sub {',
      '  font-size: 0.73rem;',
      '  color: rgba(251, 236, 202, 0.82);',
      '  margin-top: 1px;',
      '}',

      /* Compact / Collapsible 4 Gold-Foiled Love Vouchers */
      '.mb-lite-vouchers {',
      '  padding: 11px 13px;',
      '  border-radius: 18px;',
      '  background: linear-gradient(180deg, #fdf9f2 0%, #f5ead8 100%);',
      '  border: 1.5px solid rgba(200, 155, 72, 0.48);',
      '  box-shadow: 0 4px 14px rgba(84, 58, 34, 0.06);',
      '}',
      '.mb-lite-vouchers-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '}',
      '.mb-lite-vouchers-title {',
      '  margin: 0;',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-lite-vouchers-meta {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '}',
      '.mb-lite-count-pill {',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  font-size: 0.71rem;',
      '  font-weight: 700;',
      '  background: rgba(200, 155, 72, 0.18);',
      '  color: var(--gold-deep, #966e26);',
      '  border: 1px solid rgba(200, 155, 72, 0.36);',
      '}',
      '.mb-lite-collapse-btn {',
      '  border: none;',
      '  background: transparent;',
      '  color: var(--ink-soft, #6e615d);',
      '  font-size: 0.73rem;',
      '  font-weight: 700;',
      '  padding: 2px 6px;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.mb-lite-voucher-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 7px;',
      '  margin-top: 9px;',
      '}',
      '@media (max-width: 430px) {',
      '  .mb-lite-voucher-grid {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}',
      '.mb-lite-voucher-grid[hidden] {',
      '  display: none !important;',
      '}',
      '.mb-lite-voucher {',
      '  position: relative;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 4px;',
      '  min-height: 58px;',
      '  padding: 8px 11px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--gold-foil, #c89b48);',
      '  background: linear-gradient(135deg, #fffefb 0%, #f9efe1 100%);',
      '  color: var(--ink, #282120);',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  overflow: hidden;',
      '  transition: transform 0.13s ease, border-color 0.16s ease;',
      '}',
      '.mb-lite-voucher:active {',
      '  transform: scale(0.97);',
      '}',
      '.mb-lite-voucher.is-redeemed {',
      '  background: linear-gradient(135deg, #fff9f8 0%, #f7e5e3 100%);',
      '  border-color: var(--camellia, #c86b74);',
      '}',
      '.mb-lite-voucher-name {',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  line-height: 1.32;',
      '  color: var(--ink, #282120);',
      '}',
      '.mb-lite-voucher-status {',
      '  font-size: 0.69rem;',
      '  font-weight: 700;',
      '  color: var(--gold-deep, #966e26);',
      '}',
      '.mb-lite-voucher.is-redeemed .mb-lite-voucher-status {',
      '  color: var(--camellia-dark, #9c4650);',
      '}',

      /* Clean Uncluttered Footer Bar */
      '.mb-lite-footer {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding-top: 2px;',
      '}',
      '.mb-lite-salon-btn {',
      '  flex: 1 1 240px;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  min-height: 42px;',
      '  padding: 8px 15px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid var(--gold-deep, #966e26);',
      '  background: linear-gradient(180deg, #edd08e 0%, var(--champagne, #e3bc72) 54%, var(--gold-foil, #c89b48) 100%);',
      '  color: #24190f;',
      '  font-size: 0.83rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 2px 0 var(--gold-deep, #966e26), 0 6px 14px rgba(150, 110, 38, 0.24);',
      '  transition: transform 0.14s ease, filter 0.15s ease;',
      '}',
      '.mb-lite-salon-btn:hover {',
      '  filter: brightness(1.03);',
      '}',
      '.mb-lite-salon-btn:active {',
      '  transform: translateY(1px);',
      '}',
      '.mb-lite-custom-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 5px;',
      '  min-height: 42px;',
      '  padding: 8px 14px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.48);',
      '  background: rgba(255, 253, 249, 0.88);',
      '  color: var(--ink-soft, #6e615d);',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: background 0.15s ease, color 0.15s ease;',
      '}',
      '.mb-lite-custom-btn:hover {',
      '  background: #fffdf9;',
      '  color: var(--ink, #282120);',
      '}',

      /* Full-Screen Artwork Zoom Modal & Customizer Modal */
      '.mb-lite-zoom-dialog {',
      '  width: min(860px, 96vw);',
      '  max-height: 92dvh;',
      '  overflow-y: auto;',
      '  padding: 18px 18px 16px;',
      '  border-radius: 24px;',
      '  background: linear-gradient(165deg, #241d34 0%, #171321 100%);',
      '  border: 2px solid var(--champagne, #e3bc72);',
      '  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.72);',
      '  color: #fff9ef;',
      '  text-align: center;',
      '}',
      '.mb-lite-zoom-img-wrap {',
      '  margin: 10px auto;',
      '  border-radius: 18px;',
      '  overflow: hidden;',
      '  background: #faf7f1;',
      '  border: 2px solid rgba(227, 188, 114, 0.65);',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  max-width: 100%;',
      '}',
      '.mb-lite-zoom-img {',
      '  display: block;',
      '  max-width: 100%;',
      '  max-height: 66dvh;',
      '  width: auto;',
      '  height: auto;',
      '  object-fit: contain;',
      '}',
      '.mb-lite-zoom-nav {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 10px;',
      '  margin-top: 12px;',
      '}',

      '.mb-lite-custom-dialog {',
      '  width: min(480px, 95vw);',
      '  max-height: 90dvh;',
      '  overflow-y: auto;',
      '  text-align: left;',
      '  padding: 22px 20px 18px;',
      '}',
      '.mb-lite-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 5px;',
      '  margin-bottom: 11px;',
      '}',
      '.mb-lite-field label {',
      '  font-size: 0.79rem;',
      '  font-weight: 700;',
      '  color: var(--ink-soft, #6e615d);',
      '}',
      '.mb-lite-field input,',
      '.mb-lite-field textarea {',
      '  width: 100%;',
      '  padding: 9px 12px;',
      '  border-radius: 11px;',
      '  border: 1.5px solid var(--paper-line, #dfd0ba);',
      '  background: #fffdf9;',
      '  color: var(--ink, #282120);',
      '  font-size: 0.9rem;',
      '  outline: none;',
      '}',
      '.mb-lite-field input:focus,',
      '.mb-lite-field textarea:focus {',
      '  border-color: var(--gold-foil, #c89b48);',
      '}',
      '.mb-lite-dialog-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: flex-end;',
      '  gap: 8px;',
      '  margin-top: 14px;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function assetUrl(key, fallback) {
    if (MB.art && MB.art.ASSETS && MB.art.ASSETS[key]) {
      return MB.art.ASSETS[key];
    }
    return fallback;
  }

  function ensureState() {
    MB.state = MB.state || {};
    if (typeof MB.state.recipient !== 'string' || !MB.state.recipient.trim()) {
      MB.state.recipient = '最爱的妈妈';
    }
    if (typeof MB.state.sender !== 'string' || !MB.state.sender.trim()) {
      MB.state.sender = '永远爱你的小羽';
    }
    if (typeof MB.state.customNote !== 'string') {
      MB.state.customNote = '';
    }
    if (typeof MB.state.candlesBlown !== 'boolean') {
      MB.state.candlesBlown = false;
    }
    if (!MB.state.redeemedVouchers || typeof MB.state.redeemedVouchers !== 'object') {
      MB.state.redeemedVouchers = {
        massage: false,
        hug: false,
        homework: false,
        teatime: false
      };
    }
    return MB.state;
  }

  function saveState() {
    if (typeof MB.saveState === 'function') {
      try {
        MB.saveState();
      } catch (e) {}
    }
  }

  function sfx(name) {
    if (MB.audio && typeof MB.audio.sfx === 'function') {
      try {
        MB.audio.sfx(name);
      } catch (e) {}
    }
  }

  function toast(msg, ms) {
    if (typeof MB.toast === 'function') {
      MB.toast(msg, ms);
    }
  }

  function buildGallerySlides() {
    var slides = [
      {
        id: 'embrace',
        badge: '生日主画 · 1 / 7',
        title: '生日的山茶花拥抱',
        caption: '“只要靠在妈妈温暖的怀里，每一天都像盛开着山茶花的春天。”',
        src: assetUrl('keepsakeEmbrace', 'assets/keepsake-embrace.jpg')
      },
      {
        id: 'm3',
        badge: '实景纪念漫画 · 2 / 7',
        title: '云端玻璃塔的牵手旅行',
        caption: '“站在高高的玻璃窗前和妈妈紧紧牵着双手看风景，去哪里都是最棒的冒险！”',
        src: assetUrl('memory3', 'assets/memory-3.jpg')
      }
    ];

    var sourceMemories =
      MB.art && Array.isArray(MB.art.MEMORY_META) && MB.art.MEMORY_META.length > 0
        ? MB.art.MEMORY_META
        : FALLBACK_MEMORIES;

    var idxCounter = 3;
    for (var i = 0; i < sourceMemories.length; i++) {
      var m = sourceMemories[i];
      if (!m || m.id === 'm3') continue;
      slides.push({
        id: m.id || ('m-' + idxCounter),
        badge: '母女时光画卷 · ' + idxCounter + ' / 7',
        title: m.title || '温暖的母女时光',
        caption: '“' + (m.xiaoyuLine || '') + '”',
        src: m.src || ('assets/memory-' + (i + 1) + '.jpg')
      });
      idxCounter += 1;
    }

    return slides;
  }

  function formatSalutation(rawRecipient) {
    var r = (rawRecipient || '最爱的妈妈').trim();
    var sal = /^(亲爱|最爱|敬爱|心爱|挚爱)/.test(r) ? r : ('亲爱的' + r);
    return sal + '：';
  }

  MB.scenes.lite = function renderLiteScene(containerEl) {
    if (!containerEl) return function () {};
    injectStyles();
    containerEl.innerHTML = '';

    var st = ensureState();
    var destroyed = false;
    var timers = [];
    var activeModalBackdrop = null;
    var activeModalKeyHandler = null;

    function later(fn, delayMs) {
      var tid = setTimeout(function () {
        var idx = timers.indexOf(tid);
        if (idx !== -1) timers.splice(idx, 1);
        if (!destroyed) fn();
      }, delayMs);
      timers.push(tid);
      return tid;
    }

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'keepsakeEmbrace',
        'memory3',
        'memory1',
        'memory2',
        'memory4',
        'memory5',
        'memory6',
        'waxSeal'
      ]);
    }

    /* ----------------------------------------------------------------------
       Audio Unlock & 《星光生日夜曲》 Gentle Playback
       ---------------------------------------------------------------------- */
    var audioStartedInLite = false;

    function isMuted() {
      if (MB.audio && typeof MB.audio.isMuted === 'function') {
        try {
          return Boolean(MB.audio.isMuted());
        } catch (e) {}
      }
      return Boolean(st.muted);
    }

    function isPlaying() {
      if (MB.audio && typeof MB.audio.isPlaying === 'function') {
        try {
          return Boolean(MB.audio.isPlaying());
        } catch (e) {}
      }
      return Boolean(MB._audioUnlocked && !isMuted());
    }

    function getActiveTrackCnTitle() {
      var curId = (MB.state && MB.state.currentTrack) || 'birthday_nocturne';
      var list = (MB.audio && MB.audio.tracks) || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === curId) {
          return list[i].cnTitle || list[i].title;
        }
      }
      return '星光生日夜曲';
    }

    var musicPillBtn = null;
    var musicPillText = null;

    function syncMusicPillUI() {
      if (!musicPillBtn || !musicPillText) return;
      var unlocked = Boolean(MB._audioUnlocked || audioStartedInLite || isPlaying());
      var muted = isMuted();
      if (unlocked && !muted) {
        musicPillBtn.classList.add('is-playing');
        musicPillText.textContent = '🎵 正在为你演奏《' + getActiveTrackCnTitle() + '》';
      } else if (muted) {
        musicPillBtn.classList.remove('is-playing');
        musicPillText.textContent = '🔇 音乐已静音 · 点此开启《星光生日夜曲》';
      } else {
        musicPillBtn.classList.remove('is-playing');
        musicPillText.textContent = '🎵 点此开启生日八音盒《星光生日夜曲》';
      }
    }

    function unlockAndPlayNocturne(forceUnmute) {
      if (destroyed) return;
      if (forceUnmute && isMuted() && MB.audio && typeof MB.audio.toggleMute === 'function') {
        try {
          MB.audio.toggleMute();
        } catch (e) {}
      }

      var wasStarted = audioStartedInLite;
      audioStartedInLite = true;
      MB._audioUnlocked = true;
      st.currentTrack = 'birthday_nocturne';
      saveState();

      var p = null;
      if (MB.audio && typeof MB.audio.unlock === 'function') {
        try {
          p = MB.audio.unlock();
        } catch (e) {}
      }

      var startPlay = function () {
        if (destroyed) return;
        if (!isMuted() && MB.audio && typeof MB.audio.playTrack === 'function') {
          if (!wasStarted || !isPlaying() || st.currentTrack !== 'birthday_nocturne') {
            try {
              MB.audio.playTrack('birthday_nocturne', 700);
            } catch (e) {}
          }
        }
        syncMusicPillUI();
      };

      if (p && typeof p.then === 'function') {
        p.then(startPlay, startPlay);
      } else {
        startPlay();
      }
      syncMusicPillUI();
    }

    // If audio was already unlocked earlier in this session, smoothly cue birthday_nocturne
    if (MB._audioUnlocked && !isMuted()) {
      audioStartedInLite = true;
      st.currentTrack = 'birthday_nocturne';
      saveState();
      if (MB.audio && typeof MB.audio.playTrack === 'function') {
        try {
          MB.audio.playTrack('birthday_nocturne', 700);
        } catch (e) {}
      }
    }

    var firstPointerHandler = function () {
      removeFirstPointerListener();
      if (!audioStartedInLite) {
        unlockAndPlayNocturne(false);
      }
    };

    function removeFirstPointerListener() {
      if (firstPointerHandler && typeof globalRoot.removeEventListener === 'function') {
        globalRoot.removeEventListener('pointerdown', firstPointerHandler, true);
        firstPointerHandler = null;
      }
    }

    if (!audioStartedInLite && typeof globalRoot.addEventListener === 'function') {
      globalRoot.addEventListener('pointerdown', firstPointerHandler, true);
    }

    var onTrackChange = function () {
      syncMusicPillUI();
    };
    if (typeof globalRoot.addEventListener === 'function') {
      globalRoot.addEventListener('mb:trackchange', onTrackChange);
    }

    /* ----------------------------------------------------------------------
       Modal Helper (Zoom Lightbox & Share Link Customizer)
       ---------------------------------------------------------------------- */
    function closeActiveModal() {
      if (activeModalKeyHandler && typeof globalRoot.removeEventListener === 'function') {
        globalRoot.removeEventListener('keydown', activeModalKeyHandler);
        activeModalKeyHandler = null;
      }
      if (activeModalBackdrop && activeModalBackdrop.parentNode) {
        activeModalBackdrop.parentNode.removeChild(activeModalBackdrop);
      }
      activeModalBackdrop = null;
    }

    function mountModal(dialogEl, onKeyDownExtra) {
      closeActiveModal();
      if (typeof document === 'undefined' || !document.body) return;

      var backdrop = document.createElement('div');
      backdrop.className = 'mb-modal-backdrop';
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) {
          sfx('tap');
          closeActiveModal();
        }
      });

      backdrop.appendChild(dialogEl);
      document.body.appendChild(backdrop);
      activeModalBackdrop = backdrop;

      activeModalKeyHandler = function (ev) {
        if (!ev) return;
        if (ev.key === 'Escape') {
          closeActiveModal();
        } else if (typeof onKeyDownExtra === 'function') {
          onKeyDownExtra(ev);
        }
      };
      if (typeof globalRoot.addEventListener === 'function') {
        globalRoot.addEventListener('keydown', activeModalKeyHandler);
      }
    }

    /* ----------------------------------------------------------------------
       Build DOM Structure: Luxury Editorial Single-Spread Keepsake Card
       ---------------------------------------------------------------------- */
    var slides = buildGallerySlides();
    var currentSlide = 0;

    var sceneRoot = document.createElement('div');
    sceneRoot.className = 'mb-lite-scene';

    var spread = document.createElement('article');
    spread.className = 'mb-lite-spread';
    spread.setAttribute('aria-label', '小羽献给妈妈的生日贺卡');

    /* ==================== LEFT / TOP: HERO PAINTING STAGE ==================== */
    var galleryCol = document.createElement('section');
    galleryCol.className = 'mb-lite-gallery-col';

    var galleryInner = document.createElement('div');
    galleryInner.className = 'mb-lite-gallery-inner';

    var stageTopline = document.createElement('div');
    stageTopline.className = 'mb-lite-stage-topline';

    var museumKicker = document.createElement('span');
    museumKicker.className = 'mb-lite-museum-kicker';

    var zoomHintBtn = document.createElement('button');
    zoomHintBtn.type = 'button';
    zoomHintBtn.className = 'mb-lite-zoom-hint';
    zoomHintBtn.textContent = '🔍 轻点画作全屏放大';
    zoomHintBtn.addEventListener('click', function () {
      sfx('tap');
      openZoomModal(currentSlide);
    });

    stageTopline.appendChild(museumKicker);
    stageTopline.appendChild(zoomHintBtn);

    var matFrame = document.createElement('div');
    matFrame.className = 'mb-lite-mat-frame';
    matFrame.setAttribute('role', 'button');
    matFrame.setAttribute('tabindex', '0');
    matFrame.setAttribute('aria-label', '轻点放大查看手绘母女画作，左右滑动切换');

    var artViewport = document.createElement('div');
    artViewport.className = 'mb-lite-art-viewport';

    var heroImg = document.createElement('img');
    heroImg.className = 'mb-lite-hero-img';
    heroImg.decoding = 'async';
    artViewport.appendChild(heroImg);
    matFrame.appendChild(artViewport);

    var captionBox = document.createElement('div');
    captionBox.className = 'mb-lite-art-caption-box';
    var artTitle = document.createElement('h2');
    artTitle.className = 'mb-lite-art-title';
    var artCaption = document.createElement('p');
    artCaption.className = 'mb-lite-art-caption';
    captionBox.appendChild(artTitle);
    captionBox.appendChild(artCaption);

    // Prominent Quick-Switch Pills
    var quickPills = document.createElement('div');
    quickPills.className = 'mb-lite-quick-pills';

    var pillEmbrace = document.createElement('button');
    pillEmbrace.type = 'button';
    pillEmbrace.className = 'mb-lite-pill-btn';
    pillEmbrace.textContent = '🌸 生日拥抱主画';
    pillEmbrace.addEventListener('click', function () {
      goToSlide(0, true);
    });

    var pillTower = document.createElement('button');
    pillTower.type = 'button';
    pillTower.className = 'mb-lite-pill-btn';
    pillTower.textContent = '✨ 玻璃塔牵手漫画';
    pillTower.addEventListener('click', function () {
      goToSlide(1, true);
    });

    var pillNext = document.createElement('button');
    pillNext.type = 'button';
    pillNext.className = 'mb-lite-pill-btn is-next';
    pillNext.addEventListener('click', function () {
      goToSlide((currentSlide + 1) % slides.length, true);
    });

    quickPills.appendChild(pillEmbrace);
    quickPills.appendChild(pillTower);
    quickPills.appendChild(pillNext);

    // Mini 7-Painting Thumbnail Strip
    var thumbsStrip = document.createElement('div');
    thumbsStrip.className = 'mb-lite-thumbs';
    var thumbButtons = [];

    for (var s = 0; s < slides.length; s++) {
      (function (slideIdx) {
        var tBtn = document.createElement('button');
        tBtn.type = 'button';
        tBtn.className = 'mb-lite-thumb-btn';
        tBtn.setAttribute('aria-label', '查看第 ' + (slideIdx + 1) + ' 幅：' + slides[slideIdx].title);

        var tImg = document.createElement('img');
        tImg.src = slides[slideIdx].src;
        tImg.alt = slides[slideIdx].title;
        tImg.decoding = 'async';
        tBtn.appendChild(tImg);

        tBtn.addEventListener('click', function () {
          goToSlide(slideIdx, true);
        });

        thumbButtons.push(tBtn);
        thumbsStrip.appendChild(tBtn);
      })(s);
    }

    function syncSlideUI(animate) {
      var cur = slides[currentSlide] || slides[0];
      museumKicker.textContent = '✦ ' + cur.badge;
      artTitle.textContent = cur.title;
      artCaption.textContent = cur.caption;

      pillEmbrace.classList.toggle('is-active', currentSlide === 0);
      pillTower.classList.toggle('is-active', currentSlide === 1);
      pillNext.textContent = '📖 下一幅 (' + (currentSlide + 1) + '/' + slides.length + ') →';

      for (var i = 0; i < thumbButtons.length; i++) {
        thumbButtons[i].classList.toggle('is-active', i === currentSlide);
      }

      if (animate) {
        heroImg.classList.add('is-switching');
        later(function () {
          heroImg.src = cur.src;
          heroImg.alt = cur.title;
          heroImg.classList.remove('is-switching');
        }, 90);
      } else {
        heroImg.src = cur.src;
        heroImg.alt = cur.title;
      }
    }

    function goToSlide(targetIdx, withSound) {
      var nextIdx = ((targetIdx % slides.length) + slides.length) % slides.length;
      if (nextIdx === currentSlide) {
        if (withSound) sfx('tap');
        return;
      }
      currentSlide = nextIdx;
      if (withSound) sfx('cardFlip');
      syncSlideUI(true);
    }

    // Swipe-left / Swipe-right & Tap-to-Zoom on Hero Painting Mat Frame
    var swipeStart = null;
    matFrame.addEventListener('pointerdown', function (ev) {
      if (!ev) return;
      swipeStart = {
        x: ev.clientX || 0,
        y: ev.clientY || 0,
        id: ev.pointerId
      };
    });

    matFrame.addEventListener('pointerup', function (ev) {
      if (!swipeStart || !ev) return;
      var dx = (ev.clientX || 0) - swipeStart.x;
      var dy = (ev.clientY || 0) - swipeStart.y;
      swipeStart = null;

      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
          goToSlide(currentSlide + 1, true);
        } else {
          goToSlide(currentSlide - 1, true);
        }
      } else if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
        sfx('tap');
        openZoomModal(currentSlide);
      }
    });

    matFrame.addEventListener('pointercancel', function () {
      swipeStart = null;
    });

    matFrame.addEventListener('keydown', function (ev) {
      if (!ev) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        sfx('tap');
        openZoomModal(currentSlide);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        goToSlide(currentSlide + 1, true);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        goToSlide(currentSlide - 1, true);
      }
    });

    syncSlideUI(false);

    galleryInner.appendChild(stageTopline);
    galleryInner.appendChild(matFrame);
    galleryInner.appendChild(captionBox);
    galleryInner.appendChild(quickPills);
    galleryInner.appendChild(thumbsStrip);
    galleryCol.appendChild(galleryInner);

    /* ==================== FULL-SCREEN ZOOM MODAL ==================== */
    function openZoomModal(startIdx) {
      var modalIdx = typeof startIdx === 'number' ? startIdx : currentSlide;

      var dialog = document.createElement('div');
      dialog.className = 'mb-lite-zoom-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');

      var mKicker = document.createElement('div');
      mKicker.className = 'mb-kicker';
      mKicker.style.color = 'var(--champagne, #e3bc72)';

      var mTitle = document.createElement('h3');
      mTitle.className = 'mb-serif-title';
      mTitle.style.color = '#fff9ef';
      mTitle.style.margin = '4px 0 8px';
      mTitle.style.fontSize = '1.22rem';

      var imgWrap = document.createElement('div');
      imgWrap.className = 'mb-lite-zoom-img-wrap';
      var zImg = document.createElement('img');
      zImg.className = 'mb-lite-zoom-img';
      imgWrap.appendChild(zImg);

      var mCap = document.createElement('p');
      mCap.style.margin = '8px auto 4px';
      mCap.style.maxWidth = '560px';
      mCap.style.fontSize = '0.9rem';
      mCap.style.color = 'rgba(253, 246, 233, 0.9)';

      function renderZoomSlide() {
        var item = slides[modalIdx] || slides[0];
        mKicker.textContent = '✦ ' + item.badge;
        mTitle.textContent = item.title;
        zImg.src = item.src;
        zImg.alt = item.title;
        mCap.textContent = item.caption;
      }

      function stepZoom(delta) {
        modalIdx = ((modalIdx + delta) % slides.length + slides.length) % slides.length;
        currentSlide = modalIdx;
        sfx('cardFlip');
        renderZoomSlide();
        syncSlideUI(false);
      }

      // Swipe support inside zoom modal too
      var zSwipe = null;
      imgWrap.addEventListener('pointerdown', function (ev) {
        if (!ev) return;
        zSwipe = { x: ev.clientX || 0, y: ev.clientY || 0 };
      });
      imgWrap.addEventListener('pointerup', function (ev) {
        if (!zSwipe || !ev) return;
        var dx = (ev.clientX || 0) - zSwipe.x;
        var dy = (ev.clientY || 0) - zSwipe.y;
        zSwipe = null;
        if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepZoom(dx < 0 ? 1 : -1);
        }
      });

      var navRow = document.createElement('div');
      navRow.className = 'mb-lite-zoom-nav';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'mb-btn mb-btn-ghost';
      prevBtn.style.minHeight = '42px';
      prevBtn.style.padding = '7px 16px';
      prevBtn.textContent = '← 上一幅';
      prevBtn.addEventListener('click', function () {
        stepZoom(-1);
      });

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'mb-btn mb-btn-camellia';
      nextBtn.style.minHeight = '42px';
      nextBtn.style.padding = '7px 18px';
      nextBtn.textContent = '下一幅画作 →';
      nextBtn.addEventListener('click', function () {
        stepZoom(1);
      });

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mb-btn mb-btn-gold';
      closeBtn.style.minHeight = '42px';
      closeBtn.style.padding = '7px 18px';
      closeBtn.textContent = '珍藏收好 ✨';
      closeBtn.addEventListener('click', function () {
        sfx('tap');
        closeActiveModal();
      });

      navRow.appendChild(prevBtn);
      navRow.appendChild(nextBtn);
      navRow.appendChild(closeBtn);

      renderZoomSlide();
      dialog.appendChild(mKicker);
      dialog.appendChild(mTitle);
      dialog.appendChild(imgWrap);
      dialog.appendChild(mCap);
      dialog.appendChild(navRow);

      mountModal(dialog, function (ev) {
        if (ev.key === 'ArrowRight') stepZoom(1);
        else if (ev.key === 'ArrowLeft') stepZoom(-1);
      });
    }

    /* ==================== RIGHT / BOTTOM: LETTER, WISH & VOUCHERS ==================== */
    var storyCol = document.createElement('section');
    storyCol.className = 'mb-lite-story-col';

    var storyInner = document.createElement('div');
    storyInner.className = 'mb-lite-story-inner';

    var topGroup = document.createElement('div');
    topGroup.style.display = 'flex';
    topGroup.style.flexDirection = 'column';
    topGroup.style.gap = '11px';

    // 1. Subtle Music Box Pill
    var musicRow = document.createElement('div');
    musicRow.className = 'mb-lite-music-row';

    musicPillBtn = document.createElement('button');
    musicPillBtn.type = 'button';
    musicPillBtn.className = 'mb-lite-music-pill';

    var musicDot = document.createElement('span');
    musicDot.className = 'mb-lite-music-dot';
    musicPillText = document.createElement('span');

    musicPillBtn.appendChild(musicDot);
    musicPillBtn.appendChild(musicPillText);
    musicPillBtn.addEventListener('click', function () {
      if (!audioStartedInLite || isMuted() || !isPlaying()) {
        unlockAndPlayNocturne(true);
        sfx('tap');
        toast('🎵 生日八音盒已开启，正在演奏《星光生日夜曲》 ✨', 2100);
      } else if (MB.audio && typeof MB.audio.nextTrack === 'function') {
        sfx('tap');
        MB.audio.nextTrack();
        syncMusicPillUI();
        toast('🎵 已切换沙龙曲目：《' + getActiveTrackCnTitle() + '》', 2000);
      }
    });

    syncMusicPillUI();
    musicRow.appendChild(musicPillBtn);

    // 2. Xiaoyu's Concise Letter
    var letterCard = document.createElement('div');
    letterCard.className = 'mb-lite-letter';

    var sealImg = document.createElement('img');
    sealImg.className = 'mb-lite-letter-seal';
    sealImg.src = assetUrl('waxSeal', 'assets/wax-seal.png');
    sealImg.alt = '';
    sealImg.decoding = 'async';

    var salutationEl = document.createElement('h1');
    salutationEl.className = 'mb-lite-salutation';

    var letterBody = document.createElement('div');
    letterBody.className = 'mb-lite-letter-body';

    var p1 = document.createElement('p');
    p1.textContent =
      '生日快乐呀！小羽把沾着晨露的山茶花、星光下叮咚流淌的钢琴夜曲，还有我们紧紧拥抱、牵着手看风景的温暖画面，统统装进这张贺卡里送给你。';

    var p2 = document.createElement('p');
    p2.textContent =
      '在新的一岁里，愿你不只是小羽的超人妈妈，更要每天都做明媚自在、无忧无虑的自己——岁岁常欢愉，万事皆顺遂，每一天都被小羽稳稳地宠爱着！';

    var customNoteEl = document.createElement('div');
    customNoteEl.className = 'mb-lite-custom-note';

    var signoffEl = document.createElement('div');
    signoffEl.className = 'mb-lite-signoff';

    function renderLetterDynamicText() {
      var curSt = ensureState();
      salutationEl.textContent = formatSalutation(curSt.recipient);
      var note = (curSt.customNote || '').trim();
      if (note) {
        customNoteEl.hidden = false;
        customNoteEl.textContent = '✦ ' + note;
      } else {
        customNoteEl.hidden = true;
        customNoteEl.textContent = '';
      }
      signoffEl.textContent = (curSt.sender || '永远爱你的小羽').trim();
    }

    renderLetterDynamicText();

    letterBody.appendChild(p1);
    letterBody.appendChild(p2);
    letterBody.appendChild(customNoteEl);

    letterCard.appendChild(sealImg);
    letterCard.appendChild(salutationEl);
    letterCard.appendChild(letterBody);
    letterCard.appendChild(signoffEl);

    // 3. 1-Tap Inline Candle Wish Ceremony
    var wishBar = document.createElement('button');
    wishBar.type = 'button';
    wishBar.className = 'mb-lite-wish-bar' + (st.candlesBlown ? ' is-blown' : '');

    var candleStage = document.createElement('div');
    candleStage.className = 'mb-lite-candle-stage';
    candleStage.setAttribute('aria-hidden', 'true');

    var flameWrap = document.createElement('div');
    flameWrap.className = 'mb-lite-flame-wrap';
    var flameHalo = document.createElement('div');
    flameHalo.className = 'mb-lite-flame-halo';
    var flameCore = document.createElement('div');
    flameCore.className = 'mb-lite-flame';
    flameWrap.appendChild(flameHalo);
    flameWrap.appendChild(flameCore);

    var wick = document.createElement('div');
    wick.className = 'mb-lite-wick';
    var pillar = document.createElement('div');
    pillar.className = 'mb-lite-pillar';

    candleStage.appendChild(flameWrap);
    candleStage.appendChild(wick);
    candleStage.appendChild(pillar);

    var wishCopy = document.createElement('div');
    wishCopy.className = 'mb-lite-wish-copy';
    var wishMain = document.createElement('div');
    wishMain.className = 'mb-lite-wish-main';
    var wishSub = document.createElement('div');
    wishSub.className = 'mb-lite-wish-sub';
    wishCopy.appendChild(wishMain);
    wishCopy.appendChild(wishSub);

    function syncWishBarUI() {
      var blown = Boolean(st.candlesBlown);
      wishBar.classList.toggle('is-blown', blown);
      if (blown) {
        wishMain.textContent = '✨ 生日快乐！愿妈妈岁岁常欢愉，永远明媚自在 ✨';
        wishSub.textContent = '心愿已随星光升起 · 再轻点一次可重新点亮许愿蜡烛';
      } else {
        wishMain.textContent = '🕯️ 闭上眼睛许个愿 · 轻点吹灭生日蜡烛 ✨';
        wishSub.textContent = '小羽已经为妈妈点亮了 18 岁金色许愿烛光';
      }
    }

    function spawnSmokeWisps() {
      var offsets = ['-10px', '9px', '-6px'];
      for (var i = 0; i < offsets.length; i++) {
        (function (sx, delay) {
          later(function () {
            var wisp = document.createElement('span');
            wisp.className = 'mb-lite-smoke';
            wisp.style.setProperty('--sx', sx);
            candleStage.appendChild(wisp);
            later(function () {
              if (wisp.parentNode) wisp.parentNode.removeChild(wisp);
            }, 1450);
          }, delay);
        })(offsets[i], i * 140);
      }
    }

    wishBar.addEventListener('click', function (ev) {
      unlockAndPlayNocturne(false);
      if (!st.candlesBlown) {
        st.candlesBlown = true;
        saveState();
        syncWishBarUI();
        spawnSmokeWisps();
        sfx('candleBlow');
        later(function () {
          sfx('cheer');
        }, 240);

        if (typeof MB.shimmerBurst === 'function') {
          var burstOpts = { count: 48 };
          if (ev && typeof ev.clientX === 'number' && ev.clientX > 0) {
            burstOpts.x = ev.clientX;
            burstOpts.y = ev.clientY;
          } else if (typeof wishBar.getBoundingClientRect === 'function') {
            var r = wishBar.getBoundingClientRect();
            if (r && r.width > 0) {
              burstOpts.x = r.left + r.width * 0.5;
              burstOpts.y = r.top + r.height * 0.5;
            }
          }
          MB.shimmerBurst(burstOpts);
        }
        toast('🎂 生日快乐！妈妈许下的心愿一定会全部实现 ✨', 2600);
      } else {
        st.candlesBlown = false;
        saveState();
        sfx('tap');
        syncWishBarUI();
      }
    });

    syncWishBarUI();
    wishBar.appendChild(candleStage);
    wishBar.appendChild(wishCopy);

    // 4. Collapsible / Compact 4 Gold-Foiled Love Vouchers
    var vouchersBox = document.createElement('div');
    vouchersBox.className = 'mb-lite-vouchers';

    var vouchersHead = document.createElement('div');
    vouchersHead.className = 'mb-lite-vouchers-head';

    var vouchersTitle = document.createElement('h3');
    vouchersTitle.className = 'mb-lite-vouchers-title';
    vouchersTitle.textContent = '🎟️ 小羽的生日宠爱礼券';

    var vouchersMeta = document.createElement('div');
    vouchersMeta.className = 'mb-lite-vouchers-meta';

    var voucherCountPill = document.createElement('span');
    voucherCountPill.className = 'mb-lite-count-pill';

    var vouchersExpanded = true;
    var collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.className = 'mb-lite-collapse-btn';
    collapseBtn.textContent = '收起 ▴';

    var voucherGrid = document.createElement('div');
    voucherGrid.className = 'mb-lite-voucher-grid';

    collapseBtn.addEventListener('click', function () {
      vouchersExpanded = !vouchersExpanded;
      voucherGrid.hidden = !vouchersExpanded;
      collapseBtn.textContent = vouchersExpanded ? '收起 ▴' : '展开 ▾';
      sfx('tap');
    });

    function syncVoucherCount() {
      var count = 0;
      for (var i = 0; i < LOVE_VOUCHERS.length; i++) {
        if (st.redeemedVouchers[LOVE_VOUCHERS[i].id]) count += 1;
      }
      voucherCountPill.textContent = '已盖章 ' + count + ' / ' + LOVE_VOUCHERS.length;
    }

    for (var v = 0; v < LOVE_VOUCHERS.length; v++) {
      (function (vMeta) {
        var vBtn = document.createElement('button');
        vBtn.type = 'button';

        function renderVoucherBtn() {
          var redeemed = Boolean(st.redeemedVouchers[vMeta.id]);
          vBtn.className = 'mb-lite-voucher' + (redeemed ? ' is-redeemed' : '');
          vBtn.innerHTML = '';

          var vName = document.createElement('div');
          vName.className = 'mb-lite-voucher-name';
          vName.textContent = vMeta.icon + ' ' + vMeta.title;

          var vStatus = document.createElement('div');
          vStatus.className = 'mb-lite-voucher-status';
          vStatus.textContent = redeemed ? '✦ 已盖章生效 · 随时兑现' : '轻点盖章生效 →';

          vBtn.appendChild(vName);
          vBtn.appendChild(vStatus);
        }

        renderVoucherBtn();

        vBtn.addEventListener('click', function () {
          unlockAndPlayNocturne(false);
          var already = Boolean(st.redeemedVouchers[vMeta.id]);
          st.redeemedVouchers[vMeta.id] = true;
          saveState();
          sfx('voucherStamp');
          renderVoucherBtn();
          syncVoucherCount();
          toast(
            already
              ? ('✦ 「' + vMeta.title + '」已盖章生效，随时找小羽兑现哦 💕')
              : vMeta.toast,
            2300
          );
        });

        voucherGrid.appendChild(vBtn);
      })(LOVE_VOUCHERS[v]);
    }

    syncVoucherCount();

    vouchersMeta.appendChild(voucherCountPill);
    vouchersMeta.appendChild(collapseBtn);
    vouchersHead.appendChild(vouchersTitle);
    vouchersHead.appendChild(vouchersMeta);
    vouchersBox.appendChild(vouchersHead);
    vouchersBox.appendChild(voucherGrid);

    topGroup.appendChild(musicRow);
    topGroup.appendChild(letterCard);
    topGroup.appendChild(wishBar);
    topGroup.appendChild(vouchersBox);

    // 5. Clean Uncluttered Footer Bar
    var footerBar = document.createElement('div');
    footerBar.className = 'mb-lite-footer';

    var fullSalonBtn = document.createElement('button');
    fullSalonBtn.type = 'button';
    fullSalonBtn.className = 'mb-lite-salon-btn';
    fullSalonBtn.textContent = '🎠 玩完整互动沙龙版（插花 / 做蛋糕 / 八音盒）→';
    fullSalonBtn.addEventListener('click', function () {
      unlockAndPlayNocturne(false);
      sfx('tap');
      st.envelopeOpened = true;
      saveState();
      if (typeof MB.go === 'function') {
        MB.go('hub');
      }
    });

    var customizeBtn = document.createElement('button');
    customizeBtn.type = 'button';
    customizeBtn.className = 'mb-lite-custom-btn';
    customizeBtn.textContent = '✉️ 定制称呼/悄悄话链接';
    customizeBtn.addEventListener('click', function () {
      sfx('tap');
      openCustomizerModal();
    });

    footerBar.appendChild(fullSalonBtn);
    footerBar.appendChild(customizeBtn);

    storyInner.appendChild(topGroup);
    storyInner.appendChild(footerBar);
    storyCol.appendChild(storyInner);

    spread.appendChild(galleryCol);
    spread.appendChild(storyCol);
    sceneRoot.appendChild(spread);
    containerEl.appendChild(sceneRoot);

    /* ==================== SHARE LINK CUSTOMIZER MODAL ==================== */
    function openCustomizerModal() {
      var curSt = ensureState();
      var dialog = document.createElement('div');
      dialog.className = 'mb-card mb-lite-custom-dialog';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-label', '定制称呼与悄悄话链接');

      var kicker = document.createElement('div');
      kicker.className = 'mb-kicker';
      kicker.textContent = 'PERSONALIZED BIRTHDAY CARD LINK';

      var title = document.createElement('h3');
      title.className = 'mb-serif-title';
      title.style.margin = '4px 0 8px';
      title.style.fontSize = '1.15rem';
      title.textContent = '✉️ 定制称呼与专属悄悄话链接';

      var desc = document.createElement('p');
      desc.style.margin = '0 0 12px';
      desc.style.fontSize = '0.82rem';
      desc.style.color = 'var(--ink-soft, #6e615d)';
      desc.textContent = '定制对妈妈的称呼、落款署名或添加一句专属悄悄话，一键复制链接发给妈妈，打开即是这张极简主画生日贺卡。';

      function makeField(labelText, inputEl) {
        var wrap = document.createElement('div');
        wrap.className = 'mb-lite-field';
        var lbl = document.createElement('label');
        lbl.textContent = labelText;
        wrap.appendChild(lbl);
        wrap.appendChild(inputEl);
        return wrap;
      }

      var toInput = document.createElement('input');
      toInput.type = 'text';
      toInput.maxLength = 24;
      toInput.value = curSt.recipient || '最爱的妈妈';

      var fromInput = document.createElement('input');
      fromInput.type = 'text';
      fromInput.maxLength = 28;
      fromInput.value = curSt.sender || '永远爱你的小羽';

      var msgInput = document.createElement('textarea');
      msgInput.rows = 3;
      msgInput.maxLength = 140;
      msgInput.placeholder = '选填：写一句专属悄悄话（会醒目印在生日信中）';
      msgInput.value = curSt.customNote || '';

      var previewInput = document.createElement('input');
      previewInput.type = 'text';
      previewInput.readOnly = true;
      previewInput.style.fontSize = '12.5px';
      previewInput.style.background = 'var(--paper-warm, #f3eadc)';

      function computeShareUrl() {
        var base = 'https://rock3201-lok.github.io/mom-birthday/';
        if (typeof window !== 'undefined' && window.location) {
          if (window.location.origin && window.location.origin !== 'null') {
            base = window.location.origin + window.location.pathname;
          } else if (window.location.href) {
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

      function syncUrlPreview() {
        previewInput.value = computeShareUrl();
      }

      toInput.addEventListener('input', syncUrlPreview);
      fromInput.addEventListener('input', syncUrlPreview);
      msgInput.addEventListener('input', syncUrlPreview);
      syncUrlPreview();

      function applyChanges() {
        curSt.recipient = toInput.value.trim() || '最爱的妈妈';
        curSt.sender = fromInput.value.trim() || '永远爱你的小羽';
        curSt.customNote = msgInput.value.trim();
        saveState();
        renderLetterDynamicText();

        if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
          try {
            window.history.replaceState(null, '', computeShareUrl());
          } catch (e) {}
        }
      }

      var actions = document.createElement('div');
      actions.className = 'mb-lite-dialog-actions';

      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'mb-lite-custom-btn';
      cancelBtn.textContent = '关闭';
      cancelBtn.addEventListener('click', function () {
        sfx('tap');
        closeActiveModal();
      });

      var saveOnlyBtn = document.createElement('button');
      saveOnlyBtn.type = 'button';
      saveOnlyBtn.className = 'mb-lite-custom-btn';
      saveOnlyBtn.textContent = '💾 仅保存修改';
      saveOnlyBtn.addEventListener('click', function () {
        applyChanges();
        sfx('tap');
        toast('✨ 贺卡称呼与悄悄话已更新');
        closeActiveModal();
      });

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'mb-btn mb-btn-gold';
      copyBtn.style.minHeight = '44px';
      copyBtn.style.padding = '8px 18px';
      copyBtn.style.fontSize = '0.86rem';
      copyBtn.textContent = '📋 保存并复制分享链接';
      copyBtn.addEventListener('click', function () {
        var shareUrl = computeShareUrl();
        var copiedAsync = false;
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          copiedAsync = true;
          navigator.clipboard.writeText(shareUrl).catch(function () {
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
        applyChanges();
        sfx('charmAward');
        toast('📋 专属生日贺卡链接已复制！发给 ' + curSt.recipient + ' 即可直接欣赏主画 ✨', 2800);
        closeActiveModal();
      });

      actions.appendChild(cancelBtn);
      actions.appendChild(saveOnlyBtn);
      actions.appendChild(copyBtn);

      dialog.appendChild(kicker);
      dialog.appendChild(title);
      dialog.appendChild(desc);
      dialog.appendChild(makeField('对妈妈的称呼 (?to=)', toInput));
      dialog.appendChild(makeField('落款署名 (?from=)', fromInput));
      dialog.appendChild(makeField('专属悄悄话 (?msg=)', msgInput));
      dialog.appendChild(makeField('分享链接预览', previewInput));
      dialog.appendChild(actions);

      mountModal(dialog);
    }

    /* ----------------------------------------------------------------------
       Scene Cleanup
       ---------------------------------------------------------------------- */
    return function cleanupLiteScene() {
      destroyed = true;
      removeFirstPointerListener();
      if (onTrackChange && typeof globalRoot.removeEventListener === 'function') {
        globalRoot.removeEventListener('mb:trackchange', onTrackChange);
        onTrackChange = null;
      }
      for (var i = 0; i < timers.length; i++) {
        clearTimeout(timers[i]);
      }
      timers.length = 0;
      closeActiveModal();
    };
  };
})();
