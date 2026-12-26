/* ==========================================================================
   《小羽的秘密生日沙龙 · Jardin de Maman》
   Atelier 3: 星光琴房 · 小羽藏在琴键里的时光画廊 (js/scene-melody.js)
   ========================================================================== */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var MB = (root.MB = root.MB || {});
  MB.scenes = MB.scenes || {};

  var STYLE_ID = 'mb-melody-styles';
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  var TOTAL_FRAMES = 6;
  var NOTES_PER_FRAME = 2;
  var TARGET_NOTES = TOTAL_FRAMES * NOTES_PER_FRAME;

  // F-major / Happy Birthday music-box motif (all degrees 0..7)
  var BIRTHDAY_MOTIF = [
    0, 0, 1, 0, 3, 2,
    0, 0, 1, 0, 4, 3,
    0, 0, 7, 5, 3, 2, 1,
    5, 5, 4, 2, 4, 7
  ];

  var WHISPERS_BY_FRAME = [
    '轻触飘落的金色音符，或滑动象牙金八音盒，听小羽弹琴给妈妈听 ♪',
    '第一幅回忆点亮啦！妈妈做的早餐永远是世界上最香的味道 ☀️',
    '台灯下妈妈讲故事的温柔声音，小羽到现在都记得清清楚楚 📖',
    '晚霞里牵着妈妈的手散步，风都是甜甜的 🌸',
    '妈妈总是把家里变成漂亮的花园，眼睛里全是亮晶晶的星星 ✨',
    '雨天里永远向小羽倾斜的大伞，是小羽最安心的港湾 ☂️',
    '六幅母女时光全部点亮啦！以后换小羽来守护和宠爱妈妈 💛'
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
      id: 'm3',
      title: '晚霞微风里的牵手散步',
      caption: 'Golden Dusk Walk',
      xiaoyuLine: '牵着妈妈温暖的手慢慢走，连晚霞和微风好像都在偷偷羡慕小羽有这么好的妈妈。',
      src: 'assets/memory-3.jpg'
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
      '.mb-melody-scene {',
      '  max-width: 1180px;',
      '  margin: 0 auto;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '  padding-bottom: 18px;',
      '  animation: mbFadeUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;',
      '}',
      '.mb-melody-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 16px;',
      '  flex-wrap: wrap;',
      '  padding: 14px 20px;',
      '  border-radius: var(--radius-lg);',
      '  background: linear-gradient(135deg, rgba(35, 27, 50, 0.92) 0%, rgba(48, 36, 66, 0.88) 100%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.42);',
      '  box-shadow: var(--shadow-soft);',
      '  color: var(--paper);',
      '}',
      '.mb-melody-title-block {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 14px;',
      '  min-width: 0;',
      '}',
      '.mb-melody-emblem {',
      '  width: 54px;',
      '  height: 54px;',
      '  border-radius: 50%;',
      '  padding: 4px;',
      '  background: radial-gradient(circle, rgba(255, 249, 235, 0.22) 0%, rgba(227, 188, 114, 0.08) 100%);',
      '  border: 1.5px solid rgba(227, 188, 114, 0.55);',
      '  flex-shrink: 0;',
      '  box-shadow: 0 4px 14px rgba(10, 6, 18, 0.4);',
      '}',
      '.mb-melody-emblem img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '  display: block;',
      '}',
      '.mb-melody-header-kicker {',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-size: 0.7rem;',
      '  letter-spacing: 0.16em;',
      '  text-transform: uppercase;',
      '  color: var(--champagne);',
      '  font-weight: 700;',
      '}',
      '.mb-melody-header-title {',
      '  font-family: var(--font-serif);',
      '  font-size: clamp(1.18rem, 2.2vw, 1.48rem);',
      '  font-weight: 700;',
      '  color: #fffaf0;',
      '  margin: 2px 0;',
      '}',
      '.mb-melody-header-sub {',
      '  margin: 0;',
      '  font-size: 0.84rem;',
      '  color: rgba(251, 247, 240, 0.82);',
      '}',
      '.mb-melody-whisper-pill {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '  max-width: 430px;',
      '  padding: 8px 14px 8px 8px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 247, 240, 0.95);',
      '  border: 1.5px solid var(--gold-foil);',
      '  color: var(--ink);',
      '  box-shadow: 0 6px 18px rgba(12, 8, 22, 0.3);',
      '}',
      '.mb-melody-whisper-avatar {',
      '  width: 38px;',
      '  height: 38px;',
      '  border-radius: 50%;',
      '  overflow: hidden;',
      '  border: 1.5px solid var(--gold-foil);',
      '  background: var(--paper-warm);',
      '  flex-shrink: 0;',
      '}',
      '.mb-melody-whisper-avatar img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  object-position: center 18%;',
      '}',
      '.mb-melody-whisper-text {',
      '  font-size: 0.82rem;',
      '  font-weight: 600;',
      '  line-height: 1.38;',
      '  color: var(--ink);',
      '}',
      '.mb-melody-workspace {',
      '  display: grid;',
      '  grid-template-columns: minmax(360px, 46%) minmax(0, 54%);',
      '  gap: 18px;',
      '  align-items: start;',
      '}',
      '@media (max-width: 960px) {',
      '  .mb-melody-workspace {',
      '    grid-template-columns: 1fr;',
      '  }',
      '  .mb-melody-whisper-pill {',
      '    max-width: 100%;',
      '    border-radius: 16px;',
      '  }',
      '}',
      '.mb-melody-stage-panel {',
      '  position: sticky;',
      '  top: 4px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  padding: 14px;',
      '  border-radius: var(--radius-xl);',
      '  background: linear-gradient(180deg, #211a30 0%, #171222 100%);',
      '  border: 2px solid rgba(227, 188, 114, 0.52);',
      '  box-shadow:',
      '    inset 0 0 0 4px rgba(23, 18, 34, 0.92),',
      '    inset 0 0 0 5px rgba(227, 188, 114, 0.28),',
      '    var(--shadow-card);',
      '}',
      '@media (max-width: 960px) {',
      '  .mb-melody-stage-panel {',
      '    position: relative;',
      '    top: 0;',
      '  }',
      '}',
      '.mb-melody-skylight-wrap {',
      '  position: relative;',
      '  width: 100%;',
      '  height: clamp(320px, 48dvh, 430px);',
      '  border-radius: 20px 20px 16px 16px;',
      '  overflow: hidden;',
      '  background: #140f1f;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.42);',
      '  box-shadow: inset 0 0 38px rgba(8, 5, 15, 0.72);',
      '}',
      '@media (max-width: 960px) {',
      '  .mb-melody-skylight-wrap {',
      '    height: clamp(290px, 38dvh, 370px);',
      '  }',
      '}',
      '.mb-melody-canvas {',
      '  display: block;',
      '  width: 100%;',
      '  height: 100%;',
      '  touch-action: none;',
      '  cursor: pointer;',
      '}',
      '.mb-melody-hud {',
      '  position: absolute;',
      '  top: 10px;',
      '  left: 10px;',
      '  right: 10px;',
      '  z-index: 4;',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  pointer-events: none;',
      '}',
      '.mb-melody-hud-pill {',
      '  display: inline-flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '  padding: 7px 12px;',
      '  border-radius: 14px;',
      '  background: rgba(20, 15, 30, 0.78);',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  border: 1px solid rgba(227, 188, 114, 0.42);',
      '  color: #fffaf0;',
      '  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.32);',
      '}',
      '.mb-melody-hud-count {',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.02em;',
      '  color: #fff8ea;',
      '}',
      '.mb-melody-hud-stars {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '}',
      '.mb-melody-star-pip {',
      '  width: 13px;',
      '  height: 13px;',
      '  font-size: 0.72rem;',
      '  line-height: 1;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  color: rgba(227, 188, 114, 0.28);',
      '  transition: color 0.28s ease, transform 0.28s ease, text-shadow 0.28s ease;',
      '}',
      '.mb-melody-star-pip.is-lit {',
      '  color: var(--champagne);',
      '  transform: scale(1.2);',
      '  text-shadow: 0 0 8px rgba(227, 188, 114, 0.85);',
      '}',
      '.mb-melody-quick-btn {',
      '  pointer-events: auto;',
      '  min-height: 38px;',
      '  padding: 6px 13px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(227, 188, 114, 0.48);',
      '  background: rgba(26, 20, 39, 0.78);',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  color: #f9e6b8;',
      '  font-size: 0.76rem;',
      '  font-weight: 600;',
      '  letter-spacing: 0.02em;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);',
      '  transition: background 0.18s ease, transform 0.14s ease, border-color 0.18s ease;',
      '}',
      '.mb-melody-quick-btn:hover {',
      '  background: rgba(227, 188, 114, 0.22);',
      '  border-color: var(--champagne);',
      '}',
      '.mb-melody-quick-btn:active {',
      '  transform: scale(0.96);',
      '}',
      '.mb-melody-keystrip {',
      '  display: grid;',
      '  grid-template-columns: repeat(12, minmax(0, 1fr));',
      '  gap: 4px;',
      '  padding: 6px 8px;',
      '  border-radius: 12px;',
      '  background: rgba(15, 11, 23, 0.75);',
      '  border: 1px solid rgba(227, 188, 114, 0.26);',
      '}',
      '.mb-melody-key {',
      '  position: relative;',
      '  height: 30px;',
      '  border-radius: 3px 3px 6px 6px;',
      '  border: 1px solid rgba(200, 155, 72, 0.34);',
      '  background: linear-gradient(180deg, rgba(251, 247, 240, 0.22) 0%, rgba(235, 222, 200, 0.14) 100%);',
      '  cursor: pointer;',
      '  padding: 0;',
      '  touch-action: manipulation;',
      '  transition: all 0.22s ease;',
      '}',
      '.mb-melody-key.is-played {',
      '  background: linear-gradient(180deg, #fffdf6 0%, #f4dfb4 62%, #dfb668 100%);',
      '  border-color: var(--champagne);',
      '  box-shadow: 0 0 10px rgba(227, 188, 114, 0.45), 0 2px 0 var(--gold-deep);',
      '}',
      '.mb-melody-key:active {',
      '  transform: translateY(2px);',
      '}',
      '.mb-melody-stage-caption {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 0 4px;',
      '  font-size: 0.76rem;',
      '  color: rgba(251, 247, 240, 0.72);',
      '}',
      '.mb-melody-gallery-panel {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '}',
      '.mb-melody-gallery-bar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '  padding: 12px 16px;',
      '  border-radius: var(--radius-md);',
      '  background: linear-gradient(180deg, var(--paper) 0%, var(--paper-warm) 100%);',
      '  border: 1.5px solid var(--paper-line);',
      '  box-shadow: inset 0 0 0 3px var(--paper), inset 0 0 0 4px rgba(200, 155, 72, 0.36), var(--shadow-soft);',
      '}',
      '.mb-melody-gallery-heading {',
      '  font-family: var(--font-serif);',
      '  font-size: 1.04rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  margin: 0;',
      '}',
      '.mb-melody-gallery-hint {',
      '  font-size: 0.78rem;',
      '  color: var(--ink-soft);',
      '  font-weight: 600;',
      '}',
      '.mb-melody-complete-banner {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  text-align: center;',
      '  gap: 10px;',
      '  padding: 18px 20px;',
      '  border-radius: var(--radius-lg);',
      '  background:',
      '    radial-gradient(circle at 50% 0%, rgba(255, 252, 242, 0.94) 0%, transparent 65%),',
      '    linear-gradient(135deg, #fdf8ee 0%, #f3e3c6 100%);',
      '  border: 2px solid var(--gold-foil);',
      '  box-shadow:',
      '    0 0 28px rgba(227, 188, 114, 0.38),',
      '    inset 0 0 0 4px #fffdf8,',
      '    inset 0 0 0 5px rgba(200, 155, 72, 0.45),',
      '    var(--shadow-card);',
      '  animation: mbMelodyBloom 0.55s cubic-bezier(0.2, 0.9, 0.28, 1.12) both;',
      '}',
      '.mb-melody-complete-title {',
      '  font-family: var(--font-serif);',
      '  font-size: 1.08rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  margin: 0;',
      '}',
      '.mb-melody-complete-sub {',
      '  font-size: 0.85rem;',
      '  color: var(--ink-soft);',
      '  margin: 0;',
      '}',
      '.mb-melody-award-btn {',
      '  width: 100%;',
      '  max-width: 440px;',
      '  font-size: 0.98rem;',
      '  box-shadow:',
      '    0 3px 0 var(--gold-deep),',
      '    0 0 22px rgba(227, 188, 114, 0.58),',
      '    0 10px 22px rgba(150, 110, 38, 0.36);',
      '  animation: mbMelodyGoldPulse 2.4s ease-in-out infinite;',
      '}',
      '@keyframes mbMelodyGoldPulse {',
      '  0%, 100% { filter: brightness(1); }',
      '  50% { filter: brightness(1.06); }',
      '}',
      '.mb-melody-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 14px;',
      '}',
      '@media (max-width: 560px) {',
      '  .mb-melody-grid {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}',
      '.mb-memory-card {',
      '  position: relative;',
      '  display: flex;',
      '  flex-direction: column;',
      '  border-radius: 18px;',
      '  overflow: hidden;',
      '  padding: 11px;',
      '  text-align: left;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.42);',
      '  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.25s ease;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.mb-memory-card.is-locked {',
      '  background: linear-gradient(155deg, rgba(36, 28, 52, 0.94) 0%, rgba(24, 19, 36, 0.96) 100%);',
      '  color: rgba(251, 247, 240, 0.85);',
      '  box-shadow: inset 0 0 0 3px rgba(25, 20, 37, 0.9), inset 0 0 0 4px rgba(227, 188, 114, 0.22), var(--shadow-soft);',
      '}',
      '.mb-memory-card.is-unlocked {',
      '  background: linear-gradient(180deg, #fffdf9 0%, var(--paper-warm) 100%);',
      '  color: var(--ink);',
      '  border-color: var(--gold-foil);',
      '  box-shadow:',
      '    inset 0 0 0 3px #fffdf9,',
      '    inset 0 0 0 4px rgba(200, 155, 72, 0.42),',
      '    var(--shadow-card);',
      '}',
      '.mb-memory-card.is-unlocked:hover {',
      '  transform: translateY(-3px);',
      '}',
      '.mb-memory-card.just-bloomed {',
      '  animation: mbMelodyBloom 0.62s cubic-bezier(0.2, 0.9, 0.28, 1.14) both;',
      '}',
      '.mb-memory-card.just-bloomed::after {',
      '  content: "";',
      '  position: absolute;',
      '  inset: 0;',
      '  background: linear-gradient(115deg, transparent 15%, rgba(255, 244, 206, 0.78) 48%, transparent 82%);',
      '  transform: translateX(-120%);',
      '  animation: mbMelodySheen 0.95s ease-out forwards;',
      '  pointer-events: none;',
      '}',
      '@keyframes mbMelodyBloom {',
      '  0% { opacity: 0.45; transform: scale(0.93) translateY(8px); }',
      '  100% { opacity: 1; transform: scale(1) translateY(0); }',
      '}',
      '@keyframes mbMelodySheen {',
      '  from { transform: translateX(-115%); }',
      '  to { transform: translateX(125%); }',
      '}',
      '.mb-memory-frame {',
      '  position: relative;',
      '  width: 100%;',
      '  aspect-ratio: 405 / 330;',
      '  border-radius: 12px;',
      '  overflow: hidden;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.55);',
      '  background: #231c33;',
      '}',
      '.mb-memory-frame img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '  transition: transform 0.35s ease;',
      '}',
      '.mb-memory-card.is-unlocked:hover .mb-memory-frame img {',
      '  transform: scale(1.03);',
      '}',
      '.mb-memory-veil {',
      '  position: absolute;',
      '  inset: 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  padding: 14px;',
      '  text-align: center;',
      '  background:',
      '    radial-gradient(circle at 50% 38%, rgba(227, 188, 114, 0.18) 0%, transparent 64%),',
      '    linear-gradient(160deg, #2d2342 0%, #1b1529 100%);',
      '}',
      '.mb-memory-monogram {',
      '  width: 52px;',
      '  height: 52px;',
      '  border-radius: 50%;',
      '  border: 1.5px solid rgba(227, 188, 114, 0.52);',
      '  background: rgba(251, 247, 240, 0.06);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-size: 1rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.08em;',
      '  color: var(--champagne);',
      '  box-shadow: 0 0 18px rgba(227, 188, 114, 0.18);',
      '}',
      '.mb-memory-veil-label {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.86rem;',
      '  font-weight: 700;',
      '  color: #f7ead1;',
      '  letter-spacing: 0.03em;',
      '}',
      '.mb-memory-veil-sub {',
      '  font-size: 0.73rem;',
      '  color: rgba(251, 247, 240, 0.62);',
      '}',
      '.mb-memory-zoom-tag {',
      '  position: absolute;',
      '  right: 8px;',
      '  bottom: 8px;',
      '  padding: 3px 9px;',
      '  border-radius: 999px;',
      '  background: rgba(24, 18, 34, 0.72);',
      '  border: 1px solid rgba(227, 188, 114, 0.52);',
      '  color: #fff8ea;',
      '  font-size: 0.68rem;',
      '  font-weight: 600;',
      '}',
      '.mb-memory-body {',
      '  padding: 10px 4px 2px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '}',
      '.mb-memory-meta-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 6px;',
      '}',
      '.mb-memory-roman {',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-size: 0.68rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.14em;',
      '  text-transform: uppercase;',
      '  color: var(--gold-deep);',
      '}',
      '.mb-memory-locked-foot {',
      '  padding: 10px 4px 2px;',
      '  font-size: 0.76rem;',
      '  color: rgba(251, 247, 240, 0.62);',
      '  text-align: center;',
      '}',
      '.mb-memory-title {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.98rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  margin: 0;',
      '}',
      '.mb-memory-line {',
      '  margin: 2px 0 0;',
      '  font-size: 0.8rem;',
      '  line-height: 1.48;',
      '  color: var(--ink-soft);',
      '}',
      '.mb-melody-lightbox {',
      '  width: min(580px, 100%);',
      '  max-height: calc(100dvh - 36px);',
      '  overflow-y: auto;',
      '  padding: 22px 22px 20px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '  animation: mbPopIn 0.32s cubic-bezier(0.2, 0.9, 0.28, 1.12) both;',
      '}',
      '.mb-melody-lb-art {',
      '  width: 100%;',
      '  aspect-ratio: 405 / 330;',
      '  border-radius: 16px;',
      '  overflow: hidden;',
      '  border: 2px solid var(--gold-foil);',
      '  background: var(--paper-cream);',
      '  box-shadow: 0 12px 28px rgba(32, 20, 14, 0.2);',
      '}',
      '.mb-melody-lb-art img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '}',
      '.mb-melody-lb-note {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  gap: 12px;',
      '  padding: 13px 15px;',
      '  border-radius: 14px;',
      '  background: rgba(243, 234, 220, 0.78);',
      '  border: 1px solid rgba(200, 155, 72, 0.42);',
      '}',
      '.mb-melody-lb-note img {',
      '  width: 44px;',
      '  height: 44px;',
      '  border-radius: 50%;',
      '  object-fit: cover;',
      '  object-position: center 18%;',
      '  border: 1.5px solid var(--gold-foil);',
      '  background: #fffdf8;',
      '  flex-shrink: 0;',
      '}',
      '.mb-melody-lb-actions {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: flex-end;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function playSfx(name, param) {
    if (MB.audio && typeof MB.audio.sfx === 'function') {
      MB.audio.sfx(name, param);
    }
  }

  function drawFourPointStar(ctx, x, y, outerR, innerR) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var ang = (i * Math.PI) / 4 - Math.PI / 2;
      var px = x + Math.cos(ang) * r;
      var py = y + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawRoundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function createStarfield(count) {
    var stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        u: 0.05 + ((i * 0.6180339887) % 0.9),
        v: 0.05 + (((i * 0.3819660112) + (i % 7) * 0.09) % 0.74),
        r: 0.9 + (i % 4) * 0.55,
        phase: i * 1.37,
        speed: 1.1 + (i % 5) * 0.35,
        diamond: i % 5 === 0
      });
    }
    return stars;
  }

  function renderMelodyScene(containerEl) {
    injectStyles();

    if (!containerEl) return function () {};
    containerEl.innerHTML = '';

    var memories = (MB.art && Array.isArray(MB.art.MEMORY_META) && MB.art.MEMORY_META.length >= TOTAL_FRAMES)
      ? MB.art.MEMORY_META.slice(0, TOTAL_FRAMES)
      : FALLBACK_MEMORIES;
    var assets = (MB.art && MB.art.ASSETS) || {};
    var charmMelodySrc = assets.charmMelody || 'assets/charm-melody.png';
    var xiaoyuHostSrc = assets.xiaoyuHost || 'assets/xiaoyu-host.png';

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'memory1', 'memory2', 'memory3', 'memory4', 'memory5', 'memory6',
        'charmMelody', 'xiaoyuHost'
      ]);
    }

    if (MB.audio && typeof MB.audio.playTrack === 'function') {
      MB.audio.playTrack('flower_waltz', 700);
    }

    var alreadyEarned = Boolean(MB.state && MB.state.charms && MB.state.charms.melody);

    var scene = {
      disposed: false,
      rafId: 0,
      lastTs: 0,
      width: 520,
      height: 390,
      dpr: 1,
      notesCaught: alreadyEarned ? TARGET_NOTES : 0,
      unlockedCount: alreadyEarned ? TOTAL_FRAMES : 0,
      melodyStep: 0,
      hasCheeredSix: alreadyEarned,
      hasInteracted: alreadyEarned,
      catcherRatio: 0.5,
      catcherTargetRatio: 0.5,
      catcherGlow: 0,
      cylinderPhase: 0,
      isDragging: false,
      activePointerId: null,
      spawnTimer: 0,
      laneCursor: 0,
      nextOrbId: 1,
      stars: createStarfield(44),
      orbs: [],
      ripples: [],
      sparks: [],
      floatingGlyphs: [],
      arcs: [],
      timers: [],
      lightboxEl: null,
      lightboxIdx: 0
    };

    function scheduleTimer(fn, delayMs) {
      var id = setTimeout(function () {
        var idx = scene.timers.indexOf(id);
        if (idx !== -1) scene.timers.splice(idx, 1);
        if (!scene.disposed) fn();
      }, delayMs);
      scene.timers.push(id);
      return id;
    }

    // Build Scene DOM
    var rootEl = document.createElement('div');
    rootEl.className = 'mb-melody-scene';

    // Header
    var headerEl = document.createElement('header');
    headerEl.className = 'mb-melody-header';

    var titleBlock = document.createElement('div');
    titleBlock.className = 'mb-melody-title-block';

    var emblem = document.createElement('div');
    emblem.className = 'mb-melody-emblem';
    var emblemImg = document.createElement('img');
    emblemImg.src = charmMelodySrc;
    emblemImg.alt = '星光琴房徽章';
    emblemImg.decoding = 'async';
    emblem.appendChild(emblemImg);

    var titleTextWrap = document.createElement('div');
    var kickerEl = document.createElement('div');
    kickerEl.className = 'mb-melody-header-kicker';
    kickerEl.textContent = 'ATELIER III · CONSERVATOIRE ÉTOILÉ';
    var titleEl = document.createElement('h1');
    titleEl.className = 'mb-melody-header-title';
    titleEl.textContent = '星光琴房 · 小羽藏在琴键里的时光画廊';
    var subEl = document.createElement('p');
    subEl.className = 'mb-melody-header-sub';
    subEl.textContent = '滑动象牙金八音盒，或直接轻触飘落的星光音符与山茶珍珠，每两枚音符点亮一幅母女回忆。';
    titleTextWrap.appendChild(kickerEl);
    titleTextWrap.appendChild(titleEl);
    titleTextWrap.appendChild(subEl);

    titleBlock.appendChild(emblem);
    titleBlock.appendChild(titleTextWrap);

    var whisperPill = document.createElement('div');
    whisperPill.className = 'mb-melody-whisper-pill';
    var whisperAvatar = document.createElement('div');
    whisperAvatar.className = 'mb-melody-whisper-avatar';
    var whisperAvatarImg = document.createElement('img');
    whisperAvatarImg.src = xiaoyuHostSrc;
    whisperAvatarImg.alt = '小羽';
    whisperAvatarImg.decoding = 'async';
    whisperAvatar.appendChild(whisperAvatarImg);
    var whisperTextEl = document.createElement('div');
    whisperTextEl.className = 'mb-melody-whisper-text';
    whisperTextEl.textContent = WHISPERS_BY_FRAME[scene.unlockedCount] || WHISPERS_BY_FRAME[0];
    whisperPill.appendChild(whisperAvatar);
    whisperPill.appendChild(whisperTextEl);

    headerEl.appendChild(titleBlock);
    headerEl.appendChild(whisperPill);
    rootEl.appendChild(headerEl);

    // Workspace Grid (Left/Top Skylight Stage + Right/Bottom Gallery)
    var workspaceEl = document.createElement('div');
    workspaceEl.className = 'mb-melody-workspace';

    // Stage Panel
    var stagePanel = document.createElement('section');
    stagePanel.className = 'mb-melody-stage-panel';
    stagePanel.setAttribute('aria-label', '星光玻璃琴房八音盒舞台');

    var skylightWrap = document.createElement('div');
    skylightWrap.className = 'mb-melody-skylight-wrap';

    var canvas = document.createElement('canvas');
    canvas.className = 'mb-melody-canvas';
    skylightWrap.appendChild(canvas);

    var hudEl = document.createElement('div');
    hudEl.className = 'mb-melody-hud';

    var hudPill = document.createElement('div');
    hudPill.className = 'mb-melody-hud-pill';
    var hudCountEl = document.createElement('div');
    hudCountEl.className = 'mb-melody-hud-count';
    var hudStarsEl = document.createElement('div');
    hudStarsEl.className = 'mb-melody-hud-stars';
    var starPips = [];
    for (var s = 0; s < TOTAL_FRAMES; s++) {
      var pip = document.createElement('span');
      pip.className = 'mb-melody-star-pip';
      pip.textContent = '✦';
      starPips.push(pip);
      hudStarsEl.appendChild(pip);
    }
    hudPill.appendChild(hudCountEl);
    hudPill.appendChild(hudStarsEl);

    var quickUnlockBtn = document.createElement('button');
    quickUnlockBtn.type = 'button';
    quickUnlockBtn.className = 'mb-melody-quick-btn';
    quickUnlockBtn.textContent = '✨ 一键点亮全部时光画框';
    quickUnlockBtn.addEventListener('pointerdown', function (ev) {
      ev.stopPropagation();
    });
    quickUnlockBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (MB.audio && typeof MB.audio.unlock === 'function') MB.audio.unlock();
      unlockAllFramesInstantly();
    });

    hudEl.appendChild(hudPill);
    hudEl.appendChild(quickUnlockBtn);
    skylightWrap.appendChild(hudEl);
    stagePanel.appendChild(skylightWrap);

    // 12-Key Miniature Ivory & Gold Piano Progress Strip
    var keyStrip = document.createElement('div');
    keyStrip.className = 'mb-melody-keystrip';
    var pianoKeyEls = [];
    for (var k = 0; k < TARGET_NOTES; k++) {
      (function (keyIndex) {
        var keyBtn = document.createElement('button');
        keyBtn.type = 'button';
        keyBtn.className = 'mb-melody-key';
        keyBtn.setAttribute('aria-label', '琴键 ' + (keyIndex + 1));
        keyBtn.addEventListener('click', function () {
          if (MB.audio && typeof MB.audio.unlock === 'function') MB.audio.unlock();
          var deg = BIRTHDAY_MOTIF[keyIndex % BIRTHDAY_MOTIF.length] % 8;
          playSfx('pianoNote', deg);
          spawnStardustBurst(
            scene.width * (0.12 + (keyIndex / (TARGET_NOTES - 1)) * 0.76),
            scene.height - 54,
            false
          );
          scene.catcherGlow = 0.85;
        });
        pianoKeyEls.push(keyBtn);
        keyStrip.appendChild(keyBtn);
      })(k);
    }
    stagePanel.appendChild(keyStrip);

    var stageCaption = document.createElement('div');
    stageCaption.className = 'mb-melody-stage-caption';
    var stageTipLeft = document.createElement('span');
    stageTipLeft.textContent = '♪ 轻触飘落音符 或 左右滑动底部八音盒';
    var stageTipRight = document.createElement('span');
    stageTipRight.textContent = '无时间限制 · 舒缓八音盒';
    stageCaption.appendChild(stageTipLeft);
    stageCaption.appendChild(stageTipRight);
    stagePanel.appendChild(stageCaption);

    // Gallery Panel
    var galleryPanel = document.createElement('section');
    galleryPanel.className = 'mb-melody-gallery-panel';
    galleryPanel.setAttribute('aria-label', '母女时光水彩画廊');

    var galleryBar = document.createElement('div');
    galleryBar.className = 'mb-melody-gallery-bar';
    var galleryHeading = document.createElement('h2');
    galleryHeading.className = 'mb-melody-gallery-heading';
    galleryHeading.textContent = '母女时光水彩画廊';
    var galleryStatusRight = document.createElement('div');
    galleryStatusRight.style.display = 'flex';
    galleryStatusRight.style.alignItems = 'center';
    galleryStatusRight.style.gap = '8px';
    var galleryHint = document.createElement('span');
    galleryHint.className = 'mb-melody-gallery-hint';
    galleryHint.textContent = '轻点已点亮画框可放大珍藏';
    var galleryPill = document.createElement('span');
    galleryPill.className = 'mb-status-pill';
    galleryStatusRight.appendChild(galleryHint);
    galleryStatusRight.appendChild(galleryPill);
    galleryBar.appendChild(galleryHeading);
    galleryBar.appendChild(galleryStatusRight);
    galleryPanel.appendChild(galleryBar);

    // Completion Banner (hidden until unlockedCount >= 6)
    var completeBanner = document.createElement('div');
    completeBanner.className = 'mb-melody-complete-banner';
    completeBanner.hidden = scene.unlockedCount < TOTAL_FRAMES;

    var completeTitle = document.createElement('h3');
    completeTitle.className = 'mb-melody-complete-title';
    completeTitle.textContent = '✦ 六幅母女时光水彩画已全部点亮 ✦';
    var completeSub = document.createElement('p');
    completeSub.className = 'mb-melody-complete-sub';
    completeSub.textContent = '每一帧都是小羽最珍贵的记忆，轻点任意画框可放大细看，或领取星光琴房徽章。';

    var awardBtn = document.createElement('button');
    awardBtn.type = 'button';
    awardBtn.className = 'mb-btn mb-btn-gold mb-melody-award-btn';
    awardBtn.textContent = '✨ 珍藏六幅母女时光，领取星光琴房徽章 →';
    awardBtn.addEventListener('click', function () {
      playSfx('tap');
      if (typeof MB.awardCharm === 'function') {
        MB.awardCharm('melody');
      }
    });

    completeBanner.appendChild(completeTitle);
    completeBanner.appendChild(completeSub);
    completeBanner.appendChild(awardBtn);
    galleryPanel.appendChild(completeBanner);

    // 6 Gold-Framed Memory Cards Grid
    var gridEl = document.createElement('div');
    gridEl.className = 'mb-melody-grid';
    var cardRecords = [];

    for (var m = 0; m < TOTAL_FRAMES; m++) {
      (function (idx) {
        var mem = memories[idx];
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'mb-memory-card is-locked';
        card.dataset.memoryIndex = String(idx);

        card.addEventListener('click', function () {
          if (idx < scene.unlockedCount) {
            playSfx('cardFlip');
            openLightbox(idx);
          } else {
            playSfx('tap');
            var needed = (idx + 1) * NOTES_PER_FRAME - scene.notesCaught;
            if (typeof MB.toast === 'function') {
              MB.toast('再拾取 ' + Math.max(1, needed) + ' 枚星光音符（或点右上角一键点亮），即可揭开时光胶片 ' + ROMAN[idx] + ' ✨');
            }
          }
        });

        cardRecords.push({ el: card, mem: mem, idx: idx, renderedUnlocked: null });
        gridEl.appendChild(card);
      })(m);
    }

    galleryPanel.appendChild(gridEl);

    workspaceEl.appendChild(stagePanel);
    workspaceEl.appendChild(galleryPanel);
    rootEl.appendChild(workspaceEl);
    containerEl.appendChild(rootEl);

    function renderCardContent(rec, animateBloom) {
      var idx = rec.idx;
      var mem = rec.mem;
      var isUnlocked = idx < scene.unlockedCount;

      if (rec.renderedUnlocked === isUnlocked && !animateBloom) {
        if (!isUnlocked) {
          var subHint = rec.el.querySelector('.mb-memory-veil-sub');
          if (subHint) {
            subHint.textContent = idx === scene.unlockedCount
              ? ('再拾取 ' + Math.max(1, (idx + 1) * NOTES_PER_FRAME - scene.notesCaught) + ' 枚星光音符即可点亮')
              : '拾取星光音符依次点亮';
          }
        }
        return;
      }

      rec.renderedUnlocked = isUnlocked;
      var card = rec.el;
      card.innerHTML = '';

      if (isUnlocked) {
        card.className = 'mb-memory-card is-unlocked' + (animateBloom ? ' just-bloomed' : '');
        card.setAttribute('aria-label', '母女回忆 ' + ROMAN[idx] + '：' + mem.title + '（点击放大）');

        var frame = document.createElement('div');
        frame.className = 'mb-memory-frame';
        var img = document.createElement('img');
        img.src = mem.src;
        img.alt = mem.title;
        img.decoding = 'async';
        frame.appendChild(img);

        var zoomTag = document.createElement('span');
        zoomTag.className = 'mb-memory-zoom-tag';
        zoomTag.textContent = '✦ 珍藏画卡';
        frame.appendChild(zoomTag);

        var body = document.createElement('div');
        body.className = 'mb-memory-body';

        var metaRow = document.createElement('div');
        metaRow.className = 'mb-memory-meta-row';
        var romanSpan = document.createElement('span');
        romanSpan.className = 'mb-memory-roman';
        romanSpan.textContent = 'MEMORY ' + ROMAN[idx] + ' · ' + String(mem.caption || '').trim();
        metaRow.appendChild(romanSpan);

        var h3 = document.createElement('h3');
        h3.className = 'mb-memory-title';
        h3.textContent = mem.title;

        var lineP = document.createElement('p');
        lineP.className = 'mb-memory-line';
        lineP.textContent = '“' + mem.xiaoyuLine + '”';

        body.appendChild(metaRow);
        body.appendChild(h3);
        body.appendChild(lineP);

        card.appendChild(frame);
        card.appendChild(body);
      } else {
        card.className = 'mb-memory-card is-locked';
        card.setAttribute('aria-label', '时光胶片 ' + ROMAN[idx] + ' · 待星光点亮');

        var lockedFrame = document.createElement('div');
        lockedFrame.className = 'mb-memory-frame';

        var veil = document.createElement('div');
        veil.className = 'mb-memory-veil';

        var mono = document.createElement('div');
        mono.className = 'mb-memory-monogram';
        mono.textContent = ROMAN[idx];

        var label = document.createElement('div');
        label.className = 'mb-memory-veil-label';
        label.textContent = '时光胶片 ' + ROMAN[idx] + ' · 待星光点亮';

        var sub = document.createElement('div');
        sub.className = 'mb-memory-veil-sub';
        sub.textContent = idx === scene.unlockedCount
          ? ('再拾取 ' + Math.max(1, (idx + 1) * NOTES_PER_FRAME - scene.notesCaught) + ' 枚星光音符即可点亮')
          : '拾取星光音符依次点亮';

        veil.appendChild(mono);
        veil.appendChild(label);
        veil.appendChild(sub);
        lockedFrame.appendChild(veil);

        var foot = document.createElement('div');
        foot.className = 'mb-memory-locked-foot';
        foot.textContent = '♪ 藏在琴键里的第 ' + (idx + 1) + ' 段温柔回忆';

        card.appendChild(lockedFrame);
        card.appendChild(foot);
      }
    }

    function syncUI(bloomedIndices) {
      var bloomMap = {};
      if (Array.isArray(bloomedIndices)) {
        for (var b = 0; b < bloomedIndices.length; b++) bloomMap[bloomedIndices[b]] = true;
      }

      var shownNotes = Math.min(TARGET_NOTES, scene.notesCaught);
      if (scene.unlockedCount >= TOTAL_FRAMES) {
        hudCountEl.textContent = '✦ 星光音符 ' + shownNotes + ' / ' + TARGET_NOTES + ' · 六幅画框已点亮';
        quickUnlockBtn.hidden = true;
      } else {
        hudCountEl.textContent = '♪ 星光音符 ' + shownNotes + ' / ' + TARGET_NOTES + ' · 已点亮 ' + scene.unlockedCount + ' / ' + TOTAL_FRAMES;
        quickUnlockBtn.hidden = false;
      }

      for (var p = 0; p < starPips.length; p++) {
        starPips[p].classList.toggle('is-lit', p < scene.unlockedCount);
      }

      for (var k = 0; k < pianoKeyEls.length; k++) {
        pianoKeyEls[k].classList.toggle('is-played', k < shownNotes);
      }

      galleryPill.textContent = scene.unlockedCount + ' / ' + TOTAL_FRAMES + ' 已点亮';
      galleryPill.classList.toggle('is-done', scene.unlockedCount >= TOTAL_FRAMES);

      whisperTextEl.textContent = WHISPERS_BY_FRAME[clamp(scene.unlockedCount, 0, TOTAL_FRAMES)];

      for (var c = 0; c < cardRecords.length; c++) {
        renderCardContent(cardRecords[c], Boolean(bloomMap[c]));
      }

      completeBanner.hidden = scene.unlockedCount < TOTAL_FRAMES;
    }

    // Keepsake Lightbox Modal
    function closeLightbox() {
      if (scene.lightboxEl && scene.lightboxEl.parentNode) {
        scene.lightboxEl.parentNode.removeChild(scene.lightboxEl);
      }
      scene.lightboxEl = null;
    }

    function openLightbox(idx) {
      closeLightbox();
      if (scene.disposed || typeof document === 'undefined') return;

      scene.lightboxIdx = clamp(idx, 0, Math.max(0, scene.unlockedCount - 1));

      var backdrop = document.createElement('div');
      backdrop.className = 'mb-modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      var dialog = document.createElement('div');
      dialog.className = 'mb-card mb-melody-lightbox';
      dialog.addEventListener('click', function (ev) {
        ev.stopPropagation();
      });

      var kicker = document.createElement('div');
      kicker.className = 'mb-kicker';

      var artWrap = document.createElement('div');
      artWrap.className = 'mb-melody-lb-art';
      var artImg = document.createElement('img');
      artImg.decoding = 'async';
      artWrap.appendChild(artImg);

      var heading = document.createElement('h3');
      heading.className = 'mb-serif-title';
      heading.style.fontSize = '1.28rem';

      var noteBox = document.createElement('div');
      noteBox.className = 'mb-melody-lb-note';
      var noteAvatar = document.createElement('img');
      noteAvatar.src = xiaoyuHostSrc;
      noteAvatar.alt = '小羽';
      var noteBody = document.createElement('div');
      var noteSender = document.createElement('div');
      noteSender.style.fontSize = '0.75rem';
      noteSender.style.fontWeight = '700';
      noteSender.style.color = 'var(--gold-deep)';
      noteSender.style.marginBottom = '3px';
      noteSender.textContent = ((MB.state && MB.state.sender) || '永远爱你的小羽') + ' 的时光手记';
      var noteText = document.createElement('p');
      noteText.style.margin = '0';
      noteText.style.fontSize = '0.94rem';
      noteText.style.lineHeight = '1.6';
      noteText.style.color = 'var(--ink)';
      noteBody.appendChild(noteSender);
      noteBody.appendChild(noteText);
      noteBox.appendChild(noteAvatar);
      noteBox.appendChild(noteBody);

      var actions = document.createElement('div');
      actions.className = 'mb-melody-lb-actions';

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mb-btn';
      closeBtn.textContent = '收起';
      closeBtn.addEventListener('click', function () {
        playSfx('tap');
        closeLightbox();
      });

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'mb-btn mb-btn-gold';
      nextBtn.textContent = '下一幅回忆 →';
      nextBtn.addEventListener('click', function () {
        if (scene.unlockedCount <= 1) {
          playSfx('tap');
          closeLightbox();
          if (typeof MB.toast === 'function') {
            MB.toast('再拾取两枚星光音符，就能点亮下一幅回忆啦 ♪');
          }
          return;
        }
        playSfx('cardFlip');
        scene.lightboxIdx = (scene.lightboxIdx + 1) % scene.unlockedCount;
        populateLightbox();
      });

      actions.appendChild(closeBtn);
      actions.appendChild(nextBtn);

      dialog.appendChild(kicker);
      dialog.appendChild(artWrap);
      dialog.appendChild(heading);
      dialog.appendChild(noteBox);
      dialog.appendChild(actions);

      backdrop.appendChild(dialog);
      backdrop.addEventListener('click', function () {
        playSfx('tap');
        closeLightbox();
      });

      function populateLightbox() {
        var cur = memories[scene.lightboxIdx] || memories[0];
        kicker.textContent =
          'MAISON XIAOYU · MEMORY ' + ROMAN[scene.lightboxIdx] +
          ' (' + (scene.lightboxIdx + 1) + ' / ' + scene.unlockedCount + ') · ' +
          String(cur.caption || '').trim();
        artImg.src = cur.src;
        artImg.alt = cur.title;
        heading.textContent = cur.title;
        noteText.textContent = '“' + cur.xiaoyuLine + '”';
      }

      populateLightbox();
      document.body.appendChild(backdrop);
      scene.lightboxEl = backdrop;
    }

    // Visual Stardust & Note Collection Logic
    function spawnStardustBurst(x, y, viaTap) {
      scene.ripples.push({ x: x, y: y, r: 8, maxR: 62, life: 0, maxLife: 0.62, gold: true });
      scene.ripples.push({ x: x, y: y, r: 4, maxR: 40, life: -0.08, maxLife: 0.56, gold: false });

      var palette = ['#fff8e6', '#f2cf83', '#dfb668', '#f5d4d8', '#ffffff'];
      for (var i = 0; i < 18; i++) {
        var ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
        var spd = 38 + Math.random() * 78;
        scene.sparks.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          size: 2.2 + Math.random() * 3.2,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          diamond: i % 3 === 0,
          color: palette[i % palette.length]
        });
      }

      scene.floatingGlyphs.push({
        x: x,
        y: y - 6,
        vy: -32,
        text: scene.melodyStep % 2 === 0 ? '♫' : '♪',
        life: 0,
        maxLife: 0.85
      });

      if (viaTap) {
        scene.arcs.push({
          x0: x,
          y0: y,
          x1: clamp(x / Math.max(1, scene.width), 0.12, 0.88) * scene.width,
          y1: scene.height - 46,
          life: 0,
          maxLife: 0.42
        });
      }
    }

    function checkSixUnlockedCelebration() {
      if (scene.unlockedCount >= TOTAL_FRAMES && !scene.hasCheeredSix) {
        scene.hasCheeredSix = true;
        playSfx('cheer');
        if (typeof MB.shimmerBurst === 'function') {
          MB.shimmerBurst({ count: 36 });
        }
      }
    }

    function recordNoteCatch(x, y, viaTap) {
      var noteIdx = scene.melodyStep;
      var deg = BIRTHDAY_MOTIF[noteIdx % BIRTHDAY_MOTIF.length] % 8;
      scene.melodyStep += 1;
      scene.notesCaught += 1;
      scene.catcherGlow = 1;

      if (viaTap && scene.width > 0) {
        scene.catcherTargetRatio = clamp(x / scene.width, 0.12, 0.88);
      }

      playSfx('pianoNote', deg);
      spawnStardustBurst(x, y, viaTap);

      var nextUnlocked = Math.min(TOTAL_FRAMES, Math.floor(scene.notesCaught / NOTES_PER_FRAME));
      var newlyBloomed = [];
      if (nextUnlocked > scene.unlockedCount) {
        for (var idx = scene.unlockedCount; idx < nextUnlocked; idx++) {
          newlyBloomed.push(idx);
        }
        scene.unlockedCount = nextUnlocked;
        checkSixUnlockedCelebration();
      }

      syncUI(newlyBloomed);
    }

    function unlockAllFramesInstantly() {
      if (scene.unlockedCount >= TOTAL_FRAMES) {
        syncUI([]);
        return;
      }

      var bloomed = [];
      for (var i = scene.unlockedCount; i < TOTAL_FRAMES; i++) {
        bloomed.push(i);
      }

      scene.notesCaught = Math.max(scene.notesCaught, TARGET_NOTES);
      scene.unlockedCount = TOTAL_FRAMES;
      scene.hasInteracted = true;
      scene.catcherGlow = 1;

      playSfx('pianoNote', 0);
      scheduleTimer(function () { playSfx('pianoNote', 2); }, 95);
      scheduleTimer(function () { playSfx('pianoNote', 4); }, 190);
      scheduleTimer(function () { playSfx('pianoNote', 7); }, 285);

      spawnStardustBurst(scene.width * 0.28, scene.height * 0.42, false);
      spawnStardustBurst(scene.width * 0.5, scene.height * 0.34, false);
      spawnStardustBurst(scene.width * 0.72, scene.height * 0.42, false);

      checkSixUnlockedCelebration();
      syncUI(bloomed);
    }

    // Drifting Orbs Spawning
    var LANES = [0.18, 0.52, 0.78, 0.34, 0.66, 0.24, 0.84, 0.44];

    function spawnOrb(initialYRatio) {
      var laneU = LANES[scene.laneCursor % LANES.length];
      scene.laneCursor += 1;
      var uBase = clamp(laneU + (Math.random() - 0.5) * 0.07, 0.13, 0.87);
      var id = scene.nextOrbId++;
      var isPearl = id % 3 === 0;
      var yPos = typeof initialYRatio === 'number'
        ? initialYRatio * scene.height
        : -26 - Math.random() * 18;

      scene.orbs.push({
        id: id,
        kind: isPearl ? 'pearl' : 'note',
        glyph: id % 2 === 0 ? '♫' : '♪',
        uBase: uBase,
        x: uBase * scene.width,
        y: yPos,
        vy: 37 + (id % 4) * 4.5,
        swayAmp: 11 + (id % 3) * 5,
        swayFreq: 1.15 + (id % 4) * 0.18,
        phase: id * 1.4,
        radius: isPearl ? 21 : 22,
        pulsePhase: id * 0.9
      });
    }

    // Canvas Sizing & High-DPI Support
    var ctx = canvas.getContext('2d');

    function updateCanvasSize() {
      if (scene.disposed) return;
      var rect = skylightWrap.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width || 520));
      var h = Math.max(260, Math.round(rect.height || 380));
      var dpr = Math.min(root.devicePixelRatio || 1, 2);

      if (w !== scene.width || h !== scene.height || dpr !== scene.dpr) {
        scene.width = w;
        scene.height = h;
        scene.dpr = dpr;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
    }

    updateCanvasSize();
    spawnOrb(0.14);
    spawnOrb(0.34);
    spawnOrb(0.54);
    spawnOrb(0.71);
    syncUI([]);

    var resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(function () {
        updateCanvasSize();
      });
      resizeObserver.observe(skylightWrap);
    }
    function onWindowResize() {
      updateCanvasSize();
    }
    root.addEventListener('resize', onWindowResize);

    // Pointer & Keyboard Controls
    function getCanvasPoint(ev) {
      var rect = canvas.getBoundingClientRect();
      var rw = Math.max(1, rect.width);
      var rh = Math.max(1, rect.height);
      return {
        x: ((ev.clientX - rect.left) / rw) * scene.width,
        y: ((ev.clientY - rect.top) / rh) * scene.height
      };
    }

    function findHitOrbIndex(px, py, radiusAllowance) {
      var bestIdx = -1;
      var bestDistSq = Infinity;
      for (var i = 0; i < scene.orbs.length; i++) {
        var orb = scene.orbs[i];
        var hitR = Math.max(radiusAllowance, orb.radius * 2.1);
        var dx = px - orb.x;
        var dy = py - orb.y;
        var dSq = dx * dx + dy * dy;
        if (dSq <= hitR * hitR && dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    canvas.addEventListener('pointerdown', function (ev) {
      if (scene.disposed) return;
      if (MB.audio && typeof MB.audio.unlock === 'function') {
        MB.audio.unlock();
      }
      var pt = getCanvasPoint(ev);
      scene.hasInteracted = true;

      var hitIdx = findHitOrbIndex(pt.x, pt.y, 48);
      if (hitIdx !== -1) {
        var picked = scene.orbs.splice(hitIdx, 1)[0];
        recordNoteCatch(picked.x, picked.y, true);
      } else {
        scene.catcherTargetRatio = clamp(pt.x / Math.max(1, scene.width), 0.12, 0.88);
      }

      scene.isDragging = true;
      scene.activePointerId = ev.pointerId;
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch (_) {}
    });

    canvas.addEventListener('pointermove', function (ev) {
      if (!scene.isDragging) return;
      if (scene.activePointerId !== null && ev.pointerId !== scene.activePointerId) return;
      var pt = getCanvasPoint(ev);
      scene.catcherTargetRatio = clamp(pt.x / Math.max(1, scene.width), 0.12, 0.88);

      if (pt.y < scene.height - 64) {
        var brushIdx = findHitOrbIndex(pt.x, pt.y, 34);
        if (brushIdx !== -1) {
          var brushed = scene.orbs.splice(brushIdx, 1)[0];
          recordNoteCatch(brushed.x, brushed.y, true);
        }
      }
    });

    function endDrag(ev) {
      if (scene.activePointerId !== null && ev && ev.pointerId !== scene.activePointerId) return;
      scene.isDragging = false;
      scene.activePointerId = null;
    }

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    function onKeyDown(ev) {
      if (scene.disposed) return;
      if (ev.key === 'Escape' && scene.lightboxEl) {
        closeLightbox();
        return;
      }
      if (scene.lightboxEl) return;
      if (ev.key === 'ArrowLeft') {
        scene.catcherTargetRatio = clamp(scene.catcherTargetRatio - 0.08, 0.12, 0.88);
      } else if (ev.key === 'ArrowRight') {
        scene.catcherTargetRatio = clamp(scene.catcherTargetRatio + 0.08, 0.12, 0.88);
      }
    }
    root.addEventListener('keydown', onKeyDown);

    // Canvas Rendering Routines
    function drawAlcoveCandle(x, baseY, nowSec, phaseOffset) {
      var flicker = Math.sin(nowSec * 6.2 + phaseOffset) * 1.1;
      var glowR = 56 + Math.sin(nowSec * 3.4 + phaseOffset) * 4;

      var halo = ctx.createRadialGradient(x, baseY - 32, 2, x, baseY - 32, glowR);
      halo.addColorStop(0, 'rgba(255, 224, 146, 0.36)');
      halo.addColorStop(0.55, 'rgba(235, 168, 86, 0.11)');
      halo.addColorStop(1, 'rgba(235, 168, 86, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, baseY - 32, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Brass holder & ivory wax pillar
      ctx.fillStyle = 'rgba(200, 155, 72, 0.65)';
      drawRoundRectPath(ctx, x - 9, baseY - 5, 18, 5, 2.5);
      ctx.fill();

      var pillarGrad = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
      pillarGrad.addColorStop(0, '#e5d4b7');
      pillarGrad.addColorStop(0.5, '#fff9ee');
      pillarGrad.addColorStop(1, '#cbb592');
      ctx.fillStyle = pillarGrad;
      drawRoundRectPath(ctx, x - 4.5, baseY - 26, 9, 21, 2);
      ctx.fill();

      // Warm flame
      ctx.fillStyle = '#ffd97d';
      ctx.beginPath();
      ctx.ellipse(x + flicker * 0.35, baseY - 32, 3.3, 6.2, flicker * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(x + flicker * 0.2, baseY - 30.5, 1.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawConservatoryBackdrop(w, h, nowSec) {
      var sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#120d1d');
      sky.addColorStop(0.45, '#1f1831');
      sky.addColorStop(0.82, '#2e2244');
      sky.addColorStop(1, '#3b2b4a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Moonlit dome crown wash
      var crownGlow = ctx.createRadialGradient(w * 0.5, h * 0.12, 8, w * 0.5, h * 0.18, w * 0.62);
      crownGlow.addColorStop(0, 'rgba(235, 202, 134, 0.16)');
      crownGlow.addColorStop(0.5, 'rgba(182, 136, 178, 0.07)');
      crownGlow.addColorStop(1, 'rgba(20, 15, 31, 0)');
      ctx.fillStyle = crownGlow;
      ctx.fillRect(0, 0, w, h);

      // Twinkling stars
      for (var i = 0; i < scene.stars.length; i++) {
        var st = scene.stars[i];
        var sx = st.u * w;
        var sy = st.v * h;
        var alpha = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(nowSec * st.speed + st.phase));
        if (st.diamond) {
          ctx.fillStyle = 'rgba(248, 224, 166, ' + alpha.toFixed(3) + ')';
          drawFourPointStar(ctx, sx, sy, st.r * 2.5, st.r * 0.72);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 248, 232, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Parisian Glasshouse Arched Golden Ironwork Ribs
      ctx.save();
      ctx.strokeStyle = 'rgba(227, 188, 114, 0.22)';
      ctx.lineWidth = 1.6;

      // Grand dome arch
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.54, w * 0.54, h * 0.5, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(227, 188, 114, 0.13)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.54, w * 0.51, h * 0.47, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Fanning conservatory mullions from zenith oculus
      var fanAnchors = [0.06, 0.24, 0.5, 0.76, 0.94];
      for (var r = 0; r < fanAnchors.length; r++) {
        var ax = fanAnchors[r] * w;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 8);
        ctx.quadraticCurveTo(
          w * 0.5 + (ax - w * 0.5) * 0.72,
          h * 0.34,
          ax,
          h
        );
        ctx.stroke();
      }

      // Horizontal filigree transom curve
      ctx.beginPath();
      ctx.moveTo(0, h * 0.42);
      ctx.quadraticCurveTo(w * 0.5, h * 0.27, w, h * 0.42);
      ctx.stroke();
      ctx.restore();

      // Warm sill candlelight left & right
      drawAlcoveCandle(22, h - 10, nowSec, 0.2);
      drawAlcoveCandle(w - 22, h - 10, nowSec, 2.1);

      // Floor sill velvet & brass rim
      var sillGrad = ctx.createLinearGradient(0, h - 22, 0, h);
      sillGrad.addColorStop(0, 'rgba(20, 15, 30, 0)');
      sillGrad.addColorStop(1, 'rgba(15, 11, 22, 0.65)');
      ctx.fillStyle = sillGrad;
      ctx.fillRect(0, h - 22, w, 22);
    }

    function drawOrb(orb, nowSec) {
      var r = orb.radius;
      var pulse = 0.5 + 0.5 * Math.sin(nowSec * 2.8 + orb.pulsePhase);

      ctx.save();
      ctx.translate(orb.x, orb.y);

      if (orb.kind === 'pearl') {
        // Blush Camellia Pearl Orb
        var blushHalo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
        blushHalo.addColorStop(0, 'rgba(237, 188, 194, 0.42)');
        blushHalo.addColorStop(0.55, 'rgba(200, 107, 116, 0.18)');
        blushHalo.addColorStop(1, 'rgba(200, 107, 116, 0)');
        ctx.fillStyle = blushHalo;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // 5-petal delicate camellia corolla
        ctx.save();
        ctx.rotate(nowSec * 0.28 + orb.phase);
        for (var p = 0; p < 5; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 5);
          ctx.fillStyle = 'rgba(246, 212, 217, 0.36)';
          ctx.strokeStyle = 'rgba(236, 200, 128, 0.62)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.42, r * 0.42, r * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Lustrous pearl core
        var pr = r * 0.56;
        var pearlGrad = ctx.createRadialGradient(-pr * 0.32, -pr * 0.32, 1, 0, 0, pr);
        pearlGrad.addColorStop(0, '#ffffff');
        pearlGrad.addColorStop(0.45, '#fae0e3');
        pearlGrad.addColorStop(1, '#c86b74');
        ctx.fillStyle = pearlGrad;
        ctx.beginPath();
        ctx.arc(0, 0, pr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 244, 214, 0.85)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else {
        // Champagne-Gold Musical Note Medallion
        var goldHalo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * (1.85 + pulse * 0.18));
        goldHalo.addColorStop(0, 'rgba(245, 214, 142, 0.44)');
        goldHalo.addColorStop(0.55, 'rgba(227, 188, 114, 0.16)');
        goldHalo.addColorStop(1, 'rgba(227, 188, 114, 0)');
        ctx.fillStyle = goldHalo;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
        ctx.fill();

        var medGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.32, 1, 0, 0, r);
        medGrad.addColorStop(0, 'rgba(255, 251, 238, 0.42)');
        medGrad.addColorStop(0.65, 'rgba(227, 188, 114, 0.20)');
        medGrad.addColorStop(1, 'rgba(227, 188, 114, 0.38)');
        ctx.fillStyle = medGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(246, 216, 150, 0.88)';
        ctx.lineWidth = 1.35;
        ctx.stroke();

        ctx.rotate(Math.sin(nowSec * 2.1 + orb.phase) * 0.12);
        ctx.fillStyle = '#fff9ea';
        ctx.shadowColor = 'rgba(235, 188, 96, 0.9)';
        ctx.shadowBlur = 8;
        ctx.font = '700 20px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(orb.glyph, 0, 1);
      }

      ctx.restore();
    }

    function drawMusicBoxCatcher(w, h) {
      var catcherW = clamp(w * 0.24, 104, 134);
      var catcherH = 28;
      var cx = scene.catcherRatio * w;
      var cy = h - 30;

      // Guide rail
      var railLeft = w * 0.1;
      var railRight = w * 0.9;
      ctx.strokeStyle = 'rgba(227, 188, 114, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(railLeft, cy + 8);
      ctx.lineTo(railRight, cy + 8);
      ctx.stroke();

      // Upward golden resonance cone
      var glowAmt = 0.24 + scene.catcherGlow * 0.5;
      var cone = ctx.createRadialGradient(cx, cy - 6, 6, cx, cy - 26, catcherW * 0.82);
      cone.addColorStop(0, 'rgba(255, 234, 174, ' + glowAmt.toFixed(3) + ')');
      cone.addColorStop(0.55, 'rgba(227, 188, 114, ' + (glowAmt * 0.35).toFixed(3) + ')');
      cone.addColorStop(1, 'rgba(227, 188, 114, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(cx, cy - 18, catcherW * 0.82, Math.PI, Math.PI * 2);
      ctx.fill();

      // Filigree side scrolls
      ctx.strokeStyle = '#e5be70';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - catcherW * 0.5 - 4, cy + 1, 5.5, -Math.PI * 0.4, Math.PI * 1.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + catcherW * 0.5 + 4, cy + 1, 5.5, -Math.PI * 0.15, Math.PI * 1.4);
      ctx.stroke();

      // Brushed-Gold outer cradle
      var goldGrad = ctx.createLinearGradient(cx, cy - catcherH * 0.5, cx, cy + catcherH * 0.5);
      goldGrad.addColorStop(0, '#f5dc9c');
      goldGrad.addColorStop(0.52, '#d5a856');
      goldGrad.addColorStop(1, '#946b24');
      ctx.fillStyle = goldGrad;
      drawRoundRectPath(ctx, cx - catcherW * 0.5, cy - catcherH * 0.5, catcherW, catcherH, 14);
      ctx.fill();

      // Florentine Ivory inlay
      var ivoryGrad = ctx.createLinearGradient(cx, cy - catcherH * 0.5 + 3, cx, cy + catcherH * 0.5 - 3);
      ivoryGrad.addColorStop(0, '#fffdf8');
      ivoryGrad.addColorStop(1, '#ede0c9');
      ctx.fillStyle = ivoryGrad;
      drawRoundRectPath(ctx, cx - catcherW * 0.5 + 3.5, cy - catcherH * 0.5 + 3.5, catcherW - 7, catcherH - 7, 10.5);
      ctx.fill();

      // Rotating brass cylinder window
      var winW = catcherW * 0.52;
      var winH = 10;
      var winX = cx - winW * 0.5;
      var winY = cy - winH * 0.5 + 1;
      ctx.fillStyle = '#281e36';
      drawRoundRectPath(ctx, winX, winY, winW, winH, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(200, 155, 72, 0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Gleaming cylinder pins
      ctx.fillStyle = '#f8df9d';
      for (var p = 0; p < 6; p++) {
        var u = ((p / 6) + scene.cylinderPhase) % 1;
        var pinX = winX + 6 + u * (winW - 12);
        var pinY = winY + 2.5 + ((p * 3) % 5);
        ctx.beginPath();
        ctx.arc(pinX, pinY, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crown diamond star crest
      ctx.fillStyle = '#fff8e2';
      drawFourPointStar(ctx, cx, cy - catcherH * 0.5, 6.5, 2.2);
      ctx.fill();
    }

    function drawEffects(w, h) {
      // Resonance arcs
      for (var a = 0; a < scene.arcs.length; a++) {
        var arc = scene.arcs[a];
        var at = 1 - arc.life / arc.maxLife;
        ctx.save();
        ctx.strokeStyle = 'rgba(246, 216, 148, ' + (at * 0.65).toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(arc.x0, arc.y0);
        ctx.quadraticCurveTo((arc.x0 + arc.x1) * 0.5, Math.min(arc.y0, arc.y1) - 24, arc.x1, arc.y1);
        ctx.stroke();
        ctx.restore();
      }

      // Harmonic ripples
      for (var r = 0; r < scene.ripples.length; r++) {
        var rip = scene.ripples[r];
        if (rip.life < 0) continue;
        var rt = rip.life / rip.maxLife;
        var rad = rip.r + (rip.maxR - rip.r) * rt;
        var alpha = (1 - rt) * 0.78;
        ctx.strokeStyle = rip.gold
          ? 'rgba(246, 216, 146, ' + alpha.toFixed(3) + ')'
          : 'rgba(244, 206, 212, ' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 2 * (1 - rt * 0.5);
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stardust sparks
      for (var s = 0; s < scene.sparks.length; s++) {
        var sp = scene.sparks[s];
        var st = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = clamp(st, 0, 1);
        ctx.fillStyle = sp.color;
        if (sp.diamond) {
          drawFourPointStar(ctx, sp.x, sp.y, sp.size * 1.6, sp.size * 0.52);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating musical glyphs
      for (var g = 0; g < scene.floatingGlyphs.length; g++) {
        var fg = scene.floatingGlyphs[g];
        var gt = 1 - fg.life / fg.maxLife;
        ctx.save();
        ctx.globalAlpha = clamp(gt, 0, 1);
        ctx.fillStyle = '#fff5d8';
        ctx.font = '700 18px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.fillText(fg.text, fg.x, fg.y);
        ctx.restore();
      }

      if (!scene.hasInteracted && scene.notesCaught === 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 248, 232, 0.76)';
        ctx.font = '600 12.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦ 滑动八音盒 · 或直接轻触星光音符 ✦', w * 0.5, h - 56);
        ctx.restore();
      }
    }

    function stepSimulation(dt, nowSec) {
      var w = scene.width;
      var h = scene.height;

      // Smoothly ease catcher toward target
      var ease = 1 - Math.exp(-dt * 16);
      scene.catcherRatio += (scene.catcherTargetRatio - scene.catcherRatio) * ease;
      scene.catcherGlow = Math.max(0, scene.catcherGlow - dt * 1.8);
      scene.cylinderPhase = (scene.cylinderPhase + dt * 0.22) % 1;

      // Maintain gentle stream of 4..6 drifting orbs
      scene.spawnTimer += dt;
      var desiredInterval = scene.orbs.length < 3 ? 0.55 : 1.25;
      if (scene.spawnTimer >= desiredInterval && scene.orbs.length < 6) {
        scene.spawnTimer = 0;
        spawnOrb();
      }

      var catcherW = clamp(w * 0.24, 104, 134);
      var catcherX = scene.catcherRatio * w;
      var catcherY = h - 30;
      var catchHalfW = catcherW * 0.5 + 18;

      for (var i = scene.orbs.length - 1; i >= 0; i--) {
        var orb = scene.orbs[i];
        orb.y += orb.vy * dt;
        orb.x = clamp(
          orb.uBase * w + Math.sin(nowSec * orb.swayFreq + orb.phase) * orb.swayAmp,
          28,
          w - 28
        );

        // Catcher collision envelope
        if (
          Math.abs(orb.x - catcherX) <= catchHalfW &&
          orb.y + orb.radius * 0.65 >= catcherY - 16 &&
          orb.y - orb.radius * 0.5 <= catcherY + 16
        ) {
          scene.orbs.splice(i, 1);
          recordNoteCatch(orb.x, catcherY - 12, false);
          continue;
        }

        if (orb.y - orb.radius > h + 24) {
          scene.orbs.splice(i, 1);
        }
      }

      for (var r = scene.ripples.length - 1; r >= 0; r--) {
        scene.ripples[r].life += dt;
        if (scene.ripples[r].life >= scene.ripples[r].maxLife) {
          scene.ripples.splice(r, 1);
        }
      }

      for (var s = scene.sparks.length - 1; s >= 0; s--) {
        var sp = scene.sparks[s];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 65 * dt;
        sp.vx *= 0.985;
        if (sp.life >= sp.maxLife) {
          scene.sparks.splice(s, 1);
        }
      }

      for (var g = scene.floatingGlyphs.length - 1; g >= 0; g--) {
        var fg = scene.floatingGlyphs[g];
        fg.life += dt;
        fg.y += fg.vy * dt;
        if (fg.life >= fg.maxLife) {
          scene.floatingGlyphs.splice(g, 1);
        }
      }

      for (var a = scene.arcs.length - 1; a >= 0; a--) {
        scene.arcs[a].life += dt;
        if (scene.arcs[a].life >= scene.arcs[a].maxLife) {
          scene.arcs.splice(a, 1);
        }
      }
    }

    function frameLoop(ts) {
      if (scene.disposed) return;
      if (!scene.lastTs) scene.lastTs = ts;
      var dt = Math.min(0.05, Math.max(0.001, (ts - scene.lastTs) / 1000));
      scene.lastTs = ts;
      var nowSec = ts / 1000;

      stepSimulation(dt, nowSec);

      if (ctx) {
        ctx.save();
        ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
        drawConservatoryBackdrop(scene.width, scene.height, nowSec);
        for (var i = 0; i < scene.orbs.length; i++) {
          drawOrb(scene.orbs[i], nowSec);
        }
        drawMusicBoxCatcher(scene.width, scene.height);
        drawEffects(scene.width, scene.height);
        ctx.restore();
      }

      scene.rafId = root.requestAnimationFrame(frameLoop);
    }

    if (typeof root.requestAnimationFrame === 'function') {
      scene.rafId = root.requestAnimationFrame(frameLoop);
    }

    // Thorough Cleanup
    return function cleanup() {
      if (scene.disposed) return;
      scene.disposed = true;

      if (scene.rafId && typeof root.cancelAnimationFrame === 'function') {
        root.cancelAnimationFrame(scene.rafId);
        scene.rafId = 0;
      }

      for (var t = 0; t < scene.timers.length; t++) {
        clearTimeout(scene.timers[t]);
      }
      scene.timers.length = 0;

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }

      root.removeEventListener('resize', onWindowResize);
      root.removeEventListener('keydown', onKeyDown);

      closeLightbox();
    };
  }

  MB.scenes.melody = renderMelodyScene;
})();
