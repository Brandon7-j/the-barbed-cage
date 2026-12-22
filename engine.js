import { sfx } from "./sfx.js?v=1797936707";
import { storage } from "./storage.js?v=1797936707";
import { levels as L } from "./levels.js?v=1797936707";
import { render } from "./render.js?v=1797936707";

const STEP = 1 / 60, GRAVITY = 0.56, MOVE_SPEED = 4.6, SINGLE_JUMP = -10.8, DOUBLE_JUMP = -10.2;
let canvas = null, ctx = null, uiCallbacks = { onSync: null, onScores: null, onToast: null };

const s = {
  levelIdx: 0, maxUnlocked: 0, score: 0, deathsCount: 0, levelFails: 0,
  won: false, saveOpen: false, started: false, paused: false,
  activeUsername: "", currentSide: "LEFT", clearedSet: Object.create(null),
  lastClearBreakdown: "", clearedLvlNum: 0, pendingNextIdx: 0,
  mapOpen: false, mapMode: "clear", mapSelectedIdx: 0, theaterOn: true, reducedMotion: false,
  gravDir: 1, controlInverted: false, playerScale: 1, facing: 1,
  onIce: false, jumpHeld: false, jetFuel: 100, glitchTimer: 0,
  camZoom: 1, targetZoom: 1, camPanX: 0, targetPanX: 0, camPanY: 0, targetPanY: 0, camTimer: 0, flashTimer: 0, roleFlipped: false,
  squashX: 1, squashY: 1, screenShake: 0, hitstop: 0,
  ruleForbidDir: null, ruleGrace: 0, wrongMoveFrames: 0, portalCd: 0,
  deathDelay: 0, deathBanner: "", doorToast: 0, doorToastText: "",
  coyote: 0, jumpBuf: 0, jumpsLeft: 2, exitCd: 0, warningTimer: 0, openFaceTimer: 120, animTick: 0,
  keys: { left: false, right: false },
  player: { x: 34, y: 280, vx: 0, vy: 0, w: 22, h: 30, grounded: false },
  clone: null, airRings: [], particles: [], stage: null, standingPlat: null
};

let lastFrame = performance.now(), acc = 0, lastHudKey = "";
const clearKeys = () => { s.keys.left = false; s.keys.right = false; s.jumpHeld = false; s.jumpBuf = 0; };
const getClearedList = () => { const o = []; for (let i = 0; i < L.TOTAL_LEVELS; i++) if (s.clearedSet[i]) o.push(i); return o; };
const rectOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const rectCircleHit = (rx, ry, rw, rh, cx, cy, cr) => { const dx = cx - Math.max(rx, Math.min(cx, rx + rw)), dy = cy - Math.max(ry, Math.min(cy, ry + rh)); return dx * dx + dy * dy < cr * cr; };

function getSnapshot() {
  const st = s.stage, btnTotal = st ? st.buttons.length : 0;
  let btnPressed = 0; if (st) for (const b of st.buttons) if (b.pressed) btnPressed++;
  return Object.freeze({
    levelIdx: s.levelIdx, maxUnlocked: s.maxUnlocked, score: s.score, deathsCount: s.deathsCount, levelFails: s.levelFails,
    jumpsLeft: s.jumpsLeft, maxJumps: st ? (st.maxJumps || 2) : 2, gravDir: s.gravDir, controlInverted: s.controlInverted, playerScale: s.playerScale,
    hasWrap: false, jetpack: !!(st && st.jetpack), jetFuel: Math.round(s.jetFuel), autoRunner: !!(st && st.autoRunner),
    hasClone: !!s.clone, hasChaser: !!(st && st.chasers && st.chasers.length), roleReversal: !!(st && st.roleReversal), roleFlipped: s.roleFlipped,
    btnTotal, btnPressed, ruleForbidDir: s.ruleForbidDir, won: s.won, saveOpen: s.saveOpen, started: s.started, paused: s.paused,
    mapOpen: s.mapOpen, mapMode: s.mapMode, mapSelectedIdx: s.mapSelectedIdx, clearedLvlNum: s.clearedLvlNum, pendingNextIdx: s.pendingNextIdx,
    lastClearBreakdown: s.lastClearBreakdown, theaterOn: s.theaterOn, reducedMotion: s.reducedMotion, activeUsername: s.activeUsername,
    clearedList: Object.freeze(getClearedList())
  });
}

function notifySync(force) {
  if (!uiCallbacks.onSync) return;
  const st = s.stage, bd = st ? st.buttons.filter((b) => b.pressed).length : 0;
  const k = `${s.levelIdx}|${s.score}|${s.deathsCount}|${s.levelFails}|${s.jumpsLeft}|${s.gravDir}|${s.controlInverted}|${s.playerScale}|${Math.floor(s.jetFuel / 10)}|${s.roleFlipped}|${s.ruleForbidDir}|${bd}|${s.started}|${s.paused}|${s.mapOpen}|${s.mapSelectedIdx}|${s.won}|${s.saveOpen}`;
  if (force || k !== lastHudKey) { lastHudKey = k; uiCallbacks.onSync(); }
}

function spawnBurst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    if (s.particles.length >= 44) s.particles.shift();
    const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4, spd = 1.4 + Math.random() * 3.6;
    s.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 2.2 + Math.random() * 3.2, color: col, life: 14 + Math.floor(Math.random() * 12), maxLife: 26 });
  }
}

function saveState() {
  storage.saveState({
    levelIdx: s.levelIdx, maxUnlocked: s.maxUnlocked, score: s.score, deathsCount: s.deathsCount, levelFails: s.levelFails,
    won: s.won, saveOpen: s.saveOpen, started: s.started, activeUsername: s.activeUsername, clearedList: getClearedList(),
    sfxOn: sfx.isSfx(), musicOn: sfx.isMusic(), theaterOn: s.theaterOn, reducedMotion: s.reducedMotion,
    currentSide: s.currentSide, mapOpen: s.mapOpen, mapMode: s.mapMode, mapSelectedIdx: s.mapSelectedIdx,
    pendingNextIdx: s.pendingNextIdx, clearedLvlNum: s.clearedLvlNum,
    playerX: Math.round(s.player.x), playerY: Math.round(s.player.y), gravDir: s.gravDir, playerScale: s.playerScale
  });
}

function applyScale(nextScale) {
  const nw = Math.round(L.BASE_W * nextScale), nh = Math.round(L.BASE_H * nextScale);
  if (nw === s.player.w && nh === s.player.h) { s.playerScale = nextScale; return; }
  if (s.gravDir === 1) s.player.y += (s.player.h - nh);
  s.player.x += Math.round((s.player.w - nw) / 2);
  s.player.w = nw; s.player.h = nh; s.playerScale = nextScale;
}

function triggerDeath(msg, bx, by, col, snd) {
  if (s.deathDelay > 0) return;
  s.hitstop = s.reducedMotion ? 0 : 4; s.deathDelay = 20; s.glitchTimer = 0; s.flashTimer = 0;
  s.deathBanner = s.levelFails >= L.MAX_FAILS
    ? (s.levelIdx > 0 ? `${msg} (6th fail -> Level ${s.levelIdx}!)` : `${msg} (6th fail -> Restarting Level 1!)`)
    : `${msg} (Fail ${s.levelFails + 1}/${L.MAX_FAILS})`;
  s.screenShake = 14; spawnBurst(bx, by, col || "#fb7185", 16);
  sfx.play(snd || (s.levelFails >= L.MAX_FAILS ? "demote" : "fail"));
}

function loadStage(idx, died, openedNew, restored) {
  let target = Math.max(0, Math.min(s.maxUnlocked, L.TOTAL_LEVELS - 1, idx)), demotedMsg = "";
  if (died) {
    s.deathsCount++; s.levelFails++;
    if (s.levelFails > L.MAX_FAILS) {
      target = s.levelIdx > 0 ? s.levelIdx - 1 : 0; s.levelFails = 0;
      demotedMsg = s.levelIdx > 0 ? `6 FAILS! DROPPED TO LEVEL ${target + 1}!` : "6 FAILS! LEVEL 1 RESTARTED!";
    }
  } else if (openedNew || (!restored && target !== s.levelIdx)) { s.levelFails = 0; }

  // Trap Manager Reset: rebuilds fresh stage so no trap stays triggered after death
  s.levelIdx = target; s.stage = L.buildStage(s.levelIdx); s.standingPlat = null;
  s.deathDelay = 0; s.deathBanner = ""; s.hitstop = 0; s.doorToast = demotedMsg ? 150 : 0; s.doorToastText = demotedMsg;
  s.screenShake = 0; s.ruleForbidDir = null; s.ruleGrace = 0; s.wrongMoveFrames = 0; s.portalCd = 0;
  s.controlInverted = false; s.onIce = false; s.jetFuel = 100; s.glitchTimer = 0;
  s.camZoom = 1; s.targetZoom = 1; s.camPanX = 0; s.targetPanX = 0; s.camPanY = 0; s.targetPanY = 0; s.camTimer = 0; s.flashTimer = 0; s.roleFlipped = false;
  s.squashX = 1; s.squashY = 1; s.airRings.length = 0; s.particles.length = 0;

  if (restored && Number.isFinite(restored.x) && Number.isFinite(restored.y)) {
    s.gravDir = restored.gravDir === -1 ? -1 : 1;
    const sc = Number(restored.playerScale); s.playerScale = (sc >= 0.5 && sc <= 1.6) ? sc : 1;
    s.player.w = Math.round(L.BASE_W * s.playerScale); s.player.h = Math.round(L.BASE_H * s.playerScale);
    s.player.x = Math.min(L.W - s.player.w, Math.max(0, restored.x)); s.player.y = Math.min(L.H - s.player.h, Math.max(L.CEIL_Y, restored.y));
  } else {
    s.gravDir = 1; s.playerScale = 1; s.player.w = L.BASE_W; s.player.h = L.BASE_H;
    s.player.x = s.stage.spawn.x; s.player.y = s.stage.spawn.y;
  }
  s.clone = s.stage.cloneSpawn ? { x: s.stage.cloneSpawn.x, y: s.stage.cloneSpawn.y, vx: 0, vy: 0, w: L.BASE_W, h: L.BASE_H, grounded: false, jumpsLeft: s.stage.maxJumps || 2 } : null;
  s.player.vx = 0; s.player.vy = 0; s.player.grounded = false; s.coyote = 6; s.jumpBuf = 0; s.jumpsLeft = s.stage.maxJumps || 2; s.exitCd = 18;
  s.warningTimer = 0; s.currentSide = (s.player.x + s.player.w / 2) < L.W * 0.5 ? "LEFT" : "RIGHT";
  s.openFaceTimer = openedNew ? 140 : (restored ? 0 : (!died && s.levelIdx === 0 ? 130 : 0));
  notifySync(true); saveState();
}

function stepTick() {
  s.animTick++;
  if (s.screenShake > 0) s.screenShake--;
  if (s.doorToast > 0) s.doorToast--;
  if (s.flashTimer > 0) s.flashTimer--;
  for (let i = s.particles.length - 1; i >= 0; i--) { const pt = s.particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.14; pt.life--; if (pt.life <= 0) s.particles.splice(i, 1); }

  if (!s.started || s.paused || s.won || s.mapOpen || !s.stage) return;
  if (s.hitstop > 0) { s.hitstop--; return; }
  if (s.deathDelay > 0) { s.deathDelay--; if (s.deathDelay === 0) loadStage(s.levelIdx, true, false, null); return; }

  if (s.openFaceTimer > 0) s.openFaceTimer--;
  if (s.warningTimer > 0) s.warningTimer--;
  if (s.exitCd > 0) s.exitCd--;
  if (s.portalCd > 0) s.portalCd--;
  if (s.ruleGrace > 0) s.ruleGrace--;
  if (s.glitchTimer > 0) s.glitchTimer--;
  if (s.camTimer > 0) { s.camTimer--; if (s.camTimer === 0) { s.targetZoom = 1; s.targetPanX = 0; s.targetPanY = 0; } }
  s.camZoom += (s.targetZoom - s.camZoom) * 0.12; s.camPanX += (s.targetPanX - s.camPanX) * 0.12; s.camPanY += (s.targetPanY - s.camPanY) * 0.12;
  s.squashX += (1 - s.squashX) * 0.22; s.squashY += (1 - s.squashY) * 0.22;

  const st = s.stage, pl = s.player, maxJ = st.maxJumps || 2;

  // 1. Platforms (Moving on Land, Vanishing, Ghost Fake, Cracking, Splitting & Shrinking)
  for (const p of st.plats) {
    p.dx = 0;
    if (p.hiddenUntilBtn) continue;
    if (p.state === "ghost") {
      p.ghostAlpha = Math.max(0, p.ghostAlpha - 0.04);
      p.respawnTimer--;
      if (p.respawnTimer <= 0) { p.state = "solid"; p.ghostAlpha = 1; }
      continue;
    }
    if (p.disappear) { const t = (s.animTick + p.stepPhase) % p.cycleLen; p.gone = t >= p.solidLen; p.warnBlink = (!p.gone && t >= p.solidLen - 28); }
    if (p.moveAmp && p.moveActive && p.state !== "broken") { p.phase += p.moveSpd; const tx = p.origX + Math.round(Math.sin(p.phase) * p.moveAmp) + (p.origW - p.w) * 0.5; p.dx = tx - p.x; p.x = tx; }
    if (!p.breakable && !p.fakeFloor && !p.shrinkRate) continue;
    if (p.state === "cracking") {
      p.timer--; if (p.splitDx) { p.x += p.splitDx * 0.45; p.dx = p.splitDx * 0.45; }
      if (p.timer <= 0) { p.state = "broken"; p.fallVy = 2.1 * s.gravDir; p.respawnTimer = p.respawnDelay; sfx.play("crumble"); }
    } else if (p.state === "broken") {
      if (p.splitDx) p.x += p.splitDx;
      p.fallVy = Math.max(-11, Math.min(11, p.fallVy + 0.5 * s.gravDir)); p.y += p.fallVy; p.respawnTimer--;
      if (p.respawnTimer <= 0) { p.state = "solid"; p.w = p.origW; p.x = p.origX; p.y = p.origY; p.fallVy = 0; }
    }
  }
  if (s.standingPlat && s.standingPlat.state === "solid" && !s.standingPlat.gone) {
    if (s.standingPlat.dx) pl.x += s.standingPlat.dx;
    if (s.standingPlat.shrinkRate) {
      const sp = s.standingPlat; sp.w -= sp.shrinkRate; sp.x += sp.shrinkRate * 0.5;
      if (sp.w <= sp.minW) { sp.state = "broken"; sp.fallVy = 2.0 * s.gravDir; sp.respawnTimer = sp.respawnDelay; sfx.play("crumble"); }
    }
  }

  // 2. Horizontal Movement & Shifting/Moving Walls (Horizontal + Vertical)
  const dirL = s.controlInverted ? s.keys.right : s.keys.left, dirR = s.controlInverted ? s.keys.left : s.keys.right;
  if (st.autoRunner) pl.vx = st.autoSpeed || 4.0;
  else if (s.onIce) pl.vx += (((dirL ? -MOVE_SPEED * 1.12 : 0) + (dirR ? MOVE_SPEED * 1.12 : 0)) - pl.vx) * 0.085;
  else pl.vx = (dirL ? -MOVE_SPEED : 0) + (dirR ? MOVE_SPEED : 0);
  if (pl.vx < -0.2) s.facing = -1; else if (pl.vx > 0.2) s.facing = 1;
  pl.x += pl.vx;

  for (const sw of st.shiftWalls) {
    if (!sw.triggered && pl.x + pl.w / 2 >= sw.trigX) { sw.triggered = true; sfx.play("crumble"); }
    if (sw.triggered) {
      const dx = sw.targetX - sw.x, dy = sw.targetY - sw.y;
      sw.x += Math.abs(dx) <= sw.spd ? dx : Math.sign(dx) * sw.spd;
      sw.y += Math.abs(dy) <= sw.spd ? dy : Math.sign(dy) * sw.spd;
    }
  }
  const solidBlocks = st.plats.filter((p) => p.solidBlock && p.state === "solid" && !p.gone && !p.hiddenUntilBtn).concat(st.shiftWalls);
  for (const p of solidBlocks) {
    if (pl.y + pl.h > p.y + 4 && pl.y < p.y + p.h - 2) {
      if (pl.x + pl.w > p.x && pl.x < p.x + p.w * 0.5) {
        pl.x = p.x - pl.w;
        if (st.autoRunner) { triggerDeath("HIT WALL!", pl.x + pl.w, pl.y + pl.h / 2, "#fb7185"); return; }
      } else if (pl.x < p.x + p.w && pl.x + pl.w > p.x + p.w * 0.5) {
        pl.x = p.x + p.w;
      }
    }
  }
  pl.x = Math.max(0, Math.min(L.W - pl.w, pl.x));

  // 3. Pushable Crates
  for (const pb of st.pushBlocks) {
    if (pb.respawnTimer > 0) { pb.respawnTimer--; if (pb.respawnTimer === 0) { pb.x = pb.origX; pb.y = pb.origY; pb.vy = 0; } continue; }
    const prevB = pb.y + pb.h; pb.vy = Math.min(12, pb.vy + GRAVITY); pb.y += pb.vy;
    for (const p of st.plats) { if (p.state !== "solid" || p.gone || p.hiddenUntilBtn || p.ghostFake) continue; if (pb.x + pb.w > p.x + 2 && pb.x < p.x + p.w - 2 && prevB <= p.y + 10 && pb.y + pb.h >= p.y) { pb.y = p.y - pb.h; pb.vy = 0; break; } }
    if (pb.y > L.H + 12) { pb.respawnTimer = 45; continue; }
    if (pl.y + pl.h > pb.y + 6 && pl.y < pb.y + pb.h - 4) {
      if (pl.vx > 0 && pl.x + pl.w > pb.x && pl.x < pb.x) { pb.x = Math.min(L.W - pb.w - 10, pb.x + (pl.x + pl.w - pb.x)); pl.x = pb.x - pl.w; }
      else if (pl.vx < 0 && pl.x < pb.x + pb.w && pl.x + pl.w > pb.x + pb.w) { pb.x = Math.max(12, pb.x - (pb.x + pb.w - pl.x)); pl.x = pb.x + pb.w; }
    }
  }

  const px = pl.x + pl.w / 2, py = pl.y + pl.h / 2;
  if (s.ruleForbidDir && s.ruleGrace === 0) {
    if ((s.ruleForbidDir === "LEFT" && pl.vx < -0.5) || (s.ruleForbidDir === "RIGHT" && pl.vx > 0.5)) {
      s.wrongMoveFrames++; if (s.wrongMoveFrames >= 4) { triggerDeath("COMBUSTED! NO BACKTRACK!", px, py, "#f97316", "boom"); return; }
    } else s.wrongMoveFrames = 0;
  }
  if (s.currentSide === "LEFT" && px > L.W * 0.52) { s.currentSide = "RIGHT"; s.warningTimer = 155; }
  else if (s.currentSide === "RIGHT" && px < L.W * 0.48) { s.currentSide = "LEFT"; s.warningTimer = 155; }

  // 4. Jump / Jetpack
  let didJump = false;
  if (pl.grounded) { s.coyote = 6; s.jumpsLeft = maxJ; } else if (s.coyote > 0) s.coyote--;
  if (st.jetpack) {
    if (pl.grounded) s.jetFuel = Math.min(100, s.jetFuel + 4.2);
    if (s.jumpBuf > 0 && s.coyote > 0) { pl.vy = -5.2; pl.grounded = false; s.standingPlat = null; s.coyote = 0; s.jumpBuf = 0; didJump = true; sfx.play("jump"); }
    else if (s.jumpBuf > 0) s.jumpBuf--;
    if (s.jumpHeld && s.jetFuel > 0) { pl.vy = Math.max(-5.2, pl.vy - 1.04); pl.grounded = false; s.standingPlat = null; s.jetFuel = Math.max(0, s.jetFuel - 1.15); if (s.animTick % 4 === 0) spawnBurst(pl.x, pl.y + pl.h - 2, "#facc15", 2); }
  } else if (s.jumpBuf > 0) {
    s.jumpBuf--; const sc = s.playerScale < 1 ? 1.04 : (s.playerScale > 1 ? 0.98 : 1);
    if (s.coyote > 0) { pl.vy = SINGLE_JUMP * s.gravDir * sc; pl.grounded = false; s.standingPlat = null; s.coyote = 0; s.jumpsLeft = Math.max(0, maxJ - 1); s.jumpBuf = 0; didJump = true; s.squashX = 0.82; s.squashY = 1.22; spawnBurst(px, s.gravDir === 1 ? pl.y + pl.h : pl.y, "#cbd5e1", 5); sfx.play("jump"); }
    else if (s.jumpsLeft > 0) { pl.vy = DOUBLE_JUMP * s.gravDir * sc; s.standingPlat = null; s.jumpsLeft--; s.jumpBuf = 0; didJump = true; s.squashX = 0.8; s.squashY = 1.25; s.airRings.push({ x: px, y: s.gravDir === 1 ? pl.y + pl.h : pl.y, r: 4, life: 16 }); sfx.play("djump"); }
  }
  for (let i = s.airRings.length - 1; i >= 0; i--) { s.airRings[i].r += 1.6; s.airRings[i].life--; if (s.airRings[i].life <= 0) s.airRings.splice(i, 1); }

  // 5. Gravity & Landing (including Ghost Fake fall-through & Move-on-Land trigger)
  const wasG = pl.grounded, prevT = pl.y, prevB = pl.y + pl.h;
  pl.vy = s.gravDir === 1 ? Math.min(13, pl.vy + GRAVITY) : Math.max(-13, pl.vy - GRAVITY);
  pl.y += pl.vy;
  if (s.gravDir === 1 && pl.y < L.CEIL_Y) { pl.y = L.CEIL_Y; if (pl.vy < 0) pl.vy = 0; }
  pl.grounded = false; s.standingPlat = null; s.onIce = false;

  if (s.gravDir === 1 && pl.vy >= 0) {
    for (const p of st.plats) {
      if (p.state === "broken" || p.state === "ghost" || p.gone || p.hiddenUntilBtn) continue;
      if (pl.x + pl.w > p.x + 2 && pl.x < p.x + p.w - 2 && prevB <= p.y + 11 && pl.y + pl.h >= p.y) {
        if (p.ghostFake) {
          p.state = "ghost"; p.ghostAlpha = 0.85; p.respawnTimer = p.respawnDelay;
          spawnBurst(px, p.y + 6, "#fb7185", 10); s.doorToastText = "FAKE PLATFORM!"; s.doorToast = 55; sfx.play("bounce");
          continue;
        }
        pl.y = p.y - pl.h; pl.vy = 0; pl.grounded = true; s.standingPlat = p; s.onIce = !!p.icy; s.jumpsLeft = maxJ;
        if (p.moveOnLand && !p.moveActive) { p.moveActive = true; s.doorToastText = "GROUND MOVED!"; s.doorToast = 45; sfx.play("flip"); }
        if ((p.breakable || p.fakeFloor) && p.state === "solid") { p.state = "cracking"; p.timer = p.breakDelay; }
        break;
      }
    }
    if (!pl.grounded) {
      for (const sw of st.shiftWalls) {
        if (pl.x + pl.w > sw.x + 2 && pl.x < sw.x + sw.w - 2 && prevB <= sw.y + 11 && pl.y + pl.h >= sw.y) {
          pl.y = sw.y - pl.h; pl.vy = 0; pl.grounded = true; s.jumpsLeft = maxJ; break;
        }
      }
    }
    if (!pl.grounded) for (const pb of st.pushBlocks) { if (pb.respawnTimer > 0) continue; if (pl.x + pl.w > pb.x + 2 && pl.x < pb.x + pb.w - 2 && prevB <= pb.y + 11 && pl.y + pl.h >= pb.y) { pl.y = pb.y - pl.h; pl.vy = 0; pl.grounded = true; s.jumpsLeft = maxJ; break; } }
  } else if (s.gravDir === -1 && pl.vy <= 0) {
    for (const p of st.plats) {
      if (p.state === "broken" || p.state === "ghost" || p.gone || p.hiddenUntilBtn) continue;
      if (pl.x + pl.w > p.x + 2 && pl.x < p.x + p.w - 2 && prevT >= p.y + p.h - 11 && pl.y <= p.y + p.h) {
        pl.y = p.y + p.h; pl.vy = 0; pl.grounded = true; s.standingPlat = p; s.onIce = !!p.icy; s.jumpsLeft = maxJ;
        if ((p.breakable || p.fakeFloor) && p.state === "solid") { p.state = "cracking"; p.timer = p.breakDelay; }
        break;
      }
    }
  }
  if (s.gravDir === 1 && pl.vy < 0) for (const p of solidBlocks) { if (pl.x + pl.w > p.x + 2 && pl.x < p.x + p.w - 2 && prevT >= p.y + p.h - 10 && pl.y < p.y + p.h) { pl.y = p.y + p.h; pl.vy = 0; } }
  if (!wasG && pl.grounded) { s.squashX = 1.24; s.squashY = 0.78; spawnBurst(px, s.gravDir === 1 ? pl.y + pl.h : pl.y, s.onIce ? "#bae6fd" : "#94a3b8", 4); sfx.play("land"); }
  for (const p of st.plats) if (p.fakeFloor && p.state === "solid" && !p.hiddenUntilBtn && px >= p.x - 4 && px <= p.x + p.w + 4 && (s.gravDir === 1 ? Math.abs(pl.y + pl.h - p.y) < 16 : Math.abs(pl.y - (p.y + p.h)) < 16)) { p.state = "cracking"; p.timer = p.breakDelay; }
  if ((s.gravDir === 1 && pl.y > L.H + 8) || (s.gravDir === -1 && pl.y + pl.h < -8)) { triggerDeath("FELL OUT!", px, Math.max(20, Math.min(L.H - 20, py)), "#f43f5e"); return; }

  // 6. Synced Clone
  if (s.clone) {
    const c = s.clone; c.vx = pl.vx; c.x = Math.max(0, Math.min(L.W - c.w, c.x + c.vx));
    if (didJump && (c.grounded || c.jumpsLeft > 0)) { c.vy = (c.grounded ? SINGLE_JUMP : DOUBLE_JUMP) * s.gravDir; c.grounded = false; c.jumpsLeft = Math.max(0, c.jumpsLeft - 1); }
    const cb = c.y + c.h; c.vy = Math.min(13, c.vy + GRAVITY); c.y += c.vy;
    if (c.y < L.CEIL_Y) { c.y = L.CEIL_Y; if (c.vy < 0) c.vy = 0; }
    c.grounded = false;
    if (c.vy >= 0) for (const p of st.plats) { if (p.state !== "solid" || p.gone || p.hiddenUntilBtn || p.ghostFake) continue; if (c.x + c.w > p.x + 2 && c.x < p.x + p.w - 2 && cb <= p.y + 11 && c.y + c.h >= p.y) { c.y = p.y - c.h; c.vy = 0; c.grounded = true; c.jumpsLeft = maxJ; break; } }
    if (c.y > L.H + 8) { triggerDeath("CLONE FELL!", c.x + c.w / 2, L.H - 20, "#38bdf8"); return; }
  }

  // 7. Fake Checkpoints, Chasing Spikes, Springs, Crushers, Static & Fake Hazards
  const pHb = { x: pl.x + 3, y: pl.y + 3, w: Math.max(4, pl.w - 6), h: Math.max(4, pl.h - 6) };
  for (const cp of st.fakeCheckpoints) {
    if (cp.active && rectOverlap(pl, cp)) {
      cp.active = false; cp.visible = false;
      spawnBurst(cp.x + 11, cp.y + 14, "#4ade80", 14);
      s.doorToastText = "FAKE CHECKPOINT! NO SAVE!"; s.doorToast = 75; sfx.play("flip");
    }
  }
  for (const cs of st.chasingSpikes) {
    if (Math.abs(px - (cs.x + cs.w / 2)) < cs.trigDist && Math.abs(py - cs.y) < 120) {
      const targetX = Math.max(cs.minX, Math.min(cs.maxX, px - cs.w / 2));
      const dx = targetX - cs.x;
      if (Math.abs(dx) > 2) cs.x += Math.sign(dx) * Math.min(cs.spd, Math.abs(dx));
    }
    if (rectOverlap(pHb, { x: cs.x + 4, y: cs.y - cs.h + 4, w: cs.w - 8, h: cs.h - 4 })) {
      triggerDeath("CHASING SPIKES!", px, py, "#e879f9"); return;
    }
  }
  for (const sp of st.springs) {
    if (sp.bounceAnim > 0) sp.bounceAnim--;
    if (pl.vy >= -1 && rectOverlap(pl, { x: sp.x - 2, y: sp.y - 4, w: sp.w + 4, h: sp.h + 4 })) {
      pl.vy = sp.power * s.gravDir; pl.grounded = false; s.standingPlat = null; s.jumpsLeft = 1; sp.bounceAnim = 14; s.squashX = 0.72; s.squashY = 1.38; spawnBurst(sp.x + sp.w / 2, sp.y, "#4ade80", 10); sfx.play("bounce");
    }
  }
  for (const c of st.crushers) {
    if (c.state === "idle") { if (px >= c.x - 18 && px <= c.x + c.w + 18) { c.state = "warn"; c.timer = 11; } }
    else if (c.state === "warn") { c.timer--; if (c.timer <= 0) c.state = "slam"; }
    else if (c.state === "slam") {
      if (c.dir === "UP") { c.y -= 12; if (c.y <= c.stopY) { c.y = c.stopY; c.state = "rest"; c.timer = 26; s.screenShake = 8; sfx.play("boom"); } }
      else { c.y += 14; if (c.y + c.h >= c.stopY) { c.y = c.stopY - c.h; c.state = "rest"; c.timer = 26; s.screenShake = 8; sfx.play("boom"); } }
    } else if (c.state === "rest") { c.timer--; if (c.timer <= 0) c.state = "rise"; }
    else if (c.state === "rise") {
      if (c.dir === "UP") { c.y += 3.2; if (c.y >= c.origY) { c.y = c.origY; c.state = "idle"; } }
      else { c.y -= 3.2; if (c.y <= c.origY) { c.y = c.origY; c.state = "idle"; } }
    }
    const cBox = c.dir === "UP" ? { x: c.x + 2, y: c.y - 6, w: c.w - 4, h: c.h + 4 } : { x: c.x + 2, y: c.y + 2, w: c.w - 4, h: c.h + 4 };
    if (rectOverlap(pHb, cBox)) { triggerDeath("CRUSHED!", px, py, "#facc15", "boom"); return; }
  }
  for (const sp of st.staticSpikes) if (rectOverlap(pHb, { x: sp.x + 3, y: sp.y + 2, w: sp.w - 6, h: sp.h - 4 })) { triggerDeath("SPIKED!", px, py, "#f43f5e"); return; }
  for (const fh of st.fakeHazards) {
    if (fh.kind === "saw") fh.a += 0.2;
    const isReal = !!(st.roleReversal && s.roleFlipped && fh.flipOnRole);
    if (fh.revealed && !isReal) continue;
    const hit = fh.kind === "saw" ? rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, fh.x, fh.y, fh.r) : rectOverlap(pHb, { x: fh.x + 3, y: fh.y + 3, w: fh.w - 6, h: fh.h - 4 });
    if (hit) {
      if (isReal) { triggerDeath("SPIKES ARE REAL NOW!", px, py, "#ef4444"); return; }
      fh.revealed = true; spawnBurst(fh.kind === "saw" ? fh.x : fh.x + fh.w / 2, fh.kind === "saw" ? fh.y : fh.y + 8, "#38bdf8", 10);
      s.doorToastText = "FAKE HAZARD! SAFE!"; s.doorToast = 55; sfx.play("button");
    }
  }

  // 8. Role Reversal Switch & Chasing Mimic Door
  if (st.roleSwitch && !st.roleSwitch.triggered && rectOverlap(pl, st.roleSwitch)) {
    st.roleSwitch.triggered = true; s.roleFlipped = true;
    if (st.mimicDoor) { st.mimicDoor.tamed = true; st.door.x = st.mimicDoor.x; st.door.y = st.mimicDoor.y; st.door.targetX = st.mimicDoor.x; st.door.targetY = st.mimicDoor.y; }
    spawnBurst(st.roleSwitch.x + 18, st.roleSwitch.y + 8, "#4ade80", 16);
    s.doorToastText = "ROLES FLIPPED! DOOR IS SAFE - FLOOR SPIKES LIVE!"; s.doorToast = 110; sfx.play("win");
  }
  if (st.roleReversal && st.mimicDoor && !st.mimicDoor.tamed) {
    const md = st.mimicDoor;
    md.x += Math.sign(px - (md.x + md.w / 2)) * md.speed;
    md.x = Math.max(12, Math.min(L.W - md.w - 12, md.x));
    if (rectOverlap(pHb, { x: md.x + 4, y: md.y + 4, w: md.w - 8, h: md.h - 6 })) { triggerDeath("EATEN BY EXIT DOOR!", px, py, "#dc2626", "boom"); return; }
  }

  // 9. Buttons, Trigger Zones & Rapid Exit Ambush
  for (const b of st.buttons) {
    if (!b.pressed && pl.x + pl.w > b.x - 4 && pl.x < b.x + b.w + 4 && pl.y + pl.h > b.y - 6 && pl.y < b.y + b.h + 4) {
      b.pressed = true; spawnBurst(b.x + b.w / 2, b.y, "#4ade80", 12); sfx.play("button");
      if (b.twist === "revealBridge") {
        for (const p of st.plats) if (p.hiddenUntilBtn) { p.hiddenUntilBtn = false; p.gone = false; }
        st.accelSaws.push({ x: 560, origX: 560, y: L.FLOOR_Y - 38, r: 12, launchDir: -1, dir: -1, vx: 3.5, accel: 0.35, maxVx: 8.5, state: "active", respawnTimer: 0, a: 0 });
        s.doorToastText = "BRIDGE BUILT - WATCH FOR SAW!"; s.doorToast = 90;
      } else if (b.twist === "flipControls") {
        s.controlInverted = !s.controlInverted; s.screenShake = 12; sfx.play("flip");
        s.doorToastText = "DOOR UNLOCKED - CONTROLS FLIPPED!"; s.doorToast = 95;
      } else {
        const done = st.buttons.filter((x) => x.pressed).length;
        s.doorToastText = done === st.buttons.length ? "DOOR UNLOCKED!" : `BUTTON ${done}/${st.buttons.length}!`; s.doorToast = 80;
      }
    }
  }
  for (const z of st.flipZones) if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) { z.fired = true; s.controlInverted = !s.controlInverted; s.screenShake = 14; s.doorToastText = s.controlInverted ? "CONTROLS FLIPPED (<->)!" : "CONTROLS NORMAL!"; s.doorToast = 80; sfx.play("flip"); }
  for (const z of st.sizeZones) if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) { z.fired = true; applyScale(z.targetScale); spawnBurst(px, py, "#38bdf8", 10); s.doorToastText = `SIZE: ${z.label}!`; s.doorToast = 75; sfx.play("portal"); }
  for (const z of st.gravZones) { if (z.cd > 0) z.cd--; if (z.cd === 0 && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h && s.gravDir !== z.targetGrav) { s.gravDir = z.targetGrav; z.cd = 40; pl.vy = s.gravDir === -1 ? -4.2 : 4.2; pl.grounded = false; s.standingPlat = null; s.jumpsLeft = maxJ; s.screenShake = 10; s.doorToastText = s.gravDir === -1 ? "GRAVITY: UP!" : "GRAVITY: DOWN!"; s.doorToast = 70; sfx.play("flip"); } }
  for (const z of st.ruleZones) if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) { z.fired = true; s.ruleForbidDir = z.forbidDir; s.ruleGrace = 18; s.wrongMoveFrames = 0; s.doorToastText = "NO GOING LEFT!"; s.doorToast = 95; sfx.play("flip"); }
  for (const z of st.glitchZones) if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) { z.fired = true; s.glitchTimer = 78; sfx.play("flip"); }
  for (const z of st.camZones) if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) { z.fired = true; s.targetZoom = z.zoom; s.targetPanX = z.panX; s.targetPanY = z.panY; s.camTimer = z.dur; if (z.flash) s.flashTimer = 18; s.screenShake = 10; sfx.play("flip"); }
  if (st.exitAmbush && !st.exitAmbush.fired && px >= st.exitAmbush.trigX) {
    st.exitAmbush.fired = true; s.doorToastText = "EXIT AMBUSH!"; s.doorToast = 65; sfx.play("bounce");
    if (st.exitAmbush.kind === "spike" && st.exitAmbush.spike) { st.exitAmbush.spike.active = true; st.hiddenSpikes.push(st.exitAmbush.spike); }
    else if (st.exitAmbush.kind === "saw" && st.exitAmbush.saw) { st.exitAmbush.saw.state = "active"; st.exitAmbush.saw.vx = 4.2; st.accelSaws.push(st.exitAmbush.saw); }
  }

  // 10. Proximity / Invisible / Fake-Door Spikes & Chasers
  const actors = s.clone ? [pl, s.clone] : [pl];
  for (const sp of st.hiddenSpikes) {
    if (!sp.onFakeDoor) {
      for (const ac of actors) {
        const ax = ac.x + ac.w / 2, ay = ac.y + ac.h / 2;
        const near = Math.abs(ax - (sp.dir === "LEFT" ? sp.x : sp.x + sp.w / 2)) < sp.trigDist && Math.abs(ay - sp.y) < 120;
        if (near && (!sp.onJump || didJump || ac.vy < -1.5)) sp.active = true;
      }
    }
    if (sp.active && sp.rise < 1) sp.rise = Math.min(1, sp.rise + 0.24);
    if (sp.rise > 0.45) {
      const box = sp.dir === "LEFT" ? { x: sp.x - sp.w * sp.rise + 3, y: sp.y + 4, w: sp.w * sp.rise - 3, h: sp.h - 8 }
        : (sp.dir === "DOWN" ? { x: sp.x + 5, y: sp.y, w: sp.w - 10, h: sp.h * sp.rise - 4 } : { x: sp.x + 5, y: sp.y - sp.h * sp.rise + 4, w: sp.w - 10, h: sp.h * sp.rise - 4 });
      for (const ac of actors) if (rectOverlap(ac, box)) { triggerDeath(ac === s.clone ? "CLONE SPIKED!" : (sp.invisible ? "INVISIBLE SPIKES!" : "PROXIMITY SPIKES!"), ac.x + ac.w / 2, ac.y + ac.h / 2, "#ef4444"); return; }
    }
  }
  for (const ch of st.chasers) {
    ch.a += 0.34;
    if (ch.delay > 0) { if (Math.abs(pl.vx) > 0.2 || pl.x > st.spawn.x + 12) ch.delay--; continue; }
    ch.speed = Math.min(ch.maxSpeed, ch.speed + 0.012);
    const dx = px - ch.x, dy = py - ch.y, dist = Math.max(1, Math.hypot(dx, dy));
    ch.x += (dx / dist) * ch.speed; ch.y += (dy / dist) * (ch.speed * 0.55);
    if (rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, ch.x, ch.y, ch.r - 2)) { triggerDeath("CAUGHT BY CHASER!", px, py, "#a855f7"); return; }
  }

  // 11. Bombs, Spike Balls, Portals, Fake Doors (-> Spikes), Saws, Accel Saws
  for (const b of st.coinBombs) {
    if (b.state === "coin") { if (Math.hypot(px - b.x, py - b.y) < 88) { b.state = "armed"; b.timer = Math.hypot(px - b.x, py - b.y) < 26 ? Math.min(18, b.fuse) : b.fuse; } }
    else if (b.state === "armed") { b.timer--; if (b.timer <= 0) { b.state = "boom"; b.boomLife = 18; b.reform = 150; s.screenShake = 10; spawnBurst(b.x, b.y, "#facc15", 14); sfx.play("boom"); if (rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, b.x, b.y, b.blastR - 6)) { triggerDeath("DELAYED BOMB!", px, py, "#f97316", "boom"); return; } } }
    else if (b.state === "boom") { b.boomLife--; b.reform--; if (b.boomLife > 8 && rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, b.x, b.y, b.blastR - 10)) { triggerDeath("DELAYED BOMB!", px, py, "#f97316", "boom"); return; } if (b.reform <= 0) b.state = "coin"; }
  }
  for (const sb of st.spikeBalls) { sb.angle = Math.sin(s.animTick * sb.spd) * sb.amp; sb.x = sb.anchorX + Math.sin(sb.angle) * sb.len; sb.y = sb.anchorY + Math.cos(sb.angle) * sb.len; if (rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, sb.x, sb.y, sb.r)) { triggerDeath("SPIKE BALL!", px, py, "#fb7185"); return; } }
  for (const pt of st.portals) {
    pt.angle += 0.08;
    if (!pt.shiftDone && Math.hypot(px - pt.entryX, py - pt.entryY) < 74) { pt.shiftDone = true; pt.entryX = Math.max(36, Math.min(L.W - 36, pt.origX + pt.shiftDx)); spawnBurst(pt.entryX, pt.entryY, "#c084fc", 8); }
    if (s.portalCd === 0 && rectCircleHit(pl.x, pl.y, pl.w, pl.h, pt.entryX, pt.entryY, pt.r)) { s.portalCd = 36; pl.x = pt.exitX - pl.w / 2; pl.y = pt.exitY - pl.h / 2; pl.vy = 0; s.jumpsLeft = maxJ; spawnBurst(pt.exitX, pt.exitY, "#38bdf8", 12); sfx.play("portal"); }
  }
  for (const fd of st.fakeDoors) {
    if (!fd.popped && rectOverlap(pl, fd)) {
      fd.popped = true; spawnBurst(fd.x + fd.w / 2, fd.y + fd.h / 2, "#ef4444", 12);
      if (fd.triggerSpikes) {
        for (const sp of st.hiddenSpikes) if (sp.onFakeDoor) sp.active = true;
        pl.vy = -8.2 * s.gravDir; s.doorToastText = "FAKE DOOR! SPIKES ACTIVATED!"; s.doorToast = 85; s.screenShake = 8; sfx.play("bounce");
      } else if (fd.lethal) { triggerDeath("FAKE DOOR TRAP!", px, py, "#ef4444"); return; }
      else { pl.vy = -8.5 * s.gravDir; s.doorToastText = "FAKE DOOR! Keep looking!"; s.doorToast = 85; s.screenShake = 8; sfx.play("bounce"); }
    }
  }
  for (const h of st.haz) {
    h.a += 0.28;
    if (h.kind === "V") { h.y += h.vy; if (h.y <= h.minY) { h.y = h.minY; h.vy = Math.abs(h.vy); } if (h.y >= h.maxY) { h.y = h.maxY; h.vy = -Math.abs(h.vy); } }
    else { h.x += h.vx; if (h.x <= h.minX) { h.x = h.minX; h.vx = Math.abs(h.vx); } if (h.x >= h.maxX) { h.x = h.maxX; h.vx = -Math.abs(h.vx); } }
    if (rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, h.x, h.y, h.r)) { triggerDeath("SLICED!", px, py, "#f43f5e"); return; }
  }
  for (const aw of st.accelSaws) {
    if (aw.respawnTimer > 0) { aw.respawnTimer--; if (aw.respawnTimer === 0) { aw.x = aw.origX; aw.vx = 0; aw.state = "idle"; } continue; }
    if (aw.state === "idle") { aw.a += 0.09; if (Math.abs(px - aw.x) < 76 && (pl.vy < -1.2 || py < aw.y - 22 || Math.abs(px - aw.x) < 34)) { aw.state = "active"; aw.dir = px < aw.x ? -1 : 1; aw.vx = 2.4; sfx.play("bounce"); } }
    else { aw.a += 0.44; aw.vx = Math.min(aw.maxVx, aw.vx + aw.accel); aw.x += aw.vx * aw.dir; if (aw.x < -30 || aw.x > L.W + 30) aw.respawnTimer = 85; }
    if (rectCircleHit(pHb.x, pHb.y, pHb.w, pHb.h, aw.x, aw.y, aw.r)) { triggerDeath("AMBUSH SAW!", px, py, "#ef4444"); return; }
  }

  // 12. Exit Door (Supports instant Teleporting Exit Door + 100-Point Max Scoring)
  if (!(st.roleReversal && st.mimicDoor && !st.mimicDoor.tamed)) {
    const d = st.door; if (d.cd > 0) d.cd--;
    if (d.stops.length > d.stopIdx && d.cd === 0) {
      const nextStop = d.stops[d.stopIdx], autoT = d.stopIdx > 0 && d.stops[d.stopIdx - 1].autoNext;
      if (autoT || (Math.abs(px - (d.x + d.w / 2)) < 66 && Math.abs(py - (d.y + d.h / 2)) < 64)) {
        if (d.teleport) {
          spawnBurst(d.x + d.w / 2, d.y + d.h / 2, "#c084fc", 14);
          d.x = nextStop.x; d.y = nextStop.y; d.targetX = nextStop.x; d.targetY = nextStop.y;
          spawnBurst(d.x + d.w / 2, d.y + d.h / 2, "#38bdf8", 14);
          d.stopIdx++; d.cd = 38; s.doorToastText = "DOOR TELEPORTED!"; s.doorToast = 70; sfx.play("portal");
        } else {
          d.targetX = nextStop.x; d.targetY = nextStop.y; d.stopIdx++; d.cd = nextStop.autoNext ? 16 : 36;
          s.doorToastText = nextStop.autoNext ? "WAIT - DOOR DROPPED!" : "SIKE! Door ran!"; s.doorToast = 65; sfx.play("bounce");
        }
      }
    }
    if (!d.teleport) { d.x += (d.targetX - d.x) * 0.34; d.y += (d.targetY - d.y) * 0.34; }
    if (s.exitCd === 0 && Math.abs(px - (d.x + d.w / 2)) < d.w / 2 + pl.w * 0.45 && Math.abs(py - (d.y + d.h / 2)) < d.h / 2 + pl.h * 0.45) {
      if (st.buttons.some((b) => !b.pressed)) { s.doorToastText = "PRESS BUTTON TO UNLOCK!"; s.doorToast = 45; }
      else {
        sfx.play("win"); s.clearedLvlNum = s.levelIdx + 1;
        if (!s.clearedSet[s.levelIdx]) {
          const maxPts = s.clearedLvlNum <= 10 ? 2 : (s.clearedLvlNum <= 20 ? 3 : 5);
          const gained = Math.max(1, maxPts - s.levelFails);
          s.score = Math.min(100, s.score + gained);
          s.clearedSet[s.levelIdx] = true;
          s.lastClearBreakdown = `+${gained}/${maxPts} pts (${s.levelFails === 0 ? "Clean Clear" : `${s.levelFails} fail${s.levelFails === 1 ? "" : "s"}`}) - Total: ${s.score}/100`;
        } else {
          s.lastClearBreakdown = `Already cleared - Total: ${s.score}/100`;
        }
        s.levelFails = 0; clearKeys();
        if (s.levelIdx >= L.TOTAL_LEVELS - 1) { s.won = true; s.maxUnlocked = L.TOTAL_LEVELS - 1; s.pendingNextIdx = L.TOTAL_LEVELS - 1; openMap("victory", L.TOTAL_LEVELS - 1); }
        else { s.pendingNextIdx = s.levelIdx + 1; s.maxUnlocked = Math.max(s.maxUnlocked, s.pendingNextIdx); openMap("clear", s.pendingNextIdx); }
        return;
      }
    }
  }
  notifySync(false);
}

function openMap(mode, idx) { clearKeys(); s.paused = false; s.mapOpen = true; s.mapMode = mode; s.mapSelectedIdx = Math.max(0, Math.min(L.TOTAL_LEVELS - 1, idx)); notifySync(true); saveState(); }
function proceedFromMap() { const m = s.mapMode; s.mapOpen = false; lastFrame = performance.now(); if (m === "victory") { s.won = true; s.saveOpen = true; notifySync(true); saveState(); } else if (m === "clear") loadStage(s.pendingNextIdx, false, true, null); else { notifySync(true); saveState(); } }
function startOrContinue(u) { sfx.unlock(); s.activeUsername = String(u || "Player").replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, 16) || "Player"; s.started = true; s.paused = false; lastFrame = performance.now(); if (!s.stage) loadStage(s.levelIdx, false, false, null); notifySync(true); saveState(); }
function goHome() { clearKeys(); s.mapOpen = false; s.paused = false; s.saveOpen = false; s.started = false; notifySync(true); saveState(); }
function newRun(skip) {
  if (!skip && (s.maxUnlocked > 0 || s.score > 0 || s.deathsCount > 0) && !window.confirm("Start a brand-new run from Level 1? Your leaderboard stays saved.")) return false;
  sfx.unlock(); clearKeys(); s.mapOpen = false; s.paused = false; s.won = false; s.saveOpen = false;
  s.levelIdx = 0; s.maxUnlocked = 0; s.score = 0; s.deathsCount = 0; s.levelFails = 0; s.clearedSet = Object.create(null); s.clearedLvlNum = 0; s.pendingNextIdx = 0; s.lastClearBreakdown = ""; s.started = true;
  loadStage(0, false, false, null); return true;
}
function restartLevel() { clearKeys(); s.mapOpen = false; s.paused = false; s.won = false; s.saveOpen = false; s.openFaceTimer = 0; loadStage(s.levelIdx, false, false, null); }
function togglePause() { if (!s.started || s.won || s.mapOpen) return; s.paused = !s.paused; clearKeys(); lastFrame = performance.now(); notifySync(true); saveState(); }
function closeSaveModal() { s.saveOpen = false; notifySync(true); saveState(); }
function loop(now) { const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000)); lastFrame = now; acc += dt; let n = 0; while (acc >= STEP && n < 5) { stepTick(); acc -= STEP; n++; } if (ctx && s.stage) render.drawGame(ctx, s); requestAnimationFrame(loop); }

function init(cb) {
  if (cb && typeof cb === "object") uiCallbacks = cb;
  canvas = document.getElementById("game"); ctx = canvas ? canvas.getContext("2d") : null; if (!canvas || !ctx) return;
  const pref = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches, loaded = storage.loadState();
  if (loaded.tampered && uiCallbacks.onToast) uiCallbacks.onToast("Modified save data was detected and reset.");
  if (loaded.state) {
    const sv = loaded.state;
    s.maxUnlocked = sv.maxUnlocked; s.levelIdx = sv.levelIdx; s.score = sv.score; s.deathsCount = sv.deathsCount; s.levelFails = sv.levelFails;
    s.won = sv.won; s.saveOpen = sv.saveOpen; s.started = sv.started; s.activeUsername = sv.activeUsername;
    s.clearedSet = Object.create(null); for (const i of sv.clearedList) s.clearedSet[i] = true;
    s.clearedLvlNum = sv.clearedLvlNum; s.pendingNextIdx = sv.pendingNextIdx; s.theaterOn = sv.theaterOn; s.reducedMotion = sv.reducedMotion;
    sfx.setSfx(sv.sfxOn); sfx.setMusic(sv.musicOn); sfx.setVibrate(!s.reducedMotion);
    loadStage(s.levelIdx, false, false, { x: sv.playerX, y: sv.playerY, gravDir: sv.gravDir, playerScale: sv.playerScale });
    if (sv.mapOpen) openMap(sv.mapMode, sv.mapSelectedIdx);
  } else { s.reducedMotion = pref; sfx.setVibrate(!s.reducedMotion); loadStage(0, false, false, null); }
  window.addEventListener("blur", clearKeys); window.addEventListener("beforeunload", saveState); window.addEventListener("pagehide", saveState);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearKeys(); saveState(); } });
  lastFrame = performance.now(); requestAnimationFrame(loop);
}

export const engine = Object.freeze({
  getSnapshot, init, startOrContinue, goHome, newRun, restartLevel, togglePause, closeSaveModal, openMap, proceedFromMap,
  setMapSelected(i) { s.mapSelectedIdx = Math.max(0, Math.min(L.TOTAL_LEVELS - 1, i)); notifySync(true); saveState(); },
  setKey(d, v) { if (d === "left" || d === "right") s.keys[d] = !!v; },
  setJumpHeld(v) { s.jumpHeld = !!v; },
  requestJump() { sfx.unlock(); s.jumpBuf = 8; },
  toggleTheater() { s.theaterOn = !s.theaterOn; notifySync(true); saveState(); },
  toggleMotion() { s.reducedMotion = !s.reducedMotion; sfx.setVibrate(!s.reducedMotion); notifySync(true); saveState(); },
  toggleSfx() { sfx.unlock(); sfx.setSfx(!sfx.isSfx()); notifySync(true); saveState(); },
  toggleMusic() { sfx.unlock(); sfx.setMusic(!sfx.isMusic()); notifySync(true); saveState(); },
  saveVictoryScore(name) {
    if (!s.won || !s.saveOpen) return;
    storage.saveScore({ name: name || s.activeUsername || "Player", score: s.score, deaths: s.deathsCount });
    s.saveOpen = false; if (uiCallbacks.onScores) uiCallbacks.onScores(); notifySync(true);
    if (uiCallbacks.onToast) uiCallbacks.onToast("Score saved to leaderboard!"); saveState();
  }
});