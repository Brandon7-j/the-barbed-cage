(() => {
  "use strict";
  const TOTAL_LEVELS = 30;
  const MAX_FAILS_ALLOWED = 5; // More than 5 fails (6th fail) drops to previous level
  const UNLOCK_KEY = "my1stgame_unlocked_level_v1";
  const SCORES_KEY = "my1stgame_scores_v1";
  const STATE_KEY = "my1stgame_run_state_v1";
  const CLEAR_KEY = "my1stgame_records_cleared_tok";
  const CLEAR_TOKEN = "reset_2026_12_20_v1";

  const GRAVITY = 0.56;
  const MOVE_SPEED = 4.6;
  const SINGLE_JUMP = -10.8;
  const DOUBLE_JUMP = -10.2;
  const BASE_W = 22;
  const BASE_H = 30;

  const canvas = document.getElementById("game");
  const ctx = canvas ? canvas.getContext("2d") : null;
  if (!canvas || !ctx) return;
  const W = canvas.width || 800;
  const H = canvas.height || 360;
  const FLOOR_Y = H - 46;
  const CEIL_Y = 34;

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

  // Exactly TWO tricks per level: easiest (1-10) -> normal (11-20) -> hardest (21-30)
  const LEVEL_TRICKS = [
    ["FAKE_FLOOR", "MOVING_DOOR"],            // 1  (Easy)
    ["HIDDEN_SPIKES", "FAKE_DOOR"],           // 2  (Easy)
    ["FAKE_FLOOR", "DISAPPEARING_STEP"],      // 3  (Easy)
    ["HIDDEN_SPIKES", "DISAPPEARING_STEP"],   // 4  (Easy)
    ["FAKE_FLOOR", "TIMED_SPIKEBALL"],        // 5  (Easy)
    ["FAKE_DOOR", "FAKE_COIN_BOMB"],          // 6  (Easy)
    ["HIDDEN_SPIKES", "FAKE_COIN_BOMB"],      // 7  (Easy)
    ["DISAPPEARING_STEP", "MOVING_DOOR"],     // 8  (Easy)
    ["MOVING_DOOR", "SHIFTING_PORTAL"],       // 9  (Easy)
    ["TIMED_SPIKEBALL", "SHIFTING_PORTAL"],   // 10 (Easy)
    ["FAKE_FLOOR", "CONTROL_FLIP"],           // 11 (Normal)
    ["DISAPPEARING_STEP", "CONTROL_FLIP"],    // 12 (Normal)
    ["FAKE_COIN_BOMB", "SIZE_SHIFT"],         // 13 (Normal)
    ["HIDDEN_SPIKES", "REVERSED_PUSH"],       // 14 (Normal)
    ["SHIFTING_PORTAL", "CONTROL_FLIP"],      // 15 (Normal)
    ["MOVING_DOOR", "SIZE_SHIFT"],            // 16 (Normal)
    ["FAKE_DOOR", "BUTTON_GAUNTLET"],         // 17 (Normal)
    ["TIMED_SPIKEBALL", "GRAVITY_FLIP"],      // 18 (Normal)
    ["FAKE_FLOOR", "GRAVITY_FLIP"],           // 19 (Normal)
    ["REVERSED_PUSH", "SIZE_SHIFT"],          // 20 (Normal)
    ["CONTROL_FLIP", "REVERSED_PUSH"],        // 21 (Difficult)
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"],       // 22 (Difficult)
    ["SHIFTING_PORTAL", "GRAVITY_FLIP"],      // 23 (Difficult)
    ["FAKE_COIN_BOMB", "WRONG_MOVE_COMBUST"], // 24 (Difficult)
    ["SCREEN_WRAP", "FAKE_DOOR"],             // 25 (Difficult)
    ["MOVING_DOOR", "GRAVITY_FLIP"],          // 26 (Difficult)
    ["SIZE_SHIFT", "WRONG_MOVE_COMBUST"],     // 27 (Difficult)
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"],       // 28 (Difficult)
    ["REVERSED_PUSH", "WRONG_MOVE_COMBUST"],  // 29 (Difficult)
    ["SCREEN_WRAP", "BUTTON_GAUNTLET"]        // 30 (Difficult Finale)
  ];

  function tierOf(lvl) {
    if (lvl <= 10) return { label: "Easy", upper: "EASY", color: "#4ade80", bg: "rgba(22, 101, 52, 0.78)", border: "#4ade80" };
    if (lvl <= 20) return { label: "Normal", upper: "NORMAL", color: "#facc15", bg: "rgba(133, 77, 14, 0.78)", border: "#facc15" };
    return { label: "Difficult", upper: "DIFFICULT", color: "#fb7185", bg: "rgba(136, 19, 55, 0.82)", border: "#fb7185" };
  }

  window.__listAllTricks = function () {
    return LEVEL_TRICKS.map((pair, i) => ({
      level: i + 1,
      tier: tierOf(i + 1).label,
      trick1: TRICK_NAMES[pair[0]],
      trick2: TRICK_NAMES[pair[1]]
    }));
  };

  function safeParse(raw, fb) {
    if (raw === null || raw === undefined) return fb;
    const s = String(raw).trim();
    if (!s || s === "undefined" || s === "null" || s === "NaN") return fb;
    try { return JSON.parse(s); } catch (_) { return fb; }
  }

  function clearAllRecords() {
    try {
      localStorage.removeItem(SCORES_KEY);
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(UNLOCK_KEY);
      localStorage.removeItem("scores");
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.indexOf("my1stgame_") === 0 && k !== CLEAR_KEY) {
          localStorage.removeItem(k);
        }
      }
      localStorage.setItem(CLEAR_KEY, CLEAR_TOKEN);
    } catch (_) {}
  }
  window.__clearAllRecords = clearAllRecords;

  // One-time wipe of existing records right now
  try {
    if (localStorage.getItem(CLEAR_KEY) !== CLEAR_TOKEN) {
      clearAllRecords();
    }
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k);
      if (v === "undefined" || v === "NaN") localStorage.removeItem(k);
    }
  } catch (_) {}

  let sfxOn = true;
  let musicOn = true;
  let theaterOn = true;

  function playSfx(name) {
    if (!sfxOn) return;
    try {
      if (typeof SFX !== "undefined" && SFX && typeof SFX[name] === "function") SFX[name]();
    } catch (_) {}
  }

  function loadScores() {
    const tbody = document.getElementById("scoresBody");
    if (!tbody) return [];
    const parsed = safeParse(localStorage.getItem(SCORES_KEY), []);
    const rows = Array.isArray(parsed) ? parsed : [];
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5">No winners yet. Be the first!</td></tr>';
      return rows;
    }
    tbody.innerHTML = "";
    rows.slice(0, 10).forEach((row, idx) => {
      const tr = document.createElement("tr");
      [
        String(idx + 1),
        String(row.name || "Player"),
        Number(row.score || 0).toFixed(2),
        String(row.deaths ?? 0),
        typeof row.time === "number" ? `${row.time.toFixed(1)}s` : String(row.time || "0.0s")
      ].forEach((val) => {
        const td = document.createElement("td");
        td.textContent = val;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    return rows;
  }
  window.loadScores = loadScores;

  function saveCurrentScore(name) {
    const clean = (name || "Player").trim().slice(0, 16) || "Player";
    const rows = loadScores();
    rows.push({
      name: clean,
      score: Number(score.toFixed(2)),
      deaths: deathsCount,
      time: Number(elapsedSec.toFixed(1))
    });
    rows.sort((a, b) => (b.score - a.score) || (a.deaths - b.deaths) || (a.time - b.time));
    try { localStorage.setItem(SCORES_KEY, JSON.stringify(rows.slice(0, 20))); } catch (_) {}
    loadScores();
  }

  // Persistent state
  let levelIdx = 0;
  let maxUnlocked = 0;
  let score = 0;
  let deathsCount = 0;
  let levelFails = 0; // Resets on clear or demotion; > 5 sends player back 1 level
  let elapsedSec = 0;
  let won = false;
  let started = true;
  let activeUsername = "";
  let currentSide = "LEFT";

  // Campaign Map state
  let mapOpen = false;
  let mapMode = "clear"; // "clear" | "browse" | "victory"
  let mapSelectedIdx = 0;
  let pendingNextIdx = 0;

  // Active trick runtime state
  let gravDir = 1;
  let controlInverted = false;
  let playerScale = 1;
  let screenShake = 0;
  let ruleForbidDir = null;
  let ruleGrace = 0;
  let wrongMoveFrames = 0;
  let portalCd = 0;
  let deathDelay = 0;
  let deathBanner = "";
  let doorToast = 0;
  let doorToastText = "";

  // Frame state
  let coyote = 0;
  let jumpBuf = 0;
  let jumpsLeft = 2;
  let exitCd = 0;
  let warningTimer = 0;
  let openFaceTimer = 120;
  let clearedLvlNum = 0;
  let animTick = 0;
  let lastFrame = performance.now();
  let lastSaveMs = 0;
  let standingPlat = null;

  const keys = { left: false, right: false };
  const player = { x: 26, y: FLOOR_Y - BASE_H, vx: 0, vy: 0, w: BASE_W, h: BASE_H, grounded: false };
  const airRings = [];
  const particles = [];
  let stage = null;

  function saveRunState() {
    try {
      const payload = {
        levelIdx,
        maxUnlocked,
        score: Number(score.toFixed(2)),
        deathsCount,
        levelFails,
        elapsedSec: Number(elapsedSec.toFixed(2)),
        won,
        started,
        activeUsername,
        sfxOn,
        musicOn,
        theaterOn,
        currentSide,
        mapOpen,
        mapMode,
        mapSelectedIdx,
        pendingNextIdx,
        clearedLvlNum,
        playerX: Math.round(player.x),
        playerY: Math.round(player.y),
        gravDir,
        playerScale,
        controlInverted
      };
      localStorage.setItem(STATE_KEY, JSON.stringify(payload));
      localStorage.setItem(UNLOCK_KEY, String(maxUnlocked));
    } catch (_) {}
  }

  function applyTheaterClass() {
    document.body.classList.toggle("theater-mode", !!theaterOn);
    const btn = document.getElementById("theaterBtn");
    if (btn) btn.textContent = theaterOn ? "Theater: ON" : "Theater: OFF";
  }

  function toggleFullscreen(forceEnter) {
    try {
      const root = document.documentElement;
      if (!document.fullscreenElement) {
        if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
      } else if (!forceEnter && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }

  function trickLine(idx) {
    const pair = LEVEL_TRICKS[idx] || LEVEL_TRICKS[0];
    return `${TRICK_NAMES[pair[0]]} + ${TRICK_NAMES[pair[1]]}`;
  }

  function watchOutFor(lvl) {
    const pair = LEVEL_TRICKS[lvl - 1] || LEVEL_TRICKS[0];
    return `Watch out: ${TRICK_TIPS[pair[0]]} & ${TRICK_TIPS[pair[1]]}.`;
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      if (particles.length >= 44) particles.shift();
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.6 + Math.random() * 3.8;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 16 + Math.floor(Math.random() * 12),
        maxLife: 28
      });
    }
  }

  function applyPlayerScale(nextScale) {
    const nextW = Math.round(BASE_W * nextScale);
    const nextH = Math.round(BASE_H * nextScale);
    if (nextW === player.w && nextH === player.h) {
      playerScale = nextScale;
      return;
    }
    if (gravDir === 1) player.y += (player.h - nextH);
    player.x += Math.round((player.w - nextW) / 2);
    player.w = nextW;
    player.h = nextH;
    playerScale = nextScale;
  }

  function triggerDeath(msg, bx, by, color) {
    if (deathDelay > 0) return;
    deathDelay = 20;
    if (levelFails >= MAX_FAILS_ALLOWED) {
      deathBanner = levelIdx > 0
        ? `${msg} (6th fail - back to Level ${levelIdx}!)`
        : `${msg} (6th fail - restarting Level 1!)`;
    } else {
      deathBanner = `${msg} (Fail ${levelFails + 1}/${MAX_FAILS_ALLOWED})`;
    }
    screenShake = 14;
    spawnBurst(bx, by, color || "#fb7185", 16);
    playSfx("slice");
  }

  function makeChunk(x, y, w, h, opts = {}) {
    return {
      x: Math.round(x),
      origX: Math.round(x),
      y: Math.round(y),
      origY: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      dx: 0,
      isGround: !!opts.isGround,
      breakable: !!opts.breakable,
      fakeFloor: !!opts.fakeFloor,
      disappear: !!opts.disappear,
      cycleLen: opts.cycleLen || 156,
      solidLen: opts.solidLen || 96,
      stepPhase: opts.stepPhase || 0,
      gone: false,
      warnBlink: false,
      stairDir: opts.stairDir || null,
      state: "solid",
      breakDelay: opts.breakDelay || 22,
      timer: 0,
      fallVy: 0,
      respawnTimer: 0,
      respawnDelay: opts.respawnDelay || 155,
      moveAmp: opts.moveAmp || 0,
      moveSpd: opts.moveSpd || 0,
      phase: opts.phase || 0
    };
  }

  function makePushBlock(x, y, size) {
    const s = size || 30;
    return {
      x: Math.round(x),
      origX: Math.round(x),
      y: Math.round(y),
      origY: Math.round(y),
      w: s,
      h: s,
      vy: 0,
      grounded: false,
      respawnTimer: 0
    };
  }

  function makeButton(x, y) {
    return { x: Math.round(x), y: Math.round(y), w: 36, h: 12, pressed: false };
  }

  function makeSawH(x, y, r, vx, minX, maxX) {
    return { kind: "H", x, y, r, vx, vy: 0, minX, maxX, minY: y, maxY: y, a: 0 };
  }

  function makeSawV(x, y, r, vy, minY, maxY) {
    return { kind: "V", x, y, r, vx: 0, vy, minX: x, maxX: x, minY, maxY, a: 0 };
  }

  function makeDoor(x, y, stops) {
    return {
      x: Math.round(x),
      y: Math.round(y),
      w: 34,
      h: 52,
      targetX: Math.round(x),
      targetY: Math.round(y),
      stops: stops || [],
      stopIdx: 0,
      cd: 0,
      shiftsDone: 0
    };
  }

  function clampDoorX(plat, rawX) {
    return Math.round(Math.max(plat.x + 8, Math.min(plat.x + plat.w - 42, rawX)));
  }

  // Pure function: safe to call for map blueprint previews without mutating live game state
  function buildStage(idx) {
    const lvl = idx + 1;
    const tier = tierOf(lvl);
    const tricks = LEVEL_TRICKS[idx] || LEVEL_TRICKS[0];
    const has = (t) => tricks.indexOf(t) !== -1;

    const plats = [];
    const haz = [];
    const fakeDoors = [];
    const hiddenSpikes = [];
    const coinBombs = [];
    const spikeBalls = [];
    const portals = [];
    const flipZones = [];
    const sizeZones = [];
    const gravZones = [];
    const ruleZones = [];
    const pushBlocks = [];
    const buttons = [];

    let breakDelay = 24;
    let bw = 92;
    let spd = 2.6;
    let respawnDelay = 155;
    let moveAmp = 0;
    let moveSpd = 0;
    let fakeDelay = 15;
    let bombFuse = 30;
    let spikeTrig = 78;
    let cycleLen = 160;
    let solidLen = 104;

    if (lvl <= 10) {
      const t = Math.max(0, (lvl - 1) / 9);
      breakDelay = Math.round(24 - t * 8);
      bw = Math.round(96 - t * 14);
      spd = 2.5 + t * 1.1;
      fakeDelay = Math.round(18 - t * 5);
      bombFuse = Math.round(34 - t * 6);
      spikeTrig = 72;
      cycleLen = 160;
      solidLen = 104;
    } else if (lvl <= 20) {
      const t = (lvl - 11) / 9;
      breakDelay = Math.round(15 - t * 5);
      bw = Math.round(80 - t * 8);
      spd = 3.7 + t * 1.1;
      respawnDelay = 170;
      moveAmp = 16 + Math.round(t * 10);
      moveSpd = 0.032 + t * 0.016;
      fakeDelay = Math.round(12 - t * 4);
      bombFuse = Math.round(26 - t * 5);
      spikeTrig = 84;
      cycleLen = 142;
      solidLen = 88;
    } else {
      const t = (lvl - 21) / 9;
      breakDelay = Math.max(5, Math.round(9 - t * 4));
      bw = Math.round(72 - t * 10);
      spd = 4.8 + t * 1.4;
      respawnDelay = 185;
      moveAmp = 20 + Math.round(t * 12);
      moveSpd = 0.046 + t * 0.022;
      fakeDelay = Math.max(5, Math.round(8 - t * 3));
      bombFuse = Math.round(20 - t * 5);
      spikeTrig = 96;
      cycleLen = 128;
      solidLen = 76;
    }

    let spawn = { x: 26, y: FLOOR_Y - BASE_H - 2 };
    let door = makeDoor(W - 60, FLOOR_Y - 52, []);
    let exitPlat = null;
    let midPlat = null;
    let startPlat = null;
    let flowDir = "RIGHT";
    const hasWrap = has("SCREEN_WRAP");
    const isPushStage = has("REVERSED_PUSH");
    const isGravStage = has("GRAVITY_FLIP");

    if (lvl === 1) {
      startPlat = makeChunk(0, FLOOR_Y, 250, 46, { isGround: true });
      const fake = makeChunk(250, FLOOR_Y, 92, 46, { isGround: true, fakeFloor: true, breakDelay: 18, respawnDelay: 130 });
      exitPlat = makeChunk(342, FLOOR_Y, W - 342, 46, { isGround: true });
      plats.push(startPlat, fake, exitPlat);
      door = makeDoor(590, FLOOR_Y - 52, [{ x: 728, y: FLOOR_Y - 52 }]);
    } else if (lvl === 2) {
      startPlat = makeChunk(0, FLOOR_Y, W, 46, { isGround: true });
      midPlat = makeChunk(295, FLOOR_Y - 56, 150, 24);
      exitPlat = startPlat;
      plats.push(startPlat, midPlat);
      door = makeDoor(726, FLOOR_Y - 52, []);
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
      door = makeDoor(W - 58, FLOOR_Y - 52, []);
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
      door = makeDoor(W - 60, exitY - 52, []);
      hiddenSpikes.push(
        { x: W - 165, y: exitY, w: 36, h: 20, dir: "UP", trigDist: 76, rise: 0, active: false },
        { x: 64, y: FLOOR_Y, w: 34, h: 20, dir: "UP", trigDist: 62, rise: 0, active: false }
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
      door = makeDoor(W - 58, exitY - 52, []);
      spikeBalls.push({
        anchorX: 430, anchorY: 16, len: 185, angle: 0, amp: 0.72, spd: 0.04, r: 12, x: 430, y: 201
      });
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

      spawn = { x: 26, y: FLOOR_Y - BASE_H - 2 };
      flipZones.push({ x: 88, y: FLOOR_Y - 76, w: 38, h: 76, fired: false });
      if (has("WRONG_MOVE_COMBUST")) {
        ruleZones.push({ x: 148, y: FLOOR_Y - 84, w: 40, h: 84, forbidDir: "LEFT", fired: false });
      }
      pushBlocks.push(makePushBlock(302, FLOOR_Y - 30, 30));
      door = makeDoor(724, exitY - 52, []);

      haz.push(makeSawV(415, 220, 11, spd * 0.58, 128, FLOOR_Y - 14));
      if (lvl >= 20) haz.push(makeSawH(495, exitY - 14, 11, spd * 0.85, 575, 705));

      if (has("HIDDEN_SPIKES")) {
        hiddenSpikes.push(
          { x: 230, y: FLOOR_Y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false },
          { x: 612, y: exitY, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false }
        );
      }
      if (has("SIZE_SHIFT")) {
        sizeZones.push({ x: 196, y: FLOOR_Y - 72, w: 36, h: 72, targetScale: 0.65, label: "TINY" });
      }
      if (has("CONTROL_FLIP") && lvl >= 21) {
        flipZones.push({ x: 584, y: exitY - 72, w: 36, h: 72, fired: false });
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
      if (has("MOVING_DOOR")) {
        door = makeDoor(658, FLOOR_Y - 52, [
          { x: 742, y: FLOOR_Y - 52 },
          { x: 615, y: FLOOR_Y - 52 }
        ]);
      }
      if (has("TIMED_SPIKEBALL")) {
        spikeBalls.push({
          anchorX: 330, anchorY: CEIL_Y + 18, len: 88, angle: 0, amp: 0.78, spd: 0.044 + (lvl >= 20 ? 0.01 : 0), r: 12, x: 330, y: 140
        });
      }
      if (has("SHIFTING_PORTAL")) {
        portals.push({
          entryX: 280, entryY: CEIL_Y + 42, origX: 280, exitX: 518, exitY: CEIL_Y + 42,
          r: 18, shiftDone: false, shiftDx: -42, cd: 0, angle: 0
        });
      }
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
        door = makeDoor(W - 64, FLOOR_Y - 96 - 52, []);
        haz.push(makeSawH(380, FLOOR_Y - 122, 12, spd, 140, W - 150));
        if (lvl >= 14) haz.push(makeSawV(240, 170, 11, spd * 0.56, 86, 275));
      } else if (pattern === 1) {
        flowDir = "LEFT";
        startPlat = makeChunk(W - 124, FLOOR_Y, 124, 46, { isGround: true });
        spawn = { x: W - 62, y: FLOOR_Y - BASE_H - 2 };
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
        door = makeDoor(26, exitY - 52, []);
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
        door = makeDoor(W - 60, exitY - 52, []);
        haz.push(makeSawH(450, FLOOR_Y - 148, 12, spd, 180, W - 160));
        if (lvl >= 14) haz.push(makeSawV(490, 126, 11, spd * 0.58, 62, 232));
      } else {
        flowDir = "RIGHT";
        const startY = 128;
        startPlat = makeChunk(0, startY, 122, 26, { isGround: true });
        spawn = { x: 26, y: startY - BASE_H - 2 };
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
        door = makeDoor(W - 58, FLOOR_Y - 52, []);
        haz.push(makeSawH(420, FLOOR_Y - 82, 12, spd, 150, W - 150));
      }

      if (has("MOVING_DOOR") && exitPlat) {
        if (flowDir === "RIGHT") {
          door = makeDoor(clampDoorX(exitPlat, exitPlat.x + 42), exitPlat.y - 52, [
            { x: clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 48), y: exitPlat.y - 52 },
            { x: clampDoorX(exitPlat, exitPlat.x + 22), y: exitPlat.y - 52 }
          ]);
        } else {
          door = makeDoor(clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 60), exitPlat.y - 52, [
            { x: clampDoorX(exitPlat, exitPlat.x + 14), y: exitPlat.y - 52 },
            { x: clampDoorX(exitPlat, exitPlat.x + exitPlat.w - 50), y: exitPlat.y - 52 }
          ]);
        }
      }

      if (has("FAKE_DOOR") && midPlat) {
        fakeDoors.push({
          x: Math.round(midPlat.x + midPlat.w / 2 - 17),
          y: midPlat.y - 52,
          w: 34, h: 52, popped: false, lethal: lvl >= 11
        });
      }

      if (has("BUTTON_GAUNTLET") && midPlat) {
        const btnLedge = makeChunk(382, FLOOR_Y - 152, 76, 20, { isGround: true });
        plats.push(btnLedge);
        buttons.push(makeButton(402, FLOOR_Y - 152 - 12));
      }

      if (has("HIDDEN_SPIKES")) {
        if (midPlat) {
          hiddenSpikes.push({
            x: Math.round(midPlat.x + midPlat.w * 0.5 - 18),
            y: midPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false
          });
        }
        if (exitPlat && exitPlat.w >= 140) {
          const sx = flowDir === "RIGHT" ? exitPlat.x + 36 : exitPlat.x + exitPlat.w - 72;
          hiddenSpikes.push({
            x: Math.round(sx), y: exitPlat.y, w: 36, h: 20, dir: "UP", trigDist: spikeTrig, rise: 0, active: false
          });
        }
      }

      if (has("FAKE_COIN_BOMB") && midPlat) {
        coinBombs.push(
          { x: Math.round(midPlat.x + midPlat.w * 0.5), y: midPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 },
          { x: Math.round(exitPlat.x + (flowDir === "RIGHT" ? 68 : exitPlat.w - 68)), y: exitPlat.y - 28, r: 10, state: "coin", timer: 0, fuse: bombFuse, blastR: 46, boomLife: 0, reform: 0 }
        );
      }

      if (has("TIMED_SPIKEBALL") && midPlat) {
        spikeBalls.push({
          anchorX: Math.round(midPlat.x + midPlat.w * 0.5),
          anchorY: 16,
          len: Math.max(88, midPlat.y - 46),
          angle: 0,
          amp: 0.78,
          spd: 0.04 + (lvl >= 11 ? 0.012 : 0),
          r: 12,
          x: Math.round(midPlat.x + midPlat.w * 0.5),
          y: 120
        });
      }

      if (has("SHIFTING_PORTAL") && midPlat && exitPlat) {
        const entryX = Math.round(midPlat.x + midPlat.w * 0.5);
        const exitX = Math.round(exitPlat.x + (flowDir === "RIGHT" ? 48 : exitPlat.w - 48));
        portals.push({
          entryX, entryY: midPlat.y - 28, origX: entryX,
          exitX, exitY: exitPlat.y - 28,
          r: 18, shiftDone: false, shiftDx: flowDir === "RIGHT" ? -34 : 34, cd: 0, angle: 0
        });
      }

      if (has("CONTROL_FLIP") && midPlat) {
        flipZones.push({ x: Math.round(midPlat.x + 24), y: midPlat.y - 72, w: 38, h: 72, fired: false });
      }

      if (has("SIZE_SHIFT") && midPlat) {
        const scale = (lvl % 2 === 0) ? 1.4 : 0.62;
        sizeZones.push({
          x: Math.round(midPlat.x + 28),
          y: midPlat.y - 72, w: 38, h: 72,
          targetScale: scale,
          label: scale < 1 ? "TINY" : "GIANT"
        });
      }

      if (has("WRONG_MOVE_COMBUST") && midPlat) {
        ruleZones.push({
          x: Math.round(midPlat.x + 10),
          y: midPlat.y - 84,
          w: 42, h: 84,
          forbidDir: flowDir === "RIGHT" ? "LEFT" : "RIGHT",
          fired: false
        });
      }
    }

    return {
      idx, lvl, tier, tricks, flowDir, hasWrap, isGravStage, isPushStage,
      plats, haz, fakeDoors, hiddenSpikes, coinBombs, spikeBalls,
      portals, flipZones, sizeZones, gravZones, ruleZones,
      pushBlocks, buttons, spawn, door
    };
  }

  // ===== INTERACTIVE 30-LEVEL CAMPAIGN MAP =====
  let mapOverlayEl = null;

  function nodePosOf(idx) {
    const row = Math.floor(idx / 5);
    const colInRow = idx % 5;
    const visualCol = (row % 2 === 0) ? colInRow : (4 - colInRow);
    return { row, visualCol };
  }

  function ensureMapOverlay() {
    if (mapOverlayEl) return mapOverlayEl;

    const ov = document.createElement("div");
    ov.id = "levelMapOverlay";
    ov.innerHTML = [
      '<div id="levelMapCard">',
      '  <div class="map-head">',
      '    <div class="map-head-left">',
      '      <svg class="map-happy-face" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">',
      '        <circle cx="24" cy="24" r="21" fill="#facc15" stroke="#fde047" stroke-width="2.5"></circle>',
      '        <circle cx="14" cy="28" r="3.4" fill="rgba(244,63,94,0.45)"></circle>',
      '        <circle cx="34" cy="28" r="3.4" fill="rgba(244,63,94,0.45)"></circle>',
      '        <circle cx="16.5" cy="19.5" r="2.8" fill="#0f172a"></circle>',
      '        <path class="wink-eye" d="M 28.5 19.5 Q 31.5 16.5 34.5 19.5" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"></path>',
      '        <path d="M 14.5 27.5 Q 24 37.5 33.5 27.5" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"></path>',
      '      </svg>',
      '      <div>',
      '        <div id="mapTitle" class="map-title">LEVEL MAP</div>',
      '        <div id="mapSubtitle" class="map-sub">Click any level node to browse the plan.</div>',
      '      </div>',
      '    </div>',
      '    <div class="map-legend">',
      '      <span class="leg easy">Easy 1-10</span>',
      '      <span class="leg norm">Normal 11-20</span>',
      '      <span class="leg diff">Difficult 21-30</span>',
      '    </div>',
      '  </div>',
      '  <div class="map-body">',
      '    <div class="map-board-wrap">',
      '      <div class="map-board-label">30-LEVEL TRAIL PLAN (BROWSE ANY LEVEL)</div>',
      '      <div id="mapBoard">',
      '        <svg id="mapSvg" viewBox="0 0 500 420" preserveAspectRatio="none"></svg>',
      '        <div id="mapNodes"></div>',
      '      </div>',
      '    </div>',
      '    <div id="mapInspector">',
      '      <div class="insp-top">',
      '        <div>',
      '          <span id="inspLevelTitle" class="insp-lvl">Level 1/30</span>',
      '          <span id="inspTierBadge" class="insp-tier">EASY</span>',
      '        </div>',
      '        <span id="inspStatus" class="insp-status">UP NEXT</span>',
      '      </div>',
      '      <canvas id="mapMiniCanvas" width="280" height="126"></canvas>',
      '      <div class="insp-mini-key">Amber: Ground/Stairs | Blue: Vanish Step | Red: Hazards | White: Door | Green Dot: Start</div>',
      '      <div id="inspTricks" class="insp-tricks"></div>',
      '      <div class="insp-nav">',
      '        <button id="mapPrevBtn" type="button" class="mini">&lt; Prev Plan</button>',
      '        <button id="mapBrowseNextBtn" type="button" class="mini">Next Plan &gt;</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '  <div class="map-foot">',
      '    <div id="mapStats" class="map-stats">Score: 0.00 | Deaths: 0 | Time: 0.0s</div>',
      '    <div class="map-actions">',
      '      <button id="mapHomeBtn" type="button" class="mini">Back to Home</button>',
      '      <button id="mapNextBtn" type="button" class="map-next-btn">NEXT LEVEL &gt;</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.body.appendChild(ov);
    mapOverlayEl = ov;

    const nodesWrap = ov.querySelector("#mapNodes");
    for (let i = 0; i < TOTAL_LEVELS; i++) {
      const pos = nodePosOf(i);
      const t = tierOf(i + 1);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-node tier-${t.label.toLowerCase()}`;
      btn.dataset.idx = String(i);
      btn.style.gridRowStart = String(pos.row + 1);
      btn.style.gridColumnStart = String(pos.visualCol + 1);
      btn.innerHTML = `<span class="n-num">${i + 1}</span><span class="n-tag"></span>`;
      btn.addEventListener("click", () => {
        mapSelectedIdx = i;
        renderMapOverlay();
        saveRunState();
      });
      nodesWrap.appendChild(btn);
    }

    ov.querySelector("#mapPrevBtn").addEventListener("click", () => {
      mapSelectedIdx = Math.max(0, mapSelectedIdx - 1);
      renderMapOverlay();
      saveRunState();
    });
    ov.querySelector("#mapBrowseNextBtn").addEventListener("click", () => {
      mapSelectedIdx = Math.min(TOTAL_LEVELS - 1, mapSelectedIdx + 1);
      renderMapOverlay();
      saveRunState();
    });
    ov.querySelector("#mapHomeBtn").addEventListener("click", goHome);
    ov.querySelector("#mapNextBtn").addEventListener("click", proceedFromMap);

    return ov;
  }

  function drawMiniPreview(idx) {
    const mc = document.getElementById("mapMiniCanvas");
    if (!mc) return;
    const mg = mc.getContext("2d");
    if (!mg) return;
    const st = buildStage(idx);
    const mw = mc.width;
    const mh = mc.height;
    const sx = mw / W;
    const sy = mh / H;

    mg.fillStyle = "#0b1220";
    mg.fillRect(0, 0, mw, mh);

    if (st.hasWrap) {
      mg.fillStyle = "rgba(56,189,248,0.8)";
      mg.fillRect(0, CEIL_Y * sy, 3, mh - CEIL_Y * sy);
      mg.fillStyle = "rgba(192,132,252,0.8)";
      mg.fillRect(mw - 3, CEIL_Y * sy, 3, mh - CEIL_Y * sy);
    }

    // Trigger zones
    const dz = (arr, col) => {
      mg.fillStyle = col;
      for (const z of arr) mg.fillRect(z.x * sx, z.y * sy, Math.max(4, z.w * sx), Math.max(4, z.h * sy));
    };
    dz(st.flipZones, "rgba(192,132,252,0.35)");
    dz(st.sizeZones, "rgba(56,189,248,0.32)");
    dz(st.gravZones, "rgba(244,114,182,0.32)");
    dz(st.ruleZones, "rgba(249,115,22,0.35)");

    // Saw rails & moving platform tracks
    mg.strokeStyle = "rgba(244,63,94,0.35)";
    mg.lineWidth = 1;
    for (const h of st.haz) {
      if (h.kind === "V") {
        mg.beginPath();
        mg.moveTo(h.x * sx, h.minY * sy);
        mg.lineTo(h.x * sx, h.maxY * sy);
        mg.stroke();
      } else {
        mg.beginPath();
        mg.moveTo(h.minX * sx, h.y * sy);
        mg.lineTo(h.maxX * sx, h.y * sy);
        mg.stroke();
      }
    }

    // Platforms
    for (const p of st.plats) {
      if (p.disappear) mg.fillStyle = "#0284c7";
      else if (p.fakeFloor) mg.fillStyle = "#f97316";
      else if (p.breakable) mg.fillStyle = p.stairDir === "V" ? "#ea580c" : "#d97706";
      else mg.fillStyle = p.isGround ? "#f59e0b" : "#b45309";
      mg.fillRect(p.x * sx, p.y * sy, Math.max(2, p.w * sx), Math.max(2, p.h * sy));
      if (p.fakeFloor) {
        mg.strokeStyle = "#fef08a";
        mg.lineWidth = 1;
        mg.strokeRect(p.x * sx, p.y * sy, Math.max(2, p.w * sx), Math.max(2, p.h * sy));
      }
    }

    // Crates & Buttons
    mg.fillStyle = "#fde68a";
    for (const pb of st.pushBlocks) mg.fillRect(pb.x * sx, pb.y * sy, Math.max(4, pb.w * sx), Math.max(4, pb.h * sy));
    mg.fillStyle = "#ef4444";
    for (const b of st.buttons) mg.fillRect(b.x * sx, b.y * sy, Math.max(6, b.w * sx), Math.max(3, b.h * sy));

    // Spikes / Fake Doors / Real Door
    mg.fillStyle = "#fb7185";
    for (const s of st.hiddenSpikes) mg.fillRect(s.x * sx, (s.y - 6) * sy, Math.max(6, s.w * sx), 3);
    mg.fillStyle = "rgba(239,68,68,0.65)";
    for (const fd of st.fakeDoors) mg.fillRect(fd.x * sx, fd.y * sy, Math.max(5, fd.w * sx), Math.max(8, fd.h * sy));

    const d = st.door;
    const locked = st.buttons.length > 0;
    mg.fillStyle = locked ? "#94a3b8" : "#fffdf5";
    mg.fillRect(d.x * sx, d.y * sy, Math.max(6, d.w * sx), Math.max(10, d.h * sy));
    if (locked) {
      mg.strokeStyle = "#ef4444";
      mg.lineWidth = 1;
      mg.strokeRect(d.x * sx, d.y * sy, Math.max(6, d.w * sx), Math.max(10, d.h * sy));
    }

    // Portals, Coin Bombs, Spike Balls, Saws
    for (const pt of st.portals) {
      mg.strokeStyle = "#c084fc";
      mg.lineWidth = 1.6;
      mg.beginPath();
      mg.arc(pt.entryX * sx, pt.entryY * sy, 5, 0, Math.PI * 2);
      mg.stroke();
      mg.strokeStyle = "#38bdf8";
      mg.beginPath();
      mg.arc(pt.exitX * sx, pt.exitY * sy, 5, 0, Math.PI * 2);
      mg.stroke();
    }
    mg.fillStyle = "#facc15";
    for (const b of st.coinBombs) {
      mg.beginPath();
      mg.arc(b.x * sx, b.y * sy, 3.5, 0, Math.PI * 2);
      mg.fill();
    }
    for (const sb of st.spikeBalls) {
      mg.strokeStyle = "#94a3b8";
      mg.beginPath();
      mg.moveTo(sb.anchorX * sx, sb.anchorY * sy);
      mg.lineTo(sb.anchorX * sx, (sb.anchorY + sb.len) * sy);
      mg.stroke();
      mg.fillStyle = "#f43f5e";
      mg.beginPath();
      mg.arc(sb.anchorX * sx, (sb.anchorY + sb.len) * sy, 4, 0, Math.PI * 2);
      mg.fill();
    }
    mg.fillStyle = "#f43f5e";
    for (const h of st.haz) {
      mg.beginPath();
      mg.arc(h.x * sx, h.y * sy, Math.max(3, h.r * sx), 0, Math.PI * 2);
      mg.fill();
    }

    // Spawn marker
    mg.fillStyle = "#4ade80";
    mg.strokeStyle = "#052e16";
    mg.lineWidth = 1.5;
    mg.beginPath();
    mg.arc((st.spawn.x + BASE_W / 2) * sx, (st.spawn.y + BASE_H / 2) * sy, 4.5, 0, Math.PI * 2);
    mg.fill();
    mg.stroke();

    mg.strokeStyle = st.tier.border;
    mg.lineWidth = 1.5;
    mg.strokeRect(0.75, 0.75, mw - 1.5, mh - 1.5);
  }

  function renderMapOverlay() {
    const ov = ensureMapOverlay();
    const titleEl = ov.querySelector("#mapTitle");
    const subEl = ov.querySelector("#mapSubtitle");
    const nextBtn = ov.querySelector("#mapNextBtn");
    const statsEl = ov.querySelector("#mapStats");

    if (mapMode === "victory") {
      titleEl.textContent = "CONGRATULATIONS! ALL 30 LEVELS CLEARED!";
      subEl.textContent = "Browse your completed 30-level map, then finish to save your score.";
      nextBtn.textContent = "FINISH & SAVE SCORE";
    } else if (mapMode === "clear") {
      titleEl.textContent = `CONGRATULATIONS! LEVEL ${clearedLvlNum} CLEARED!`;
      subEl.textContent = "Browse any level's plan below, then press Next Level to continue.";
      nextBtn.textContent = `NEXT LEVEL (${pendingNextIdx + 1}/${TOTAL_LEVELS}) >`;
    } else {
      titleEl.textContent = "30-LEVEL CAMPAIGN MAP";
      subEl.textContent = "Timer paused while browsing. Click any node to inspect its plan.";
      nextBtn.textContent = `RESUME LEVEL ${levelIdx + 1}`;
    }

    statsEl.textContent = `Score: ${score.toFixed(2)}  |  Deaths: ${deathsCount}  |  Time: ${elapsedSec.toFixed(1)}s`;

    // Draw SVG serpentine trail lines aligned exactly to 6x5 grid (500 x 420)
    const svg = ov.querySelector("#mapSvg");
    const lines = [];
    for (let i = 0; i < TOTAL_LEVELS - 1; i++) {
      const a = nodePosOf(i);
      const b = nodePosOf(i + 1);
      const x1 = a.visualCol * 100 + 50;
      const y1 = a.row * 70 + 35;
      const x2 = b.visualCol * 100 + 50;
      const y2 = b.row * 70 + 35;
      const clearedEdge = i < (mapMode === "victory" ? TOTAL_LEVELS : (mapMode === "clear" ? clearedLvlNum - 1 : maxUnlocked));
      const nextEdge = (mapMode === "clear" && i === clearedLvlNum - 1);
      const stroke = clearedEdge ? "#22c55e" : (nextEdge ? "#38bdf8" : "#334155");
      const dash = (!clearedEdge && !nextEdge) ? ' stroke-dasharray="6 6"' : "";
      lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${nextEdge ? 6 : 5}" stroke-linecap="round"${dash} />`);
    }
    svg.innerHTML = lines.join("");

    // Style all 30 nodes
    const nodeBtns = ov.querySelectorAll(".map-node");
    nodeBtns.forEach((btn) => {
      const i = parseInt(btn.dataset.idx, 10);
      const tag = btn.querySelector(".n-tag");
      const isCleared = won || (mapMode === "clear" ? i < clearedLvlNum : i < maxUnlocked);
      const isNext = (mapMode === "clear" && i === pendingNextIdx);
      const isCurrent = (mapMode === "browse" && i === levelIdx);
      const isUnlocked = i <= maxUnlocked;

      btn.classList.toggle("is-cleared", isCleared);
      btn.classList.toggle("is-next", isNext);
      btn.classList.toggle("is-current", isCurrent);
      btn.classList.toggle("is-locked", !isUnlocked && !isCleared && !isNext);
      btn.classList.toggle("is-selected", i === mapSelectedIdx);

      if (isNext) tag.textContent = "NEXT";
      else if (isCurrent) tag.textContent = "NOW";
      else if (isCleared) tag.textContent = "DONE";
      else tag.textContent = "LOCK";
    });

    // Populate selected level plan inspector
    const sel = Math.max(0, Math.min(TOTAL_LEVELS - 1, mapSelectedIdx));
    const selTier = tierOf(sel + 1);
    const pair = LEVEL_TRICKS[sel];
    const isSelCleared = won || (mapMode === "clear" ? sel < clearedLvlNum : sel < maxUnlocked);
    const isSelNext = (mapMode === "clear" && sel === pendingNextIdx);
    const isSelCurrent = (mapMode === "browse" && sel === levelIdx);

    ov.querySelector("#inspLevelTitle").textContent = `Level ${sel + 1}/${TOTAL_LEVELS}`;
    const tb = ov.querySelector("#inspTierBadge");
    tb.textContent = selTier.upper;
    tb.style.color = selTier.color;
    tb.style.background = selTier.bg;
    tb.style.borderColor = selTier.border;

    const stEl = ov.querySelector("#inspStatus");
    if (isSelNext) { stEl.textContent = "UP NEXT"; stEl.style.color = "#38bdf8"; }
    else if (isSelCurrent) { stEl.textContent = "CURRENT"; stEl.style.color = "#fde047"; }
    else if (isSelCleared) { stEl.textContent = "CLEARED"; stEl.style.color = "#4ade80"; }
    else { stEl.textContent = `LOCKED (CLEAR ${sel})`; stEl.style.color = "#94a3b8"; }

    const tricksDiv = ov.querySelector("#inspTricks");
    tricksDiv.innerHTML = [0, 1].map((k) => {
      const key = pair[k];
      return `<div class="trick-chip"><b>Trick ${k + 1}: ${TRICK_NAMES[key]}</b><span>Watch out: ${TRICK_TIPS[key]}.</span></div>`;
    }).join("");

    ov.querySelector("#mapPrevBtn").disabled = (sel <= 0);
    ov.querySelector("#mapBrowseNextBtn").disabled = (sel >= TOTAL_LEVELS - 1);

    drawMiniPreview(sel);
  }

  function openLevelMap(mode, selectedIdx) {
    keys.left = false;
    keys.right = false;
    jumpBuf = 0;
    mapOpen = true;
    mapMode = mode;
    mapSelectedIdx = Math.max(0, Math.min(TOTAL_LEVELS - 1, selectedIdx));
    const ov = ensureMapOverlay();
    renderMapOverlay();
    ov.style.display = "flex";
    saveRunState();
  }

  function closeLevelMap() {
    mapOpen = false;
    if (mapOverlayEl) mapOverlayEl.style.display = "none";
    lastFrame = performance.now();
  }

  function proceedFromMap() {
    const mode = mapMode;
    closeLevelMap();
    if (mode === "victory") {
      won = true;
      const sb = document.getElementById("saveBox");
      if (sb) sb.style.display = "flex";
      saveRunState();
    } else if (mode === "clear") {
      loadStage(pendingNextIdx, false, true, null);
    } else {
      syncDom();
      saveRunState();
    }
  }

  function goHome() {
    closeLevelMap();
    keys.left = false;
    keys.right = false;
    jumpBuf = 0;
    won = false;
    clearedLvlNum = 0;
    pendingNextIdx = 0;
    maxUnlocked = 0;
    score = 0;
    deathsCount = 0;
    levelFails = 0;
    elapsedSec = 0;
    warningTimer = 0;
    openFaceTimer = 135;

    const sb = document.getElementById("saveBox");
    if (sb) sb.style.display = "none";

    const startOverlay = document.getElementById("startOverlay");
    const startUsername = document.getElementById("startUsername");
    const startMsg = document.getElementById("startUsernameMessage");
    if (startMsg) startMsg.textContent = "";

    if (startOverlay) {
      started = false;
      loadStage(0, false, false, null);
      if (startUsername) {
        if (activeUsername) startUsername.value = activeUsername;
        setTimeout(() => { try { startUsername.focus(); } catch (_) {} }, 30);
      }
      startOverlay.style.display = "flex";
    } else {
      started = true;
      loadStage(0, false, false, null);
    }
    lastFrame = performance.now();
    saveRunState();
  }

  function setupResponsiveWrappersAndButtons() {
    if (canvas.parentElement && canvas.parentElement !== document.body) {
      canvas.parentElement.classList.add("theater-stage");
    } else {
      const wrap = document.createElement("div");
      wrap.className = "theater-stage";
      canvas.parentNode.insertBefore(wrap, canvas);
      wrap.appendChild(canvas);
    }

    const leftBtn = document.getElementById("left");
    if (leftBtn && leftBtn.parentElement && leftBtn.parentElement !== document.body) {
      leftBtn.parentElement.classList.add("touch-controls-bar");
    }

    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn && restartBtn.parentNode) {
      const miniCls = restartBtn.className || "mini";

      if (!document.getElementById("mapBtn")) {
        const mBtn = document.createElement("button");
        mBtn.id = "mapBtn";
        mBtn.className = miniCls;
        mBtn.type = "button";
        mBtn.textContent = "Map";
        mBtn.addEventListener("click", () => {
          if (!started && !won) return;
          if (mapOpen) {
            if (mapMode === "browse") proceedFromMap();
          } else {
            openLevelMap(won ? "victory" : "browse", levelIdx);
          }
        });
        restartBtn.parentNode.insertBefore(mBtn, restartBtn.nextSibling);
      }

      if (!document.getElementById("homeBtn")) {
        const hBtn = document.createElement("button");
        hBtn.id = "homeBtn";
        hBtn.className = miniCls;
        hBtn.type = "button";
        hBtn.textContent = "Back to Home";
        hBtn.addEventListener("click", goHome);
        const mAnchor = document.getElementById("mapBtn") || restartBtn;
        mAnchor.parentNode.insertBefore(hBtn, mAnchor.nextSibling);
      }

      if (!document.getElementById("theaterBtn")) {
        const tBtn = document.createElement("button");
        tBtn.id = "theaterBtn";
        tBtn.className = miniCls;
        tBtn.type = "button";
        tBtn.textContent = theaterOn ? "Theater: ON" : "Theater: OFF";
        tBtn.addEventListener("click", () => {
          theaterOn = !theaterOn;
          applyTheaterClass();
          saveRunState();
        });
        const hAnchor = document.getElementById("homeBtn") || restartBtn;
        hAnchor.parentNode.insertBefore(tBtn, hAnchor.nextSibling);
      }

      if (!document.getElementById("fullscreenBtn")) {
        const fsBtn = document.createElement("button");
        fsBtn.id = "fullscreenBtn";
        fsBtn.className = miniCls;
        fsBtn.type = "button";
        fsBtn.textContent = "Fullscreen";
        fsBtn.addEventListener("click", () => toggleFullscreen(false));
        const tAnchor = document.getElementById("theaterBtn") || restartBtn;
        tAnchor.parentNode.insertBefore(fsBtn, tAnchor.nextSibling);
        document.addEventListener("fullscreenchange", () => {
          fsBtn.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
        });
      }
    }
    applyTheaterClass();
  }

  function syncDom() {
    score = Math.max(0, Number(score.toFixed(2)));
    const cur = levelIdx + 1;
    const tier = tierOf(cur);
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set("lvl", `Level: ${cur}/${TOTAL_LEVELS} (${tier.label})`);
    set("deaths", `Deaths: ${deathsCount} (Fails: ${levelFails}/${MAX_FAILS_ALLOWED})`);
    set("timer", `Time: ${elapsedSec.toFixed(1)}s`);
    set("points", `Score: ${score.toFixed(2)}`);

    const wEl = document.getElementById("warn");
    if (wEl) {
      if (warningTimer > 0) {
        wEl.textContent = watchOutFor(cur);
      } else if (openFaceTimer > 0 && clearedLvlNum > 0) {
        wEl.textContent = `Congratulations! Welcome to Level ${cur}/${TOTAL_LEVELS} (${tier.label}) - ${trickLine(levelIdx)}`;
      } else {
        wEl.textContent = "";
      }
    }
  }

  function loadStage(idx, died = false, openedNew = false, restored = null) {
    let target = Math.max(0, Math.min(maxUnlocked, TOTAL_LEVELS - 1, idx));
    let demotedMsg = "";

    if (died) {
      score = Math.max(0, Number((score - 0.05).toFixed(2)));
      deathsCount++;
      levelFails++;
      if (levelFails > MAX_FAILS_ALLOWED) {
        if (levelIdx > 0) {
          target = levelIdx - 1;
          levelFails = 0;
          demotedMsg = `6 FAILS! SENT BACK TO LEVEL ${target + 1}!`;
        } else {
          target = 0;
          levelFails = 0;
          demotedMsg = "6 FAILS! LEVEL 1 RESTARTED!";
        }
      }
    } else if (openedNew || (!restored && target !== levelIdx)) {
      levelFails = 0;
    }

    levelIdx = target;
    stage = buildStage(levelIdx);
    standingPlat = null;
    deathDelay = 0;
    deathBanner = "";
    doorToast = 0;
    doorToastText = "";
    screenShake = 0;
    ruleForbidDir = null;
    ruleGrace = 0;
    wrongMoveFrames = 0;
    portalCd = 0;
    airRings.length = 0;
    particles.length = 0;

    if (demotedMsg) {
      doorToastText = demotedMsg;
      doorToast = 155;
    }

    if (
      restored &&
      Number.isFinite(restored.x) &&
      Number.isFinite(restored.y) &&
      restored.x >= -BASE_W &&
      restored.x <= W &&
      restored.y >= 20 &&
      restored.y <= FLOOR_Y + 6
    ) {
      gravDir = restored.gravDir === -1 ? -1 : 1;
      controlInverted = !!restored.controlInverted;
      const sc = Number(restored.playerScale);
      playerScale = (sc >= 0.5 && sc <= 1.6) ? sc : 1;
      player.w = Math.round(BASE_W * playerScale);
      player.h = Math.round(BASE_H * playerScale);
      player.x = Math.min(W - player.w, Math.max(0, restored.x));
      player.y = Math.min(H - player.h, Math.max(CEIL_Y, restored.y));
    } else {
      gravDir = 1;
      controlInverted = false;
      playerScale = 1;
      player.w = BASE_W;
      player.h = BASE_H;
      player.x = stage.spawn.x;
      player.y = stage.spawn.y;
    }

    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    coyote = 6;
    jumpBuf = 0;
    jumpsLeft = 2;
    exitCd = 18;
    warningTimer = 0;
    currentSide = (player.x + player.w / 2) < W * 0.5 ? "LEFT" : "RIGHT";

    if (openedNew) {
      openFaceTimer = 145;
    } else if (restored) {
      openFaceTimer = 0;
    } else if (!died && levelIdx === 0) {
      openFaceTimer = 135;
    }
    syncDom();
    saveRunState();
  }

  function restoreSavedRun() {
    const startOverlay = document.getElementById("startOverlay");
    let savedUnlock = 0;
    try {
      const u = parseInt(localStorage.getItem(UNLOCK_KEY) || "0", 10);
      if (Number.isFinite(u) && u >= 0) savedUnlock = Math.min(TOTAL_LEVELS - 1, u);
    } catch (_) {}

    const saved = safeParse(localStorage.getItem(STATE_KEY), null);
    if (saved && typeof saved === "object") {
      maxUnlocked = Math.max(savedUnlock, Math.min(TOTAL_LEVELS - 1, parseInt(saved.maxUnlocked || 0, 10) || 0));
      levelIdx = Math.max(0, Math.min(maxUnlocked, parseInt(saved.levelIdx || 0, 10) || 0));
      score = Math.max(0, Number(saved.score) || 0);
      deathsCount = Math.max(0, parseInt(saved.deathsCount || 0, 10) || 0);
      levelFails = Math.max(0, Math.min(MAX_FAILS_ALLOWED, parseInt(saved.levelFails || 0, 10) || 0));
      elapsedSec = Math.max(0, Number(saved.elapsedSec) || 0);
      won = !!saved.won;
      clearedLvlNum = Math.max(0, Math.min(TOTAL_LEVELS, parseInt(saved.clearedLvlNum || 0, 10) || 0));
      pendingNextIdx = Math.max(0, Math.min(TOTAL_LEVELS - 1, parseInt(saved.pendingNextIdx || 0, 10) || 0));
      activeUsername = typeof saved.activeUsername === "string" ? saved.activeUsername : "";
      if (typeof saved.sfxOn === "boolean") sfxOn = saved.sfxOn;
      if (typeof saved.musicOn === "boolean") musicOn = saved.musicOn;
      if (typeof saved.theaterOn === "boolean") theaterOn = saved.theaterOn;

      const sfxBtn = document.getElementById("muteSfxBtn");
      if (sfxBtn) sfxBtn.textContent = `Sound: ${sfxOn ? "ON" : "OFF"}`;
      const musBtn = document.getElementById("muteMusicBtn");
      if (musBtn) musBtn.textContent = `Music: ${musicOn ? "ON" : "OFF"}`;
      const pName = document.getElementById("playerName");
      if (pName && activeUsername) pName.value = activeUsername;
      const uInp = document.getElementById("startUsername");
      if (uInp && activeUsername) uInp.value = activeUsername;

      if (startOverlay) {
        if (saved.started) {
          startOverlay.style.display = "none";
          started = true;
        } else {
          startOverlay.style.display = "flex";
          started = false;
        }
      } else {
        started = true;
      }

      loadStage(levelIdx, false, false, {
        x: saved.playerX,
        y: saved.playerY,
        gravDir: saved.gravDir,
        playerScale: saved.playerScale,
        controlInverted: saved.controlInverted
      });

      if (saved.mapOpen) {
        const mode = (saved.mapMode === "victory" || saved.mapMode === "clear" || saved.mapMode === "browse") ? saved.mapMode : "browse";
        openLevelMap(mode, parseInt(saved.mapSelectedIdx || 0, 10) || 0);
      } else if (won) {
        const sb = document.getElementById("saveBox");
        if (sb) sb.style.display = "flex";
      }
      return true;
    }

    // No saved run (fresh start after clearing all records)
    maxUnlocked = savedUnlock;
    if (startOverlay && window.getComputedStyle(startOverlay).display !== "none") {
      started = false;
    } else {
      started = true;
    }
    loadStage(0, false, false, null);
    return false;
  }

  function requestJump() {
    jumpBuf = 8;
  }

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (e.key === "[" || e.key === "]") { e.preventDefault(); return; }
    if (e.code === "KeyF" && !e.repeat) { toggleFullscreen(false); return; }
    if (e.code === "KeyT" && !e.repeat) { theaterOn = !theaterOn; applyTheaterClass(); saveRunState(); return; }

    // Map navigation keyboard controls
    if (mapOpen) {
      if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        mapSelectedIdx = Math.min(TOTAL_LEVELS - 1, mapSelectedIdx + 1);
        renderMapOverlay();
        saveRunState();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        mapSelectedIdx = Math.max(0, mapSelectedIdx - 1);
        renderMapOverlay();
        saveRunState();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        mapSelectedIdx = Math.min(TOTAL_LEVELS - 1, mapSelectedIdx + 5);
        renderMapOverlay();
        saveRunState();
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        mapSelectedIdx = Math.max(0, mapSelectedIdx - 5);
        renderMapOverlay();
        saveRunState();
      } else if ((e.code === "Enter" || e.code === "Space") && !e.repeat) {
        e.preventDefault();
        proceedFromMap();
      } else if (e.code === "Escape" && mapMode === "browse") {
        e.preventDefault();
        proceedFromMap();
      }
      return;
    }

    if (!started) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
    if (
      (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") &&
      !e.repeat
    ) {
      e.preventDefault();
      requestJump();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
  });

  function bindHold(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (started && !mapOpen) onDown(); });
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onUp);
    el.addEventListener("pointercancel", onUp);
  }
  bindHold("left", () => { keys.left = true; }, () => { keys.left = false; });
  bindHold("right", () => { keys.right = true; }, () => { keys.right = false; });
  bindHold("jump", () => { requestJump(); }, () => {});

  const muteSfxBtn = document.getElementById("muteSfxBtn");
  if (muteSfxBtn) {
    muteSfxBtn.addEventListener("click", () => {
      sfxOn = !sfxOn;
      muteSfxBtn.textContent = `Sound: ${sfxOn ? "ON" : "OFF"}`;
      saveRunState();
    });
  }
  const muteMusicBtn = document.getElementById("muteMusicBtn");
  if (muteMusicBtn) {
    muteMusicBtn.addEventListener("click", () => {
      musicOn = !musicOn;
      muteMusicBtn.textContent = `Music: ${musicOn ? "ON" : "OFF"}`;
      try {
        if (typeof BGM !== "undefined" && BGM) {
          if (!musicOn && typeof BGM.stop === "function") BGM.stop();
          if (musicOn && typeof BGM.start === "function") BGM.start();
        }
      } catch (_) {}
      saveRunState();
    });
  }
  const restartBtn = document.getElementById("restartBtn");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      closeLevelMap();
      won = false;
      openFaceTimer = 0;
      clearedLvlNum = 0;
      const sb = document.getElementById("saveBox");
      if (sb) sb.style.display = "none";
      loadStage(levelIdx, false, false, null);
    });
  }
  const saveBtn = document.getElementById("saveBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const inp = document.getElementById("playerName");
      saveCurrentScore((inp && inp.value) || activeUsername || "Player");
      const sb = document.getElementById("saveBox");
      if (sb) sb.style.display = "none";
      saveRunState();
    });
  }

  window.addEventListener("beforeunload", saveRunState);
  window.addEventListener("pagehide", saveRunState);
  document.addEventListener("visibilitychange", () => { if (document.hidden) saveRunState(); });

  const startOverlay = document.getElementById("startOverlay");
  const startUsername = document.getElementById("startUsername");
  const startGameBtn = document.getElementById("startGameBtn");
  const startMsg = document.getElementById("startUsernameMessage");

  if (startOverlay) {
    const tryStart = () => {
      const val = startUsername ? startUsername.value.trim() : "Player";
      if (!val) { if (startMsg) startMsg.textContent = "Please enter a username to start."; return; }
      if (startMsg) startMsg.textContent = "";
      activeUsername = val;
      const pName = document.getElementById("playerName");
      if (pName) pName.value = val;
      startOverlay.style.display = "none";
      started = true;
      lastFrame = performance.now();
      openFaceTimer = 135;
      saveRunState();
    };
    if (startGameBtn) startGameBtn.addEventListener("click", tryStart);
    if (startUsername) startUsername.addEventListener("keydown", (e) => { if (e.key === "Enter") tryStart(); });
  }

  setupResponsiveWrappersAndButtons();
  loadScores();
  restoreSavedRun();
  applyTheaterClass();

  function update(dt, now) {
    animTick++;
    if (screenShake > 0) screenShake--;
    if (doorToast > 0) doorToast--;

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.14;
      pt.life--;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    if (!started || won || mapOpen || !stage) return;

    if (deathDelay > 0) {
      deathDelay--;
      if (deathDelay === 0) loadStage(levelIdx, true, false, null);
      return;
    }

    elapsedSec += dt;
    if (openFaceTimer > 0) openFaceTimer--;
    if (warningTimer > 0) warningTimer--;
    if (exitCd > 0) exitCd--;
    if (portalCd > 0) portalCd--;
    if (ruleGrace > 0) ruleGrace--;

    // 1. Platforms
    for (const p of stage.plats) {
      p.dx = 0;
      if (p.disappear) {
        const t = (animTick + p.stepPhase) % p.cycleLen;
        p.gone = t >= p.solidLen;
        p.warnBlink = (!p.gone && t >= p.solidLen - 28);
      }
      if (p.moveAmp && p.state !== "broken") {
        p.phase += p.moveSpd;
        const targetX = Math.round(p.origX + Math.sin(p.phase) * p.moveAmp);
        p.dx = targetX - p.x;
        p.x = targetX;
      }
      if (!p.breakable && !p.fakeFloor) continue;
      if (p.state === "cracking") {
        p.timer--;
        if (p.timer <= 0) {
          p.state = "broken";
          p.fallVy = gravDir === 1 ? 1.8 : -1.8;
          p.respawnTimer = p.respawnDelay;
        }
      } else if (p.state === "broken") {
        p.fallVy = Math.max(-11, Math.min(11, p.fallVy + 0.5 * gravDir));
        p.y += p.fallVy;
        p.respawnTimer--;
        if (p.respawnTimer <= 0) {
          p.state = "solid";
          p.y = p.origY;
          p.fallVy = 0;
        }
      }
    }

    if (standingPlat && standingPlat.state !== "broken" && !standingPlat.gone && standingPlat.dx) {
      player.x += standingPlat.dx;
    }

    // 2. Horizontal movement (CONTROL_FLIP + SCREEN_WRAP)
    const dirLeft = controlInverted ? keys.right : keys.left;
    const dirRight = controlInverted ? keys.left : keys.right;
    player.vx = (dirLeft ? -MOVE_SPEED : 0) + (dirRight ? MOVE_SPEED : 0);
    player.x += player.vx;

    if (stage.hasWrap) {
      if (player.x + player.w / 2 < 0) {
        player.x = W - player.w / 2;
        doorToastText = "WRAPPED!";
        doorToast = 36;
      } else if (player.x + player.w / 2 > W) {
        player.x = -player.w / 2;
        doorToastText = "WRAPPED!";
        doorToast = 36;
      }
    } else {
      player.x = Math.max(0, Math.min(W - player.w, player.x));
    }

    // 3. Pushable crates
    for (const pb of stage.pushBlocks) {
      if (pb.respawnTimer > 0) {
        pb.respawnTimer--;
        if (pb.respawnTimer === 0) {
          pb.x = pb.origX;
          pb.y = pb.origY;
          pb.vy = 0;
        }
        continue;
      }

      const prevB = pb.y + pb.h;
      pb.vy = Math.min(12, pb.vy + GRAVITY);
      pb.y += pb.vy;
      pb.grounded = false;
      for (const p of stage.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (pb.x + pb.w > p.x + 2 && pb.x < p.x + p.w - 2 && prevB <= p.y + 10 && pb.y + pb.h >= p.y) {
          pb.y = p.y - pb.h;
          pb.vy = 0;
          pb.grounded = true;
          break;
        }
      }
      if (pb.y > H + 12) {
        pb.respawnTimer = 45;
        continue;
      }

      if (player.y + player.h > pb.y + 6 && player.y < pb.y + pb.h - 4) {
        if (player.vx > 0 && player.x + player.w > pb.x && player.x < pb.x) {
          const pushAmt = (player.x + player.w) - pb.x;
          pb.x = Math.min(560 - pb.w, pb.x + pushAmt);
          player.x = pb.x - player.w;
        } else if (player.vx < 0 && player.x < pb.x + pb.w && player.x + player.w > pb.x + pb.w) {
          const pushAmt = (pb.x + pb.w) - player.x;
          pb.x = Math.max(12, pb.x - pushAmt);
          player.x = pb.x + pb.w;
        }
      }
    }

    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    // 4. WRONG_MOVE_COMBUST
    if (ruleForbidDir && ruleGrace === 0) {
      const badMove = (ruleForbidDir === "LEFT" && player.vx < -0.5) || (ruleForbidDir === "RIGHT" && player.vx > 0.5);
      if (badMove) {
        wrongMoveFrames++;
        if (wrongMoveFrames >= 4) {
          triggerDeath("COMBUSTED! NO BACKTRACK!", px, py, "#f97316");
          return;
        }
      } else {
        wrongMoveFrames = 0;
      }
    }

    // 5. Side-transition-only warning
    if (currentSide === "LEFT" && px > W * 0.52) {
      currentSide = "RIGHT";
      warningTimer = 155;
    } else if (currentSide === "RIGHT" && px < W * 0.48) {
      currentSide = "LEFT";
      warningTimer = 155;
    }

    // 6. Single + Double Jump
    if (player.grounded) {
      coyote = 6;
      jumpsLeft = 2;
    } else if (coyote > 0) {
      coyote--;
    }

    if (jumpBuf > 0) {
      jumpBuf--;
      const spdScale = playerScale < 1 ? 1.04 : (playerScale > 1 ? 0.98 : 1);
      if (coyote > 0) {
        player.vy = SINGLE_JUMP * gravDir * spdScale;
        player.grounded = false;
        standingPlat = null;
        coyote = 0;
        jumpsLeft = 1;
        jumpBuf = 0;
        score = Number((score + 0.1).toFixed(2));
        playSfx("jump");
        saveRunState();
      } else if (jumpsLeft > 0) {
        player.vy = DOUBLE_JUMP * gravDir * spdScale;
        standingPlat = null;
        jumpsLeft--;
        jumpBuf = 0;
        score = Number((score + 0.1).toFixed(2));
        airRings.push({ x: px, y: gravDir === 1 ? player.y + player.h : player.y, r: 4, life: 16 });
        playSfx("jump");
        saveRunState();
      }
    }

    for (let i = airRings.length - 1; i >= 0; i--) {
      airRings[i].r += 1.6;
      airRings[i].life--;
      if (airRings[i].life <= 0) airRings.splice(i, 1);
    }

    // 7. Gravity & Landing
    const prevTop = player.y;
    const prevBottom = player.y + player.h;
    player.vy = gravDir === 1 ? Math.min(13, player.vy + GRAVITY) : Math.max(-13, player.vy - GRAVITY);
    player.y += player.vy;
    if (gravDir === 1 && player.y < 4) { player.y = 4; if (player.vy < 0) player.vy = 0; }
    player.grounded = false;
    standingPlat = null;

    if (gravDir === 1 && player.vy >= 0) {
      for (const p of stage.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (player.x + player.w > p.x + 2 && player.x < p.x + p.w - 2 && prevBottom <= p.y + 11 && player.y + player.h >= p.y) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
          standingPlat = p;
          jumpsLeft = 2;
          if ((p.breakable || p.fakeFloor) && p.state === "solid") {
            p.state = "cracking";
            p.timer = p.breakDelay;
          }
          break;
        }
      }
      if (!player.grounded) {
        for (const pb of stage.pushBlocks) {
          if (pb.respawnTimer > 0) continue;
          if (player.x + player.w > pb.x + 2 && player.x < pb.x + pb.w - 2 && prevBottom <= pb.y + 11 && player.y + player.h >= pb.y) {
            player.y = pb.y - player.h;
            player.vy = 0;
            player.grounded = true;
            jumpsLeft = 2;
            break;
          }
        }
      }
    } else if (gravDir === -1 && player.vy <= 0) {
      for (const p of stage.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (player.x + player.w > p.x + 2 && player.x < p.x + p.w - 2 && prevTop >= p.y + p.h - 11 && player.y <= p.y + p.h) {
          player.y = p.y + p.h;
          player.vy = 0;
          player.grounded = true;
          standingPlat = p;
          jumpsLeft = 2;
          if ((p.breakable || p.fakeFloor) && p.state === "solid") {
            p.state = "cracking";
            p.timer = p.breakDelay;
          }
          break;
        }
      }
    }

    for (const p of stage.plats) {
      if (p.fakeFloor && p.state === "solid") {
        const nearX = px >= p.x - 4 && px <= p.x + p.w + 4;
        const nearY = gravDir === 1
          ? Math.abs((player.y + player.h) - p.y) < 16
          : Math.abs(player.y - (p.y + p.h)) < 16;
        if (nearX && nearY) {
          p.state = "cracking";
          p.timer = p.breakDelay;
        }
      }
    }

    if ((gravDir === 1 && player.y > H + 8) || (gravDir === -1 && player.y + player.h < -8)) {
      triggerDeath("FELL OUT!", px, Math.max(20, Math.min(H - 20, py)), "#f43f5e");
      return;
    }

    // 8. Buttons
    for (const b of stage.buttons) {
      if (!b.pressed && player.x + player.w > b.x - 4 && player.x < b.x + b.w + 4 && player.y + player.h > b.y - 6 && player.y < b.y + b.h + 4) {
        b.pressed = true;
        spawnBurst(b.x + b.w / 2, b.y, "#4ade80", 12);
        const done = stage.buttons.filter((x) => x.pressed).length;
        doorToastText = done === stage.buttons.length ? "DOOR UNLOCKED!" : `BUTTON ${done}/${stage.buttons.length}!`;
        doorToast = 80;
        playSfx("win");
      }
    }

    // 9. Trigger Zones
    for (const z of stage.flipZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true;
        controlInverted = !controlInverted;
        screenShake = 20;
        doorToastText = controlInverted ? "CONTROLS FLIPPED!" : "CONTROLS NORMAL!";
        doorToast = 75;
        playSfx("jump");
      }
    }
    for (const z of stage.sizeZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true;
        applyPlayerScale(z.targetScale);
        spawnBurst(px, py, "#38bdf8", 10);
        doorToastText = `SIZE: ${z.label}!`;
        doorToast = 75;
      }
    }
    for (const z of stage.gravZones) {
      if (z.cd > 0) z.cd--;
      if (z.cd === 0 && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h && gravDir !== z.targetGrav) {
        gravDir = z.targetGrav;
        z.cd = 40;
        player.vy = gravDir === -1 ? -4.2 : 4.2;
        player.grounded = false;
        standingPlat = null;
        jumpsLeft = 2;
        screenShake = 10;
        doorToastText = gravDir === -1 ? "GRAVITY: UP!" : "GRAVITY: DOWN!";
        doorToast = 70;
      }
    }
    for (const z of stage.ruleZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true;
        ruleForbidDir = z.forbidDir;
        ruleGrace = 18;
        wrongMoveFrames = 0;
        doorToastText = ruleForbidDir === "LEFT" ? "NO GOING LEFT!" : "NO GOING RIGHT!";
        doorToast = 95;
      }
    }

    // 10. Hidden Spikes
    for (const s of stage.hiddenSpikes) {
      const distX = Math.abs(px - (s.x + s.w / 2));
      const sameBand = Math.abs(py - s.y) < 110;
      if (distX < s.trigDist && sameBand) s.active = true;
      if (s.active && s.rise < 1) s.rise = Math.min(1, s.rise + 0.24);
      if (s.rise > 0.45) {
        const sh = s.h * s.rise;
        const topY = s.dir === "UP" ? s.y - sh : s.y;
        if (player.x + player.w > s.x + 5 && player.x < s.x + s.w - 5 && player.y + player.h > topY + 4 && player.y < topY + sh) {
          triggerDeath("HIDDEN SPIKES!", px, py, "#ef4444");
          return;
        }
      }
    }

    // 11. Coin Bombs
    for (const b of stage.coinBombs) {
      if (b.state === "coin") {
        if (Math.hypot(px - b.x, py - b.y) < 46) {
          b.state = "armed";
          b.timer = Math.hypot(px - b.x, py - b.y) < 22 ? Math.min(12, b.fuse) : b.fuse;
        }
      } else if (b.state === "armed") {
        b.timer--;
        if (b.timer <= 0) {
          b.state = "boom";
          b.boomLife = 18;
          b.reform = 150;
          screenShake = 10;
          spawnBurst(b.x, b.y, "#facc15", 14);
          if (Math.hypot(px - b.x, py - b.y) < b.blastR) {
            triggerDeath("COIN BOMB!", px, py, "#f97316");
            return;
          }
        }
      } else if (b.state === "boom") {
        b.boomLife--;
        b.reform--;
        if (b.boomLife > 8 && Math.hypot(px - b.x, py - b.y) < b.blastR - 6) {
          triggerDeath("COIN BOMB!", px, py, "#f97316");
          return;
        }
        if (b.reform <= 0) b.state = "coin";
      }
    }

    // 12. Timed Spike Balls
    for (const sb of stage.spikeBalls) {
      sb.angle = Math.sin(animTick * sb.spd) * sb.amp;
      sb.x = sb.anchorX + Math.sin(sb.angle) * sb.len;
      sb.y = sb.anchorY + Math.cos(sb.angle) * sb.len;
      if (Math.hypot(px - sb.x, py - sb.y) < sb.r + Math.min(player.w, player.h) * 0.42) {
        triggerDeath("SPIKE BALL!", px, py, "#fb7185");
        return;
      }
    }

    // 13. Shifting Portals
    for (const pt of stage.portals) {
      pt.angle += 0.08;
      if (!pt.shiftDone && Math.hypot(px - pt.entryX, py - pt.entryY) < 74) {
        pt.shiftDone = true;
        pt.entryX = Math.max(36, Math.min(W - 36, pt.origX + pt.shiftDx));
        spawnBurst(pt.entryX, pt.entryY, "#c084fc", 8);
      }
      if (portalCd === 0 && Math.hypot(px - pt.entryX, py - pt.entryY) < pt.r + 10) {
        portalCd = 36;
        player.x = pt.exitX - player.w / 2;
        player.y = pt.exitY - player.h / 2;
        player.vy = 0;
        jumpsLeft = 2;
        spawnBurst(pt.exitX, pt.exitY, "#38bdf8", 12);
        playSfx("jump");
      }
    }

    // 14. Fake Bait Doors
    for (const fd of stage.fakeDoors) {
      if (Math.abs(px - (fd.x + fd.w / 2)) < fd.w / 2 + player.w / 2 && Math.abs(py - (fd.y + fd.h / 2)) < fd.h / 2 + player.h / 2) {
        if (!fd.popped) {
          fd.popped = true;
          spawnBurst(fd.x + fd.w / 2, fd.y + fd.h / 2, "#ef4444", 12);
          if (fd.lethal) {
            triggerDeath("FAKE DOOR TRAP!", px, py, "#ef4444");
            return;
          } else {
            player.vy = -8.5 * gravDir;
            player.vx = -6;
            doorToastText = "FAKE DOOR! Keep looking!";
            doorToast = 85;
            screenShake = 8;
            playSfx("slice");
          }
        }
      }
    }

    // 15. Saw Hazards
    for (const h of stage.haz) {
      h.a += 0.28;
      if (h.kind === "V") {
        h.y += h.vy;
        if (h.y <= h.minY) { h.y = h.minY; h.vy = Math.abs(h.vy); }
        if (h.y >= h.maxY) { h.y = h.maxY; h.vy = -Math.abs(h.vy); }
      } else {
        h.x += h.vx;
        if (h.x <= h.minX) { h.x = h.minX; h.vx = Math.abs(h.vx); }
        if (h.x >= h.maxX) { h.x = h.maxX; h.vx = -Math.abs(h.vx); }
      }
      if (Math.hypot(px - h.x, py - h.y) < h.r + Math.min(player.w, player.h) * 0.42) {
        triggerDeath("SLICED!", px, py, "#f43f5e");
        return;
      }
    }

    // 16. Real Door -> Show Interactive Campaign Map after EVERY level completion
    const d = stage.door;
    if (d.cd > 0) d.cd--;
    if (d.stops.length > d.stopIdx && d.cd === 0) {
      const distX = Math.abs(px - (d.x + d.w / 2));
      const distY = Math.abs(py - (d.y + d.h / 2));
      if (distX < 68 && distY < 62) {
        d.targetX = d.stops[d.stopIdx].x;
        d.targetY = d.stops[d.stopIdx].y;
        d.stopIdx++;
        d.shiftsDone++;
        d.cd = 42;
        doorToastText = "SIKE! Door moved!";
        doorToast = 65;
        playSfx("jump");
      }
    }
    d.x += (d.targetX - d.x) * 0.34;
    d.y += (d.targetY - d.y) * 0.34;

    if (exitCd === 0 && Math.abs(px - (d.x + d.w / 2)) < d.w / 2 + player.w * 0.45 && Math.abs(py - (d.y + d.h / 2)) < d.h / 2 + player.h * 0.45) {
      const locked = stage.buttons.some((b) => !b.pressed);
      if (locked) {
        doorToastText = "PRESS BUTTON TO UNLOCK!";
        doorToast = 45;
      } else {
        playSfx("win");
        clearedLvlNum = levelIdx + 1;
        levelFails = 0;
        if (levelIdx >= TOTAL_LEVELS - 1) {
          won = true;
          maxUnlocked = TOTAL_LEVELS - 1;
          pendingNextIdx = TOTAL_LEVELS - 1;
          openLevelMap("victory", TOTAL_LEVELS - 1);
        } else {
          pendingNextIdx = levelIdx + 1;
          maxUnlocked = Math.max(maxUnlocked, pendingNextIdx);
          openLevelMap("clear", pendingNextIdx);
        }
        return;
      }
    }

    syncDom();
    if (now - lastSaveMs >= 500) {
      lastSaveMs = now;
      saveRunState();
    }
  }

  function drawHappyBlinkingFace(cx, cy, r) {
    const bob = Math.sin(animTick * 0.14) * 3;
    const y = cy + bob;
    const wink = (animTick % 44) < 12;

    ctx.save();
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(244, 63, 94, 0.45)";
    ctx.beginPath();
    ctx.arc(cx - r * 0.48, y + r * 0.18, r * 0.16, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.48, y + r * 0.18, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx - r * 0.34, y - r * 0.18, r * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.4;
    if (wink) {
      ctx.beginPath();
      ctx.arc(cx + r * 0.34, y - r * 0.12, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx + r * 0.34, y - r * 0.18, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(cx, y + r * 0.06, r * 0.46, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawZone(x, y, w, h, color, label) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(label, x + w / 2, y + h / 2 + 4);
    ctx.restore();
  }

  function drawPlayerAt(ox) {
    const px = Math.round(player.x + ox);
    const py = Math.round(player.y);
    const pw = player.w;
    const ph = player.h;
    ctx.save();
    if (gravDir === -1) {
      ctx.translate(px + pw / 2, py + ph / 2);
      ctx.scale(1, -1);
      ctx.translate(-(px + pw / 2), -(py + ph / 2));
    }
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(px + pw * 0.14, py + ph * 0.37, pw * 0.72, ph * 0.37);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(px + pw * 0.5, py + ph * 0.2, pw * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(px + pw * 0.23, py + ph * 0.74, pw * 0.22, ph * 0.26);
    ctx.fillRect(px + pw * 0.55, py + ph * 0.74, pw * 0.22, ph * 0.26);
    ctx.restore();
  }

  function draw() {
    if (!stage) return;
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
    }

    if (stage.hasWrap) {
      const pulse = 0.45 + 0.35 * Math.sin(animTick * 0.12);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.fillRect(0, CEIL_Y, 5, H - CEIL_Y);
      ctx.fillStyle = `rgba(192, 132, 252, ${pulse})`;
      ctx.fillRect(W - 5, CEIL_Y, 5, H - CEIL_Y);
      ctx.fillStyle = "#bae6fd";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "left";
      ctx.fillText("<< WRAP", 8, FLOOR_Y - 12);
      ctx.textAlign = "right";
      ctx.fillText("WRAP >>", W - 8, FLOOR_Y - 12);
    }

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(W * 0.5, CEIL_Y);
    ctx.lineTo(W * 0.5, H - 22);
    ctx.stroke();
    ctx.restore();

    const pitGrad = ctx.createLinearGradient(0, H - 22, 0, H);
    pitGrad.addColorStop(0, "rgba(244,63,94,0)");
    pitGrad.addColorStop(1, "rgba(244,63,94,0.38)");
    ctx.fillStyle = pitGrad;
    ctx.fillRect(0, H - 22, W, 22);

    for (const z of stage.flipZones) drawZone(z.x, z.y, z.w, z.h, z.fired ? "rgba(192,132,252,0.12)" : "rgba(192,132,252,0.28)", "FLIP");
    for (const z of stage.sizeZones) drawZone(z.x, z.y, z.w, z.h, "rgba(56,189,248,0.24)", z.label);
    for (const z of stage.gravZones) drawZone(z.x, z.y, z.w, z.h, z.targetGrav === -1 ? "rgba(244,114,182,0.26)" : "rgba(74,222,128,0.24)", z.targetGrav === -1 ? "UP^" : "DNv");
    for (const z of stage.ruleZones) drawZone(z.x, z.y, z.w, z.h, "rgba(249,115,22,0.26)", z.forbidDir === "LEFT" ? "NO<" : "NO>");

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1.5;
    for (const p of stage.plats) {
      if (p.moveAmp) {
        ctx.beginPath();
        ctx.moveTo(p.origX - p.moveAmp + p.w * 0.5, p.origY + p.h * 0.5);
        ctx.lineTo(p.origX + p.moveAmp + p.w * 0.5, p.origY + p.h * 0.5);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = "rgba(244, 63, 94, 0.25)";
    for (const h of stage.haz) {
      if (h.kind === "V") {
        ctx.beginPath();
        ctx.moveTo(h.x, h.minY);
        ctx.lineTo(h.x, h.maxY);
        ctx.stroke();
      }
    }
    ctx.restore();

    for (const p of stage.plats) {
      if (p.disappear && p.gone) {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        ctx.restore();
        continue;
      }
      if (p.state === "broken" && (p.y > H + 40 || p.y + p.h < -40)) continue;
      const shakeX = p.state === "cracking" ? ((p.timer % 4 < 2) ? -3 : 3) : 0;
      const bx = p.x + shakeX;
      const by = p.y;
      ctx.save();
      if (p.state === "broken") ctx.globalAlpha = 0.55;
      if (p.disappear) {
        const flash = p.warnBlink && (animTick % 8 < 4);
        ctx.fillStyle = flash ? "#f8fafc" : "#0284c7";
        ctx.fillRect(bx, by, p.w, p.h);
        ctx.fillStyle = flash ? "#fde047" : "#7dd3fc";
        ctx.fillRect(bx, by, p.w, 4);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 1, by + 1, p.w - 2, p.h - 2);
      } else if (p.breakable) {
        ctx.fillStyle = p.state === "cracking" ? "#ef4444" : (p.stairDir === "V" ? "#ea580c" : "#d97706");
        ctx.fillRect(bx, by, p.w, p.h);
        ctx.fillStyle = p.state === "cracking" ? "#fecaca" : "#fde68a";
        ctx.fillRect(bx, by, p.w, 4);
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 1, by + 1, p.w - 2, p.h - 2);
        ctx.beginPath();
        ctx.moveTo(bx + p.w * 0.33, by + 4); ctx.lineTo(bx + p.w * 0.33, by + p.h);
        ctx.moveTo(bx + p.w * 0.66, by + 4); ctx.lineTo(bx + p.w * 0.66, by + p.h);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.state === "cracking" ? "#fb7185" : (p.isGround ? "#f59e0b" : "#b45309");
        ctx.fillRect(bx, by, p.w, p.h);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(bx, by, p.w, 4);
        if (p.fakeFloor && p.state === "solid") {
          ctx.strokeStyle = "rgba(124, 45, 18, 0.38)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(bx + p.w * 0.45, by + 4);
          ctx.lineTo(bx + p.w * 0.52, by + p.h * 0.55);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    for (const pb of stage.pushBlocks) {
      if (pb.respawnTimer > 0) continue;
      ctx.save();
      ctx.fillStyle = "#b45309";
      ctx.fillRect(pb.x, pb.y, pb.w, pb.h);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2;
      ctx.strokeRect(pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2);
      ctx.beginPath();
      ctx.moveTo(pb.x + 3, pb.y + 3); ctx.lineTo(pb.x + pb.w - 3, pb.y + pb.h - 3);
      ctx.moveTo(pb.x + pb.w - 3, pb.y + 3); ctx.lineTo(pb.x + 3, pb.y + pb.h - 3);
      ctx.stroke();
      ctx.restore();
    }

    for (const b of stage.buttons) {
      const h = b.pressed ? 5 : b.h;
      const y = b.y + (b.h - h);
      ctx.fillStyle = "#334155";
      ctx.fillRect(b.x - 3, b.y + b.h - 3, b.w + 6, 4);
      ctx.fillStyle = b.pressed ? "#22c55e" : "#ef4444";
      ctx.fillRect(b.x, y, b.w, h);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(b.pressed ? "ON" : "BTN", b.x + b.w / 2, y - 4);
    }

    for (const s of stage.hiddenSpikes) {
      if (s.rise <= 0.05) {
        ctx.fillStyle = "rgba(244, 63, 94, 0.4)";
        ctx.fillRect(s.x + 2, s.y - 2, s.w - 4, 2);
        continue;
      }
      const sh = s.h * s.rise;
      ctx.fillStyle = "#f43f5e";
      const n = 3;
      const tw = s.w / n;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.moveTo(s.x + i * tw, s.y);
        ctx.lineTo(s.x + i * tw + tw / 2, s.y - sh);
        ctx.lineTo(s.x + (i + 1) * tw, s.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    for (const fd of stage.fakeDoors) {
      if (fd.popped) {
        ctx.fillStyle = "rgba(239,68,68,0.35)";
        ctx.fillRect(fd.x, fd.y, fd.w, fd.h);
        ctx.fillStyle = "#fecaca";
        ctx.font = "bold 10px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("FAKE", fd.x + fd.w / 2, fd.y + 28);
      } else {
        ctx.fillStyle = "#18181b";
        ctx.fillRect(fd.x - 3, fd.y - 3, fd.w + 6, fd.h + 3);
        ctx.fillStyle = "#fef2f2";
        ctx.fillRect(fd.x, fd.y, fd.w, fd.h);
        ctx.fillStyle = "rgba(239,68,68,0.28)";
        ctx.fillRect(fd.x + fd.w - 9, fd.y + fd.h / 2 - 2, 4, 4);
      }
    }

    const d = stage.door;
    const dx = Math.round(d.x);
    const dy = Math.round(d.y);
    const doorLocked = stage.buttons.some((b) => !b.pressed);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(dx - 3, dy - 3, d.w + 6, d.h + 3);
    ctx.fillStyle = doorLocked ? "#64748b" : "#fffdf5";
    ctx.fillRect(dx, dy, d.w, d.h);
    if (doorLocked) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(dx + 8, dy); ctx.lineTo(dx + 8, dy + d.h);
      ctx.moveTo(dx + 17, dy); ctx.lineTo(dx + 17, dy + d.h);
      ctx.moveTo(dx + 26, dy); ctx.lineTo(dx + 26, dy + d.h);
      ctx.stroke();
      const done = stage.buttons.filter((b) => b.pressed).length;
      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(`LOCK ${done}/${stage.buttons.length}`, dx + d.w / 2, dy - 6);
    }

    for (const pt of stage.portals) {
      const drawRing = (cx, cy, c1, c2, lbl) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(pt.angle);
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, pt.r, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.arc(0, 0, pt.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 9px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(lbl, cx, cy + 3);
      };
      drawRing(pt.entryX, pt.entryY, "#c084fc", "rgba(192,132,252,0.35)", "IN");
      drawRing(pt.exitX, pt.exitY, "#38bdf8", "rgba(56,189,248,0.35)", "OUT");
    }

    for (const b of stage.coinBombs) {
      if (b.state === "coin") {
        const bob = Math.sin(animTick * 0.1) * 3;
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#a16207";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y + bob, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(b.x - 2, b.y + bob - 5, 4, 10);
      } else if (b.state === "armed") {
        const flash = (b.timer % 6 < 3);
        ctx.fillStyle = flash ? "#ef4444" : "#1f2937";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - b.r - 2);
        ctx.lineTo(b.x + 4, b.y - b.r - 7);
        ctx.stroke();
      } else if (b.state === "boom" && b.boomLife > 0) {
        const alpha = b.boomLife / 18;
        ctx.fillStyle = `rgba(249,115,22,${alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.blastR * (1 - alpha * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const sb of stage.spikeBalls) {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sb.anchorX, sb.anchorY);
      ctx.lineTo(sb.x, sb.y);
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.arc(sb.anchorX, sb.anchorY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.rotate(animTick * 0.14);
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const rad = i % 2 === 0 ? sb.r + 2 : sb.r * 0.58;
        const ang = (i * Math.PI) / 6;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (const r of airRings) {
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.life / 16})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const h of stage.haz) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.a);
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rad = i % 2 === 0 ? h.r : h.r * 0.52;
        const ang = (i * Math.PI) / 8;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (deathDelay === 0) {
      drawPlayerAt(0);
      if (stage.hasWrap && player.x < 0) drawPlayerAt(W);
      if (stage.hasWrap && player.x + player.w > W) drawPlayerAt(-W);
    }

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Crisp HUD outside shake
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "left";
    let hudX = 14;
    ctx.fillText(`JUMPS: ${jumpsLeft}/2`, hudX, 21);
    hudX += 76;

    // Fails counter badge (more than 5 fails sends player back 1 level)
    const fTxt = levelFails >= MAX_FAILS_ALLOWED ? `FAILS: ${levelFails}/${MAX_FAILS_ALLOWED}!` : `FAILS: ${levelFails}/${MAX_FAILS_ALLOWED}`;
    ctx.font = "bold 10px system-ui";
    const fW = Math.ceil(ctx.measureText(fTxt).width) + 12;
    ctx.fillStyle = levelFails >= MAX_FAILS_ALLOWED ? "#991b1b" : (levelFails >= 4 ? "#854d0e" : "#1e293b");
    ctx.fillRect(hudX, 8, fW, 18);
    ctx.fillStyle = levelFails >= MAX_FAILS_ALLOWED ? "#fecaca" : (levelFails >= 4 ? "#fef08a" : "#cbd5e1");
    ctx.fillText(fTxt, hudX + 6, 20);
    hudX += fW + 6;

    const statusTags = [];
    if (controlInverted) statusTags.push({ txt: "KEYS FLIPPED", bg: "#701a75", fg: "#f5d0fe" });
    if (gravDir === -1) statusTags.push({ txt: "GRAV: UP", bg: "#831843", fg: "#fbcfe8" });
    if (playerScale < 0.9) statusTags.push({ txt: "SIZE: TINY", bg: "#0c4a6e", fg: "#bae6fd" });
    if (playerScale > 1.1) statusTags.push({ txt: "SIZE: GIANT", bg: "#0c4a6e", fg: "#bae6fd" });
    if (stage.hasWrap) statusTags.push({ txt: "WRAP ON", bg: "#155e75", fg: "#cffafe" });
    if (stage.buttons.length > 0) {
      const done = stage.buttons.filter((b) => b.pressed).length;
      statusTags.push({ txt: `BTN ${done}/${stage.buttons.length}`, bg: done === stage.buttons.length ? "#166534" : "#7f1d1d", fg: "#f8fafc" });
    }
    if (ruleForbidDir) statusTags.push({ txt: ruleForbidDir === "LEFT" ? "NO LEFT ->" : "<- NO RIGHT", bg: "#7c2d12", fg: "#fed7aa" });

    for (const t of statusTags) {
      ctx.font = "bold 10px system-ui";
      const tw = Math.ceil(ctx.measureText(t.txt).width) + 12;
      ctx.fillStyle = t.bg;
      ctx.fillRect(hudX, 8, tw, 18);
      ctx.fillStyle = t.fg;
      ctx.fillText(t.txt, hudX + 6, 20);
      hudX += tw + 6;
    }

    const badgeText = stage.tier.upper;
    ctx.font = "bold 11px system-ui";
    const badgeW = Math.max(66, Math.ceil(ctx.measureText(badgeText).width) + 18);
    const badgeX = W - 14 - badgeW;
    ctx.fillStyle = stage.tier.bg;
    ctx.strokeStyle = stage.tier.border;
    ctx.lineWidth = 1.5;
    ctx.fillRect(badgeX, 7, badgeW, 20);
    ctx.strokeRect(badgeX, 7, badgeW, 20);
    ctx.fillStyle = stage.tier.color;
    ctx.textAlign = "center";
    ctx.fillText(badgeText, badgeX + badgeW / 2, 21);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 12px system-ui";
    ctx.textAlign = "right";
    ctx.fillText(`LEVEL ${stage.lvl}/${TOTAL_LEVELS}`, badgeX - 10, 22);

    if (deathDelay > 0 && deathBanner) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 16px system-ui";
      ctx.fillText(deathBanner, W / 2, H / 2);
    } else if (doorToast > 0 && doorToastText) {
      ctx.textAlign = "center";
      ctx.fillStyle = doorToastText.indexOf("6 FAILS") === 0 ? "#fb7185" : "#fde047";
      ctx.font = "bold 14px system-ui";
      ctx.fillText(doorToastText, W / 2, 56);
    }

    if (won && !mapOpen) {
      ctx.fillStyle = "rgba(9, 13, 28, 0.90)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#064e3b";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.fillRect(W / 2 - 260, H / 2 - 78, 520, 156);
      ctx.strokeRect(W / 2 - 260, H / 2 - 78, 520, 156);
      drawHappyBlinkingFace(W / 2 - 185, H / 2, 34);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 20px system-ui";
      ctx.fillText("CONGRATULATIONS!", W / 2 + 28, H / 2 - 24);
      ctx.fillStyle = "#ecfdf5";
      ctx.font = "bold 14px system-ui";
      ctx.fillText("Thank you for finishing all 30 levels!", W / 2 + 28, H / 2 + 8);
      ctx.fillStyle = "#a7f3d0";
      ctx.font = "12px system-ui";
      ctx.fillText(`Final Score: ${score.toFixed(2)}  |  Deaths: ${deathsCount}`, W / 2 + 28, H / 2 + 38);
    } else if (!mapOpen && openFaceTimer > 0) {
      const bw = 540, bh = 70, bx = Math.round((W - bw) / 2), by = 36;
      ctx.fillStyle = "rgba(6, 78, 59, 0.94)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      drawHappyBlinkingFace(bx + 44, by + bh / 2, 22);
      ctx.textAlign = "left";
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 14px system-ui";
      if (clearedLvlNum > 0) {
        ctx.fillText(`WELCOME TO LEVEL ${stage.lvl}/${TOTAL_LEVELS} (${stage.tier.label})!`, bx + 82, by + 27);
        ctx.fillStyle = "#d1fae5";
        ctx.font = "12px system-ui";
        ctx.fillText(`Tricks: ${trickLine(levelIdx)} | >5 fails sends you back`, bx + 82, by + 48);
      } else {
        ctx.fillText(`WELCOME TO LEVEL ${stage.lvl}/${TOTAL_LEVELS} (${stage.tier.label})!`, bx + 82, by + 27);
        ctx.fillStyle = "#d1fae5";
        ctx.font = "12px system-ui";
        ctx.fillText(`Tricks: ${trickLine(levelIdx)} | Double jump enabled`, bx + 82, by + 48);
      }
    } else if (!mapOpen && warningTimer > 0) {
      const bw = 600, bh = 44, bx = Math.round((W - bw) / 2), by = 36;
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = stage.tier.border;
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.textAlign = "center";
      ctx.fillStyle = stage.tier.color;
      ctx.font = "bold 12px system-ui";
      ctx.fillText(watchOutFor(stage.lvl), W / 2, by + 26);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    update(dt, now);
    draw();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();