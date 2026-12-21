const TOTAL_LEVELS = 30;
const MAX_FAILS = 5;
const W = 800;
const H = 360;
const FLOOR_Y = H - 46;
const CEIL_Y = 34;
const BASE_W = 22;
const BASE_H = 30;

const PACKED_META = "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";
let decodedMeta = null;

function getMeta() {
  if (decodedMeta) return decodedMeta;
  const bin = atob(PACKED_META);
  const chars = new Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    chars[i] = String.fromCharCode(bin.charCodeAt(i) ^ ((73 + i * 17) & 255));
  }
  decodedMeta = JSON.parse(chars.join(""));
  return decodedMeta;
}

function pairAt(idx) {
  const m = getMeta();
  const safe = Math.max(0, Math.min(TOTAL_LEVELS - 1, idx));
  return m.pairs[safe] || m.pairs[0];
}

function tierOf(lvl) {
  if (lvl <= 10) {
    return {
      label: "Easy", upper: "EASY", color: "#4ade80", bg: "rgba(22, 101, 52, 0.8)", border: "#4ade80",
      skyTop: "#091322", skyBot: "#0f2035", barCol: "rgba(148, 163, 184, 0.1)", wireCol: "rgba(74, 222, 128, 0.16)",
      ground: "#d97706", groundTop: "#fbbf24"
    };
  }
  if (lvl <= 20) {
    return {
      label: "Normal", upper: "NORMAL", color: "#facc15", bg: "rgba(133, 77, 14, 0.82)", border: "#facc15",
      skyTop: "#1a110d", skyBot: "#281811", barCol: "rgba(251, 191, 36, 0.09)", wireCol: "rgba(250, 204, 21, 0.16)",
      ground: "#b45309", groundTop: "#f59e0b"
    };
  }
  return {
    label: "Difficult", upper: "DIFFICULT", color: "#fb7185", bg: "rgba(136, 19, 55, 0.84)", border: "#fb7185",
    skyTop: "#190814", skyBot: "#290c1d", barCol: "rgba(244, 63, 94, 0.11)", wireCol: "rgba(251, 113, 133, 0.2)",
    ground: "#9f1239", groundTop: "#fb7185"
  };
}

function trickLine(idx, cleared) {
  if (!cleared) return teaserFor(idx);
  const m = getMeta();
  const pair = pairAt(idx);
  return `${m.names[pair[0]]} + ${m.names[pair[1]]}`;
}

function teaserFor(idx) {
  const m = getMeta();
  const pair = pairAt(idx);
  return `${m.teasers[pair[0]]} ${m.teasers[pair[1]]}`;
}

function watchOutFor(lvl, cleared) {
  const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, lvl - 1));
  if (!cleared) return `Cage hint: ${teaserFor(idx)}`;
  const m = getMeta();
  const pair = pairAt(idx);
  return `Watch out: ${m.tips[pair[0]]} & ${m.tips[pair[1]]}.`;
}

function getRevealedTricks(idx, cleared) {
  if (!cleared) return null;
  const m = getMeta();
  const pair = pairAt(idx);
  return [
    { name: m.names[pair[0]], tip: m.tips[pair[0]] },
    { name: m.names[pair[1]], tip: m.tips[pair[1]] }
  ];
}

function makeChunk(x, y, w, h, opts = {}) {
  return {
    x: Math.round(x), origX: Math.round(x), y: Math.round(y), origY: Math.round(y),
    w: Math.round(w), h: Math.round(h), dx: 0,
    isGround: !!opts.isGround, breakable: !!opts.breakable, fakeFloor: !!opts.fakeFloor,
    icy: !!opts.icy, solidBlock: !!opts.solidBlock, splitDx: opts.splitDx || 0,
    disappear: !!opts.disappear, cycleLen: opts.cycleLen || 156, solidLen: opts.solidLen || 96,
    stepPhase: opts.stepPhase || 0, gone: false, warnBlink: false,
    stairDir: opts.stairDir || null, state: "solid", breakDelay: opts.breakDelay || 22,
    timer: 0, fallVy: 0, respawnTimer: 0, respawnDelay: opts.respawnDelay || 155,
    moveAmp: opts.moveAmp || 0, moveSpd: opts.moveSpd || 0, phase: opts.phase || 0
  };
}

function makePushBlock(x, y, size) {
  const s = size || 30;
  return { x: Math.round(x), origX: Math.round(x), y: Math.round(y), origY: Math.round(y), w: s, h: s, vy: 0, grounded: false, respawnTimer: 0 };
}
function makeButton(x, y) { return { x: Math.round(x), y: Math.round(y), w: 36, h: 12, pressed: false }; }
function makeSawH(x, y, r, vx, minX, maxX) { return { kind: "H", x, y, r, vx, vy: 0, minX, maxX, minY: y, maxY: y, a: 0 }; }
function makeSawV(x, y, r, vy, minY, maxY) { return { kind: "V", x, y, r, vx: 0, vy, minX: x, maxX: x, minY, maxY, a: 0 }; }
function makeDoor(x, y, stops) {
  return { x: Math.round(x), y: Math.round(y), w: 34, h: 52, targetX: Math.round(x), targetY: Math.round(y), stops: stops || [], stopIdx: 0, cd: 0 };
}
function makeCrusher(x, origY, w, h, maxY) {
  return { x: Math.round(x), origY: Math.round(origY), y: Math.round(origY), w: Math.round(w), h: Math.round(h), maxY: Math.round(maxY), state: "idle", timer: 0 };
}
function makeSpring(x, y, power) {
  return { x: Math.round(x), y: Math.round(y), w: 34, h: 12, power: power || -15.4, bounceAnim: 0 };
}
function makeAccelSaw(x, y, r, launchDir, maxVx) {
  return { x: Math.round(x), origX: Math.round(x), y: Math.round(y), r: r || 13, launchDir: launchDir || -1, dir: launchDir || -1, vx: 0, accel: 0.42, maxVx: maxVx || 9.2, state: "idle", respawnTimer: 0, a: 0 };
}
function makeSpike(x, y, w, h, dir) {
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), dir: dir || "DOWN" };
}
function clampDoorX(plat, rawX) { return Math.round(Math.max(plat.x + 8, Math.min(plat.x + plat.w - 42, rawX))); }

function buildStage(idx) {
  const lvl = idx + 1;
  const tier = tierOf(lvl);
  const tricks = pairAt(idx);
  const has = (t) => tricks.indexOf(t) !== -1;

  const plats = [], haz = [], fakeDoors = [], hiddenSpikes = [], coinBombs = [];
  const spikeBalls = [], portals = [], sizeZones = [];
  const gravZones = [], ruleZones = [], pushBlocks = [], buttons = [];
  const flipZones = [], crushers = [], springs = [], accelSaws = [], glitchZones = [], staticSpikes = [];

  let spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 };
  let cloneSpawn = null;
  let cloneDoor = null;
  let door = makeDoor(W - 64, FLOOR_Y - 52, []);
  let exitPlat = null, midPlat = null, startPlat = null;
  let flowDir = "RIGHT";
  let jetpack = false;
  let autoRunner = false;
  const hasWrap = has("SCREEN_WRAP");
  const isPushStage = has("CRATE_PUSH");
  const isGravStage = has("GRAVITY_FLIP");

  // ================= DIFFICULT TIER: LEVELS 21 - 30 (ALL 15 TRICKS) =================
  if (lvl === 21) {
    // 1. Delayed Floor Collapses (including mid-jump splitting gaps) + 2. Proximity Floor & Wall Spikes
    startPlat = makeChunk(0, FLOOR_Y, 118, 46, { isGround: true });
    midPlat = makeChunk(345, FLOOR_Y - 12, 96, 58, { isGround: true });
    const wallPillar = makeChunk(478, FLOOR_Y - 82, 26, 82, { isGround: true, solidBlock: true });
    exitPlat = makeChunk(625, FLOOR_Y, 175, 46, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(118, FLOOR_Y, 82, 46, { isGround: true, fakeFloor: true, breakDelay: 12, respawnDelay: 125, splitDx: -1.1 }),
      makeChunk(200, FLOOR_Y, 88, 46, { isGround: true, fakeFloor: true, breakDelay: 10, respawnDelay: 125, splitDx: 1.4 }),
      midPlat,
      wallPillar,
      makeChunk(504, FLOOR_Y - 22, 92, 24, { fakeFloor: true, breakDelay: 11, respawnDelay: 125, splitDx: 1.2 }),
      exitPlat
    );
    hiddenSpikes.push(
      { x: 145, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false },
      { x: 374, y: FLOOR_Y - 12, w: 38, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false },
      { x: 478, y: FLOOR_Y - 56, w: 20, h: 32, dir: "LEFT", trigDist: 64, rise: 0, active: false },
      { x: 656, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 74, rise: 0, active: false }
    );
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 22) {
    // 3. Accelerating Buzzsaws + 4. Ceiling Crushes
    startPlat = makeChunk(0, FLOOR_Y, 440, 46, { isGround: true });
    exitPlat = makeChunk(518, FLOOR_Y, 282, 46, { isGround: true });
    plats.push(startPlat, exitPlat);
    crushers.push(
      makeCrusher(160, CEIL_Y, 88, 44, FLOOR_Y),
      makeCrusher(548, CEIL_Y, 86, 44, FLOOR_Y)
    );
    accelSaws.push(
      makeAccelSaw(345, FLOOR_Y - 14, 13, -1, 9.2),
      makeAccelSaw(684, FLOOR_Y - 14, 13, -1, 9.8)
    );
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 23) {
    // 5. Over-Charged Springs + 6. Running Exit Doors (slides back & dips toward pit)
    startPlat = makeChunk(0, FLOOR_Y, 175, 46, { isGround: true });
    const wall = makeChunk(205, FLOOR_Y - 126, 44, 172, { isGround: true, solidBlock: true });
    midPlat = makeChunk(249, FLOOR_Y - 110, 175, 26, { isGround: true });
    exitPlat = makeChunk(555, FLOOR_Y - 68, 245, 114, { isGround: true });
    plats.push(startPlat, wall, midPlat, exitPlat);
    springs.push(
      makeSpring(126, FLOOR_Y - 12, -15.6),
      makeSpring(380, FLOOR_Y - 110 - 12, -15.2)
    );
    staticSpikes.push(
      makeSpike(110, CEIL_Y, 115, 22, "DOWN"),
      makeSpike(365, CEIL_Y, 140, 22, "DOWN")
    );
    door = makeDoor(600, FLOOR_Y - 68 - 52, [
      { x: 742, y: FLOOR_Y - 68 - 52 },
      { x: 525, y: FLOOR_Y - 26, autoNext: true },
      { x: 746, y: FLOOR_Y - 68 - 52 }
    ]);
  } else if (lvl === 24) {
    // 7. Ice & Slippery Momentum + 8. Mid-Jump Reversed Controls
    startPlat = makeChunk(0, FLOOR_Y, 102, 46, { isGround: true });
    const ice1 = makeChunk(102, FLOOR_Y, 196, 46, { isGround: true, icy: true });
    midPlat = makeChunk(386, FLOOR_Y - 20, 158, 28, { isGround: true, icy: true });
    exitPlat = makeChunk(624, FLOOR_Y - 20, 176, 66, { isGround: true, icy: true });
    plats.push(startPlat, ice1, midPlat, exitPlat);
    flipZones.push({ x: 318, y: 150, w: 46, h: 165, fired: false });
    hiddenSpikes.push(
      { x: 446, y: FLOOR_Y - 20, w: 36, h: 20, dir: "UP", trigDist: 74, rise: 0, active: false },
      { x: 660, y: FLOOR_Y - 20, w: 34, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false }
    );
    haz.push(makeSawV(584, 180, 11, 3.2, 95, 290));
    door = makeDoor(744, FLOOR_Y - 20 - 52, []);
  } else if (lvl === 25) {
    // 9. Sudden Gravity Flips (subtle trigger) + 10. Shrinking & Growing Hitboxes
    startPlat = makeChunk(0, FLOOR_Y, 180, 46, { isGround: true });
    const ceilRun = makeChunk(105, CEIL_Y, 375, 18, { isGround: true });
    const lowBridge = makeChunk(415, FLOOR_Y, 385, 46, { isGround: true });
    const lowTunnelBeam = makeChunk(588, FLOOR_Y - 46, 86, 20, { isGround: true, solidBlock: true });
    plats.push(startPlat, ceilRun, lowBridge, lowTunnelBeam);
    // Subtle invisible-ish gravity triggers
    gravZones.push(
      { x: 132, y: FLOOR_Y - 82, w: 42, h: 82, targetGrav: -1, cd: 0, subtle: true },
      { x: 428, y: CEIL_Y + 18, w: 48, h: 84, targetGrav: 1, cd: 0, subtle: true }
    );
    staticSpikes.push(
      makeSpike(260, CEIL_Y + 18, 44, 18, "DOWN"),
      makeSpike(588, FLOOR_Y - 46 - 18, 86, 18, "UP")
    );
    sizeZones.push(
      { x: 188, y: CEIL_Y + 18, w: 38, h: 74, targetScale: 1.36, label: "GIANT" },
      { x: 505, y: FLOOR_Y - 76, w: 38, h: 76, targetScale: 0.62, label: "TINY" }
    );
    haz.push(makeSawH(335, 190, 12, 3.8, 175, 515));
    door = makeDoor(742, FLOOR_Y - 52, []);
  } else if (lvl === 26) {
    // 11. Clone Doors (synced twin moving on parallel deck) + Proximity Spikes
    const b1 = makeChunk(0, FLOOR_Y, 224, 46, { isGround: true });
    const b2 = makeChunk(296, FLOOR_Y, 214, 46, { isGround: true });
    const b3 = makeChunk(582, FLOOR_Y, 218, 46, { isGround: true });
    const t1 = makeChunk(0, 172, 238, 22, { isGround: true });
    const t2 = makeChunk(310, 172, 200, 22, { isGround: true });
    const t3 = makeChunk(582, 172, 218, 22, { isGround: true });
    plats.push(b1, b2, b3, t1, t2, t3);
    spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 };
    cloneSpawn = { x: 34, y: 172 - BASE_H - 2 };
    cloneDoor = { x: 738, y: 172 - 52, w: 34, h: 52 };
    hiddenSpikes.push(
      { x: 140, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false },
      { x: 392, y: 172, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false },
      { x: 646, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false }
    );
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 27) {
    // 12. Jetpack Fuel & Drift + Accelerating Buzzsaws
    jetpack = true;
    startPlat = makeChunk(0, FLOOR_Y, 122, 46, { isGround: true });
    midPlat = makeChunk(356, 236, 94, 24, { isGround: true });
    exitPlat = makeChunk(676, FLOOR_Y - 36, 124, 82, { isGround: true });
    plats.push(startPlat, midPlat, exitPlat);
    staticSpikes.push(
      makeSpike(145, CEIL_Y, 175, 22, "DOWN"),
      makeSpike(465, CEIL_Y, 185, 22, "DOWN")
    );
    accelSaws.push(
      makeAccelSaw(240, 220, 13, -1, 8.6),
      makeAccelSaw(556, 175, 13, -1, 9.2),
      makeAccelSaw(620, 265, 13, -1, 8.8)
    );
    door = makeDoor(740, FLOOR_Y - 36 - 52, []);
  } else if (lvl === 28) {
    // 13. Glitch & Fake-Crash Screens + Delayed Floor Collapses
    startPlat = makeChunk(0, FLOOR_Y, 118, 46, { isGround: true });
    exitPlat = makeChunk(664, FLOOR_Y - 22, 136, 68, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(148, FLOOR_Y - 10, 88, 24, { fakeFloor: true, breakDelay: 12, respawnDelay: 130, splitDx: -0.9 }),
      makeChunk(276, FLOOR_Y - 24, 92, 24, { fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 1.0 }),
      makeChunk(404, FLOOR_Y - 12, 92, 24, { disappear: true, cycleLen: 138, solidLen: 88, stepPhase: 14 }),
      makeChunk(532, FLOOR_Y - 24, 92, 24, { fakeFloor: true, breakDelay: 10, respawnDelay: 130, splitDx: 1.1 }),
      exitPlat
    );
    glitchZones.push(
      { x: 225, y: 120, w: 46, h: 210, fired: false },
      { x: 488, y: 120, w: 46, h: 210, fired: false }
    );
    haz.push(makeSawH(400, 195, 12, 4.4, 165, 635));
    door = makeDoor(740, FLOOR_Y - 22 - 52, []);
  } else if (lvl === 29) {
    // 14. Auto-Runner Segment + Over-Charged Springs + Ice + Vanishing Rhythm
    autoRunner = true;
    startPlat = makeChunk(0, FLOOR_Y, 152, 46, { isGround: true });
    const p2 = makeChunk(220, FLOOR_Y, 148, 46, { isGround: true, icy: true, fakeFloor: true, breakDelay: 22, respawnDelay: 120 });
    const hurdle = makeChunk(402, FLOOR_Y - 88, 30, 134, { isGround: true, solidBlock: true });
    const p3 = makeChunk(458, FLOOR_Y - 46, 124, 24, { breakable: true, stairDir: "H", breakDelay: 16, respawnDelay: 125 });
    exitPlat = makeChunk(642, FLOOR_Y - 46, 158, 92, { isGround: true });
    plats.push(startPlat, p2, hurdle, p3, exitPlat);
    springs.push(makeSpring(326, FLOOR_Y - 12, -15.0));
    staticSpikes.push(
      makeSpike(365, CEIL_Y, 96, 22, "DOWN"),
      makeSpike(402, FLOOR_Y - 88 - 18, 30, 18, "UP")
    );
    hiddenSpikes.push({ x: 682, y: FLOOR_Y - 46, w: 34, h: 20, dir: "UP", trigDist: 86, rise: 0, active: false });
    door = makeDoor(750, FLOOR_Y - 46 - 52, []);
  } else if (lvl === 30) {
    // 15. FINAL BOSS GAUNTLET: Delayed Collapse + Ceiling Crushers + Mid-Jump Flip + Accel Saw + Glitch + Spring + Running Door
    startPlat = makeChunk(0, FLOOR_Y, 108, 46, { isGround: true });
    const midRun = makeChunk(196, FLOOR_Y, 178, 46, { isGround: true });
    const flipDeck = makeChunk(436, FLOOR_Y - 12, 146, 58, { isGround: true, icy: true });
    exitPlat = makeChunk(612, FLOOR_Y - 74, 188, 120, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(108, FLOOR_Y, 88, 46, { isGround: true, fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 1.0 }),
      midRun,
      flipDeck,
      exitPlat
    );
    crushers.push(
      makeCrusher(244, CEIL_Y, 76, 44, FLOOR_Y),
      makeCrusher(650, CEIL_Y, 64, 42, FLOOR_Y - 74)
    );
    flipZones.push({ x: 386, y: 145, w: 42, h: 170, fired: false });
    accelSaws.push(makeAccelSaw(516, FLOOR_Y - 26, 12, -1, 9.5));
    glitchZones.push({ x: 544, y: 100, w: 38, h: 220, fired: false });
    springs.push(makeSpring(546, FLOOR_Y - 12 - 12, -14.8));
    staticSpikes.push(makeSpike(525, CEIL_Y, 100, 20, "DOWN"));
    door = makeDoor(622, FLOOR_Y - 74 - 52, [
      { x: 748, y: FLOOR_Y - 74 - 52 },
      { x: 590, y: FLOOR_Y - 30, autoNext: true },
      { x: 750, y: FLOOR_Y - 74 - 52 }
    ]);
  } else {
    // ================= EASY (1-10) & NORMAL (11-20) PRESERVED =================
    let breakDelay = 24, bw = 92, spd = 2.6, respawnDelay = 155;
    let moveAmp = 0, moveSpd = 0, fakeDelay = 15, bombFuse = 30, spikeTrig = 78;
    let cycleLen = 160, solidLen = 104;

    if (lvl <= 10) {
      const t = Math.max(0, (lvl - 1) / 9);
      breakDelay = Math.round(24 - t * 8); bw = Math.round(96 - t * 14);
      spd = 2.5 + t * 1.1; fakeDelay = Math.round(18 - t * 5);
      bombFuse = Math.round(34 - t * 6); spikeTrig = 72;
    } else {
      const t = (lvl - 11) / 9;
      breakDelay = Math.round(15 - t * 5); bw = Math.round(80 - t * 8);
      spd = 3.7 + t * 1.1; respawnDelay = 170;
      moveAmp = 16 + Math.round(t * 10); moveSpd = 0.032 + t * 0.016;
      fakeDelay = Math.round(12 - t * 4); bombFuse = Math.round(26 - t * 5);
      spikeTrig = 84; cycleLen = 142; solidLen = 88;
    }

    if (lvl === 1) {
      startPlat = makeChunk(0, FLOOR_Y, 250, 46, { isGround: true });
      const fake = makeChunk(250, FLOOR_Y, 92, 46, { isGround: true, fakeFloor: true, breakDelay: 18, respawnDelay: 130 });
      exitPlat = makeChunk(342, FLOOR_Y, W - 342, 46, { isGround: true });
      plats.push(startPlat, fake, exitPlat);
      door = makeDoor(590, FLOOR_Y - 52, [{ x: 718, y: FLOOR_Y - 52 }]);
    } else if (lvl === 2) {
      startPlat = makeChunk(0, FLOOR_Y, W, 46, { isGround: true });
      midPlat = makeChunk(295, FLOOR_Y - 56, 150, 24);
      exitPlat = startPlat;
      plats.push(startPlat, midPlat);
      door = makeDoor(718, FLOOR_Y - 52, []);
      fakeDoors.push({ x: 353, y: FLOOR_Y - 56 - 52, w: 34, h: 52, popped: false, lethal: false });
      hiddenSpikes.push(
        { x: 196, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false },
        { x: 545, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false }
      );
    } else if (lvl === 3) {
      startPlat = makeChunk(0, FLOOR_Y, 108, 46, { isGround: true });
      exitPlat = makeChunk(W - 148, FLOOR_Y, 148, 46, { isGround: true });
      plats.push(
        startPlat,
        makeChunk(140, FLOOR_Y - 16, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0 }),
        makeChunk(268, FLOOR_Y - 36, bw, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay }),
        makeChunk(398, FLOOR_Y - 18, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 78, moveAmp: 14, moveSpd: 0.025, phase: 0.5 }),
        makeChunk(528, FLOOR_Y - 36, 86, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }),
        exitPlat
      );
      door = makeDoor(W - 64, FLOOR_Y - 52, []);
    } else if (lvl === 4) {
      startPlat = makeChunk(0, FLOOR_Y, 134, 46, { isGround: true });
      const exitY = FLOOR_Y - 190;
      exitPlat = makeChunk(W - 210, exitY, 210, 26, { isGround: true });
      plats.push(
        startPlat,
        makeChunk(174, FLOOR_Y - 48, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0 }),
        makeChunk(330, FLOOR_Y - 98, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
        makeChunk(188, FLOOR_Y - 146, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 68 }),
        makeChunk(370, exitY, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
        exitPlat
      );
      door = makeDoor(W - 64, exitY - 52, []);
      hiddenSpikes.push(
        { x: W - 165, y: exitY, w: 36, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false },
        { x: 74, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false }
      );
    } else if (lvl === 5) {
      startPlat = makeChunk(0, FLOOR_Y, 96, 46, { isGround: true });
      midPlat = makeChunk(386, FLOOR_Y - 30, 90, 26, { isGround: true });
      const exitY = FLOOR_Y - 188;
      exitPlat = makeChunk(W - 126, exitY, 126, 26, { isGround: true });
      plats.push(
        startPlat,
        makeChunk(122, FLOOR_Y - 16, bw, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay }),
        makeChunk(256, FLOOR_Y - 30, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }),
        midPlat,
        makeChunk(508, FLOOR_Y - 80, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
        makeChunk(380, FLOOR_Y - 134, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
        makeChunk(524, exitY, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
        exitPlat
      );
      door = makeDoor(W - 60, exitY - 52, []);
      spikeBalls.push({ anchorX: 430, anchorY: 16, len: 185, angle: 0, amp: 0.72, spd: 0.04, r: 12, x: 430, y: 201 });
    } else if (isPushStage) {
      startPlat = makeChunk(0, FLOOR_Y, 560, 46, { isGround: true });
      const exitY = FLOOR_Y - 118;
      exitPlat = makeChunk(560, exitY, 240, 164, { isGround: true });
      plats.push(startPlat, exitPlat);
      spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 };
      pushBlocks.push(makePushBlock(302, FLOOR_Y - 30, 30));
      door = makeDoor(718, exitY - 52, []);
      haz.push(makeSawV(415, 220, 11, spd * 0.58, 128, FLOOR_Y - 14));
      if (lvl >= 20) haz.push(makeSawH(495, exitY - 14, 11, spd * 0.85, 575, 700));
      if (has("HIDDEN_SPIKES")) {
        hiddenSpikes.push(
          { x: 230, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false },
          { x: 612, y: exitY, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false }
        );
      }
      if (has("SIZE_SHIFT")) sizeZones.push({ x: 196, y: FLOOR_Y - 72, w: 36, h: 72, targetScale: 0.65, label: "TINY" });
    } else if (isGravStage) {
      startPlat = makeChunk(0, FLOOR_Y, 195, 46, { isGround: true });
      const ceilL = makeChunk(110, CEIL_Y, 260, 18, { isGround: true });
      const midCeil = has("FAKE_FLOOR")
        ? makeChunk(392, CEIL_Y, 84, 18, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay })
        : makeChunk(392, CEIL_Y, bw, 18, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: lvl >= 20 ? moveAmp * 0.65 : 0, moveSpd, phase: 0 });
      const ceilR = makeChunk(494, CEIL_Y, 186, 18, { isGround: true });
      exitPlat = makeChunk(506, FLOOR_Y, W - 506, 46, { isGround: true });
      midPlat = ceilR;
      plats.push(startPlat, ceilL, midCeil, ceilR, exitPlat);
      gravZones.push(
        { x: 136, y: FLOOR_Y - 82, w: 46, h: 82, targetGrav: -1, cd: 0 },
        { x: 540, y: CEIL_Y + 18, w: 50, h: 78, targetGrav: 1, cd: 0 }
      );
      haz.push(makeSawH(440, 190, 12, spd * 0.9, 140, W - 150));
      door = makeDoor(665, FLOOR_Y - 52, []);
      if (has("TIMED_SPIKEBALL")) spikeBalls.push({ anchorX: 330, anchorY: CEIL_Y + 18, len: 88, angle: 0, amp: 0.78, spd: 0.044, r: 12, x: 330, y: 140 });
    } else {
      const pattern = idx % 4;
      const ampA = (lvl >= 11) ? moveAmp : 0;
      const spdA = (lvl >= 11) ? moveSpd : 0;
      const useDis = has("DISAPPEARING_STEP");

      if (pattern === 0 || has("BUTTON_GAUNTLET")) {
        flowDir = "RIGHT";
        startPlat = makeChunk(0, FLOOR_Y, 128, 46, { isGround: true });
        midPlat = makeChunk(356, FLOOR_Y - 68, 126, 26, { isGround: true });
        exitPlat = makeChunk(W - 210, FLOOR_Y - 96, 210, 28, { isGround: true });
        plats.push(
          startPlat,
          useDis
            ? makeChunk(158, FLOOR_Y - 26, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0, moveAmp: 12, moveSpd: 0.028, phase: 0 })
            : makeChunk(158, FLOOR_Y - 26, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }),
          has("FAKE_FLOOR")
            ? makeChunk(264, FLOOR_Y - 52, 74, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay })
            : makeChunk(264, FLOOR_Y - 52, 74, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }),
          midPlat,
          useDis
            ? makeChunk(498, FLOOR_Y - 90, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 62, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 0.4 })
            : makeChunk(498, FLOOR_Y - 90, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: ampA * 0.65, moveSpd: spdA, phase: 0.4 }),
          exitPlat
        );
        door = makeDoor(W - 68, FLOOR_Y - 96 - 52, []);
        haz.push(makeSawH(380, FLOOR_Y - 122, 12, spd, 140, W - 150));
        if (lvl >= 14) haz.push(makeSawV(240, 170, 11, spd * 0.56, 86, 275));
      } else if (pattern === 1) {
        flowDir = "LEFT";
        startPlat = makeChunk(W - 124, FLOOR_Y, 124, 46, { isGround: true });
        spawn = { x: W - 66, y: FLOOR_Y - BASE_H - 2 };
        midPlat = makeChunk(326, FLOOR_Y - 82, 134, 26, { isGround: true });
        const exitY = FLOOR_Y - 168;
        exitPlat = makeChunk(0, exitY, 200, 26, { isGround: true });
        plats.push(
          startPlat,
          makeChunk(576, FLOOR_Y - 28, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }),
          useDis
            ? makeChunk(470, FLOOR_Y - 56, 86, 24, { disappear: true, cycleLen, solidLen, stepPhase: 36, moveAmp: ampA * 0.5, moveSpd: spdA, phase: 1.0 })
            : makeChunk(470, FLOOR_Y - 56, 86, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 1.0 }),
          midPlat,
          makeChunk(220, FLOOR_Y - 128, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay, moveAmp: ampA * 0.55, moveSpd: spdA, phase: 2.2 }),
          exitPlat
        );
        door = makeDoor(32, exitY - 52, []);
        haz.push(makeSawH(400, FLOOR_Y - 135, 12, -spd, 140, W - 140));
        if (lvl >= 12) haz.push(makeSawV(520, 180, 11, spd * 0.56, 92, 285));
      } else if (pattern === 2) {
        flowDir = "RIGHT";
        startPlat = makeChunk(0, FLOOR_Y, 128, 46, { isGround: true });
        midPlat = makeChunk(276, FLOOR_Y - 110, 128, 26, { isGround: true });
        const exitY = FLOOR_Y - 190;
        exitPlat = makeChunk(W - 210, exitY, 210, 26, { isGround: true });
        plats.push(
          startPlat,
          makeChunk(154, FLOOR_Y - 52, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
          midPlat,
          makeChunk(206, FLOOR_Y - 160, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }),
          makeChunk(420, exitY, 146, 24, { fakeFloor: has("FAKE_FLOOR"), breakable: !has("FAKE_FLOOR"), stairDir: "H", breakDelay: has("FAKE_FLOOR") ? fakeDelay : breakDelay, respawnDelay, moveAmp: has("FAKE_FLOOR") ? 0 : ampA * 0.65, moveSpd: spdA, phase: 0.6 }),
          exitPlat
        );
        door = makeDoor(W - 64, exitY - 52, []);
        haz.push(makeSawH(450, FLOOR_Y - 148, 12, spd, 180, W - 160));
        if (lvl >= 14) haz.push(makeSawV(490, 126, 11, spd * 0.58, 62, 232));
      } else {
        flowDir = "RIGHT";
        const startY = 128;
        startPlat = makeChunk(0, startY, 122, 26, { isGround: true });
        spawn = { x: 32, y: startY - BASE_H - 2 };
        midPlat = makeChunk(310, startY + 90, 132, 26, { isGround: true });
        exitPlat = makeChunk(W - 208, FLOOR_Y, 208, 46, { isGround: true });
        plats.push(
          startPlat,
          useDis
            ? makeChunk(166, startY + 42, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 18, moveAmp: ampA * 0.55, moveSpd: spdA, phase: 0.3 })
            : makeChunk(166, startY + 42, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 0.3 }),
          midPlat,
          has("FAKE_FLOOR")
            ? makeChunk(472, FLOOR_Y - 40, bw, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay })
            : makeChunk(472, FLOOR_Y - 40, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 1.9 }),
          exitPlat
        );
        door = makeDoor(W - 64, FLOOR_Y - 52, []);
        haz.push(makeSawH(420, FLOOR_Y - 82, 12, spd, 150, W - 150));
      }

      if (has("MOVING_DOOR") && exitPlat) {
        if (flowDir === "RIGHT") {
          door = makeDoor(clampDoorX(exitPlat, exitPlat.x + 42), exitPlat.y - 52, [
            { x: clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 50), y: exitPlat.y - 52 },
            { x: clampDoorX(exitPlat, exitPlat.x + 24), y: exitPlat.y - 52 }
          ]);
        } else {
          door = makeDoor(clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 60), exitPlat.y - 52, [
            { x: clampDoorX(exitPlat, exitPlat.x + 18), y: exitPlat.y - 52 },
            { x: clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 50), y: exitPlat.y - 52 }
          ]);
        }
      }
      if (has("FAKE_DOOR") && midPlat) {
        fakeDoors.push({ x: Math.round(midPlat.x + midPlat.w / 2 - 17), y: midPlat.y - 52, w: 34, h: 52, popped: false, lethal: lvl >= 11 });
      }
      if (has("BUTTON_GAUNTLET") && midPlat) {
        plats.push(makeChunk(382, FLOOR_Y - 152, 76, 20, { isGround: true }));
        buttons.push(makeButton(402, FLOOR_Y - 152 - 12));
      }
      if (has("HIDDEN_SPIKES")) {
        if (midPlat) hiddenSpikes.push({ x: Math.round(midPlat.x + midPlat.w * 0.5 - 18), y: midPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false });
        if (exitPlat && exitPlat.w >= 140) {
          const sx = flowDir === "RIGHT" ? exitPlat.x + 36 : exitPlat.x + exitPlat.w - 72;
          hiddenSpikes.push({ x: Math.round(sx), y: exitPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false });
        }
      }
      if (has("FAKE_COIN_BOMB") && midPlat) {
        coinBombs.push(
          { x: Math.round(midPlat.x + midPlat.w * 0.5), y: midPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 },
          { x: Math.round(exitPlat.x + (flowDir === "RIGHT" ? 68 : exitPlat.w - 68)), y: exitPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 }
        );
      }
      if (has("TIMED_SPIKEBALL") && midPlat) {
        spikeBalls.push({ anchorX: Math.round(midPlat.x + midPlat.w * 0.5), anchorY: 16, len: Math.max(88, midPlat.y - 46), angle: 0, amp: 0.78, spd: 0.04 + (lvl >= 11 ? 0.012 : 0), r: 12, x: Math.round(midPlat.x + midPlat.w * 0.5), y: 120 });
      }
      if (has("SHIFTING_PORTAL") && midPlat && exitPlat) {
        const entryX = Math.round(midPlat.x + midPlat.w * 0.5);
        const exitX = Math.round(exitPlat.x + (flowDir === "RIGHT" ? 48 : exitPlat.w - 48));
        portals.push({ entryX, entryY: midPlat.y - 28, origX: entryX, exitX, exitY: exitPlat.y - 28, r: 18, shiftDone: false, shiftDx: flowDir === "RIGHT" ? -34 : 34, angle: 0 });
      }
      if (has("SIZE_SHIFT") && midPlat) {
        const scale = (lvl % 2 === 0) ? 1.38 : 0.64;
        sizeZones.push({ x: Math.round(midPlat.x + 28), y: midPlat.y - 72, w: 38, h: 72, targetScale: scale, label: scale < 1 ? "TINY" : "GIANT" });
      }
    }
  }

  return {
    idx, lvl, tier, flowDir, hasWrap, isGravStage, isPushStage, jetpack, autoRunner,
    plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls,
    portals, sizeZones, gravZones, ruleZones, pushBlocks, buttons,
    flipZones, crushers, springs, accelSaws, glitchZones, staticSpikes,
    spawn, cloneSpawn, cloneDoor, door
  };
}

export const levels = Object.freeze({
  TOTAL_LEVELS, MAX_FAILS, W, H, FLOOR_Y, CEIL_Y, BASE_W, BASE_H,
  tierOf, trickLine, teaserFor, watchOutFor, getRevealedTricks, buildStage
});