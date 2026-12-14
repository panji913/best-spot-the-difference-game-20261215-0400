// render.js — paints both panels each frame: the scene, the rings on found
// differences (mirrored on both twins), hint pulses, wrong-click crosses,
// celebration particles and the keyboard reticle.

import { drawScene, STAGE_W, STAGE_H } from "./scenes.js";

export function drawPanel(ctx, state, alt, now) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  drawScene(ctx, state.levelIndex, alt);

  // Rings on every difference found so far, on both pictures.
  for (const diff of state.level.diffs) {
    if (state.found.has(diff.id)) drawFoundRing(ctx, diff, now);
    else if (state.revealed) drawRevealedRing(ctx, diff, now);
  }

  // Hint: a shrinking sonar ring around one unfound difference.
  if (state.hint && now < state.hint.until) {
    const left = (state.hint.until - now) / 1400;
    const r = state.hint.r + 46 * left;
    ctx.beginPath();
    ctx.arc(state.hint.x, state.hint.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,183,3,${0.35 + 0.6 * (1 - left)})`;
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Wrong clicks leave a fading red cross on the panel that was clicked.
  for (const mark of state.wrongMarks) {
    if (mark.alt !== alt) continue;
    const age = (now - mark.at) / 700;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = "#e63946";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const s = 13 + age * 5;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }

  // Confetti burst from the most recent find, mirrored on both panels.
  for (const p of state.particles) {
    const age = (now - p.at) / 900;
    if (age < 0 || age >= 1) continue;
    const x = p.x + p.vx * age * 90;
    const y = p.y + p.vy * age * 90 + age * age * 70;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.translate(x, y);
    ctx.rotate(p.spin * age * 6);
    ctx.fillStyle = p.col;
    ctx.fillRect(-4, -2.5, 8, 5);
    ctx.restore();
  }

  // Keyboard reticle, only on the panel it currently hunts.
  if (state.reticle.visible && state.reticle.alt === alt && !state.over) {
    const { x, y } = state.reticle;
    ctx.save();
    ctx.strokeStyle = "#173042";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffb703";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#173042";
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.75, y + dy * 0.75);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (state.paused && !state.over) {
    ctx.fillStyle = "rgba(16,42,58,.55)";
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⏸ Paused", STAGE_W / 2, STAGE_H / 2);
    ctx.font = "700 19px 'Trebuchet MS', sans-serif";
    ctx.fillText("Press P or the Pause button to keep hunting", STAGE_W / 2, STAGE_H / 2 + 38);
  }
}

function drawFoundRing(ctx, diff, now) {
  const pulse = 1 + Math.sin(now / 260) * 0.045;
  const r = (diff.r + 7) * pulse;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#12b76a";
  ctx.lineWidth = 5;
  ctx.stroke();
  // A small tick badge at the ring's top right.
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#12b76a";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 6, by - 4.5);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

function drawRevealedRing(ctx, diff, now) {
  const r = diff.r + 7 + Math.sin(now / 200) * 3;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#ff6b5e";
  ctx.lineWidth = 4.5;
  ctx.setLineDash([9, 7]);
  ctx.stroke();
  ctx.restore();
}
