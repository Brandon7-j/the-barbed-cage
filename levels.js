(() => {
  "use strict";
  const TBC = (window.TBC = window.TBC || {});

  const TOTAL_LEVELS = 30;
  const MAX_FAILS = 5;
  const W = 800;
  const H = 360;
  const FLOOR_Y = H - 46;
  const CEIL_Y = 34;
  const BASE_W = 22;
  const BASE_H = 30;

  const TRICK_NAMES = {
    FAKE_FLOOR: "Fake Floor",
    MOVING_DOOR: "Moving Door",
    HIDDEN_SPIKES: "Hidden Spikes",
    FAKE_DOOR: "Fake Door",
    DISAPPEARING_STEP: "Disappearing Step",
    FAKE_COIN_BOMB: "Coin Bomb",
    TIMED_SPIKEBALL: "Timed Spike Ball",
    SHIFTING_PORTAL: "Shifting Portal",
    CONTROL_FLIP: "Control Flip",
    SIZE_SHIFT: "Size Shift",
    REVERSED_PUSH: "Reversed Push",
    GRAVITY_FLIP: "Gravity Flip",
    WRONG_MOVE_COMBUST: "No Backtrack",
    BUTTON_GAUNTLET: "Button Gate",
    SCREEN_WRAP: "Screen Wrap"
  };

  const TRICK_TIPS = {
    FAKE_FLOOR: "floor chunks vanish underfoot",
    MOVING_DOOR: "the door dodges when you get close",
    HIDDEN_SPIKES: "hidden spikes pop up as you approach",
    FAKE_DOOR: "one white door is a decoy bait trap",
    DISAPPEARING_STEP: "wait a beat before jumping moving/vanishing steps",
    FAKE_COIN_BOMB: "shiny coins arm and explode like bombs",
    TIMED_SPIKEBALL: "wait out the swinging spike ball arc",
    SHIFTING_PORTAL: "the portal shifts once before warping",
    CONTROL_FLIP: "screen shake flips left and right keys",
    SIZE_SHIFT: "your size shifts mid-level",
    REVERSED_PUSH: "push the crate with flipped left/right controls",
    GRAVITY_FLIP: "gravity flips you onto the ceiling",
    WRONG_MOVE_COMBUST: "moving backward triggers combustion",
    BUTTON_GAUNTLET: "hit every red button to unlock the exit door",
    SCREEN_WRAP: "walk off left or right edges to wrap across"
  };

  const TEASERS = {
    FAKE_FLOOR: "Test the ground before trusting it.",
    MOVING_DOOR: "The exit does not like standing still.",
    HIDDEN_SPIKES: "The floor has sharp secrets.",
    FAKE_DOOR: "Not every white door leads out.",
    DISAPPEARING_STEP: "Time your rhythm with the blue steps.",
    FAKE_COIN_BOMB: "Greed has a short fuse.",
    TIMED_SPIKEBALL: "Patience beats the swinging iron.",
    SHIFTING_PORTAL: "Watch where the portal blinks.",
    CONTROL_FLIP: "When the cage shakes, trust the opposite hand.",
    SIZE_SHIFT: "Your stride may suddenly change.",
    REVERSED_PUSH: "Push smart when your hands swap.",
    GRAVITY_FLIP: "The ceiling is also a road.",
    WRONG_MOVE_COMBUST: "Once you commit, never look back.",
    BUTTON_GAUNTLET: "A locked cage needs its switches.",
    SCREEN_WRAP: "The walls are doorways to the other side."
  };

  const LEVEL_TRICKS = [
    ["FAKE_FLOOR", "MOVING_DOOR"],
    ["HIDDEN_SPIKES", "FAKE_DOOR"],
    ["FAKE_FLOOR", "DISAPPEARING_STEP"],
    ["HIDDEN_SPIKES", "DISAPPEARING_STEP"],
    ["FAKE_FLOOR", "TIMED_SPIKEBALL"],
    ["FAKE_DOOR", "FAKE_COIN_BOMB"],
    ["HIDDEN_SPIKES", "FAKE_COIN_BOMB"],
    ["DISAPPEARING_STEP", "MOVING_DOOR"],
    ["MOVING_DOOR", "SHIFTING_PORTAL"],
    ["TIMED_SPIKEBALL", "SHIFTING_PORTAL"],
    ["FAKE_FLOOR", "CONTROL_FLIP"],
    ["DISAPPEARING_STEP", "CONTROL_FLIP"],
    ["FAKE_COIN_BOMB", "SIZE_SHIFT"],
    ["HIDDEN_SPIKES", "REVERSED_PUSH"],
    ["SHIFTING_PORTAL", "CONTROL_FLIP"],
    ["MOVING_DOOR", "SIZE_SHIFT"],
    ["FAKE_DOOR", "BUTTON_GAUNTLET"],
    ["TIMED_SPIKEBALL", "GRAVITY_FLIP"],
    ["FAKE_FLOOR", "GRAVITY_FLIP"],
    ["REVERSED_PUSH", "SIZE_SHIFT"],
    ["CONTROL_FLIP", "REVERSED_PUSH"],
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"],
    ["SHIFTING_PORTAL", "GRAVITY_FLIP"],
    ["FAKE_COIN_BOMB", "WRONG_MOVE_COMBUST"],
    ["SCREEN_WRAP", "FAKE_DOOR"],
    ["MOVING_DOOR", "GRAVITY_FLIP"],
    ["SIZE_SHIFT", "WRONG_MOVE_COMBUST"],
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"],
    ["REVERSED_PUSH", "WRONG_MOVE_COMBUST"],
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"]
  ];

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

  function trickLine(idx) {
    const pair = LEVEL_TRICKS[idx] || LEVEL_TRICKS[0];
    return `${TRICK_NAMES[pair[0]]} + ${TRICK_NAMES[pair[1]]}`;
  }

  function teaserFor(idx) {
    const pair = LEVEL_TRICKS[idx] || LEVEL_TRICKS[0];
    return `${TEASERS[pair[0]]} ${TEASERS[pair[1]]}`;
  }

  function watchOutFor(lvl, cleared) {
    const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, lvl - 1));
    if (!cleared) return `Cage hint: ${teaserFor(idx)}`;
    const pair = LEVEL_TRICKS[idx];
    return `Watch out: ${TRICK_TIPS[pair[0]]} & ${TRICK_TIPS[pair[1]]}.`;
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
    const tricks = LEVEL_TRICKS[idx] || LEVEL_TRICKS[0];
    const has = (t) => tricks.indexOf(t) !== -1;

    const plats = [], haz = [], fakeDoors = [], hiddenSpikes = [], coinBombs = [];
    const spikeBalls = [], portals = [], flipZones = [], sizeZones = [];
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
    const isPushStage = has("REVERSED_PUSH");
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
      flipZones.push({ x: 96, y: FLOOR_Y - 76, w: 38, h: 76, fired: false });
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
      if (has("CONTROL_FLIP") && lvl >= 21) flipZones.push({ x: 584, y: exitY - 72, w: 36, h: 72, fired: false });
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
      if (has("CONTROL_FLIP") && midPlat) flipZones.push({ x: Math.round(midPlat.x + 24), y: midPlat.y - 72, w: 38, h: 72, fired: false });
      if (has("SIZE_SHIFT") && midPlat) {
        const scale = (lvl % 2 === 0) ? 1.38 : 0.64;
        sizeZones.push({ x: Math.round(midPlat.x + 28), y: midPlat.y - 72, w: 38, h: 72, targetScale: scale, label: scale < 1 ? "TINY" : "GIANT" });
      }
      if (has("WRONG_MOVE_COMBUST") && midPlat) {
        ruleZones.push({ x: Math.round(midPlat.x + 10), y: midPlat.y - 84, w: 42, h: 84, forbidDir: flowDir === "RIGHT" ? "LEFT" : "RIGHT", fired: false });
      }
    }

    return {
      idx, lvl, tier, tricks, flowDir, hasWrap, isGravStage, isPushStage,
      plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls,
      portals, flipZones, sizeZones, gravZones, ruleZones,
      pushBlocks, buttons, spawn, door
    };
  }

  TBC.levels = {
    TOTAL_LEVELS, MAX_FAILS, W, H, FLOOR_Y, CEIL_Y, BASE_W, BASE_H,
    TRICK_NAMES, TRICK_TIPS, LEVEL_TRICKS, tierOf, trickLine, teaserFor, watchOutFor, buildStage
  };
})();