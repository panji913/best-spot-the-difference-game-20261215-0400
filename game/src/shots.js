// shots.js — deterministic screenshot poses. Opening the game with
// ?shot=play (or market / night / win) freezes a mid-hunt moment — rings on
// the differences already found, several still hiding, the remaining counter
// up top — so the maker's screenshots show the real game at its best.

export const SHOT_POSES = {
  play: { level: 0, found: ["cloud", "sail-stripe", "cat"], score: 340, streak: 3, secondsLeft: 74, hints: 3 },
  market: { level: 1, found: ["clock", "sign", "awning", "flowers"], score: 1180, streak: 4, secondsLeft: 63, hints: 2 },
  night: { level: 2, found: ["comet", "moon", "owl", "fox"], score: 2140, streak: 4, secondsLeft: 88, hints: 2 },
  win: { level: 0, found: "all", score: 980, streak: 6, secondsLeft: 41, hints: 3, celebrate: true },
};

export function shotPoseFromUrl() {
  const name = new URLSearchParams(location.search).get("shot");
  return name && SHOT_POSES[name] ? { name, ...SHOT_POSES[name] } : null;
}
