# 《小羽的秘密生日沙龙 · Jardin de Maman》 Architecture & Interface Spec

## Goal
Design and ship an heirloom-grade, high-fashion French botanical storybook interactive birthday card mini-game (`Maison Xiaoyu · Jardin de Maman`) **from daughter Xiaoyu (小羽) to Mom (妈妈)** for her early birthday celebration on iPad Safari.

### Non-Negotiable Quality Bar
1. **100% Bespoke Nano Banana Fine-Art Visuals**: Every illustration, backdrop, character portrait, wax seal, cloisonné charm, porcelain/silk bouquet vessel, botanical flower stem, crystal perfume atomizer, patisserie tiered cake, and cake garnish MUST use the real Nano Banana hand-painted watercolor/gouache & gold-leaf assets under `assets/`. **NEVER** draw amateur procedural SVG geometric puppets or giant emoji substitutes for artwork.
2. **Haute Paperie & Parisian Salon Aesthetic ("高级感的设计")**:
   - Deep velvet evening plum (`--velvet-deep: #171320`, `--velvet-mid: #231d30`, `--velvet-plum: #312742`) with floating golden firefly/champagne dust particles.
   - Florentine cotton-rag letterpress paper (`--paper: #fbf7f0`, `--paper-warm: #f3eadc`, `--paper-line: #dfd0ba`) with double champagne-gold foil borders (`--champagne: #dfb668`, `--gold-foil: #c89b48`, `--gold-deep: #966e26`).
   - Muted dusty camellia rose (`--camellia: #c86b74`, `--camellia-dark: #9c4650`, `--blush: #edd0d3`) & eucalyptus sage (`--sage: #4c7260`, `--sage-dark: #345244`).
   - Editorial serif typography (`Songti SC`, `Noto Serif SC`, `Georgia`) paired with clean `PingFang SC`.
3. **iPadOS Safari Silent-Mode-Immune Chamber Audio (`js/audio.js`)**:
   - 3 multi-voice studio arrangements rendered via `OfflineAudioContext` (32kHz stereo) -> seamless tail-wrapped 16-bit PCM WAV Blob -> dual `<audio playsinline loop>` crossfade decks + `navigator.audioSession.type = 'playback'` so music plays even when the iPad hardware Mute switch is ON:
     1. `'la_vie_en_rose'` — **《玫瑰人生 · La Vie en Rose》** (Parisian Salon Piano, Warm Cello, Harp & Celesta Music Box, 3/4 waltz)
     2. `'flower_waltz'` — **《花之圆舞曲 · Valse des Fleurs》** (Tchaikovsky Chamber Harp, Flute, Celesta & Pizzicato Strings)
     3. `'birthday_nocturne'` — **《星光生日夜曲 · Happy Birthday Nocturne》** (Tender Chopin/Cinema-inspired Grand Piano, String Quartet & Celesta reharmonization of *Happy Birthday to You*)
   - 12 low-latency Web Audio Foley/musical SFX (`tap`, `sealPop`, `stemPlace`, `mistSpray`, `creamPipe`, `toppingPlop`, `pianoNote`, `charmAward`, `cardFlip`, `candleBlow`, `voucherStamp`, `cheer`).
4. **iPad Touch First & Zero External CDN**:
   - `100dvh`, `env(safe-area-inset-*)`, `touch-action: none` on interactive canvases/stages, `pointerdown`/`pointermove`/`pointerup`, `>= 48x48px` touch targets, and `36px` upward drag visual offset so fingers never obscure flowers or cake toppings.
   - Zero external Google Fonts / unpkg / jsDelivr requests; instant loading on iPad Safari & WeChat in mainland China.

---

## Asset Manifest (`assets/`)

All image paths are relative (`assets/...`) and exposed in `MB.art.ASSETS`:

### Atmospheric Paintings (`jpg`)
- `assets/bg-prologue-desk.jpg` — Parisian twilight botanical desk & bokeh glasshouse
- `assets/bg-salon-arcade.jpg` — Secret Garden Arcade with 3 glowing birthday boutiques
- `assets/keepsake-embrace.jpg` — Heartwarming fine-art watercolor of Xiaoyu hugging Mom among camellias
- `assets/memory-1.jpg` — 清晨阳光与妈妈温柔的早餐香
- `assets/memory-2.jpg` — 暖黄台灯下陪小羽读书的侧脸
- `assets/memory-3.jpg` — 晚霞微风里牵手散步的温暖掌心
- `assets/memory-4.jpg` — 把家里插满鲜花、眼里有光的妈妈
- `assets/memory-5.jpg` — 雨天永远向小羽倾斜的安心大伞
- `assets/memory-6.jpg` — 星光下踮起脚尖亲亲妈妈的秘密约定

### Transparent Fine-Art Cutout Sprites (`png`)
- `assets/xiaoyu-host.png` — Daughter Xiaoyu & her white bunny holding golden birthday invitation
- `assets/wax-seal.png` — Embossed champagne-gold & camellia wax seal
- `assets/charm-bouquet.png` — Gold-foiled cloisonné enamel charm #1 (晨露花房徽章)
- `assets/charm-cake.png` — Gold-foiled cloisonné enamel charm #2 (微光甜品徽章)
- `assets/charm-melody.png` — Gold-foiled cloisonné enamel charm #3 (星光琴房徽章)
- `assets/vessel-celadon.png` — 宋韵青瓷浮雕花瓶 (`vessel: 'celadon'`)
- `assets/vessel-silk.png` — 香槟真丝亚麻花束包装 (`vessel: 'silk'`)
- `assets/vessel-hatbox.png` — 法式烫金圆礼盒 (`vessel: 'hatbox'`)
- `assets/bloom-camellia.png` — 粉白山茶花 (`type: 'camellia'`)
- `assets/bloom-peony.png` — 胭脂芍药 (`type: 'peony'`)
- `assets/bloom-rose.png` — 香槟朱丽叶玫瑰 (`type: 'rose'`)
- `assets/bloom-lily.png` — 森林铃兰 (`type: 'lily'`)
- `assets/bloom-freesia.png` — 晨光小苍兰 (`type: 'freesia'`)
- `assets/bloom-eucalyptus.png` — 银叶尤加利 (`type: 'eucalyptus'`)
- `assets/crystal-atomizer.png` — 复古水晶香氛晨露喷雾瓶
- `assets/satin-bow.png` — 香槟金丝缎蝴蝶结
- `assets/cake-earlgrey.png` — 伯爵红茶紫罗兰戚风蛋糕 (`flavor: 'earlgrey'`)
- `assets/cake-rosepeach.png` — 大马士革玫瑰白桃香缇蛋糕 (`flavor: 'rosepeach'`)
- `assets/cake-pistachio.png` — 西西里开心果千层蛋糕 (`flavor: 'pistachio'`)
- `assets/top-rosette.png` — 香缇奶油花球 (`type: 'rosette'`)
- `assets/top-fig.png` — 蜜糖无花果切瓣 (`type: 'fig'`)
- `assets/top-berry.png` — 金箔红颜草莓 (`type: 'berry'`)
- `assets/top-goldleaf.png` — 24K食用金箔糖珠 (`type: 'goldleaf'`)
- `assets/top-macaron.png` — 玫瑰覆盆子马卡龙 (`type: 'macaron'`)
- `assets/top-plaque.png` — 白巧烫金爱心铭牌 (`type: 'plaque'`)

---

## Global Namespace Contract: `window.MB`

Load order in `index.html`:
`js/art.js` -> `js/audio.js` -> `js/core.js` -> `js/scene-bouquet.js` -> `js/scene-cake.js` -> `js/scene-melody.js` -> `js/scene-finale.js` -> `MB.boot()`.
Every file merges safely into `window.MB = window.MB || {}`.

### 1. State Shape (`MB.state`)
Persisted under `localStorage` key `'xiaoyu-mom-birthday-2026-v1'`:
```js
{
  recipient: '最爱的妈妈',          // URL ?to= overrides
  sender: '永远爱你的小羽',         // URL ?from= overrides
  customNote: '',                   // URL ?msg= overrides
  currentScene: 'prologue',         // 'prologue' | 'hub' | 'bouquet' | 'cake' | 'melody' | 'finale'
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
  currentTrack: 'la_vie_en_rose',
  bouquetDesign: {
    vessel: 'celadon',              // 'celadon' | 'silk' | 'hatbox'
    stems: [
      // { id: 's1', type: 'camellia', x: 180, y: 155, scale: 1, rot: -6 } (in 360x420 logical stage space)
    ],
    hasBow: true,
    mistCount: 0,
    ribbonNote: '愿妈妈岁岁常欢愉，永远如花般明媚自在'
  },
  cakeDesign: {
    flavor: 'rosepeach',            // 'earlgrey' | 'rosepeach' | 'pistachio'
    candleStyle: '18',              // '18' | 'trio' | 'star'
    toppings: [
      // { id: 't1', type: 'rosette', x: 180, y: 165, scale: 1, rot: 0 } (in 360x380 logical stage space)
    ],
    plaqueText: '妈妈永远18岁'
  }
}
```

### 2. Art & Composite Renderer API (`js/art.js` -> `MB.art`)
- `MB.art.ASSETS`: Map of semantic keys to relative `assets/...` URLs.
- `MB.art.BLOOM_META`: Array/map of the 6 blooms (`camellia`, `peony`, `rose`, `lily`, `freesia`, `eucalyptus`) with `{ id, name, meaning, xiaoyuWhisper, src, defaultScale }`.
- `MB.art.VESSEL_META`: Array/map of the 3 vessels (`celadon`, `silk`, `hatbox`) with `{ id, name, subtitle, src }`.
- `MB.art.CAKE_META`: Array/map of the 3 cakes (`earlgrey`, `rosepeach`, `pistachio`) with `{ id, name, subtitle, src }`.
- `MB.art.TOPPING_META`: Array/map of the 6 toppings (`rosette`, `fig`, `berry`, `goldleaf`, `macaron`, `plaque`) with `{ id, name, src, defaultScale }`.
- `MB.art.MEMORY_META`: Array of 6 memory objects `{ id, title, caption, xiaoyuLine, src }`.
- `MB.art.preload(keysOrUrls)`: Preloads key images gently in background; never rejects.
- `MB.art.defaultBouquetDesign(recipient)`: Returns a lush, pre-populated default `bouquetDesign` (7 balanced stems + bow) if Mom visits Finale directly before crafting, or returns `MB.state.bouquetDesign` if she already placed `>= 1` stem!
- `MB.art.defaultCakeDesign(recipient)`: Returns a gorgeous pre-decorated `cakeDesign` (6 balanced toppings + `'18'` golden candle) if Mom visits Finale directly before crafting, or returns `MB.state.cakeDesign` if she placed `>= 1` topping!
- `MB.art.renderBouquetStage(design, opts = {})`: Returns a `div.mb-bouquet-composite` (`aspect-ratio: 360 / 420`) layering the chosen Nano Banana vessel back/front depth, placed Nano Banana stems (`transform: translate(-50%, -50%) rotate(...) scale(...)` in `%` coordinates of `360x420`), optional `satin-bow.png`, subtle gold-foil ribbon tag (`design.ribbonNote`), and if `opts.interactiveMist` is true, bursts shimmering canvas/DOM golden perfume dew droplets on tap.
- `MB.art.renderCakeStage(design, opts = {})`: Returns a `div.mb-cake-composite` (`aspect-ratio: 360 / 380`) layering the chosen Nano Banana patisserie cake (`cake-*.png`), placed Nano Banana toppings (`%` coordinates of `360x380`), delicate gold plaque ribbon (`design.plaqueText`), and realistic sculpted **Golden Birthday Candles** (`'18'`, `'trio'`, or `'star'`) at the cake crown with live animated flickering warm flames when `opts.candlesLit !== false` (and curling golden-white smoke wisps when `opts.justBlown === true`!).
- `MB.art.vinylDiscHTML(trackId)`: Crisp gold-foiled luxury vinyl record markup with `keepsake-embrace.jpg` miniature center label for the persistent topbar jukebox.

### 3. Audio API (`js/audio.js` -> `MB.audio`)
- `MB.audio.tracks`:
  1. `{ id: 'la_vie_en_rose', title: 'La Vie en Rose', cnTitle: '玫瑰人生', sceneNote: '法式沙龙钢琴与大提琴华尔兹' }`
  2. `{ id: 'flower_waltz', title: 'Valse des Fleurs', cnTitle: '花之圆舞曲', sceneNote: '竖琴与钢片琴室内乐圆舞曲' }`
  3. `{ id: 'birthday_nocturne', title: 'Happy Birthday Nocturne', cnTitle: '星光生日夜曲', sceneNote: '肖邦风钢琴弦乐生日特别编曲' }`
- `MB.audio.unlock()` -> Promise
- `MB.audio.playTrack(trackId, fadeMs = 800)` (dispatches `window.dispatchEvent(new CustomEvent('mb:trackchange', { detail: { trackId } }))`)
- `MB.audio.nextTrack()`
- `MB.audio.toggleMute()` -> boolean
- `MB.audio.isMuted()` -> boolean
- `MB.audio.isPlaying()` -> boolean
- `MB.audio.sfx(name, param)`:
  - `'tap'`, `'sealPop'`, `'stemPlace'`, `'mistSpray'`, `'creamPipe'`, `'toppingPlop'` (`param` 0..5), `'pianoNote'` (`param` 0..7 scale degree in F major), `'charmAward'`, `'cardFlip'`, `'candleBlow'`, `'voucherStamp'`, `'cheer'`.

### 4. Core Shell & Navigation API (`js/core.js` -> `MB`)
- `MB.el(tag, props, ...children)` — Hyperscript DOM helper (`class`/`className`, `html`, `text`, `style`, `dataset`, `attrs`, `onClick` / `onPointerdown` etc.).
- `MB.saveState()` / `MB.resetProgress()`
- `MB.go(sceneName)` — Invokes previous scene cleanup if returned, updates `MB.state.currentScene`, syncs topbar navigation & jukebox pill, renders `MB.scenes[sceneName](sceneRootEl)`.
- `MB.awardCharm(charmKey, opts = {})` — Marks `MB.state.charms[charmKey] = true; MB.saveState()`, plays `MB.audio.sfx('charmAward')` + `MB.shimmerBurst()`, opens an heirloom gold-foiled **Enamel Charm Awarded Modal** showing the Nano Banana `charm-<key>.png`, Xiaoyu's sweet congratulatory message, and primary CTA:
  - If all 3 charms unlocked: `✨ 三枚鎏金徽章集齐！开启小羽的生日烛光仪式 →` (`MB.go('finale')`) + secondary `回秘密花园长廊`.
  - Otherwise: `收好徽章，回秘密花园长廊 →` (`MB.go('hub')`).
- `MB.toast(text, durationMs = 2200)` — Editorial champagne-gold pill toast.
- `MB.shimmerBurst(opts = { count: 44 })` — Tasteful champagne gold-leaf & blush camellia-petal celebration burst (never neon confetti!).
- `MB.boot()` — Parses URL query params (`?to=`, `?from=`, `?msg=`, `?scene=`), builds persistent shell (ambient floating champagne-gold firefly & soft petal canvas `#mb-ambient-bg`, persistent top header with Back-to-Salon button, 3 mini charm indicators, direct `"🎂 生日贺卡"` jump button, and the spinning **Champagne Vinyl Jukebox Pill**, plus `#scene-root`), and enters `'prologue'` (or `'hub'` if `envelopeOpened`, or `?scene=`).

### 5. Scene Renderers (`MB.scenes.<name>(containerEl) -> cleanupFn`)
1. `MB.scenes.prologue` (`js/core.js`):
   - Full-bleed `assets/bg-prologue-desk.jpg` backdrop with warm vignette.
   - Florentine letterpress envelope addressed to `MB.state.recipient + ' 亲启'`, signed `From: ` + `MB.state.sender` (`MAISON XIAOYU · EARLY BIRTHDAY SURPRISE`), sealed with the Nano Banana `assets/wax-seal.png` & champagne satin ribbon.
   - Tap, rub, or press-and-hold the wax seal -> unlocks audio (`la_vie_en_rose`), pops the wax seal with golden sparkles, reveals `assets/xiaoyu-host.png` welcoming Mom ("妈妈！没忍住等到正日子，小羽偷偷给你准备了一座秘密生日沙龙，快进来逛逛吧！") -> `MB.go('hub')`.
2. `MB.scenes.hub` (`js/core.js`):
   - Panoramic `assets/bg-salon-arcade.jpg` hero banner + 3 boutique glasshouse cards (`1. 晨露花房 · 高定花束`, `2. 微光甜品台 · 生日蛋糕`, `3. 星光琴房 · 时光八音盒`) + Gold-Foiled Salon Passport (`0/3` .. `3/3` charms) with prominent button to enter `'finale'` anytime (glowing gold when `3/3`, plus accessible `"直接打开小羽的生日贺卡 →"` shortcut even before `3/3`).
3. `MB.scenes.bouquet` (`js/scene-bouquet.js`):
   - Switches/ensures gentle salon waltz (`'flower_waltz'`).
   - Left/Center interactive conservatory stage (`360x420` logical coordinate space) + Right/Bottom couture florist tray:
     - Step/Tab 1: Pick vessel (`celadon`, `silk`, `hatbox`).
     - Step/Tab 2: Drag or tap-to-tuck any of the 6 Nano Banana botanical stems (`camellia`, `peony`, `rose`, `lily`, `freesia`, `eucalyptus`) onto the bouquet! Dragging shows a `36px` upward offset; tapping a placed stem gently rotates/scales or allows removing; placing each bloom pops up Xiaoyu's flower whisper (`xiaoyuWhisper`)! Includes `"✨ 小羽推荐花艺师搭配"` one-tap auto-arrange helper & undo/clear.
     - Step/Tab 3: Toggle champagne `satin-bow.png`, choose or type ribbon blessing tag (`ribbonNote`), and press/tap the Nano Banana `crystal-atomizer.png` to spray shimmering golden morning-dew perfume mist across the bouquet!
     - Once `>= 4` stems are arranged (or auto-arranged) and misted (or via `"💐 完成妈妈的专属花束"` CTA), persists `MB.state.bouquetDesign` and calls `MB.awardCharm('bouquet')`.
4. `MB.scenes.cake` (`js/scene-cake.js`):
   - Left/Center marble patisserie turntable stage (`360x380` logical coordinate space) + Right/Bottom patisserie tray:
     - Flavor selector (`earlgrey`, `rosepeach`, `pistachio` Nano Banana cakes).
     - Drag or tap-to-place the 6 Nano Banana patisserie garnishes (`rosette`, `fig`, `berry`, `goldleaf`, `macaron`, `plaque`), plus `"✨ 主厨小羽一键精致摆盘"` helper & undo/clear.
     - Choose golden candle style (`'18'` 永远18岁金烛, `'trio'` 三支法式细烛, `'star'` 璀璨星愿金烛) & chocolate plaque inscription (`妈妈永远18岁` / `生日快乐 岁岁欢愉` / `小羽最爱妈妈` or custom input).
     - Clicking `"🎂 点亮蜡烛，完成生日蛋糕"` persists `MB.state.cakeDesign` and calls `MB.awardCharm('cake')`.
5. `MB.scenes.melody` (`js/scene-melody.js`):
   - Starlight Conservatory Music Box & Mother-Daughter Memory Gallery:
   - Plays `'flower_waltz'` + interactive tuned harp/piano notes (`MB.audio.sfx('pianoNote', deg)`).
   - Interactive twilight skylight canvas where glowing golden pearl notes & camellia petals drift gently downward; Mom slides a crystal-and-brass music-box catcher (or taps falling golden notes directly on iPad!).
   - Every 2 notes caught illuminates and unlocks one of the **6 Nano Banana Mother-Daughter Watercolor Memory Frames (`assets/memory-1.jpg` .. `memory-6.jpg`)** displayed in an heirloom gallery strip/grid, revealing Xiaoyu's tender caption (`xiaoyuLine`)! Clicking any unlocked frame opens a closer keepsake view.
   - Unlocking all 6 memory frames (12 notes caught — gentle, relaxing pace with zero fail state!) triggers a golden harp flourish and calls `MB.awardCharm('melody')`.
6. `MB.scenes.finale` (`js/scene-finale.js`):
   - Crossfades BGM to `'birthday_nocturne'`.
   - **Stage A — Xiaoyu's 6 Hand-Lettered Cotton-Rag Flip Cards**:
     - Hosted beside `assets/xiaoyu-host.png`, gold-foiled ivory cards flip/drop with 3D cardstock physics on tap or swipe (plus `"跳到吹蜡烛 →"` shortcut). Dynamically includes an extra secret card if `MB.state.customNote` is set!
   - **Stage B — Tactile Candle-Blowing Wish Ceremony**:
     - Displays Mom's custom Nano Banana Patisserie Cake (`MB.art.renderCakeStage(effectiveCake, { candlesLit: !blown })`) bathed in warm radial candlelight!
     - Prompts Mom: `"🕯️ 请妈妈闭上眼睛许个生日愿望，然后用手指轻轻划过烛火（或长按吹气按钮）吹灭蜡烛 ✨"`.
     - Swiping across the flames OR holding/tapping `"🌬️ 吹灭生日蜡烛"` bends the flames, extinguishes them into curling golden-white smoke wisps (`candleBlow` SFX + `cheer` + `MB.shimmerBurst()`), marks `MB.state.candlesBlown = true`, and smoothly unfolds Stage C!
   - **Stage C — Grand Two-Page Gold-Foiled Keepsake Birthday Card**:
     - **Left Page**:
       - Mom's custom Nano Banana Bouquet (`MB.art.renderBouquetStage(effectiveBouquet, { interactiveMist: true })`) with a mini `crystal-atomizer.png` button (`"✨ 轻点喷洒花房晨露香氛"`), framed in gold foil!
       - Miniature watercolor medallion of `assets/keepsake-embrace.jpg` ("小羽和妈妈的温暖拥抱") + the 3 collected Cloisonné Enamel Charms (`charm-bouquet.png`, `charm-cake.png`, `charm-melody.png`).
     - **Right Page**:
       - Heirloom letterpress birthday letter from `MB.state.sender` (`永远爱你的小羽`) to `MB.state.recipient` (`最爱的妈妈`), celebrating her birthday a little early so the whole season is filled with love, thanking her for her gentleness and radiance, + custom `✦` postscript if `MB.state.customNote` is present.
       - **Interactive "小羽给妈妈的专属宠爱礼券 · Love Vouchers" (`4` gold-foiled perforated tickets)**:
         - Tapping any voucher stamps it with a gold seal (`已兑现 · 随时找小羽领取` + `voucherStamp` SFX + sweet toast!):
           1. `💆‍♀️ 小羽专属捏肩捶背 20 分钟券`
           2. `🫂 随时随地超大熊抱充能券`
           3. `📚 今日小羽自觉写完作业免操心券`
           4. `🍰 陪妈妈吃漂亮下午茶拍照夸夸券`
       - **Interactive Starlight Camellia Wish Lanterns**: Preset blessings (`愿妈妈永远18岁明媚自在`, `愿妈妈每天睡到自然醒`, `愿妈妈烦恼全消万事顺遂`, `愿妈妈平安喜乐笑口常开`) + custom wish input -> launches glowing gold-and-camellia floating lanterns across the twilight sky!
     - **Bottom Action Bar**:
       - `🕯️ 重温翻牌与吹蜡烛`
       - `💐 重新插花`
       - `🎂 重新做蛋糕`
       - `🏛️ 回秘密花园长廊`
       - `🎵 切换沙龙曲目`
       - `✉️ 定制称呼/悄悄话链接` (Modal updating `?to=`, `?from=`, `?msg=` with one-tap copy link for iPad!).
