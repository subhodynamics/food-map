const SOUND_STORAGE_KEY = "onspot:sound-enabled";

let sharedAudioCtx = null;
let cachedOpenerWavUrl = null;
let cachedClickBuffer = null;

function getAudioContext() {
  if (typeof window === "undefined") {
    return null;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

export function isSoundEnabled() {
  if (typeof window === "undefined") {
    return true;
  }
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export async function ensureAudioRunning() {
  const ctx = getAudioContext();
  if (!ctx) {
    return null;
  }
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return null;
    }
  }
  return ctx.state === "running" ? ctx : null;
}

function getClickBuffer(ctx) {
  const duration = 0.013;
  if (!cachedClickBuffer || cachedClickBuffer.sampleRate !== ctx.sampleRate) {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i += 1) {
      const env = Math.pow(1 - i / sampleCount, 2.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    cachedClickBuffer = buffer;
  }
  return cachedClickBuffer;
}

export function unlockAudio() {
  if (!isSoundEnabled()) {
    return null;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return null;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  getClickBuffer(ctx);
  return ctx;
}

// Warm wooden/ceramic marimba strike: fundamental + soft 2nd harmonic + damped mallet transient.
function playMarimbaNote(ctx, { freq, start = 0, duration = 0.42, gain = 0.12 }) {
  const now = ctx.currentTime + start;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(freq * 4.2, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.4), now + duration);

  const fundamental = ctx.createOscillator();
  const fundamentalGain = ctx.createGain();
  fundamental.type = "sine";
  fundamental.frequency.setValueAtTime(freq, now);
  fundamentalGain.gain.setValueAtTime(0.0001, now);
  fundamentalGain.gain.linearRampToValueAtTime(gain, now + 0.006);
  fundamentalGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  const overtone = ctx.createOscillator();
  const overtoneGain = ctx.createGain();
  overtone.type = "triangle";
  overtone.frequency.setValueAtTime(freq * 2, now);
  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.linearRampToValueAtTime(gain * 0.24, now + 0.004);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.11, duration * 0.35));

  fundamental.connect(fundamentalGain);
  overtone.connect(overtoneGain);
  fundamentalGain.connect(filter);
  overtoneGain.connect(filter);
  filter.connect(ctx.destination);

  fundamental.start(now);
  overtone.start(now);
  fundamental.stop(now + duration + 0.02);
  overtone.stop(now + duration + 0.02);
}

// Pre-bake a warm 2-note marimba chime into a WAV Blob so <audio>.play() works on reload.
function getOpenerWavUrl() {
  if (cachedOpenerWavUrl || typeof window === "undefined") {
    return cachedOpenerWavUrl;
  }

  const sampleRate = 22050;
  const totalSec = 0.72;
  const numSamples = Math.floor(sampleRate * totalSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  function writeStr(offset, str) {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  // D5 -> A5 warm fifth interval with subtle wood-mallet overtone decay
  const notes = [
    { freq: 587.33, start: 0.03, dur: 0.38, amp: 0.13 },
    { freq: 880.0, start: 0.14, dur: 0.5, amp: 0.15 }
  ];

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    let sample = 0;
    for (const note of notes) {
      if (t >= note.start && t <= note.start + note.dur) {
        const localT = t - note.start;
        const attack = Math.min(1, localT / 0.008);
        const body = Math.sin(2 * Math.PI * note.freq * localT) * Math.exp(-6.2 * localT);
        const knock = Math.sin(2 * Math.PI * (note.freq * 2) * localT) * 0.22 * Math.exp(-26 * localT);
        sample += (body + knock) * note.amp * attack;
      }
    }
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, clamped * 32767, true);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  cachedOpenerWavUrl = URL.createObjectURL(blob);
  return cachedOpenerWavUrl;
}

// Crisp, muted mechanical detent tap (wooden/ceramic key feel)
export function playClickSound() {
  if (!isSoundEnabled()) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  const duration = 0.013;
  const source = ctx.createBufferSource();
  source.buffer = getClickBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1350;
  filter.Q.value = 1.25;

  const amp = ctx.createGain();
  const now = ctx.currentTime;
  amp.gain.setValueAtTime(0.24, now);
  amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  source.start(now);
  source.stop(now + duration + 0.004);
}

export function playSurpriseSound() {
  if (!isSoundEnabled()) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  playClickSound();
  playMarimbaNote(ctx, { freq: 587.33, start: 0.02, duration: 0.2, gain: 0.1 });
  playMarimbaNote(ctx, { freq: 880.0, start: 0.09, duration: 0.34, gain: 0.12 });
}

// Subtle paper/linen map sheet slide when the opener lifts away
export async function playRevealSound() {
  if (!isSoundEnabled()) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") {
    return;
  }

  const duration = 0.22;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.12 * white) / 1.12;
    channel[i] = lastOut;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.7;
  const now = ctx.currentTime;
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
  filter.frequency.exponentialRampToValueAtTime(750, now + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.065, now + 0.045);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + duration + 0.02);
}

export const playCloudWhooshSound = playRevealSound;

export async function playOpenerSound() {
  if (!isSoundEnabled()) {
    return false;
  }

  // Try HTML5 Audio first (uses Chrome Media Engagement Index for reload autoplay).
  const wavUrl = getOpenerWavUrl();
  if (wavUrl) {
    try {
      const audio = new Audio(wavUrl);
      audio.volume = 0.85;
      await audio.play();
      return true;
    } catch {
      // Blocked by autoplay policy; fall back to AudioContext if already running.
    }
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return false;
  }

  if (ctx.state === "suspended") {
    await Promise.race([
      ctx.resume().catch(() => {}),
      new Promise(resolve => window.setTimeout(resolve, 60))
    ]);
  }

  if (ctx.state !== "running") {
    return false;
  }

  playMarimbaNote(ctx, { freq: 587.33, start: 0.04, duration: 0.36, gain: 0.12 });
  playMarimbaNote(ctx, { freq: 880.0, start: 0.14, duration: 0.48, gain: 0.14 });
  return true;
}
