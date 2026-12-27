(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var MB = (root.MB = root.MB || {});
  MB.scenes = MB.scenes || {};

  var STORAGE_KEY = 'xiaoyu-mom-birthday-2026-v1';
  MB.STORAGE_KEY = STORAGE_KEY;

  var VALID_SCENES = ['lite', 'prologue', 'hub', 'bouquet', 'cake', 'melody', 'finale'];
  var CHARM_KEYS = ['bouquet', 'cake', 'melody'];
  var VOUCHER_KEYS = ['massage', 'hug', 'homework', 'teatime'];
  var VALID_VESSELS = ['celadon', 'silk', 'hatbox'];
  var VALID_FLAVORS = ['rosepeach', 'earlgrey', 'pistachio'];
  var VALID_CANDLES = ['18', 'trio', 'star'];

  var DEFAULT_RECIPIENT = '最爱的妈妈';
  var DEFAULT_SENDER = '永远爱你的小羽';
  var DEFAULT_RIBBON_NOTE = '愿妈妈岁岁常欢愉，永远如花般明媚自在';
  var DEFAULT_PLAQUE_TEXT = '妈妈永远18岁';

  var DEFAULT_TRACKS = [
    {
      id: 'la_vie_en_rose',
      title: 'La Vie en Rose',
      cnTitle: '玫瑰人生',
      sceneNote: '法式沙龙钢琴与大提琴华尔兹'
    },
    {
      id: 'flower_waltz',
      title: 'Valse des Fleurs',
      cnTitle: '花之圆舞曲',
      sceneNote: '竖琴与钢片琴室内乐圆舞曲'
    },
    {
      id: 'birthday_nocturne',
      title: 'Happy Birthday Nocturne',
      cnTitle: '星光生日夜曲',
      sceneNote: '肖邦风钢琴弦乐生日特别编曲'
    }
  ];

  var CHARM_META = {
    bouquet: {
      key: 'bouquet',
      shortLabel: '晨露花房',
      fullLabel: '晨露花房徽章',
      assetKey: 'charmBouquet',
      fallbackSrc: 'assets/charm-bouquet.png',
      awardTitle: '点亮「晨露花房 · 山茶鎏金徽章」',
      awardCopy: '小羽捧着花束眼睛亮晶晶：“哇，妈妈亲手搭配的花束太温柔太高级啦！小羽已经系好香槟丝带，把它悄悄摆进你的终章生日贺卡里喽！”'
    },
    cake: {
      key: 'cake',
      shortLabel: '微光甜品',
      fullLabel: '微光甜品徽章',
      assetKey: 'charmCake',
      fallbackSrc: 'assets/charm-cake.png',
      awardTitle: '点亮「微光甜品 · 金烛甜点徽章」',
      awardCopy: '小羽和绒绒小兔开心地拍手欢呼：“好漂亮的双层生日蛋糕呀！等一下到了烛光仪式，妈妈就可以闭上眼睛对着它许愿吹蜡烛啦！”'
    },
    melody: {
      key: 'melody',
      shortLabel: '星光琴房',
      fullLabel: '星光琴房徽章',
      assetKey: 'charmMelody',
      fallbackSrc: 'assets/charm-melody.png',
      awardTitle: '点亮「星光琴房 · 八音盒鎏金徽章」',
      awardCopy: '小羽轻轻抱住妈妈的胳膊：“每一颗金色音符里都藏着小羽最喜欢的母女时光，谢谢妈妈把小羽长大的每一天都照得暖洋洋的！”'
    }
  };

  var CORE_EXTRA_CSS = [
    '.mb-topbar {',
    '  transition: background 0.32s ease, border-color 0.32s ease, backdrop-filter 0.32s ease;',
    '}',
    '.mb-topbar.is-prologue {',
    '  background: linear-gradient(180deg, rgba(23, 19, 32, 0.42) 0%, rgba(23, 19, 32, 0) 100%);',
    '  border-bottom-color: transparent;',
    '  backdrop-filter: none;',
    '  -webkit-backdrop-filter: none;',
    '  pointer-events: none;',
    '}',
    '.mb-topbar.is-prologue .mb-topbar-center {',
    '  display: none;',
    '}',
    '.mb-topbar.is-prologue .mb-brand-btn,',
    '.mb-topbar.is-prologue .mb-lite-switch-btn,',
    '.mb-topbar.is-prologue .mb-jukebox {',
    '  pointer-events: auto;',
    '}',
    '.mb-topbar.is-lite .mb-topbar-center {',
    '  display: none !important;',
    '}',
    '.mb-brand-btn,',
    '.mb-charm-chip,',
    '.mb-card-jump-btn {',
    '  white-space: nowrap;',
    '  flex-shrink: 0;',
    '}',
    '.mb-full-mode-btn {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 6px;',
    '  min-height: 38px;',
    '  padding: 6px 15px;',
    '  border-radius: 999px;',
    '  border: 1px solid rgba(227, 188, 114, 0.58);',
    '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.24) 0%, rgba(200, 107, 116, 0.26) 100%);',
    '  color: #fffaf0;',
    '  font-family: var(--font-sans);',
    '  font-size: 0.83rem;',
    '  font-weight: 700;',
    '  letter-spacing: 0.02em;',
    '  white-space: nowrap;',
    '  flex-shrink: 0;',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '  box-shadow: 0 4px 14px rgba(10, 7, 16, 0.28), inset 0 1px 0 rgba(255, 250, 236, 0.22);',
    '  transition: transform 0.15s ease, background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;',
    '}',
    '.mb-full-mode-btn:hover {',
    '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.36) 0%, rgba(200, 107, 116, 0.38) 100%);',
    '  border-color: rgba(244, 217, 155, 0.88);',
    '  box-shadow: 0 6px 18px rgba(227, 188, 114, 0.26);',
    '  transform: translateY(-1px);',
    '}',
    '.mb-full-mode-btn:active {',
    '  transform: scale(0.97);',
    '}',
    '.mb-lite-switch-btn {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 5px;',
    '  min-height: 36px;',
    '  padding: 5px 13px;',
    '  border-radius: 999px;',
    '  border: 1px solid rgba(227, 188, 114, 0.52);',
    '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.22) 0%, rgba(251, 247, 240, 0.12) 100%);',
    '  color: #fff8eb;',
    '  font-family: var(--font-sans);',
    '  font-size: 0.81rem;',
    '  font-weight: 700;',
    '  letter-spacing: 0.02em;',
    '  white-space: nowrap;',
    '  flex-shrink: 0;',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '  box-shadow: 0 3px 10px rgba(10, 7, 16, 0.24);',
    '  transition: transform 0.15s ease, background 0.18s ease, border-color 0.18s ease;',
    '}',
    '.mb-lite-switch-btn:hover {',
    '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.34) 0%, rgba(251, 247, 240, 0.20) 100%);',
    '  border-color: var(--champagne);',
    '  transform: translateY(-1px);',
    '}',
    '.mb-lite-switch-btn:active {',
    '  transform: scale(0.97);',
    '}',
    '@media (max-width: 1120px) {',
    '  .mb-brand-btn span.mb-brand-sub {',
    '    display: none;',
    '  }',
    '  .mb-topbar:not(.is-lite) .mb-brand-btn {',
    '    padding: 6px 11px;',
    '    font-size: 0.86rem;',
    '  }',
    '  .mb-lite-switch-btn {',
    '    padding: 5px 11px;',
    '    font-size: 0.78rem;',
    '  }',
    '  .mb-topbar:not(.is-lite) .mb-jukebox-meta {',
    '    max-width: 102px;',
    '  }',
    '}',
    '@media (max-width: 540px) {',
    '  .mb-topbar {',
    '    padding-left: calc(10px + env(safe-area-inset-left, 0px));',
    '    padding-right: calc(10px + env(safe-area-inset-right, 0px));',
    '    gap: 6px;',
    '  }',
    '  .mb-brand-btn {',
    '    padding: 5px 10px;',
    '    font-size: 0.8rem;',
    '    gap: 5px;',
    '  }',
    '  .mb-full-mode-btn,',
    '  .mb-lite-switch-btn {',
    '    padding: 5px 10px;',
    '    font-size: 0.75rem;',
    '  }',
    '}',
    '.mb-brand-star {',
    '  color: var(--champagne);',
    '  font-size: 0.95rem;',
    '}',
    '.mb-brand-sub {',
    '  font-family: var(--font-sans);',
    '  font-size: 0.75rem;',
    '  font-weight: 600;',
    '  color: rgba(227, 188, 114, 0.88);',
    '}',
    '.mb-card-jump-btn.is-ready {',
    '  animation: mbCardReadyPulse 2.3s ease-in-out infinite;',
    '}',
    '.mb-card-jump-btn.is-active {',
    '  box-shadow: 0 0 0 2px #fffaf0, 0 0 18px rgba(227, 188, 114, 0.55);',
    '}',
    '@keyframes mbCardReadyPulse {',
    '  0%, 100% { box-shadow: 0 0 12px rgba(227, 188, 114, 0.38); transform: scale(1); }',
    '  50% { box-shadow: 0 0 22px rgba(227, 188, 114, 0.72); transform: scale(1.03); }',
    '}',
    '.mb-jukebox-disc-btn {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  padding: 0;',
    '  border: none;',
    '  background: transparent;',
    '  color: inherit;',
    '  text-align: left;',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '}',
    '.mb-jukebox-controls {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 5px;',
    '}',
    '.mb-jukebox-icon-btn:hover {',
    '  border-color: rgba(227, 188, 114, 0.65);',
    '  background: rgba(251, 247, 240, 0.14);',
    '}',
    '.mb-jukebox-icon-btn.is-muted {',
    '  color: rgba(251, 247, 240, 0.6);',
    '  border-color: rgba(200, 107, 116, 0.48);',
    '}',
    '.mb-envelope-ribbon-v {',
    '  position: absolute;',
    '  top: 0;',
    '  bottom: 0;',
    '  left: 50%;',
    '  width: 22px;',
    '  transform: translateX(-50%);',
    '  background: linear-gradient(90deg, rgba(235, 210, 155, 0.28) 0%, rgba(212, 169, 89, 0.38) 50%, rgba(185, 139, 57, 0.26) 100%);',
    '  pointer-events: none;',
    '  transition: opacity 0.42s ease;',
    '}',
    '.mb-envelope-card.is-opened .mb-envelope-ribbon-v {',
    '  opacity: 0;',
    '}',
    '.mb-envelope-sub {',
    '  margin: 8px auto 0;',
    '  max-width: 420px;',
    '  font-family: var(--font-serif);',
    '  font-size: 0.88rem;',
    '  color: var(--gold-deep);',
    '  letter-spacing: 0.04em;',
    '}',
    '.mb-envelope-divider {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  gap: 10px;',
    '  margin: 10px auto 4px;',
    '  color: var(--gold-foil);',
    '  font-size: 0.78rem;',
    '}',
    '.mb-envelope-divider::before,',
    '.mb-envelope-divider::after {',
    '  content: "";',
    '  width: 46px;',
    '  height: 1px;',
    '  background: linear-gradient(90deg, transparent, rgba(200, 155, 72, 0.65), transparent);',
    '}',
    '.mb-wax-seal-btn.is-pressing {',
    '  animation: none;',
    '  transform: scale(0.94);',
    '  filter: brightness(1.08);',
    '}',
    '.mb-wax-seal-btn.is-popping {',
    '  animation: mbSealPopOut 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;',
    '  pointer-events: none;',
    '}',
    '@keyframes mbSealPopOut {',
    '  0% { transform: scale(0.95) rotate(0deg); opacity: 1; }',
    '  45% { transform: scale(1.22) rotate(8deg); opacity: 0.95; filter: brightness(1.18); }',
    '  100% { transform: scale(0.65) translateY(-22px) rotate(16deg); opacity: 0; }',
    '}',
    '.mb-welcome-caption {',
    '  margin-top: 8px;',
    '  display: inline-block;',
    '  padding: 3px 11px;',
    '  border-radius: 999px;',
    '  font-size: 0.75rem;',
    '  font-weight: 700;',
    '  color: var(--gold-deep);',
    '  background: rgba(227, 188, 114, 0.18);',
    '  border: 1px solid rgba(200, 155, 72, 0.38);',
    '}',
    '.mb-welcome-title {',
    '  font-size: clamp(1.32rem, 2.8vw, 1.72rem);',
    '  margin: 6px 0 10px;',
    '}',
    '.mb-welcome-copy {',
    '  font-size: 0.94rem;',
    '  line-height: 1.7;',
    '  color: var(--ink);',
    '  margin: 0 0 10px;',
    '}',
    '.mb-welcome-copy strong {',
    '  color: var(--camellia-dark);',
    '}',
    '.mb-welcome-actions {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  align-items: center;',
    '  gap: 10px;',
    '  margin-top: 16px;',
    '}',
    '@media (max-width: 620px) {',
    '  .mb-welcome-actions {',
    '    justify-content: center;',
    '  }',
    '}',
    '.mb-welcome-peek-link {',
    '  border: none;',
    '  background: transparent;',
    '  color: var(--ink-soft);',
    '  font-size: 0.83rem;',
    '  font-weight: 600;',
    '  padding: 6px 10px;',
    '  cursor: pointer;',
    '  text-decoration: underline;',
    '  text-underline-offset: 3px;',
    '  touch-action: manipulation;',
    '}',
    '.mb-hub-hero-kicker {',
    '  color: var(--champagne);',
    '}',
    '.mb-hub-progress-badge {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 7px;',
    '  padding: 8px 16px;',
    '  border-radius: 999px;',
    '  background: rgba(23, 19, 32, 0.72);',
    '  border: 1.5px solid rgba(227, 188, 114, 0.56);',
    '  color: #fff8ea;',
    '  font-family: var(--font-serif);',
    '  font-size: 0.88rem;',
    '  font-weight: 700;',
    '  white-space: nowrap;',
    '  box-shadow: 0 6px 16px rgba(8, 5, 14, 0.35);',
    '}',
    '.mb-hub-progress-badge.is-complete {',
    '  background: linear-gradient(135deg, rgba(227, 188, 114, 0.32), rgba(200, 107, 116, 0.34));',
    '  border-color: #f4d99b;',
    '  box-shadow: 0 0 18px rgba(227, 188, 114, 0.38);',
    '}',
    '.mb-boutique-card {',
    '  cursor: pointer;',
    '}',
    '.mb-boutique-card.is-unlocked {',
    '  border-color: rgba(200, 155, 72, 0.68);',
    '}',
    '.mb-boutique-meta {',
    '  flex: 1;',
    '  min-width: 0;',
    '}',
    '.mb-boutique-head-row {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 8px;',
    '  flex-wrap: wrap;',
    '  margin-bottom: 6px;',
    '}',
    '.mb-boutique-title {',
    '  font-size: 1.18rem;',
    '  margin: 2px 0 0;',
    '}',
    '.mb-boutique-desc {',
    '  margin: 0;',
    '  font-size: 0.9rem;',
    '  line-height: 1.62;',
    '  color: var(--ink-soft);',
    '}',
    '.mb-boutique-footer {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 10px;',
    '  margin-top: 2px;',
    '}',
    '.mb-boutique-footer-btn {',
    '  width: 100%;',
    '}',
    '.mb-passport-left {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 18px;',
    '  flex-wrap: wrap;',
    '}',
    '.mb-passport-slot-btn {',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '  transition: transform 0.18s ease, box-shadow 0.18s ease;',
    '}',
    '.mb-passport-slot-btn:hover {',
    '  transform: translateY(-2px) scale(1.04);',
    '}',
    '.mb-passport-title {',
    '  font-size: 1.1rem;',
    '  margin: 3px 0 4px;',
    '}',
    '.mb-passport-sub {',
    '  margin: 0;',
    '  font-size: 0.85rem;',
    '  color: var(--ink-soft);',
    '}',
    '.mb-passport-right {',
    '  display: flex;',
    '  flex-direction: column;',
    '  align-items: flex-end;',
    '  gap: 8px;',
    '}',
    '@media (max-width: 780px) {',
    '  .mb-passport-right {',
    '    width: 100%;',
    '    align-items: stretch;',
    '  }',
    '}',
    '.mb-hub-reset-btn {',
    '  border: none;',
    '  background: transparent;',
    '  color: var(--ink-faint);',
    '  font-size: 0.78rem;',
    '  font-weight: 600;',
    '  padding: 2px 6px;',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '}',
    '.mb-hub-reset-btn:hover {',
    '  color: var(--camellia-dark);',
    '}',
    '.mb-award-title {',
    '  font-size: 1.32rem;',
    '  margin: 4px 0 10px;',
    '}',
    '.mb-award-copy {',
    '  margin: 0 0 14px;',
    '  font-size: 0.93rem;',
    '  line-height: 1.68;',
    '  color: var(--ink-soft);',
    '}',
    '.mb-award-progress {',
    '  margin-bottom: 18px;',
    '}',
    '.mb-award-actions {',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 10px;',
    '}',
    '.mb-toast.is-leaving {',
    '  opacity: 0;',
    '  transform: translateY(8px) scale(0.96);',
    '  transition: opacity 0.24s ease, transform 0.24s ease;',
    '}'
  ].join('\n');

  function ensureCoreExtraStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('mb-core-extra')) return;
    var styleEl = document.createElement('style');
    styleEl.id = 'mb-core-extra';
    styleEl.textContent = CORE_EXTRA_CSS;
    document.head.appendChild(styleEl);
  }

  function assetUrl(key, fallback) {
    if (MB.art && MB.art.ASSETS && MB.art.ASSETS[key]) {
      return MB.art.ASSETS[key];
    }
    return fallback || '';
  }

  function createDefaultState() {
    return {
      recipient: DEFAULT_RECIPIENT,
      sender: DEFAULT_SENDER,
      customNote: '',
      currentScene: 'lite',
      envelopeOpened: false,
      candlesBlown: false,
      charms: {
        bouquet: false,
        cake: false,
        melody: false
      },
      redeemedVouchers: {
        massage: false,
        hug: false,
        homework: false,
        teatime: false
      },
      wishesLaunched: 0,
      muted: false,
      currentTrack: 'birthday_nocturne',
      bouquetDesign: {
        vessel: 'celadon',
        stems: [],
        hasBow: true,
        mistCount: 0,
        ribbonNote: DEFAULT_RIBBON_NOTE
      },
      cakeDesign: {
        flavor: 'rosepeach',
        candleStyle: '18',
        toppings: [],
        plaqueText: DEFAULT_PLAQUE_TEXT
      }
    };
  }

  function normalizeState(raw) {
    var base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    if (typeof raw.recipient === 'string' && raw.recipient.trim()) {
      base.recipient = raw.recipient.trim();
    }
    if (typeof raw.sender === 'string' && raw.sender.trim()) {
      base.sender = raw.sender.trim();
    }
    if (typeof raw.customNote === 'string') {
      base.customNote = raw.customNote;
    }
    if (typeof raw.currentScene === 'string' && VALID_SCENES.indexOf(raw.currentScene) !== -1) {
      base.currentScene = raw.currentScene;
    }

    base.envelopeOpened = Boolean(raw.envelopeOpened);
    base.candlesBlown = Boolean(raw.candlesBlown);

    if (raw.charms && typeof raw.charms === 'object') {
      for (var c = 0; c < CHARM_KEYS.length; c++) {
        var ck = CHARM_KEYS[c];
        base.charms[ck] = Boolean(raw.charms[ck]);
      }
    }

    if (raw.redeemedVouchers && typeof raw.redeemedVouchers === 'object') {
      var vKeys = Object.keys(raw.redeemedVouchers);
      for (var v = 0; v < vKeys.length; v++) {
        base.redeemedVouchers[vKeys[v]] = Boolean(raw.redeemedVouchers[vKeys[v]]);
      }
      for (var vk = 0; vk < VOUCHER_KEYS.length; vk++) {
        var knownKey = VOUCHER_KEYS[vk];
        base.redeemedVouchers[knownKey] = Boolean(raw.redeemedVouchers[knownKey]);
      }
    }

    if (typeof raw.wishesLaunched === 'number' && isFinite(raw.wishesLaunched)) {
      base.wishesLaunched = Math.max(0, Math.floor(raw.wishesLaunched));
    }

    base.muted = Boolean(raw.muted);
    if (typeof raw.currentTrack === 'string' && raw.currentTrack.trim()) {
      base.currentTrack = raw.currentTrack.trim();
    }

    if (raw.bouquetDesign && typeof raw.bouquetDesign === 'object') {
      var bd = raw.bouquetDesign;
      base.bouquetDesign = {
        vessel:
          typeof bd.vessel === 'string' && VALID_VESSELS.indexOf(bd.vessel) !== -1
            ? bd.vessel
            : 'celadon',
        stems: Array.isArray(bd.stems) ? bd.stems.slice() : [],
        hasBow: bd.hasBow !== false,
        mistCount:
          typeof bd.mistCount === 'number' && isFinite(bd.mistCount)
            ? Math.max(0, Math.floor(bd.mistCount))
            : 0,
        ribbonNote:
          typeof bd.ribbonNote === 'string' && bd.ribbonNote.trim()
            ? bd.ribbonNote.trim()
            : DEFAULT_RIBBON_NOTE
      };
    }

    if (raw.cakeDesign && typeof raw.cakeDesign === 'object') {
      var cd = raw.cakeDesign;
      base.cakeDesign = {
        flavor:
          typeof cd.flavor === 'string' && VALID_FLAVORS.indexOf(cd.flavor) !== -1
            ? cd.flavor
            : 'rosepeach',
        candleStyle:
          typeof cd.candleStyle === 'string' && VALID_CANDLES.indexOf(cd.candleStyle) !== -1
            ? cd.candleStyle
            : '18',
        toppings: Array.isArray(cd.toppings) ? cd.toppings.slice() : [],
        plaqueText:
          typeof cd.plaqueText === 'string' && cd.plaqueText.trim()
            ? cd.plaqueText.trim()
            : DEFAULT_PLAQUE_TEXT
      };
    }

    if (Array.isArray(raw.unlockedMemories)) {
      base.unlockedMemories = raw.unlockedMemories.slice();
    }
    if (typeof raw.melodyNotesCaught === 'number' && isFinite(raw.melodyNotesCaught)) {
      base.melodyNotesCaught = Math.max(0, Math.floor(raw.melodyNotesCaught));
    }

    return base;
  }

  MB.state = normalizeState(MB.state);

  function callAudio(method) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (MB.audio && typeof MB.audio[method] === 'function') {
      try {
        return MB.audio[method].apply(MB.audio, args);
      } catch (_err) {
        return undefined;
      }
    }
    return undefined;
  }

  function getTrackList() {
    if (MB.audio && Array.isArray(MB.audio.tracks) && MB.audio.tracks.length > 0) {
      return MB.audio.tracks;
    }
    return DEFAULT_TRACKS;
  }

  function getActiveTrackMeta() {
    var list = getTrackList();
    var id = MB.state && MB.state.currentTrack;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return list[0] || DEFAULT_TRACKS[0];
  }

  function isAudioMuted() {
    if (MB.audio && typeof MB.audio.isMuted === 'function') {
      try {
        return Boolean(MB.audio.isMuted());
      } catch (_err) {
        return Boolean(MB.state && MB.state.muted);
      }
    }
    return Boolean(MB.state && MB.state.muted);
  }

  function isJukeboxSpinning() {
    if (isAudioMuted()) return false;
    if (MB._audioUnlocked) return true;
    if (MB.audio && typeof MB.audio.isPlaying === 'function') {
      try {
        return Boolean(MB.audio.isPlaying());
      } catch (_err) {
        return false;
      }
    }
    return false;
  }

  function unlockAudioAndSync(ensureBgTrack) {
    MB._audioUnlocked = true;
    var maybePromise = callAudio('unlock');
    if (maybePromise && typeof maybePromise.then === 'function') {
      maybePromise.then(
        function () {
          if (ensureBgTrack && !isAudioMuted()) {
            var playing = callAudio('isPlaying');
            if (!playing) {
              callAudio('playTrack', (MB.state && MB.state.currentTrack) || 'la_vie_en_rose');
            }
          }
          updateTopbarUI();
        },
        function () {
          updateTopbarUI();
        }
      );
    } else if (ensureBgTrack && !isAudioMuted()) {
      var alreadyPlaying = callAudio('isPlaying');
      if (!alreadyPlaying) {
        callAudio('playTrack', (MB.state && MB.state.currentTrack) || 'la_vie_en_rose');
      }
    }
    updateTopbarUI();
    return maybePromise;
  }

  function isDomNode(val) {
    return Boolean(val && typeof val === 'object' && typeof val.nodeType === 'number');
  }

  function isPlainProps(val) {
    if (val === null || val === undefined || typeof val !== 'object') return false;
    if (Array.isArray(val) || isDomNode(val)) return false;
    return true;
  }

  function camelToKebab(str) {
    return String(str).replace(/[A-Z]/g, function (m) {
      return '-' + m.toLowerCase();
    });
  }

  function appendChildren(parent, list) {
    for (var i = 0; i < list.length; i++) {
      var child = list[i];
      if (child === null || child === undefined || typeof child === 'boolean') {
        continue;
      }
      if (Array.isArray(child)) {
        appendChildren(parent, child);
      } else if (isDomNode(child)) {
        parent.appendChild(child);
      } else {
        parent.appendChild(document.createTextNode(String(child)));
      }
    }
  }

  MB.el = function el(tag, props) {
    var node = document.createElement(tag || 'div');
    var extraChildren = Array.prototype.slice.call(arguments, 2);
    var allChildren = extraChildren;

    if (props !== null && props !== undefined && typeof props !== 'boolean') {
      if (isPlainProps(props)) {
        var keys = Object.keys(props);
        for (var i = 0; i < keys.length; i++) {
          var key = keys[i];
          var val = props[key];
          if (val === null || val === undefined || val === false) continue;

          if (key === 'class' || key === 'className') {
            var cls = Array.isArray(val) ? val.filter(Boolean).join(' ') : String(val);
            if (cls) {
              if (typeof node.setAttribute === 'function') {
                node.setAttribute('class', cls);
              }
              node.className = cls;
            }
          } else if (key === 'html' || key === 'innerHTML') {
            node.innerHTML = String(val);
          } else if (key === 'text' || key === 'textContent') {
            node.textContent = String(val);
          } else if (key === 'style') {
            if (typeof val === 'string') {
              if (node.style && 'cssText' in node.style) {
                node.style.cssText = val;
              } else if (typeof node.setAttribute === 'function') {
                node.setAttribute('style', val);
              }
            } else if (typeof val === 'object') {
              var styleKeys = Object.keys(val);
              for (var s = 0; s < styleKeys.length; s++) {
                var sk = styleKeys[s];
                var sv = val[sk];
                if (sv === null || sv === undefined) continue;
                if (sk.indexOf('--') === 0 && node.style && typeof node.style.setProperty === 'function') {
                  node.style.setProperty(sk, String(sv));
                } else if (node.style) {
                  node.style[sk] = sv;
                }
              }
            }
          } else if (key === 'dataset' && typeof val === 'object') {
            var dKeys = Object.keys(val);
            for (var d = 0; d < dKeys.length; d++) {
              var dk = dKeys[d];
              var dv = val[dk];
              if (dv === null || dv === undefined) continue;
              if (node.dataset) {
                node.dataset[dk] = String(dv);
              } else if (typeof node.setAttribute === 'function') {
                node.setAttribute('data-' + camelToKebab(dk), String(dv));
              }
            }
          } else if (key === 'attrs' && typeof val === 'object') {
            var aKeys = Object.keys(val);
            for (var a = 0; a < aKeys.length; a++) {
              var ak = aKeys[a];
              var av = val[ak];
              if (av !== null && av !== undefined && av !== false && typeof node.setAttribute === 'function') {
                node.setAttribute(ak, av === true ? '' : String(av));
              }
            }
          } else if (key === 'ref' && typeof val === 'function') {
            val(node);
          } else if (key.length > 2 && key.indexOf('on') === 0 && typeof val === 'function') {
            var eventName = key.slice(2).toLowerCase();
            if (typeof node.addEventListener === 'function') {
              node.addEventListener(eventName, val);
            }
          } else if (key === 'value') {
            node.value = val;
            if (typeof node.setAttribute === 'function') {
              node.setAttribute('value', String(val));
            }
          } else if (
            key === 'disabled' ||
            key === 'checked' ||
            key === 'selected' ||
            key === 'readOnly' ||
            key === 'hidden'
          ) {
            node[key] = Boolean(val);
            if (val && typeof node.setAttribute === 'function') {
              node.setAttribute(key.toLowerCase(), '');
            }
          } else if (typeof node.setAttribute === 'function') {
            node.setAttribute(key, val === true ? '' : String(val));
          } else {
            node[key] = val;
          }
        }
      } else {
        allChildren = [props].concat(extraChildren);
      }
    }

    if (allChildren.length > 0) {
      appendChildren(node, allChildren);
    }
    return node;
  };

  MB.unlockedCharmCount = function unlockedCharmCount() {
    var charms = (MB.state && MB.state.charms) || {};
    var count = 0;
    for (var i = 0; i < CHARM_KEYS.length; i++) {
      if (charms[CHARM_KEYS[i]]) count++;
    }
    return count;
  };

  MB.allCharmsUnlocked = function allCharmsUnlocked() {
    return MB.unlockedCharmCount() === CHARM_KEYS.length;
  };

  MB.saveState = function saveState() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.setItem === 'function') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(MB.state));
      }
    } catch (_err) {}
  };

  function loadSavedState() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.getItem === 'function') {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          return normalizeState(JSON.parse(raw));
        }
      }
    } catch (_err) {}
    return createDefaultState();
  }

  MB.resetProgress = function resetProgress() {
    var recipient = (MB.state && MB.state.recipient) || DEFAULT_RECIPIENT;
    var sender = (MB.state && MB.state.sender) || DEFAULT_SENDER;
    var customNote = (MB.state && MB.state.customNote) || '';
    var muted = Boolean(MB.state && MB.state.muted);
    var currentTrack = (MB.state && MB.state.currentTrack) || 'la_vie_en_rose';

    MB.state = createDefaultState();
    MB.state.recipient = recipient;
    MB.state.sender = sender;
    MB.state.customNote = customNote;
    MB.state.muted = muted;
    MB.state.currentTrack = currentTrack;

    MB.saveState();
    MB.go('prologue');
    MB.toast('✨ 已回到暮色花房书桌前，重新拆开小羽的秘密请柬');
  };

  var shellRefs = null;
  var ambientStopFn = null;
  var trackChangeHandler = null;
  var globalUnlockHandler = null;
  var toastHostEl = null;

  function getHostRoot() {
    return (
      (shellRefs && shellRefs.appEl) ||
      (typeof document !== 'undefined' &&
        (document.getElementById('app') || document.body || document.documentElement))
    );
  }

  function startAmbientCanvas(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    var ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch (_err) {
      ctx = null;
    }
    if (!ctx) return null;

    var FIREFLY_COUNT = 34;
    var PETAL_COUNT = 10;
    var fireflies = [];
    var petals = [];
    var width = 1024;
    var height = 768;
    var dpr = 1;
    var rafId = null;
    var stopped = false;

    function syncSize() {
      width = Math.max(320, (root && root.innerWidth) || 1024);
      height = Math.max(320, (root && root.innerHeight) || 768);
      dpr = Math.min((root && root.devicePixelRatio) || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    syncSize();

    for (var i = 0; i < FIREFLY_COUNT; i++) {
      fireflies.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.0 + Math.random() * 2.1,
        vx: -0.14 + Math.random() * 0.28,
        vy: -0.12 - Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.014 + Math.random() * 0.02,
        sway: 0.12 + Math.random() * 0.26,
        baseAlpha: 0.22 + Math.random() * 0.48,
        roseTint: i % 5 === 0
      });
    }

    for (var p = 0; p < PETAL_COUNT; p++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 5.5 + Math.random() * 5.5,
        vy: 0.22 + Math.random() * 0.34,
        vx: -0.16 + Math.random() * 0.32,
        rot: Math.random() * Math.PI * 2,
        vRot: -0.008 + Math.random() * 0.016,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.11 + Math.random() * 0.16,
        champagne: p % 3 === 0
      });
    }

    function onResize() {
      syncSize();
    }

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('resize', onResize);
    }

    var scheduleFrame =
      typeof root.requestAnimationFrame === 'function'
        ? root.requestAnimationFrame.bind(root)
        : null;
    var cancelFrame =
      typeof root.cancelAnimationFrame === 'function'
        ? root.cancelAnimationFrame.bind(root)
        : null;

    function drawCamelliaPetal(pt) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      var s = pt.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.92, -s * 0.72, s * 0.86, s * 0.62, 0, s);
      ctx.bezierCurveTo(-s * 0.86, s * 0.62, -s * 0.92, -s * 0.72, 0, -s);
      ctx.closePath();
      ctx.fillStyle = pt.champagne
        ? 'rgba(235, 198, 128, ' + pt.alpha.toFixed(3) + ')'
        : 'rgba(237, 200, 206, ' + pt.alpha.toFixed(3) + ')';
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      if (stopped) return;

      if (typeof document !== 'undefined' && document.hidden) {
        if (scheduleFrame) rafId = scheduleFrame(tick);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        f.phase += f.pulseSpeed;
        f.x += f.vx + Math.sin(f.phase * 0.8) * f.sway;
        f.y += f.vy;

        if (f.y < -14) {
          f.y = height + 12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -12;
        if (f.x < -14) f.x = width + 12;

        var pulse = 0.55 + 0.45 * Math.sin(f.phase);
        var alpha = f.baseAlpha * pulse;
        var glowRadius = f.r * 3.6;

        var grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowRadius);
        if (f.roseTint) {
          grad.addColorStop(0, 'rgba(255, 238, 236, ' + Math.min(0.9, alpha * 1.3).toFixed(3) + ')');
          grad.addColorStop(0.45, 'rgba(232, 168, 174, ' + (alpha * 0.52).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(232, 168, 174, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 249, 228, ' + Math.min(0.95, alpha * 1.35).toFixed(3) + ')');
          grad.addColorStop(0.45, 'rgba(227, 188, 114, ' + (alpha * 0.58).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(227, 188, 114, 0)');
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      for (var p = 0; p < petals.length; p++) {
        var pt = petals[p];
        pt.swayPhase += 0.014;
        pt.y += pt.vy;
        pt.x += pt.vx + Math.sin(pt.swayPhase) * 0.28;
        pt.rot += pt.vRot;

        if (pt.y > height + 18) {
          pt.y = -16;
          pt.x = Math.random() * width;
        }
        if (pt.x > width + 18) pt.x = -16;
        if (pt.x < -18) pt.x = width + 16;

        drawCamelliaPetal(pt);
      }

      if (scheduleFrame) {
        rafId = scheduleFrame(tick);
      }
    }

    if (scheduleFrame) {
      rafId = scheduleFrame(tick);
    }

    return function stopAmbient() {
      stopped = true;
      if (rafId !== null && cancelFrame) {
        cancelFrame(rafId);
      }
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('resize', onResize);
      }
    };
  }

  function buildVinylNode(trackId) {
    var html = '';
    if (MB.art && typeof MB.art.vinylDiscHTML === 'function') {
      html = MB.art.vinylDiscHTML(trackId);
    } else {
      html =
        '<div class="mb-vinyl-wrap" aria-hidden="true">' +
          '<div class="mb-vinyl-disc"><div class="mb-vinyl-label"></div></div>' +
        '</div>';
    }
    var holder = document.createElement('div');
    holder.innerHTML = html;
    return holder.firstElementChild || holder;
  }

  function updateTopbarUI() {
    if (!shellRefs) return;

    var scene = (MB.state && MB.state.currentScene) || 'lite';
    var opened = Boolean(MB.state && MB.state.envelopeOpened);
    var isLite = scene === 'lite';
    var isPrologue = scene === 'prologue';
    var inBoutiqueOrFinale =
      scene === 'bouquet' || scene === 'cake' || scene === 'melody' || scene === 'finale';

    shellRefs.topbar.className = isLite
      ? 'mb-topbar is-lite'
      : isPrologue
      ? 'mb-topbar is-prologue'
      : 'mb-topbar';
    shellRefs.brandBtn.hidden = !isLite && isPrologue && !opened;
    shellRefs.brandTitle.textContent = isLite
      ? '小羽献给妈妈的生日贺卡'
      : '小羽的秘密生日沙龙';
    shellRefs.brandSub.hidden = isLite || !inBoutiqueOrFinale;
    shellRefs.liteSwitchBtn.hidden = isLite;
    shellRefs.charmBar.hidden = isLite || isPrologue;
    shellRefs.fullModeBtn.hidden = !isLite;

    for (var i = 0; i < CHARM_KEYS.length; i++) {
      var key = CHARM_KEYS[i];
      var meta = CHARM_META[key];
      var unlocked = Boolean(MB.state.charms && MB.state.charms[key]);
      var active = scene === key;
      var chip = shellRefs.charmChips[key];
      if (!chip) continue;

      var chipCls = 'mb-charm-chip';
      if (unlocked) chipCls += ' is-unlocked';
      if (active) chipCls += ' is-active';
      chip.className = chipCls;
      chip.setAttribute(
        'aria-label',
        meta.fullLabel + (unlocked ? '（已点亮）' : '（前往体验）')
      );
      chip.setAttribute(
        'title',
        meta.shortLabel + (unlocked ? ' · 已珍藏鎏金徽章' : ' · 点击前往体验')
      );
    }

    var allReady = MB.allCharmsUnlocked();
    var jumpCls = 'mb-card-jump-btn';
    if (allReady) jumpCls += ' is-ready';
    if (scene === 'finale') jumpCls += ' is-active';
    shellRefs.cardJumpBtn.className = jumpCls;
    shellRefs.cardJumpBtn.textContent = allReady ? '🎂 生日贺卡 ✦' : '🎂 生日贺卡';

    var track = getActiveTrackMeta();
    var trackTooltip = '《' + track.cnTitle + ' · ' + track.title + '》' + track.sceneNote;
    shellRefs.jukeboxNote.textContent = track.sceneNote || '巴黎暮色沙龙室内乐';
    shellRefs.jukeboxTitle.textContent = track.cnTitle || '玫瑰人生';
    shellRefs.jukeboxDiscBtn.setAttribute('title', trackTooltip);

    if (shellRefs.renderedTrackId !== track.id) {
      shellRefs.vinylSlot.innerHTML = '';
      shellRefs.vinylSlot.appendChild(buildVinylNode(track.id));
      shellRefs.renderedTrackId = track.id;
    }

    var spinning = isJukeboxSpinning();
    shellRefs.jukebox.className = spinning ? 'mb-jukebox is-spinning' : 'mb-jukebox';

    var muted = isAudioMuted();
    shellRefs.muteBtn.textContent = muted ? '🔇' : '🔊';
    shellRefs.muteBtn.className = muted
      ? 'mb-jukebox-icon-btn is-muted'
      : 'mb-jukebox-icon-btn';
    shellRefs.muteBtn.setAttribute('aria-label', muted ? '开启沙龙配乐' : '静音');
    shellRefs.muteBtn.setAttribute('title', muted ? '点击开启沙龙音乐' : '点击静音');
  }

  MB.refreshShell = updateTopbarUI;

  function buildShell(appEl) {
    ensureCoreExtraStyles();
    appEl.innerHTML = '';

    var ambientCanvas = MB.el('canvas', {
      id: 'mb-ambient-bg',
      'aria-hidden': 'true'
    });

    var brandTitle = MB.el('span', { class: 'mb-brand-title' }, '小羽献给妈妈的生日贺卡');
    var brandSub = MB.el('span', { class: 'mb-brand-sub', hidden: true }, '· 回长廊');
    var brandBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-brand-btn',
        onClick: function () {
          unlockAudioAndSync(true);
          callAudio('sfx', 'tap');
          if (MB.state && MB.state.currentScene === 'lite') {
            if (shellRefs && shellRefs.sceneRoot && 'scrollTop' in shellRefs.sceneRoot) {
              shellRefs.sceneRoot.scrollTop = 0;
            }
            return;
          }
          MB.go(MB.state.envelopeOpened ? 'hub' : 'prologue');
        }
      },
      MB.el('span', { class: 'mb-brand-star', 'aria-hidden': 'true' }, '✦'),
      brandTitle,
      brandSub
    );

    var liteSwitchBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-lite-switch-btn',
        hidden: true,
        title: '一键切回极简大图生日贺卡版',
        onClick: function () {
          unlockAudioAndSync(false);
          callAudio('sfx', 'tap');
          MB.go('lite');
        }
      },
      '🖼️ 极简贺卡版'
    );

    var fullModeBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-full-mode-btn',
        title: '进入秘密花园长廊体验插花、做蛋糕与时光八音盒',
        onClick: function () {
          unlockAudioAndSync(true);
          callAudio('sfx', 'tap');
          if (!MB.state.envelopeOpened) {
            MB.state.envelopeOpened = true;
            MB.saveState();
          }
          MB.go('hub');
        }
      },
      '🎠 完整互动游戏版'
    );

    var charmChips = {};
    var charmBarChildren = [];

    for (var i = 0; i < CHARM_KEYS.length; i++) {
      (function (key) {
        var meta = CHARM_META[key];
        var chip = MB.el(
          'button',
          {
            type: 'button',
            class: 'mb-charm-chip',
            dataset: { charm: key },
            onClick: function () {
              unlockAudioAndSync(false);
              callAudio('sfx', 'tap');
              if (!MB.state.envelopeOpened) {
                MB.state.envelopeOpened = true;
                MB.saveState();
              }
              MB.go(key);
            }
          },
          MB.el('img', {
            src: assetUrl(meta.assetKey, meta.fallbackSrc),
            alt: meta.fullLabel,
            decoding: 'async'
          }),
          MB.el('span', null, meta.shortLabel)
        );
        charmChips[key] = chip;
        charmBarChildren.push(chip);
      })(CHARM_KEYS[i]);
    }

    var cardJumpBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-card-jump-btn',
        title: '前往烛光许愿与小羽的生日贺卡',
        onClick: function () {
          unlockAudioAndSync(false);
          callAudio('sfx', MB.allCharmsUnlocked() ? 'cheer' : 'tap');
          if (!MB.state.envelopeOpened) {
            MB.state.envelopeOpened = true;
            MB.saveState();
          }
          MB.go('finale');
        }
      },
      '🎂 生日贺卡'
    );
    charmBarChildren.push(cardJumpBtn);

    var charmBar = MB.el(
      'nav',
      { class: 'mb-charm-bar', 'aria-label': '生日沙龙工坊与贺卡导航' },
      charmBarChildren
    );

    var vinylSlot = MB.el('span', { class: 'mb-jukebox-vinyl-slot' });
    var jukeboxNote = MB.el('span', { class: 'mb-jukebox-note' }, '法式沙龙钢琴与大提琴华尔兹');
    var jukeboxTitle = MB.el('span', { class: 'mb-jukebox-title' }, '玫瑰人生');

    var jukeboxDiscBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-jukebox-disc-btn',
        onClick: function () {
          unlockAudioAndSync(true);
          callAudio('sfx', 'tap');
          var track = getActiveTrackMeta();
          MB.toast('🎵 正在播放：《' + track.cnTitle + '》· ' + track.sceneNote);
        }
      },
      vinylSlot,
      MB.el('span', { class: 'mb-jukebox-meta' }, jukeboxNote, jukeboxTitle)
    );

    var nextBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-jukebox-icon-btn',
        title: '切换下一首沙龙曲目',
        'aria-label': '切换下一首曲目',
        onClick: function () {
          unlockAudioAndSync(false);
          callAudio('sfx', 'tap');
          if (MB.audio && typeof MB.audio.nextTrack === 'function') {
            callAudio('nextTrack');
          } else {
            var list = getTrackList();
            var idx = 0;
            for (var t = 0; t < list.length; t++) {
              if (list[t].id === MB.state.currentTrack) {
                idx = t;
                break;
              }
            }
            var next = list[(idx + 1) % list.length];
            MB.state.currentTrack = next.id;
            MB.saveState();
          }
          updateTopbarUI();
          var activeTrack = getActiveTrackMeta();
          MB.toast('🎵 切换沙龙曲目：《' + activeTrack.cnTitle + '》');
        }
      },
      '⏭'
    );

    var muteBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-jukebox-icon-btn',
        'aria-label': '静音开关',
        onClick: function () {
          var nowMuted;
          if (MB.audio && typeof MB.audio.toggleMute === 'function') {
            nowMuted = Boolean(callAudio('toggleMute'));
            MB.state.muted = nowMuted;
            MB.saveState();
          } else {
            MB.state.muted = !MB.state.muted;
            nowMuted = MB.state.muted;
            MB.saveState();
          }
          if (!nowMuted) {
            unlockAudioAndSync(true);
            callAudio('sfx', 'tap');
          }
          updateTopbarUI();
        }
      },
      '🔊'
    );

    var jukebox = MB.el(
      'div',
      { class: 'mb-jukebox', role: 'group', 'aria-label': '香槟黑胶沙龙八音盒' },
      jukeboxDiscBtn,
      MB.el('div', { class: 'mb-jukebox-controls' }, nextBtn, muteBtn)
    );

    var topbar = MB.el(
      'header',
      { class: 'mb-topbar' },
      MB.el('div', { class: 'mb-topbar-left' }, brandBtn, liteSwitchBtn),
      MB.el('div', { class: 'mb-topbar-center' }, charmBar),
      MB.el('div', { class: 'mb-topbar-right' }, fullModeBtn, jukebox)
    );

    var sceneRoot = MB.el('main', { id: 'scene-root' });

    toastHostEl = MB.el('div', {
      class: 'mb-toast-host',
      'aria-live': 'polite'
    });

    appEl.appendChild(ambientCanvas);
    appEl.appendChild(topbar);
    appEl.appendChild(sceneRoot);
    appEl.appendChild(toastHostEl);

    shellRefs = {
      appEl: appEl,
      ambientCanvas: ambientCanvas,
      topbar: topbar,
      brandBtn: brandBtn,
      brandTitle: brandTitle,
      brandSub: brandSub,
      liteSwitchBtn: liteSwitchBtn,
      fullModeBtn: fullModeBtn,
      charmBar: charmBar,
      charmChips: charmChips,
      cardJumpBtn: cardJumpBtn,
      jukebox: jukebox,
      jukeboxDiscBtn: jukeboxDiscBtn,
      vinylSlot: vinylSlot,
      jukeboxNote: jukeboxNote,
      jukeboxTitle: jukeboxTitle,
      nextBtn: nextBtn,
      muteBtn: muteBtn,
      sceneRoot: sceneRoot,
      renderedTrackId: null
    };

    if (ambientStopFn) ambientStopFn();
    ambientStopFn = startAmbientCanvas(ambientCanvas);

    updateTopbarUI();
  }

  function removeElementsByClass(cls) {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    var nodes = document.querySelectorAll('.' + cls);
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] && nodes[i].parentNode) {
        nodes[i].parentNode.removeChild(nodes[i]);
      }
    }
  }

  MB.toast = function toast(text, durationMs) {
    ensureCoreExtraStyles();
    var dur = typeof durationMs === 'number' && durationMs > 0 ? durationMs : 2200;

    if (!toastHostEl || !toastHostEl.parentNode) {
      toastHostEl = MB.el('div', {
        class: 'mb-toast-host',
        'aria-live': 'polite'
      });
      var host = getHostRoot();
      if (host && typeof host.appendChild === 'function') {
        host.appendChild(toastHostEl);
      }
    }

    while (toastHostEl.childNodes.length >= 2) {
      toastHostEl.removeChild(toastHostEl.firstChild);
    }

    var item = MB.el('div', { class: 'mb-toast', role: 'status' }, String(text || ''));
    toastHostEl.appendChild(item);

    setTimeout(function () {
      if (!item.parentNode) return;
      item.className = 'mb-toast is-leaving';
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 260);
    }, dur);

    return item;
  };

  MB.shimmerBurst = function shimmerBurst(opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var count = typeof options.count === 'number' && options.count > 0 ? options.count : 44;

    var layer = MB.el('div', {
      class: 'mb-shimmer-layer',
      'aria-hidden': 'true'
    });

    var hasOrigin = typeof options.x === 'number' && typeof options.y === 'number';
    var viewW = Math.max(320, (root && root.innerWidth) || 1024);
    var viewH = Math.max(320, (root && root.innerHeight) || 768);

    for (var i = 0; i < count; i++) {
      var kind = i % 3;
      var originX = hasOrigin
        ? ((options.x / viewW) * 100).toFixed(1) + '%'
        : (20 + Math.random() * 60).toFixed(1) + '%';
      var originY = hasOrigin
        ? ((options.y / viewH) * 100).toFixed(1) + '%'
        : (18 + Math.random() * 34).toFixed(1) + '%';

      var angle = -Math.PI * 0.92 + Math.random() * Math.PI * 1.84;
      var radius = 75 + Math.random() * 195;
      var tx = (Math.cos(angle) * radius).toFixed(1) + 'px';
      var ty = (Math.sin(angle) * radius * 0.72 - 36).toFixed(1) + 'px';
      var dur = (1.45 + Math.random() * 0.9).toFixed(2) + 's';
      var delay = (Math.random() * 0.22).toFixed(2) + 's';

      var styleObj = {
        left: originX,
        top: originY,
        '--tx': tx,
        '--ty': ty,
        '--dur': dur,
        animationDelay: delay
      };

      if (kind === 0) {
        var leafW = 8 + (i % 5) * 2;
        styleObj.width = leafW + 'px';
        styleObj.height = Math.round(leafW * 1.35) + 'px';
        styleObj.borderRadius = '2px 9px 2px 9px';
        styleObj.background = 'linear-gradient(135deg, #fff9e2 0%, #e7c072 52%, #b6862e 100%)';
        styleObj.boxShadow = '0 2px 8px rgba(227, 188, 114, 0.45)';
      } else if (kind === 1) {
        var petalSz = 10 + (i % 4) * 2.2;
        styleObj.width = petalSz.toFixed(1) + 'px';
        styleObj.height = (petalSz * 1.25).toFixed(1) + 'px';
        styleObj.borderRadius = '80% 18% 80% 48%';
        styleObj.background =
          'radial-gradient(circle at 32% 28%, #fff7f8 0%, #edd0d3 56%, #d07882 100%)';
        styleObj.boxShadow = '0 2px 6px rgba(200, 107, 116, 0.28)';
      } else {
        var starSz = 9 + (i % 4) * 2;
        styleObj.width = starSz + 'px';
        styleObj.height = starSz + 'px';
        styleObj.background = 'linear-gradient(180deg, #fffdf4 0%, #f0cd80 100%)';
        styleObj.clipPath =
          'polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%)';
      }

      layer.appendChild(
        MB.el('span', {
          class: 'mb-shimmer-piece',
          style: styleObj
        })
      );
    }

    var host = getHostRoot();
    if (host && typeof host.appendChild === 'function') {
      host.appendChild(layer);
    }

    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 2650);

    return layer;
  };

  MB.awardCharm = function awardCharm(charmKey, opts) {
    ensureCoreExtraStyles();
    var options = opts && typeof opts === 'object' ? opts : {};
    var key = CHARM_META[charmKey] ? charmKey : 'bouquet';
    var meta = CHARM_META[key];

    if (!MB.state.charms || typeof MB.state.charms !== 'object') {
      MB.state.charms = { bouquet: false, cake: false, melody: false };
    }
    MB.state.charms[key] = true;
    MB.state.envelopeOpened = true;
    MB.saveState();
    updateTopbarUI();

    callAudio('sfx', 'charmAward');
    MB.shimmerBurst({ count: 48 });

    removeElementsByClass('mb-charm-award-backdrop');

    var totalUnlocked = MB.unlockedCharmCount();
    var allCollected = totalUnlocked === CHARM_KEYS.length;
    var backdrop = null;

    function closeModal() {
      if (backdrop && backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      backdrop = null;
    }

    var actionButtons = [];
    if (allCollected) {
      actionButtons.push(
        MB.el(
          'button',
          {
            type: 'button',
            class: 'mb-btn mb-btn-gold',
            onClick: function () {
              callAudio('sfx', 'cheer');
              closeModal();
              MB.go('finale');
            }
          },
          '✨ 三枚鎏金徽章集齐！开启小羽的生日烛光仪式 →'
        )
      );
      actionButtons.push(
        MB.el(
          'button',
          {
            type: 'button',
            class: 'mb-btn',
            onClick: function () {
              callAudio('sfx', 'tap');
              closeModal();
              MB.go('hub');
            }
          },
          '回秘密花园长廊'
        )
      );
    } else {
      actionButtons.push(
        MB.el(
          'button',
          {
            type: 'button',
            class: 'mb-btn mb-btn-camellia',
            onClick: function () {
              callAudio('sfx', 'tap');
              closeModal();
              MB.go('hub');
            }
          },
          '收好徽章，回秘密花园长廊 →'
        )
      );
      if (options.allowStay !== false) {
        actionButtons.push(
          MB.el(
            'button',
            {
              type: 'button',
              class: 'mb-btn',
              onClick: function () {
                callAudio('sfx', 'tap');
                closeModal();
              }
            },
            '留在工坊继续微调'
          )
        );
      }
    }

    var modalTitle = options.title || meta.awardTitle;
    var modalCopy = options.message || meta.awardCopy;

    var modalCard = MB.el(
      'div',
      {
        class: 'mb-card mb-award-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': modalTitle
      },
      MB.el('div', { class: 'mb-kicker' }, 'MAISON XIAOYU · CLOISONNÉ CHARM'),
      MB.el(
        'div',
        { class: 'mb-award-charm-showcase' },
        MB.el('img', {
          src: assetUrl(meta.assetKey, meta.fallbackSrc),
          alt: meta.fullLabel,
          decoding: 'async'
        })
      ),
      MB.el('h2', { class: 'mb-serif-title mb-award-title' }, modalTitle),
      MB.el('p', { class: 'mb-award-copy' }, modalCopy),
      MB.el(
        'div',
        { class: 'mb-award-progress' },
        MB.el(
          'span',
          { class: allCollected ? 'mb-status-pill is-done' : 'mb-status-pill' },
          allCollected
            ? '✦ 3 / 3 枚景泰蓝鎏金徽章已全部点亮'
            : '✦ 已点亮鎏金徽章 ' + totalUnlocked + ' / 3'
        )
      ),
      MB.el('div', { class: 'mb-award-actions' }, actionButtons)
    );

    backdrop = MB.el(
      'div',
      {
        class: 'mb-modal-backdrop mb-charm-award-backdrop',
        onClick: function (ev) {
          if (ev && ev.target === backdrop && options.allowStay !== false && !allCollected) {
            closeModal();
          }
        }
      },
      modalCard
    );

    var host = getHostRoot();
    if (host && typeof host.appendChild === 'function') {
      host.appendChild(backdrop);
    }

    return backdrop;
  };

  MB.go = function go(sceneName) {
    var target = VALID_SCENES.indexOf(sceneName) !== -1 ? sceneName : 'lite';

    if (typeof MB._cleanup === 'function') {
      try {
        MB._cleanup();
      } catch (_err) {}
    }
    MB._cleanup = null;
    removeElementsByClass('mb-charm-award-backdrop');

    MB.state.currentScene = target;
    if (target === 'lite') {
      MB.state.currentTrack = 'birthday_nocturne';
      if (MB._audioUnlocked && !isAudioMuted()) {
        callAudio('playTrack', 'birthday_nocturne', 700);
      }
    }
    MB.saveState();
    updateTopbarUI();

    var sceneRoot =
      (shellRefs && shellRefs.sceneRoot) ||
      (typeof document !== 'undefined' && document.getElementById('scene-root'));
    if (!sceneRoot) return;

    sceneRoot.innerHTML = '';
    if ('scrollTop' in sceneRoot) {
      sceneRoot.scrollTop = 0;
    }

    var renderer = MB.scenes && MB.scenes[target];
    if (typeof renderer === 'function') {
      var cleanup = renderer(sceneRoot);
      MB._cleanup = typeof cleanup === 'function' ? cleanup : null;
    } else {
      sceneRoot.appendChild(
        MB.el(
          'div',
          { class: 'mb-prologue' },
          MB.el(
            'div',
            { class: 'mb-card', style: { maxWidth: '460px', textAlign: 'center' } },
            MB.el('div', { class: 'mb-kicker' }, 'MAISON XIAOYU'),
            MB.el(
              'h2',
              { class: 'mb-serif-title', style: { margin: '8px 0 10px' } },
              '小兔管家正在点亮这间花房…'
            ),
            MB.el(
              'p',
              { style: { color: 'var(--ink-soft)', margin: '0 0 16px' } },
              '请先回秘密花园长廊逛逛其他生日工坊吧！'
            ),
            MB.el(
              'button',
              {
                type: 'button',
                class: 'mb-btn mb-btn-camellia',
                onClick: function () {
                  MB.go('hub');
                }
              },
              '← 返回秘密花园长廊'
            )
          )
        )
      );
    }
  };

  MB.scenes.prologue = function renderPrologue(container) {
    ensureCoreExtraStyles();
    var recipient = (MB.state && MB.state.recipient) || DEFAULT_RECIPIENT;
    var sender = (MB.state && MB.state.sender) || DEFAULT_SENDER;

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload(['bgPrologue', 'waxSeal', 'xiaoyuHost', 'bgArcade']);
    }

    var sealOpened = false;
    var holdTimer = null;
    var transitionTimer = null;
    var pointerDown = false;
    var rubDistance = 0;
    var lastPt = null;

    var backdropEl = MB.el('div', {
      class: 'mb-prologue-backdrop',
      style: {
        backgroundImage: "url('" + assetUrl('bgPrologue', 'assets/bg-prologue-desk.jpg') + "')"
      },
      'aria-hidden': 'true'
    });

    var sealBtn = MB.el(
      'button',
      {
        type: 'button',
        class: 'mb-wax-seal-btn',
        'aria-label': '开启山茶花火漆印章请柬'
      },
      MB.el('img', {
        src: assetUrl('waxSeal', 'assets/wax-seal.png'),
        alt: '山茶花鎏金火漆印章',
        decoding: 'async'
      })
    );

    var sealHint = MB.el(
      'div',
      { class: 'mb-seal-hint' },
      '✦ 轻触、长按或摩挲山茶花火漆，拆开秘密请柬'
    );

    var envelopeHeader = MB.el(
      'div',
      { class: 'mb-envelope-header' },
      MB.el('div', { class: 'mb-kicker' }, 'MAISON XIAOYU · EARLY BIRTHDAY SURPRISE'),
      MB.el('div', { class: 'mb-envelope-divider', 'aria-hidden': 'true' }, '✦'),
      MB.el('h1', { class: 'mb-envelope-recipient' }, recipient + ' 亲启'),
      MB.el('div', { class: 'mb-envelope-sender' }, 'From: ' + sender),
      MB.el(
        'p',
        { class: 'mb-envelope-sub' },
        '巴黎暮色玻璃花房 · 一封没忍住提前送达的生日秘密邀请函'
      )
    );

    var sealZone = MB.el('div', { class: 'mb-wax-seal-zone' }, sealBtn, sealHint);

    var envelopeCard = MB.el(
      'div',
      { class: 'mb-envelope-card' },
      MB.el('div', { class: 'mb-envelope-ribbon-v', 'aria-hidden': 'true' }),
      MB.el('div', { class: 'mb-envelope-ribbon-h', 'aria-hidden': 'true' }),
      envelopeHeader,
      sealZone
    );

    var stage = MB.el('div', { class: 'mb-envelope-stage' }, envelopeCard);
    var section = MB.el('section', { class: 'mb-prologue' }, backdropEl, stage);
    container.appendChild(section);

    function buildWelcomePanel() {
      return MB.el(
        'div',
        { class: 'mb-welcome-panel' },
        MB.el(
          'div',
          { class: 'mb-welcome-avatar' },
          MB.el('img', {
            src: assetUrl('xiaoyuHost', 'assets/xiaoyu-host.png'),
            alt: '小羽和绒绒小兔管家',
            decoding: 'async'
          }),
          MB.el('span', { class: 'mb-welcome-caption' }, '✦ 小羽 & 绒绒小兔管家')
        ),
        MB.el(
          'div',
          { class: 'mb-welcome-body' },
          MB.el('div', { class: 'mb-kicker' }, 'JARDIN DE MAMAN · 提前送达的生日惊喜'),
          MB.el(
            'h2',
            { class: 'mb-serif-title mb-welcome-title' },
            recipient + '，生日快乐提前开启啦！'
          ),
          MB.el(
            'p',
            { class: 'mb-welcome-copy' },
            '嘘——虽然离妈妈真正的生日正日子还有一点点时间，可是小羽实在',
            MB.el('strong', null, '太爱妈妈、太想给你庆祝'),
            '，怎么都忍不住等到那天啦！'
          ),
          MB.el(
            'p',
            { class: 'mb-welcome-copy' },
            '所以我带着绒绒小兔管家，悄悄为你布置了这座「秘密生日沙龙」：去晨露花房插一束高定鲜花、在甜品台装点双层蛋糕、到星光琴房点亮我们的回忆画卷，最后一起吹灭生日蜡烛吧！'
          ),
          MB.el(
            'div',
            { class: 'mb-welcome-actions' },
            MB.el(
              'button',
              {
                type: 'button',
                class: 'mb-btn mb-btn-camellia',
                onClick: function () {
                  unlockAudioAndSync(false);
                  callAudio('sfx', 'tap');
                  MB.go('hub');
                }
              },
              '✨ 牵着小羽的手，走进秘密花园长廊 →'
            ),
            MB.el(
              'button',
              {
                type: 'button',
                class: 'mb-welcome-peek-link',
                onClick: function () {
                  unlockAudioAndSync(false);
                  callAudio('sfx', 'tap');
                  MB.go('finale');
                }
              },
              '直接去吹蜡烛拆贺卡 →'
            )
          )
        )
      );
    }

    function triggerSealOpen(ev) {
      if (sealOpened) return;
      sealOpened = true;

      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }

      MB.state.envelopeOpened = true;
      MB.state.currentTrack = 'la_vie_en_rose';
      MB.saveState();

      unlockAudioAndSync(false);
      callAudio('playTrack', 'la_vie_en_rose');
      callAudio('sfx', 'sealPop');
      updateTopbarUI();

      var burstOpts = { count: 44 };
      if (ev && typeof ev.clientX === 'number' && ev.clientX > 0) {
        burstOpts.x = ev.clientX;
        burstOpts.y = ev.clientY;
      } else if (typeof sealBtn.getBoundingClientRect === 'function') {
        var rect = sealBtn.getBoundingClientRect();
        if (rect && rect.width > 0) {
          burstOpts.x = rect.left + rect.width / 2;
          burstOpts.y = rect.top + rect.height / 2;
        }
      }
      MB.shimmerBurst(burstOpts);

      sealBtn.className = 'mb-wax-seal-btn is-popping';
      sealHint.textContent = '✦ 火漆轻响开启，《玫瑰人生》沙龙圆舞曲已奏响…';
      envelopeCard.className = 'mb-envelope-card is-opening is-opened';

      transitionTimer = setTimeout(function () {
        envelopeCard.className = 'mb-envelope-card is-opened';
        if (envelopeHeader.parentNode === envelopeCard) {
          envelopeCard.removeChild(envelopeHeader);
        }
        if (sealZone.parentNode === envelopeCard) {
          envelopeCard.removeChild(sealZone);
        }
        envelopeCard.appendChild(buildWelcomePanel());
      }, 390);
    }

    sealBtn.addEventListener('click', function (ev) {
      triggerSealOpen(ev);
    });

    sealBtn.addEventListener('pointerdown', function (ev) {
      if (sealOpened) return;
      pointerDown = true;
      rubDistance = 0;
      lastPt = ev ? { x: ev.clientX || 0, y: ev.clientY || 0 } : null;
      sealBtn.className = 'mb-wax-seal-btn is-pressing';
      holdTimer = setTimeout(function () {
        triggerSealOpen(ev);
      }, 240);
    });

    sealBtn.addEventListener('pointermove', function (ev) {
      if (!pointerDown || sealOpened || !ev || !lastPt) return;
      var dx = (ev.clientX || 0) - lastPt.x;
      var dy = (ev.clientY || 0) - lastPt.y;
      rubDistance += Math.sqrt(dx * dx + dy * dy);
      lastPt = { x: ev.clientX || 0, y: ev.clientY || 0 };
      if (rubDistance > 24) {
        triggerSealOpen(ev);
      }
    });

    function clearPressState() {
      pointerDown = false;
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (!sealOpened) {
        sealBtn.className = 'mb-wax-seal-btn';
      }
    }

    sealBtn.addEventListener('pointerup', function (ev) {
      var wasDown = pointerDown;
      clearPressState();
      if (wasDown && !sealOpened) {
        triggerSealOpen(ev);
      }
    });
    sealBtn.addEventListener('pointercancel', clearPressState);

    return function cleanupPrologue() {
      if (holdTimer) clearTimeout(holdTimer);
      if (transitionTimer) clearTimeout(transitionTimer);
    };
  };

  MB.scenes.hub = function renderHub(container) {
    ensureCoreExtraStyles();
    var charms = (MB.state && MB.state.charms) || {};
    var unlockedCount = MB.unlockedCharmCount();
    var allReady = unlockedCount === CHARM_KEYS.length;
    var recipient = (MB.state && MB.state.recipient) || DEFAULT_RECIPIENT;

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'bgArcade',
        'bloomCamellia',
        'cakeRosepeach',
        'charmBouquet',
        'charmCake',
        'charmMelody',
        'keepsakeEmbrace'
      ]);
    }

    if (MB._audioUnlocked && !isAudioMuted()) {
      var playing = callAudio('isPlaying');
      if (!playing) {
        callAudio('playTrack', (MB.state && MB.state.currentTrack) || 'la_vie_en_rose');
      }
    }

    var heroSubtitle;
    if (unlockedCount === 0) {
      heroSubtitle =
        '暮色微醺，小羽把提前为' +
        recipient +
        '准备的生日惊喜藏进了三间玻璃花房——每一间都能亲手定制礼物，并点亮一枚鎏金徽章。';
    } else if (!allReady) {
      heroSubtitle =
        '长廊里的暖光越来越温柔啦！已点亮 ' +
        unlockedCount +
        ' 枚鎏金徽章，亲手搭配的花束与生日蛋糕都会珍藏进终章贺卡里哦。';
    } else {
      heroSubtitle =
        '✦ 三枚景泰蓝鎏金徽章全部集齐！小羽和绒绒小兔已经在烛光桌前摆好你的花束与蛋糕，等妈妈许愿拆贺卡啦！';
    }

    var heroSection = MB.el(
      'header',
      { class: 'mb-hub-hero' },
      MB.el('img', {
        class: 'mb-hub-hero-img',
        src: assetUrl('bgArcade', 'assets/bg-salon-arcade.jpg'),
        alt: '秘密花园长廊 · Jardin de Maman',
        decoding: 'async'
      }),
      MB.el(
        'div',
        { class: 'mb-hub-hero-overlay' },
        MB.el(
          'div',
          { class: 'mb-hub-hero-copy' },
          MB.el('div', { class: 'mb-kicker mb-hub-hero-kicker' }, 'MAISON XIAOYU · SECRET GARDEN SALON'),
          MB.el('h1', { class: 'mb-hub-hero-title' }, '秘密花园长廊 · Jardin de Maman'),
          MB.el('p', { class: 'mb-hub-hero-sub' }, heroSubtitle)
        ),
        MB.el(
          'div',
          {
            class: allReady
              ? 'mb-hub-progress-badge is-complete'
              : 'mb-hub-progress-badge'
          },
          '✦ 已点亮鎏金徽章 ' + unlockedCount + ' / 3'
        )
      )
    );

    var BOUTIQUES = [
      {
        scene: 'bouquet',
        kicker: 'BOUTIQUE I · 花艺工坊',
        title: '晨露花房 · 高定花束',
        previewSrc: assetUrl('bloomCamellia', 'assets/bloom-camellia.png'),
        previewAlt: '粉白山茶花高定花束',
        desc: '挑选宋韵青瓷或香槟真丝花束，将山茶、芍药与朱丽叶玫瑰插成专属作品，再轻按水晶喷瓶洒下晶莹晨露香氛。',
        btnClass: 'mb-btn-camellia',
        ctaPending: '💐 走进晨露花房插花 →',
        ctaDone: '💐 重新搭配妈妈的花束 →'
      },
      {
        scene: 'cake',
        kicker: 'BOUTIQUE II · 甜点沙龙',
        title: '微光甜品台 · 生日蛋糕',
        previewSrc: assetUrl('cakeRosepeach', 'assets/cake-rosepeach.png'),
        previewAlt: '大马士革玫瑰白桃蛋糕',
        desc: '在法式大理石转盘上挑选玫瑰白桃或开心果千层，点缀蜜糖无花果、马卡龙与食用金箔，插上「永远18岁」生日金烛。',
        btnClass: 'mb-btn-gold',
        ctaPending: '🎂 定制专属生日蛋糕 →',
        ctaDone: '🎂 重新装点生日蛋糕 →'
      },
      {
        scene: 'melody',
        kicker: 'BOUTIQUE III · 音乐画廊',
        title: '星光琴房 · 时光八音盒',
        previewSrc: assetUrl('charmMelody', 'assets/charm-melody.png'),
        previewAlt: '星光琴房八音盒徽章',
        desc: '伴着竖琴与钢片琴的圆舞曲，轻触星空天窗飘落的金色音符，一帧帧点亮小羽珍藏在心底的 6 幅母女温暖画卷。',
        btnClass: 'mb-btn-sage',
        ctaPending: '🎵 聆听星光八音盒 →',
        ctaDone: '🎵 重温母女时光画廊 →'
      }
    ];

    var boutiqueCards = [];
    for (var b = 0; b < BOUTIQUES.length; b++) {
      (function (item) {
        var isDone = Boolean(charms[item.scene]);

        function enterBoutique(ev) {
          if (ev && typeof ev.stopPropagation === 'function') {
            ev.stopPropagation();
          }
          unlockAudioAndSync(false);
          callAudio('sfx', 'tap');
          MB.go(item.scene);
        }

        var card = MB.el(
          'article',
          {
            class: isDone ? 'mb-card mb-boutique-card is-unlocked' : 'mb-card mb-boutique-card',
            role: 'button',
            tabIndex: '0',
            onClick: enterBoutique,
            onKeydown: function (ev) {
              if (ev && (ev.key === 'Enter' || ev.key === ' ')) {
                ev.preventDefault();
                enterBoutique(ev);
              }
            }
          },
          MB.el(
            'div',
            { class: 'mb-boutique-top' },
            MB.el(
              'div',
              { class: 'mb-boutique-meta' },
              MB.el(
                'div',
                { class: 'mb-boutique-head-row' },
                MB.el('span', { class: 'mb-kicker' }, item.kicker),
                MB.el(
                  'span',
                  { class: isDone ? 'mb-status-pill is-done' : 'mb-status-pill' },
                  isDone ? '✦ 已珍藏徽章' : '待体验'
                )
              ),
              MB.el('h2', { class: 'mb-serif-title mb-boutique-title' }, item.title)
            ),
            MB.el(
              'div',
              { class: 'mb-boutique-preview' },
              MB.el('img', {
                src: item.previewSrc,
                alt: item.previewAlt,
                decoding: 'async'
              })
            )
          ),
          MB.el('p', { class: 'mb-boutique-desc' }, item.desc),
          MB.el(
            'div',
            { class: 'mb-boutique-footer' },
            MB.el(
              'button',
              {
                type: 'button',
                class: 'mb-btn ' + item.btnClass + ' mb-boutique-footer-btn',
                onClick: enterBoutique
              },
              isDone ? item.ctaDone : item.ctaPending
            )
          )
        );
        boutiqueCards.push(card);
      })(BOUTIQUES[b]);
    }

    var passportSlots = [];
    for (var s = 0; s < CHARM_KEYS.length; s++) {
      (function (key) {
        var meta = CHARM_META[key];
        var unlocked = Boolean(charms[key]);
        passportSlots.push(
          MB.el(
            'button',
            {
              type: 'button',
              class: unlocked
                ? 'mb-passport-slot mb-passport-slot-btn is-unlocked'
                : 'mb-passport-slot mb-passport-slot-btn',
              title: unlocked
                ? meta.fullLabel + '（已珍藏 · 点击重温）'
                : '点击前往点亮' + meta.fullLabel,
              'aria-label': meta.fullLabel + (unlocked ? '已珍藏' : '待点亮'),
              onClick: function () {
                unlockAudioAndSync(false);
                callAudio('sfx', 'tap');
                MB.go(key);
              }
            },
            MB.el('img', {
              src: assetUrl(meta.assetKey, meta.fallbackSrc),
              alt: meta.fullLabel,
              decoding: 'async'
            })
          )
        );
      })(CHARM_KEYS[s]);
    }

    var passportCtaText = allReady
      ? '🎂 三枚徽章集齐！开启烛光许愿与小羽的贺卡 →'
      : '💌 集齐徽章开启烛光贺卡（或点此提前拆卡 →）';

    var passportCard = MB.el(
      'section',
      { class: 'mb-card mb-passport-card', 'aria-label': '沙龙鎏金徽章集章册' },
      MB.el(
        'div',
        { class: 'mb-passport-left' },
        MB.el('div', { class: 'mb-passport-charms' }, passportSlots),
        MB.el(
          'div',
          { class: 'mb-passport-info' },
          MB.el('div', { class: 'mb-kicker' }, 'SALON PASSPORT · 鎏金徽章珍藏册'),
          MB.el(
            'h2',
            { class: 'mb-serif-title mb-passport-title' },
            allReady
              ? '三枚景泰蓝鎏金徽章已全部点亮！'
              : '点亮三间工坊徽章，定制妈妈的专属贺卡（' + unlockedCount + '/3）'
          ),
          MB.el(
            'p',
            { class: 'mb-passport-sub' },
            allReady
              ? '你亲手设计的花束与蛋糕已摆上烛光晚宴桌，快去吹灭蜡烛拆开小羽的信吧！'
              : '即使提前进入贺卡，小羽也会为妈妈备好精心搭配的山茶花束与玫瑰白桃蛋糕。'
          )
        )
      ),
      MB.el(
        'div',
        { class: 'mb-passport-right' },
        MB.el(
          'button',
          {
            type: 'button',
            class: allReady ? 'mb-btn mb-btn-gold' : 'mb-btn mb-btn-camellia',
            onClick: function () {
              unlockAudioAndSync(false);
              callAudio('sfx', allReady ? 'cheer' : 'tap');
              MB.go('finale');
            }
          },
          passportCtaText
        ),
        MB.el(
          'button',
          {
            type: 'button',
            class: 'mb-hub-reset-btn',
            onClick: function () {
              callAudio('sfx', 'tap');
              MB.resetProgress();
            }
          },
          '↺ 重新拆开火漆请柬'
        )
      )
    );

    var hubRoot = MB.el(
      'div',
      { class: 'mb-hub' },
      heroSection,
      MB.el('div', { class: 'mb-boutique-grid' }, boutiqueCards),
      passportCard
    );

    container.appendChild(hubRoot);
  };

  MB.boot = function boot() {
    ensureCoreExtraStyles();

    var saved = loadSavedState();
    var requestedScene = null;
    var dirtyFromParams = false;

    try {
      var search = (root.location && root.location.search) || '';
      if (search && typeof URLSearchParams !== 'undefined') {
        var params = new URLSearchParams(search);
        var toParam = params.get('to');
        var fromParam = params.get('from');
        var msgParam = params.get('msg');
        var sceneParam = params.get('scene');
        var modeParam = params.get('mode');

        if (toParam && toParam.trim()) {
          saved.recipient = toParam.trim();
          dirtyFromParams = true;
        }
        if (fromParam && fromParam.trim()) {
          saved.sender = fromParam.trim();
          dirtyFromParams = true;
        }
        if (msgParam !== null) {
          saved.customNote = msgParam;
          dirtyFromParams = true;
        }
        if (sceneParam && VALID_SCENES.indexOf(sceneParam) !== -1) {
          requestedScene = sceneParam;
        } else if (modeParam === 'full') {
          requestedScene = saved.envelopeOpened ? 'hub' : 'prologue';
        }
      }
    } catch (_err) {}

    var initialScene = requestedScene || 'lite';
    saved.currentScene = initialScene;
    if (initialScene === 'lite') {
      saved.currentTrack = 'birthday_nocturne';
    }

    MB.state = saved;
    if (dirtyFromParams || initialScene === 'lite') {
      MB.saveState();
    }

    if (MB.state.muted && MB.audio && typeof MB.audio.isMuted === 'function') {
      try {
        if (!MB.audio.isMuted() && typeof MB.audio.toggleMute === 'function') {
          MB.audio.toggleMute();
        }
      } catch (_err) {}
    }

    if (MB.art && typeof MB.art.preload === 'function') {
      MB.art.preload([
        'keepsakeEmbrace',
        'memory3',
        'waxSeal',
        'bgPrologue',
        'xiaoyuHost',
        'bgArcade',
        'charmBouquet',
        'charmCake',
        'charmMelody'
      ]);
    }

    var appEl = typeof document !== 'undefined' ? document.getElementById('app') : null;
    if (appEl) {
      buildShell(appEl);
    }

    if (trackChangeHandler && typeof root.removeEventListener === 'function') {
      root.removeEventListener('mb:trackchange', trackChangeHandler);
    }
    trackChangeHandler = function (ev) {
      if (ev && ev.detail && ev.detail.trackId) {
        MB.state.currentTrack = ev.detail.trackId;
        MB.saveState();
      }
      updateTopbarUI();
    };
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('mb:trackchange', trackChangeHandler);
    }

    if (globalUnlockHandler && typeof root.removeEventListener === 'function') {
      root.removeEventListener('pointerdown', globalUnlockHandler, true);
    }
    if (initialScene !== 'prologue' || MB.state.envelopeOpened) {
      globalUnlockHandler = function () {
        if (typeof root.removeEventListener === 'function') {
          root.removeEventListener('pointerdown', globalUnlockHandler, true);
        }
        globalUnlockHandler = null;
        MB._audioUnlocked = true;
        var unlockPromise = callAudio('unlock');
        var afterUnlock = function () {
          setTimeout(function () {
            if (!isAudioMuted() && !callAudio('isPlaying')) {
              var activeScene = MB.state && MB.state.currentScene;
              var fallbackTrack =
                activeScene === 'finale' || activeScene === 'lite'
                  ? 'birthday_nocturne'
                  : activeScene === 'bouquet' || activeScene === 'melody'
                  ? 'flower_waltz'
                  : (MB.state && MB.state.currentTrack) || 'la_vie_en_rose';
              callAudio('playTrack', fallbackTrack);
            }
            updateTopbarUI();
          }, 0);
        };
        if (unlockPromise && typeof unlockPromise.then === 'function') {
          unlockPromise.then(afterUnlock, afterUnlock);
        } else {
          afterUnlock();
        }
        updateTopbarUI();
      };
      if (typeof root.addEventListener === 'function') {
        root.addEventListener('pointerdown', globalUnlockHandler, true);
      }
    }

    MB.go(initialScene);
  };
})();
