// audio.js — small procedural sounds through WebAudio: no audio files,
// nothing fetched, just oscillators and filtered noise. Created lazily on
// the first click, so the page never tries to play before the player acts.
let ctx = null;
let muted = false;
let windNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (windNodes) windNodes.gain.gain.value = muted ? 0 : 0.04;
  return muted;
}

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// Start the soft wind bed once the player has interacted.
export function startAmbience() {
  const ac = audioContext();
  if (!ac || windNodes) return;
  const length = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.04;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
  windNodes = { gain };
  // The wind breathes: slowly swell and fade the filter.
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 120;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
}

function tone(frequency, startAt, duration, type, volume) {
  const ac = audioContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ac.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + startAt + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + startAt);
  osc.stop(ac.currentTime + startAt + duration + 0.05);
}

export function playClick() {
  tone(620, 0, 0.08, 'triangle', 0.12);
}

export function playPickup() {
  tone(523, 0, 0.14, 'sine', 0.18);
  tone(784, 0.09, 0.2, 'sine', 0.18);
}

export function playUnlock() {
  tone(392, 0, 0.12, 'triangle', 0.16);
  tone(523, 0.1, 0.12, 'triangle', 0.16);
  tone(659, 0.2, 0.24, 'triangle', 0.16);
}

export function playDenied() {
  tone(220, 0, 0.16, 'sawtooth', 0.07);
  tone(185, 0.1, 0.2, 'sawtooth', 0.07);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5, 'sine', 0.2));
  tone(1319, 0.55, 0.9, 'sine', 0.16);
}
