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
function clampDoorX(plat, rawX) { return Math.round(Math.max(plat.x + 8, Math.min(plat.x + plat.w - 42, rawX))); }

function buildStage(idx) {
  const lvl = idx + 1;
  const tier = tierOf(lvl);
  const tricks = pairAt(idx);
  const has = (t) => tricks.indexOf(t) !== -1;

  const plats = [], haz = [], fakeDoors = [], hiddenSpikes = [], coinBombs = [];
  const spikeBalls = [], portals = [], sizeZones = [];
  const gravZones = [], ruleZones = [], pushBlocks = [], buttons = [];

  let breakDelay = 24, bw = 92, spd = 2.6, respawnDelay = 155;
  let moveAmp = 0, moveSpd = 0, fakeDelay = 15, bombFuse = 30, spikeTrig = 78;
  let cycleLen = 160, solidLen = 104;

  if (lvl <= 10) {
    const t = Math.max(0, (lvl - 1) / 9);
    breakDelay = Math.round(24 - t * 8); bw = Math.round(96 - t * 14);
    spd = 2.5 + t * 1.1; fakeDelay = Math.round(18 - t * 5);
    bombFuse = Math.round(34 - t * 6); spikeTrig = 72;
  } else if (lvl <= 20) {
    const t = (lvl - 11) / 9;
    breakDelay = Math.round(15 - t * 5); bw = Math.round(80 - t * 8);
    spd = 3.7 + t * 1.1; respawnDelay = 170;
    moveAmp = 16 + Math.round(t * 10); moveSpd = 0.032 + t * 0.016;
    fakeDelay = Math.round(12 - t * 4); bombFuse = Math.round(26 - t * 5);
    spikeTrig = 84; cycleLen = 142; solidLen = 88;
  } else {
    const t = (lvl - 21) / 9;
    breakDelay = Math.max(5, Math.round(9 - t * 4)); bw = Math.round(72 - t * 10);
    spd = 4.8 + t * 1.4; respawnDelay = 185;
    moveAmp = 20 + Math.round(t * 12); moveSpd = 0.046 + t * 0.022;
    fakeDelay = Math.max(5, Math.round(8 - t * 3)); bombFuse = Math.round(20 - t * 5);
    spikeTrig = 96; cycleLen = 128; solidLen = 76;
  }

  let spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 };
  let door = makeDoor(W - 64, FLOOR_Y - 52, []);
  let exitPlat = null, midPlat = null, startPlat = null;
  let flowDir = "RIGHT";
  const hasWrap = has("SCREEN_WRAP");
  const isPushStage = has("CRATE_PUSH");
  const isGravStage = has("GRAVITY_FLIP");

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
  } else if (hasWrap) {
    const lowerL = makeChunk(0, FLOOR_Y, 188, 46, { isGround: true });
    const lowerR = makeChunk(612, FLOOR_Y, 188, 46, { isGround: true });
    const upperL = makeChunk(0, 146, 190, 24, { isGround: true });
    const upperR = makeChunk(610, 146, 190, 24, { isGround: true });
    midPlat = makeChunk(335, FLOOR_Y - 84, 130, 24, { isGround: true });
    const stepL = makeChunk(218, FLOOR_Y - 42, 86, 22, { disappear: true, cycleLen, solidLen, stepPhase: 10 });
    const stepR = (lvl === 30)
      ? makeChunk(494, FLOOR_Y - 42, 86, 22, { fakeFloor: true, breakDelay: Math.max(6, fakeDelay), respawnDelay: 160 })
      : makeChunk(494, FLOOR_Y - 42, 86, 22, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: lvl >= 28 ? 14 : 0, moveSpd: 0.038, phase: 0.6 });
    plats.push(lowerL, lowerR, stepL, midPlat, stepR, upperL, upperR);
    spawn = { x: 84, y: FLOOR_Y - BASE_H - 2 };
    exitPlat = upperR;
    door = makeDoor(685, 146 - 52, []);
    haz.push(makeSawH(400, 118, 12, spd, 200, 600));
    haz.push(makeSawV(648, 250, 11, spd * 0.58, 182, FLOOR_Y - 14));
    if (has("BUTTON_GAUNTLET")) {
      buttons.push(makeButton(694, FLOOR_Y - 12));
      if (lvl >= 28) buttons.push(makeButton(70, 146 - 12));
    }
    if (has("FAKE_DOOR")) {
      fakeDoors.push({ x: 72, y: 146 - 52, w: 34, h: 52, popped: false, lethal: true });
      hiddenSpikes.push({ x: 128, y: 146, w: 36, h: 20, dir: "UP", trigDist: 78, rise: 0, active: false });
    }
    if (lvl === 30) {
      fakeDoors.push({ x: 383, y: FLOOR_Y - 84 - 52, w: 34, h: 52, popped: false, lethal: true });
      hiddenSpikes.push({ x: 126, y: 146, w: 36, h: 20, dir: "UP", trigDist: 82, rise: 0, active: false });
      haz.push(makeSawV(275, 195, 11, spd * 0.62, 68, FLOOR_Y - 38));
      haz.push(makeSawH(400, FLOOR_Y - 16, 11, -spd * 1.05, 196, 602));
    }
  } else if (isPushStage) {
    startPlat = makeChunk(0, FLOOR_Y, 560, 46, { isGround: true });
    const exitY = FLOOR_Y - 118;
    exitPlat = makeChunk(560, exitY, 240, 164, { isGround: true });
    plats.push(startPlat, exitPlat);
    spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 };
    if (has("WRONG_MOVE_COMBUST")) ruleZones.push({ x: 152, y: FLOOR_Y - 84, w: 40, h: 84, forbidDir: "LEFT", fired: false });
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
    if (has("TIMED_SPIKEBALL")) {
      spikeBalls.push({ anchorX: 250, anchorY: 16, len: 185, angle: 0, amp: 0.72, spd: 0.048, r: 12, x: 250, y: 201 });
    }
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
    if (lvl >= 23) haz.push(makeSawV(335, 130, 11, spd * 0.56, CEIL_Y + 34, 240));
    door = makeDoor(665, FLOOR_Y - 52, []);
    if (has("MOVING_DOOR")) door = makeDoor(652, FLOOR_Y - 52, [{ x: 724, y: FLOOR_Y - 52 }, { x: 608, y: FLOOR_Y - 52 }]);
    if (has("TIMED_SPIKEBALL")) spikeBalls.push({ anchorX: 330, anchorY: CEIL_Y + 18, len: 88, angle: 0, amp: 0.78, spd: 0.044 + (lvl >= 20 ? 0.01 : 0), r: 12, x: 330, y: 140 });
    if (has("SHIFTING_PORTAL")) portals.push({ entryX: 280, entryY: CEIL_Y + 42, origX: 280, exitX: 518, exitY: CEIL_Y + 42, r: 18, shiftDone: false, shiftDx: -42, angle: 0 });
  } else {
    const pattern = idx % 4;
    const ampA = (lvl >= 11) ? moveAmp : 0;
    const spdA = (lvl >= 11) ? moveSpd : 0;
    const useDis = has("DISAPPEARING_STEP");

    if (pattern === 0 || has("WRONG_MOVE_COMBUST") || has("BUTTON_GAUNTLET")) {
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
    if (has("WRONG_MOVE_COMBUST") && midPlat) {
      ruleZones.push({ x: Math.round(midPlat.x + 10), y: midPlat.y - 84, w: 42, h: 84, forbidDir: flowDir === "RIGHT" ? "LEFT" : "RIGHT", fired: false });
    }
  }

  return {
    idx, lvl, tier, flowDir, hasWrap, isGravStage, isPushStage,
    plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls,
    portals, sizeZones, gravZones, ruleZones,
    pushBlocks, buttons, spawn, door
  };
}

export const levels = Object.freeze({
  TOTAL_LEVELS, MAX_FAILS, W, H, FLOOR_Y, CEIL_Y, BASE_W, BASE_H,
  tierOf, trickLine, teaserFor, watchOutFor, getRevealedTricks, buildStage
});