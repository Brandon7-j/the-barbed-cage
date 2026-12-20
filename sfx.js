const AudioCtx = window.AudioContext || window.webkitAudioContext;
const MAX_VOICES = 14;
const COOLDOWN_MS = 45;

let ctx = null;
let sfxOn = true;
let musicOn = true;
let vibOn = true;
let bgmTimer = null;
let bgmStep = 0;
let activeVoices = 0;
const lastPlayed = Object.create(null);

function ensureCtx() {
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  const c = ensureCtx();
  if (!c || activeVoices >= MAX_VOICES) return;
  activeVoices++;
  const t0 = c.currentTime + (delay || 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || "triangle";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.14, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    try { osc.disconnect(); gain.disconnect(); } catch (_) {}
  };
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol) {
  const c = ensureCtx();
  if (!c || activeVoices >= MAX_VOICES) return;
  activeVoices++;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  const gain = c.createGain();
  src.buffer = buf;
  gain.gain.setValueAtTime(vol || 0.16, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  src.connect(gain);
  gain.connect(c.destination);
  src.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    try { src.disconnect(); gain.disconnect(); } catch (_) {}
  };
  src.start();
}

function buzz(ms) {
  if (!vibOn) return;
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
}

function play(name) {
  if (!sfxOn) return;
  const now = performance.now();
  if (lastPlayed[name] && (now - lastPlayed[name]) < COOLDOWN_MS) return;
  lastPlayed[name] = now;

  if (name === "jump") {
    tone(290, 0.11, "triangle", 0.14, 520);
  } else if (name === "djump") {
    tone(440, 0.12, "sine", 0.14, 780);
  } else if (name === "land") {
    tone(130, 0.05, "sine", 0.07, 75);
  } else if (name === "crumble") {
    noise(0.14, 0.13);
    tone(160, 0.12, "sawtooth", 0.08, 70);
  } else if (name === "boom") {
    noise(0.28, 0.22);
    tone(140, 0.25, "sawtooth", 0.16, 42);
    buzz(45);
  } else if (name === "flip") {
    tone(520, 0.1, "square", 0.09, 260);
    tone(260, 0.1, "square", 0.09, 520, 0.09);
    buzz(25);
  } else if (name === "portal") {
    tone(320, 0.16, "sine", 0.12, 860);
    tone(640, 0.14, "triangle", 0.09, 420, 0.06);
  } else if (name === "button") {
    tone(520, 0.08, "triangle", 0.12, 740);
    tone(740, 0.12, "triangle", 0.12, 980, 0.07);
    buzz(20);
  } else if (name === "bounce") {
    tone(210, 0.16, "sawtooth", 0.12, 460);
    buzz(25);
  } else if (name === "win") {
    tone(523, 0.13, "triangle", 0.14, 523, 0);
    tone(659, 0.13, "triangle", 0.14, 659, 0.09);
    tone(784, 0.18, "triangle", 0.15, 1046, 0.18);
    buzz([25, 30, 40]);
  } else if (name === "demote") {
    tone(330, 0.16, "sawtooth", 0.14, 240, 0);
    tone(240, 0.22, "sawtooth", 0.14, 140, 0.15);
    buzz([40, 40, 60]);
  } else {
    noise(0.16, 0.16);
    tone(220, 0.18, "sawtooth", 0.13, 85);
    buzz(35);
  }
}

function stopMusic() {
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
}

function startMusic() {
  stopMusic();
  if (!musicOn) return;
  const notes = [146.8, 174.6, 220.0, 196.0, 146.8, 164.8, 196.0, 130.8];
  bgmTimer = setInterval(() => {
    if (!musicOn || document.hidden || !ctx || ctx.state !== "running") return;
    tone(notes[bgmStep % notes.length], 0.32, "sine", 0.035);
    bgmStep++;
  }, 480);
}

function unlock() {
  ensureCtx();
  if (musicOn && !bgmTimer) startMusic();
}

export const sfx = Object.freeze({
  unlock,
  play,
  setSfx(v) { sfxOn = !!v; },
  setMusic(v) { musicOn = !!v; if (musicOn) startMusic(); else stopMusic(); },
  setVibrate(v) { vibOn = !!v; },
  isSfx() { return sfxOn; },
  isMusic() { return musicOn; }
});