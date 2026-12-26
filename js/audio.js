/* ==========================================================================
 * 《小羽的秘密生日沙龙 · Jardin de Maman》
 * Studio Chamber Music & Tactile Haute-Paperie SFX Engine (js/audio.js)
 *
 * iPadOS Safari Silent-Mode Immunity Architecture:
 *   OfflineAudioContext (32kHz stereo) -> Tail-Wrapped Seamless Loop ->
 *   16-bit PCM RIFF WAV Blob -> Dual <audio playsinline loop> Crossfade Decks
 *   + navigator.audioSession.type = 'playback'
 *   (+ Automatic Web Audio AudioBufferSourceNode fallback for restricted hosts)
 * ========================================================================== */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.MB = root.MB || {};

  var SAMPLE_RATE = 32000;
  var TAIL_SEC = 1.75;
  var BGM_VOLUME = 0.88;

  var TRACKS = [
    {
      id: 'la_vie_en_rose',
      title: 'La Vie en Rose',
      cnTitle: '玫瑰人生',
      sceneNote: '法式沙龙钢琴与大提琴华尔兹',
      bpm: 96,
      bars: 24,
      beatsPerBar: 3,
      key: 'F Major'
    },
    {
      id: 'flower_waltz',
      title: 'Valse des Fleurs',
      cnTitle: '花之圆舞曲',
      sceneNote: '竖琴与钢片琴室内乐圆舞曲',
      bpm: 126,
      bars: 24,
      beatsPerBar: 3,
      key: 'F Major'
    },
    {
      id: 'birthday_nocturne',
      title: 'Happy Birthday Nocturne',
      cnTitle: '星光生日夜曲',
      sceneNote: '肖邦风钢琴弦乐生日特别编曲',
      bpm: 76,
      bars: 20,
      beatsPerBar: 3,
      key: 'F Major'
    }
  ];

  var localState = {
    muted: false,
    currentTrack: 'la_vie_en_rose'
  };

  function findTrack(trackId) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === trackId) return TRACKS[i];
    }
    return null;
  }

  function getMuted() {
    if (root.MB && root.MB.state && typeof root.MB.state.muted === 'boolean') {
      return root.MB.state.muted;
    }
    return localState.muted;
  }

  function setMuted(val) {
    var m = !!val;
    localState.muted = m;
    if (root.MB && root.MB.state) {
      root.MB.state.muted = m;
    }
    if (root.MB && typeof root.MB.saveState === 'function') {
      try {
        root.MB.saveState();
      } catch (e) {}
    }
  }

  function getCurrentTrackId() {
    if (root.MB && root.MB.state && typeof root.MB.state.currentTrack === 'string') {
      if (findTrack(root.MB.state.currentTrack)) {
        return root.MB.state.currentTrack;
      }
    }
    return localState.currentTrack;
  }

  function setCurrentTrackId(trackId) {
    localState.currentTrack = trackId;
    if (root.MB && root.MB.state) {
      root.MB.state.currentTrack = trackId;
    }
    if (root.MB && typeof root.MB.saveState === 'function') {
      try {
        root.MB.saveState();
      } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------------
   * Pitch & Musical Timing Utilities
   * ------------------------------------------------------------------------ */
  var NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function noteToMidi(note) {
    if (typeof note === 'number') return note;
    var m = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(String(note).trim());
    if (!m) return 69;
    var semi = NOTE_OFFSETS[m[1].toUpperCase()];
    if (m[2] === '#') semi += 1;
    else if (m[2] === 'b') semi -= 1;
    var oct = parseInt(m[3], 10);
    return (oct + 1) * 12 + semi;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function noteToFreq(note) {
    return midiToFreq(noteToMidi(note));
  }

  /* ------------------------------------------------------------------------
   * Stereo 16-bit PCM RIFF WAV Encoder
   * ------------------------------------------------------------------------ */
  function encodeWAV(audioBuffer) {
    var numChannels = Math.min(2, Math.max(1, audioBuffer.numberOfChannels || 2));
    var sampleRate = audioBuffer.sampleRate || SAMPLE_RATE;
    var numFrames = audioBuffer.length || 0;
    var ch0 = audioBuffer.getChannelData(0);
    var ch1 = numChannels > 1 ? audioBuffer.getChannelData(1) : ch0;

    var bytesPerSample = 2;
    var blockAlign = numChannels * bytesPerSample;
    var byteRate = sampleRate * blockAlign;
    var dataSize = numFrames * blockAlign;
    var arrayBuffer = new ArrayBuffer(44 + dataSize);
    var view = new DataView(arrayBuffer);

    function writeAscii(offset, str) {
      for (var i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeAscii(36, 'data');
    view.setUint32(40, dataSize, true);

    var ptr = 44;
    for (var i = 0; i < numFrames; i++) {
      var sL = ch0[i];
      if (sL > 1) sL = 1;
      else if (sL < -1) sL = -1;
      view.setInt16(ptr, sL < 0 ? Math.round(sL * 32768) : Math.round(sL * 32767), true);
      ptr += 2;

      if (numChannels > 1) {
        var sR = ch1[i];
        if (sR > 1) sR = 1;
        else if (sR < -1) sR = -1;
        view.setInt16(ptr, sR < 0 ? Math.round(sR * 32768) : Math.round(sR * 32767), true);
        ptr += 2;
      }
    }

    return arrayBuffer;
  }

  function makeSilentWavUrl() {
    try {
      var frames = 64;
      var silentCh = new Float32Array(frames);
      var wavBuf = encodeWAV({
        numberOfChannels: 2,
        sampleRate: SAMPLE_RATE,
        length: frames,
        getChannelData: function () { return silentCh; }
      });
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        return URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
      }
    } catch (e) {}
    return '';
  }

  /* ------------------------------------------------------------------------
   * Tail-Wrapping & Warm Salon Mastering
   * Wraps [loopSamples .. totalSamples) reverb/release tail onto [0 .. tailSamples)
   * so loop point L-1 -> 0 is continuous with zero seam click.
   * ------------------------------------------------------------------------ */
  function wrapLoopBuffer(ctxForBuffer, rawBuffer, loopSamples) {
    var sr = rawBuffer.sampleRate;
    var totalSamples = rawBuffer.length;
    var tailSamples = Math.max(0, Math.min(loopSamples, totalSamples - loopSamples));

    var rawL = rawBuffer.getChannelData(0);
    var rawR = rawBuffer.numberOfChannels > 1 ? rawBuffer.getChannelData(1) : rawL;

    var outL = new Float32Array(loopSamples);
    var outR = new Float32Array(loopSamples);

    for (var i = 0; i < loopSamples; i++) {
      outL[i] = rawL[i];
      outR[i] = rawR[i];
    }

    for (var t = 0; t < tailSamples; t++) {
      var fade = 1;
      var fadeZone = Math.floor(tailSamples * 0.26);
      if (fadeZone > 0 && t >= tailSamples - fadeZone) {
        var u = (tailSamples - t) / fadeZone;
        fade = 0.5 - 0.5 * Math.cos(Math.PI * u);
      }
      outL[t] += rawL[loopSamples + t] * fade;
      outR[t] += rawR[loopSamples + t] * fade;
    }

    var seam = Math.min(96, Math.floor(loopSamples * 0.01));
    if (seam > 1) {
      var diffL = outL[0] - outL[loopSamples - 1];
      var diffR = outR[0] - outR[loopSamples - 1];
      for (var k = 0; k < seam; k++) {
        var w = (k + 1) / seam;
        outL[loopSamples - seam + k] += diffL * (w * 0.5);
        outR[loopSamples - seam + k] += diffR * (w * 0.5);
        outL[k] -= diffL * ((1 - (k / seam)) * 0.5);
        outR[k] -= diffR * ((1 - (k / seam)) * 0.5);
      }
    }

    var peak = 0.001;
    for (var j = 0; j < loopSamples; j++) {
      var aL = Math.abs(outL[j]);
      var aR = Math.abs(outR[j]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }

    var gain = peak > 0.84 ? (0.81 / peak) : Math.min(1.38, 0.78 / peak);
    for (var n = 0; n < loopSamples; n++) {
      var vL = outL[n] * gain;
      var vR = outR[n] * gain;
      if (Math.abs(vL) > 0.74) vL = Math.tanh(vL * 1.04) * 0.92;
      if (Math.abs(vR) > 0.74) vR = Math.tanh(vR * 1.04) * 0.92;
      outL[n] = vL;
      outR[n] = vR;
    }

    var finalBuf = null;
    if (ctxForBuffer && typeof ctxForBuffer.createBuffer === 'function') {
      try {
        finalBuf = ctxForBuffer.createBuffer(2, loopSamples, sr);
        finalBuf.getChannelData(0).set(outL);
        finalBuf.getChannelData(1).set(outR);
      } catch (e) {}
    }

    if (!finalBuf) {
      finalBuf = {
        numberOfChannels: 2,
        sampleRate: sr,
        length: loopSamples,
        duration: loopSamples / sr,
        getChannelData: function (ch) { return ch === 0 ? outL : outR; }
      };
    }

    return finalBuf;
  }

  /* ------------------------------------------------------------------------
   * Parisian Chamber Salon Rig inside OfflineAudioContext
   * - 1.45s Warm Wooden Salon Convolution Reverb (~25% wet mix)
   * - Expressive Felt Grand Piano (warm multi-harmonic wave + unison string bloom + 5 stereo lanes)
   * - Concert Harp (plucked harmonic bloom + rapid 3200->680Hz LP envelope)
   * - Singing Solo Cello (wooden chest & nasal body formants + delayed 5.3Hz vibrato)
   * - Warm Chamber String Quartet (dual L/R -7/+7c detuned bowed ensemble)
   * - Lyrical Concert Flute / Woodwind (pure singing wave + gentle breath chiff + vibrato)
   * - Celesta Music Box (pure sine + 3x crystalline chime tine)
   * - Chamber Pizzicato Cello / Acoustic Bass (warm 420Hz plucked waltz pulse)
   * ------------------------------------------------------------------------ */
  function createPannerNode(ctx, panValue) {
    if (typeof ctx.createStereoPanner === 'function') {
      var sp = ctx.createStereoPanner();
      sp.pan.value = Math.max(-1, Math.min(1, panValue));
      return { input: sp, output: sp };
    }
    var splitter = ctx.createGain();
    var merger = ctx.createChannelMerger(2);
    var leftG = ctx.createGain();
    var rightG = ctx.createGain();
    var angle = (Math.max(-1, Math.min(1, panValue)) + 1) * (Math.PI / 4);
    leftG.gain.value = Math.cos(angle);
    rightG.gain.value = Math.sin(angle);
    splitter.connect(leftG);
    splitter.connect(rightG);
    leftG.connect(merger, 0, 0);
    rightG.connect(merger, 0, 1);
    return { input: splitter, output: merger };
  }

  function buildSalonImpulseBuffer(ctx, durationSec) {
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * durationSec);
    var ir = ctx.createBuffer(2, len, sr);
    var L = ir.getChannelData(0);
    var R = ir.getChannelData(1);

    var seed = 20260510;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 2147483648) - 1;
    }

    var preDelaySamples = Math.floor(sr * 0.015);
    var lpL = 0;
    var lpR = 0;

    var earlyTaps = [
      { ms: 15, gL: 0.40, gR: 0.26 },
      { ms: 26, gL: 0.23, gR: 0.38 },
      { ms: 39, gL: 0.30, gR: 0.21 },
      { ms: 55, gL: 0.19, gR: 0.28 },
      { ms: 73, gL: 0.21, gR: 0.18 }
    ];
    for (var e = 0; e < earlyTaps.length; e++) {
      var idx = Math.floor(sr * (earlyTaps[e].ms / 1000));
      if (idx < len) {
        L[idx] += earlyTaps[e].gL * 0.34;
        R[idx] += earlyTaps[e].gR * 0.34;
      }
    }

    for (var i = preDelaySamples; i < len; i++) {
      var t = (i - preDelaySamples) / (len - preDelaySamples);
      var attack = Math.min(1, (i - preDelaySamples) / (sr * 0.009));
      var env = attack * Math.pow(1 - t, 2.15) * Math.exp(-3.0 * t);

      var cutoff = 4300 - 3150 * t;
      var alpha = Math.min(0.85, (2 * Math.PI * cutoff) / (sr + 2 * Math.PI * cutoff));
      lpL = lpL + alpha * (rand() - lpL);
      lpR = lpR + alpha * (rand() - lpR);

      L[i] += lpL * env * 0.52;
      R[i] += lpR * env * 0.52;
    }

    return ir;
  }

  function createChamberRig(ctx) {
    var sr = ctx.sampleRate;

    var dryBus = ctx.createGain();
    dryBus.gain.value = 0.84;
    dryBus.connect(ctx.destination);

    var convolver = ctx.createConvolver();
    convolver.buffer = buildSalonImpulseBuffer(ctx, 1.45);

    var wetBus = ctx.createGain();
    wetBus.gain.value = 0.275;
    convolver.connect(wetBus);
    wetBus.connect(ctx.destination);

    function connectToMix(node, dryLevel, wetLevel) {
      if (dryLevel > 0) {
        var dg = ctx.createGain();
        dg.gain.value = dryLevel;
        node.connect(dg);
        dg.connect(dryBus);
      }
      if (wetLevel > 0) {
        var wg = ctx.createGain();
        wg.gain.value = wetLevel;
        node.connect(wg);
        wg.connect(convolver);
      }
    }

    // 1. Expressive Felt Grand Piano
    var pianoReal = new Float32Array([0, 0, 0, 0, 0, 0]);
    var pianoImag = new Float32Array([0, 1.0, 0.37, 0.13, 0.042, 0.014]);
    var pianoWave = ctx.createPeriodicWave(pianoReal, pianoImag);

    var hammerLen = Math.floor(sr * 0.022);
    var hammerBuf = ctx.createBuffer(1, hammerLen, sr);
    (function buildHammer() {
      var hData = hammerBuf.getChannelData(0);
      var hSeed = 918273;
      var hLp = 0;
      for (var hi = 0; hi < hammerLen; hi++) {
        hSeed = (hSeed * 1664525 + 1013904223) >>> 0;
        var wn = (hSeed / 2147483648) - 1;
        hLp += 0.26 * (wn - hLp);
        var ht = hi / hammerLen;
        var hEnv = Math.sin(Math.PI * Math.min(1, ht * 4)) * Math.exp(-5.6 * ht);
        hData[hi] = (hLp * 0.68 + Math.sin(2 * Math.PI * 230 * (hi / sr)) * 0.32) * hEnv;
      }
    })();

    var pianoPans = [-0.34, -0.17, 0.0, 0.17, 0.34];
    var pianoLanes = [];
    for (var pl = 0; pl < pianoPans.length; pl++) {
      var pNode = createPannerNode(ctx, pianoPans[pl]);
      connectToMix(pNode.output, 1.0, 1.02);
      pianoLanes.push(pNode.input);
    }

    // 2. Concert Harp (warm plucked harmonic wave + 3 stereo register lanes)
    var harpReal = new Float32Array([0, 0, 0, 0, 0, 0]);
    var harpImag = new Float32Array([0, 1.0, 0.48, 0.20, 0.075, 0.025]);
    var harpWave = ctx.createPeriodicWave(harpReal, harpImag);

    var harpPans = [-0.26, -0.14, 0.04];
    var harpLanes = [];
    for (var hl = 0; hl < harpPans.length; hl++) {
      var hpNode = createPannerNode(ctx, harpPans[hl]);
      connectToMix(hpNode.output, 0.92, 1.32);
      harpLanes.push(hpNode.input);
    }

    // 3. Celesta / Music Box Bus
    var celestaPan = createPannerNode(ctx, 0.20);
    connectToMix(celestaPan.output, 0.90, 1.38);

    // 4. Singing Solo Cello Bus (chest 225Hz + wooden 610Hz + silky 1260Hz LP)
    var celloReal = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0]);
    var celloImag = new Float32Array([0, 1.0, 0.64, 0.39, 0.23, 0.13, 0.065, 0.03]);
    var celloWave = ctx.createPeriodicWave(celloReal, celloImag);

    var celloChest = ctx.createBiquadFilter();
    celloChest.type = 'peaking';
    celloChest.frequency.value = 225;
    celloChest.Q.value = 1.05;
    celloChest.gain.value = 3.1;

    var celloWood = ctx.createBiquadFilter();
    celloWood.type = 'peaking';
    celloWood.frequency.value = 610;
    celloWood.Q.value = 1.2;
    celloWood.gain.value = 1.8;

    var celloLp = ctx.createBiquadFilter();
    celloLp.type = 'lowpass';
    celloLp.frequency.value = 1260;
    celloLp.Q.value = 0.72;

    var celloPan = createPannerNode(ctx, 0.21);
    celloChest.connect(celloWood);
    celloWood.connect(celloLp);
    celloLp.connect(celloPan.input);
    connectToMix(celloPan.output, 0.92, 1.35);

    // 5. Warm Chamber String Quartet (Dual L/R buses)
    var stringWaveReal = new Float32Array(10);
    var stringWaveImag = new Float32Array(10);
    for (var sh = 1; sh < 10; sh++) {
      var sawPart = 1 / sh;
      var triPart = (sh % 2 === 1) ? ((((sh - 1) / 2) % 2 === 0 ? 1 : -1) / (sh * sh)) : 0;
      stringWaveImag[sh] = sawPart * 0.60 + triPart * 0.40;
    }
    var stringWave = ctx.createPeriodicWave(stringWaveReal, stringWaveImag);

    function makeStringSideBus(pan) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1040;
      lp.Q.value = 0.65;

      var body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 245;
      body.Q.value = 0.9;
      body.gain.value = 2.3;

      var panN = createPannerNode(ctx, pan);
      lp.connect(body);
      body.connect(panN.input);
      connectToMix(panN.output, 0.84, 1.45);
      return lp;
    }
    var stringBusL = makeStringSideBus(-0.28);
    var stringBusR = makeStringSideBus(0.28);

    // 6. Lyrical Concert Flute / Woodwind Bus
    var fluteReal = new Float32Array([0, 0, 0, 0, 0]);
    var fluteImag = new Float32Array([0, 1.0, 0.25, 0.07, 0.015]);
    var fluteWave = ctx.createPeriodicWave(fluteReal, fluteImag);

    var chiffLen = Math.floor(sr * 0.032);
    var chiffBuf = ctx.createBuffer(1, chiffLen, sr);
    (function buildChiff() {
      var cd = chiffBuf.getChannelData(0);
      var cs = 334455;
      for (var ci = 0; ci < chiffLen; ci++) {
        cs = (cs * 1664525 + 1013904223) >>> 0;
        var wn = (cs / 2147483648) - 1;
        var ct = ci / chiffLen;
        cd[ci] = wn * Math.sin(Math.PI * ct) * Math.exp(-2.8 * ct);
      }
    })();

    var fluteLp = ctx.createBiquadFilter();
    fluteLp.type = 'lowpass';
    fluteLp.frequency.value = 2100;
    fluteLp.Q.value = 0.68;
    var flutePan = createPannerNode(ctx, -0.13);
    fluteLp.connect(flutePan.input);
    connectToMix(flutePan.output, 0.88, 1.36);

    // 7. Chamber Pizzicato Cello & Acoustic Waltz Bass Bus
    var pizzLp = ctx.createBiquadFilter();
    pizzLp.type = 'lowpass';
    pizzLp.frequency.value = 460;
    pizzLp.Q.value = 0.82;
    var pizzPan = createPannerNode(ctx, -0.06);
    pizzLp.connect(pizzPan.input);
    connectToMix(pizzPan.output, 0.96, 0.34);

    // --- Instrument Play Methods ---

    function playGrandPiano(note, startSec, durSec, vel, withHammer) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.06, durSec);
      var midi = noteToMidi(note);
      var freq = midiToFreq(midi);
      var v = (vel == null ? 0.42 : vel) * 0.32;
      var laneIdx = Math.max(0, Math.min(4, Math.floor((midi - 43) / 9)));

      var osc = ctx.createOscillator();
      osc.setPeriodicWave(pianoWave);
      osc.frequency.setValueAtTime(freq, startSec);

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      var topCutoff = Math.min(3500, 1950 + Math.max(0, (midi - 58) * 30));
      var endCutoff = Math.max(600, 740 + Math.max(-110, (midi - 58) * 11));
      lp.frequency.setValueAtTime(topCutoff, startSec);
      lp.frequency.exponentialRampToValueAtTime(
        endCutoff,
        startSec + Math.min(0.55, Math.max(0.16, durSec * 0.68))
      );
      lp.Q.value = 0.58;

      var g = ctx.createGain();
      var attackEnd = startSec + 0.007;
      var sustainLevel = v * 0.54;
      var decayTime = Math.min(startSec + durSec, startSec + 0.32);
      var releaseEnd = startSec + durSec + 0.20;

      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, attackEnd);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, sustainLevel), decayTime);
      g.gain.setValueAtTime(Math.max(0.0002, sustainLevel * 0.86), startSec + durSec);
      g.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

      osc.connect(lp);

      // Sympathetic unison string shimmer on expressive singing notes
      if (midi >= 57 && durSec >= 0.35 && v > 0.09) {
        var uni = ctx.createOscillator();
        uni.type = 'sine';
        uni.frequency.setValueAtTime(freq, startSec);
        uni.detune.setValueAtTime(3.2, startSec);
        var uniG = ctx.createGain();
        uniG.gain.value = 0.22;
        uni.connect(uniG);
        uniG.connect(lp);
        uni.start(startSec);
        uni.stop(releaseEnd + 0.02);
      }

      if (withHammer !== false && v > 0.06) {
        var hSrc = ctx.createBufferSource();
        hSrc.buffer = hammerBuf;
        hSrc.playbackRate.value = 0.84 + Math.max(0, (midi - 48) * 0.012);
        var hG = ctx.createGain();
        hG.gain.value = v * 0.23;
        hSrc.connect(hG);
        hG.connect(lp);
        hSrc.start(startSec);
      }

      lp.connect(g);
      g.connect(pianoLanes[laneIdx]);

      osc.start(startSec);
      osc.stop(releaseEnd + 0.02);
    }

    function playPianoChord(notes, startSec, durSec, vel, rollSec) {
      var roll = rollSec == null ? 0.016 : rollSec;
      for (var i = 0; i < notes.length; i++) {
        playGrandPiano(
          notes[i],
          startSec + i * roll,
          Math.max(0.12, durSec - i * roll * 0.45),
          vel * (i === notes.length - 1 ? 1.05 : 0.91),
          i === 0
        );
      }
    }

    function playHarp(note, startSec, durSec, vel) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.12, durSec);
      var midi = noteToMidi(note);
      var freq = midiToFreq(midi);
      var v = (vel == null ? 0.38 : vel) * 0.26;
      var laneIdx = midi < 58 ? 0 : (midi < 72 ? 1 : 2);
      var ringEnd = startSec + Math.max(0.55, Math.min(1.85, durSec + 0.42));

      var osc = ctx.createOscillator();
      osc.setPeriodicWave(harpWave);
      osc.frequency.setValueAtTime(freq, startSec);

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      var peakCut = Math.min(3800, 2600 + Math.max(0, (midi - 55) * 32));
      var warmCut = Math.max(580, 680 + Math.max(-80, (midi - 60) * 12));
      lp.frequency.setValueAtTime(peakCut, startSec);
      lp.frequency.exponentialRampToValueAtTime(warmCut, startSec + 0.30);
      lp.Q.value = 0.65;

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, startSec + 0.005);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.36), startSec + 0.24);
      g.gain.exponentialRampToValueAtTime(0.0001, ringEnd);

      osc.connect(lp);
      lp.connect(g);
      g.connect(harpLanes[laneIdx]);

      osc.start(startSec);
      osc.stop(ringEnd + 0.02);
    }

    function playHarpArp(notes, startSec, stepSec, holdSec, vel) {
      for (var i = 0; i < notes.length; i++) {
        var contour = 0.88 + 0.16 * (i / Math.max(1, notes.length - 1));
        playHarp(notes[i], startSec + i * stepSec, holdSec, vel * contour);
      }
    }

    function playCelesta(note, startSec, durSec, vel) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.08, durSec);
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.35 : vel) * 0.21;
      var endSec = startSec + Math.max(0.42, Math.min(1.30, durSec + 0.30));

      var osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startSec);

      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, startSec);
      g1.gain.linearRampToValueAtTime(v, startSec + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.0001, endSec);

      osc1.connect(g1);
      g1.connect(celestaPan.input);
      osc1.start(startSec);
      osc1.stop(endSec + 0.02);

      var overFreq = freq * 3;
      if (overFreq < sr * 0.47) {
        var osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(overFreq, startSec);

        var g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, startSec);
        g2.gain.linearRampToValueAtTime(v * 0.13, startSec + 0.002);
        g2.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.09);

        osc2.connect(g2);
        g2.connect(celestaPan.input);
        osc2.start(startSec);
        osc2.stop(startSec + 0.11);
      }
    }

    function playCello(note, startSec, durSec, vel, attackSec) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.12, durSec);
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.38 : vel) * 0.18;
      var att = attackSec == null ? Math.min(0.15, durSec * 0.32) : attackSec;
      var relEnd = startSec + durSec + 0.24;

      var oscA = ctx.createOscillator();
      oscA.setPeriodicWave(celloWave);
      oscA.frequency.setValueAtTime(freq, startSec);
      oscA.detune.setValueAtTime(-3.5, startSec);

      var oscB = ctx.createOscillator();
      oscB.setPeriodicWave(celloWave);
      oscB.frequency.setValueAtTime(freq, startSec);
      oscB.detune.setValueAtTime(3.5, startSec);

      if (durSec >= 0.35) {
        var vib = ctx.createOscillator();
        vib.type = 'sine';
        vib.frequency.setValueAtTime(5.2, startSec);
        var vibDepth = ctx.createGain();
        vibDepth.gain.setValueAtTime(0.0, startSec);
        vibDepth.gain.linearRampToValueAtTime(10.5, startSec + Math.min(0.32, durSec * 0.5));
        vibDepth.gain.setValueAtTime(10.5, startSec + durSec);
        vibDepth.gain.linearRampToValueAtTime(0.0, relEnd);
        vib.connect(vibDepth);
        vibDepth.connect(oscA.detune);
        vibDepth.connect(oscB.detune);
        vib.start(startSec);
        vib.stop(relEnd + 0.02);
      }

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, startSec + att);
      g.gain.setValueAtTime(v * 0.90, startSec + durSec);
      g.gain.exponentialRampToValueAtTime(0.0001, relEnd);

      oscA.connect(g);
      oscB.connect(g);
      g.connect(celloChest);

      oscA.start(startSec);
      oscB.start(startSec);
      oscA.stop(relEnd + 0.02);
      oscB.stop(relEnd + 0.02);
    }

    function playStrings(notes, startSec, durSec, vel, attackSec) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.14, durSec);
      var list = Array.isArray(notes) ? notes : [notes];
      var att = attackSec == null ? 0.34 : attackSec;
      var rel = 0.44;
      var perVoiceVel = ((vel == null ? 0.32 : vel) * 0.148) / Math.sqrt(Math.max(1, list.length));

      for (var i = 0; i < list.length; i++) {
        var freq = noteToFreq(list[i]);

        var oscL = ctx.createOscillator();
        oscL.setPeriodicWave(stringWave);
        oscL.frequency.setValueAtTime(freq, startSec);
        oscL.detune.setValueAtTime(-7, startSec);

        var oscR = ctx.createOscillator();
        oscR.setPeriodicWave(stringWave);
        oscR.frequency.setValueAtTime(freq, startSec);
        oscR.detune.setValueAtTime(7, startSec);

        var gL = ctx.createGain();
        var gR = ctx.createGain();
        var peakT = startSec + Math.min(att, durSec * 0.58);
        var relStart = startSec + durSec;
        var stopT = relStart + rel;

        gL.gain.setValueAtTime(0.0001, startSec);
        gL.gain.linearRampToValueAtTime(perVoiceVel, peakT);
        gL.gain.setValueAtTime(perVoiceVel * 0.92, relStart);
        gL.gain.exponentialRampToValueAtTime(0.0001, stopT);

        gR.gain.setValueAtTime(0.0001, startSec);
        gR.gain.linearRampToValueAtTime(perVoiceVel, peakT + 0.018);
        gR.gain.setValueAtTime(perVoiceVel * 0.92, relStart);
        gR.gain.exponentialRampToValueAtTime(0.0001, stopT);

        oscL.connect(gL);
        gL.connect(stringBusL);
        oscR.connect(gR);
        gR.connect(stringBusR);

        oscL.start(startSec);
        oscR.start(startSec);
        oscL.stop(stopT + 0.02);
        oscR.stop(stopT + 0.02);
      }
    }

    function playWoodwind(note, startSec, durSec, vel) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.08, durSec);
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.36 : vel) * 0.21;
      var att = Math.min(0.055, durSec * 0.3);
      var stopT = startSec + durSec + 0.16;

      var osc = ctx.createOscillator();
      osc.setPeriodicWave(fluteWave);
      osc.frequency.setValueAtTime(freq, startSec);

      if (durSec >= 0.28) {
        var vib = ctx.createOscillator();
        vib.type = 'sine';
        vib.frequency.setValueAtTime(5.1, startSec);
        var vibG = ctx.createGain();
        vibG.gain.setValueAtTime(0.0, startSec);
        vibG.gain.linearRampToValueAtTime(7.5, startSec + Math.min(0.22, durSec * 0.5));
        vibG.gain.setValueAtTime(7.5, startSec + durSec);
        vibG.gain.linearRampToValueAtTime(0.0, stopT);
        vib.connect(vibG);
        vibG.connect(osc.detune);
        vib.start(startSec);
        vib.stop(stopT + 0.02);
      }

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, startSec + att);
      g.gain.setValueAtTime(v * 0.88, startSec + durSec);
      g.gain.exponentialRampToValueAtTime(0.0001, stopT);

      osc.connect(g);
      g.connect(fluteLp);

      var chiff = ctx.createBufferSource();
      chiff.buffer = chiffBuf;
      var chiffBp = ctx.createBiquadFilter();
      chiffBp.type = 'bandpass';
      chiffBp.frequency.setValueAtTime(Math.min(4800, freq * 2.1), startSec);
      chiffBp.Q.value = 1.8;
      var chiffG = ctx.createGain();
      chiffG.gain.value = v * 0.14;
      chiff.connect(chiffBp);
      chiffBp.connect(chiffG);
      chiffG.connect(fluteLp);
      chiff.start(startSec);

      osc.start(startSec);
      osc.stop(stopT + 0.02);
    }

    function playPizzicato(note, startSec, durSec, vel) {
      if (startSec < 0) startSec = 0;
      durSec = Math.max(0.10, durSec);
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.46 : vel) * 0.32;
      var stopT = startSec + Math.min(0.75, durSec + 0.14);

      var tri = ctx.createOscillator();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(freq, startSec);

      var sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, startSec);

      var gTri = ctx.createGain();
      gTri.gain.setValueAtTime(0.0001, startSec);
      gTri.gain.linearRampToValueAtTime(v * 0.72, startSec + 0.008);
      gTri.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.20), startSec + Math.min(0.22, durSec * 0.65));
      gTri.gain.exponentialRampToValueAtTime(0.0001, stopT);

      var gSub = ctx.createGain();
      gSub.gain.setValueAtTime(0.0001, startSec);
      gSub.gain.linearRampToValueAtTime(v * 0.64, startSec + 0.010);
      gSub.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.24), startSec + Math.min(0.26, durSec * 0.7));
      gSub.gain.exponentialRampToValueAtTime(0.0001, stopT);

      tri.connect(gTri);
      sub.connect(gSub);
      gTri.connect(pizzLp);
      gSub.connect(pizzLp);

      tri.start(startSec);
      sub.start(startSec);
      tri.stop(stopT + 0.02);
      sub.stop(stopT + 0.02);
    }

    return {
      playGrandPiano: playGrandPiano,
      playPianoChord: playPianoChord,
      playHarp: playHarp,
      playHarpArp: playHarpArp,
      playCelesta: playCelesta,
      playCello: playCello,
      playStrings: playStrings,
      playWoodwind: playWoodwind,
      playPizzicato: playPizzicato
    };
  }

  /* ------------------------------------------------------------------------
   * Track 1: 'la_vie_en_rose' — 《玫瑰人生 · La Vie en Rose》
   * 3/4 Parisian Salon Waltz in F Major, 96 BPM, 24 bars (72 beats = 45.00s)
   * Grand Piano + Concert Harp Arpeggios + Singing Solo Cello + Warm Strings + Celesta
   * ------------------------------------------------------------------------ */
  function scoreLaVieEnRose(rig, beatSec) {
    function bt(b) { return b * beatSec; }

    function salonMelody(note, startBeat, durBeats, vel, celestaWeight) {
      var t = bt(startBeat) + 0.012;
      var d = durBeats * beatSec;
      rig.playGrandPiano(note, t, d, vel, true);
      if (celestaWeight && celestaWeight > 0) {
        rig.playCelesta(note, t + 0.006, d * 0.9, vel * celestaWeight);
      }
    }

    // 24 bars of 3/4 Parisian Salon Waltz accompaniment:
    // Section A1 (Bars 0-7), Section B Romantic Bridge (Bars 8-15), Section A2 Finale (Bars 16-23)
    var waltzBars = [
      // Section A1: Fmaj7 | F6 | Fmaj7 | Cm7-F9 | Bbmaj7 | Bbm6 | Fmaj7/C | Gm7-C9
      { bass: 'F2',  c1: ['A3', 'C4', 'E4'], c2: ['A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4', 'A4'] },
      { bass: 'C2',  c1: ['A3', 'C4', 'D4'], c2: ['A3', 'C4', 'D4'], harp: ['F3', 'A3', 'D4', 'F4'] },
      { bass: 'F2',  c1: ['A3', 'C4', 'E4'], c2: ['A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4'] },
      { bass: 'F2',  c1: ['G3', 'Bb3', 'Eb4'], c2: ['A3', 'C4', 'Eb4'], harp: ['F3', 'A3', 'C4', 'Eb4', 'G4'] },
      { bass: 'Bb1', c1: ['F3', 'Bb3', 'D4'], c2: ['F3', 'A3', 'D4'], harp: ['Bb2', 'F3', 'Bb3', 'D4', 'A4'] },
      { bass: 'Bb1', c1: ['F3', 'G3', 'Db4'], c2: ['F3', 'Bb3', 'Db4'], harp: ['Bb2', 'F3', 'G3', 'Db4'] },
      { bass: 'C2',  c1: ['F3', 'A3', 'C4'], c2: ['F3', 'A3', 'D4'], harp: ['C3', 'F3', 'A3', 'C4'] },
      { bass: 'G2',  bass3: 'C2', c1: ['F3', 'Bb3', 'D4'], c2: ['E3', 'Bb3', 'D4'], harp: ['G3', 'Bb3', 'D4', 'E4'] },

      // Section B: Fmaj7 | F7 | Bbmaj7 | Gm9 | D7 | Gm7 | Gm7/C-C9 | C9sus4-C9
      { bass: 'F2',  c1: ['A3', 'C4', 'E4'], c2: ['A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4'] },
      { bass: 'F2',  c1: ['A3', 'C4', 'Eb4'], c2: ['A3', 'C4', 'Eb4'], str: ['F3', 'A3', 'C4', 'Eb4'], harp: ['F3', 'A3', 'Eb4', 'F4'] },
      { bass: 'Bb1', c1: ['F3', 'Bb3', 'D4'], c2: ['F3', 'A3', 'D4'], str: ['Bb3', 'D4', 'F4'], harp: ['Bb2', 'F3', 'Bb3', 'D4', 'F4'] },
      { bass: 'G2',  c1: ['F3', 'A3', 'Bb3', 'D4'], c2: ['F3', 'Bb3', 'D4'], str: ['G3', 'Bb3', 'D4', 'F4'], harp: ['G3', 'Bb3', 'D4', 'F4'] },
      { bass: 'D2',  c1: ['F#3', 'A3', 'C4'], c2: ['F#3', 'A3', 'C4'], str: ['F#3', 'A3', 'C4', 'D4'], harp: ['D3', 'F#3', 'A3', 'C4'] },
      { bass: 'G2',  c1: ['F3', 'Bb3', 'D4'], c2: ['F3', 'Bb3', 'D4'], str: ['G3', 'Bb3', 'D4'], harp: ['G3', 'Bb3', 'D4', 'G4'] },
      { bass: 'C2',  c1: ['F3', 'Bb3', 'D4'], c2: ['E3', 'Bb3', 'D4'], str: ['E3', 'Bb3', 'C4', 'D4'], harp: ['C3', 'E3', 'Bb3', 'D4'] },
      { bass: 'C2',  c1: ['G3', 'Bb3', 'C4', 'F4'], c2: ['G3', 'Bb3', 'C4', 'E4'], str: ['G3', 'Bb3', 'C4', 'E4'], harp: ['C3', 'G3', 'Bb3', 'E4', 'G4'] },

      // Section A2 Finale: Fmaj7 | F6 | Dm9 | G9 | Bbmaj7-Gm9 | Fmaj7/C-Dm7 | Gm9-C13 | Fmaj9
      { bass: 'F2',  c1: ['A3', 'C4', 'E4'], c2: ['A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4', 'A4'] },
      { bass: 'C2',  c1: ['A3', 'C4', 'D4'], c2: ['A3', 'C4', 'D4'], str: ['F3', 'A3', 'D4'], harp: ['F3', 'A3', 'D4', 'F4'] },
      { bass: 'D2',  c1: ['F3', 'A3', 'C4', 'E4'], c2: ['F3', 'A3', 'C4'], str: ['D3', 'F3', 'A3', 'C4'], harp: ['D3', 'F3', 'A3', 'C4', 'E4'] },
      { bass: 'G2',  c1: ['F3', 'A3', 'B3', 'D4'], c2: ['F3', 'B3', 'D4'], str: ['G3', 'B3', 'D4', 'F4'], harp: ['G3', 'B3', 'D4', 'F4', 'A4'] },
      { bass: 'Bb1', bass3: 'G2', c1: ['F3', 'Bb3', 'D4'], c2: ['F3', 'Bb3', 'D4'], str: ['Bb3', 'D4', 'F4'], harp: ['Bb2', 'F3', 'Bb3', 'D4'] },
      { bass: 'C2',  bass3: 'D2', c1: ['F3', 'A3', 'C4'], c2: ['F3', 'A3', 'C4'], str: ['F3', 'A3', 'C4'], harp: ['C3', 'F3', 'A3', 'C4'] },
      { bass: 'G2',  bass3: 'C2', c1: ['F3', 'A3', 'Bb3', 'D4'], c2: ['E3', 'A3', 'Bb3', 'D4'], str: ['E3', 'Bb3', 'D4'], harp: ['G3', 'Bb3', 'D4', 'E4'] },
      { bass: 'F2',  bass3: 'C2', c1: ['A3', 'C4', 'E4', 'G4'], c2: ['G3', 'Bb3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: ['F3', 'A3', 'C4', 'E4', 'G4'] }
    ];

    for (var bar = 0; bar < 24; bar++) {
      var wb = waltzBars[bar];
      var b0 = bar * 3;
      var dyn = bar >= 16 ? 1.08 : (bar >= 8 ? 1.02 : 0.95);

      // Warm waltz bass on beat 1 (+ gentle passing bass on beat 3 when specified)
      rig.playPizzicato(wb.bass, bt(b0), beatSec * 1.8, 0.48 * dyn);
      rig.playGrandPiano(wb.bass, bt(b0), beatSec * 2.5, 0.30 * dyn, false);
      if (wb.bass3) {
        rig.playPizzicato(wb.bass3, bt(b0 + 2.0), beatSec * 0.92, 0.38 * dyn);
      }

      // Parisian salon "oom-pah-pah" felt piano waltz chords on beats 2 & 3
      rig.playPianoChord(wb.c1, bt(b0 + 1.0), beatSec * 0.85, 0.24 * dyn, 0.014);
      rig.playPianoChord(wb.c2, bt(b0 + 2.0), beatSec * 0.82, 0.22 * dyn, 0.014);

      // Flowing Concert Harp arpeggio wave across the 3/4 bar
      if (wb.harp) {
        var hStep = (bar % 2 === 0) ? (beatSec * 0.5) : (beatSec * 0.5);
        var hStart = (bar % 2 === 0) ? bt(b0 + 0.5) : bt(b0 + 1.0);
        var maxNotes = (bar % 2 === 0) ? wb.harp.length : Math.min(4, wb.harp.length);
        rig.playHarpArp(wb.harp.slice(0, maxNotes), hStart, hStep, beatSec * 1.6, 0.34 * dyn);
      }

      // Lush chamber string pads from Bar 8 onward
      if (wb.str) {
        rig.playStrings(wb.str, bt(b0), beatSec * 2.9, (bar >= 16 ? 0.34 : 0.26), 0.38);
      }
    }

    // Main Chanson Waltz Melody (F Major):
    // Bars 0-7 (A1): F5 E5 D5 C5 | A4 F5 | E5 D5 C5 A4 | F4 D5 | D5 C5 Bb4 G4 | F4 Db5 | C5 Bb4 A4 G4 | E4 C5 G4
    var melodyA1 = [
      ['F5',  0.0,  1.45, 0.58, 0.30], ['E5',  1.5, 0.48, 0.52, 0], ['D5',  2.0, 0.48, 0.52, 0], ['C5', 2.5, 0.48, 0.50, 0],
      ['A4',  3.0,  1.70, 0.55, 0],    ['F5',  4.75, 1.20, 0.60, 0.32],
      ['E5',  6.0,  1.45, 0.57, 0.25], ['D5',  7.5, 0.48, 0.52, 0], ['C5',  8.0, 0.48, 0.50, 0], ['A4', 8.5, 0.48, 0.49, 0],
      ['F4',  9.0,  1.55, 0.52, 0],    ['D5', 10.6, 1.35, 0.58, 0.28],
      ['D5', 12.0,  1.45, 0.58, 0.28], ['C5', 13.5, 0.48, 0.52, 0], ['Bb4', 14.0, 0.48, 0.52, 0], ['G4', 14.5, 0.48, 0.50, 0],
      ['F4', 15.0,  1.65, 0.52, 0],    ['Db5', 16.7, 1.25, 0.58, 0.25],
      ['C5', 18.0,  1.45, 0.57, 0.30], ['Bb4', 19.5, 0.48, 0.52, 0], ['A4', 20.0, 0.48, 0.52, 0], ['G4', 20.5, 0.48, 0.50, 0],
      ['E4', 21.0,  1.05, 0.50, 0],    ['C5', 22.05, 1.05, 0.56, 0.28], ['G4', 23.15, 0.80, 0.48, 0]
    ];

    // Bars 8-15 (B — Romantic Bridge):
    // F5 E5 D5 C5 | A4 F5 | D5 F5 A5 | G5 F5 D5 | D5 E5 D5 C5 A4 | Bb4 D5 | E5 D5 C5 | G5 E5
    var melodyB = [
      ['F5', 24.0, 1.45, 0.60, 0.32], ['E5', 25.5, 0.48, 0.54, 0], ['D5', 26.0, 0.48, 0.53, 0], ['C5', 26.5, 0.48, 0.52, 0],
      ['A4', 27.0, 1.55, 0.56, 0],    ['F5', 28.6, 1.35, 0.62, 0.35],
      ['D5', 30.0, 0.95, 0.58, 0.25], ['F5', 31.0, 0.95, 0.62, 0.30], ['A5', 32.0, 1.00, 0.66, 0.42],
      ['G5', 33.0, 1.70, 0.64, 0.38], ['F5', 34.75, 0.72, 0.58, 0], ['D5', 35.5, 0.48, 0.54, 0],
      ['D5', 36.0, 0.95, 0.58, 0.28], ['E5', 37.0, 0.48, 0.56, 0], ['D5', 37.5, 0.48, 0.56, 0], ['C5', 38.0, 0.48, 0.54, 0], ['A4', 38.5, 0.48, 0.52, 0],
      ['Bb4', 39.0, 1.90, 0.60, 0.30], ['D5', 41.0, 0.95, 0.58, 0.25],
      ['E5', 42.0, 0.98, 0.60, 0.30], ['D5', 43.0, 0.98, 0.58, 0.25], ['C5', 44.0, 0.98, 0.58, 0.28],
      ['G5', 45.0, 1.75, 0.65, 0.42], ['E5', 46.8, 1.15, 0.60, 0.32]
    ];

    // Bars 16-23 (A2 — Luminous Finale Climax):
    var melodyA2 = [
      ['F5', 48.0, 1.45, 0.64, 0.45], ['E5', 49.5, 0.48, 0.58, 0.30], ['D5', 50.0, 0.48, 0.58, 0.30], ['C5', 50.5, 0.48, 0.56, 0.25],
      ['A4', 51.0, 1.70, 0.60, 0.32], ['F5', 52.75, 1.20, 0.65, 0.45],
      ['E5', 54.0, 1.45, 0.63, 0.42], ['D5', 55.5, 0.48, 0.58, 0.28], ['C5', 56.0, 0.48, 0.56, 0.28], ['A4', 56.5, 0.48, 0.55, 0.25],
      ['B4', 57.0, 1.70, 0.62, 0.38], ['D5', 58.75, 1.20, 0.65, 0.45],
      ['F5', 60.0, 1.45, 0.66, 0.48], ['D5', 61.5, 0.72, 0.60, 0.35], ['Bb4', 62.25, 0.72, 0.58, 0.30],
      ['C5', 63.0, 1.45, 0.63, 0.42], ['A4', 64.5, 0.72, 0.58, 0.30], ['F4', 65.25, 0.72, 0.55, 0.25],
      ['G4', 66.0, 0.98, 0.58, 0.32], ['A4', 67.0, 0.98, 0.62, 0.38], ['G4', 68.0, 0.98, 0.58, 0.32],
      ['F4', 69.0, 1.95, 0.64, 0.46]
    ];

    var allMel = melodyA1.concat(melodyB, melodyA2);
    for (var m = 0; m < allMel.length; m++) {
      var item = allMel[m];
      salonMelody(item[0], item[1], item[2], item[3], item[4]);
    }

    // Turnaround golden harp & celesta pickup in Bar 23 (beats 70.5..71.8) leading seamlessly back to F5
    var pickupNotes = [
      ['A4', 70.5], ['C5', 71.0], ['E5', 71.5]
    ];
    for (var pk = 0; pk < pickupNotes.length; pk++) {
      var pt = bt(pickupNotes[pk][1]);
      rig.playHarp(pickupNotes[pk][0], pt, beatSec * 1.1, 0.42);
      rig.playCelesta(noteToMidi(pickupNotes[pk][0]) + 12, pt + 0.006, beatSec * 0.85, 0.34);
    }

    // Singing Solo Cello Counter-Melody (gentle sighing phrases in A1, lyrical duet in B & A2)
    var celloLine = [
      // A1 gentle answers
      ['C3',  3.0, 2.8, 0.34], ['A3',  9.0, 1.5, 0.35], ['Eb3', 10.5, 1.4, 0.36],
      ['D3', 12.0, 2.8, 0.36], ['Db3', 15.0, 2.8, 0.37],
      ['C3', 18.0, 2.8, 0.36], ['Bb2', 21.0, 1.4, 0.34], ['C3', 22.5, 1.4, 0.36],

      // B soaring cello duet
      ['A3', 24.0, 2.8, 0.42], ['C4', 27.0, 1.5, 0.44], ['Eb4', 28.5, 1.4, 0.45],
      ['D4', 30.0, 2.9, 0.48], ['Bb3', 33.0, 2.8, 0.46],
      ['F#3', 36.0, 2.8, 0.44], ['G3', 39.0, 1.9, 0.46], ['Bb3', 41.0, 0.95, 0.45],
      ['C4', 42.0, 2.8, 0.46], ['Bb3', 45.0, 1.5, 0.45], ['G3', 46.5, 1.4, 0.44],

      // A2 warm counter-line
      ['A3', 48.0, 2.8, 0.46], ['D4', 51.0, 1.6, 0.46], ['C4', 52.6, 1.3, 0.45],
      ['F3', 54.0, 2.8, 0.45], ['G3', 57.0, 1.6, 0.46], ['B3', 58.6, 1.3, 0.47],
      ['Bb3', 60.0, 1.5, 0.48], ['D4', 61.5, 1.4, 0.46],
      ['C4', 63.0, 1.5, 0.46], ['A3', 64.5, 1.4, 0.44],
      ['Bb3', 66.0, 1.5, 0.45], ['E3', 67.5, 1.4, 0.44],
      ['F3', 69.0, 2.7, 0.46]
    ];

    for (var cl = 0; cl < celloLine.length; cl++) {
      var cItem = celloLine[cl];
      rig.playCello(cItem[0], bt(cItem[1]), cItem[2] * beatSec, cItem[3]);
    }
  }

  /* ------------------------------------------------------------------------
   * Track 2: 'flower_waltz' — 《花之圆舞曲 · Valse des Fleurs》
   * 3/4 Tchaikovsky Chamber Waltz in F Major, 126 BPM, 24 bars (72 beats = 34.29s)
   * Scored in F Major so interactive scene-melody 'pianoNote' (F5..F6) harmonizes in key!
   * Concert Harp & Celesta Flourishes + Lyrical Woodwind (Flute) + Chamber Strings + Grand Piano
   * ------------------------------------------------------------------------ */
  function scoreFlowerWaltz(rig, beatSec) {
    function bt(b) { return b * beatSec; }

    // Bars 0-3 (beats 0..12): Enchanting Concert Harp & Celesta Conservatory Flourish Intro
    var introBars = [
      { bass: 'F2', arp: ['F3', 'A3', 'C4', 'E4', 'F4', 'A4'], cel: [['C6', 0.0], ['A5', 2.0]], str: ['F3', 'A3', 'C4'] },
      { bass: 'D2', arp: ['D3', 'F3', 'A3', 'C4', 'D4', 'F4'], cel: [['F5', 0.0], ['D6', 2.0]], str: ['D3', 'F3', 'A3'] },
      { bass: 'G2', arp: ['G3', 'Bb3', 'D4', 'F4', 'G4', 'Bb4'], cel: [['Bb5', 0.0], ['G5', 2.0]], str: ['G3', 'Bb3', 'D4'] },
      { bass: 'C2', arp: ['C3', 'E3', 'G3', 'Bb3', 'C4', 'E4'], cel: [['G5', 0.0], ['C6', 1.5], ['E6', 2.25]], str: ['E3', 'Bb3', 'C4'] }
    ];

    for (var ib = 0; ib < 4; ib++) {
      var ib0 = ib * 3;
      var inBar = introBars[ib];
      rig.playPizzicato(inBar.bass, bt(ib0), beatSec * 1.6, 0.42);
      rig.playStrings(inBar.str, bt(ib0), beatSec * 2.85, 0.24, 0.30);
      rig.playHarpArp(inBar.arp, bt(ib0), beatSec * 0.5, beatSec * 1.8, 0.46);
      for (var ic = 0; ic < inBar.cel.length; ic++) {
        rig.playCelesta(inBar.cel[ic][0], bt(ib0 + inBar.cel[ic][1]), beatSec * 1.1, 0.52);
      }
    }
    // Delicate flute grace flourish in Bars 2-3
    rig.playWoodwind('D5', bt(7.5), beatSec * 0.75, 0.44);
    rig.playWoodwind('Bb4', bt(8.25), beatSec * 0.75, 0.40);
    rig.playWoodwind('G4', bt(9.0), beatSec * 1.4, 0.44);
    rig.playWoodwind('C5', bt(10.5), beatSec * 1.35, 0.48);

    // Bars 4-11 (beats 12..36): Tchaikovsky Main Waltz Theme A
    // Call in Warm Strings + Cello + Piano; Sparkling Woodwind & Celesta Answer!
    var themeABars = [
      { bass: 'F2',  chord: ['A3', 'C4', 'F4'],       harp: ['F3', 'A3', 'C4', 'F4'] },
      { bass: 'F2',  chord: ['A3', 'C4', 'Eb4'],      harp: ['F3', 'A3', 'C4', 'Eb4'] },
      { bass: 'Bb1', chord: ['F3', 'Bb3', 'D4'],      harp: ['Bb2', 'F3', 'Bb3', 'D4'] },
      { bass: 'Bb1', chord: ['F3', 'Bb3', 'D4'],      harp: ['Bb2', 'F3', 'D4', 'F4'] },
      { bass: 'F2',  chord: ['A3', 'C4', 'F4'],       harp: ['F3', 'A3', 'C4', 'F4'] },
      { bass: 'D2',  chord: ['F3', 'A3', 'C4', 'F4'], harp: ['D3', 'F3', 'A3', 'D4'] },
      { bass: 'G2',  chord: ['F3', 'Bb3', 'D4'],      harp: ['G3', 'Bb3', 'D4', 'F4'] },
      { bass: 'C2',  chord: ['E3', 'Bb3', 'C4'],      harp: ['C3', 'E3', 'Bb3', 'C4'] }
    ];

    for (var ab = 0; ab < 8; ab++) {
      var ab0 = (4 + ab) * 3;
      var tBar = themeABars[ab];
      rig.playPizzicato(tBar.bass, bt(ab0), beatSec * 1.4, 0.50);
      rig.playPianoChord(tBar.chord, bt(ab0 + 1.0), beatSec * 0.78, 0.25, 0.010);
      rig.playPianoChord(tBar.chord, bt(ab0 + 2.0), beatSec * 0.75, 0.23, 0.010);
      rig.playPizzicato(tBar.chord[0], bt(ab0 + 1.0), beatSec * 0.65, 0.26);
      rig.playPizzicato(tBar.chord[1], bt(ab0 + 2.0), beatSec * 0.65, 0.24);
      if (ab % 2 === 1) {
        rig.playHarpArp(tBar.harp, bt(ab0 + 0.5), beatSec * 0.5, beatSec * 1.5, 0.36);
      }
      rig.playStrings(tBar.chord, bt(ab0), beatSec * 2.8, 0.26, 0.25);
    }

    // Theme A Call Notes (Grand Piano + Solo Cello octave warmth):
    // Bar 4: C5 (1.0) C5 (0.5) B4 (0.5) C5 (1.0) | Bar 5: Eb5 (2.8) | Bar 6: D5 (1.5)
    // Bar 8: C5 (1.0) C5 (0.5) B4 (0.5) C5 (1.0) | Bar 9: A5 (2.8)  | Bar 10: G5 (1.5)
    var callNotes = [
      ['C5', 12.0, 0.95, 0.58], ['C5', 13.0, 0.48, 0.52], ['B4', 13.5, 0.48, 0.50], ['C5', 14.0, 0.95, 0.56],
      ['Eb5', 15.0, 2.85, 0.64],
      ['D5', 18.0, 1.55, 0.60],

      ['C5', 24.0, 0.95, 0.60], ['C5', 25.0, 0.48, 0.54], ['B4', 25.5, 0.48, 0.52], ['C5', 26.0, 0.95, 0.58],
      ['A5', 27.0, 2.85, 0.68],
      ['G5', 30.0, 1.55, 0.62]
    ];
    for (var cn = 0; cn < callNotes.length; cn++) {
      var cNote = callNotes[cn];
      rig.playGrandPiano(cNote[0], bt(cNote[1]), cNote[2] * beatSec, cNote[3], true);
      rig.playCello(noteToMidi(cNote[0]) - 12, bt(cNote[1]), cNote[2] * beatSec, cNote[3] * 0.80, 0.07);
      if (cNote[2] > 2.0) {
        rig.playWoodwind(cNote[0], bt(cNote[1]), cNote[2] * beatSec, cNote[3] * 0.72);
      }
    }

    // Theme A Woodwind (Flute) & Celesta Answers (Bars 6-7 and Bars 10-11):
    var answerNotes = [
      ['D5', 19.5, 0.48, 0.54], ['C#5', 20.0, 0.48, 0.50], ['D5', 20.5, 0.48, 0.54],
      ['F5', 21.0, 0.48, 0.58], ['Bb5', 21.5, 0.95, 0.65], ['A5', 22.5, 0.72, 0.60], ['F5', 23.25, 0.72, 0.56],

      ['G5', 31.5, 0.48, 0.56], ['F#5', 32.0, 0.48, 0.52], ['G5', 32.5, 0.48, 0.56],
      ['Bb5', 33.0, 0.48, 0.62], ['E5', 33.5, 0.95, 0.60], ['G5', 34.5, 0.72, 0.58], ['F5', 35.25, 0.72, 0.58]
    ];
    for (var an = 0; an < answerNotes.length; an++) {
      var aNote = answerNotes[an];
      rig.playWoodwind(aNote[0], bt(aNote[1]), aNote[2] * beatSec, aNote[3]);
      rig.playCelesta(aNote[0], bt(aNote[1]) + 0.004, aNote[2] * beatSec, aNote[3] * 0.92);
      rig.playGrandPiano(aNote[0], bt(aNote[1]), aNote[2] * beatSec, aNote[3] * 0.55, false);
    }

    // Bars 12-19 (beats 36..60): Theme B — Tchaikovsky's Sweeping Cantabile Waltz!
    var themeBBars = [
      { bass: 'F2',  chord: ['A3', 'C4', 'E4'],  harp: ['F3', 'A3', 'C4', 'E4', 'A4', 'C5'], str: ['F3', 'A3', 'C4', 'E4'] },
      { bass: 'D2',  chord: ['F3', 'A3', 'C4'],  harp: ['D3', 'F3', 'A3', 'C4', 'F4', 'A4'], str: ['D3', 'F3', 'A3', 'C4'] },
      { bass: 'G2',  chord: ['F3', 'Bb3', 'D4'], harp: ['G3', 'Bb3', 'D4', 'F4', 'Bb4', 'D5'], str: ['G3', 'Bb3', 'D4'] },
      { bass: 'C2',  chord: ['E3', 'Bb3', 'D4'], harp: ['C3', 'E3', 'Bb3', 'D4', 'G4', 'Bb4'], str: ['E3', 'Bb3', 'C4', 'D4'] },
      { bass: 'F2',  chord: ['A3', 'C4', 'Eb4'], harp: ['F3', 'A3', 'C4', 'Eb4', 'A4', 'C5'], str: ['F3', 'A3', 'C4', 'Eb4'] },
      { bass: 'Bb1', chord: ['F3', 'Bb3', 'D4'], harp: ['Bb2', 'F3', 'Bb3', 'D4', 'F4', 'Bb4'], str: ['Bb3', 'D4', 'F4'] },
      { bass: 'G2',  bass3: 'C2', chord: ['F3', 'Bb3', 'D4'], chord3: ['E3', 'Bb3', 'C4'], harp: ['G3', 'Bb3', 'D4', 'E4', 'G4'], str: ['G3', 'Bb3', 'C4', 'E4'] },
      { bass: 'F2',  chord: ['A3', 'C4', 'E4'],  harp: ['F3', 'A3', 'C4', 'E4', 'F4', 'A4'], str: ['F3', 'A3', 'C4', 'E4'] }
    ];

    for (var bb = 0; bb < 8; bb++) {
      var bb0 = (12 + bb) * 3;
      var bBar = themeBBars[bb];
      rig.playPizzicato(bBar.bass, bt(bb0), beatSec * 1.5, 0.52);
      if (bBar.bass3) {
        rig.playPizzicato(bBar.bass3, bt(bb0 + 2.0), beatSec * 0.95, 0.44);
      }
      rig.playPianoChord(bBar.chord, bt(bb0 + 1.0), beatSec * 0.78, 0.25, 0.012);
      rig.playPianoChord(bBar.chord3 || bBar.chord, bt(bb0 + 2.0), beatSec * 0.75, 0.24, 0.012);
      rig.playHarpArp(bBar.harp, bt(bb0), beatSec * 0.5, beatSec * 1.6, 0.37);
      rig.playStrings(bBar.str, bt(bb0), beatSec * 2.85, 0.33, 0.26);
    }

    // Theme B Cantabile Melody (Woodwind + Grand Piano + Celesta Shimmer + Cello Tenor):
    // A5 (2) G5 (1) | F5 (1) C5 (2) | D5 (1) E5 (1) F5 (1) | A5 (2) G5 (1)
    // C6 (2) Bb5 (1) | A5 (1) F5 (1) D5 (1) | C5 (1) G5 (1) E5 (1) | F5 (2.6)
    var themeBMelody = [
      ['A5', 36.0, 1.95, 0.64, true],  ['G5', 38.0, 0.95, 0.58, false],
      ['F5', 39.0, 0.95, 0.58, false], ['C5', 40.0, 1.95, 0.56, false],
      ['D5', 42.0, 0.95, 0.58, false], ['E5', 43.0, 0.95, 0.60, false], ['F5', 44.0, 0.95, 0.62, true],
      ['A5', 45.0, 1.95, 0.66, true],  ['G5', 47.0, 0.95, 0.60, false],

      ['C6', 48.0, 1.95, 0.68, true],  ['Bb5', 50.0, 0.95, 0.62, false],
      ['A5', 51.0, 0.95, 0.62, true],  ['F5', 52.0, 0.95, 0.58, false], ['D5', 53.0, 0.95, 0.56, false],
      ['C5', 54.0, 0.95, 0.58, false], ['G5', 55.0, 0.95, 0.62, true],  ['E5', 56.0, 0.95, 0.58, false],
      ['F5', 57.0, 2.65, 0.66, true]
    ];
    for (var bm = 0; bm < themeBMelody.length; bm++) {
      var bItem = themeBMelody[bm];
      var bTime = bt(bItem[1]);
      var bDur = bItem[2] * beatSec;
      rig.playWoodwind(bItem[0], bTime, bDur, bItem[3]);
      rig.playGrandPiano(bItem[0], bTime + 0.008, bDur, bItem[3] * 0.92, true);
      if (bItem[4]) {
        rig.playCelesta(bItem[0], bTime + 0.005, bDur * 0.9, bItem[3] * 0.72);
      }
    }

    // Warm Cello counter-line in Theme B
    var celloB = [
      ['A3', 36.0, 2.8, 0.38], ['F3', 39.0, 1.5, 0.38], ['A3', 40.5, 1.4, 0.40],
      ['Bb3', 42.0, 2.8, 0.40], ['C4', 45.0, 2.8, 0.42],
      ['Eb4', 48.0, 2.8, 0.44], ['D4', 51.0, 2.8, 0.44],
      ['Bb3', 54.0, 1.9, 0.42], ['C4', 56.0, 0.95, 0.42], ['A3', 57.0, 2.6, 0.42]
    ];
    for (var cb2 = 0; cb2 < celloB.length; cb2++) {
      rig.playCello(celloB[cb2][0], bt(celloB[cb2][1]), celloB[cb2][2] * beatSec, celloB[cb2][3]);
    }

    // Bars 20-23 (beats 60..72): Radiant Harp-Celesta Waltz Coda & Turnaround
    var codaBars = [
      { bass: 'Bb1', chord: ['F3', 'Bb3', 'D4'], harp: ['Bb2', 'F3', 'Bb3', 'D4', 'F4', 'A4'], str: ['Bb3', 'D4', 'F4'] },
      { bass: 'C2',  chord: ['F3', 'A3', 'C4'],  harp: ['C3', 'F3', 'A3', 'C4', 'F4', 'A4'], str: ['F3', 'A3', 'C4'] },
      { bass: 'G2',  chord: ['F3', 'Bb3', 'D4'], harp: ['G3', 'Bb3', 'D4', 'F4', 'G4', 'Bb4'], str: ['G3', 'Bb3', 'D4'] },
      { bass: 'C2',  chord: ['E3', 'Bb3', 'C4'], harp: ['C3', 'E3', 'G3', 'Bb3', 'C4', 'E4'], str: ['E3', 'Bb3', 'C4'] }
    ];
    for (var kb = 0; kb < 4; kb++) {
      var kb0 = (20 + kb) * 3;
      var kBar = codaBars[kb];
      rig.playPizzicato(kBar.bass, bt(kb0), beatSec * 1.4, 0.46);
      rig.playPianoChord(kBar.chord, bt(kb0 + 1.0), beatSec * 0.75, 0.23);
      rig.playPianoChord(kBar.chord, bt(kb0 + 2.0), beatSec * 0.75, 0.22);
      rig.playHarpArp(kBar.harp, bt(kb0), beatSec * 0.5, beatSec * 1.6, 0.40);
      rig.playStrings(kBar.str, bt(kb0), beatSec * 2.8, 0.28, 0.28);
    }

    var codaMelody = [
      ['D5', 60.0, 0.95, 0.56], ['F5', 61.0, 0.95, 0.60], ['A5', 62.0, 0.95, 0.64],
      ['G5', 63.0, 0.95, 0.60], ['F5', 64.0, 0.95, 0.58], ['C5', 65.0, 0.95, 0.54],
      ['D5', 66.0, 0.95, 0.56], ['F5', 67.0, 0.95, 0.60], ['G5', 68.0, 0.95, 0.62],
      ['E5', 69.0, 1.45, 0.60], ['G5', 70.5, 0.48, 0.56], ['A5', 71.0, 0.48, 0.58], ['G5', 71.5, 0.48, 0.55]
    ];
    for (var km = 0; km < codaMelody.length; km++) {
      var kNote = codaMelody[km];
      rig.playWoodwind(kNote[0], bt(kNote[1]), kNote[2] * beatSec, kNote[3] * 0.85);
      rig.playCelesta(kNote[0], bt(kNote[1]), kNote[2] * beatSec, kNote[3]);
      rig.playGrandPiano(kNote[0], bt(kNote[1]), kNote[2] * beatSec, kNote[3] * 0.72, false);
    }
  }

  /* ------------------------------------------------------------------------
   * Track 3: 'birthday_nocturne' — 《星光生日夜曲 · Happy Birthday Nocturne》
   * 3/4 Tender Chopin / Cinema-Inspired Nocturne in F Major, 76 BPM, 20 bars (60 beats = 47.37s)
   * Bars 0-3: Starlight Chopin Nocturne Prelude (Fmaj9 | Dm9 | Gm9 | C9sus4-C7 + pickup)
   * Bars 4-11: Intimate Felt Grand Piano & Harp Statement 1 + Singing Cello Counter-Melody
   * Bars 12-19: Luminous Chamber Climax (Piano + Celesta Halo + String Quartet Swells + Harp)
   * ------------------------------------------------------------------------ */
  function scoreBirthdayNocturne(rig, beatSec) {
    function bt(b) { return b * beatSec; }

    var nocturneWaves = [
      // Bars 0-3: Chopin Nocturne Prelude
      { wave: ['F2', 'C3', 'G3', 'A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: true },
      { wave: ['D2', 'A2', 'E3', 'F3', 'A3', 'C4'], str: ['D3', 'F3', 'A3', 'C4'], harp: false },
      { wave: ['G2', 'D3', 'A3', 'Bb3', 'D4', 'F4'], str: ['G3', 'Bb3', 'D4', 'F4'], harp: true },
      { wave: ['C2', 'G2', 'C3', 'F3', 'E3', 'Bb3'], str: ['C3', 'G3', 'Bb3', 'E4'], harp: false },

      // Bars 4-11: Statement 1 (Intimate Chopin Reharmonization of Happy Birthday)
      // Fmaj7 | C9/E | Gm9 - C13 | Fmaj7 - F7 | Dm9 | Bbmaj7 - Bbm6 | F/C - C9 | Fmaj9
      { wave: ['F2', 'C3', 'F3', 'A3', 'C4', 'E4'], harp: true },
      { wave: ['E2', 'C3', 'G3', 'Bb3', 'D4', 'G3'], harp: false },
      { wave: ['G2', 'D3', 'F3', 'Bb3', 'C3', 'E3'], harp: false },
      { wave: ['F2', 'C3', 'F3', 'A3', 'Eb4', 'C4'], harp: true },
      { wave: ['D2', 'A2', 'F3', 'A3', 'C4', 'E4'], str: ['D3', 'F3', 'A3', 'C4'], harp: true },
      { wave: ['Bb1', 'F2', 'Bb2', 'D3', 'G3', 'Db4'], str: ['Bb2', 'F3', 'Bb3', 'D4'], strLate: ['Bb2', 'F3', 'G3', 'Db4'], harp: true },
      { wave: ['C2', 'G2', 'F3', 'A3', 'Bb3', 'E3'], str: ['C3', 'F3', 'A3', 'C4'], harp: false },
      { wave: ['F2', 'C3', 'G3', 'A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: true },

      // Bars 12-19: Statement 2 (Soaring Cinema String Quartet & Celesta Nocturne Climax)
      { wave: ['F2', 'C3', 'F3', 'A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: true },
      { wave: ['E2', 'C3', 'G3', 'Bb3', 'D4', 'G3'], str: ['E3', 'G3', 'Bb3', 'C4'], harp: true },
      { wave: ['G2', 'D3', 'F3', 'Bb3', 'C3', 'E3'], str: ['G3', 'Bb3', 'D4', 'E4'], harp: true },
      { wave: ['F2', 'C3', 'F3', 'A3', 'Eb4', 'C4'], str: ['F3', 'A3', 'C4', 'Eb4'], harp: true },
      { wave: ['D2', 'A2', 'F3', 'A3', 'C4', 'F4'], str: ['D3', 'F3', 'A3', 'D4'], harp: true },
      { wave: ['Bb1', 'F2', 'Bb2', 'D3', 'G3', 'Db4'], str: ['Bb2', 'F3', 'Bb3', 'D4'], strLate: ['Bb2', 'F3', 'G3', 'Db4'], harp: true },
      { wave: ['C2', 'G2', 'F3', 'A3', 'Bb3', 'E3'], str: ['C3', 'F3', 'A3', 'Bb3'], harp: true },
      { wave: ['F2', 'C3', 'G3', 'A3', 'C4', 'E4'], str: ['F3', 'A3', 'C4', 'E4'], harp: true }
    ];

    var waveVel = [0.35, 0.22, 0.26, 0.30, 0.25, 0.22];

    for (var bar = 0; bar < 20; bar++) {
      var nw = nocturneWaves[bar];
      var b0 = bar * 3;
      var isClimax = bar >= 12;
      var dyn = isClimax ? 1.10 : (bar < 4 ? 0.92 : 1.0);

      // Left-hand Chopin broken-chord sixth-eighth wave with pedal sustain
      for (var e = 0; e < 6; e++) {
        var tNote = bt(b0 + e * 0.5);
        var holdB = e === 0 ? 2.85 : 1.35;
        rig.playGrandPiano(nw.wave[e], tNote, holdB * beatSec, waveVel[e] * dyn, e === 0);
        if (nw.harp && (e === 1 || e === 3 || e === 5)) {
          rig.playHarp(noteToMidi(nw.wave[e]) + 12, tNote + 0.008, beatSec * 1.45, 0.25 * dyn);
        }
      }

      if (isClimax || bar === 0 || bar === 2 || bar === 8 || bar === 9 || bar === 11) {
        rig.playPizzicato(nw.wave[0], bt(b0), beatSec * 2.4, (isClimax ? 0.36 : 0.26));
      }

      if (nw.str) {
        var sVel = isClimax ? 0.37 : 0.24;
        if (nw.strLate) {
          rig.playStrings(nw.str, bt(b0), beatSec * 1.95, sVel, 0.36);
          rig.playStrings(nw.strLate, bt(b0 + 2.0), beatSec * 0.98, sVel * 0.96, 0.24);
        } else {
          rig.playStrings(nw.str, bt(b0), beatSec * 2.92, sVel, 0.42);
        }
      }
    }

    // Prelude Starlight Motif (Bars 0-3, beats 0..11)
    var preludeMelody = [
      ['A5', 0.5, 1.5, 0.50, 0.35],
      ['G5', 2.0, 1.0, 0.46, 0.25],
      ['F5', 3.0, 1.95, 0.52, 0.35],
      ['E5', 5.0, 1.0, 0.46, 0],
      ['D5', 6.0, 1.45, 0.50, 0.30],
      ['F5', 7.5, 1.5, 0.54, 0.35],
      ['G4', 9.0, 1.85, 0.48, 0.25]
    ];
    for (var pm = 0; pm < preludeMelody.length; pm++) {
      var pN = preludeMelody[pm];
      var pt0 = bt(pN[1]) + 0.016;
      rig.playGrandPiano(pN[0], pt0, pN[2] * beatSec, pN[3], true);
      if (pN[4] > 0) {
        rig.playCelesta(pN[0], pt0 + 0.008, pN[2] * beatSec * 0.9, pN[3] * pN[4]);
      }
    }

    // Helper to render one complete 8-bar expressive Happy Birthday Nocturne statement
    // pickupBeat = 11.0 for Statement 1 (Bars 4-11), 35.0 for Statement 2 (Bars 12-19)
    function scoreBirthdayStatement(pickupBeat, climaxMode) {
      var off = pickupBeat - 11.0;
      var vScale = climaxMode ? 1.10 : 0.98;
      var celGain = climaxMode ? 0.55 : 0.22;

      var phrase = [
        // "Hap-py" (pickup)
        ['C5', 11.00 + off, 0.70, 0.48, false],
        ['C5', 11.72 + off, 0.28, 0.45, false],
        // "Birth-day to you" (Bars 4-5)
        ['D5', 12.00 + off, 0.98, 0.56, true],
        ['C5', 13.00 + off, 0.98, 0.53, false],
        ['F5', 14.00 + off, 0.98, 0.60, true],
        ['E5', 15.00 + off, 1.90, 0.58, true],

        // "Hap-py"
        ['C5', 17.00 + off, 0.70, 0.50, false],
        ['C5', 17.72 + off, 0.28, 0.47, false],
        // "Birth-day to you" (Bars 6-7)
        ['D5', 18.00 + off, 0.98, 0.58, true],
        ['C5', 19.00 + off, 0.98, 0.54, false],
        ['G5', 20.00 + off, 0.98, 0.63, true],
        ['F5', 21.00 + off, 1.90, 0.61, true],

        // "Hap-py"
        ['C5', 23.00 + off, 0.68, 0.54, false],
        ['C5', 23.70 + off, 0.30, 0.52, false],
        // "Birth-day dear Ma-man" (Bars 8-9, with tender Chopin rubato on high C6 & Bbm6 sigh!)
        ['C6', 24.00 + off, 1.02, 0.68, true],
        ['A5', 25.04 + off, 0.96, 0.63, true],
        ['F5', 26.00 + off, 0.98, 0.60, false],
        ['E5', 27.00 + off, 1.02, 0.62, true],
        ['D5', 28.04 + off, 0.94, 0.59, true],

        // "Hap-py" (over nostalgic Bbm6!)
        ['Bb5', 29.00 + off, 0.68, 0.62, true],
        ['Bb5', 29.70 + off, 0.30, 0.56, false],
        // "Birth-day to you" (Bars 10-11)
        ['A5', 30.00 + off, 0.98, 0.64, true],
        ['F5', 31.00 + off, 0.98, 0.60, false],
        ['G5', 32.00 + off, 1.02, 0.62, true],
        ['F5', 33.04 + off, (climaxMode ? 2.60 : 1.92), 0.66, true]
      ];

      for (var i = 0; i < phrase.length; i++) {
        var n = phrase[i];
        var t = bt(n[1]) + 0.018;
        var d = n[2] * beatSec;
        var v = n[3] * vScale;
        rig.playGrandPiano(n[0], t, d, v, true);
        if (climaxMode) {
          // Warm lower octave right-hand chord voicing on key downbeats in climax
          if (n[2] >= 0.95) {
            rig.playGrandPiano(noteToMidi(n[0]) - 12, t + 0.010, d * 0.92, v * 0.44, false);
          }
          rig.playCelesta(n[0], t + 0.007, d * 0.92, v * celGain);
        } else if (n[4]) {
          rig.playCelesta(n[0], t + 0.008, d * 0.85, v * celGain);
        }
      }
    }

    scoreBirthdayStatement(11.0, false);
    scoreBirthdayStatement(35.0, true);

    // Expressive Singing Solo Cello Counter-Melody across Prelude, Statement 1 & Statement 2
    var celloNocturne = [
      // Prelude warm breaths
      ['A3',  0.0, 2.9, 0.34], ['F3',  3.0, 1.9, 0.34], ['A3',  5.0, 0.95, 0.33],
      ['Bb3', 6.0, 2.9, 0.36], ['G3',  9.0, 1.9, 0.35],

      // Statement 1 tender tenor obbligato
      ['A3', 12.0, 1.9, 0.36], ['C4', 14.0, 0.95, 0.38],
      ['G3', 15.0, 1.9, 0.36], ['Bb3', 18.0, 1.9, 0.38], ['E3', 20.0, 0.95, 0.36],
      ['A3', 21.0, 1.9, 0.38], ['F3', 24.0, 1.9, 0.42], ['A3', 26.0, 0.95, 0.42],
      ['Bb3', 27.0, 1.9, 0.44], ['Db4', 29.0, 0.95, 0.44],
      ['C4', 30.0, 1.9, 0.42], ['Bb3', 32.0, 0.95, 0.40],
      ['A3', 33.0, 1.9, 0.40],

      // Statement 2 soaring romantic cello counter-melody
      ['A3', 36.0, 1.9, 0.46], ['C4', 38.0, 0.95, 0.48],
      ['Bb3', 39.0, 2.8, 0.46],
      ['D4', 42.0, 1.9, 0.48], ['Bb3', 44.0, 0.95, 0.46],
      ['C4', 45.0, 1.9, 0.48], ['Eb4', 47.0, 0.95, 0.48],
      ['F4', 48.0, 1.9, 0.52], ['D4', 50.0, 0.95, 0.50],
      ['F4', 51.0, 1.9, 0.52], ['Db4', 53.0, 0.95, 0.50],
      ['C4', 54.0, 1.9, 0.50], ['Bb3', 56.0, 0.95, 0.48],
      ['A3', 57.0, 2.7, 0.48]
    ];
    for (var cn3 = 0; cn3 < celloNocturne.length; cn3++) {
      var cN = celloNocturne[cn3];
      rig.playCello(cN[0], bt(cN[1]), cN[2] * beatSec, cN[3]);
    }

    // Golden Concert Harp & Celesta Coda Cascade in Bar 19 (beats 58.0..59.75) melting back into Bar 0
    var codaHarp = ['F4', 'A4', 'C5', 'E5', 'G5'];
    rig.playHarpArp(codaHarp, bt(57.75), beatSec * 0.42, beatSec * 1.8, 0.42);
    rig.playCelesta('C6', bt(58.6), beatSec * 1.1, 0.40);
    rig.playCelesta('E6', bt(59.3), beatSec * 0.9, 0.36);
  }

  /* ------------------------------------------------------------------------
   * Offline Track Renderer & Cache
   * ------------------------------------------------------------------------ */
  var trackCache = {};
  var renderPromises = {};

  function getTrackDurationSec(trackId) {
    var meta = findTrack(trackId) || TRACKS[0];
    var bpb = meta.beatsPerBar || 3;
    return (meta.bars * bpb * 60) / meta.bpm;
  }

  function getOfflineCtxCtor() {
    return root.OfflineAudioContext || root.webkitOfflineAudioContext || null;
  }

  function getAudioCtxCtor() {
    return root.AudioContext || root.webkitAudioContext || null;
  }

  function renderTrack(trackId) {
    var meta = findTrack(trackId) || TRACKS[0];
    var id = meta.id;

    if (trackCache[id]) {
      return Promise.resolve(trackCache[id]);
    }
    if (renderPromises[id]) {
      return renderPromises[id];
    }

    var OfflineCtor = getOfflineCtxCtor();
    var loopDurSec = getTrackDurationSec(id);
    var loopSamples = Math.round(SAMPLE_RATE * loopDurSec);

    if (!OfflineCtor) {
      var dummyEntry = {
        id: id,
        buffer: null,
        wavBuffer: null,
        blobUrl: '',
        durationSec: loopDurSec
      };
      trackCache[id] = dummyEntry;
      return Promise.resolve(dummyEntry);
    }

    var totalSamples = loopSamples + Math.ceil(SAMPLE_RATE * TAIL_SEC);
    var offlineCtx = new OfflineCtor(2, totalSamples, SAMPLE_RATE);
    var rig = createChamberRig(offlineCtx);
    var beatSec = 60 / meta.bpm;

    if (id === 'la_vie_en_rose') {
      scoreLaVieEnRose(rig, beatSec);
    } else if (id === 'flower_waltz') {
      scoreFlowerWaltz(rig, beatSec);
    } else {
      scoreBirthdayNocturne(rig, beatSec);
    }

    var p = new Promise(function (resolve, reject) {
      try {
        var rendered = offlineCtx.startRendering();
        if (rendered && typeof rendered.then === 'function') {
          rendered.then(resolve, reject);
        } else {
          offlineCtx.oncomplete = function (ev) { resolve(ev.renderedBuffer); };
        }
      } catch (err) {
        reject(err);
      }
    }).then(function (rawBuffer) {
      var wrappedBuffer = wrapLoopBuffer(liveCtx || offlineCtx, rawBuffer, loopSamples);
      var wavArrayBuffer = encodeWAV(wrappedBuffer);
      var blobUrl = '';
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        try {
          var blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
          blobUrl = URL.createObjectURL(blob);
        } catch (e) {}
      }
      var entry = {
        id: id,
        buffer: wrappedBuffer,
        wavBuffer: wavArrayBuffer,
        blobUrl: blobUrl,
        durationSec: loopSamples / SAMPLE_RATE
      };
      trackCache[id] = entry;
      delete renderPromises[id];
      return entry;
    }).catch(function (err) {
      delete renderPromises[id];
      throw err;
    });

    renderPromises[id] = p;
    return p;
  }

  var preRenderScheduled = false;
  function scheduleBackgroundPreRender(activeId) {
    if (preRenderScheduled) return;
    preRenderScheduled = true;
    var others = [];
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id !== activeId && !trackCache[TRACKS[i].id]) {
        others.push(TRACKS[i].id);
      }
    }
    others.forEach(function (id, idx) {
      setTimeout(function () {
        renderTrack(id).catch(function () {});
      }, 240 + idx * 420);
    });
  }

  /* ------------------------------------------------------------------------
   * Dual-Deck <audio playsinline loop> Player + Web Audio Fallback
   * ------------------------------------------------------------------------ */
  var liveCtx = null;
  var bgmMasterGain = null;
  var isUnlocked = false;
  var bgmPlayingFlag = false;
  var usingWebAudioFallback = false;

  var decks = [null, null];
  var activeDeckIdx = 0;
  var activePlayingTrackId = null;
  var fadeTimer = null;
  var playReqCounter = 0;
  var silentWavUrl = '';

  var fallbackNodes = [null, null];

  function ensureLiveCtx() {
    if (liveCtx) return liveCtx;
    var Ctor = getAudioCtxCtor();
    if (!Ctor) return null;
    try {
      liveCtx = new Ctor();
      bgmMasterGain = liveCtx.createGain();
      bgmMasterGain.gain.value = BGM_VOLUME;
      bgmMasterGain.connect(liveCtx.destination);
    } catch (e) {
      liveCtx = null;
    }
    return liveCtx;
  }

  function createAudioDeckElement() {
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      var el = document.createElement('audio');
      el.loop = true;
      el.preload = 'auto';
      el.playsInline = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      try { el.volume = 0; } catch (e) {}
      return el;
    } catch (e) {
      return null;
    }
  }

  function ensureDecks() {
    if (!decks[0]) decks[0] = createAudioDeckElement();
    if (!decks[1]) decks[1] = createAudioDeckElement();
  }

  function clearFadeTimer() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function stopFallbackNode(idx, fadeSec) {
    var node = fallbackNodes[idx];
    if (!node) return;
    fallbackNodes[idx] = null;
    try {
      if (liveCtx && fadeSec > 0.01) {
        var now = liveCtx.currentTime;
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setValueAtTime(node.gain.gain.value, now);
        node.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        node.source.stop(now + fadeSec + 0.03);
      } else {
        node.source.stop();
        node.source.disconnect();
      }
    } catch (e) {}
  }

  function startWebAudioFallback(entry, fadeMs) {
    var ctx = ensureLiveCtx();
    if (!ctx || !entry || !entry.buffer) {
      bgmPlayingFlag = !getMuted();
      return Promise.resolve();
    }
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
    } catch (e) {}

    usingWebAudioFallback = true;
    var nextIdx = 1 - activeDeckIdx;
    var prevIdx = activeDeckIdx;
    activeDeckIdx = nextIdx;

    var fadeSec = Math.max(0.03, (fadeMs || 0) / 1000);
    stopFallbackNode(prevIdx, fadeSec);

    try {
      var realBuf = entry.buffer;
      if (typeof realBuf.copyToChannel !== 'function' && typeof ctx.createBuffer === 'function') {
        var b = ctx.createBuffer(2, realBuf.length, realBuf.sampleRate);
        b.getChannelData(0).set(realBuf.getChannelData(0));
        b.getChannelData(1).set(realBuf.getChannelData(1));
        realBuf = b;
      }

      var src = ctx.createBufferSource();
      src.buffer = realBuf;
      src.loop = true;

      var g = ctx.createGain();
      var now = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1.0, now + fadeSec);

      src.connect(g);
      g.connect(bgmMasterGain);
      src.start(0);

      fallbackNodes[nextIdx] = { source: src, gain: g, trackId: entry.id };
      activePlayingTrackId = entry.id;
      bgmPlayingFlag = true;
    } catch (e) {
      bgmPlayingFlag = !getMuted();
    }
    return Promise.resolve();
  }

  function crossfadeToEntry(entry, fadeMs, reqId) {
    if (reqId !== playReqCounter) return Promise.resolve();
    if (getMuted()) {
      bgmPlayingFlag = false;
      return Promise.resolve();
    }

    ensureDecks();
    var deckA = decks[activeDeckIdx];
    var nextIdx = 1 - activeDeckIdx;
    var deckB = decks[nextIdx];

    if (!deckB || !entry.blobUrl || usingWebAudioFallback) {
      return startWebAudioFallback(entry, fadeMs);
    }

    if (
      activePlayingTrackId === entry.id &&
      deckA &&
      !deckA.paused &&
      deckA.dataset &&
      deckA.dataset.trackId === entry.id
    ) {
      try { deckA.volume = BGM_VOLUME; } catch (e) {}
      bgmPlayingFlag = true;
      return Promise.resolve();
    }

    clearFadeTimer();

    try {
      if (deckB.dataset) deckB.dataset.trackId = entry.id;
      if (deckB.src !== entry.blobUrl) {
        deckB.src = entry.blobUrl;
      }
      deckB.loop = true;
      try { deckB.currentTime = 0; } catch (e) {}
      try { deckB.volume = fadeMs > 20 ? 0.01 : BGM_VOLUME; } catch (e) {}
    } catch (e) {}

    var playPromise;
    try {
      playPromise = deckB.play();
    } catch (err) {
      return startWebAudioFallback(entry, fadeMs);
    }

    return Promise.resolve(playPromise).then(function () {
      if (reqId !== playReqCounter) {
        try { deckB.pause(); } catch (e) {}
        return;
      }
      if (getMuted()) {
        try { deckB.pause(); } catch (e) {}
        bgmPlayingFlag = false;
        return;
      }

      activeDeckIdx = nextIdx;
      activePlayingTrackId = entry.id;
      bgmPlayingFlag = true;
      scheduleBackgroundPreRender(entry.id);

      var dur = Math.max(0, fadeMs == null ? 800 : fadeMs);
      if (dur <= 25) {
        try { deckB.volume = BGM_VOLUME; } catch (e) {}
        if (deckA && deckA !== deckB) {
          try { deckA.pause(); } catch (e) {}
        }
        return;
      }

      var startVolA = BGM_VOLUME;
      if (deckA && typeof deckA.volume === 'number') {
        startVolA = deckA.volume;
      }
      var steps = Math.max(6, Math.round(dur / 35));
      var step = 0;

      fadeTimer = setInterval(function () {
        step++;
        var p = Math.min(1, step / steps);
        var gainIn = Math.sin(p * Math.PI * 0.5) * BGM_VOLUME;
        var gainOut = Math.cos(p * Math.PI * 0.5) * startVolA;

        try { deckB.volume = Math.max(0, Math.min(1, gainIn)); } catch (e) {}
        if (deckA && deckA !== deckB && !deckA.paused) {
          try { deckA.volume = Math.max(0, Math.min(1, gainOut)); } catch (e) {}
        }

        if (p >= 1) {
          clearFadeTimer();
          if (deckA && deckA !== deckB) {
            try { deckA.pause(); } catch (e) {}
          }
        }
      }, Math.max(16, Math.round(dur / steps)));
    }).catch(function () {
      return startWebAudioFallback(entry, fadeMs);
    });
  }

  function pauseAllBgm() {
    clearFadeTimer();
    bgmPlayingFlag = false;
    for (var i = 0; i < 2; i++) {
      if (decks[i]) {
        try { decks[i].pause(); } catch (e) {}
      }
      stopFallbackNode(i, 0.04);
    }
  }

  function emitTrackChange(trackId) {
    var detail = {
      trackId: trackId || getCurrentTrackId(),
      muted: getMuted(),
      playing: isPlaying()
    };
    try {
      if (typeof root.dispatchEvent === 'function') {
        var evt = null;
        if (typeof root.CustomEvent === 'function') {
          evt = new root.CustomEvent('mb:trackchange', { detail: detail });
        } else if (typeof CustomEvent === 'function') {
          evt = new CustomEvent('mb:trackchange', { detail: detail });
        } else if (typeof Event === 'function') {
          evt = new Event('mb:trackchange');
          evt.detail = detail;
        }
        if (evt) root.dispatchEvent(evt);
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
   * Public BGM Controls
   * ------------------------------------------------------------------------ */
  function unlock() {
    // 1. iPadOS / iOS 17+ AudioSession playback category (bypasses hardware Silent switch)
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (e) {}
    }

    // 2. Unlock live Web Audio context synchronously inside user gesture
    var ctx = ensureLiveCtx();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        var warmBuf = ctx.createBuffer(1, 1, ctx.sampleRate || 32000);
        var warmSrc = ctx.createBufferSource();
        warmSrc.buffer = warmBuf;
        warmSrc.connect(ctx.destination);
        warmSrc.start(0);
      } catch (e) {}
    }

    // 3. Synchronously bless both <audio playsinline loop> decks during user gesture on iPad Safari
    ensureDecks();
    if (!isUnlocked && decks[0] && decks[1]) {
      if (!silentWavUrl) silentWavUrl = makeSilentWavUrl();
      if (silentWavUrl) {
        for (var d = 0; d < 2; d++) {
          var el = decks[d];
          if (el && !el.src) {
            try {
              el.src = silentWavUrl;
              el.volume = 0;
              var pr = el.play();
              if (pr && typeof pr.then === 'function') {
                (function (targetEl) {
                  pr.then(function () {
                    if (targetEl.src === silentWavUrl) {
                      try { targetEl.pause(); } catch (e) {}
                    }
                  }).catch(function () {});
                })(el);
              }
            } catch (e) {}
          }
        }
      }
    }

    isUnlocked = true;
    var activeId = getCurrentTrackId();

    if (getMuted()) {
      scheduleBackgroundPreRender(activeId);
      return Promise.resolve(false);
    }

    if (isPlaying() && activePlayingTrackId === activeId) {
      scheduleBackgroundPreRender(activeId);
      return Promise.resolve(true);
    }

    var reqId = ++playReqCounter;
    return renderTrack(activeId).then(function (entry) {
      return crossfadeToEntry(entry, 420, reqId);
    }).then(function () {
      emitTrackChange(activeId);
      return true;
    }).catch(function () {
      return false;
    });
  }

  function playTrack(trackId, fadeMs) {
    var meta = findTrack(trackId) || TRACKS[0];
    var id = meta.id;
    var fade = fadeMs == null ? 800 : fadeMs;

    setCurrentTrackId(id);

    if (getMuted()) {
      bgmPlayingFlag = false;
      emitTrackChange(id);
      if (isUnlocked) {
        renderTrack(id).catch(function () {});
      }
      return Promise.resolve(false);
    }

    if (!getOfflineCtxCtor() && !getAudioCtxCtor()) {
      activePlayingTrackId = id;
      bgmPlayingFlag = true;
      emitTrackChange(id);
      return Promise.resolve(true);
    }

    var reqId = ++playReqCounter;
    bgmPlayingFlag = isUnlocked;
    emitTrackChange(id);

    return renderTrack(id).then(function (entry) {
      return crossfadeToEntry(entry, fade, reqId);
    }).then(function () {
      emitTrackChange(id);
      return isUnlocked ? true : isPlaying();
    }).catch(function () {
      return false;
    });
  }

  function nextTrack() {
    var cur = getCurrentTrackId();
    var idx = 0;
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === cur) {
        idx = i;
        break;
      }
    }
    var next = TRACKS[(idx + 1) % TRACKS.length];
    var p = playTrack(next.id, 800);
    try {
      p.id = next.id;
      p.track = next;
    } catch (e) {}
    return p;
  }

  function toggleMute() {
    var nextMuted = !getMuted();
    setMuted(nextMuted);

    if (nextMuted) {
      pauseAllBgm();
      emitTrackChange(getCurrentTrackId());
    } else {
      var id = getCurrentTrackId();
      if (!getOfflineCtxCtor() && !getAudioCtxCtor()) {
        bgmPlayingFlag = true;
        activePlayingTrackId = id;
        emitTrackChange(id);
      } else {
        isUnlocked = true;
        var reqId = ++playReqCounter;
        renderTrack(id).then(function (entry) {
          return crossfadeToEntry(entry, 450, reqId);
        }).then(function () {
          emitTrackChange(id);
        }).catch(function () {
          emitTrackChange(id);
        });
        emitTrackChange(id);
      }
    }

    return nextMuted;
  }

  function isMuted() {
    return !!getMuted();
  }

  function isPlaying() {
    if (getMuted()) return false;
    var activeEl = decks[activeDeckIdx];
    if (
      activeEl &&
      !activeEl.paused &&
      activeEl.src &&
      activeEl.src !== silentWavUrl
    ) {
      return true;
    }
    if (fallbackNodes[activeDeckIdx]) {
      return true;
    }
    return !!bgmPlayingFlag;
  }

  function getTracks() {
    return TRACKS.map(function (t) {
      return {
        id: t.id,
        title: t.title,
        cnTitle: t.cnTitle,
        sceneNote: t.sceneNote,
        bpm: t.bpm,
        bars: t.bars,
        beatsPerBar: t.beatsPerBar || 3,
        key: t.key,
        durationSec: Number(getTrackDurationSec(t.id).toFixed(2))
      };
    });
  }

  /* ------------------------------------------------------------------------
   * Interactive Haute-Paperie & Salon Sound Effects: MB.audio.sfx(name, param)
   * Low-latency polyphonic Web Audio synthesis for all 12 named effects.
   * ------------------------------------------------------------------------ */
  var sharedNoiseBuffer = null;
  var livePianoWave = null;
  var livePianoWaveCtx = null;

  function getNoiseBuffer(ctx) {
    if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
      return sharedNoiseBuffer;
    }
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * 1.0);
    var buf = ctx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var s = 246813579;
    for (var i = 0; i < len; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      data[i] = (s / 2147483648) - 1;
    }
    sharedNoiseBuffer = buf;
    return buf;
  }

  function getLivePianoWave(ctx) {
    if (livePianoWave && livePianoWaveCtx === ctx) return livePianoWave;
    try {
      var real = new Float32Array([0, 0, 0, 0, 0]);
      var imag = new Float32Array([0, 1.0, 0.36, 0.12, 0.035]);
      livePianoWave = ctx.createPeriodicWave(real, imag);
      livePianoWaveCtx = ctx;
      return livePianoWave;
    } catch (e) {
      return null;
    }
  }

  function sfxTone(ctx, dest, opts) {
    var osc = ctx.createOscillator();
    if (opts.wave) {
      osc.setPeriodicWave(opts.wave);
    } else {
      osc.type = opts.type || 'sine';
    }
    var t0 = opts.start;
    var dur = opts.dur;
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.endFreq),
        t0 + (opts.glideDur || dur)
      );
    }

    var node = osc;
    if (opts.lpFreq) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(opts.lpFreq, t0);
      if (opts.lpEndFreq) {
        lp.frequency.exponentialRampToValueAtTime(opts.lpEndFreq, t0 + dur);
      }
      lp.Q.value = opts.lpQ || 0.75;
      osc.connect(lp);
      node = lp;
    }

    var g = ctx.createGain();
    var att = opts.attack || 0.005;
    var vol = opts.gain || 0.16;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    node.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function sfxNoise(ctx, dest, opts) {
    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    var t0 = opts.start;
    var dur = opts.dur;

    var filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1500, t0);
    if (opts.midFreq) {
      filter.frequency.exponentialRampToValueAtTime(opts.midFreq, t0 + dur * 0.48);
      filter.frequency.exponentialRampToValueAtTime(opts.endFreq || opts.freq, t0 + dur);
    } else if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(opts.endFreq, t0 + dur);
    }
    filter.Q.value = opts.Q == null ? 1.2 : opts.Q;

    var g = ctx.createGain();
    var att = opts.attack || 0.008;
    var vol = opts.gain || 0.14;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  var F_MAJOR_SCALE_NOTES = ['F5', 'G5', 'A5', 'Bb5', 'C6', 'D6', 'E6', 'F6'];
  var TOPPING_GARNISH_NOTES = ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'];
  var STEM_HARMONIC_NOTES = ['C5', 'F5', 'G5', 'A5', 'C6', 'D6'];
  var stemCycleIdx = 0;

  function sfx(name, param) {
    if (getMuted()) return;
    try {
      var ctx = ensureLiveCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }

      var now = ctx.currentTime + 0.002;
      var out = ctx.destination;
      var sr = ctx.sampleRate || 44100;

      switch (name) {
        case 'tap': {
          // Delicate ivory & rosewood salon click
          sfxTone(ctx, out, { type: 'sine', freq: 659.25, start: now, dur: 0.075, attack: 0.0025, gain: 0.145 });
          sfxTone(ctx, out, { type: 'sine', freq: 659.25 * 3.02, start: now, dur: 0.020, attack: 0.0018, gain: 0.036 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 1680, Q: 2.4, start: now, dur: 0.015, attack: 0.002, gain: 0.042 });
          break;
        }

        case 'sealPop': {
          // Embossed champagne-wax seal pop + shimmering Fmaj9 concert harp glissando
          sfxTone(ctx, out, { type: 'sine', freq: 315, endFreq: 92, start: now, dur: 0.072, attack: 0.002, gain: 0.22 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 2050, endFreq: 880, Q: 1.7, start: now, dur: 0.042, attack: 0.002, gain: 0.14 });
          var harpGliss = ['F4', 'A4', 'C5', 'E5', 'G5', 'A5', 'C6', 'F6'];
          for (var h = 0; h < harpGliss.length; h++) {
            var ht = now + 0.038 + h * 0.048;
            var hf = noteToFreq(harpGliss[h]);
            sfxTone(ctx, out, {
              type: 'triangle',
              freq: hf,
              lpFreq: 2600,
              lpEndFreq: 860,
              start: ht,
              dur: 0.62,
              attack: 0.005,
              gain: 0.115
            });
            sfxTone(ctx, out, { type: 'sine', freq: hf * 2, start: ht, dur: 0.18, attack: 0.003, gain: 0.032 });
          }
          break;
        }

        case 'stemPlace': {
          // Soft botanical silk-leaf rustle + warm concert harp harmonic pluck
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 1350,
            midFreq: 2450,
            endFreq: 1080,
            Q: 1.35,
            start: now,
            dur: 0.15,
            attack: 0.024,
            gain: 0.105
          });
          var sIdx = (param != null && !isNaN(Number(param)))
            ? (Math.abs(Math.round(Number(param))) % STEM_HARMONIC_NOTES.length)
            : (stemCycleIdx++ % STEM_HARMONIC_NOTES.length);
          var stemFreq = noteToFreq(STEM_HARMONIC_NOTES[sIdx]);
          sfxTone(ctx, out, {
            type: 'triangle',
            freq: stemFreq,
            lpFreq: 2300,
            lpEndFreq: 760,
            start: now + 0.018,
            dur: 0.50,
            attack: 0.006,
            gain: 0.13
          });
          sfxTone(ctx, out, {
            type: 'sine',
            freq: stemFreq * 2,
            start: now + 0.020,
            dur: 0.24,
            attack: 0.004,
            gain: 0.042
          });
          break;
        }

        case 'mistSpray': {
          // Crystal perfume atomizer airy shimmer puff + high celesta morning-dew sparkle
          sfxNoise(ctx, out, {
            filterType: 'highpass',
            freq: 3500,
            Q: 0.85,
            start: now,
            dur: 0.28,
            attack: 0.032,
            gain: 0.095
          });
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 5400,
            endFreq: 2700,
            Q: 1.15,
            start: now + 0.01,
            dur: 0.26,
            attack: 0.026,
            gain: 0.09
          });
          var dewNotes = ['C6', 'E6', 'G6', 'A6', 'C7'];
          for (var dn = 0; dn < dewNotes.length; dn++) {
            var dt = now + 0.045 + dn * 0.046;
            var df = noteToFreq(dewNotes[dn]);
            sfxTone(ctx, out, { type: 'sine', freq: df, start: dt, dur: 0.42, attack: 0.003, gain: 0.075 });
            if (df * 3 < sr * 0.46) {
              sfxTone(ctx, out, { type: 'sine', freq: df * 3, start: dt, dur: 0.075, attack: 0.002, gain: 0.015 });
            }
          }
          break;
        }

        case 'creamPipe': {
          // Silky French patisserie Chantilly whipped-cream swirl
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 460,
            midFreq: 980,
            endFreq: 600,
            Q: 2.3,
            start: now,
            dur: 0.30,
            attack: 0.055,
            gain: 0.13
          });
          sfxTone(ctx, out, {
            type: 'sine',
            freq: 350,
            endFreq: 560,
            glideDur: 0.22,
            start: now + 0.02,
            dur: 0.24,
            attack: 0.045,
            gain: 0.075
          });
          sfxTone(ctx, out, {
            type: 'sine',
            freq: noteToFreq('A5'),
            start: now + 0.14,
            dur: 0.26,
            attack: 0.005,
            gain: 0.055
          });
          break;
        }

        case 'toppingPlop': {
          // Jewel-like patisserie garnish placement bloop (param 0..5 pitch in F major pentatonic)
          var pIdx = Math.max(0, Math.min(5, Math.round(Number(param) || 0)));
          var gFreq = noteToFreq(TOPPING_GARNISH_NOTES[pIdx]);
          sfxTone(ctx, out, {
            type: 'sine',
            freq: gFreq * 0.76,
            endFreq: gFreq,
            glideDur: 0.055,
            start: now,
            dur: 0.20,
            attack: 0.004,
            gain: 0.165
          });
          sfxTone(ctx, out, {
            type: 'sine',
            freq: gFreq * 2,
            start: now + 0.018,
            dur: 0.18,
            attack: 0.003,
            gain: 0.055
          });
          break;
        }

        case 'pianoNote': {
          // Expressive felt grand-piano + celesta note (param 0..7 scale degree in F major: F5..F6)
          var rawDeg = Math.round(Number(param) || 0);
          var deg = Math.max(0, Math.min(7, rawDeg));
          var pf = noteToFreq(F_MAJOR_SCALE_NOTES[deg]);
          var pWave = getLivePianoWave(ctx);

          // Felt grand-piano body
          sfxTone(ctx, out, {
            wave: pWave,
            type: 'triangle',
            freq: pf,
            lpFreq: 2850,
            lpEndFreq: 820,
            start: now,
            dur: 0.82,
            attack: 0.006,
            gain: 0.175
          });
          // Subtle octave warmth
          sfxTone(ctx, out, {
            type: 'sine',
            freq: pf * 0.5,
            start: now,
            dur: 0.45,
            attack: 0.008,
            gain: 0.048
          });
          // Celesta music-box bell shimmer
          sfxTone(ctx, out, {
            type: 'sine',
            freq: pf,
            start: now + 0.004,
            dur: 0.62,
            attack: 0.003,
            gain: 0.095
          });
          if (pf * 3 < sr * 0.46) {
            sfxTone(ctx, out, {
              type: 'sine',
              freq: pf * 3,
              start: now + 0.003,
              dur: 0.085,
              attack: 0.002,
              gain: 0.018
            });
          }
          break;
        }

        case 'charmAward': {
          // Cloisonne gold medallion chime + warm Fmaj9 concert harp chord
          sfxTone(ctx, out, { type: 'sine', freq: 1760, start: now, dur: 0.18, attack: 0.002, gain: 0.07 });
          var charmHarp = ['F4', 'A4', 'C5', 'E5', 'G5'];
          for (var ch = 0; ch < charmHarp.length; ch++) {
            var cht = now + ch * 0.048;
            var chf = noteToFreq(charmHarp[ch]);
            sfxTone(ctx, out, {
              type: 'triangle',
              freq: chf,
              lpFreq: 2500,
              lpEndFreq: 840,
              start: cht,
              dur: 0.88,
              attack: 0.006,
              gain: 0.115
            });
          }
          var charmChimes = ['A5', 'C6', 'F6'];
          for (var cc = 0; cc < charmChimes.length; cc++) {
            var cct = now + 0.18 + cc * 0.095;
            var ccf = noteToFreq(charmChimes[cc]);
            sfxTone(ctx, out, { type: 'sine', freq: ccf, start: cct, dur: 0.82, attack: 0.004, gain: 0.135 });
            if (ccf * 3 < sr * 0.46) {
              sfxTone(ctx, out, { type: 'sine', freq: ccf * 3, start: cct, dur: 0.09, attack: 0.002, gain: 0.022 });
            }
          }
          break;
        }

        case 'cardFlip': {
          // Crisp heavy 300gsm Florentine cotton-rag cardstock page turn
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 2300, Q: 0.9, start: now, dur: 0.020, attack: 0.002, gain: 0.062 });
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 640,
            midFreq: 1620,
            endFreq: 540,
            Q: 1.32,
            start: now + 0.012,
            dur: 0.15,
            attack: 0.024,
            gain: 0.12
          });
          break;
        }

        case 'candleBlow': {
          // Gentle airy breath whoosh + warm magical chime shimmer as birthday wish rises
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 520,
            midFreq: 1180,
            endFreq: 360,
            Q: 1.15,
            start: now,
            dur: 0.54,
            attack: 0.075,
            gain: 0.155
          });
          sfxNoise(ctx, out, {
            filterType: 'highpass',
            freq: 2400,
            Q: 0.8,
            start: now + 0.03,
            dur: 0.36,
            attack: 0.055,
            gain: 0.065
          });
          var wishChimes = ['F5', 'A5', 'C6', 'E6', 'G6', 'A6', 'C7'];
          for (var wc = 0; wc < wishChimes.length; wc++) {
            var wt = now + 0.22 + wc * 0.062;
            var wf = noteToFreq(wishChimes[wc]);
            sfxTone(ctx, out, { type: 'sine', freq: wf, start: wt, dur: 0.68, attack: 0.006, gain: 0.092 });
            sfxTone(ctx, out, {
              type: 'triangle',
              freq: wf * 0.5,
              lpFreq: 1800,
              lpEndFreq: 720,
              start: wt,
              dur: 0.48,
              attack: 0.008,
              gain: 0.045
            });
          }
          break;
        }

        case 'voucherStamp': {
          // Gold-foil ticket letterpress emboss thud + champagne bell twinkle
          sfxTone(ctx, out, { type: 'sine', freq: 148, endFreq: 48, start: now, dur: 0.105, attack: 0.002, gain: 0.24 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 1040, Q: 1.45, start: now, dur: 0.038, attack: 0.002, gain: 0.135 });
          var stampTwinkle = ['C6', 'F6', 'A6'];
          for (var st = 0; st < stampTwinkle.length; st++) {
            var stTime = now + 0.055 + st * 0.068;
            var stFreq = noteToFreq(stampTwinkle[st]);
            sfxTone(ctx, out, { type: 'sine', freq: stFreq, start: stTime, dur: 0.52, attack: 0.004, gain: 0.12 });
            sfxTone(ctx, out, { type: 'sine', freq: stFreq * 2, start: stTime, dur: 0.10, attack: 0.002, gain: 0.025 });
          }
          break;
        }

        case 'cheer': {
          // Tender celebratory chamber strings, harp & celesta fanfare in Fmaj9
          var strFanfare = ['F4', 'A4', 'C5', 'E5', 'F5'];
          for (var sf = 0; sf < strFanfare.length; sf++) {
            var sff = noteToFreq(strFanfare[sf]);
            sfxTone(ctx, out, {
              type: 'sawtooth',
              freq: sff,
              lpFreq: 1180,
              lpEndFreq: 780,
              lpQ: 0.9,
              start: now + sf * 0.022,
              dur: 0.98,
              attack: 0.095,
              gain: 0.058
            });
          }
          var harpFanfare = ['F4', 'A4', 'C5', 'F5', 'G5', 'A5', 'C6', 'F6'];
          for (var hfn = 0; hfn < harpFanfare.length; hfn++) {
            var hft = now + 0.02 + hfn * 0.055;
            var hff = noteToFreq(harpFanfare[hfn]);
            sfxTone(ctx, out, {
              type: 'triangle',
              freq: hff,
              lpFreq: 2500,
              lpEndFreq: 860,
              start: hft,
              dur: 0.72,
              attack: 0.006,
              gain: 0.095
            });
            if (hfn >= 3) {
              sfxTone(ctx, out, { type: 'sine', freq: hff, start: hft + 0.004, dur: 0.58, attack: 0.003, gain: 0.105 });
            }
          }
          break;
        }

        default: {
          sfxTone(ctx, out, { type: 'sine', freq: 523.25, start: now, dur: 0.08, attack: 0.003, gain: 0.11 });
          break;
        }
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
   * Export Public MB.audio Namespace
   * ------------------------------------------------------------------------ */
  root.MB.audio = {
    tracks: TRACKS,
    getTracks: getTracks,
    unlock: unlock,
    playTrack: playTrack,
    nextTrack: nextTrack,
    toggleMute: toggleMute,
    isMuted: isMuted,
    isPlaying: isPlaying,
    sfx: sfx,
    renderTrack: renderTrack,
    encodeWAV: encodeWAV
  };
})();
