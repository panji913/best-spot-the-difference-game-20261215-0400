// main.js — Twin Tides game state and input. Two code-drawn pictures differ
// in a handful of planted spots; click either panel to mark one. Finds build
// a streak multiplier, wrong clicks burn five seconds, hints are scarce, and
// each of the three scenes is harder and longer than the last.

import { LEVELS, STAGE_W, STAGE_H } from "./scenes.js";
import { drawPanel } from "./render.js";
import { shotPoseFromUrl } from "./shots.js";
import {
  isMuted, setMuted, playClick, playFind, playHint, playLose, playMiss, playTick, playWin,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("left");
const rightCanvas = $("right");
const leftCtx = leftCanvas.getContext("2d");
const rightCtx = rightCanvas.getContext("2d");

const CONFETTI = ["#ff6b5e", "#ffb703", "#2ec4b6", "#7c5cbf", "#ff8fa3", "#12b76a"];

const state = {
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  secondsLeft: LEVELS[0].seconds,
  paused: false,
  over: false,
  revealed: false,
  hint: null,
  wrongMarks: [],
  particles: [],
  reticle: { x: STAGE_W / 2, y: STAGE_H / 2, alt: false, visible: false },
  completed: new Set(),
  frozen: false, // screenshot poses hold the clock still
};

function remaining() {
  return state.level.diffs.length - state.found.size;
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function say(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = kind;
}

function refreshHud() {
  $("remaining").textContent = String(remaining());
  $("found").textContent = `${state.found.size} / ${state.level.diffs.length}`;
  $("score").textContent = String(state.score);
  $("streak").textContent = `×${1 + Math.min(state.streak, 5)}`;
  $("clock").textContent = formatClock(state.secondsLeft);
  $("hintsLeft").textContent = String(state.hintsLeft);
  $("hintBtn").disabled = state.hintsLeft === 0 || state.over;
  const frac = Math.max(0, state.secondsLeft / state.level.seconds);
  const fill = $("timerfill");
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle("low", state.secondsLeft <= 15);
  document.querySelector(".stat.time").classList.toggle("danger", state.secondsLeft <= 10 && !state.over);
  $("nameLeft").textContent = state.level.name;
  $("nameRight").textContent = state.level.name;
  document.querySelectorAll(".level-tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === state.levelIndex);
    tab.classList.toggle("done", state.completed.has(i));
  });
}

function buildLevelTabs() {
  const wrap = $("levels");
  LEVELS.forEach((level, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-tab";
    btn.innerHTML = `${i + 1}. ${level.name} <small>${level.diffs.length} diffs</small>`;
    btn.addEventListener("click", () => {
      playClick();
      startLevel(i, true);
    });
    wrap.appendChild(btn);
  });
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.secondsLeft = state.level.seconds;
  state.paused = false;
  state.over = false;
  state.revealed = false;
  state.hint = null;
  state.wrongMarks = [];
  state.particles = [];
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  $("pauseBtn").textContent = "⏸ Pause";
  say(`${state.level.name} — ${state.level.tagline}. Find ${state.level.diffs.length} differences!`);
  refreshHud();
}

function burst(x, y, count = 26) {
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.35;
    const speed = 0.55 + (i % 7) * 0.14;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.35,
      spin: (i % 9) - 4,
      col: CONFETTI[i % CONFETTI.length],
      at: now,
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

function markAt(x, y, alt) {
  if (state.over || state.paused) return;
  const hit = state.level.diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 13,
  );
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gained = 100 * (1 + Math.min(state.streak - 1, 5)) + Math.ceil(state.secondsLeft / 6);
    state.score += gained;
    burst(hit.x, hit.y);
    playFind(state.streak);
    if (remaining() === 0) {
      finishLevel(true);
    } else {
      say(`Found it — ${hit.label}! +${gained} · ${remaining()} to go.`, "good");
    }
  } else {
    const already = state.level.diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 13,
    );
    if (already) {
      say("That one is already ringed — keep hunting.", "");
      return;
    }
    state.mistakes += 1;
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.wrongMarks.push({ x, y, alt, at: performance.now() });
    playMiss();
    say(`No difference there — 5 seconds gone. ${remaining()} still hiding.`, "bad");
    if (state.secondsLeft <= 0) finishLevel(false);
  }
  refreshHud();
}

function starsFor() {
  const slips = state.mistakes + state.hintsUsed * 2;
  return slips === 0 ? 3 : slips <= 3 ? 2 : 1;
}

function showCard({ icon, title, text, stats, button, onButton, stars }) {
  $("cardIcon").textContent = icon;
  $("cardTitle").textContent = title;
  $("cardText").textContent = text;
  $("stars").innerHTML = stars
    ? "★★★".split("").map((s, i) => (i < stars ? s : `<span class="off">${s}</span>`)).join("")
    : "";
  $("cardStats").innerHTML = stats
    .map(([label, value]) => `<div><label>${label}</label><strong>${value}</strong></div>`)
    .join("");
  const btn = $("cardBtn");
  btn.textContent = button;
  btn.onclick = () => {
    playClick();
    onButton();
  };
  $("overlay").hidden = false;
  btn.focus();
}

function finishLevel(won) {
  state.over = true;
  if (won) {
    const bonus = Math.ceil(state.secondsLeft) * 10;
    state.score += bonus;
    state.completed.add(state.levelIndex);
    playWin();
    for (const d of state.level.diffs) burst(d.x, d.y, 14);
    const last = state.levelIndex === LEVELS.length - 1;
    const allDone = state.completed.size === LEVELS.length;
    showCard({
      icon: allDone ? "🏆" : "🎉",
      title: allDone ? "Twin Tides champion!" : `${state.level.name} complete!`,
      text: allDone
        ? "Every twin in every scene, unmasked. The harbor, the lane and the observatory all agree with you."
        : `All ${state.level.diffs.length} differences found, with ${formatClock(state.secondsLeft)} to spare.`,
      stars: starsFor(),
      stats: [
        ["Time bonus", `+${bonus}`],
        ["Mistakes", String(state.mistakes)],
        ["Score", String(state.score)],
      ],
      button: allDone ? "Play again ↺" : last ? "Back to Harbor Dawn →" : "Next scene →",
      onButton: () => {
        if (allDone) state.completed.clear();
        startLevel(allDone ? 0 : (state.levelIndex + 1) % LEVELS.length, !allDone);
      },
    });
    say(`Scene complete! Time bonus +${bonus}.`, "good");
  } else {
    state.revealed = true;
    playLose();
    showCard({
      icon: "⏰",
      title: "Time's up!",
      text: `${remaining()} difference${remaining() === 1 ? "" : "s"} stayed hidden — they are ringed in red now. Study them, then hunt again.`,
      stars: 0,
      stats: [
        ["Found", `${state.found.size} / ${state.level.diffs.length}`],
        ["Mistakes", String(state.mistakes)],
        ["Score", String(state.score)],
      ],
      button: "Try this scene again ↺",
      onButton: () => startLevel(state.levelIndex, true),
    });
    say("Time's up — the hidden differences are ringed in red.", "bad");
  }
  refreshHud();
}

function useHint() {
  if (state.over || state.paused || state.hintsLeft === 0) return;
  const hidden = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  // Deterministic pick: the hidden difference nearest the panel centre is
  // never the hint; choose by a rotating index so hints feel varied.
  const pick = hidden[(state.hintsUsed * 2 + state.found.size) % hidden.length];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { x: pick.x, y: pick.y, r: pick.r, until: performance.now() + 1400 };
  playHint();
  say("Hint: watch the golden ring… (−50)", "");
  refreshHud();
}

function togglePause() {
  if (state.over) return;
  state.paused = !state.paused;
  $("pauseBtn").textContent = state.paused ? "▶ Resume" : "⏸ Pause";
  say(state.paused ? "Paused. The twins wait patiently." : "Back to the hunt!", "");
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

leftCanvas.addEventListener("pointerdown", (e) => {
  const p = canvasPoint(e, leftCanvas);
  markAt(p.x, p.y, false);
});
rightCanvas.addEventListener("pointerdown", (e) => {
  const p = canvasPoint(e, rightCanvas);
  markAt(p.x, p.y, true);
});

$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", () => {
  playClick();
  startLevel(state.levelIndex, true);
});
$("soundBtn").addEventListener("click", () => {
  setMuted(!isMuted());
  $("soundBtn").textContent = isMuted() ? "🔇 Muted" : "🔊 Sound";
  if (!isMuted()) playClick();
});

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  const step = e.shiftKey ? 42 : 16;
  if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(state.levelIndex, true);
  else if (key === "m") $("soundBtn").click();
  else if (key === "tab") {
    e.preventDefault();
    state.reticle.alt = !state.reticle.alt;
    state.reticle.visible = true;
  } else if (key.startsWith("arrow")) {
    e.preventDefault();
    state.reticle.visible = true;
    if (key === "arrowleft") state.reticle.x -= step;
    if (key === "arrowright") state.reticle.x += step;
    if (key === "arrowup") state.reticle.y -= step;
    if (key === "arrowdown") state.reticle.y += step;
    state.reticle.x = Math.max(0, Math.min(STAGE_W, state.reticle.x));
    state.reticle.y = Math.max(0, Math.min(STAGE_H, state.reticle.y));
  } else if ((key === "enter" || key === " ") && state.reticle.visible && $("overlay").hidden) {
    e.preventDefault();
    markAt(state.reticle.x, state.reticle.y, state.reticle.alt);
  } else if (["1", "2", "3"].includes(key)) {
    startLevel(Number(key) - 1, true);
  }
});

// Clock: one tick a second, with a heartbeat in the final ten.
let lastSecond = Math.ceil(state.secondsLeft);
setInterval(() => {
  if (state.paused || state.over || state.frozen) return;
  state.secondsLeft -= 0.25;
  const whole = Math.ceil(state.secondsLeft);
  if (whole !== lastSecond) {
    lastSecond = whole;
    if (whole <= 10 && whole > 0) playTick();
  }
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    finishLevel(false);
  }
  refreshHud();
}, 250);

function frame(now) {
  drawPanel(leftCtx, state, false, now);
  drawPanel(rightCtx, state, true, now);
  requestAnimationFrame(frame);
}

buildLevelTabs();
startLevel(0, false);

// Screenshot pose: freeze a mid-hunt (or celebration) moment for the maker.
const pose = shotPoseFromUrl();
if (pose) {
  state.frozen = true;
  startLevel(pose.level, false);
  state.frozen = true;
  state.score = pose.score;
  state.streak = pose.streak;
  state.secondsLeft = pose.secondsLeft;
  state.hintsLeft = pose.hints;
  const ids = pose.found === "all" ? state.level.diffs.map((d) => d.id) : pose.found;
  for (const id of ids) state.found.add(id);
  if (pose.celebrate) {
    state.over = true;
    state.completed.add(pose.level);
    showCard({
      icon: "🎉",
      title: `${state.level.name} complete!`,
      text: `All ${state.level.diffs.length} differences found, with ${formatClock(state.secondsLeft)} to spare.`,
      stars: 3,
      stats: [["Time bonus", "+410"], ["Mistakes", "0"], ["Score", String(state.score)]],
      button: "Next scene →",
      onButton: () => startLevel(1, true),
    });
    say("Scene complete! Time bonus +410.", "good");
  } else {
    say(`Found ${state.found.size} so far — ${remaining()} differences still hiding. Click either picture!`, "good");
  }
  refreshHud();
}

requestAnimationFrame(frame);
