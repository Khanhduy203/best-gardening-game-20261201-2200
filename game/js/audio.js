/* Tiny WebAudio synth for Sunnybrook Garden: no audio files, every sound
   is built from oscillators at play time. */
'use strict';

const GardenAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    gain.gain.value = vol || 0.08;
    src.buffer = buf;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  return {
    plant: function () { tone(420, 0.12, 'triangle', 0.12); tone(640, 0.14, 'triangle', 0.09, 0.06); },
    water: function () { noiseBurst(0.35, 0.10); tone(300, 0.2, 'sine', 0.05, 0.05); },
    harvest: function () { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.08); tone(784, 0.2, 'triangle', 0.12, 0.16); },
    coin: function () { tone(988, 0.1, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, 0.07); },
    buy: function () { tone(392, 0.1, 'triangle', 0.1); tone(523, 0.16, 'triangle', 0.1, 0.07); },
    error: function () { tone(160, 0.18, 'sawtooth', 0.06); },
    dayEnd: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.1, i * 0.11); });
    },
    win: function () {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.25, 'triangle', 0.11, i * 0.13); });
    },
    lose: function () {
      [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.1, i * 0.16); });
    },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; }
  };
})();
