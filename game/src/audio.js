// audio.js — semua bunyi disintesis dengan WebAudio, tanpa file suara.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

function noise(dur, vol, lowpass) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
  const g = c.createGain();
  g.gain.value = vol || 0.15;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

export const sfx = {
  cast() { noise(0.25, 0.1, 900); tone(300, 0.2, 'sine', 0.06, 90); },
  plop() { noise(0.18, 0.18, 700); tone(180, 0.15, 'sine', 0.1, 60); },
  nibble() { tone(520, 0.08, 'triangle', 0.09); },
  bite() { tone(880, 0.12, 'square', 0.1); setTimeout(() => tone(1174, 0.14, 'square', 0.1), 90); },
  snap() { noise(0.12, 0.25, 2500); tone(1400, 0.1, 'sawtooth', 0.08, 300); },
  reel() { tone(1200 + Math.random() * 300, 0.03, 'square', 0.025); },
  catch_() {
    tone(523, 0.12, 'triangle', 0.12);
    setTimeout(() => tone(659, 0.12, 'triangle', 0.12), 110);
    setTimeout(() => tone(784, 0.2, 'triangle', 0.14), 220);
    setTimeout(() => tone(1046, 0.3, 'triangle', 0.12), 340);
  },
  coin() { tone(988, 0.09, 'sine', 0.1); setTimeout(() => tone(1318, 0.16, 'sine', 0.1), 80); },
  buy() { tone(660, 0.1, 'triangle', 0.1); setTimeout(() => tone(880, 0.18, 'triangle', 0.1), 100); },
  error() { tone(220, 0.18, 'sawtooth', 0.08, 160); },
  quest() { tone(784, 0.1, 'triangle', 0.1); setTimeout(() => tone(1046, 0.1, 'triangle', 0.1), 100); setTimeout(() => tone(1318, 0.22, 'triangle', 0.1), 200); },
  dayEnd() { tone(392, 0.2, 'triangle', 0.1); setTimeout(() => tone(523, 0.2, 'triangle', 0.1), 180); setTimeout(() => tone(659, 0.35, 'triangle', 0.1), 360); },
};
