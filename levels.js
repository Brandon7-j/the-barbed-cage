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
    icy: !!o.icy, solidBlock: !!o.solidBlock, splitDx: o.splitDx || 0,
    shrinkRate: o.shrinkRate || 0, minW: o.minW || 18, hiddenUntilBtn: !!o.hiddenUntilBtn,
    disappear: !!o.disappear, cycleLen: o.cycleLen || 156, solidLen: o.solidLen || 96,
    stepPhase: o.stepPhase || 0, gone: !!o.hiddenUntilBtn, warnBlink: false,
    stairDir: o.stairDir || null, state: "solid", breakDelay: o.breakDelay || 22,
    timer: 0, fallVy: 0, respawnTimer: 0, respawnDelay: o.respawnDelay || 155,
    moveAmp: o.moveAmp || 0, moveSpd: o.moveSpd || 0, phase: o.phase || 0
  };
}
const makePushBlock = (x, y, s = 30) => ({ x: Math.round(x), origX: Math.round(x), y: Math.round(y), origY: Math.round(y), w: s, h: s, vy: 0, respawnTimer: 0 });
const makeButton = (x, y, o = {}) => ({ x: Math.round(x), y: Math.round(y), w: 36, h: 12, pressed: false, twist: o.twist || null, label: o.label || "BTN" });
const makeSawH = (x, y, r, vx, minX, maxX) => ({ kind: "H", x, y, r, vx, vy: 0, minX, maxX, minY: y, maxY: y, a: 0 });
const makeSawV = (x, y, r, vy, minY, maxY) => ({ kind: "V", x, y, r, vx: 0, vy, minX: x, maxX: x, minY, maxY, a: 0 });
const makeDoor = (x, y, stops) => ({ x: Math.round(x), y: Math.round(y), w: 34, h: 52, targetX: Math.round(x), targetY: Math.round(y), stops: stops || [], stopIdx: 0, cd: 0 });
const makeCrusher = (x, origY, w, h, stopY, dir = "DOWN") => ({ x: Math.round(x), origY: Math.round(origY), y: Math.round(origY), w: Math.round(w), h: Math.round(h), stopY: Math.round(stopY), dir, state: "idle", timer: 0 });
const makeShiftWall = (x, y, targetY, w, h, trigX, spd = 3.2) => ({ x: Math.round(x), y: Math.round(y), origY: Math.round(y), targetY: Math.round(targetY), w: Math.round(w), h: Math.round(h), trigX: Math.round(trigX), triggered: false, spd });
const makeSpring = (x, y, power = -15.0) => ({ x: Math.round(x), y: Math.round(y), w: 34, h: 12, power, bounceAnim: 0 });
const makeAccelSaw = (x, y, r = 13, dir = -1, maxVx = 9.0) => ({ x: Math.round(x), origX: Math.round(x), y: Math.round(y), r, launchDir: dir, dir, vx: 0, accel: 0.42, maxVx, state: "idle", respawnTimer: 0, a: 0 });
const makeSpike = (x, y, w, h, dir = "DOWN") => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), dir });
const clampDoorX = (plat, rawX) => Math.round(Math.max(plat.x + 8, Math.min(plat.x + plat.w - 42, rawX)));

function buildStage(idx) {
  const lvl = idx + 1, tier = tierOf(lvl), tricks = pairAt(idx), has = (t) => tricks.indexOf(t) !== -1;
  const plats = [], haz = [], fakeDoors = [], hiddenSpikes = [], coinBombs = [], spikeBalls = [], portals = [];
  const sizeZones = [], gravZones = [], ruleZones = [], pushBlocks = [], buttons = [], flipZones = [];
  const crushers = [], springs = [], accelSaws = [], glitchZones = [], staticSpikes = [], fakeHazards = [];
  const chasers = [], camZones = [], shiftWalls = [];

  let spawn = { x: 34, y: FLOOR_Y - BASE_H - 2 }, cloneSpawn = null, cloneDoor = null;
  let door = makeDoor(W - 64, FLOOR_Y - 52, []);
  let exitPlat = null, midPlat = null, startPlat = null, flowDir = "RIGHT";
  let jetpack = false, autoRunner = false, autoSpeed = 3.9, maxJumps = 2;
  let roleReversal = false, roleSwitch = null, mimicDoor = null, exitAmbush = null;

  // ================= LEVELS 10 - 15 (EXISTING + ALL 10 LEVEL DEVIL-EST MECHANICS) =================
  if (lvl === 10) {
    // Existing: Timed Spike Ball + Shifting Portal | Added: Reversed Controls + Fake vs Real Hazards + Jump Spikes
    startPlat = makeChunk(0, FLOOR_Y, 240, 46, { isGround: true });
    midPlat = makeChunk(290, FLOOR_Y - 28, 210, 74, { isGround: true });
    exitPlat = makeChunk(555, FLOOR_Y, 245, 46, { isGround: true });
    plats.push(startPlat, midPlat, exitPlat);
    flipZones.push({ x: 162, y: FLOOR_Y - 82, w: 36, h: 82, fired: false }, { x: 462, y: FLOOR_Y - 110, w: 36, h: 82, fired: false });
    fakeHazards.push(
      { kind: "spike", x: 102, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false },
      { kind: "saw", x: 396, y: FLOOR_Y - 46, r: 14, a: 0, revealed: false },
      { kind: "spike", x: 656, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false }
    );
    hiddenSpikes.push(
      { x: 326, y: FLOOR_Y - 28, w: 34, h: 20, dir: "UP", trigDist: 62, onJump: true, rise: 0, active: false },
      { x: 596, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false }
    );
    spikeBalls.push({ anchorX: 264, anchorY: 16, len: 165, angle: 0, amp: 0.65, spd: 0.042, r: 11, x: 264, y: 181 });
    portals.push({ entryX: 430, entryY: FLOOR_Y - 58, origX: 430, exitX: 576, exitY: FLOOR_Y - 30, r: 17, shiftDone: false, shiftDx: -28, angle: 0 });
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 11) {
    // Existing: Fake Floor + Hidden Spikes | Added: Shrinking & Shifting Platforms + Ceiling/Floor Spikes + Surprise Saw
    startPlat = makeChunk(0, FLOOR_Y, 115, 46, { isGround: true });
    const shr1 = makeChunk(148, FLOOR_Y - 20, 110, 24, { shrinkRate: 1.0, minW: 16, respawnDelay: 120 });
    const mov1 = makeChunk(296, FLOOR_Y - 52, 98, 24, { moveAmp: 26, moveSpd: 0.04, phase: 0, shrinkRate: 0.65, minW: 20, respawnDelay: 130 });
    const ceilAnchor = makeChunk(392, 152, 110, 20, { isGround: true, solidBlock: true });
    const fake1 = makeChunk(446, FLOOR_Y - 46, 110, 24, { fakeFloor: true, breakDelay: 16, shrinkRate: 0.85, minW: 18, respawnDelay: 120 });
    exitPlat = makeChunk(610, FLOOR_Y - 20, 190, 66, { isGround: true });
    plats.push(startPlat, shr1, mov1, ceilAnchor, fake1, exitPlat);
    hiddenSpikes.push(
      { x: 426, y: 172, w: 40, h: 20, dir: "DOWN", trigDist: 82, rise: 0, active: false },
      { x: 646, y: FLOOR_Y - 20, w: 36, h: 20, dir: "UP", trigDist: 82, onJump: true, rise: 0, active: false }
    );
    accelSaws.push(makeAccelSaw(704, FLOOR_Y - 34, 12, -1, 8.2));
    door = makeDoor(744, FLOOR_Y - 20 - 52, []);
  } else if (lvl === 12) {
    // Existing: Disappearing Step + Timed Spike Ball | Added: Fake Doors & Goal Trolls + Button Twists
    startPlat = makeChunk(0, FLOOR_Y, 275, 46, { isGround: true });
    const dis1 = makeChunk(288, FLOOR_Y - 8, 128, 22, { disappear: true, cycleLen: 152, solidLen: 102, stepPhase: 0, hiddenUntilBtn: true });
    const upperPlat = makeChunk(108, FLOOR_Y - 96, 142, 22, { isGround: true });
    midPlat = makeChunk(430, FLOOR_Y - 24, 155, 70, { isGround: true });
    exitPlat = makeChunk(620, FLOOR_Y - 64, 180, 110, { isGround: true });
    plats.push(startPlat, dis1, upperPlat, midPlat, exitPlat);
    spikeBalls.push({ anchorX: 354, anchorY: 16, len: 165, angle: 0, amp: 0.65, spd: 0.044, r: 11, x: 354, y: 181 });
    fakeDoors.push(
      { x: 222, y: FLOOR_Y - 52, w: 34, h: 52, popped: false, lethal: false },
      { x: 472, y: FLOOR_Y - 24 - 52, w: 34, h: 52, popped: false, lethal: true }
    );
    buttons.push(
      makeButton(160, FLOOR_Y - 96 - 12, { twist: "revealBridge", label: "BRIDGE" }),
      makeButton(536, FLOOR_Y - 24 - 12, { twist: "flipControls", label: "UNLOCK" })
    );
    door = makeDoor(658, FLOOR_Y - 64 - 52, [{ x: 744, y: FLOOR_Y - 64 - 52 }, { x: 636, y: FLOOR_Y - 64 - 52 }]);
  } else if (lvl === 13) {
    // Existing: Coin Bomb + Size Shift | Added: Action Restrictions (1 Jump + No Backtrack) + Camera Zoom/Pan/Flash
    maxJumps = 1;
    startPlat = makeChunk(0, FLOOR_Y, 175, 46, { isGround: true });
    const p1 = makeChunk(224, FLOOR_Y - 28, 122, 24, { isGround: true });
    const p2 = makeChunk(386, FLOOR_Y - 54, 122, 24, { isGround: true });
    const p3 = makeChunk(546, FLOOR_Y - 26, 102, 24, { fakeFloor: true, breakDelay: 22, respawnDelay: 130 });
    exitPlat = makeChunk(682, FLOOR_Y, 118, 46, { isGround: true });
    plats.push(startPlat, p1, p2, p3, exitPlat);
    ruleZones.push({ x: 118, y: FLOOR_Y - 84, w: 38, h: 84, forbidDir: "LEFT", fired: false });
    sizeZones.push({ x: 256, y: FLOOR_Y - 98, w: 36, h: 70, targetScale: 0.72, label: "TINY" });
    coinBombs.push({ x: 446, y: FLOOR_Y - 82, r: 10, state: "coin", timer: 0, fuse: 26, blastR: 42, boomLife: 0, reform: 0 });
    camZones.push(
      { x: 205, y: 120, w: 46, h: 220, zoom: 1.5, panX: 36, panY: -10, flash: true, dur: 145, fired: false },
      { x: 472, y: 120, w: 46, h: 220, zoom: 1.32, panX: -48, panY: 12, flash: true, dur: 115, fired: false }
    );
    hiddenSpikes.push({ x: 406, y: FLOOR_Y - 54, w: 30, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false });
    haz.push(makeSawV(522, 200, 11, 2.7, 130, 296));
    door = makeDoor(740, FLOOR_Y - 52, []);
  } else if (lvl === 14) {
    // Existing: Hidden Spikes + Crate Push | Added: Clones + Chasing Enemy + Surprise Saw
    const b1 = makeChunk(0, FLOOR_Y, 224, 46, { isGround: true });
    const b2 = makeChunk(288, FLOOR_Y, 206, 46, { isGround: true });
    const b3 = makeChunk(558, FLOOR_Y, 242, 46, { isGround: true });
    const t1 = makeChunk(0, 172, 232, 22, { isGround: true });
    const t2 = makeChunk(296, 172, 198, 22, { isGround: true });
    const t3 = makeChunk(558, 172, 242, 22, { isGround: true });
    plats.push(b1, b2, b3, t1, t2, t3);
    spawn = { x: 64, y: FLOOR_Y - BASE_H - 2 };
    cloneSpawn = { x: 64, y: 172 - BASE_H - 2 };
    cloneDoor = { x: 740, y: 172 - 52, w: 34, h: 52 };
    door = makeDoor(740, FLOOR_Y - 52, []);
    pushBlocks.push(makePushBlock(146, FLOOR_Y - 30, 28));
    chasers.push({ x: -20, y: FLOOR_Y - 18, origX: -20, origY: FLOOR_Y - 18, r: 15, speed: 2.0, maxSpeed: 3.35, active: false, delay: 34, a: 0 });
    accelSaws.push(makeAccelSaw(412, FLOOR_Y - 14, 12, -1, 7.6));
    hiddenSpikes.push(
      { x: 356, y: 172, w: 34, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false },
      { x: 636, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false }
    );
  } else if (lvl === 15) {
    // Existing: Shifting Portal + Coin Bomb | Added: Role Reversal (Chasing Mimic Door + SAFE? Spike Switch) + Shrinking Ledge + Camera Zoom
    roleReversal = true;
    const ground = makeChunk(0, FLOOR_Y, W, 46, { isGround: true });
    const leftLedge = makeChunk(92, FLOOR_Y - 82, 130, 22, { isGround: true, shrinkRate: 0.45, minW: 42, respawnDelay: 120 });
    midPlat = makeChunk(334, FLOOR_Y - 116, 132, 22, { isGround: true });
    const rightLedge = makeChunk(578, FLOOR_Y - 82, 130, 22, { isGround: true });
    plats.push(ground, leftLedge, midPlat, rightLedge);
    mimicDoor = { x: 688, y: FLOOR_Y - 52, origX: 688, origY: FLOOR_Y - 52, w: 34, h: 52, speed: 2.35, tamed: false };
    roleSwitch = { x: 382, y: FLOOR_Y - 116 - 22, w: 36, h: 22, triggered: false };
    coinBombs.push({ x: 642, y: FLOOR_Y - 110, r: 10, state: "coin", timer: 0, fuse: 24, blastR: 42, boomLife: 0, reform: 0 });
    portals.push({ entryX: 152, entryY: FLOOR_Y - 110, origX: 152, exitX: 358, exitY: FLOOR_Y - 144, r: 16, shiftDone: false, shiftDx: 24, angle: 0 });
    fakeHazards.push(
      { kind: "spike", x: 245, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false, flipOnRole: true },
      { kind: "spike", x: 515, y: FLOOR_Y - 20, w: 42, h: 20, dir: "UP", revealed: false, flipOnRole: true }
    );
    camZones.push({ x: 235, y: 110, w: 42, h: 204, zoom: 1.28, panX: 0, panY: 0, flash: true, dur: 85, fired: false });
    door = makeDoor(688, FLOOR_Y - 52, []);

  // ================= DIFFICULT TIER: LEVELS 21 - 30 (EXISTING + ALL 20 LEVEL DEVIL CHALLENGES, HARDEST LAST) =================
  } else if (lvl === 21) {
    startPlat = makeChunk(0, FLOOR_Y, 118, 46, { isGround: true });
    midPlat = makeChunk(345, FLOOR_Y - 12, 96, 58, { isGround: true });
    const wallPillar = makeChunk(478, FLOOR_Y - 82, 26, 82, { isGround: true, solidBlock: true });
    exitPlat = makeChunk(625, FLOOR_Y, 175, 46, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(118, FLOOR_Y, 82, 46, { isGround: true, fakeFloor: true, breakDelay: 12, respawnDelay: 125, splitDx: -1.1 }),
      makeChunk(200, FLOOR_Y, 88, 46, { isGround: true, fakeFloor: true, breakDelay: 10, respawnDelay: 125, splitDx: 1.4 }),
      midPlat, wallPillar,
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
    // Existing: Accel Saws + Ceiling Crushes | Added: Disappearing Floor Gap + Squeezed Ceiling-to-Floor Crushers + Narrow Saw Path + Tight Jump
    startPlat = makeChunk(0, FLOOR_Y, 278, 46, { isGround: true });
    const disGap = makeChunk(278, FLOOR_Y, 92, 46, { isGround: true, fakeFloor: true, breakDelay: 12, respawnDelay: 125 });
    const midDeck = makeChunk(370, FLOOR_Y, 130, 46, { isGround: true });
    const tinyStep = makeChunk(536, FLOOR_Y - 16, 54, 24, { isGround: true });
    exitPlat = makeChunk(624, FLOOR_Y, 176, 46, { isGround: true });
    plats.push(startPlat, disGap, midDeck, tinyStep, exitPlat);
    // Squeezed Ceiling-to-Floor Crusher Pair!
    crushers.push(
      makeCrusher(134, CEIL_Y, 74, 42, 184, "DOWN"),
      makeCrusher(134, H - 14, 74, 42, 198, "UP"),
      makeCrusher(640, CEIL_Y, 64, 42, FLOOR_Y, "DOWN")
    );
    accelSaws.push(makeAccelSaw(444, FLOOR_Y - 14, 13, -1, 9.2));
    haz.push(makeSawH(560, FLOOR_Y - 62, 11, 3.6, 498, 634));
    hiddenSpikes.push({ x: 398, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 70, rise: 0, active: false });
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 23) {
    // Existing: Over-Charged Springs + Running Exit Door | Added: Fake Door + Shifting Portal + Mid-Air Saw + Rapid Near-Exit Spike Ambush
    startPlat = makeChunk(0, FLOOR_Y, 172, 46, { isGround: true });
    const wall = makeChunk(202, FLOOR_Y - 122, 40, 168, { isGround: true, solidBlock: true });
    midPlat = makeChunk(242, FLOOR_Y - 106, 176, 26, { isGround: true });
    exitPlat = makeChunk(555, FLOOR_Y - 68, 245, 114, { isGround: true });
    plats.push(startPlat, wall, midPlat, exitPlat);
    springs.push(makeSpring(122, FLOOR_Y - 12, -15.4), makeSpring(376, FLOOR_Y - 106 - 12, -15.0));
    staticSpikes.push(makeSpike(108, CEIL_Y, 112, 22, "DOWN"), makeSpike(362, CEIL_Y, 136, 22, "DOWN"));
    fakeDoors.push({ x: 294, y: FLOOR_Y - 106 - 52, w: 34, h: 52, popped: false, lethal: true });
    portals.push({ entryX: 486, entryY: 162, origX: 486, exitX: 578, exitY: FLOOR_Y - 104, r: 17, shiftDone: false, shiftDx: -26, angle: 0 });
    haz.push(makeSawV(482, 190, 11, 3.2, 92, 275)); // mid-air arc blocker
    exitAmbush = { trigX: 642, fired: false, kind: "spike", spike: { x: 668, y: FLOOR_Y - 68, w: 36, h: 20, dir: "UP", trigDist: 10, rise: 0, active: false } };
    door = makeDoor(610, FLOOR_Y - 68 - 52, [{ x: 742, y: FLOOR_Y - 68 - 52 }, { x: 526, y: FLOOR_Y - 26, autoNext: true }, { x: 746, y: FLOOR_Y - 68 - 52 }]);
  } else if (lvl === 24) {
    // Existing: Ice Momentum + Mid-Jump Flip | Added: Disappearing Floor Gap + Blind Wide Jump + Precision Small Ledges + Moving Saw
    startPlat = makeChunk(0, FLOOR_Y, 96, 46, { isGround: true });
    const ice1 = makeChunk(96, FLOOR_Y, 162, 46, { isGround: true, icy: true });
    const disBridge = makeChunk(258, FLOOR_Y, 54, 46, { isGround: true, fakeFloor: true, breakDelay: 10, respawnDelay: 125 });
    const smallLedge1 = makeChunk(392, FLOOR_Y - 24, 56, 24, { isGround: true, icy: true });
    const smallLedge2 = makeChunk(518, FLOOR_Y - 38, 58, 24, { isGround: true, icy: true });
    exitPlat = makeChunk(636, FLOOR_Y - 20, 164, 66, { isGround: true, icy: true });
    plats.push(startPlat, ice1, disBridge, smallLedge1, smallLedge2, exitPlat);
    flipZones.push({ x: 326, y: 145, w: 46, h: 170, fired: false });
    hiddenSpikes.push(
      { x: 404, y: FLOOR_Y - 24, w: 30, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false },
      { x: 668, y: FLOOR_Y - 20, w: 34, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false }
    );
    haz.push(makeSawH(500, FLOOR_Y - 90, 11, 3.8, 360, 620));
    door = makeDoor(744, FLOOR_Y - 20 - 52, []);
  } else if (lvl === 25) {
    // Existing: Sudden Gravity Flips + Hitbox Shift | Added: Shifting Corridor Wall + Narrow Spike Corridor (Above & Below) + Multi-Tier + Portal
    startPlat = makeChunk(0, FLOOR_Y, 178, 46, { isGround: true });
    const ceilRun = makeChunk(104, CEIL_Y, 376, 18, { isGround: true });
    const lowBridge = makeChunk(415, FLOOR_Y, 385, 46, { isGround: true });
    const lowTunnelBeam = makeChunk(578, FLOOR_Y - 46, 94, 20, { isGround: true, solidBlock: true });
    plats.push(startPlat, ceilRun, lowBridge, lowTunnelBeam);
    shiftWalls.push(makeShiftWall(328, CEIL_Y + 18, CEIL_Y + 92, 24, 72, 246, 3.4));
    gravZones.push(
      { x: 130, y: FLOOR_Y - 82, w: 42, h: 82, targetGrav: -1, cd: 0, subtle: true },
      { x: 428, y: CEIL_Y + 18, w: 48, h: 84, targetGrav: 1, cd: 0, subtle: true }
    );
    staticSpikes.push(
      makeSpike(248, CEIL_Y + 18, 44, 18, "DOWN"),
      makeSpike(578, FLOOR_Y - 46 - 18, 94, 18, "UP"),
      makeSpike(602, FLOOR_Y - 26, 46, 12, "DOWN") // narrow ceiling teeth inside low tunnel!
    );
    sizeZones.push(
      { x: 184, y: CEIL_Y + 18, w: 38, h: 74, targetScale: 1.34, label: "GIANT" },
      { x: 500, y: FLOOR_Y - 76, w: 38, h: 76, targetScale: 0.62, label: "TINY" }
    );
    portals.push({ entryX: 382, entryY: CEIL_Y + 46, origX: 382, exitX: 454, exitY: CEIL_Y + 46, r: 16, shiftDone: false, shiftDx: -22, angle: 0 });
    haz.push(makeSawH(335, 195, 12, 4.0, 175, 515));
    door = makeDoor(744, FLOOR_Y - 52, []);
  } else if (lvl === 26) {
    // Existing: Clone Doors + Proximity Spikes | Added: Multi-Tier Back-and-Forth Gauntlet + Double-Back Trap Route + Fake Door + Mid-Air Saw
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
    // Must hit right-side button, double back to mid button (dodging decoy & mid-air saw), then push to exit!
    buttons.push(makeButton(642, FLOOR_Y - 12, { label: "1ST" }), makeButton(378, FLOOR_Y - 12, { label: "2ND" }));
    fakeDoors.push({ x: 446, y: FLOOR_Y - 52, w: 34, h: 52, popped: false, lethal: true });
    haz.push(makeSawH(400, 240, 11, 3.8, 250, 560));
    hiddenSpikes.push(
      { x: 140, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false },
      { x: 392, y: 172, w: 36, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false },
      { x: 690, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 72, rise: 0, active: false }
    );
    door = makeDoor(738, FLOOR_Y - 52, []);
  } else if (lvl === 27) {
    // Existing: Jetpack Fuel & Drift + Accelerating Saws | Added: Narrow Spikes Above & Below + Precision Refuel Ledges + Mid-Air Saw + Rapid Exit Saw
    jetpack = true;
    startPlat = makeChunk(0, FLOOR_Y, 116, 46, { isGround: true });
    const refuel1 = makeChunk(276, 252, 52, 22, { isGround: true });
    const refuel2 = makeChunk(474, 224, 50, 22, { isGround: true });
    exitPlat = makeChunk(676, FLOOR_Y - 36, 124, 82, { isGround: true });
    plats.push(startPlat, refuel1, refuel2, exitPlat);
    staticSpikes.push(
      makeSpike(135, CEIL_Y, 195, 24, "DOWN"),
      makeSpike(410, CEIL_Y, 240, 24, "DOWN"),
      makeSpike(155, H - 22, 480, 22, "UP")
    );
    accelSaws.push(makeAccelSaw(220, 210, 12, -1, 8.8), makeAccelSaw(570, 175, 12, -1, 9.4));
    haz.push(makeSawV(394, 175, 11, 3.2, 82, 275));
    exitAmbush = { trigX: 604, fired: false, kind: "saw", saw: makeAccelSaw(765, FLOOR_Y - 54, 12, -1, 10.0) };
    door = makeDoor(740, FLOOR_Y - 36 - 52, []);
  } else if (lvl === 28) {
    // Existing: Glitch Fake-Crash + Delayed Collapses | Added: Shifting Corridor Wall + Teleporting Portal + Squeezed Crusher + Blind Glitch Jump + Small Ledges
    startPlat = makeChunk(0, FLOOR_Y, 106, 46, { isGround: true });
    const tinySafe = makeChunk(386, FLOOR_Y - 14, 54, 24, { isGround: true });
    exitPlat = makeChunk(664, FLOOR_Y - 22, 136, 68, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(134, FLOOR_Y - 10, 82, 24, { fakeFloor: true, breakDelay: 12, respawnDelay: 130, splitDx: -0.9 }),
      makeChunk(256, FLOOR_Y - 24, 86, 24, { fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 1.0 }),
      tinySafe,
      makeChunk(494, FLOOR_Y - 22, 82, 24, { disappear: true, cycleLen: 134, solidLen: 84, stepPhase: 12 }),
      exitPlat
    );
    shiftWalls.push(makeShiftWall(462, CEIL_Y, 190, 22, 92, 355, 3.8));
    crushers.push(makeCrusher(590, CEIL_Y, 54, 40, FLOOR_Y - 22, "DOWN"));
    portals.push({ entryX: 412, entryY: FLOOR_Y - 46, origX: 412, exitX: 526, exitY: FLOOR_Y - 56, r: 16, shiftDone: false, shiftDx: -20, angle: 0 });
    glitchZones.push({ x: 215, y: 120, w: 44, h: 210, fired: false }, { x: 525, y: 120, w: 44, h: 210, fired: false });
    hiddenSpikes.push({ x: 682, y: FLOOR_Y - 22, w: 32, h: 20, dir: "UP", trigDist: 68, rise: 0, active: false });
    haz.push(makeSawH(400, 180, 12, 4.5, 165, 635));
    door = makeDoor(740, FLOOR_Y - 22 - 52, []);
  } else if (lvl === 29) {
    // Existing: Auto-Runner + Over-Charged Springs + Ice | Added: High-Speed 4.35 + Disappearing Gap + Mid-Air Arc Saw + Narrow Spike Corridor + Rapid Exit Spike
    autoRunner = true; autoSpeed = 4.35;
    startPlat = makeChunk(0, FLOOR_Y, 146, 46, { isGround: true });
    const p2 = makeChunk(210, FLOOR_Y, 152, 46, { isGround: true, icy: true, fakeFloor: true, breakDelay: 38, respawnDelay: 120 });
    const hurdle = makeChunk(398, FLOOR_Y - 82, 28, 128, { isGround: true, solidBlock: true });
    const p3 = makeChunk(458, FLOOR_Y - 46, 120, 24, { breakable: true, stairDir: "H", breakDelay: 18, respawnDelay: 125 });
    exitPlat = makeChunk(634, FLOOR_Y - 46, 166, 92, { isGround: true });
    plats.push(startPlat, p2, hurdle, p3, exitPlat);
    springs.push(makeSpring(320, FLOOR_Y - 12, -14.8));
    staticSpikes.push(
      makeSpike(362, CEIL_Y, 102, 22, "DOWN"),
      makeSpike(398, FLOOR_Y - 82 - 18, 28, 18, "UP"),
      makeSpike(478, CEIL_Y + 95, 96, 18, "DOWN") // narrow ceiling spikes over p3!
    );
    haz.push(makeSawV(606, 195, 11, 3.6, 118, 265));
    exitAmbush = { trigX: 646, fired: false, kind: "spike", spike: { x: 688, y: FLOOR_Y - 46, w: 34, h: 20, dir: "UP", trigDist: 10, rise: 0, active: false } };
    door = makeDoor(750, FLOOR_Y - 46 - 52, []);
  } else if (lvl === 30) {
    // FINAL BOSS GAUNTLET (HARDEST LAST): Every top challenge combined in clean 3-second segments, zero checkpoints!
    startPlat = makeChunk(0, FLOOR_Y, 96, 46, { isGround: true });
    const midRun = makeChunk(174, FLOOR_Y, 186, 46, { isGround: true });
    const flipDeck = makeChunk(414, FLOOR_Y - 12, 156, 58, { isGround: true, icy: true });
    exitPlat = makeChunk(596, FLOOR_Y - 68, 204, 114, { isGround: true });
    plats.push(
      startPlat,
      makeChunk(96, FLOOR_Y, 78, 46, { isGround: true, fakeFloor: true, breakDelay: 11, respawnDelay: 130, splitDx: 0.9 }),
      midRun, flipDeck, exitPlat
    );
    // Squeezed Ceiling-to-Floor Crushers + Final Gauntlet Crusher right before the exit!
    crushers.push(
      makeCrusher(224, CEIL_Y, 64, 42, 182, "DOWN"),
      makeCrusher(224, H - 14, 64, 42, 198, "UP"),
      makeCrusher(668, CEIL_Y, 54, 40, FLOOR_Y - 68, "DOWN")
    );
    shiftWalls.push(makeShiftWall(320, CEIL_Y, 210, 20, 62, 240, 3.6));
    flipZones.push({ x: 368, y: 145, w: 40, h: 170, fired: false });
    haz.push(makeSawV(388, 175, 11, 3.5, 95, 275)); // mid-air arc blocker
    accelSaws.push(makeAccelSaw(496, FLOOR_Y - 26, 12, -1, 9.6));
    glitchZones.push({ x: 526, y: 100, w: 36, h: 220, fired: false });
    springs.push(makeSpring(530, FLOOR_Y - 12 - 12, -14.4));
    staticSpikes.push(makeSpike(430, CEIL_Y, 160, 22, "DOWN"));
    fakeDoors.push({ x: 618, y: FLOOR_Y - 68 - 52, w: 34, h: 52, popped: false, lethal: true });
    exitAmbush = { trigX: 658, fired: false, kind: "saw", saw: makeAccelSaw(782, FLOOR_Y - 82, 11, -1, 10.2) };
    door = makeDoor(716, FLOOR_Y - 68 - 52, [
      { x: 754, y: FLOOR_Y - 68 - 52 },
      { x: 576, y: FLOOR_Y - 26, autoNext: true },
      { x: 754, y: FLOOR_Y - 68 - 52 }
    ]);
  } else {
    // ================= EASY (1-9) & NORMAL (16-20) PRESERVED =================
    let breakDelay = 24, bw = 92, spd = 2.6, respawnDelay = 155, moveAmp = 0, moveSpd = 0, fakeDelay = 15, bombFuse = 30, spikeTrig = 78, cycleLen = 160, solidLen = 104;
    if (lvl <= 9) {
      const t = Math.max(0, (lvl - 1) / 9);
      breakDelay = Math.round(24 - t * 8); bw = Math.round(96 - t * 14); spd = 2.5 + t * 1.1; fakeDelay = Math.round(18 - t * 5); bombFuse = Math.round(34 - t * 6); spikeTrig = 72;
    } else {
      const t = (lvl - 11) / 9;
      breakDelay = Math.round(15 - t * 5); bw = Math.round(80 - t * 8); spd = 3.7 + t * 1.1; respawnDelay = 170; moveAmp = 16 + Math.round(t * 10); moveSpd = 0.032 + t * 0.016; fakeDelay = Math.round(12 - t * 4); bombFuse = Math.round(26 - t * 5); spikeTrig = 84; cycleLen = 142; solidLen = 88;
    }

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
      plats.push(startPlat, makeChunk(140, FLOOR_Y - 16, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0 }), makeChunk(268, FLOOR_Y - 36, bw, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay }), makeChunk(398, FLOOR_Y - 18, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 78, moveAmp: 14, moveSpd: 0.025, phase: 0.5 }), makeChunk(528, FLOOR_Y - 36, 86, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), exitPlat);
    } else if (lvl === 4) {
      const exitY = FLOOR_Y - 190;
      startPlat = makeChunk(0, FLOOR_Y, 134, 46, { isGround: true }); exitPlat = makeChunk(W - 210, exitY, 210, 26, { isGround: true });
      plats.push(startPlat, makeChunk(174, FLOOR_Y - 48, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0 }), makeChunk(330, FLOOR_Y - 98, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), makeChunk(188, FLOOR_Y - 146, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 68 }), makeChunk(370, exitY, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), exitPlat);
      door = makeDoor(W - 64, exitY - 52, []);
      hiddenSpikes.push({ x: W - 165, y: exitY, w: 36, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false }, { x: 74, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false });
    } else if (lvl === 5) {
      const exitY = FLOOR_Y - 188;
      startPlat = makeChunk(0, FLOOR_Y, 96, 46, { isGround: true }); midPlat = makeChunk(386, FLOOR_Y - 30, 90, 26, { isGround: true }); exitPlat = makeChunk(W - 126, exitY, 126, 26, { isGround: true });
      plats.push(startPlat, makeChunk(122, FLOOR_Y - 16, bw, 24, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay }), makeChunk(256, FLOOR_Y - 30, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), midPlat, makeChunk(508, FLOOR_Y - 80, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), makeChunk(380, FLOOR_Y - 134, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), makeChunk(524, exitY, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), exitPlat);
      door = makeDoor(W - 60, exitY - 52, []);
      spikeBalls.push({ anchorX: 430, anchorY: 16, len: 185, angle: 0, amp: 0.72, spd: 0.04, r: 12, x: 430, y: 201 });
    } else if (has("CRATE_PUSH")) {
      const exitY = FLOOR_Y - 118;
      startPlat = makeChunk(0, FLOOR_Y, 560, 46, { isGround: true }); exitPlat = makeChunk(560, exitY, 240, 164, { isGround: true });
      plats.push(startPlat, exitPlat); pushBlocks.push(makePushBlock(302, FLOOR_Y - 30, 30));
      door = makeDoor(718, exitY - 52, []);
      haz.push(makeSawV(415, 220, 11, spd * 0.58, 128, FLOOR_Y - 14), makeSawH(495, exitY - 14, 11, spd * 0.85, 575, 700));
      if (has("SIZE_SHIFT")) sizeZones.push({ x: 196, y: FLOOR_Y - 72, w: 36, h: 72, targetScale: 0.65, label: "TINY" });
    } else if (has("GRAVITY_FLIP")) {
      startPlat = makeChunk(0, FLOOR_Y, 195, 46, { isGround: true });
      const ceilL = makeChunk(110, CEIL_Y, 260, 18, { isGround: true }), ceilR = makeChunk(494, CEIL_Y, 186, 18, { isGround: true });
      const midCeil = has("FAKE_FLOOR") ? makeChunk(392, CEIL_Y, 84, 18, { fakeFloor: true, breakDelay: fakeDelay, respawnDelay }) : makeChunk(392, CEIL_Y, bw, 18, { breakable: true, stairDir: "H", breakDelay, respawnDelay });
      exitPlat = makeChunk(506, FLOOR_Y, W - 506, 46, { isGround: true });
      plats.push(startPlat, ceilL, midCeil, ceilR, exitPlat);
      gravZones.push({ x: 136, y: FLOOR_Y - 82, w: 46, h: 82, targetGrav: -1, cd: 0 }, { x: 540, y: CEIL_Y + 18, w: 50, h: 78, targetGrav: 1, cd: 0 });
      haz.push(makeSawH(440, 190, 12, spd * 0.9, 140, W - 150));
      door = makeDoor(665, FLOOR_Y - 52, []);
      if (has("TIMED_SPIKEBALL")) spikeBalls.push({ anchorX: 330, anchorY: CEIL_Y + 18, len: 88, angle: 0, amp: 0.78, spd: 0.044, r: 12, x: 330, y: 140 });
    } else {
      const pattern = idx % 4, ampA = (lvl >= 11) ? moveAmp : 0, spdA = (lvl >= 11) ? moveSpd : 0, useDis = has("DISAPPEARING_STEP");
      if (pattern === 0 || has("BUTTON_GAUNTLET")) {
        startPlat = makeChunk(0, FLOOR_Y, 128, 46, { isGround: true }); midPlat = makeChunk(356, FLOOR_Y - 68, 126, 26, { isGround: true }); exitPlat = makeChunk(W - 210, FLOOR_Y - 96, 210, 28, { isGround: true });
        plats.push(startPlat, useDis ? makeChunk(158, FLOOR_Y - 26, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 0, moveAmp: 12, moveSpd: 0.028, phase: 0 }) : makeChunk(158, FLOOR_Y - 26, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), makeChunk(264, FLOOR_Y - 52, 74, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), midPlat, useDis ? makeChunk(498, FLOOR_Y - 90, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 62, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 0.4 }) : makeChunk(498, FLOOR_Y - 90, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: ampA * 0.65, moveSpd: spdA, phase: 0.4 }), exitPlat);
        door = makeDoor(W - 68, FLOOR_Y - 96 - 52, []); haz.push(makeSawH(380, FLOOR_Y - 122, 12, spd, 140, W - 150));
      } else if (pattern === 1) {
        flowDir = "LEFT"; const exitY = FLOOR_Y - 168;
        startPlat = makeChunk(W - 124, FLOOR_Y, 124, 46, { isGround: true }); spawn = { x: W - 66, y: FLOOR_Y - BASE_H - 2 }; midPlat = makeChunk(326, FLOOR_Y - 82, 134, 26, { isGround: true }); exitPlat = makeChunk(0, exitY, 200, 26, { isGround: true });
        plats.push(startPlat, makeChunk(576, FLOOR_Y - 28, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), useDis ? makeChunk(470, FLOOR_Y - 56, 86, 24, { disappear: true, cycleLen, solidLen, stepPhase: 36 }) : makeChunk(470, FLOOR_Y - 56, 86, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), midPlat, makeChunk(220, FLOOR_Y - 128, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), exitPlat);
        door = makeDoor(32, exitY - 52, []); haz.push(makeSawH(400, FLOOR_Y - 135, 12, -spd, 140, W - 140));
      } else if (pattern === 2) {
        const exitY = FLOOR_Y - 190;
        startPlat = makeChunk(0, FLOOR_Y, 128, 46, { isGround: true }); midPlat = makeChunk(276, FLOOR_Y - 110, 128, 26, { isGround: true }); exitPlat = makeChunk(W - 210, exitY, 210, 26, { isGround: true });
        plats.push(startPlat, makeChunk(154, FLOOR_Y - 52, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), midPlat, makeChunk(206, FLOOR_Y - 160, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay }), makeChunk(420, exitY, 146, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay }), exitPlat);
        door = makeDoor(W - 64, exitY - 52, []); haz.push(makeSawH(450, FLOOR_Y - 148, 12, spd, 180, W - 160));
      } else {
        const startY = 128;
        startPlat = makeChunk(0, startY, 122, 26, { isGround: true }); spawn = { x: 32, y: startY - BASE_H - 2 }; midPlat = makeChunk(310, startY + 90, 132, 26, { isGround: true }); exitPlat = makeChunk(W - 208, FLOOR_Y, 208, 46, { isGround: true });
        plats.push(startPlat, useDis ? makeChunk(166, startY + 42, bw, 24, { disappear: true, cycleLen, solidLen, stepPhase: 18, moveAmp: ampA * 0.55, moveSpd: spdA, phase: 0.3 }) : makeChunk(166, startY + 42, bw, 24, { breakable: true, stairDir: "H", breakDelay, respawnDelay, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 0.3 }), midPlat, makeChunk(472, FLOOR_Y - 40, bw, 24, { breakable: true, stairDir: "V", breakDelay, respawnDelay, moveAmp: ampA * 0.6, moveSpd: spdA, phase: 1.9 }), exitPlat);
        door = makeDoor(W - 64, FLOOR_Y - 52, []); haz.push(makeSawH(420, FLOOR_Y - 82, 12, spd, 150, W - 150));
      }
      if (has("MOVING_DOOR") && exitPlat) door = makeDoor(clampDoorX(exitPlat, flowDir === "RIGHT" ? exitPlat.x + 42 : exitPlat.x + exitPlat.w - 60), exitPlat.y - 52, [{ x: clampDoorX(exitPlat, flowDir === "RIGHT" ? exitPlat.x + exitPlat.w - 50 : exitPlat.x + 18), y: exitPlat.y - 52 }, { x: clampDoorX(exitPlat, flowDir === "RIGHT" ? exitPlat.x + 24 : exitPlat.x + exitPlat.w - 50), y: exitPlat.y - 52 }]);
      if (has("FAKE_DOOR") && midPlat) fakeDoors.push({ x: Math.round(midPlat.x + midPlat.w / 2 - 17), y: midPlat.y - 52, w: 34, h: 52, popped: false, lethal: lvl >= 11 });
      if (has("BUTTON_GAUNTLET") && midPlat) { plats.push(makeChunk(382, FLOOR_Y - 152, 76, 20, { isGround: true })); buttons.push(makeButton(402, FLOOR_Y - 152 - 12)); }
      if (has("HIDDEN_SPIKES")) {
        if (midPlat) hiddenSpikes.push({ x: Math.round(midPlat.x + midPlat.w * 0.5 - 18), y: midPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false });
        if (exitPlat && exitPlat.w >= 140) hiddenSpikes.push({ x: Math.round(flowDir === "RIGHT" ? exitPlat.x + 36 : exitPlat.x + exitPlat.w - 72), y: exitPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false });
      }
      if (has("FAKE_COIN_BOMB") && midPlat) coinBombs.push({ x: Math.round(midPlat.x + midPlat.w * 0.5), y: midPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 }, { x: Math.round(exitPlat.x + (flowDir === "RIGHT" ? 68 : exitPlat.w - 68)), y: exitPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 });
      if (has("SHIFTING_PORTAL") && midPlat && exitPlat) portals.push({ entryX: Math.round(midPlat.x + midPlat.w * 0.5), entryY: midPlat.y - 28, origX: Math.round(midPlat.x + midPlat.w * 0.5), exitX: Math.round(exitPlat.x + (flowDir === "RIGHT" ? 48 : exitPlat.w - 48)), exitY: exitPlat.y - 28, r: 18, shiftDone: false, shiftDx: flowDir === "RIGHT" ? -34 : 34, angle: 0 });
      if (has("SIZE_SHIFT") && midPlat) sizeZones.push({ x: Math.round(midPlat.x + 28), y: midPlat.y - 72, w: 38, h: 72, targetScale: (lvl % 2 === 0) ? 1.38 : 0.64, label: (lvl % 2 === 0) ? "GIANT" : "TINY" });
    }
  }

  return {
    idx, lvl, tier, flowDir, hasWrap: false, jetpack, autoRunner, autoSpeed, maxJumps,
    roleReversal, roleSwitch, mimicDoor, exitAmbush,
    plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls, portals, sizeZones, gravZones, ruleZones,
    pushBlocks, buttons, flipZones, crushers, springs, accelSaws, glitchZones, staticSpikes,
    fakeHazards, chasers, camZones, shiftWalls, spawn, cloneSpawn, cloneDoor, door
  };
}

export const levels = Object.freeze({
  TOTAL_LEVELS, MAX_FAILS, W, H, FLOOR_Y, CEIL_Y, BASE_W, BASE_H,
  tierOf, trickLine, teaserFor, watchOutFor, getRevealedTricks, buildStage
});