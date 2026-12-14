// audio.js — tiny WebAudio chimes, synthesized live so the game ships no
// sound files. Every cue is a short envelope over one or two oscillators.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// A find rings higher the longer the player's streak runs.
export function playFind(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

export function playMiss() {
  tone(196, 0, 0.18, "square", 0.05);
  tone(147, 0.09, 0.24, "square", 0.05);
}

export function playHint() {
  tone(880, 0, 0.16, "triangle", 0.12);
  tone(1175, 0.1, 0.22, "triangle", 0.12);
}

export function playTick() {
  tone(1047, 0, 0.07, "sine", 0.07);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.15));
  tone(1568, 0.58, 0.6, "sine", 0.12);
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, "triangle", 0.13));
}

export function playClick() {
  tone(740, 0, 0.06, "sine", 0.06);
}
