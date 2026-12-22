const TOTAL_LEVELS = 30, MAX_FAILS = 5, W = 800, H = 360, FLOOR_Y = H - 46, CEIL_Y = 34, BASE_W = 22, BASE_H = 30;
const PACKED_META = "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";
let decodedMeta = null;

function getMeta() {
  if (decodedMeta) return decodedMeta;
  const bin = atob(PACKED_META), chars = new Array(bin.length);
  for (let i = 0; i < bin.length; i++) chars[i] = String.fromCharCode(bin.charCodeAt(i) ^ ((73 + i * 17) & 255));
  decodedMeta = JSON.parse(chars.join(""));
  return decodedMeta;
}
function pairAt(idx) { const m = getMeta(); return m.pairs[Math.max(0, Math.min(TOTAL_LEVELS - 1, idx))] || m.pairs[0]; }
function tierOf(lvl) {
  if (lvl <= 10) return { label: "Easy", upper: "EASY", color: "#4ade80", bg: "rgba(22,101,52,0.8)", border: "#4ade80", skyTop: "#091322", skyBot: "#0f2035", barCol: "rgba(148,163,184,0.1)", wireCol: "rgba(74,222,128,0.16)", ground: "#d97706", groundTop: "#fbbf24" };
  if (lvl <= 20) return { label: "Normal", upper: "NORMAL", color: "#facc15", bg: "rgba(133,77,14,0.82)", border: "#facc15", skyTop: "#1a110d", skyBot: "#281811", barCol: "rgba(251,191,36,0.09)", wireCol: "rgba(250,204,21,0.16)", ground: "#b45309", groundTop: "#f59e0b" };
  return { label: "Difficult", upper: "DIFFICULT", color: "#fb7185", bg: "rgba(136,19,55,0.84)", border: "#fb7185", skyTop: "#190814", skyBot: "#290c1d", barCol: "rgba(244,63,94,0.11)", wireCol: "rgba(251,113,133,0.2)", ground: "#9f1239", groundTop: "#fb7185" };
}
function teaserFor(idx) { const m = getMeta(), p = pairAt(idx); return `${m.teasers[p[0]]} ${m.teasers[p[1]]}`; }
function trickLine(idx, cleared) { if (!cleared) return teaserFor(idx); const m = getMeta(), p = pairAt(idx); return `${m.names[p[0]]} + ${m.names[p[1]]}`; }
function watchOutFor(lvl, cleared) {
  const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, lvl - 1));
  if (!cleared) return `Cage hint: ${teaserFor(idx)}`;
  const m = getMeta(), p = pairAt(idx);
  return `Watch out: ${m.tips[p[0]]} & ${m.tips[p[1]]}.`;
}
function getRevealedTricks(idx, cleared) {
  if (!cleared) return null;
  const m = getMeta(), p = pairAt(idx);
  return [{ name: m.names[p[0]], tip: m.tips[p[0]] }, { name: m.names[p[1]], tip: m.tips[p[1]] }];
}

function makeChunk(x, y, w, h, o = {}) {
  return {
    x: Math.round(x), origX: Math.round(x), y: Math.round(y), origY: Math.round(y),
    w: Math.round(w), origW: Math.round(w), h: Math.round(h), dx: 0,
    isGround: !!o.isGround, breakable: !!o.breakable, fakeFloor: !!o.fakeFloor,
    ghostFake: !!o.ghostFake, ghostAlpha: 1,
    icy: !!o.icy, solidBlock: !!o.solidBlock, splitDx: o.splitDx || 0,
    shrinkRate: o.shrinkRate || 0, minW: o.minW || 18, hiddenUntilBtn: !!o.hiddenUntilBtn,
    disappear: !!o.disappear, cycleLen: o.cycleLen || 156, solidLen: o.solidLen || 96,
    stepPhase: o.stepPhase || 0, gone: !!o.hiddenUntilBtn, warnBlink: false,
    stairDir: o.stairDir || null, state: "solid", breakDelay: o.breakDelay || 22,
    timer: 0, fallVy: 0, respawnTimer: 0, respawnDelay: o.respawnDelay || 145,
    moveAmp: o.moveAmp || 0, moveSpd: o.moveSpd || 0, phase: o.phase || 0,
    moveOnLand: !!o.moveOnLand, moveActive: !o.moveOnLand
  };
}
const makePushBlock = (x, y, s = 30) => ({ x: Math.round(x), origX: Math.round(x), y: Math.round(y), origY: Math.round(y), w: s, h: s, vy: 0, respawnTimer: 0 });
const makeButton = (x, y, o = {}) => ({ x: Math.round(x), y: Math.round(y), w: 36, h: 12, pressed: false, twist: o.twist || null, label: o.label || "BTN" });
const makeSawH = (x, y, r, vx, minX, maxX) => ({ kind: "H", x, y, r, vx, vy: 0, minX, maxX, minY: y, maxY: y, a: 0 });
const makeSawV = (x, y, r, vy, minY, maxY) => ({ kind: "V", x, y, r, vx: 0, vy, minX: x, maxX: x, minY, maxY, a: 0 });
const makeDoor = (x, y, stops, o = {}) => ({ x: Math.round(x), y: Math.round(y), w: 34, h: 52, targetX: Math.round(x), targetY: Math.round(y), stops: stops || [], stopIdx: 0, cd: 0, teleport: !!o.teleport });
const makeCrusher = (x, origY, w, h, stopY, dir = "DOWN") => ({ x: Math.round(x), origY: Math.round(origY), y: Math.round(origY), w: Math.round(w), h: Math.round(h), stopY: Math.round(stopY), dir, state: "idle", timer: 0 });
const makeShiftWall = (x, y, targetY, w, h, trigX, spd = 3.2, o = {}) => ({ x: Math.round(x), origX: Math.round(x), targetX: Math.round(o.targetX !== undefined ? o.targetX : x), y: Math.round(y), origY: Math.round(y), targetY: Math.round(targetY), w: Math.round(w), h: Math.round(h), trigX: Math.round(trigX), triggered: false, spd });
const makeSpring = (x, y, power = -15.0) => ({ x: Math.round(x), y: Math.round(y), w: 34, h: 12, power, bounceAnim: 0 });
const makeAccelSaw = (x, y, r = 13, dir = -1, maxVx = 9.0) => ({ x: Math.round(x), origX: Math.round(x), y: Math.round(y), r, launchDir: dir, dir, vx: 0, accel: 0.42, maxVx, state: "idle", respawnTimer: 0, a: 0 });
const makeSpike = (x, y, w, h, dir = "DOWN") => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), dir });
const makeFakeCheckpoint = (x, y) => ({ x: Math.round(x), y: Math.round(y), w: 22, h: 34, active: true, visible: true });
const makeChasingSpike = (x, y, minX, maxX, spd = 2.2) => ({ x: Math.round(x), origX: Math.round(x), y: Math.round(y), w: 34, h: 18, minX: Math.round(minX), maxX: Math.round(maxX), spd, trigDist: 230 });

function buildStage(idx) {
  const lvl = idx + 1, tier = tierOf(lvl);
  const plats = [], haz = [], fakeDoors = [], hiddenSpikes = [], coinBombs = [], spikeBalls = [], portals = [];
  const sizeZones = [], gravZones = [], ruleZones = [], pushBlocks = [], buttons = [], flipZones = [];
  const crushers = [], springs = [], accelSaws = [], glitchZones = [], staticSpikes = [], fakeHazards = [];
  const chasers = [], camZones = [], shiftWalls = [], fakeCheckpoints = [], chasingSpikes = [];

  let spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 }, cloneSpawn = null, cloneDoor = null;
  let door = makeDoor(W - 64, FLOOR_Y - 52, []);
  let exitPlat = null, midPlat = null, startPlat = null, flowDir = "RIGHT";
  let jetpack = false, autoRunner = false, autoSpeed = 3.9, maxJumps = 2;
  let roleReversal = false, roleSwitch = null, mimicDoor = null, exitAmbush = null;

  // ================= LEVELS 1 - 3 (UNTOUCHED) =================
  if (lvl === 1) {
    startPlat = makeChunk(0, FLOOR_Y, 250, 46, { isGround: true });
    exitPlat = makeChunk(342, FLOOR_Y, W - 342, 46, { isGround: true });
    plats.push(startPlat, makeChunk(250, FLOOR_Y, 92, 46, { isGround: true, fakeFloor: true, breakDelay: 18, respawnDelay: 130 }), exitPlat);
    door = makeDoor(590, FLOOR_Y - 52, [{ x: 718, y: FLOOR_Y - 52 }]);
  } else if (lvl === 2) {
    startPlat = makeChunk(0, FLOOR_Y, W, 46, { isGround: true });
    midPlat = makeChunk(295, FLOOR_Y - 56, 150, 24);
    plats.push(startPlat, midPlat);
    door = makeDoor(718, FLOOR_Y - 52, []);
    fakeDoors.push({ x: 353, y: FLOOR_Y - 56 - 52, w: 34, h: 52, popped: false, lethal: false });
    hiddenSpikes.push({ x: 196, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false }, { x: 545, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false });
  } else if (lvl === 3) {
    startPlat = makeChunk(0, FLOOR_Y, 108, 46, { isGround: true }); exitPlat = makeChunk(W - 148, FLOOR_Y, 148, 46, { isGround: true });
    plats.push(startPlat, makeChunk(140, FLOOR_Y - 16, 92, 24, { disappear: true, cycleLen: 160, solidLen: 104, stepPhase: 0 }), makeChunk(268, FLOOR_Y - 36, 92, 24, { fakeFloor: true, breakDelay: 16, respawnDelay: 155 }), makeChunk(398, FLOOR_Y - 18, 92, 24, { disappear: true, cycleLen: 160, solidLen: 104, stepPhase: 78, moveAmp: 14, moveSpd: 0.025, phase: 0.5 }), makeChunk(528, FLOOR_Y - 36, 86, 24, { breakable: true, stairDir: "H", breakDelay: 22, respawnDelay: 155 }), exitPlat);

  // ================= LEVELS 4 - 9 (UPGRADED WITH TOP 15 TRICKS) =================
  } else if (lvl === 4) {
    // Disappearing Floor + 100% Invisible Spikes + Fake Checkpoint
    startPlat = makeChunk(0, FLOOR_Y, 130, 46, { isGround: true });
    midPlat = makeChunk(296, 266, 150, 26, { isGround: true });
    exitPlat = makeChunk(614, 214, 186, 146, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(166, 290, 88, 24, { disappear: true, cycleLen: 156, solidLen: 100, stepPhase: 0 }),
      midPlat,
      makeChunk(486, 240, 88, 24, { disappear: true, cycleLen: 156, solidLen: 100, stepPhase: 68 }),
      exitPlat
    );
    fakeCheckpoints.push(makeFakeCheckpoint(360, 266 - 34));
    hiddenSpikes.push(
      { x: 312, y: 266, w: 34, h: 20, dir: "UP", trigDist: 86, invisible: true, rise: 0, active: false },
      { x: 650, y: 214, w: 34, h: 20, dir: "UP", trigDist: 86, invisible: true, rise: 0, active: false }
    );
    door = makeDoor(740, 214 - 52, []);
  } else if (lvl === 5) {
    // Fake Ghost Platform + Fake Exit Door (triggers spikes) + Timed Spike Ball
    startPlat = makeChunk(0, FLOOR_Y, 120, 46, { isGround: true });
    const real1 = makeChunk(156, 292, 86, 24, { isGround: true });
    const ghost1 = makeChunk(274, 272, 84, 24, { isGround: true, ghostFake: true, respawnDelay: 120 });
    midPlat = makeChunk(392, 268, 160, 26, { isGround: true });
    exitPlat = makeChunk(606, 248, 194, 112, { isGround: true });
    plats.push(startPlat, real1, ghost1, midPlat, exitPlat);
    spikeBalls.push({ anchorX: 316, anchorY: 16, len: 168, angle: 0, amp: 0.68, spd: 0.04, r: 11, x: 316, y: 184 });
    fakeDoors.push({ x: 455, y: 268 - 52, w: 34, h: 52, popped: false, lethal: false, triggerSpikes: true });
    hiddenSpikes.push(
      { x: 408, y: 268, w: 34, h: 20, dir: "UP", trigDist: 0, onFakeDoor: true, invisible: true, rise: 0, active: false },
      { x: 502, y: 268, w: 34, h: 20, dir: "UP", trigDist: 0, onFakeDoor: true, invisible: true, rise: 0, active: false }
    );
    door = makeDoor(740, 248 - 52, []);
  } else if (lvl === 6) {
    // Moving Ground (moves sideways when landed on) + Delayed Explosion Bomb + Fake Door -> Spikes
    startPlat = makeChunk(0, FLOOR_Y, 124, 46, { isGround: true });
    const mov1 = makeChunk(166, 296, 108, 24, { isGround: true, moveOnLand: true, moveAmp: 46, moveSpd: 0.055 });
    midPlat = makeChunk(334, 276, 160, 26, { isGround: true });
    const mov2 = makeChunk(534, 258, 96, 24, { isGround: true, moveOnLand: true, moveAmp: 38, moveSpd: 0.065 });
    exitPlat = makeChunk(668, 248, 132, 112, { isGround: true });
    plats.push(startPlat, mov1, midPlat, mov2, exitPlat);
    coinBombs.push({ x: 428, y: 276 - 16, r: 10, style: "bomb", state: "coin", timer: 0, fuse: 52, blastR: 46, boomLife: 0, reform: 0 });
    fakeDoors.push({ x: 354, y: 276 - 52, w: 34, h: 52, popped: false, lethal: false, triggerSpikes: true });
    hiddenSpikes.push({ x: 448, y: 276, w: 34, h: 20, dir: "UP", trigDist: 0, onFakeDoor: true, invisible: true, rise: 0, active: false });
    door = makeDoor(744, 248 - 52, []);
  } else if (lvl === 7) {
    // Falling Ceilings + Invisible Spikes + Delayed Explosion Bomb
    startPlat = makeChunk(0, FLOOR_Y, 340, 46, { isGround: true });
    midPlat = makeChunk(388, 292, 175, 68, { isGround: true });
    exitPlat = makeChunk(610, FLOOR_Y, 190, 46, { isGround: true });
    plats.push(startPlat, midPlat, exitPlat);
    crushers.push(makeCrusher(158, CEIL_Y, 82, 42, FLOOR_Y, "DOWN"), makeCrusher(436, CEIL_Y, 78, 42, 292, "DOWN"));
    coinBombs.push({ x: 476, y: 292 - 16, r: 10, style: "bomb", state: "coin", timer: 0, fuse: 50, blastR: 46, boomLife: 0, reform: 0 });
    hiddenSpikes.push(
      { x: 278, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 82, invisible: true, rise: 0, active: false },
      { x: 654, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 80, invisible: true, rise: 0, active: false }
    );
    door = makeDoor(740, FLOOR_Y - 52, []);
  } else if (lvl === 8) {
    // Teleporting Exit Door + Disappearing Floor + Fake Ghost Platform
    startPlat = makeChunk(0, FLOOR_Y, 118, 46, { isGround: true });
    const dis1 = makeChunk(156, 294, 88, 24, { disappear: true, cycleLen: 152, solidLen: 98, stepPhase: 0 });
    midPlat = makeChunk(284, 274, 150, 26, { isGround: true });
    const ghost1 = makeChunk(472, 254, 82, 24, { isGround: true, ghostFake: true, respawnDelay: 120 });
    const upperSafe = makeChunk(468, 184, 108, 22, { isGround: true });
    exitPlat = makeChunk(606, 274, 194, 86, { isGround: true });
    plats.push(startPlat, dis1, midPlat, ghost1, upperSafe, exitPlat);
    haz.push(makeSawH(400, 142, 11, 3.0, 260, 620));
    door = makeDoor(734, 274 - 52, [{ x: 504, y: 184 - 52 }, { x: 342, y: 274 - 52 }], { teleport: true });
  } else if (lvl === 9) {
    // Moving Wall (horizontal) + Teleporting Exit Door + Shifting Portal
    startPlat = makeChunk(0, FLOOR_Y, 310, 46, { isGround: true });
    midPlat = makeChunk(364, 292, 165, 68, { isGround: true });
    exitPlat = makeChunk(582, 272, 218, 88, { isGround: true });
    plats.push(startPlat, midPlat, exitPlat);
    shiftWalls.push(makeShiftWall(275, 228, 228, 24, 86, 110, 3.6, { targetX: 64 }));
    portals.push({ entryX: 446, entryY: 292 - 28, origX: 446, exitX: 616, exitY: 272 - 28, r: 17, shiftDone: false, shiftDx: -30, angle: 0 });
    door = makeDoor(736, 272 - 52, [{ x: 428, y: 292 - 52 }], { teleport: true });

  // ================= LEVELS 10 - 15 (UNTOUCHED - LEVEL DEVIL-EST MECHANICS) =================
  } else if (lvl === 10) {
    startPlat = makeChunk(0, FLOOR_Y, 240, 46, { isGround: true }); midPlat = makeChunk(290, FLOOR_Y - 28, 210, 74, { isGround: true }); exitPlat = makeChunk(555, FLOOR_Y, 245, 46, { isGround: true });
    plats.push(startPlat, midPlat, exitPlat);
    flipZones.push({ x: 162, y: FLOOR_Y - 82, w: 36, h: 82, fired: false }, { x: 462, y: FLOOR_Y - 110, w: 36, h: 82, fired: false });
    fakeHazards.push({ kind: "spike", x: 102, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false }, { kind: "saw", x: 396, y: FLOOR_Y - 46, r: 14, a: 0, revealed: false }, { kind: "spike", x: 656, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false });
    hiddenSpikes.push({ x: 326, y: FLOOR_Y - 28, w: 34, h: 20, dir: "UP", trigDist: 62, onJump: true, rise: 0, active: false }, { x: 596, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false });
    spikeBalls.push({ anchorX: 264, anchorY: 16, len: 165, angle: 0, amp: 0.65, spd: 0.042, r: 11, x: 264, y: 181 });
    portals.push({ entryX: 430, entryY: FLOOR_Y - 58, origX: 430, exitX: 576, exitY: FLOOR_Y - 30, r: 17, shiftDone: false, shiftDx: -28, angle: 0 });
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 11) {
    startPlat = makeChunk(0, FLOOR_Y, 115, 46, { isGround: true });
    plats.push(startPlat, makeChunk(148, FLOOR_Y - 20, 110, 24, { shrinkRate: 1.0, minW: 16, respawnDelay: 120 }), makeChunk(296, FLOOR_Y - 52, 98, 24, { moveAmp: 26, moveSpd: 0.04, phase: 0, shrinkRate: 0.65, minW: 20, respawnDelay: 130 }), makeChunk(392, 152, 110, 20, { isGround: true, solidBlock: true }), makeChunk(446, FLOOR_Y - 46, 110, 24, { fakeFloor: true, breakDelay: 16, shrinkRate: 0.85, minW: 18, respawnDelay: 120 }), makeChunk(610, FLOOR_Y - 20, 190, 66, { isGround: true }));
    hiddenSpikes.push({ x: 426, y: 172, w: 40, h: 20, dir: "DOWN", trigDist: 82, rise: 0, active: false }, { x: 646, y: FLOOR_Y - 20, w: 36, h: 20, dir: "UP", trigDist: 82, onJump: true, rise: 0, active: false });
    accelSaws.push(makeAccelSaw(704, FLOOR_Y - 34, 12, -1, 8.2));
    door = makeDoor(744, FLOOR_Y - 20 - 52, []);
  } else if (lvl === 12) {
    startPlat = makeChunk(0, FLOOR_Y, 275, 46, { isGround: true }); midPlat = makeChunk(430, FLOOR_Y - 24, 155, 70, { isGround: true }); exitPlat = makeChunk(620, FLOOR_Y - 64, 180, 110, { isGround: true });
    plats.push(startPlat, makeChunk(288, FLOOR_Y - 8, 128, 22, { disappear: true, cycleLen: 152, solidLen: 102, stepPhase: 0, hiddenUntilBtn: true }), makeChunk(108, FLOOR_Y - 96, 142, 22, { isGround: true }), midPlat, exitPlat);
    spikeBalls.push({ anchorX: 354, anchorY: 16, len: 165, angle: 0, amp: 0.65, spd: 0.044, r: 11, x: 354, y: 181 });
    fakeDoors.push({ x: 222, y: FLOOR_Y - 52, w: 34, h: 52, popped: false, lethal: false }, { x: 472, y: FLOOR_Y - 24 - 52, w: 34, h: 52, popped: false, lethal: true });
    buttons.push(makeButton(160, FLOOR_Y - 96 - 12, { twist: "revealBridge", label: "BRIDGE" }), makeButton(536, FLOOR_Y - 24 - 12, { twist: "flipControls", label: "UNLOCK" }));
    door = makeDoor(658, FLOOR_Y - 64 - 52, [{ x: 744, y: FLOOR_Y - 64 - 52 }, { x: 636, y: FLOOR_Y - 64 - 52 }]);
  } else if (lvl === 13) {
    maxJumps = 1;
    plats.push(makeChunk(0, FLOOR_Y, 175, 46, { isGround: true }), makeChunk(224, FLOOR_Y - 28, 122, 24, { isGround: true }), makeChunk(386, FLOOR_Y - 54, 122, 24, { isGround: true }), makeChunk(546, FLOOR_Y - 26, 102, 24, { fakeFloor: true, breakDelay: 22, respawnDelay: 130 }), makeChunk(682, FLOOR_Y, 118, 46, { isGround: true }));
    ruleZones.push({ x: 118, y: FLOOR_Y - 84, w: 38, h: 84, forbidDir: "LEFT", fired: false });
    sizeZones.push({ x: 256, y: FLOOR_Y - 98, w: 36, h: 70, targetScale: 0.72, label: "TINY" });
    coinBombs.push({ x: 446, y: FLOOR_Y - 82, r: 10, state: "coin", timer: 0, fuse: 26, blastR: 42, boomLife: 0, reform: 0 });
    camZones.push({ x: 205, y: 120, w: 46, h: 220, zoom: 1.5, panX: 36, panY: -10, flash: true, dur: 145, fired: false }, { x: 472, y: 120, w: 46, h: 220, zoom: 1.32, panX: -48, panY: 12, flash: true, dur: 115, fired: false });
    hiddenSpikes.push({ x: 406, y: FLOOR_Y - 54, w: 30, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false });
    haz.push(makeSawV(522, 200, 11, 2.7, 130, 296));
    door = makeDoor(740, FLOOR_Y - 52, []);
  } else if (lvl === 14) {
    plats.push(makeChunk(0, FLOOR_Y, 224, 46, { isGround: true }), makeChunk(288, FLOOR_Y, 206, 46, { isGround: true }), makeChunk(558, FLOOR_Y, 242, 46, { isGround: true }), makeChunk(0, 172, 232, 22, { isGround: true }), makeChunk(296, 172, 198, 22, { isGround: true }), makeChunk(558, 172, 242, 22, { isGround: true }));
    spawn = { x: 64, y: FLOOR_Y - BASE_H - 2 }; cloneSpawn = { x: 64, y: 172 - BASE_H - 2 }; cloneDoor = { x: 740, y: 172 - 52, w: 34, h: 52 };
    door = makeDoor(740, FLOOR_Y - 52, []);
    pushBlocks.push(makePushBlock(146, FLOOR_Y - 30, 28));
    chasers.push({ x: -20, y: FLOOR_Y - 18, origX: -20, origY: FLOOR_Y - 18, r: 15, speed: 2.0, maxSpeed: 3.35, active: false, delay: 34, a: 0 });
    accelSaws.push(makeAccelSaw(412, FLOOR_Y - 14, 12, -1, 7.6));
    hiddenSpikes.push({ x: 356, y: 172, w: 34, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false }, { x: 636, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false });
  } else if (lvl === 15) {
    roleReversal = true;
    plats.push(makeChunk(0, FLOOR_Y, W, 46, { isGround: true }), makeChunk(92, FLOOR_Y - 82, 130, 22, { isGround: true, shrinkRate: 0.45, minW: 42, respawnDelay: 120 }), makeChunk(334, FLOOR_Y - 116, 132, 22, { isGround: true }), makeChunk(578, FLOOR_Y - 82, 130, 22, { isGround: true }));
    mimicDoor = { x: 688, y: FLOOR_Y - 52, origX: 688, origY: FLOOR_Y - 52, w: 34, h: 52, speed: 2.35, tamed: false };
    roleSwitch = { x: 382, y: FLOOR_Y - 116 - 22, w: 36, h: 22, triggered: false };
    coinBombs.push({ x: 642, y: FLOOR_Y - 110, r: 10, state: "coin", timer: 0, fuse: 24, blastR: 42, boomLife: 0, reform: 0 });
    portals.push({ entryX: 152, entryY: FLOOR_Y - 110, origX: 152, exitX: 358, exitY: FLOOR_Y - 144, r: 16, shiftDone: false, shiftDx: 24, angle: 0 });
    fakeHazards.push({ kind: "spike", x: 245, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false, flipOnRole: true }, { kind: "spike", x: 515, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false, flipOnRole: true });
    camZones.push({ x: 235, y: 110, w: 42, h: 204, zoom: 1.28, panX: 0, panY: 0, flash: true, dur: 85, fired: false });
    door = makeDoor(688, FLOOR_Y - 52, []);

  // ================= LEVELS 16 - 20 (UPGRADED WITH TOP 15 TRICKS + ULTIMATE TROLL LEVEL) =================
  } else if (lvl === 16) {
    // Shrinking Player + Spikes That Chase the Player + Teleporting Exit Door
    startPlat = makeChunk(0, FLOOR_Y, 360, 46, { isGround: true });
    const lowBeam = makeChunk(184, FLOOR_Y - 46, 92, 20, { isGround: true, solidBlock: true });
    midPlat = makeChunk(404, 290, 178, 70, { isGround: true });
    exitPlat = makeChunk(624, 290, 176, 70, { isGround: true });
    plats.push(startPlat, lowBeam, midPlat, exitPlat);
    sizeZones.push({ x: 116, y: FLOOR_Y - 72, w: 38, h: 72, targetScale: 0.56, label: "TINY" });
    staticSpikes.push(makeSpike(184, FLOOR_Y - 46 - 18, 92, 18, "UP"));
    chasingSpikes.push(makeChasingSpike(540, 290, 408, 546, 2.3));
    haz.push(makeSawH(490, 212, 11, 3.6, 380, 620));
    door = makeDoor(738, 290 - 52, [{ x: 646, y: 290 - 52 }], { teleport: true });
  } else if (lvl === 17) {
    // Fake Exit Door -> Spikes + Fake Checkpoint + Moving Ground on Land + Button Gate
    startPlat = makeChunk(0, FLOOR_Y, 130, 46, { isGround: true });
    const mov1 = makeChunk(168, 292, 102, 24, { isGround: true, moveOnLand: true, moveAmp: 42, moveSpd: 0.06 });
    midPlat = makeChunk(324, 272, 168, 26, { isGround: true });
    const btnPlat = makeChunk(368, 174, 86, 20, { isGround: true });
    const mov2 = makeChunk(528, 256, 86, 24, { isGround: true, moveOnLand: true, moveAmp: 32, moveSpd: 0.065 });
    exitPlat = makeChunk(650, 246, 150, 114, { isGround: true });
    plats.push(startPlat, mov1, midPlat, btnPlat, mov2, exitPlat);
    fakeCheckpoints.push(makeFakeCheckpoint(396, 272 - 34));
    fakeDoors.push({ x: 438, y: 272 - 52, w: 34, h: 52, popped: false, lethal: false, triggerSpikes: true });
    hiddenSpikes.push({ x: 344, y: 272, w: 34, h: 20, dir: "UP", trigDist: 0, onFakeDoor: true, invisible: true, rise: 0, active: false });
    buttons.push(makeButton(393, 174 - 12, { label: "UNLOCK" }));
    door = makeDoor(742, 246 - 52, []);
  } else if (lvl === 18) {
    // Gravity Reversal + Falling Ceiling + Spikes That Chase the Player + Timed Spike Ball
    startPlat = makeChunk(0, FLOOR_Y, 198, 46, { isGround: true });
    const ceilL = makeChunk(110, CEIL_Y, 260, 18, { isGround: true });
    const midCeil = makeChunk(392, CEIL_Y, 92, 18, { fakeFloor: true, breakDelay: 16, respawnDelay: 140 });
    const ceilR = makeChunk(502, CEIL_Y, 190, 18, { isGround: true });
    exitPlat = makeChunk(502, FLOOR_Y, 298, 46, { isGround: true });
    plats.push(startPlat, ceilL, midCeil, ceilR, exitPlat);
    gravZones.push({ x: 134, y: FLOOR_Y - 82, w: 46, h: 82, targetGrav: -1, cd: 0 }, { x: 544, y: CEIL_Y + 18, w: 50, h: 82, targetGrav: 1, cd: 0 });
    spikeBalls.push({ anchorX: 330, anchorY: CEIL_Y + 18, len: 86, angle: 0, amp: 0.76, spd: 0.044, r: 12, x: 330, y: 138 });
    crushers.push(makeCrusher(622, CEIL_Y + 18, 64, 38, FLOOR_Y, "DOWN"));
    chasingSpikes.push(makeChasingSpike(716, FLOOR_Y, 512, 740, 2.4));
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 19) {
    // Reversed Controls + Moving Wall (horizontal) + Fake Ghost Platform + Gravity Reversal
    startPlat = makeChunk(0, FLOOR_Y, 210, 46, { isGround: true });
    const ghost1 = makeChunk(244, 294, 78, 24, { isGround: true, ghostFake: true, respawnDelay: 120 });
    const ceilBridge = makeChunk(150, CEIL_Y, 380, 18, { isGround: true });
    midPlat = makeChunk(352, 294, 185, 66, { isGround: true });
    exitPlat = makeChunk(586, 294, 214, 66, { isGround: true });
    plats.push(startPlat, ghost1, ceilBridge, midPlat, exitPlat);
    flipZones.push({ x: 120, y: FLOOR_Y - 82, w: 36, h: 82, fired: false });
    gravZones.push({ x: 170, y: FLOOR_Y - 82, w: 36, h: 82, targetGrav: -1, cd: 0 }, { x: 468, y: CEIL_Y + 18, w: 46, h: 82, targetGrav: 1, cd: 0 });
    shiftWalls.push(makeShiftWall(500, 216, 216, 22, 78, 360, 3.8, { targetX: 356 }));
    hiddenSpikes.push({ x: 642, y: 294, w: 34, h: 20, dir: "UP", trigDist: 80, invisible: true, rise: 0, active: false });
    door = makeDoor(740, 294 - 52, []);
  } else if (lvl === 20) {
    // THE ULTIMATE TROLL LEVEL (Normal Finale): Disappearing Floor + Fake Checkpoint + Falling Ceiling + Reversed Controls + Chasing Spikes + Gravity Reversal + Teleporting Exit!
    startPlat = makeChunk(0, FLOOR_Y, 114, 46, { isGround: true });
    const disFloor = makeChunk(114, FLOOR_Y, 88, 46, { isGround: true, fakeFloor: true, breakDelay: 14, respawnDelay: 120 });
    midPlat = makeChunk(202, FLOOR_Y, 260, 46, { isGround: true });
    const ceilBridge = makeChunk(404, CEIL_Y, 296, 18, { isGround: true });
    exitPlat = makeChunk(576, FLOOR_Y, 224, 46, { isGround: true });
    plats.push(startPlat, disFloor, midPlat, ceilBridge, exitPlat);
    fakeCheckpoints.push(makeFakeCheckpoint(226, FLOOR_Y - 34));
    crushers.push(makeCrusher(282, CEIL_Y, 68, 40, FLOOR_Y, "DOWN"));
    flipZones.push({ x: 368, y: FLOOR_Y - 82, w: 36, h: 82, fired: false });
    chasingSpikes.push(makeChasingSpike(424, FLOOR_Y, 210, 430, 2.2));
    gravZones.push({ x: 422, y: FLOOR_Y - 82, w: 38, h: 82, targetGrav: -1, cd: 0 }, { x: 646, y: CEIL_Y + 18, w: 48, h: 82, targetGrav: 1, cd: 0 });
    door = makeDoor(738, FLOOR_Y - 52, [{ x: 604, y: FLOOR_Y - 52 }], { teleport: true });

  // ================= LEVELS 21 - 30 (UNTOUCHED - DIFFICULT TIER) =================
  } else if (lvl === 21) {
    startPlat = makeChunk(0, FLOOR_Y, 118, 46, { isGround: true }); midPlat = makeChunk(345, FLOOR_Y - 12, 96, 58, { isGround: true }); exitPlat = makeChunk(625, FLOOR_Y, 175, 46, { isGround: true });
    plats.push(startPlat, makeChunk(118, FLOOR_Y, 82, 46, { isGround: true, fakeFloor: true, breakDelay: 12, respawnDelay: 125, splitDx: -1.1 }), makeChunk(200, FLOOR_Y, 88, 46, { isGround: true, fakeFloor: true, breakDelay: 10, respawnDelay: 125, splitDx: 1.4 }), midPlat, makeChunk(478, FLOOR_Y - 82, 26, 82, { isGround: true, solidBlock: true }), makeChunk(504, FLOOR_Y - 22, 92, 24, { fakeFloor: true, breakDelay: 11, respawnDelay: 125, splitDx: 1.2 }), exitPlat);
    hiddenSpikes.push({ x: 145, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false }, { x: 374, y: FLOOR_Y - 12, w: 38, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false }, { x: 478, y: FLOOR_Y - 56, w: 20, h: 32, dir: "LEFT", trigDist: 64, rise: 0, active: false }, { x: 656, y: FLOOR_Y, w: 38, h: 20, dir: "UP", trigDist: 74, rise: 0, active: false });
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 22) {
    plats.push(makeChunk(0, FLOOR_Y, 278, 46, { isGround: true }), makeChunk(278, FLOOR_Y, 92, 46, { isGround: true, fakeFloor: true, breakDelay: 12, respawnDelay: 125 }), makeChunk(370, FLOOR_Y, 130, 46, { isGround: true }), makeChunk(536, FLOOR_Y - 16, 54, 24, { isGround: true }), makeChunk(624, FLOOR_Y, 176, 46, { isGround: true }));
    crushers.push(makeCrusher(134, CEIL_Y, 74, 42, 184, "DOWN"), makeCrusher(134, H - 14, 74, 42, 198, "UP"), makeCrusher(640, CEIL_Y, 64, 42, FLOOR_Y, "DOWN"));
    accelSaws.push(makeAccelSaw(444, FLOOR_Y - 14, 13, -1, 9.2));
    haz.push(makeSawH(560, FLOOR_Y - 62, 11, 3.6, 498, 634));
    hiddenSpikes.push({ x: 398, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false });
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 23) {
    plats.push(makeChunk(0, FLOOR_Y, 172, 46, { isGround: true }), makeChunk(202, FLOOR_Y - 122, 40, 168, { isGround: true, solidBlock: true }), makeChunk(242, FLOOR_Y - 106, 176, 26, { isGround: true }), makeChunk(555, FLOOR_Y - 68, 245, 114, { isGround: true }));
    springs.push(makeSpring(122, FLOOR_Y - 12, -15.4), makeSpring(376, FLOOR_Y - 106 - 12, -15.0));
    staticSpikes.push(makeSpike(108, CEIL_Y, 112, 22, "DOWN"), makeSpike(362, CEIL_Y, 136, 22, "DOWN"));
    fakeDoors.push({ x: 294, y: FLOOR_Y - 106 - 52, w: 34, h: 52, popped: false, lethal: true });
    portals.push({ entryX: 486, entryY: 162, origX: 486, exitX: 578, exitY: FLOOR_Y - 104, r: 17, shiftDone: false, shiftDx: -26, angle: 0 });
    haz.push(makeSawV(482, 190, 11, 3.2, 92, 275));
    exitAmbush = { trigX: 642, fired: false, kind: "spike", spike: { x: 668, y: FLOOR_Y - 68, w: 36, h: 20, dir: "UP", trigDist: 10, rise: 0, active: false } };
    door = makeDoor(610, FLOOR_Y - 68 - 52, [{ x: 742, y: FLOOR_Y - 68 - 52 }, { x: 526, y: FLOOR_Y - 26, autoNext: true }, { x: 746, y: FLOOR_Y - 68 - 52 }]);
  } else if (lvl === 24) {
    plats.push(makeChunk(0, FLOOR_Y, 96, 46, { isGround: true }), makeChunk(96, FLOOR_Y, 162, 46, { isGround: true, icy: true }), makeChunk(258, FLOOR_Y, 54, 46, { isGround: true, fakeFloor: true, breakDelay: 10, respawnDelay: 125 }), makeChunk(392, FLOOR_Y - 24, 56, 24, { isGround: true, icy: true }), makeChunk(518, FLOOR_Y - 38, 58, 24, { isGround: true, icy: true }), makeChunk(636, FLOOR_Y - 20, 164, 66, { isGround: true, icy: true }));
    flipZones.push({ x: 326, y: 145, w: 46, h: 170, fired: false });
    hiddenSpikes.push({ x: 404, y: FLOOR_Y - 24, w: 30, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false }, { x: 668, y: FLOOR_Y - 20, w: 34, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false });
    haz.push(makeSawH(500, FLOOR_Y - 90, 11, 3.8, 360, 620));
    door = makeDoor(744, FLOOR_Y - 20 - 52, []);
  } else if (lvl === 25) {
    plats.push(makeChunk(0, FLOOR_Y, 178, 46, { isGround: true }), makeChunk(104, CEIL_Y, 376, 18, { isGround: true }), makeChunk(415, FLOOR_Y, 385, 46, { isGround: true }), makeChunk(578, FLOOR_Y - 46, 94, 20, { isGround: true, solidBlock: true }));
    shiftWalls.push(makeShiftWall(328, CEIL_Y + 18, CEIL_Y + 92, 24, 72, 246, 3.4));
    gravZones.push({ x: 130, y: FLOOR_Y - 82, w: 42, h: 82, targetGrav: -1, cd: 0, subtle: true }, { x: 428, y: CEIL_Y + 18, w: 48, h: 84, targetGrav: 1, cd: 0, subtle: true });
    staticSpikes.push(makeSpike(248, CEIL_Y + 18, 44, 18, "DOWN"), makeSpike(578, FLOOR_Y - 46 - 18, 94, 18, "UP"), makeSpike(602, FLOOR_Y - 26, 46, 12, "DOWN"));
    sizeZones.push({ x: 184, y: CEIL_Y + 18, w: 38, h: 74, targetScale: 1.34, label: "GIANT" }, { x: 500, y: FLOOR_Y - 76, w: 38, h: 76, targetScale: 0.62, label: "TINY" });
    portals.push({ entryX: 382, entryY: CEIL_Y + 46, origX: 382, exitX: 454, exitY: CEIL_Y + 46, r: 16, shiftDone: false, shiftDx: -22, angle: 0 });
    haz.push(makeSawH(335, 195, 12, 4.0, 175, 515));
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 26) {
    plats.push(makeChunk(0, FLOOR_Y, 224, 46, { isGround: true }), makeChunk(296, FLOOR_Y, 214, 46, { isGround: true }), makeChunk(582, FLOOR_Y, 218, 46, { isGround: true }), makeChunk(0, 172, 238, 22, { isGround: true }), makeChunk(310, 172, 200, 22, { isGround: true }), makeChunk(582, 172, 218, 22, { isGround: true }));
    spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 }; cloneSpawn = { x: 34, y: 172 - BASE_H - 2 }; cloneDoor = { x: 738, y: 172 - 52, w: 34, h: 52 };
    buttons.push(makeButton(642, FLOOR_Y - 12, { label: "1ST" }), makeButton(378, FLOOR_Y - 12, { label: "2ND" }));
    fakeDoors.push({ x: 446, y: FLOOR_Y - 52, w: 34, h: 52, popped: false, lethal: true });
    haz.push(makeSawH(400, 240, 11, 3.8, 250, 560));
    hiddenSpikes.push({ x: 140, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false }, { x: 392, y: 172, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false }, { x: 690, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false });
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 27) {
    jetpack = true;
    plats.push(makeChunk(0, FLOOR_Y, 116, 46, { isGround: true }), makeChunk(276, 252, 52, 22, { isGround: true }), makeChunk(474, 224, 50, 22, { isGround: true }), makeChunk(676, FLOOR_Y - 36, 124, 82, { isGround: true }));
    staticSpikes.push(makeSpike(135, CEIL_Y, 195, 24, "DOWN"), makeSpike(410, CEIL_Y, 240, 24, "DOWN"), makeSpike(155, H - 22, 480, 22, "UP"));
    accelSaws.push(makeAccelSaw(220, 210, 12, -1, 8.8), makeAccelSaw(570, 175, 12, -1, 9.4));
    haz.push(makeSawV(394, 175, 11, 3.2, 82, 275));
    exitAmbush = { trigX: 604, fired: false, kind: "saw", saw: makeAccelSaw(765, FLOOR_Y - 54, 12, -1, 10.0) };
    door = makeDoor(740, FLOOR_Y - 36 - 52, []);
  } else if (lvl === 28) {
    plats.push(makeChunk(0, FLOOR_Y, 106, 46, { isGround: true }), makeChunk(134, FLOOR_Y - 10, 82, 24, { fakeFloor: true, breakDelay: 12, respawnDelay: 130, splitDx: -0.9 }), makeChunk(256, FLOOR_Y - 24, 86, 24, { fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 1.0 }), makeChunk(386, FLOOR_Y - 14, 54, 24, { isGround: true }), makeChunk(494, FLOOR_Y - 22, 82, 24, { disappear: true, cycleLen: 134, solidLen: 84, stepPhase: 12 }), makeChunk(664, FLOOR_Y - 22, 136, 68, { isGround: true }));
    shiftWalls.push(makeShiftWall(462, CEIL_Y, 190, 22, 92, 355, 3.8));
    crushers.push(makeCrusher(590, CEIL_Y, 54, 40, FLOOR_Y - 22, "DOWN"));
    portals.push({ entryX: 412, entryY: FLOOR_Y - 46, origX: 412, exitX: 526, exitY: FLOOR_Y - 56, r: 16, shiftDone: false, shiftDx: -20, angle: 0 });
    glitchZones.push({ x: 215, y: 120, w: 44, h: 210, fired: false }, { x: 525, y: 120, w: 44, h: 210, fired: false });
    hiddenSpikes.push({ x: 682, y: FLOOR_Y - 22, w: 32, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false });
    haz.push(makeSawH(400, 180, 12, 4.5, 165, 635));
    door = makeDoor(740, FLOOR_Y - 22 - 52, []);
  } else if (lvl === 29) {
    autoRunner = true; autoSpeed = 4.35;
    plats.push(makeChunk(0, FLOOR_Y, 146, 46, { isGround: true }), makeChunk(210, FLOOR_Y, 152, 46, { isGround: true, icy: true, fakeFloor: true, breakDelay: 38, respawnDelay: 120 }), makeChunk(398, FLOOR_Y - 82, 28, 128, { isGround: true, solidBlock: true }), makeChunk(458, FLOOR_Y - 46, 120, 24, { breakable: true, stairDir: "H", breakDelay: 18, respawnDelay: 125 }), makeChunk(634, FLOOR_Y - 46, 166, 92, { isGround: true }));
    springs.push(makeSpring(320, FLOOR_Y - 12, -14.8));
    staticSpikes.push(makeSpike(362, CEIL_Y, 102, 22, "DOWN"), makeSpike(398, FLOOR_Y - 82 - 18, 28, 18, "UP"), makeSpike(478, CEIL_Y + 95, 96, 18, "DOWN"));
    haz.push(makeSawV(606, 195, 11, 3.6, 118, 265));
    exitAmbush = { trigX: 646, fired: false, kind: "spike", spike: { x: 688, y: FLOOR_Y - 46, w: 34, h: 20, dir: "UP", trigDist: 10, rise: 0, active: false } };
    door = makeDoor(750, FLOOR_Y - 46 - 52, []);
  } else if (lvl === 30) {
    plats.push(makeChunk(0, FLOOR_Y, 96, 46, { isGround: true }), makeChunk(96, FLOOR_Y, 78, 46, { isGround: true, fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 0.9 }), makeChunk(174, FLOOR_Y, 186, 46, { isGround: true }), makeChunk(414, FLOOR_Y - 12, 156, 58, { isGround: true, icy: true }), makeChunk(596, FLOOR_Y - 68, 204, 114, { isGround: true }));
    crushers.push(makeCrusher(224, CEIL_Y, 64, 42, 182, "DOWN"), makeCrusher(224, H - 14, 64, 42, 198, "UP"), makeCrusher(668, CEIL_Y, 54, 40, FLOOR_Y - 68, "DOWN"));
    shiftWalls.push(makeShiftWall(320, CEIL_Y, 210, 20, 62, 240, 3.6));
    flipZones.push({ x: 368, y: 145, w: 40, h: 170, fired: false });
    haz.push(makeSawV(388, 175, 11, 3.5, 95, 275));
    accelSaws.push(makeAccelSaw(496, FLOOR_Y - 26, 12, -1, 9.6));
    glitchZones.push({ x: 526, y: 100, w: 36, h: 220, fired: false });
    springs.push(makeSpring(530, FLOOR_Y - 12 - 12, -14.4));
    staticSpikes.push(makeSpike(430, CEIL_Y, 160, 22, "DOWN"));
    fakeDoors.push({ x: 618, y: FLOOR_Y - 68 - 52, w: 34, h: 52, popped: false, lethal: true });
    exitAmbush = { trigX: 658, fired: false, kind: "saw", saw: makeAccelSaw(782, FLOOR_Y - 82, 11, -1, 10.2) };
    door = makeDoor(716, FLOOR_Y - 68 - 52, [{ x: 754, y: FLOOR_Y - 68 - 52 }, { x: 576, y: FLOOR_Y - 26, autoNext: true }, { x: 754, y: FLOOR_Y - 68 - 52 }]);
  }

  return {
    idx, lvl, tier, flowDir, hasWrap: false, jetpack, autoRunner, autoSpeed, maxJumps,
    roleReversal, roleSwitch, mimicDoor, exitAmbush,
    plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls, portals, sizeZones, gravZones, ruleZones,
    pushBlocks, buttons, flipZones, crushers, springs, accelSaws, glitchZones, staticSpikes,
    fakeHazards, chasers, camZones, shiftWalls, fakeCheckpoints, chasingSpikes,
    spawn, cloneSpawn, cloneDoor, door
  };
}

export const levels = Object.freeze({
  TOTAL_LEVELS, MAX_FAILS, W, H, FLOOR_Y, CEIL_Y, BASE_W, BASE_H,
  tierOf, trickLine, teaserFor, watchOutFor, getRevealedTricks, buildStage
});