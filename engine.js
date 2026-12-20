(() => {
  "use strict";
  const TBC = (window.TBC = window.TBC || {});

  const STEP = 1 / 60;
  const GRAVITY = 0.56;
  const MOVE_SPEED = 4.6;
  const SINGLE_JUMP = -10.8;
  const DOUBLE_JUMP = -10.2;

  let canvas = null;
  let ctx = null;

  const s = {
    levelIdx: 0, maxUnlocked: 0, score: 0, deathsCount: 0, levelFails: 0,
    elapsedSec: 0, levelElapsed: 0, won: false, started: false, paused: false,
    activeUsername: "", currentSide: "LEFT", clearedSet: {},
    lastClearBreakdown: "", clearedLvlNum: 0, pendingNextIdx: 0,
    mapOpen: false, mapMode: "clear", mapSelectedIdx: 0,
    theaterOn: true, reducedMotion: false,
    gravDir: 1, controlInverted: false, playerScale: 1, facing: 1,
    squashX: 1, squashY: 1, screenShake: 0, hitstop: 0,
    ruleForbidDir: null, ruleGrace: 0, wrongMoveFrames: 0, portalCd: 0,
    deathDelay: 0, deathBanner: "", doorToast: 0, doorToastText: "",
    coyote: 0, jumpBuf: 0, jumpsLeft: 2, exitCd: 0,
    warningTimer: 0, openFaceTimer: 120, animTick: 0,
    keys: { left: false, right: false },
    player: { x: 34, y: 280, vx: 0, vy: 0, w: 22, h: 30, grounded: false },
    airRings: [], particles: [], stage: null, standingPlat: null
  };

  let lastFrame = performance.now();
  let acc = 0;
  let lastSaveMs = 0;

  function rectCircleHit(rx, ry, rw, rh, cx, cy, cr) {
    const nx = Math.max(rx, Math.min(cx, rx + rw));
    const ny = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - nx;
    const dy = cy - ny;
    return (dx * dx + dy * dy) < (cr * cr);
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      if (s.particles.length >= 44) s.particles.shift();
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.4 + Math.random() * 3.6;
      s.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 2.2 + Math.random() * 3.2, color, life: 14 + Math.floor(Math.random() * 12), maxLife: 26 });
    }
  }

  function saveState() {
    TBC.storage.saveState({
      levelIdx: s.levelIdx, maxUnlocked: s.maxUnlocked, score: s.score,
      deathsCount: s.deathsCount, levelFails: s.levelFails,
      elapsedSec: Number(s.elapsedSec.toFixed(2)), won: s.won, started: s.started,
      activeUsername: s.activeUsername, clearedSet: s.clearedSet,
      sfxOn: TBC.sfx.isSfx(), musicOn: TBC.sfx.isMusic(),
      theaterOn: s.theaterOn, reducedMotion: s.reducedMotion,
      currentSide: s.currentSide, mapOpen: s.mapOpen, mapMode: s.mapMode,
      mapSelectedIdx: s.mapSelectedIdx, pendingNextIdx: s.pendingNextIdx,
      clearedLvlNum: s.clearedLvlNum,
      playerX: Math.round(s.player.x), playerY: Math.round(s.player.y),
      gravDir: s.gravDir, playerScale: s.playerScale, controlInverted: s.controlInverted
    });
  }

  function applyScale(nextScale) {
    const L = TBC.levels;
    const nw = Math.round(L.BASE_W * nextScale);
    const nh = Math.round(L.BASE_H * nextScale);
    if (nw === s.player.w && nh === s.player.h) { s.playerScale = nextScale; return; }
    if (s.gravDir === 1) s.player.y += (s.player.h - nh);
    s.player.x += Math.round((s.player.w - nw) / 2);
    s.player.w = nw; s.player.h = nh; s.playerScale = nextScale;
  }

  function triggerDeath(msg, bx, by, color, soundName) {
    if (s.deathDelay > 0) return;
    const L = TBC.levels;
    s.hitstop = s.reducedMotion ? 0 : 4;
    s.deathDelay = 20;
    s.deathBanner = s.levelFails >= L.MAX_FAILS
      ? (s.levelIdx > 0 ? `${msg} (6th fail -> Level ${s.levelIdx}!)` : `${msg} (6th fail -> Restarting Level 1!)`)
      : `${msg} (Fail ${s.levelFails + 1}/${L.MAX_FAILS})`;
    s.screenShake = 14;
    spawnBurst(bx, by, color || "#fb7185", 16);
    TBC.sfx.play(soundName || (s.levelFails >= L.MAX_FAILS ? "demote" : "fail"));
  }

  function loadStage(idx, died, openedNew, restored) {
    const L = TBC.levels;
    let target = Math.max(0, Math.min(s.maxUnlocked, L.TOTAL_LEVELS - 1, idx));
    let demotedMsg = "";

    if (died) {
      s.score = Math.max(0, s.score - 5);
      s.deathsCount++;
      s.levelFails++;
      if (s.levelFails > L.MAX_FAILS) {
        if (s.levelIdx > 0) {
          target = s.levelIdx - 1;
          s.levelFails = 0;
          demotedMsg = `6 FAILS! DROPPED TO LEVEL ${target + 1}!`;
        } else {
          target = 0;
          s.levelFails = 0;
          demotedMsg = "6 FAILS! LEVEL 1 RESTARTED!";
        }
      }
    } else if (openedNew || (!restored && target !== s.levelIdx)) {
      s.levelFails = 0;
      s.levelElapsed = 0;
    }

    s.levelIdx = target;
    s.stage = L.buildStage(s.levelIdx);
    s.standingPlat = null;
    s.deathDelay = 0; s.deathBanner = ""; s.hitstop = 0;
    s.doorToast = demotedMsg ? 150 : 0; s.doorToastText = demotedMsg;
    s.screenShake = 0; s.ruleForbidDir = null; s.ruleGrace = 0;
    s.wrongMoveFrames = 0; s.portalCd = 0;
    s.squashX = 1; s.squashY = 1;
    s.airRings.length = 0; s.particles.length = 0;

    if (restored && Number.isFinite(restored.x) && Number.isFinite(restored.y)) {
      s.gravDir = restored.gravDir === -1 ? -1 : 1;
      s.controlInverted = !!restored.controlInverted;
      const sc = Number(restored.playerScale);
      s.playerScale = (sc >= 0.5 && sc <= 1.6) ? sc : 1;
      s.player.w = Math.round(L.BASE_W * s.playerScale);
      s.player.h = Math.round(L.BASE_H * s.playerScale);
      s.player.x = Math.min(L.W - s.player.w, Math.max(0, restored.x));
      s.player.y = Math.min(L.H - s.player.h, Math.max(L.CEIL_Y, restored.y));
    } else {
      s.gravDir = 1; s.controlInverted = false; s.playerScale = 1;
      s.player.w = L.BASE_W; s.player.h = L.BASE_H;
      s.player.x = s.stage.spawn.x; s.player.y = s.stage.spawn.y;
    }

    s.player.vx = 0; s.player.vy = 0; s.player.grounded = false;
    s.coyote = 6; s.jumpBuf = 0; s.jumpsLeft = 2; s.exitCd = 18;
    s.warningTimer = 0;
    s.currentSide = (s.player.x + s.player.w / 2) < L.W * 0.5 ? "LEFT" : "RIGHT";
    s.openFaceTimer = openedNew ? 140 : (restored ? 0 : (!died && s.levelIdx === 0 ? 130 : 0));

    if (TBC.ui) TBC.ui.syncUI();
    saveState();
  }

  function stepTick(dt, now) {
    const L = TBC.levels;
    s.animTick++;
    if (s.screenShake > 0) s.screenShake--;
    if (s.doorToast > 0) s.doorToast--;

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const pt = s.particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.14; pt.life--;
      if (pt.life <= 0) s.particles.splice(i, 1);
    }

    if (!s.started || s.paused || s.won || s.mapOpen || !s.stage) return;

    if (s.hitstop > 0) { s.hitstop--; return; }
    if (s.deathDelay > 0) {
      s.deathDelay--;
      if (s.deathDelay === 0) loadStage(s.levelIdx, true, false, null);
      return;
    }

    s.elapsedSec += dt;
    s.levelElapsed += dt;
    if (s.openFaceTimer > 0) s.openFaceTimer--;
    if (s.warningTimer > 0) s.warningTimer--;
    if (s.exitCd > 0) s.exitCd--;
    if (s.portalCd > 0) s.portalCd--;
    if (s.ruleGrace > 0) s.ruleGrace--;

    // Smooth squash & stretch recovery
    s.squashX += (1 - s.squashX) * 0.22;
    s.squashY += (1 - s.squashY) * 0.22;

    const st = s.stage;
    const pl = s.player;

    // 1. Platforms
    for (const p of st.plats) {
      p.dx = 0;
      if (p.disappear) {
        const t = (s.animTick + p.stepPhase) % p.cycleLen;
        p.gone = t >= p.solidLen;
        p.warnBlink = (!p.gone && t >= p.solidLen - 28);
      }
      if (p.moveAmp && p.state !== "broken") {
        p.phase += p.moveSpd;
        const tx = Math.round(p.origX + Math.sin(p.phase) * p.moveAmp);
        p.dx = tx - p.x; p.x = tx;
      }
      if (!p.breakable && !p.fakeFloor) continue;
      if (p.state === "cracking") {
        p.timer--;
        if (p.timer <= 0) {
          p.state = "broken";
          p.fallVy = s.gravDir === 1 ? 1.8 : -1.8;
          p.respawnTimer = p.respawnDelay;
          TBC.sfx.play("crumble");
        }
      } else if (p.state === "broken") {
        p.fallVy = Math.max(-11, Math.min(11, p.fallVy + 0.5 * s.gravDir));
        p.y += p.fallVy;
        p.respawnTimer--;
        if (p.respawnTimer <= 0) { p.state = "solid"; p.y = p.origY; p.fallVy = 0; }
      }
    }

    if (s.standingPlat && s.standingPlat.state !== "broken" && !s.standingPlat.gone && s.standingPlat.dx) {
      pl.x += s.standingPlat.dx;
    }

    // 2. Horizontal movement + Wrap
    const dirL = s.controlInverted ? s.keys.right : s.keys.left;
    const dirR = s.controlInverted ? s.keys.left : s.keys.right;
    pl.vx = (dirL ? -MOVE_SPEED : 0) + (dirR ? MOVE_SPEED : 0);
    if (pl.vx < -0.2) s.facing = -1;
    else if (pl.vx > 0.2) s.facing = 1;
    pl.x += pl.vx;

    if (st.hasWrap) {
      if (pl.x + pl.w / 2 < 0) { pl.x = L.W - pl.w / 2; s.doorToastText = "WRAPPED!"; s.doorToast = 34; }
      else if (pl.x + pl.w / 2 > L.W) { pl.x = -pl.w / 2; s.doorToastText = "WRAPPED!"; s.doorToast = 34; }
    } else {
      pl.x = Math.max(0, Math.min(L.W - pl.w, pl.x));
    }

    // 3. Pushable crates
    for (const pb of st.pushBlocks) {
      if (pb.respawnTimer > 0) {
        pb.respawnTimer--;
        if (pb.respawnTimer === 0) { pb.x = pb.origX; pb.y = pb.origY; pb.vy = 0; }
        continue;
      }
      const prevB = pb.y + pb.h;
      pb.vy = Math.min(12, pb.vy + GRAVITY);
      pb.y += pb.vy;
      for (const p of st.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (pb.x + pb.w > p.x + 2 && pb.x < p.x + p.w - 2 && prevB <= p.y + 10 && pb.y + pb.h >= p.y) {
          pb.y = p.y - pb.h; pb.vy = 0; break;
        }
      }
      if (pb.y > L.H + 12) { pb.respawnTimer = 45; continue; }
      if (pl.y + pl.h > pb.y + 6 && pl.y < pb.y + pb.h - 4) {
        if (pl.vx > 0 && pl.x + pl.w > pb.x && pl.x < pb.x) {
          pb.x = Math.min(560 - pb.w, pb.x + (pl.x + pl.w - pb.x));
          pl.x = pb.x - pl.w;
        } else if (pl.vx < 0 && pl.x < pb.x + pb.w && pl.x + pl.w > pb.x + pb.w) {
          pb.x = Math.max(12, pb.x - (pb.x + pb.w - pl.x));
          pl.x = pb.x + pb.w;
        }
      }
    }

    const px = pl.x + pl.w / 2;
    const py = pl.y + pl.h / 2;

    // 4. No Backtrack combustion
    if (s.ruleForbidDir && s.ruleGrace === 0) {
      const bad = (s.ruleForbidDir === "LEFT" && pl.vx < -0.5) || (s.ruleForbidDir === "RIGHT" && pl.vx > 0.5);
      if (bad) {
        s.wrongMoveFrames++;
        if (s.wrongMoveFrames >= 4) { triggerDeath("COMBUSTED! NO BACKTRACK!", px, py, "#f97316", "boom"); return; }
      } else { s.wrongMoveFrames = 0; }
    }

    // 5. Side-transition-only warning
    if (s.currentSide === "LEFT" && px > L.W * 0.52) { s.currentSide = "RIGHT"; s.warningTimer = 155; }
    else if (s.currentSide === "RIGHT" && px < L.W * 0.48) { s.currentSide = "LEFT"; s.warningTimer = 155; }

    // 6. Single + Double Jump (NO jump-farming score exploit)
    if (pl.grounded) { s.coyote = 6; s.jumpsLeft = 2; }
    else if (s.coyote > 0) s.coyote--;

    if (s.jumpBuf > 0) {
      s.jumpBuf--;
      const sc = s.playerScale < 1 ? 1.04 : (s.playerScale > 1 ? 0.98 : 1);
      if (s.coyote > 0) {
        pl.vy = SINGLE_JUMP * s.gravDir * sc;
        pl.grounded = false; s.standingPlat = null;
        s.coyote = 0; s.jumpsLeft = 1; s.jumpBuf = 0;
        s.squashX = 0.82; s.squashY = 1.22;
        spawnBurst(px, s.gravDir === 1 ? pl.y + pl.h : pl.y, "#cbd5e1", 5);
        TBC.sfx.play("jump");
      } else if (s.jumpsLeft > 0) {
        pl.vy = DOUBLE_JUMP * s.gravDir * sc;
        s.standingPlat = null; s.jumpsLeft--; s.jumpBuf = 0;
        s.squashX = 0.8; s.squashY = 1.25;
        s.airRings.push({ x: px, y: s.gravDir === 1 ? pl.y + pl.h : pl.y, r: 4, life: 16 });
        TBC.sfx.play("djump");
      }
    }

    for (let i = s.airRings.length - 1; i >= 0; i--) {
      s.airRings[i].r += 1.6; s.airRings[i].life--;
      if (s.airRings[i].life <= 0) s.airRings.splice(i, 1);
    }

    // 7. Gravity & Landing
    const wasGrounded = pl.grounded;
    const prevTop = pl.y, prevBottom = pl.y + pl.h;
    pl.vy = s.gravDir === 1 ? Math.min(13, pl.vy + GRAVITY) : Math.max(-13, pl.vy - GRAVITY);
    pl.y += pl.vy;
    if (s.gravDir === 1 && pl.y < 4) { pl.y = 4; if (pl.vy < 0) pl.vy = 0; }
    pl.grounded = false; s.standingPlat = null;

    if (s.gravDir === 1 && pl.vy >= 0) {
      for (const p of st.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (pl.x + pl.w > p.x + 2 && pl.x < p.x + p.w - 2 && prevBottom <= p.y + 11 && pl.y + pl.h >= p.y) {
          pl.y = p.y - pl.h; pl.vy = 0; pl.grounded = true; s.standingPlat = p; s.jumpsLeft = 2;
          if ((p.breakable || p.fakeFloor) && p.state === "solid") { p.state = "cracking"; p.timer = p.breakDelay; }
          break;
        }
      }
      if (!pl.grounded) {
        for (const pb of st.pushBlocks) {
          if (pb.respawnTimer > 0) continue;
          if (pl.x + pl.w > pb.x + 2 && pl.x < pb.x + pb.w - 2 && prevBottom <= pb.y + 11 && pl.y + pl.h >= pb.y) {
            pl.y = pb.y - pl.h; pl.vy = 0; pl.grounded = true; s.jumpsLeft = 2; break;
          }
        }
      }
    } else if (s.gravDir === -1 && pl.vy <= 0) {
      for (const p of st.plats) {
        if (p.state === "broken" || p.gone) continue;
        if (pl.x + pl.w > p.x + 2 && pl.x < p.x + p.w - 2 && prevTop >= p.y + p.h - 11 && pl.y <= p.y + p.h) {
          pl.y = p.y + p.h; pl.vy = 0; pl.grounded = true; s.standingPlat = p; s.jumpsLeft = 2;
          if ((p.breakable || p.fakeFloor) && p.state === "solid") { p.state = "cracking"; p.timer = p.breakDelay; }
          break;
        }
      }
    }

    if (!wasGrounded && pl.grounded) {
      s.squashX = 1.24; s.squashY = 0.78;
      spawnBurst(px, s.gravDir === 1 ? pl.y + pl.h : pl.y, "#94a3b8", 4);
      TBC.sfx.play("land");
    }

    for (const p of st.plats) {
      if (p.fakeFloor && p.state === "solid") {
        const nearX = px >= p.x - 4 && px <= p.x + p.w + 4;
        const nearY = s.gravDir === 1 ? Math.abs((pl.y + pl.h) - p.y) < 16 : Math.abs(pl.y - (p.y + p.h)) < 16;
        if (nearX && nearY) { p.state = "cracking"; p.timer = p.breakDelay; }
      }
    }

    if ((s.gravDir === 1 && pl.y > L.H + 8) || (s.gravDir === -1 && pl.y + pl.h < -8)) {
      triggerDeath("FELL OUT!", px, Math.max(20, Math.min(L.H - 20, py)), "#f43f5e");
      return;
    }

    // 8. Buttons
    for (const b of st.buttons) {
      if (!b.pressed && pl.x + pl.w > b.x - 4 && pl.x < b.x + b.w + 4 && pl.y + pl.h > b.y - 6 && pl.y < b.y + b.h + 4) {
        b.pressed = true;
        spawnBurst(b.x + b.w / 2, b.y, "#4ade80", 12);
        const done = st.buttons.filter((x) => x.pressed).length;
        s.doorToastText = done === st.buttons.length ? "DOOR UNLOCKED!" : `BUTTON ${done}/${st.buttons.length}!`;
        s.doorToast = 80;
        TBC.sfx.play("button");
      }
    }

    // 9. Trigger zones
    for (const z of st.flipZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true; s.controlInverted = !s.controlInverted; s.screenShake = 18;
        s.doorToastText = s.controlInverted ? "CONTROLS FLIPPED!" : "CONTROLS NORMAL!"; s.doorToast = 75;
        TBC.sfx.play("flip");
      }
    }
    for (const z of st.sizeZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true; applyScale(z.targetScale); spawnBurst(px, py, "#38bdf8", 10);
        s.doorToastText = `SIZE: ${z.label}!`; s.doorToast = 75; TBC.sfx.play("portal");
      }
    }
    for (const z of st.gravZones) {
      if (z.cd > 0) z.cd--;
      if (z.cd === 0 && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h && s.gravDir !== z.targetGrav) {
        s.gravDir = z.targetGrav; z.cd = 40; pl.vy = s.gravDir === -1 ? -4.2 : 4.2;
        pl.grounded = false; s.standingPlat = null; s.jumpsLeft = 2; s.screenShake = 10;
        s.doorToastText = s.gravDir === -1 ? "GRAVITY: UP!" : "GRAVITY: DOWN!"; s.doorToast = 70;
        TBC.sfx.play("flip");
      }
    }
    for (const z of st.ruleZones) {
      if (!z.fired && px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        z.fired = true; s.ruleForbidDir = z.forbidDir; s.ruleGrace = 18; s.wrongMoveFrames = 0;
        s.doorToastText = s.ruleForbidDir === "LEFT" ? "NO GOING LEFT!" : "NO GOING RIGHT!"; s.doorToast = 95;
        TBC.sfx.play("flip");
      }
    }

    // 10. Hidden Spikes
    for (const sp of st.hiddenSpikes) {
      if (Math.abs(px - (sp.x + sp.w / 2)) < sp.trigDist && Math.abs(py - sp.y) < 110) sp.active = true;
      if (sp.active && sp.rise < 1) sp.rise = Math.min(1, sp.rise + 0.24);
      if (sp.rise > 0.45) {
        const sh = sp.h * sp.rise, topY = sp.y - sh;
        if (pl.x + pl.w > sp.x + 5 && pl.x < sp.x + sp.w - 5 && pl.y + pl.h > topY + 4 && pl.y < sp.y) {
          triggerDeath("HIDDEN SPIKES!", px, py, "#ef4444"); return;
        }
      }
    }

    // 11. Coin Bombs (fair rect-circle blast check)
    const hx = pl.x + 2, hy = pl.y + 2, hw = Math.max(4, pl.w - 4), hh = Math.max(4, pl.h - 4);
    for (const b of st.coinBombs) {
      if (b.state === "coin") {
        if (Math.hypot(px - b.x, py - b.y) < 46) {
          b.state = "armed"; b.timer = Math.hypot(px - b.x, py - b.y) < 22 ? Math.min(12, b.fuse) : b.fuse;
        }
      } else if (b.state === "armed") {
        b.timer--;
        if (b.timer <= 0) {
          b.state = "boom"; b.boomLife = 18; b.reform = 150; s.screenShake = 10;
          spawnBurst(b.x, b.y, "#facc15", 14); TBC.sfx.play("boom");
          if (rectCircleHit(hx, hy, hw, hh, b.x, b.y, b.blastR - 6)) { triggerDeath("COIN BOMB!", px, py, "#f97316", "boom"); return; }
        }
      } else if (b.state === "boom") {
        b.boomLife--; b.reform--;
        if (b.boomLife > 8 && rectCircleHit(hx, hy, hw, hh, b.x, b.y, b.blastR - 10)) { triggerDeath("COIN BOMB!", px, py, "#f97316", "boom"); return; }
        if (b.reform <= 0) b.state = "coin";
      }
    }

    // 12. Spike Balls (rect-circle)
    for (const sb of st.spikeBalls) {
      sb.angle = Math.sin(s.animTick * sb.spd) * sb.amp;
      sb.x = sb.anchorX + Math.sin(sb.angle) * sb.len;
      sb.y = sb.anchorY + Math.cos(sb.angle) * sb.len;
      if (rectCircleHit(hx, hy, hw, hh, sb.x, sb.y, sb.r)) { triggerDeath("SPIKE BALL!", px, py, "#fb7185"); return; }
    }

    // 13. Shifting Portals
    for (const pt of st.portals) {
      pt.angle += 0.08;
      if (!pt.shiftDone && Math.hypot(px - pt.entryX, py - pt.entryY) < 74) {
        pt.shiftDone = true; pt.entryX = Math.max(36, Math.min(L.W - 36, pt.origX + pt.shiftDx));
        spawnBurst(pt.entryX, pt.entryY, "#c084fc", 8);
      }
      if (s.portalCd === 0 && rectCircleHit(pl.x, pl.y, pl.w, pl.h, pt.entryX, pt.entryY, pt.r)) {
        s.portalCd = 36; pl.x = pt.exitX - pl.w / 2; pl.y = pt.exitY - pl.h / 2;
        pl.vy = 0; s.jumpsLeft = 2; spawnBurst(pt.exitX, pt.exitY, "#38bdf8", 12);
        TBC.sfx.play("portal");
      }
    }

    // 14. Fake Doors
    for (const fd of st.fakeDoors) {
      if (Math.abs(px - (fd.x + fd.w / 2)) < fd.w / 2 + pl.w / 2 && Math.abs(py - (fd.y + fd.h / 2)) < fd.h / 2 + pl.h / 2) {
        if (!fd.popped) {
          fd.popped = true; spawnBurst(fd.x + fd.w / 2, fd.y + fd.h / 2, "#ef4444", 12);
          if (fd.lethal) { triggerDeath("FAKE DOOR TRAP!", px, py, "#ef4444"); return; }
          pl.vy = -8.5 * s.gravDir; s.doorToastText = "FAKE DOOR! Keep looking!"; s.doorToast = 85;
          s.screenShake = 8; TBC.sfx.play("bounce");
        }
      }
    }

    // 15. Saw Hazards (rect-circle)
    for (const h of st.haz) {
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
      if (rectCircleHit(hx, hy, hw, hh, h.x, h.y, h.r)) { triggerDeath("SLICED!", px, py, "#f43f5e"); return; }
    }

    // 16. Real Door + Anti-Exploit Scoring + Campaign Map
    const d = st.door;
    if (d.cd > 0) d.cd--;
    if (d.stops.length > d.stopIdx && d.cd === 0 && Math.abs(px - (d.x + d.w / 2)) < 68 && Math.abs(py - (d.y + d.h / 2)) < 62) {
      d.targetX = d.stops[d.stopIdx].x; d.targetY = d.stops[d.stopIdx].y;
      d.stopIdx++; d.cd = 42; s.doorToastText = "SIKE! Door moved!"; s.doorToast = 65;
      TBC.sfx.play("bounce");
    }
    d.x += (d.targetX - d.x) * 0.34;
    d.y += (d.targetY - d.y) * 0.34;

    if (s.exitCd === 0 && Math.abs(px - (d.x + d.w / 2)) < d.w / 2 + pl.w * 0.45 && Math.abs(py - (d.y + d.h / 2)) < d.h / 2 + pl.h * 0.45) {
      if (st.buttons.some((b) => !b.pressed)) {
        s.doorToastText = "PRESS BUTTON TO UNLOCK!"; s.doorToast = 45;
      } else {
        TBC.sfx.play("win");
        s.clearedLvlNum = s.levelIdx + 1;
        if (!s.clearedSet[s.levelIdx]) {
          const par = 10 + Math.floor(s.clearedLvlNum / 3) * 2;
          const speedB = Math.min(50, Math.max(0, Math.round((par - s.levelElapsed) * 3)));
          const cleanB = s.levelFails === 0 ? 25 : 0;
          const btnB = st.buttons.length * 10;
          const gained = 100 + speedB + cleanB + btnB;
          s.score += gained;
          s.clearedSet[s.levelIdx] = true;
          s.lastClearBreakdown = `+${gained} pts (100 Clear${speedB ? ` + ${speedB} Speed` : ""}${cleanB ? " + 25 Clean" : ""}${btnB ? ` + ${btnB} Switch` : ""})`;
        } else {
          s.score += 15;
          s.lastClearBreakdown = "+15 pts (Comeback Clear)";
        }
        s.levelFails = 0;
        s.keys.left = false; s.keys.right = false; s.jumpBuf = 0;
        if (s.levelIdx >= L.TOTAL_LEVELS - 1) {
          s.won = true; s.maxUnlocked = L.TOTAL_LEVELS - 1; s.pendingNextIdx = L.TOTAL_LEVELS - 1;
          openMap("victory", L.TOTAL_LEVELS - 1);
        } else {
          s.pendingNextIdx = s.levelIdx + 1;
          s.maxUnlocked = Math.max(s.maxUnlocked, s.pendingNextIdx);
          openMap("clear", s.pendingNextIdx);
        }
        return;
      }
    }

    if (TBC.ui) TBC.ui.syncUI();
    if (now - lastSaveMs >= 600) { lastSaveMs = now; saveState(); }
  }

  function openMap(mode, selectedIdx) {
    s.keys.left = false; s.keys.right = false; s.jumpBuf = 0;
    s.paused = false;
    s.mapOpen = true;
    s.mapMode = mode;
    s.mapSelectedIdx = Math.max(0, Math.min(TBC.levels.TOTAL_LEVELS - 1, selectedIdx));
    if (TBC.ui) TBC.ui.syncUI();
    saveState();
  }

  function proceedFromMap() {
    const mode = s.mapMode;
    s.mapOpen = false;
    lastFrame = performance.now();
    if (mode === "victory") {
      s.won = true;
      if (TBC.ui) TBC.ui.syncUI();
      saveState();
    } else if (mode === "clear") {
      loadStage(s.pendingNextIdx, false, true, null);
    } else {
      if (TBC.ui) TBC.ui.syncUI();
      saveState();
    }
  }

  function startOrContinue(username) {
    TBC.sfx.unlock();
    const clean = (username || "Player").trim().slice(0, 16) || "Player";
    s.activeUsername = clean;
    s.started = true;
    s.paused = false;
    lastFrame = performance.now();
    if (!s.stage) loadStage(s.levelIdx, false, false, null);
    if (TBC.ui) TBC.ui.syncUI();
    saveState();
  }

  function goHome() {
    // Returns safely to Home WITHOUT wiping saved progress
    s.keys.left = false; s.keys.right = false; s.jumpBuf = 0;
    s.mapOpen = false; s.paused = false; s.started = false;
    if (TBC.ui) TBC.ui.syncUI();
    saveState();
  }

  function newRun(skipConfirm) {
    const hasProgress = s.maxUnlocked > 0 || s.score > 0 || s.deathsCount > 0;
    if (!skipConfirm && hasProgress && !window.confirm("Start a brand-new run from Level 1? Your leaderboard stays saved.")) {
      return false;
    }
    TBC.sfx.unlock();
    s.keys.left = false; s.keys.right = false; s.jumpBuf = 0;
    s.mapOpen = false; s.paused = false; s.won = false;
    s.levelIdx = 0; s.maxUnlocked = 0; s.score = 0; s.deathsCount = 0; s.levelFails = 0;
    s.elapsedSec = 0; s.levelElapsed = 0; s.clearedSet = {}; s.clearedLvlNum = 0;
    s.pendingNextIdx = 0; s.lastClearBreakdown = ""; s.started = true;
    loadStage(0, false, false, null);
    return true;
  }

  function restartLevel() {
    s.mapOpen = false; s.paused = false; s.won = false; s.openFaceTimer = 0;
    loadStage(s.levelIdx, false, false, null);
  }

  function togglePause() {
    if (!s.started || s.won || s.mapOpen) return;
    s.paused = !s.paused;
    s.keys.left = false; s.keys.right = false; s.jumpBuf = 0;
    lastFrame = performance.now();
    if (TBC.ui) TBC.ui.syncUI();
  }

  function loop(now) {
    const rawDt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    acc += rawDt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      stepTick(STEP, now);
      acc -= STEP;
      steps++;
    }
    if (ctx && s.stage) TBC.render.drawGame(ctx, s);
    requestAnimationFrame(loop);
  }

  function init() {
    canvas = document.getElementById("game");
    ctx = canvas ? canvas.getContext("2d") : null;
    if (!canvas || !ctx) return;

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saved = TBC.storage.loadState();
    if (saved) {
      const maxL = TBC.levels.TOTAL_LEVELS - 1;
      s.maxUnlocked = Math.max(0, Math.min(maxL, parseInt(saved.maxUnlocked || 0, 10) || 0));
      s.levelIdx = Math.max(0, Math.min(s.maxUnlocked, parseInt(saved.levelIdx || 0, 10) || 0));
      s.score = Math.max(0, Math.round(Number(saved.score) || 0));
      s.deathsCount = Math.max(0, parseInt(saved.deathsCount || 0, 10) || 0);
      s.levelFails = Math.max(0, Math.min(TBC.levels.MAX_FAILS, parseInt(saved.levelFails || 0, 10) || 0));
      s.elapsedSec = Math.max(0, Number(saved.elapsedSec) || 0);
      s.won = !!saved.won;
      s.started = !!saved.started;
      s.activeUsername = typeof saved.activeUsername === "string" ? saved.activeUsername : "";
      s.clearedSet = (saved.clearedSet && typeof saved.clearedSet === "object") ? saved.clearedSet : {};
      s.clearedLvlNum = Math.max(0, Math.min(TBC.levels.TOTAL_LEVELS, parseInt(saved.clearedLvlNum || 0, 10) || 0));
      s.pendingNextIdx = Math.max(0, Math.min(maxL, parseInt(saved.pendingNextIdx || 0, 10) || 0));
      s.theaterOn = typeof saved.theaterOn === "boolean" ? saved.theaterOn : true;
      s.reducedMotion = typeof saved.reducedMotion === "boolean" ? saved.reducedMotion : prefersReduced;
      if (typeof saved.sfxOn === "boolean") TBC.sfx.setSfx(saved.sfxOn);
      if (typeof saved.musicOn === "boolean") TBC.sfx.setMusic(saved.musicOn);
      TBC.sfx.setVibrate(!s.reducedMotion);

      loadStage(s.levelIdx, false, false, {
        x: saved.playerX, y: saved.playerY,
        gravDir: saved.gravDir, playerScale: saved.playerScale, controlInverted: saved.controlInverted
      });
      if (saved.mapOpen) openMap(saved.mapMode || "browse", parseInt(saved.mapSelectedIdx || 0, 10) || 0);
    } else {
      s.reducedMotion = prefersReduced;
      TBC.sfx.setVibrate(!s.reducedMotion);
      loadStage(0, false, false, null);
    }

    window.addEventListener("beforeunload", saveState);
    window.addEventListener("pagehide", saveState);
    document.addEventListener("visibilitychange", () => { if (document.hidden) saveState(); });

    lastFrame = performance.now();
    requestAnimationFrame(loop);
  }

  TBC.engine = {
    getState() { return s; },
    init, startOrContinue, goHome, newRun, restartLevel, togglePause,
    openMap, proceedFromMap,
    setMapSelected(i) { s.mapSelectedIdx = Math.max(0, Math.min(TBC.levels.TOTAL_LEVELS - 1, i)); if (TBC.ui) TBC.ui.syncUI(); saveState(); },
    setKey(dir, val) { s.keys[dir] = !!val; },
    requestJump() { TBC.sfx.unlock(); s.jumpBuf = 8; },
    toggleTheater() { s.theaterOn = !s.theaterOn; if (TBC.ui) TBC.ui.syncUI(); saveState(); },
    toggleMotion() { s.reducedMotion = !s.reducedMotion; TBC.sfx.setVibrate(!s.reducedMotion); if (TBC.ui) TBC.ui.syncUI(); saveState(); },
    toggleSfx() { TBC.sfx.unlock(); TBC.sfx.setSfx(!TBC.sfx.isSfx()); if (TBC.ui) TBC.ui.syncUI(); saveState(); },
    toggleMusic() { TBC.sfx.unlock(); TBC.sfx.setMusic(!TBC.sfx.isMusic()); if (TBC.ui) TBC.ui.syncUI(); saveState(); },
    saveVictoryScore(name) {
      TBC.storage.saveScore({ name: name || s.activeUsername || "Player", score: s.score, deaths: s.deathsCount, time: s.elapsedSec });
      if (TBC.ui) { TBC.ui.renderScores(); TBC.ui.showToast("Score saved to leaderboard!"); }
    }
  };
})();