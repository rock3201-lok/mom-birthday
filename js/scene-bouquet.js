(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var MB = (root.MB = root.MB || {});
  MB.scenes = MB.scenes || {};

  var STYLE_ID = 'mb-bouquet-styles';
  var MAX_STEMS = 18;
  var MAX_NOTE_LEN = 28;
  var DRAG_THRESHOLD_PX = 8;
  var DRAG_OFFSET_Y = 36;

  var PRESET_NOTES = [
    '愿妈妈岁岁常欢愉，永远如花般明媚自在',
    '愿妈妈永远十八岁，自在如风繁花似锦',
    '小羽永远最爱妈妈，每天都要开开心心'
  ];

  var FRONT_SLOTS = [
    { x: 180, y: 158, rot: -3 },
    { x: 138, y: 168, rot: -15 },
    { x: 224, y: 168, rot: 14 },
    { x: 156, y: 134, rot: -9 },
    { x: 206, y: 136, rot: 10 },
    { x: 182, y: 186, rot: 3 },
    { x: 118, y: 178, rot: -22 },
    { x: 242, y: 178, rot: 21 },
    { x: 180, y: 120, rot: 0 },
    { x: 148, y: 192, rot: -11 },
    { x: 214, y: 192, rot: 11 },
    { x: 126, y: 146, rot: -19 },
    { x: 234, y: 146, rot: 19 }
  ];

  var BACK_SLOTS = [
    { x: 118, y: 144, rot: -26 },
    { x: 244, y: 145, rot: 25 },
    { x: 148, y: 122, rot: -14 },
    { x: 216, y: 122, rot: 15 },
    { x: 180, y: 114, rot: -2 },
    { x: 106, y: 162, rot: -31 },
    { x: 254, y: 162, rot: 31 }
  ];

  var _seq = 1;
  function nextStemId() {
    _seq += 1;
    return 'bq-' + Date.now().toString(36) + '-' + _seq;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.mb-bouquet-scene {',
      '  max-width: 1140px;',
      '  margin: 0 auto;',
      '  display: grid;',
      '  grid-template-columns: minmax(348px, 424px) minmax(0, 1fr);',
      '  gap: 16px;',
      '  align-items: start;',
      '}',
      '@media (max-width: 920px) {',
      '  .mb-bouquet-scene {',
      '    grid-template-columns: 1fr;',
      '    max-width: 780px;',
      '    gap: 14px;',
      '  }',
      '}',
      '.mb-bq-panel {',
      '  padding: 16px 18px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',
      '.mb-bq-stage-top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-bq-atelier-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 4px 12px;',
      '  border-radius: 999px;',
      '  background: linear-gradient(135deg, #282036 0%, #3a2d4f 100%);',
      '  border: 1px solid var(--champagne);',
      '  color: #fdf6e8;',
      '  font-family: Georgia, "Times New Roman", var(--font-serif);',
      '  font-size: 0.74rem;',
      '  font-weight: 700;',
      '  letter-spacing: 0.09em;',
      '}',
      '.mb-bq-count-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 4px 11px;',
      '  border-radius: 999px;',
      '  background: rgba(200, 155, 72, 0.15);',
      '  border: 1px solid rgba(200, 155, 72, 0.38);',
      '  color: var(--gold-deep);',
      '  font-size: 0.76rem;',
      '  font-weight: 700;',
      '}',
      '.mb-bq-whisper {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 11px;',
      '  padding: 9px 13px;',
      '  border-radius: 16px;',
      '  background: linear-gradient(135deg, #fffdf9 0%, #f8efe3 100%);',
      '  border: 1.5px solid rgba(200, 155, 72, 0.44);',
      '  box-shadow: 0 6px 16px rgba(68, 44, 24, 0.09);',
      '  min-height: 62px;',
      '  transition: transform 0.22s ease, border-color 0.22s ease;',
      '}',
      '.mb-bq-whisper.is-pop {',
      '  transform: scale(1.018);',
      '  border-color: var(--camellia);',
      '}',
      '.mb-bq-whisper-avatar {',
      '  width: 46px;',
      '  height: 46px;',
      '  border-radius: 50%;',
      '  flex-shrink: 0;',
      '  overflow: hidden;',
      '  border: 1.8px solid var(--gold-foil);',
      '  background: radial-gradient(circle, #fffaf0 0%, #edd0d3 100%);',
      '  box-shadow: 0 3px 8px rgba(62, 34, 28, 0.16);',
      '}',
      '.mb-bq-whisper-avatar img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  object-position: center 16%;',
      '  display: block;',
      '}',
      '.mb-bq-whisper-body {',
      '  flex: 1;',
      '  min-width: 0;',
      '}',
      '.mb-bq-whisper-tag {',
      '  font-size: 0.68rem;',
      '  font-weight: 700;',
      '  color: var(--camellia-dark);',
      '  letter-spacing: 0.04em;',
      '  margin-bottom: 1px;',
      '}',
      '.mb-bq-whisper-text {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.85rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  line-height: 1.38;',
      '}',
      '.mb-bq-alcove {',
      '  position: relative;',
      '  border-radius: 170px 170px 20px 20px;',
      '  padding: 10px 12px 12px;',
      '  background:',
      '    radial-gradient(circle at 50% 22%, rgba(255, 252, 244, 0.96) 0%, rgba(246, 236, 220, 0.88) 58%, rgba(235, 220, 198, 0.94) 100%);',
      '  border: 1.5px solid rgba(200, 155, 72, 0.48);',
      '  box-shadow:',
      '    inset 0 0 0 4px rgba(255, 252, 246, 0.66),',
      '    inset 0 -34px 44px rgba(188, 156, 112, 0.16),',
      '    0 10px 24px rgba(48, 30, 18, 0.10);',
      '  overflow: hidden;',
      '  touch-action: none;',
      '  transition: box-shadow 0.2s ease, border-color 0.2s ease;',
      '}',
      '.mb-bq-alcove.is-drop-ready {',
      '  border-color: var(--camellia);',
      '  box-shadow:',
      '    inset 0 0 0 4px rgba(255, 252, 246, 0.84),',
      '    0 0 0 3px rgba(227, 188, 114, 0.42),',
      '    0 12px 28px rgba(156, 70, 80, 0.22);',
      '}',
      '.mb-bq-stage-mount {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 334px;',
      '  margin: 0 auto;',
      '}',
      '@media (max-width: 920px) {',
      '  .mb-bq-stage-mount {',
      '    max-width: 292px;',
      '  }',
      '  .mb-bq-alcove {',
      '    border-radius: 140px 140px 18px 18px;',
      '    padding: 6px 10px 10px;',
      '  }',
      '}',
      '.mb-bq-empty-hint {',
      '  position: absolute;',
      '  left: 50%;',
      '  top: 26%;',
      '  transform: translate(-50%, -50%);',
      '  z-index: 8;',
      '  padding: 6px 14px;',
      '  border-radius: 999px;',
      '  background: rgba(255, 253, 248, 0.90);',
      '  border: 1px dashed var(--gold-foil);',
      '  color: var(--gold-deep);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  white-space: nowrap;',
      '  pointer-events: none;',
      '  box-shadow: 0 4px 12px rgba(72, 48, 22, 0.10);',
      '}',
      '.mb-bq-atomizer-btn {',
      '  position: absolute;',
      '  right: 10px;',
      '  bottom: 44px;',
      '  z-index: 9;',
      '  width: 78px;',
      '  min-height: 88px;',
      '  padding: 6px 5px 7px;',
      '  border-radius: 18px;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.56);',
      '  background: linear-gradient(180deg, rgba(255, 253, 248, 0.95) 0%, rgba(245, 233, 212, 0.95) 100%);',
      '  box-shadow: 0 8px 18px rgba(48, 30, 16, 0.18);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 2px;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-bq-atomizer-btn:hover {',
      '  transform: translateY(-2px);',
      '  box-shadow: 0 10px 22px rgba(150, 110, 38, 0.28);',
      '}',
      '.mb-bq-atomizer-btn:active {',
      '  transform: scale(0.94);',
      '}',
      '.mb-bq-atomizer-btn img {',
      '  width: 48px;',
      '  height: 48px;',
      '  object-fit: contain;',
      '  display: block;',
      '  filter: drop-shadow(0 4px 6px rgba(54, 34, 20, 0.22));',
      '  transform-origin: 50% 65%;',
      '}',
      '.mb-bq-atomizer-btn.is-squeezing img {',
      '  animation: mbAtomizerSqueeze 0.42s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '@keyframes mbAtomizerSqueeze {',
      '  0% { transform: scale(1) rotate(0deg); }',
      '  32% { transform: scale(0.86, 1.08) rotate(-8deg); }',
      '  68% { transform: scale(1.07, 0.95) rotate(3deg); }',
      '  100% { transform: scale(1) rotate(0deg); }',
      '}',
      '.mb-bq-atomizer-label {',
      '  font-size: 0.68rem;',
      '  font-weight: 700;',
      '  color: var(--gold-deep);',
      '  line-height: 1.15;',
      '}',
      '.mb-bq-atomizer-count {',
      '  position: absolute;',
      '  top: -6px;',
      '  right: -5px;',
      '  min-width: 22px;',
      '  height: 22px;',
      '  padding: 0 6px;',
      '  border-radius: 999px;',
      '  background: linear-gradient(135deg, #edd08e 0%, var(--gold-foil) 100%);',
      '  border: 1px solid #fffdf8;',
      '  color: #281c10;',
      '  font-size: 0.68rem;',
      '  font-weight: 800;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  box-shadow: 0 3px 8px rgba(48, 30, 14, 0.22);',
      '}',
      '.mb-bq-stem-toolbar-wrap {',
      '  min-height: 48px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-bq-toolbar-idle {',
      '  width: 100%;',
      '  min-height: 48px;',
      '  padding: 8px 12px;',
      '  border-radius: 14px;',
      '  background: rgba(243, 234, 220, 0.68);',
      '  border: 1px dashed rgba(150, 110, 38, 0.36);',
      '  color: var(--ink-soft);',
      '  font-size: 0.78rem;',
      '  font-weight: 600;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  text-align: center;',
      '}',
      '.mb-bq-stem-toolbar {',
      '  width: 100%;',
      '  display: grid;',
      '  grid-template-columns: repeat(4, minmax(0, 1fr));',
      '  gap: 6px;',
      '}',
      '.mb-bq-tool-btn {',
      '  min-height: 48px;',
      '  padding: 6px 4px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.52);',
      '  background: linear-gradient(180deg, #fffdf9 0%, #f3e6d1 100%);',
      '  color: var(--ink);',
      '  font-size: 0.76rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  text-align: center;',
      '  line-height: 1.2;',
      '  box-shadow: 0 2px 6px rgba(48, 30, 16, 0.10);',
      '  transition: transform 0.12s ease, background 0.15s ease;',
      '}',
      '.mb-bq-tool-btn:active {',
      '  transform: scale(0.95);',
      '}',
      '.mb-bq-tool-btn.is-danger {',
      '  border-color: rgba(200, 107, 116, 0.52);',
      '  color: var(--camellia-dark);',
      '  background: linear-gradient(180deg, #fffafb 0%, #f8e5e7 100%);',
      '}',
      '.mb-bq-section {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '}',
      '.mb-bq-section + .mb-bq-section {',
      '  padding-top: 10px;',
      '  border-top: 1px solid rgba(200, 155, 72, 0.24);',
      '}',
      '.mb-bq-sec-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.mb-bq-sec-title {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.96rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  margin: 0;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '}',
      '.mb-bq-sec-step {',
      '  width: 21px;',
      '  height: 21px;',
      '  border-radius: 50%;',
      '  background: linear-gradient(135deg, #edd08e 0%, var(--gold-foil) 100%);',
      '  color: #261b10;',
      '  font-family: Georgia, serif;',
      '  font-size: 0.74rem;',
      '  font-weight: 800;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-bq-sec-hint {',
      '  font-size: 0.75rem;',
      '  color: var(--ink-soft);',
      '  font-weight: 600;',
      '}',
      '.mb-bq-vessel-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '@media (max-width: 540px) {',
      '  .mb-bq-vessel-grid {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}',
      '.mb-bq-vessel-card {',
      '  position: relative;',
      '  min-height: 76px;',
      '  padding: 8px 10px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background: linear-gradient(180deg, #fffdf9 0%, #f5ecde 100%);',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 9px;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: transform 0.14s ease, border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-bq-vessel-card:hover {',
      '  border-color: var(--gold-foil);',
      '}',
      '.mb-bq-vessel-card:active {',
      '  transform: scale(0.97);',
      '}',
      '.mb-bq-vessel-card.is-active {',
      '  border-color: var(--gold-deep);',
      '  background: linear-gradient(180deg, #fffdf6 0%, #f4e3c3 100%);',
      '  box-shadow: inset 0 0 0 1px var(--gold-foil), 0 6px 14px rgba(150, 110, 38, 0.18);',
      '}',
      '.mb-bq-vessel-thumb {',
      '  width: 46px;',
      '  height: 54px;',
      '  flex-shrink: 0;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-bq-vessel-thumb img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '  filter: drop-shadow(0 4px 6px rgba(42, 28, 18, 0.18));',
      '}',
      '.mb-bq-vessel-info {',
      '  min-width: 0;',
      '  flex: 1;',
      '}',
      '.mb-bq-vessel-name {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  line-height: 1.25;',
      '}',
      '.mb-bq-vessel-sub {',
      '  font-size: 0.69rem;',
      '  color: var(--ink-soft);',
      '  margin-top: 2px;',
      '  line-height: 1.25;',
      '}',
      '.mb-bq-bloom-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '@media (max-width: 520px) {',
      '  .mb-bq-bloom-grid {',
      '    grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  }',
      '}',
      '.mb-bq-bloom-card {',
      '  position: relative;',
      '  min-height: 98px;',
      '  padding: 8px 9px;',
      '  border-radius: 15px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background:',
      '    radial-gradient(circle at 50% 24%, rgba(255, 255, 255, 0.92) 0%, transparent 64%),',
      '    linear-gradient(180deg, #fffdf9 0%, #f5ecde 100%);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  text-align: center;',
      '  gap: 3px;',
      '  cursor: grab;',
      '  touch-action: none;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  transition: transform 0.14s ease, border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-bq-bloom-card:hover {',
      '  border-color: var(--gold-foil);',
      '  box-shadow: 0 6px 14px rgba(120, 86, 34, 0.14);',
      '}',
      '.mb-bq-bloom-card:active {',
      '  transform: scale(0.96);',
      '}',
      '.mb-bq-bloom-thumb {',
      '  width: 52px;',
      '  height: 52px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-bq-bloom-thumb img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '  filter: drop-shadow(0 5px 7px rgba(48, 28, 24, 0.18));',
      '  pointer-events: none;',
      '}',
      '.mb-bq-bloom-name {',
      '  font-family: var(--font-serif);',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  color: var(--ink);',
      '  line-height: 1.2;',
      '}',
      '.mb-bq-bloom-meaning {',
      '  font-size: 0.69rem;',
      '  color: var(--camellia-dark);',
      '  font-weight: 600;',
      '  line-height: 1.2;',
      '}',
      '.mb-bq-bloom-badge {',
      '  position: absolute;',
      '  top: 6px;',
      '  right: 6px;',
      '  min-width: 22px;',
      '  height: 20px;',
      '  padding: 0 6px;',
      '  border-radius: 999px;',
      '  background: rgba(76, 114, 96, 0.16);',
      '  border: 1px solid rgba(76, 114, 96, 0.44);',
      '  color: var(--sage-dark);',
      '  font-size: 0.68rem;',
      '  font-weight: 800;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.mb-bq-bloom-badge[hidden] {',
      '  display: none !important;',
      '}',
      '.mb-bq-bow-toggle {',
      '  min-height: 48px;',
      '  padding: 6px 13px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid var(--paper-line);',
      '  background: linear-gradient(180deg, #fffdf9 0%, #f4ead9 100%);',
      '  color: var(--ink);',
      '  font-size: 0.78rem;',
      '  font-weight: 700;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 7px;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.16s ease;',
      '}',
      '.mb-bq-bow-toggle.is-on {',
      '  border-color: var(--gold-deep);',
      '  background: linear-gradient(180deg, #fffcf3 0%, #f3e1bd 100%);',
      '  box-shadow: 0 3px 10px rgba(150, 110, 38, 0.18);',
      '}',
      '.mb-bq-bow-toggle img {',
      '  width: 26px;',
      '  height: 22px;',
      '  object-fit: contain;',
      '}',
      '.mb-bq-preset-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '}',
      '.mb-bq-preset-chip {',
      '  min-height: 48px;',
      '  padding: 7px 12px;',
      '  border-radius: 12px;',
      '  border: 1px solid rgba(200, 155, 72, 0.38);',
      '  background: rgba(255, 253, 248, 0.85);',
      '  color: var(--ink);',
      '  font-size: 0.76rem;',
      '  font-weight: 600;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: all 0.15s ease;',
      '}',
      '.mb-bq-preset-chip.is-active {',
      '  background: linear-gradient(135deg, #f8e8c8 0%, #f4dce0 100%);',
      '  border-color: var(--camellia);',
      '  color: #2b1d1e;',
      '  font-weight: 700;',
      '}',
      '.mb-bq-note-input-wrap {',
      '  position: relative;',
      '  display: flex;',
      '  align-items: center;',
      '}',
      '.mb-bq-note-input {',
      '  width: 100%;',
      '  min-height: 48px;',
      '  padding: 10px 58px 10px 14px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid rgba(200, 155, 72, 0.48);',
      '  background: #fffdf9;',
      '  color: var(--ink);',
      '  font-family: var(--font-serif);',
      '  font-size: 0.9rem;',
      '  font-weight: 700;',
      '  outline: none;',
      '  transition: border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.mb-bq-note-input:focus {',
      '  border-color: var(--camellia);',
      '  box-shadow: 0 0 0 3px rgba(200, 107, 116, 0.16);',
      '}',
      '.mb-bq-note-len {',
      '  position: absolute;',
      '  right: 12px;',
      '  font-size: 0.72rem;',
      '  font-weight: 700;',
      '  color: var(--ink-faint);',
      '  pointer-events: none;',
      '}',
      '.mb-bq-actions {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 9px;',
      '  padding-top: 10px;',
      '  border-top: 1px solid rgba(200, 155, 72, 0.28);',
      '}',
      '.mb-bq-util-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '}',
      '.mb-bq-util-row .mb-btn {',
      '  font-size: 0.83rem;',
      '  padding: 8px 14px;',
      '}',
      '.mb-bq-curate-btn {',
      '  flex: 1 1 180px;',
      '  background: linear-gradient(180deg, #fffdf8 0%, #f4e5c8 100%);',
      '  border-color: var(--gold-foil);',
      '  color: #3a2914;',
      '}',
      '.mb-bq-primary-cta {',
      '  width: 100%;',
      '  min-height: 52px;',
      '  font-family: var(--font-serif);',
      '  font-size: 1.02rem;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function playSfx(name, param) {
    if (MB.audio && typeof MB.audio.sfx === 'function') {
      MB.audio.sfx(name, param);
    }
  }

  function getBloomMeta(type) {
    var list = (MB.art && MB.art.BLOOM_META) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === type) return list[i];
    }
    return list[0] || {
      id: type || 'camellia',
      name: '粉白山茶花',
      meaning: '温柔坚韧',
      xiaoyuWhisper: '小羽说：愿妈妈每天都被鲜花与爱意包围 ✨',
      src: 'assets/bloom-camellia.png',
      defaultScale: 1.0,
      layer: 'front'
    };
  }

  function getVesselMeta(id) {
    var list = (MB.art && MB.art.VESSEL_META) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || { id: 'celadon', name: '宋韵青瓷浮雕瓶', subtitle: '', src: 'assets/vessel-celadon.png' };
  }

  function cloneDesign(d) {
    return {
      vessel: d.vessel || 'celadon',
      stems: (Array.isArray(d.stems) ? d.stems : []).map(function (s) {
        return {
          id: String(s.id || nextStemId()),
          type: String(s.type || 'camellia'),
          x: Number(Number(s.x || 180).toFixed(1)),
          y: Number(Number(s.y || 160).toFixed(1)),
          scale: Number(Number(s.scale || 1).toFixed(2)),
          rot: Number(Number(s.rot || 0).toFixed(1))
        };
      }),
      hasBow: d.hasBow !== false,
      mistCount: Math.max(0, Number(d.mistCount) || 0),
      ribbonNote: typeof d.ribbonNote === 'string' ? d.ribbonNote.slice(0, MAX_NOTE_LEN) : PRESET_NOTES[0]
    };
  }

  function initWorkingDesign() {
    var src = (MB.state && MB.state.bouquetDesign) || {};
    var rawStems = Array.isArray(src.stems) ? src.stems : [];
    var normalized = [];
    for (var i = 0; i < rawStems.length && normalized.length < MAX_STEMS; i++) {
      var s = rawStems[i];
      if (!s || !s.type) continue;
      var meta = getBloomMeta(s.type);
      normalized.push({
        id: String(s.id || nextStemId()),
        type: String(s.type),
        x: clamp(Number(s.x) || 180, 48, 312),
        y: clamp(Number(s.y) || 160, 54, 256),
        scale: clamp(Number(s.scale) || meta.defaultScale || 1, 0.72, 1.42),
        rot: clamp(Number(s.rot) || 0, -55, 55)
      });
    }
    return {
      vessel: src.vessel || 'celadon',
      stems: normalized,
      hasBow: src.hasBow !== false,
      mistCount: Math.max(0, Number(src.mistCount) || 0),
      ribbonNote: typeof src.ribbonNote === 'string' ? src.ribbonNote.slice(0, MAX_NOTE_LEN) : PRESET_NOTES[0]
    };
  }

  function buildFreshCuratedStems() {
    var raw = (MB.art && typeof MB.art.buildCuratedStems === 'function')
      ? MB.art.buildCuratedStems()
      : [];
    return raw.map(function (s) {
      return {
        id: nextStemId(),
        type: s.type,
        x: Number(s.x) || 180,
        y: Number(s.y) || 156,
        scale: Number(s.scale) || getBloomMeta(s.type).defaultScale || 1,
        rot: Number(s.rot) || 0
      };
    });
  }

  function pickNaturalSlot(stems, bloomMeta) {
    var pool = bloomMeta.layer === 'back' ? BACK_SLOTS : FRONT_SLOTS;
    var bestSlot = pool[0];
    var bestMinDist = -1;

    for (var i = 0; i < pool.length; i++) {
      var cand = pool[i];
      var minDist = 1e9;
      for (var j = 0; j < stems.length; j++) {
        var dx = stems[j].x - cand.x;
        var dy = stems[j].y - cand.y;
        var d2 = Math.sqrt(dx * dx + dy * dy);
        if (d2 < minDist) minDist = d2;
      }
      if (stems.length === 0) {
        bestSlot = pool[0];
        break;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestSlot = cand;
      }
    }

    var jitterX = (Math.random() - 0.5) * 8;
    var jitterY = (Math.random() - 0.5) * 8;
    var jitterRot = (Math.random() - 0.5) * 5;

    return {
      x: clamp(Math.round(bestSlot.x + jitterX), 56, 304),
      y: clamp(Math.round(bestSlot.y + jitterY), 64, 244),
      rot: clamp(Math.round(bestSlot.rot + jitterRot), -45, 45)
    };
  }

  function renderBouquetScene(containerEl) {
    if (!containerEl) return function () {};
    injectStyles();

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'xiaoyuHost',
        'vesselCeladon',
        'vesselSilk',
        'vesselHatbox',
        'bloomCamellia',
        'bloomPeony',
        'bloomRose',
        'bloomLily',
        'bloomFreesia',
        'bloomEucalyptus',
        'crystalAtomizer',
        'satinBow'
      ]);
    }

    if (MB.audio && typeof MB.audio.playTrack === 'function') {
      MB.audio.playTrack('flower_waltz', 900);
    }

    var disposed = false;
    var timers = [];
    var workingDesign = initWorkingDesign();
    var selectedStemId = null;
    var currentStageEl = null;
    var activeGhostEl = null;
    var removeGlobalDragListeners = null;

    function later(fn, ms) {
      var id = setTimeout(function () {
        if (!disposed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function syncWorkingState() {
      if (MB.state) {
        MB.state.bouquetDesign = cloneDesign(workingDesign);
      }
    }

    function clearActiveDrag() {
      if (removeGlobalDragListeners) {
        removeGlobalDragListeners();
        removeGlobalDragListeners = null;
      }
      if (activeGhostEl && activeGhostEl.parentNode) {
        activeGhostEl.parentNode.removeChild(activeGhostEl);
      }
      activeGhostEl = null;
      if (alcoveEl) {
        alcoveEl.classList.remove('is-drop-ready');
      }
    }

    containerEl.innerHTML = '';

    var rootGrid = document.createElement('div');
    rootGrid.className = 'mb-bouquet-scene';

    var stagePanel = document.createElement('section');
    stagePanel.className = 'mb-card mb-bq-panel mb-bq-stage-panel';

    var stageTop = document.createElement('div');
    stageTop.className = 'mb-bq-stage-top';

    var atelierBadge = document.createElement('span');
    atelierBadge.className = 'mb-bq-atelier-badge';
    atelierBadge.textContent = 'ATELIER I · 晨露花房';

    var stemCountPill = document.createElement('span');
    stemCountPill.className = 'mb-bq-count-pill';

    stageTop.appendChild(atelierBadge);
    stageTop.appendChild(stemCountPill);
    stagePanel.appendChild(stageTop);

    var whisperBox = document.createElement('div');
    whisperBox.className = 'mb-bq-whisper';

    var whisperAvatar = document.createElement('div');
    whisperAvatar.className = 'mb-bq-whisper-avatar';
    var avatarImg = document.createElement('img');
    avatarImg.src = (MB.art && MB.art.ASSETS && MB.art.ASSETS.xiaoyuHost) || 'assets/xiaoyu-host.png';
    avatarImg.alt = '小羽';
    avatarImg.decoding = 'async';
    whisperAvatar.appendChild(avatarImg);

    var whisperBody = document.createElement('div');
    whisperBody.className = 'mb-bq-whisper-body';
    var whisperTag = document.createElement('div');
    whisperTag.className = 'mb-bq-whisper-tag';
    whisperTag.textContent = '✦ 小羽的花房悄悄话';
    var whisperTextEl = document.createElement('div');
    whisperTextEl.className = 'mb-bq-whisper-text';
    whisperTextEl.textContent = workingDesign.stems.length > 0
      ? '妈妈欢迎回到晨露花房！点选瓶中花朵可微调倾角，也能继续添置新花材哦 ✨'
      : '妈妈快看！先选一只喜欢的花器，再轻点或拖动鲜花插进瓶口吧 🌸';

    whisperBody.appendChild(whisperTag);
    whisperBody.appendChild(whisperTextEl);
    whisperBox.appendChild(whisperAvatar);
    whisperBox.appendChild(whisperBody);
    stagePanel.appendChild(whisperBox);

    function setWhisper(msg) {
      if (!msg) return;
      whisperTextEl.textContent = msg;
      whisperBox.classList.remove('is-pop');
      void whisperBox.offsetWidth;
      whisperBox.classList.add('is-pop');
      later(function () {
        whisperBox.classList.remove('is-pop');
      }, 280);
    }

    var alcoveEl = document.createElement('div');
    alcoveEl.className = 'mb-bq-alcove';

    var emptyHintEl = document.createElement('div');
    emptyHintEl.className = 'mb-bq-empty-hint';
    emptyHintEl.textContent = '✦ 轻点右侧花材或拖入瓶口插花 ✦';
    alcoveEl.appendChild(emptyHintEl);

    var stageMountEl = document.createElement('div');
    stageMountEl.className = 'mb-bq-stage-mount';
    alcoveEl.appendChild(stageMountEl);

    var atomizerBtn = document.createElement('button');
    atomizerBtn.type = 'button';
    atomizerBtn.className = 'mb-bq-atomizer-btn';
    atomizerBtn.setAttribute('aria-label', '喷洒晨露香氛');

    var atomizerImg = document.createElement('img');
    atomizerImg.src = (MB.art && MB.art.ASSETS && MB.art.ASSETS.crystalAtomizer) || 'assets/crystal-atomizer.png';
    atomizerImg.alt = '复古水晶香氛喷雾瓶';
    atomizerImg.decoding = 'async';

    var atomizerLabel = document.createElement('span');
    atomizerLabel.className = 'mb-bq-atomizer-label';
    atomizerLabel.textContent = '晨露香氛';

    var atomizerCountEl = document.createElement('span');
    atomizerCountEl.className = 'mb-bq-atomizer-count';

    atomizerBtn.appendChild(atomizerImg);
    atomizerBtn.appendChild(atomizerLabel);
    atomizerBtn.appendChild(atomizerCountEl);

    atomizerBtn.addEventListener('pointerdown', function (ev) {
      ev.stopPropagation();
    });

    atomizerBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      atomizerBtn.classList.remove('is-squeezing');
      void atomizerBtn.offsetWidth;
      atomizerBtn.classList.add('is-squeezing');
      later(function () {
        atomizerBtn.classList.remove('is-squeezing');
      }, 450);

      playSfx('mistSpray');
      if (currentStageEl && typeof currentStageEl.triggerMistBurst === 'function') {
        currentStageEl.triggerMistBurst(0.54, 0.36);
        later(function () {
          if (currentStageEl && typeof currentStageEl.triggerMistBurst === 'function') {
            currentStageEl.triggerMistBurst(0.44, 0.42);
          }
        }, 120);
      }

      workingDesign.mistCount = (Number(workingDesign.mistCount) || 0) + 1;
      syncWorkingState();
      syncAtomizerBadge();
      setWhisper('✨ 晨露香氛洒在花瓣上啦，愿妈妈每天都被花香包围！');
    });

    alcoveEl.appendChild(atomizerBtn);

    alcoveEl.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('.mb-bouquet-stem-item') || ev.target.closest('.mb-bq-atomizer-btn')) {
        return;
      }
      if (selectedStemId !== null) {
        selectedStemId = null;
        syncSelectedStemClasses();
        renderStemToolbar();
      }
    });

    stagePanel.appendChild(alcoveEl);

    var stemToolbarWrap = document.createElement('div');
    stemToolbarWrap.className = 'mb-bq-stem-toolbar-wrap';
    stagePanel.appendChild(stemToolbarWrap);

    var workbenchPanel = document.createElement('section');
    workbenchPanel.className = 'mb-card mb-bq-panel mb-bq-workbench-panel';

    var secVessel = document.createElement('div');
    secVessel.className = 'mb-bq-section';

    var secVesselHead = document.createElement('div');
    secVesselHead.className = 'mb-bq-sec-head';
    var secVesselTitle = document.createElement('h2');
    secVesselTitle.className = 'mb-bq-sec-title';
    secVesselTitle.innerHTML = '<span class="mb-bq-sec-step">1</span><span>挑选花器</span>';
    var secVesselHint = document.createElement('span');
    secVesselHint.className = 'mb-bq-sec-hint';
    secVesselHint.textContent = '三款高定器皿随心切换';
    secVesselHead.appendChild(secVesselTitle);
    secVesselHead.appendChild(secVesselHint);
    secVessel.appendChild(secVesselHead);

    var vesselGrid = document.createElement('div');
    vesselGrid.className = 'mb-bq-vessel-grid';
    var vesselCardEls = {};
    var vessels = (MB.art && MB.art.VESSEL_META) || [];

    for (var v = 0; v < vessels.length; v++) {
      (function (vMeta) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mb-bq-vessel-card';
        btn.dataset.vesselId = vMeta.id;

        var thumb = document.createElement('div');
        thumb.className = 'mb-bq-vessel-thumb';
        var img = document.createElement('img');
        img.src = vMeta.src;
        img.alt = vMeta.name;
        img.decoding = 'async';
        thumb.appendChild(img);

        var info = document.createElement('div');
        info.className = 'mb-bq-vessel-info';
        var nameEl = document.createElement('div');
        nameEl.className = 'mb-bq-vessel-name';
        nameEl.textContent = vMeta.name;
        var subEl = document.createElement('div');
        subEl.className = 'mb-bq-vessel-sub';
        subEl.textContent = vMeta.subtitle || '';
        info.appendChild(nameEl);
        info.appendChild(subEl);

        btn.appendChild(thumb);
        btn.appendChild(info);

        btn.addEventListener('click', function () {
          if (workingDesign.vessel === vMeta.id) return;
          workingDesign.vessel = vMeta.id;
          playSfx('tap');
          syncWorkingState();
          syncVesselCards();
          refreshStage();
          setWhisper('小羽说：换上了「' + vMeta.name + '」，优雅气质最衬妈妈啦 ✨');
        });

        vesselCardEls[vMeta.id] = btn;
        vesselGrid.appendChild(btn);
      })(vessels[v]);
    }
    secVessel.appendChild(vesselGrid);
    workbenchPanel.appendChild(secVessel);

    var secBlooms = document.createElement('div');
    secBlooms.className = 'mb-bq-section';

    var secBloomsHead = document.createElement('div');
    secBloomsHead.className = 'mb-bq-sec-head';
    var secBloomsTitle = document.createElement('h2');
    secBloomsTitle.className = 'mb-bq-sec-title';
    secBloomsTitle.innerHTML = '<span class="mb-bq-sec-step">2</span><span>添置鲜花花材</span>';
    var secBloomsHint = document.createElement('span');
    secBloomsHint.className = 'mb-bq-sec-hint';
    secBloomsHint.textContent = '轻点一键入瓶 · 按住拖入花束';
    secBloomsHead.appendChild(secBloomsTitle);
    secBloomsHead.appendChild(secBloomsHint);
    secBlooms.appendChild(secBloomsHead);

    var bloomGrid = document.createElement('div');
    bloomGrid.className = 'mb-bq-bloom-grid';
    var bloomBadgeEls = {};
    var blooms = (MB.art && MB.art.BLOOM_META) || [];

    function addStemToBouquet(bMeta, customPos) {
      if (workingDesign.stems.length >= MAX_STEMS) {
        playSfx('tap');
        setWhisper('小羽说：花瓶已经插满 ' + MAX_STEMS + ' 枝鲜花啦！可点选花枝取下或微调哦 💐');
        if (typeof MB.toast === 'function') {
          MB.toast('💐 花束已满 ' + MAX_STEMS + ' 枝，可点选瓶中花朵微调或撤回');
        }
        return null;
      }

      var slot = customPos || pickNaturalSlot(workingDesign.stems, bMeta);
      var stem = {
        id: nextStemId(),
        type: bMeta.id,
        x: clamp(Number(slot.x) || 180, 48, 312),
        y: clamp(Number(slot.y) || 156, 54, 256),
        scale: Number((bMeta.defaultScale || 1).toFixed(2)),
        rot: clamp(Number(slot.rot) || 0, -55, 55)
      };

      workingDesign.stems.push(stem);
      selectedStemId = stem.id;
      playSfx('stemPlace');
      syncWorkingState();
      refreshStage();
      syncCountsAndButtons();
      renderStemToolbar();
      setWhisper(bMeta.xiaoyuWhisper);
      return stem;
    }

    for (var b = 0; b < blooms.length; b++) {
      (function (bMeta) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'mb-bq-bloom-card';
        card.dataset.bloomId = bMeta.id;

        var badge = document.createElement('span');
        badge.className = 'mb-bq-bloom-badge';
        badge.hidden = true;
        bloomBadgeEls[bMeta.id] = badge;

        var thumb = document.createElement('div');
        thumb.className = 'mb-bq-bloom-thumb';
        var img = document.createElement('img');
        img.src = bMeta.src;
        img.alt = bMeta.name;
        img.decoding = 'async';
        thumb.appendChild(img);

        var nameEl = document.createElement('div');
        nameEl.className = 'mb-bq-bloom-name';
        nameEl.textContent = bMeta.name;

        var meaningEl = document.createElement('div');
        meaningEl.className = 'mb-bq-bloom-meaning';
        meaningEl.textContent = bMeta.meaning;

        card.appendChild(badge);
        card.appendChild(thumb);
        card.appendChild(nameEl);
        card.appendChild(meaningEl);

        var suppressClickUntil = 0;

        card.addEventListener('pointerdown', function (ev) {
          if (ev.button !== undefined && ev.button !== 0) return;
          ev.preventDefault();
          clearActiveDrag();

          var pointerId = ev.pointerId;
          var startX = ev.clientX;
          var startY = ev.clientY;
          var dragging = false;

          function updateGhostPosition(cx, cy) {
            if (!activeGhostEl) return;
            activeGhostEl.style.left = cx + 'px';
            activeGhostEl.style.top = cy + 'px';
            var rect = (currentStageEl || alcoveEl).getBoundingClientRect();
            var visualX = cx;
            var visualY = cy - DRAG_OFFSET_Y;
            var over =
              visualX >= rect.left - 34 &&
              visualX <= rect.right + 34 &&
              visualY >= rect.top - 36 &&
              visualY <= rect.bottom + 24;
            alcoveEl.classList.toggle('is-drop-ready', over);
          }

          function onMove(moveEv) {
            if (moveEv.pointerId !== pointerId) return;
            var dx = moveEv.clientX - startX;
            var dy = moveEv.clientY - startY;
            if (!dragging && Math.sqrt(dx * dx + dy * dy) >= DRAG_THRESHOLD_PX) {
              dragging = true;
              var ghost = document.createElement('div');
              ghost.className = 'mb-drag-ghost';
              var gImg = document.createElement('img');
              gImg.src = bMeta.src;
              gImg.alt = bMeta.name;
              ghost.appendChild(gImg);
              document.body.appendChild(ghost);
              activeGhostEl = ghost;
            }
            if (dragging) {
              updateGhostPosition(moveEv.clientX, moveEv.clientY);
            }
          }

          function onEnd(endEv) {
            if (endEv.pointerId !== pointerId) return;
            var wasDragging = dragging;
            var endX = endEv.clientX;
            var endY = endEv.clientY;
            clearActiveDrag();
            suppressClickUntil = Date.now() + 420;

            if (endEv.type === 'pointercancel') return;

            if (!wasDragging) {
              addStemToBouquet(bMeta, null);
              return;
            }

            var targetEl = currentStageEl || alcoveEl;
            var rect = targetEl.getBoundingClientRect();
            var visualX = endX;
            var visualY = endY - DRAG_OFFSET_Y;
            var inside =
              rect.width > 0 &&
              rect.height > 0 &&
              visualX >= rect.left - 34 &&
              visualX <= rect.right + 34 &&
              visualY >= rect.top - 36 &&
              visualY <= rect.bottom + 24;

            if (inside) {
              var lx = clamp(((visualX - rect.left) / rect.width) * 360, 52, 308);
              var ly = clamp(((visualY - rect.top) / rect.height) * 420, 58, 250);
              var naturalRot = clamp(Math.round(((lx - 180) / 115) * 24 + (Math.random() - 0.5) * 6), -38, 38);
              addStemToBouquet(bMeta, { x: lx, y: ly, rot: naturalRot });
            }
          }

          window.addEventListener('pointermove', onMove, { passive: true });
          window.addEventListener('pointerup', onEnd);
          window.addEventListener('pointercancel', onEnd);

          removeGlobalDragListeners = function () {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onEnd);
            window.removeEventListener('pointercancel', onEnd);
          };
        });

        card.addEventListener('click', function () {
          if (Date.now() < suppressClickUntil) return;
          addStemToBouquet(bMeta, null);
        });

        bloomGrid.appendChild(card);
      })(blooms[b]);
    }

    secBlooms.appendChild(bloomGrid);
    workbenchPanel.appendChild(secBlooms);

    var secRibbon = document.createElement('div');
    secRibbon.className = 'mb-bq-section';

    var secRibbonHead = document.createElement('div');
    secRibbonHead.className = 'mb-bq-sec-head';
    var secRibbonTitle = document.createElement('h2');
    secRibbonTitle.className = 'mb-bq-sec-title';
    secRibbonTitle.innerHTML = '<span class="mb-bq-sec-step">3</span><span>丝带与花卡寄语</span>';

    var bowToggleBtn = document.createElement('button');
    bowToggleBtn.type = 'button';
    bowToggleBtn.className = 'mb-bq-bow-toggle';
    var bowIcon = document.createElement('img');
    bowIcon.src = (MB.art && MB.art.ASSETS && MB.art.ASSETS.satinBow) || 'assets/satin-bow.png';
    bowIcon.alt = '香槟丝带';
    bowIcon.decoding = 'async';
    var bowLabelSpan = document.createElement('span');
    bowToggleBtn.appendChild(bowIcon);
    bowToggleBtn.appendChild(bowLabelSpan);

    bowToggleBtn.addEventListener('click', function () {
      workingDesign.hasBow = !workingDesign.hasBow;
      playSfx('tap');
      syncWorkingState();
      syncBowButton();
      refreshStage();
      setWhisper(workingDesign.hasBow
        ? '小羽说：系上香槟金丝缎蝴蝶结，仪式感一下子拉满啦 🎀'
        : '小羽说：取下蝴蝶结露出器皿线条，也很清雅大方呢 ✨');
    });

    secRibbonHead.appendChild(secRibbonTitle);
    secRibbonHead.appendChild(bowToggleBtn);
    secRibbon.appendChild(secRibbonHead);

    var presetRow = document.createElement('div');
    presetRow.className = 'mb-bq-preset-row';
    var presetChipEls = [];

    for (var p = 0; p < PRESET_NOTES.length; p++) {
      (function (noteText) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'mb-bq-preset-chip';
        chip.textContent = '✦ ' + noteText;
        chip.addEventListener('click', function () {
          workingDesign.ribbonNote = noteText.slice(0, MAX_NOTE_LEN);
          noteInput.value = workingDesign.ribbonNote;
          playSfx('tap');
          syncWorkingState();
          syncRibbonTagLive();
          syncPresetChips();
        });
        presetChipEls.push({ text: noteText, el: chip });
        presetRow.appendChild(chip);
      })(PRESET_NOTES[p]);
    }
    secRibbon.appendChild(presetRow);

    var noteInputWrap = document.createElement('div');
    noteInputWrap.className = 'mb-bq-note-input-wrap';

    var noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'mb-bq-note-input';
    noteInput.maxLength = MAX_NOTE_LEN;
    noteInput.value = workingDesign.ribbonNote;
    noteInput.placeholder = '写一句系在丝带上的生日祝福（最多28字）…';
    noteInput.setAttribute('aria-label', '花束丝带祝福语');

    var noteLenEl = document.createElement('span');
    noteLenEl.className = 'mb-bq-note-len';

    noteInput.addEventListener('input', function () {
      var val = (noteInput.value || '').slice(0, MAX_NOTE_LEN);
      if (noteInput.value !== val) {
        noteInput.value = val;
      }
      workingDesign.ribbonNote = val;
      syncWorkingState();
      syncRibbonTagLive();
      syncPresetChips();
    });

    noteInputWrap.appendChild(noteInput);
    noteInputWrap.appendChild(noteLenEl);
    secRibbon.appendChild(noteInputWrap);
    workbenchPanel.appendChild(secRibbon);

    var actionsWrap = document.createElement('div');
    actionsWrap.className = 'mb-bq-actions';

    var utilRow = document.createElement('div');
    utilRow.className = 'mb-bq-util-row';

    var curateBtn = document.createElement('button');
    curateBtn.type = 'button';
    curateBtn.className = 'mb-btn mb-bq-curate-btn';
    curateBtn.textContent = '✨ 小羽花艺师一键搭配';
    curateBtn.addEventListener('click', function () {
      workingDesign.stems = buildFreshCuratedStems();
      workingDesign.hasBow = true;
      workingDesign.mistCount = Math.max(1, (Number(workingDesign.mistCount) || 0) + 1);
      if (!workingDesign.ribbonNote || !workingDesign.ribbonNote.trim()) {
        workingDesign.ribbonNote = PRESET_NOTES[0];
        noteInput.value = workingDesign.ribbonNote;
      }
      selectedStemId = null;
      syncWorkingState();
      syncBowButton();
      syncPresetChips();
      syncAtomizerBadge();
      syncCountsAndButtons();
      refreshStage();
      renderStemToolbar();

      playSfx('mistSpray');
      later(function () {
        playSfx('stemPlace');
      }, 95);

      if (currentStageEl && typeof currentStageEl.triggerMistBurst === 'function') {
        currentStageEl.triggerMistBurst(0.5, 0.38);
      }
      setWhisper('✨ 小羽已为妈妈搭配好 8 枝法式高定花束，还洒上了晨露香氛哦！');
    });

    var undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'mb-btn';
    undoBtn.textContent = '↩ 撤回上一枝';
    undoBtn.addEventListener('click', function () {
      if (workingDesign.stems.length === 0) return;
      var removed = workingDesign.stems.pop();
      if (removed && selectedStemId === removed.id) {
        selectedStemId = null;
      }
      playSfx('tap');
      syncWorkingState();
      refreshStage();
      syncCountsAndButtons();
      renderStemToolbar();
    });

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'mb-btn';
    clearBtn.textContent = '清空重插';
    clearBtn.addEventListener('click', function () {
      if (workingDesign.stems.length === 0) return;
      workingDesign.stems = [];
      selectedStemId = null;
      playSfx('tap');
      syncWorkingState();
      refreshStage();
      syncCountsAndButtons();
      renderStemToolbar();
      setWhisper('花瓶已清空啦，妈妈可以重新挑选喜欢的鲜花自由插瓶 ✨');
    });

    utilRow.appendChild(curateBtn);
    utilRow.appendChild(undoBtn);
    utilRow.appendChild(clearBtn);

    var saveCtaBtn = document.createElement('button');
    saveCtaBtn.type = 'button';
    saveCtaBtn.className = 'mb-btn mb-btn-gold mb-bq-primary-cta';
    saveCtaBtn.textContent = '💐 系好丝带，珍藏这束高定鲜花 →';
    saveCtaBtn.addEventListener('click', function () {
      if (workingDesign.stems.length === 0) {
        workingDesign.stems = buildFreshCuratedStems();
        workingDesign.hasBow = true;
        workingDesign.mistCount = Math.max(1, Number(workingDesign.mistCount) || 0);
        refreshStage();
        syncBowButton();
        syncAtomizerBadge();
        syncCountsAndButtons();
        if (currentStageEl && typeof currentStageEl.triggerMistBurst === 'function') {
          currentStageEl.triggerMistBurst(0.5, 0.38);
        }
      }
      if (!workingDesign.ribbonNote || !workingDesign.ribbonNote.trim()) {
        workingDesign.ribbonNote = PRESET_NOTES[0];
        noteInput.value = workingDesign.ribbonNote;
        syncRibbonTagLive();
        syncPresetChips();
      }

      selectedStemId = null;
      syncSelectedStemClasses();
      renderStemToolbar();

      var finalCopy = cloneDesign(workingDesign);
      if (MB.state) {
        MB.state.bouquetDesign = finalCopy;
      }
      if (typeof MB.saveState === 'function') {
        MB.saveState();
      }
      if (typeof MB.awardCharm === 'function') {
        MB.awardCharm('bouquet');
      }
    });

    actionsWrap.appendChild(utilRow);
    actionsWrap.appendChild(saveCtaBtn);
    workbenchPanel.appendChild(actionsWrap);

    function findSelectedStem() {
      if (!selectedStemId) return null;
      for (var i = 0; i < workingDesign.stems.length; i++) {
        if (workingDesign.stems[i].id === selectedStemId) {
          return workingDesign.stems[i];
        }
      }
      return null;
    }

    function syncSelectedStemClasses() {
      if (!currentStageEl) return;
      var items = currentStageEl.querySelectorAll('.mb-bouquet-stem-item');
      for (var i = 0; i < items.length; i++) {
        var isSel = selectedStemId && items[i].dataset.stemId === selectedStemId;
        items[i].classList.toggle('is-selected', Boolean(isSel));
      }
    }

    function handlePlacedStemPointerDown(ev, stem, itemEl) {
      if (ev.button !== undefined && ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();
      clearActiveDrag();

      selectedStemId = stem.id;
      syncSelectedStemClasses();
      renderStemToolbar();

      var bMeta = getBloomMeta(stem.type);
      setWhisper(bMeta.xiaoyuWhisper);
      playSfx('tap');

      var pointerId = ev.pointerId;
      var startX = ev.clientX;
      var startY = ev.clientY;
      var origX = Number(stem.x) || 180;
      var origY = Number(stem.y) || 160;
      var origWasBack = bMeta.layer === 'back' && origY < 172;
      var moved = false;
      var stageRect = (currentStageEl || alcoveEl).getBoundingClientRect();

      try {
        if (itemEl.setPointerCapture) {
          itemEl.setPointerCapture(pointerId);
        }
      } catch (_err) {}

      function onMove(moveEv) {
        if (moveEv.pointerId !== pointerId) return;
        if (!stageRect.width || !stageRect.height) return;
        var dxPx = moveEv.clientX - startX;
        var dyPx = moveEv.clientY - startY;
        if (!moved && Math.abs(dxPx) + Math.abs(dyPx) < 3) return;
        moved = true;

        var nx = clamp(origX + (dxPx / stageRect.width) * 360, 48, 312);
        var ny = clamp(origY + (dyPx / stageRect.height) * 420, 54, 256);
        stem.x = Number(nx.toFixed(1));
        stem.y = Number(ny.toFixed(1));

        itemEl.style.left = ((stem.x / 360) * 100).toFixed(2) + '%';
        itemEl.style.top = ((stem.y / 420) * 100).toFixed(2) + '%';
      }

      function onEnd(endEv) {
        if (endEv.pointerId !== pointerId) return;
        try {
          if (itemEl.releasePointerCapture && itemEl.hasPointerCapture && itemEl.hasPointerCapture(pointerId)) {
            itemEl.releasePointerCapture(pointerId);
          }
        } catch (_err) {}
        clearActiveDrag();

        if (moved) {
          syncWorkingState();
          var nowBack = bMeta.layer === 'back' && stem.y < 172;
          if (nowBack !== origWasBack) {
            refreshStage();
          }
        }
      }

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);

      removeGlobalDragListeners = function () {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };
    }

    function renderStemToolbar() {
      stemToolbarWrap.innerHTML = '';
      var sel = findSelectedStem();
      if (!sel) {
        var idle = document.createElement('div');
        idle.className = 'mb-bq-toolbar-idle';
        idle.textContent = workingDesign.stems.length > 0
          ? '✦ 点选或拖动瓶中花枝，可自由移动位置与微调姿态'
          : '✦ 挑选右侧鲜花入瓶后，可点选花枝微调角度与大小';
        stemToolbarWrap.appendChild(idle);
        return;
      }

      var bar = document.createElement('div');
      bar.className = 'mb-bq-stem-toolbar';

      function makeToolBtn(label, extraClass, onClick) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mb-bq-tool-btn' + (extraClass ? ' ' + extraClass : '');
        b.textContent = label;
        b.addEventListener('pointerdown', function (ev) {
          ev.stopPropagation();
        });
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          onClick();
        });
        return b;
      }

      bar.appendChild(makeToolBtn('↺ 微调左倾', '', function () {
        sel.rot = clamp((Number(sel.rot) || 0) - 8, -55, 55);
        playSfx('tap');
        syncWorkingState();
        refreshStage();
      }));

      bar.appendChild(makeToolBtn('↻ 微调右倾', '', function () {
        sel.rot = clamp((Number(sel.rot) || 0) + 8, -55, 55);
        playSfx('tap');
        syncWorkingState();
        refreshStage();
      }));

      bar.appendChild(makeToolBtn('＋ 放大一点', '', function () {
        var bMeta = getBloomMeta(sel.type);
        var cur = Number(sel.scale) || bMeta.defaultScale || 1;
        var next = cur + 0.09;
        if (next > 1.36) next = 0.86;
        sel.scale = Number(next.toFixed(2));
        playSfx('tap');
        syncWorkingState();
        refreshStage();
      }));

      bar.appendChild(makeToolBtn('✕ 取下这枝', 'is-danger', function () {
        workingDesign.stems = workingDesign.stems.filter(function (s) {
          return s.id !== sel.id;
        });
        selectedStemId = null;
        playSfx('tap');
        syncWorkingState();
        refreshStage();
        syncCountsAndButtons();
        renderStemToolbar();
      }));

      stemToolbarWrap.appendChild(bar);
    }

    function refreshStage() {
      if (!MB.art || typeof MB.art.renderBouquetStage !== 'function') return;
      stageMountEl.innerHTML = '';
      currentStageEl = MB.art.renderBouquetStage(workingDesign, {
        interactiveStems: true,
        selectedStemId: selectedStemId,
        onStemPointerDown: handlePlacedStemPointerDown
      });
      stageMountEl.appendChild(currentStageEl);
      emptyHintEl.hidden = workingDesign.stems.length > 0;
    }

    function syncRibbonTagLive() {
      if (!currentStageEl) return;
      var tagEl = currentStageEl.querySelector('.mb-bouquet-ribbon-tag');
      var note = workingDesign.ribbonNote;
      if (note) {
        if (!tagEl) {
          tagEl = document.createElement('div');
          tagEl.className = 'mb-bouquet-ribbon-tag';
          var mistEl = currentStageEl.querySelector('.mb-bouquet-mist-layer');
          if (mistEl) {
            currentStageEl.insertBefore(tagEl, mistEl);
          } else {
            currentStageEl.appendChild(tagEl);
          }
        }
        tagEl.textContent = '✦ ' + note;
      } else if (tagEl && tagEl.parentNode) {
        tagEl.parentNode.removeChild(tagEl);
      }
    }

    function syncVesselCards() {
      var keys = Object.keys(vesselCardEls);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var isAct = workingDesign.vessel === k;
        vesselCardEls[k].classList.toggle('is-active', isAct);
        vesselCardEls[k].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      }
    }

    function syncBowButton() {
      var on = workingDesign.hasBow !== false;
      bowToggleBtn.classList.toggle('is-on', on);
      bowToggleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bowLabelSpan.textContent = on ? '香槟丝缎蝴蝶结 · 已系' : '香槟丝缎蝴蝶结 · 未系';
    }

    function syncPresetChips() {
      var cur = workingDesign.ribbonNote || '';
      for (var i = 0; i < presetChipEls.length; i++) {
        var match = presetChipEls[i].text === cur;
        presetChipEls[i].el.classList.toggle('is-active', match);
      }
      noteLenEl.textContent = cur.length + '/' + MAX_NOTE_LEN;
    }

    function syncAtomizerBadge() {
      var cnt = Math.max(0, Number(workingDesign.mistCount) || 0);
      atomizerCountEl.hidden = cnt <= 0;
      atomizerCountEl.textContent = '×' + cnt;
    }

    function syncCountsAndButtons() {
      var total = workingDesign.stems.length;
      stemCountPill.textContent = '已插 ' + total + ' / ' + MAX_STEMS + ' 枝';
      emptyHintEl.hidden = total > 0;
      undoBtn.disabled = total === 0;
      clearBtn.disabled = total === 0;

      var counts = {};
      for (var i = 0; i < total; i++) {
        var t = workingDesign.stems[i].type;
        counts[t] = (counts[t] || 0) + 1;
      }
      var bKeys = Object.keys(bloomBadgeEls);
      for (var k = 0; k < bKeys.length; k++) {
        var id = bKeys[k];
        var c = counts[id] || 0;
        bloomBadgeEls[id].hidden = c === 0;
        if (c > 0) {
          bloomBadgeEls[id].textContent = '×' + c;
        }
      }
    }

    syncVesselCards();
    syncBowButton();
    syncPresetChips();
    syncAtomizerBadge();
    syncCountsAndButtons();
    refreshStage();
    renderStemToolbar();

    rootGrid.appendChild(stagePanel);
    rootGrid.appendChild(workbenchPanel);
    containerEl.appendChild(rootGrid);

    return function cleanup() {
      disposed = true;
      clearActiveDrag();
      for (var i = 0; i < timers.length; i++) {
        clearTimeout(timers[i]);
      }
      timers.length = 0;
    };
  }

  MB.scenes.bouquet = renderBouquetScene;
})();
