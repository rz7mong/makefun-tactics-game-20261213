// Synthesized WebAudio: bow, wave, cannon, footsteps and fanfare.
// No audio files, created lazily on the first user gesture.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx && typeof window !== 'undefined' && window.AudioContext) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.12, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const amp = ctx.createGain();
  amp.gain.value = gain || 0.15;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

export function playStep() { noiseBurst(0.07, 0.05, 500); }
export function playSelect() { tone(660, 0.09, 'triangle', 0.08); }
export function playBowShot() { tone(900, 0.22, 'sawtooth', 0.05, 240); noiseBurst(0.12, 0.06, 2400); }
export function playSpearHit() { noiseBurst(0.14, 0.16, 1200); tone(160, 0.16, 'square', 0.07, 70); }
export function playPistolShot() { noiseBurst(0.18, 0.22, 3200); }
export function playCannon() { noiseBurst(0.45, 0.3, 320); tone(70, 0.45, 'sine', 0.25, 38); }
export function playSurgeWave() { noiseBurst(0.6, 0.2, 700); tone(220, 0.55, 'sine', 0.1, 520); }
export function playMiss() { tone(420, 0.2, 'triangle', 0.07, 210); }
export function playHeal() { tone(523, 0.16, 'sine', 0.09); setTimeout(() => tone(784, 0.22, 'sine', 0.09), 110); }
export function playVictoryFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.13), i * 150));
}
export function playDefeatTone() {
  [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.11), i * 200));
}
