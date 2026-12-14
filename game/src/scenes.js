// scenes.js — the three hand-drawn Twin Tides scenes.
// Every scene is painted from code on a 600x450 stage. drawScene(ctx, i, alt)
// paints the original (alt=false) or its twin (alt=true); the twin differs
// only at the spots listed in LEVELS[i].diffs, which is exactly what the
// player hunts. Nothing here is random, so both panels always agree except
// for the planted differences.

export const STAGE_W = 600;
export const STAGE_H = 450;

export const LEVELS = [
  {
    id: "harbor",
    name: "Harbor Dawn",
    tagline: "First light over the fishing boats",
    seconds: 90,
    diffs: [
      { id: "cloud", x: 185, y: 66, r: 34, label: "a small cloud drifted in" },
      { id: "lighthouse-band", x: 82, y: 176, r: 30, label: "the lighthouse lost a teal band" },
      { id: "window", x: 262, y: 262, r: 24, label: "one cottage window went dark" },
      { id: "sail-stripe", x: 398, y: 228, r: 36, label: "the sail lost its red stripe" },
      { id: "flag", x: 436, y: 146, r: 24, label: "the boat flag changed colour" },
      { id: "cat", x: 158, y: 372, r: 28, label: "the dock cat turned grey" },
    ],
  },
  {
    id: "market",
    name: "Market Lane",
    tagline: "Lanterns, awnings and warm bread",
    seconds: 105,
    diffs: [
      { id: "clock", x: 302, y: 138, r: 34, label: "the clock jumped twenty-five minutes" },
      { id: "bunting", x: 188, y: 148, r: 26, label: "a bunting flag vanished" },
      { id: "lantern", x: 458, y: 210, r: 24, label: "one lantern changed colour" },
      { id: "sign", x: 128, y: 212, r: 40, label: "the bakery sign lost its apostrophe" },
      { id: "shutters", x: 516, y: 222, r: 28, label: "the shutters swung shut" },
      { id: "awning", x: 142, y: 306, r: 38, label: "an awning stripe went missing" },
      { id: "apples", x: 500, y: 368, r: 30, label: "someone took an apple" },
      { id: "flowers", x: 66, y: 388, r: 26, label: "the pot flowers turned violet" },
    ],
  },
  {
    id: "observatory",
    name: "Observatory Night",
    tagline: "Comets, owls and a very patient fox",
    seconds: 120,
    diffs: [
      { id: "comet", x: 148, y: 92, r: 38, label: "the comet faded away" },
      { id: "star", x: 336, y: 66, r: 24, label: "a new star joined the constellation" },
      { id: "moon", x: 502, y: 82, r: 38, label: "a moon crater filled in" },
      { id: "planet", x: 424, y: 156, r: 30, label: "the ringed planet lost its ring" },
      { id: "telescope", x: 292, y: 222, r: 46, label: "the telescope swung to a new target" },
      { id: "owl", x: 98, y: 302, r: 26, label: "the owl closed its eyes" },
      { id: "window", x: 208, y: 333, r: 24, label: "the observatory window went dark" },
      { id: "lantern", x: 384, y: 388, r: 24, label: "the path lantern turned teal" },
      { id: "fox", x: 452, y: 384, r: 30, label: "the fox lost its white tail-tip" },
    ],
  },
];

// ---- tiny painting helpers -------------------------------------------------

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function cloud(ctx, x, y, s, fill = "rgba(255,255,255,.92)") {
  ellipse(ctx, x, y, 34 * s, 16 * s, fill);
  ellipse(ctx, x - 24 * s, y + 5 * s, 22 * s, 12 * s, fill);
  ellipse(ctx, x + 26 * s, y + 5 * s, 24 * s, 13 * s, fill);
  ellipse(ctx, x + 2 * s, y - 10 * s, 22 * s, 14 * s, fill);
}

function bird(ctx, x, y, s, stroke = "#274b5e") {
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = "round";
  ctx.stroke();
}

function pine(ctx, x, y, s, dark = "#14532d", light = "#1d7a4a") {
  rect(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, "#6b4226");
  poly(ctx, [[x, y - 96 * s], [x - 30 * s, y - 44 * s], [x + 30 * s, y - 44 * s]], dark);
  poly(ctx, [[x, y - 78 * s], [x - 36 * s, y - 18 * s], [x + 36 * s, y - 18 * s]], light);
  poly(ctx, [[x, y - 58 * s], [x - 40 * s, y + 2 * s], [x + 40 * s, y + 2 * s]], dark);
}

function windowPane(ctx, x, y, w, h, lit) {
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 4, "#ffffff");
  rect(ctx, x, y, w, h, lit ? "#ffd166" : "#33566b");
  line(ctx, x + w / 2, y, x + w / 2, y + h, "#ffffff", 2.5);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "#ffffff", 2.5);
  if (lit) ellipse(ctx, x + w / 2, y + h / 2, w * 0.9, h * 0.9, "rgba(255,209,102,.28)");
}

function cat(ctx, x, y, body, dark) {
  // Sitting cat, tail curled around its feet.
  ellipse(ctx, x, y, 17, 20, body);
  circle(ctx, x, y - 24, 13, body);
  poly(ctx, [[x - 12, y - 32], [x - 13, y - 46], [x - 3, y - 36]], body);
  poly(ctx, [[x + 12, y - 32], [x + 13, y - 46], [x + 3, y - 36]], body);
  poly(ctx, [[x - 10, y - 35], [x - 10, y - 42], [x - 5, y - 36]], "#ffb3c1");
  poly(ctx, [[x + 10, y - 35], [x + 10, y - 42], [x + 5, y - 36]], "#ffb3c1");
  ctx.beginPath();
  ctx.arc(x + 14, y + 12, 15, Math.PI * 0.15, Math.PI * 1.25);
  ctx.strokeStyle = body;
  ctx.lineWidth = 7;
  ctx.stroke();
  line(ctx, x - 10, y - 8, x + 10, y - 8, dark, 3);
  line(ctx, x - 11, y + 2, x + 11, y + 2, dark, 3);
  circle(ctx, x - 5, y - 25, 2.2, "#173042");
  circle(ctx, x + 5, y - 25, 2.2, "#173042");
  poly(ctx, [[x - 2.5, y - 20], [x + 2.5, y - 20], [x, y - 17]], "#ff8fa3");
  ellipse(ctx, x - 9, y + 19, 8, 4, body);
  ellipse(ctx, x + 9, y + 19, 8, 4, body);
}

export function drawScene(ctx, levelIndex, alt) {
  if (levelIndex === 0) drawHarbor(ctx, alt);
  else if (levelIndex === 1) drawMarket(ctx, alt);
  else drawObservatory(ctx, alt);
}

// ---- Scene 1: Harbor Dawn ---------------------------------------------------

function drawHarbor(ctx, alt) {
  const sky = ctx.createLinearGradient(0, 0, 0, 310);
  sky.addColorStop(0, "#8fd8ef");
  sky.addColorStop(0.55, "#cdeffd");
  sky.addColorStop(1, "#ffe8c2");
  rect(ctx, 0, 0, STAGE_W, 312, sky);

  // Sun with a soft halo, top right.
  circle(ctx, 508, 74, 52, "rgba(255,214,110,.35)");
  circle(ctx, 508, 74, 36, "#ffd166");
  circle(ctx, 496, 62, 10, "#ffe29a");

  cloud(ctx, 330, 58, 0.95);
  cloud(ctx, 96, 44, 0.7);
  cloud(ctx, 452, 128, 0.62);
  if (alt) cloud(ctx, 185, 66, 0.78); // DIFFERENCE: extra cloud
  bird(ctx, 238, 104, 1);
  bird(ctx, 272, 88, 0.75);
  bird(ctx, 140, 122, 0.85);

  // Distant headland.
  poly(ctx, [[0, 300], [0, 238], [90, 214], [190, 238], [270, 300]], "#7fb69e");
  poly(ctx, [[430, 300], [520, 232], [600, 252], [600, 300]], "#6aa78d");

  // Lighthouse on its rocks.
  poly(ctx, [[28, 318], [58, 282], [112, 282], [140, 318]], "#5d6d7e");
  poly(ctx, [[52, 288], [62, 128], [102, 128], [112, 288]], "#ffffff");
  poly(ctx, [[58, 238], [106, 238], [109, 268], [55, 268]], "#ff6b5e");
  if (!alt) poly(ctx, [[61, 162], [103, 162], [105, 192], [59, 192]], "#0e7c86");
  // DIFFERENCE: teal band above is missing in the twin.
  rect(ctx, 58, 112, 48, 18, "#173042");
  windowPane(ctx, 74, 88, 16, 22, true);
  poly(ctx, [[52, 90], [82, 62], [112, 90]], "#ff6b5e");
  circle(ctx, 82, 58, 5, "#173042");
  windowPane(ctx, 74, 204, 15, 20, false);

  // Cottages along the quay.
  const cottage = (x, wall, roof, litA, litB) => {
    rect(ctx, x, 238, 74, 66, wall);
    poly(ctx, [[x - 7, 240], [x + 37, 202], [x + 81, 240]], roof);
    rect(ctx, x + 52, 208, 11, 24, "#9c6644");
    windowPane(ctx, x + 10, 254, 16, 20, litA);
    windowPane(ctx, x + 46, 254, 16, 20, litB);
    roundRect(ctx, x + 29, 270, 17, 34, 7, "#6b4226");
    circle(ctx, x + 42, 288, 2.4, "#ffd166");
  };
  cottage(168, "#fff3d6", "#e76f51", true, false);
  cottage(252, "#ffe0d6", "#0e7c86", !alt, true); // DIFFERENCE: left window dark in twin (x~262)
  cottage(336, "#e3f2fd", "#7c5cbf", false, true);

  // Sea.
  const sea = ctx.createLinearGradient(0, 304, 0, STAGE_H);
  sea.addColorStop(0, "#2ec4b6");
  sea.addColorStop(1, "#0e7c86");
  rect(ctx, 0, 304, STAGE_W, STAGE_H - 304, sea);
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  const waves = [
    [36, 344, 44], [210, 332, 36], [300, 356, 48], [486, 338, 40],
    [96, 402, 52], [258, 420, 44], [520, 414, 46], [420, 392, 34],
    [160, 372, 30], [552, 368, 32],
  ];
  for (const [x, y, w] of waves) {
    ctx.beginPath();
    ctx.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.62);
    ctx.stroke();
  }
  // Sun glitter path.
  for (let i = 0; i < 7; i++) {
    const y = 318 + i * 18;
    const w = 26 + i * 9;
    roundRect(ctx, 508 - w / 2 + (i % 2 ? 8 : -8), y, w, 5, 3, "rgba(255,209,102,.65)");
  }

  // The fishing boat.
  line(ctx, 432, 146, 432, 306, "#6b4226", 6); // mast
  poly(ctx, [[436, 138], [436, 158], [466, 148]], alt ? "#0e7c86" : "#ff6b5e");
  // DIFFERENCE: flag colour (marker near 436,146).
  poly(ctx, [[426, 156], [426, 296], [338, 296]], "#ffffff"); // big sail
  if (!alt) poly(ctx, [[426, 212], [426, 238], [384, 238], [402, 212]], "#ff6b5e");
  // DIFFERENCE: red sail stripe missing in the twin.
  poly(ctx, [[442, 176], [442, 296], [508, 296]], "#ffe8c2"); // small sail
  line(ctx, 432, 150, 336, 300, "rgba(23,48,66,.45)", 2);
  line(ctx, 432, 150, 512, 300, "rgba(23,48,66,.45)", 2);
  poly(ctx, [[322, 300], [528, 300], [496, 338], [356, 338]], "#b3543f"); // hull
  poly(ctx, [[322, 300], [528, 300], [518, 314], [334, 314]], "#8c3f2d");
  circle(ctx, 386, 322, 7, "#ffd166");
  circle(ctx, 426, 322, 7, "#ffd166");
  circle(ctx, 466, 322, 7, "#ffd166");
  ellipse(ctx, 426, 348, 96, 10, "rgba(255,255,255,.35)");

  // Small rowboat, left.
  poly(ctx, [[196, 352], [282, 352], [262, 374], [214, 374]], "#0e7c86");
  rect(ctx, 222, 340, 34, 12, "#9c6644");
  line(ctx, 252, 346, 292, 372, "#6b4226", 4);

  // Dock planks in the foreground.
  poly(ctx, [[0, 450], [0, 398], [300, 398], [340, 450]], "#a9744f");
  for (let i = 0; i < 6; i++) line(ctx, 0, 406 + i * 8, 306 + i * 6, 406 + i * 8, "rgba(107,66,38,.55)", 2.5);
  rect(ctx, 24, 384, 12, 34, "#6b4226");
  rect(ctx, 272, 384, 12, 34, "#6b4226");
  // Barrels and a crate.
  const barrel = (x, y) => {
    roundRect(ctx, x, y, 34, 44, 9, "#b07d4f");
    line(ctx, x + 2, y + 12, x + 32, y + 12, "#6b4226", 4);
    line(ctx, x + 2, y + 32, x + 32, y + 32, "#6b4226", 4);
  };
  barrel(66, 362);
  barrel(104, 370);
  rect(ctx, 216, 366, 42, 42, "#c98f57");
  line(ctx, 216, 366, 258, 408, "#8c5a33", 4);
  line(ctx, 258, 366, 216, 408, "#8c5a33", 4);
  circle(ctx, 228, 358, 9, "#ff8fa3");
  circle(ctx, 244, 356, 9, "#ffd166");
  circle(ctx, 236, 346, 9, "#7fd8cf");

  cat(ctx, 158, 378, alt ? "#8d99ae" : "#f4a259", alt ? "#5d6d7e" : "#bc6c25");
  // DIFFERENCE: orange cat in the original, grey in the twin.
}

// ---- Scene 2: Market Lane ----------------------------------------------------

function drawMarket(ctx, alt) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#aee7ff");
  sky.addColorStop(1, "#fff1cf");
  rect(ctx, 0, 0, STAGE_W, STAGE_H, sky);
  circle(ctx, 548, 56, 30, "#ffd166");
  cloud(ctx, 92, 52, 0.8);
  cloud(ctx, 430, 44, 0.65);
  bird(ctx, 190, 66, 0.9);
  bird(ctx, 226, 52, 0.7);

  // Back row of tall houses.
  const house = (x, w, top, wall, roof) => {
    rect(ctx, x, top, w, 330 - top, wall);
    poly(ctx, [[x - 6, top + 4], [x + w / 2, top - 34], [x + w + 6, top + 4]], roof);
  };
  house(8, 104, 128, "#ffe5d9", "#e76f51");
  house(118, 96, 108, "#e3f2fd", "#4361ee");
  house(392, 96, 112, "#e8f6df", "#2a9d8f");
  house(492, 100, 132, "#fff3d6", "#9b5de5");
  windowPane(ctx, 34, 158, 20, 26, false);
  windowPane(ctx, 68, 158, 20, 26, true);
  windowPane(ctx, 140, 140, 20, 26, true);
  windowPane(ctx, 172, 140, 20, 26, false);
  windowPane(ctx, 416, 144, 20, 26, false);
  windowPane(ctx, 448, 144, 20, 26, true);
  windowPane(ctx, 552, 162, 20, 26, true);

  // Shuttered window on the right house. DIFFERENCE: shutters shut in twin.
  windowPane(ctx, 506, 210, 22, 28, true);
  if (alt) {
    rect(ctx, 503, 207, 14, 34, "#2a9d8f");
    rect(ctx, 519, 207, 14, 34, "#2a9d8f");
    line(ctx, 518, 207, 518, 241, "#14532d", 3);
  } else {
    rect(ctx, 486, 207, 15, 34, "#2a9d8f");
    rect(ctx, 533, 207, 15, 34, "#2a9d8f");
    for (let i = 0; i < 4; i++) {
      line(ctx, 488, 214 + i * 7, 499, 214 + i * 7, "#14532d", 2);
      line(ctx, 535, 214 + i * 7, 546, 214 + i * 7, "#14532d", 2);
    }
  }

  // Clock tower in the middle.
  rect(ctx, 258, 92, 88, 248, "#f4e3c1");
  rect(ctx, 250, 84, 104, 16, "#b3543f");
  poly(ctx, [[246, 86], [302, 26], [358, 86]], "#0e7c86");
  circle(ctx, 302, 22, 6, "#ffb703");
  circle(ctx, 302, 104 + 34, 40, "#ffffff");
  ctx.beginPath();
  ctx.arc(302, 138, 40, 0, Math.PI * 2);
  ctx.strokeStyle = "#173042";
  ctx.lineWidth = 6;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 302 + Math.sin(a) * 31, 138 - Math.cos(a) * 31, i % 3 === 0 ? 3.4 : 2, "#173042");
  }
  // Hour hand near ten in both; minute hand differs. DIFFERENCE: the time.
  line(ctx, 302, 138, 302 - 17, 138 - 13, "#173042", 6);
  if (alt) line(ctx, 302, 138, 302 + 20, 138 + 22, "#ff6b5e", 5);
  else line(ctx, 302, 138, 302 + 9, 138 - 27, "#ff6b5e", 5);
  circle(ctx, 302, 138, 5, "#173042");
  windowPane(ctx, 290, 204, 24, 34, true);
  roundRect(ctx, 284, 282, 36, 58, 16, "#6b4226");
  circle(ctx, 312, 312, 3, "#ffd166");

  // Bunting strung across the lane. DIFFERENCE: one flag missing in twin.
  const bunting = (x1, y1, x2, y2, skipIndex) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 34, x2, y2);
    ctx.strokeStyle = "rgba(23,48,66,.6)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const cols = ["#ff6b5e", "#ffb703", "#2ec4b6", "#7c5cbf", "#ff8fa3"];
    for (let i = 0; i < 7; i++) {
      if (i === skipIndex) continue;
      const t = (i + 0.5) / 7;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 34) + t * t * y2;
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 22]], cols[i % cols.length]);
    }
  };
  bunting(112, 118, 258, 128, alt ? 3 : -1); // missing flag near (205,138)
  bunting(346, 128, 492, 118, -1);

  // Lantern string on the right. DIFFERENCE: one lantern's colour.
  line(ctx, 392, 196, 592, 176, "rgba(23,48,66,.55)", 2.5);
  const lanternCols = ["#ff6b5e", "#ffb703", "#ff8fa3", "#2ec4b6", "#ffb703"];
  lanternCols.forEach((col, i) => {
    const x = 414 + i * 44;
    const y = 200 - i * 4 + (i % 2) * 8;
    line(ctx, x, y - 16, x, y - 6, "#173042", 2.5);
    const fill = alt && i === 1 ? "#0e7c86" : col; // lantern near (458, ~200)
    ellipse(ctx, x, y + 8, 13, 16, fill);
    ellipse(ctx, x, y + 8, 6, 16, "rgba(255,255,255,.35)");
    rect(ctx, x - 6, y - 9, 12, 5, "#173042");
    rect(ctx, x - 6, y + 22, 12, 5, "#173042");
  });

  // Bakery front, left. DIFFERENCE: the apostrophe in the sign.
  rect(ctx, 24, 238, 208, 104, "#fff8ea");
  roundRect(ctx, 32, 192, 192, 40, 10, "#b3543f");
  ctx.fillStyle = "#fff8ea";
  ctx.font = "900 21px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(alt ? "MIRAS BAKERY" : "MIRA'S BAKERY", 128, 221);
  windowPane(ctx, 48, 256, 44, 52, true);
  // Bread loaves in the window.
  ellipse(ctx, 62, 296, 13, 8, "#e0a458");
  ellipse(ctx, 82, 296, 13, 8, "#c98f57");
  ellipse(ctx, 72, 284, 13, 8, "#f0bc77");
  roundRect(ctx, 150, 252, 52, 90, 8, "#0e7c86");
  windowPane(ctx, 162, 262, 28, 34, false);
  circle(ctx, 194, 306, 3.4, "#ffd166");

  // Street.
  poly(ctx, [[0, 450], [0, 342], [600, 342], [600, 450]], "#e8dcc3");
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, 40 + i * 66, 372 + (i % 3) * 26, 26, 8, "rgba(160,140,105,.35)");
  }
  line(ctx, 0, 342, 600, 342, "#c9b48a", 5);

  // Market stall, left foreground, striped awning.
  // DIFFERENCE: one red stripe is white in the twin.
  rect(ctx, 52, 330, 180, 12, "#6b4226");
  rect(ctx, 60, 342, 10, 66, "#6b4226");
  rect(ctx, 214, 342, 10, 66, "#6b4226");
  for (let i = 0; i < 6; i++) {
    const stripeRed = i % 2 === 0 && !(alt && i === 2);
    poly(
      ctx,
      [[44 + i * 33, 330], [62 + i * 33, 288], [95 + i * 33, 288], [77 + i * 33, 330]],
      stripeRed ? "#ff6b5e" : "#ffffff",
    );
    circle(ctx, 60 + i * 33, 332, 9, stripeRed ? "#ff6b5e" : "#ffffff");
  }
  // Fruit piles on the stall.
  const fruitPile = (x, y, col) => {
    for (const [dx, dy] of [[-16, 0], [0, 0], [16, 0], [-8, -13], [8, -13], [0, -25]]) {
      circle(ctx, x + dx, y + dy, 10, col);
      circle(ctx, x + dx - 3, y + dy - 3, 3, "rgba(255,255,255,.5)");
    }
  };
  fruitPile(96, 322, "#ff9f1c");
  fruitPile(146, 322, "#e63946");
  fruitPile(196, 322, "#90be6d");

  // Flower stall, middle.
  rect(ctx, 268, 352, 120, 10, "#6b4226");
  rect(ctx, 276, 362, 9, 46, "#6b4226");
  rect(ctx, 372, 362, 9, 46, "#6b4226");
  const bouquet = (x, col) => {
    poly(ctx, [[x - 12, 352], [x + 12, 352], [x + 7, 324], [x - 7, 324]], "#7fb69e");
    for (const [dx, dy] of [[-10, 316], [0, 308], [10, 316], [-5, 322], [6, 322]]) {
      circle(ctx, x + dx, dy, 8, col);
      circle(ctx, x + dx, dy, 3, "#ffd166");
    }
  };
  bouquet(296, "#ff8fa3");
  bouquet(330, "#ffb703");
  bouquet(362, "#c77dff");

  // Apple crate, right. DIFFERENCE: one apple fewer in the twin.
  rect(ctx, 452, 362, 96, 52, "#c98f57");
  line(ctx, 452, 380, 548, 380, "#8c5a33", 4);
  line(ctx, 452, 398, 548, 398, "#8c5a33", 4);
  const apples = [[472, 356], [500, 352], [528, 356], [486, 338], [514, 338]];
  apples.forEach(([x, y], i) => {
    if (alt && i === 1) return;
    circle(ctx, x, y, 13, "#e63946");
    circle(ctx, x - 4, y - 4, 4, "rgba(255,255,255,.55)");
    line(ctx, x, y - 12, x + 3, y - 19, "#6b4226", 3);
    ellipse(ctx, x + 8, y - 17, 7, 3.5, "#2a9d8f", -0.5);
  });
  // Pear crate beside it.
  rect(ctx, 556, 380, 40, 34, "#b07d4f");
  circle(ctx, 568, 374, 10, "#90be6d");
  circle(ctx, 586, 374, 10, "#a7c957");

  // Potted flowers, far left. DIFFERENCE: pink blooms turn violet.
  poly(ctx, [[44, 402], [88, 402], [80, 436], [52, 436]], "#b3543f");
  rect(ctx, 40, 392, 52, 13, "#8c3f2d");
  for (const [x, y] of [[54, 382], [66, 372], [78, 382], [60, 390], [73, 390]]) {
    line(ctx, 66, 394, x, y + 4, "#2a9d8f", 3);
    circle(ctx, x, y, 8, alt ? "#9b5de5" : "#ff5d8f");
    circle(ctx, x, y, 3, "#ffd166");
  }
  ellipse(ctx, 50, 394, 10, 5, "#2a9d8f", -0.6);
  ellipse(ctx, 82, 394, 10, 5, "#2a9d8f", 0.6);

  cat(ctx, 428, 404, "#5d6d7e", "#33424f");
}

// ---- Scene 3: Observatory Night ----------------------------------------------

const STARS = [
  [36, 44], [84, 96], [128, 36], [176, 128], [214, 58], [258, 110], [300, 34],
  [352, 118], [392, 52], [438, 96], [472, 40], [548, 132], [574, 62], [64, 168],
  [150, 196], [540, 196], [412, 210], [24, 236], [578, 250], [196, 164],
];

function star(ctx, x, y, r, fill = "#fff3b0") {
  poly(ctx, [
    [x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28],
  ], fill);
}

function drawObservatory(ctx, alt) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, "#101d42");
  sky.addColorStop(0.6, "#1d3468");
  sky.addColorStop(1, "#33558f");
  rect(ctx, 0, 0, STAGE_W, STAGE_H, sky);

  for (const [x, y] of STARS) {
    circle(ctx, x, y, 2.2, "rgba(255,255,255,.9)");
  }
  star(ctx, 116, 150, 7);
  star(ctx, 366, 160, 6);
  star(ctx, 560, 104, 7);

  // Constellation, top middle. DIFFERENCE: an extra star in the twin.
  const constellation = [[292, 84], [318, 62], [348, 78], [374, 52]];
  ctx.beginPath();
  ctx.moveTo(constellation[0][0], constellation[0][1]);
  for (const [x, y] of constellation.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = "rgba(160,200,255,.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [x, y] of constellation) star(ctx, x, y, 8, "#cfe6ff");
  if (alt) star(ctx, 336, 66, 9, "#ffe29a");

  // Comet. DIFFERENCE: present in the original, gone in the twin.
  if (!alt) {
    const tail = ctx.createLinearGradient(96, 118, 168, 84);
    tail.addColorStop(0, "rgba(140,220,255,0)");
    tail.addColorStop(1, "rgba(190,240,255,.9)");
    poly(ctx, [[92, 126], [164, 76], [176, 92], [112, 132]], tail);
    circle(ctx, 166, 86, 11, "#e8fbff");
    circle(ctx, 166, 86, 6, "#ffffff");
  }

  // Moon with craters. DIFFERENCE: the big crater is filled in the twin.
  circle(ctx, 502, 82, 54, "rgba(255,243,176,.18)");
  circle(ctx, 502, 82, 40, "#fdf0c0");
  circle(ctx, 488, 66, 8, "#ecd9a0");
  circle(ctx, 520, 104, 6, "#ecd9a0");
  if (!alt) {
    circle(ctx, 512, 76, 11, "#e5cf92");
    circle(ctx, 509, 73, 7, "#d9be7c");
  }
  ellipse(ctx, 484, 96, 12, 6, "rgba(236,217,160,.7)", 0.5);

  // Ringed planet. DIFFERENCE: the ring is missing in the twin.
  if (!alt) {
    ctx.beginPath();
    ctx.ellipse(424, 156, 34, 10, -0.32, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd6a5";
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  circle(ctx, 424, 156, 19, "#c77dff");
  ellipse(ctx, 417, 149, 8, 5, "rgba(255,255,255,.45)", -0.5);
  poly(ctx, [[408, 164], [442, 148], [446, 156], [412, 172]], "rgba(155,93,229,.55)");
  if (!alt) {
    ctx.beginPath();
    ctx.ellipse(424, 156, 34, 10, -0.32, Math.PI * 0.05, Math.PI * 0.95);
    ctx.strokeStyle = "#ffe5c2";
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  // Snowy hills.
  poly(ctx, [[0, 360], [0, 286], [120, 252], [260, 292], [380, 262], [600, 310], [600, 360]], "#274b73");
  poly(ctx, [[0, 450], [0, 348], [180, 322], [360, 352], [600, 330], [600, 450]], "#dceefb");
  ellipse(ctx, 120, 392, 150, 26, "rgba(255,255,255,.65)");
  ellipse(ctx, 470, 410, 170, 30, "rgba(255,255,255,.55)");

  // Observatory building and dome.
  rect(ctx, 176, 286, 168, 96, "#f2e7d5");
  rect(ctx, 176, 286, 168, 14, "#d9c8a9");
  for (let i = 0; i < 5; i++) rect(ctx, 188 + i * 32, 306, 4, 76, "rgba(160,140,105,.4)");
  ctx.beginPath();
  ctx.arc(260, 288, 86, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = "#7fb3d5";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(260, 288, 86, Math.PI, 0);
  ctx.strokeStyle = "#4a7ca5";
  ctx.lineWidth = 5;
  ctx.stroke();
  for (const a of [0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8]) {
    line(ctx, 260, 288, 260 + Math.cos(Math.PI + a) * -86, 288 - Math.sin(a) * 86, "rgba(74,124,165,.45)", 3);
  }
  // Dome slit and telescope. DIFFERENCE: the telescope's angle.
  const aim = alt ? -0.32 : -0.78;
  const tx = 260 + Math.cos(aim) * 66;
  const ty = 252 + Math.sin(aim) * 66;
  line(ctx, 260, 262, tx, ty, "#173042", 17);
  line(ctx, 260, 262, tx, ty, "#ffb703", 11);
  circle(ctx, tx, ty, 10, "#173042");
  circle(ctx, tx, ty, 5.5, "#aee7ff");
  circle(ctx, 260, 262, 13, "#173042");
  line(ctx, 260, 262, 238, 292, "#173042", 6);
  line(ctx, 260, 262, 282, 292, "#173042", 6);
  rect(ctx, 168, 280, 184, 12, "#4a7ca5");
  // Door and windows. DIFFERENCE: the left window goes dark in the twin.
  roundRect(ctx, 296, 324, 34, 58, 14, "#6b4226");
  circle(ctx, 322, 354, 3, "#ffd166");
  windowPane(ctx, 196, 318, 24, 30, !alt);
  windowPane(ctx, 240, 318, 24, 30, true);
  ellipse(ctx, 260, 388, 110, 12, "rgba(160,190,220,.5)");

  // Pines framing the scene.
  pine(ctx, 44, 372, 1.25, "#0d3b2e", "#14532d");
  pine(ctx, 548, 366, 1.35, "#0d3b2e", "#14532d");
  pine(ctx, 500, 348, 0.9, "#0d3b2e", "#175c36");
  pine(ctx, 128, 352, 0.85, "#0d3b2e", "#175c36");
  // Snow caps.
  poly(ctx, [[44, 252], [30, 278], [58, 278]], "#ffffff");
  poly(ctx, [[548, 240], [532, 268], [564, 268]], "#ffffff");

  // Owl on a branch. DIFFERENCE: eyes open vs shut.
  line(ctx, 58, 330, 140, 318, "#6b4226", 8);
  line(ctx, 104, 324, 126, 306, "#6b4226", 5);
  ellipse(ctx, 98, 302, 19, 24, "#9c6644");
  ellipse(ctx, 98, 308, 12, 16, "#e8d3ae");
  poly(ctx, [[82, 284], [86, 268], [94, 282]], "#7c4a2d");
  poly(ctx, [[114, 284], [110, 268], [102, 282]], "#7c4a2d");
  circle(ctx, 90, 294, 8, "#ffffff");
  circle(ctx, 106, 294, 8, "#ffffff");
  if (alt) {
    line(ctx, 84, 294, 96, 294, "#173042", 3);
    line(ctx, 100, 294, 112, 294, "#173042", 3);
  } else {
    circle(ctx, 90, 294, 4, "#173042");
    circle(ctx, 106, 294, 4, "#173042");
    circle(ctx, 91.5, 292.5, 1.4, "#ffffff");
    circle(ctx, 107.5, 292.5, 1.4, "#ffffff");
  }
  poly(ctx, [[94, 302], [102, 302], [98, 308]], "#ffb703");
  ellipse(ctx, 80, 304, 7, 15, "#7c4a2d", 0.35);
  ellipse(ctx, 116, 304, 7, 15, "#7c4a2d", -0.35);
  line(ctx, 90, 326, 90, 332, "#ffb703", 3.5);
  line(ctx, 106, 326, 106, 332, "#ffb703", 3.5);

  // Path of stepping stones and lanterns.
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 330 + i * 34, 392 + (i % 2) * 16, 20, 8, "#b8cfe0");
  }
  const pathLantern = (x, y, col) => {
    line(ctx, x, y, x, y - 44, "#173042", 5);
    circle(ctx, x, y - 56, 17, "rgba(255,209,102,.28)");
    roundRect(ctx, x - 11, y - 70, 22, 28, 6, col);
    rect(ctx, x - 13, y - 74, 26, 6, "#173042");
    rect(ctx, x - 13, y - 44, 26, 5, "#173042");
    circle(ctx, x, y - 56, 5, "#fff8ea");
  };
  pathLantern(384, 436, alt ? "#0e7c86" : "#ffb703"); // DIFFERENCE: lantern colour
  pathLantern(468, 428, "#ffb703");

  // Fox in the snow. DIFFERENCE: white tail-tip missing in the twin.
  ellipse(ctx, 500, 404, 34, 19, "#e76f51");
  circle(ctx, 534, 388, 16, "#e76f51");
  poly(ctx, [[524, 378], [522, 360], [534, 372]], "#e76f51");
  poly(ctx, [[540, 376], [546, 360], [550, 376]], "#e76f51");
  poly(ctx, [[526, 376], [525, 366], [532, 373]], "#173042");
  ellipse(ctx, 544, 396, 11, 8, "#fff3e0");
  circle(ctx, 552, 392, 3.4, "#173042");
  circle(ctx, 536, 386, 2.6, "#173042");
  ellipse(ctx, 504, 412, 20, 10, "#fff3e0");
  rect(ctx, 482, 414, 8, 18, "#c7513a");
  rect(ctx, 516, 414, 8, 18, "#c7513a");
  ellipse(ctx, 482, 434, 9, 4.5, "#173042");
  ellipse(ctx, 516, 434, 9, 4.5, "#173042");
  // Big curled tail.
  ctx.beginPath();
  ctx.arc(468, 398, 24, Math.PI * 0.7, Math.PI * 1.95);
  ctx.strokeStyle = "#e76f51";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.stroke();
  if (!alt) circle(ctx, 450, 382, 10, "#ffffff");
  ellipse(ctx, 500, 440, 52, 7, "rgba(160,190,220,.55)");
}
