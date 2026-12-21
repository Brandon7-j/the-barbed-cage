import { levels as L } from "./levels.js?v=1797879279";

function drawHappyBlinkingFace(ctx, cx, cy, r, tick) {
  const bob = Math.sin(tick * 0.14) * 3;
  const y = cy + bob;
  const wink = (tick % 44) < 12;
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

function drawBackdrop(ctx, st, playerX, W, H) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, st.tier.skyTop);
  grad.addColorStop(1, st.tier.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const shift = ((playerX || 0) * 0.06) % 64;
  ctx.fillStyle = st.tier.barCol;
  for (let x = -64; x < W + 64; x += 64) ctx.fillRect(Math.round(x - shift), 0, 5, H);

  ctx.strokeStyle = st.tier.wireCol;
  ctx.lineWidth = 1.4;
  const wShift = ((playerX || 0) * 0.12) % 80;
  [52, 92].forEach((wy, idx) => {
    ctx.beginPath();
    ctx.moveTo(0, wy);
    ctx.lineTo(W, wy + (idx === 0 ? 6 : -6));
    ctx.stroke();
    for (let bx = -40; bx < W + 40; bx += 40) {
      const px = bx - wShift + idx * 18;
      ctx.beginPath();
      ctx.moveTo(px - 4, wy - 5); ctx.lineTo(px + 4, wy + 5);
      ctx.moveTo(px + 4, wy - 5); ctx.lineTo(px - 4, wy + 5);
      ctx.stroke();
    }
  });
}

function drawZone(ctx, x, y, w, h, color, label) {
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

function drawSpikeStrip(ctx, x, y, w, h, dir, color) {
  ctx.fillStyle = color || "#f43f5e";
  const count = Math.max(2, Math.round((dir === "LEFT" || dir === "RIGHT" ? h : w) / 14));
  if (dir === "DOWN") {
    const tw = w / count;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * tw, y);
      ctx.lineTo(x + i * tw + tw / 2, y + h);
      ctx.lineTo(x + (i + 1) * tw, y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (dir === "LEFT") {
    const th = h / count;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y + i * th);
      ctx.lineTo(x - w, y + i * th + th / 2);
      ctx.lineTo(x, y + (i + 1) * th);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    const tw = w / count;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * tw, y + h);
      ctx.lineTo(x + i * tw + tw / 2, y);
      ctx.lineTo(x + (i + 1) * tw, y + h);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawAnimatedPlayer(ctx, s, ox, isClone) {
  const p = isClone ? s.clone : s.player;
  if (!p) return;
  const cx = p.x + ox + p.w / 2;
  const footY = s.gravDir === 1 ? p.y + p.h : p.y;
  const pw = p.w, ph = p.h;
  const walkSwing = p.grounded && Math.abs(p.vx) > 0.2 ? Math.sin(s.animTick * 0.42) * 3.5 : 0;

  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(isClone ? 1 : s.squashX, (isClone ? 1 : s.squashY) * s.gravDir);
  ctx.translate(-pw / 2, -ph);

  if (s.stage && s.stage.jetpack && !isClone) {
    // Jetpack tank & flame
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-5, ph * 0.36, 6, ph * 0.36);
    if (s.jumpHeld && s.jetFuel > 0) {
      ctx.fillStyle = (s.animTick % 4 < 2) ? "#facc15" : "#f97316";
      ctx.beginPath();
      ctx.moveTo(-4, ph * 0.72);
      ctx.lineTo(0, ph * 0.72);
      ctx.lineTo(-2, ph * 0.72 + 10 + (s.animTick % 5));
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.fillStyle = isClone ? "#bae6fd" : "#e2e8f0";
  ctx.fillRect(pw * 0.2, ph * 0.72 + Math.max(0, walkSwing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, walkSwing * 0.4));
  ctx.fillRect(pw * 0.57, ph * 0.72 + Math.max(0, -walkSwing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, -walkSwing * 0.4));

  ctx.fillStyle = isClone ? "#0ea5e9" : "#f43f5e";
  ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.38);
  ctx.fillStyle = isClone ? "#7dd3fc" : "#fda4af";
  ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.08);

  ctx.fillStyle = isClone ? "#e0f2fe" : "#fde68a";
  ctx.beginPath();
  ctx.arc(pw * 0.5, ph * 0.2, pw * 0.29, 0, Math.PI * 2);
  ctx.fill();

  const eyeShift = (s.facing || 1) * pw * 0.09;
  const blink = (s.animTick % 140) < 5;
  ctx.fillStyle = "#0f172a";
  if (blink) ctx.fillRect(pw * 0.34 + eyeShift, ph * 0.19, pw * 0.32, 1.5);
  else {
    ctx.fillRect(pw * 0.36 + eyeShift, ph * 0.16, 2.3, 3);
    ctx.fillRect(pw * 0.56 + eyeShift, ph * 0.16, 2.3, 3);
  }
  ctx.restore();

  if (isClone) {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 9px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("CLONE", cx, p.y - 5);
    return;
  }

  // Mini jetpack fuel gauge above player
  if (s.stage && s.stage.jetpack && ox === 0) {
    const bw = 28, bh = 5, bx = cx - bw / 2, by = p.y - 11;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = s.jetFuel < 25 ? "#ef4444" : "#38bdf8";
    ctx.fillRect(bx, by, Math.round((bw * s.jetFuel) / 100), bh);
  }

  const badges = [];
  if (s.controlInverted) badges.push("<->");
  if (s.gravDir === -1) badges.push("UP");
  if (s.ruleForbidDir === "LEFT") badges.push("NO<");
  if (s.ruleForbidDir === "RIGHT") badges.push("NO>");
  if (badges.length && ox === 0) {
    const txt = badges.join(" ");
    const fy = s.gravDir === 1 ? p.y - 10 : p.y + p.h + 15;
    ctx.save();
    ctx.font = "bold 10px system-ui";
    const tw = Math.ceil(ctx.measureText(txt).width) + 10;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = s.controlInverted ? "#e879f9" : "#facc15";
    ctx.lineWidth = 1.2;
    ctx.fillRect(cx - tw / 2, fy - 10, tw, 14);
    ctx.strokeRect(cx - tw / 2, fy - 10, tw, 14);
    ctx.fillStyle = s.controlInverted ? "#f5d0fe" : "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(txt, cx, fy);
    ctx.restore();
  }
}

function drawGlitchOverlay(ctx, s, W, H) {
  const tick = s.animTick;
  ctx.save();
  // Pixelated/RGB slice bars
  ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    const sy = ((tick * 29 + i * 37) % H);
    const sh = 6 + ((i * 7) % 16);
    ctx.fillStyle = (i % 3 === 0) ? "rgba(244, 63, 94, 0.35)" : (i % 3 === 1 ? "rgba(56, 189, 248, 0.35)" : "rgba(250, 204, 21, 0.25)");
    ctx.fillRect(0, sy, W, sh);
  }
  // Fake BSOD/crash card (off-center jitter)
  const jx = ((tick * 13) % 7) - 3;
  const jy = ((tick * 17) % 5) - 2;
  ctx.fillStyle = "rgba(30, 58, 138, 0.9)";
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.fillRect(190 + jx, 82 + jy, 420, 124);
  ctx.strokeRect(190 + jx, 82 + jy, 420, 124);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px monospace";
  ctx.textAlign = "left";
  ctx.fillText(":(  FATAL_CAGE_ERROR 0x00028", 210 + jx, 114 + jy);
  ctx.font = "12px monospace";
  ctx.fillStyle = "#bae6fd";
  ctx.fillText("DISPLAY_DRIVER_STOPPED — REBOOTING...", 210 + jx, 142 + jy);
  ctx.fillStyle = "#fde047";
  ctx.fillText("KEEP JUMPING! TRAPS ARE STILL LIVE!", 210 + jx, 174 + jy);

  // Subtle player coordinate crosshair so attentive players can track & finish the jump
  const p = s.player;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy);
  ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12);
  ctx.stroke();
  ctx.restore();
}

function drawGame(ctx, s) {
  const W = L.W, H = L.H, FLOOR_Y = L.FLOOR_Y, CEIL_Y = L.CEIL_Y;
  const stage = s.stage;
  if (!stage) return;

  drawBackdrop(ctx, stage, s.player.x, W, H);

  ctx.save();
  if (s.screenShake > 0 && !s.reducedMotion) {
    ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
  }

  if (stage.hasWrap) {
    const pulse = 0.45 + 0.35 * Math.sin(s.animTick * 0.12);
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.fillRect(0, CEIL_Y, 5, H - CEIL_Y);
    ctx.fillStyle = `rgba(192, 132, 252, ${pulse})`;
    ctx.fillRect(W - 5, CEIL_Y, 5, H - CEIL_Y);
  }

  const pitGrad = ctx.createLinearGradient(0, H - 22, 0, H);
  pitGrad.addColorStop(0, "rgba(244,63,94,0)");
  pitGrad.addColorStop(1, "rgba(244,63,94,0.38)");
  ctx.fillStyle = pitGrad;
  ctx.fillRect(0, H - 22, W, 22);

  // Trigger zones
  for (const z of stage.flipZones) drawZone(ctx, z.x, z.y, z.w, z.h, z.fired ? "rgba(192,132,252,0.14)" : "rgba(192,132,252,0.34)", "FLIP");
  for (const z of stage.sizeZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(56,189,248,0.24)", z.label);
  for (const z of stage.gravZones) {
    if (z.subtle) {
      ctx.fillStyle = "rgba(244,114,182,0.08)";
      ctx.fillRect(z.x, z.y, z.w, z.h);
    } else {
      drawZone(ctx, z.x, z.y, z.w, z.h, z.targetGrav === -1 ? "rgba(244,114,182,0.28)" : "rgba(74,222,128,0.24)", z.targetGrav === -1 ? "UP^" : "DNv");
    }
  }
  for (const z of stage.ruleZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(249,115,22,0.28)", z.forbidDir === "LEFT" ? "NO<" : "NO>");
  for (const z of stage.glitchZones) {
    if (!z.fired) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(34,211,238,0.14)", "ERR");
  }

  // Platforms (solid, icy, breakable, fake, vanishing)
  for (const p of stage.plats) {
    if (p.disappear && p.gone) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      ctx.restore();
      continue;
    }
    if (p.state === "broken" && (p.y > H + 40 || p.y + p.h < -40)) continue;
    const shakeX = p.state === "cracking" ? ((p.timer % 4 < 2) ? -3 : 3) : 0;
    const bx = p.x + shakeX, by = p.y;
    ctx.save();
    if (p.state === "broken") ctx.globalAlpha = 0.55;
    if (p.icy) {
      ctx.fillStyle = p.state === "cracking" ? "#fb7185" : "#0ea5e9";
      ctx.fillRect(bx, by, p.w, p.h);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(bx, by, p.w, 6);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.5;
      for (let sx = bx + 14; sx < bx + p.w - 10; sx += 26) {
        ctx.beginPath();
        ctx.moveTo(sx, by + 6); ctx.lineTo(sx - 8, by + 18);
        ctx.stroke();
      }
    } else if (p.disappear) {
      const flash = p.warnBlink && (s.animTick % 8 < 4);
      ctx.fillStyle = flash ? "#f8fafc" : "#0284c7";
      ctx.fillRect(bx, by, p.w, p.h);
      ctx.fillStyle = flash ? "#fde047" : "#7dd3fc";
      ctx.fillRect(bx, by, p.w, 4);
      ctx.strokeStyle = "#e0f2fe";
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(bx + 3, by + 6, p.w - 6, p.h - 9);
    } else if (p.breakable) {
      ctx.fillStyle = p.state === "cracking" ? "#ef4444" : (p.stairDir === "V" ? "#ea580c" : "#d97706");
      ctx.fillRect(bx, by, p.w, p.h);
      ctx.fillStyle = p.state === "cracking" ? "#fecaca" : "#fde68a";
      ctx.fillRect(bx, by, p.w, 4);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, p.w - 2, p.h - 2);
      ctx.beginPath();
      ctx.moveTo(bx + p.w * 0.3, by + 4); ctx.lineTo(bx + p.w * 0.36, by + p.h * 0.55); ctx.lineTo(bx + p.w * 0.28, by + p.h);
      ctx.moveTo(bx + p.w * 0.68, by + 4); ctx.lineTo(bx + p.w * 0.62, by + p.h * 0.6); ctx.lineTo(bx + p.w * 0.72, by + p.h);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.state === "cracking" ? "#fb7185" : (p.isGround ? stage.tier.ground : "#92400e");
      ctx.fillRect(bx, by, p.w, p.h);
      ctx.fillStyle = stage.tier.groundTop;
      ctx.fillRect(bx, by, p.w, 4);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = 1;
      for (let sx = bx + 28; sx < bx + p.w - 8; sx += 28) {
        ctx.beginPath();
        ctx.moveTo(sx, by + 4); ctx.lineTo(sx, by + p.h);
        ctx.stroke();
      }
      if (p.fakeFloor && p.state === "solid") {
        ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
        ctx.beginPath();
        ctx.moveTo(bx + p.w * 0.46, by + 4); ctx.lineTo(bx + p.w * 0.53, by + p.h * 0.52);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Static Ceiling/Obstacle Spikes
  for (const sp of stage.staticSpikes) drawSpikeStrip(ctx, sp.x, sp.y, sp.w, sp.h, sp.dir, "#f43f5e");

  // Over-Charged Springs
  for (const sp of stage.springs) {
    const lift = sp.bounceAnim > 0 ? 8 : 0;
    const topY = sp.y - lift;
    ctx.fillStyle = "#334155";
    ctx.fillRect(sp.x, sp.y + sp.h - 4, sp.w, 4);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sp.x + 6, sp.y + sp.h - 4);
    ctx.lineTo(sp.x + sp.w - 6, topY + 5);
    ctx.lineTo(sp.x + 6, topY + 2);
    ctx.stroke();
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(sp.x - 2, topY, sp.w + 4, 5);
  }

  // Ceiling Crushers
  for (const c of stage.crushers) {
    // Drop shadow zone
    ctx.fillStyle = c.state === "warn" ? "rgba(239, 68, 68, 0.24)" : "rgba(148, 163, 184, 0.08)";
    ctx.fillRect(c.x, c.y + c.h, c.w, Math.max(0, c.maxY - (c.y + c.h)));
    const sx = c.state === "warn" ? ((s.animTick % 4 < 2) ? -3 : 3) : 0;
    ctx.fillStyle = "#475569";
    ctx.fillRect(c.x + c.w / 2 - 4, 0, 8, c.y);
    ctx.fillStyle = c.state === "slam" || c.state === "warn" ? "#991b1b" : "#334155";
    ctx.fillRect(c.x + sx, c.y, c.w, c.h);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x + sx + 1, c.y + 1, c.w - 2, c.h - 2);
    // Hazard stripes & bottom teeth
    ctx.fillStyle = "#facc15";
    for (let hx = c.x + sx + 8; hx < c.x + sx + c.w - 10; hx += 18) {
      ctx.fillRect(hx, c.y + 8, 8, 8);
    }
    drawSpikeStrip(ctx, c.x + sx, c.y + c.h, c.w, 8, "DOWN", "#cbd5e1");
  }

  // Pushable Crates & Buttons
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
    const bh = b.pressed ? 5 : b.h;
    const by = b.y + (b.h - bh);
    ctx.fillStyle = "#334155";
    ctx.fillRect(b.x - 3, b.y + b.h - 3, b.w + 6, 4);
    ctx.fillStyle = b.pressed ? "#22c55e" : "#ef4444";
    ctx.fillRect(b.x, by, b.w, bh);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 9px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(b.pressed ? "ON" : "BTN", b.x + b.w / 2, by - 4);
  }

  // Proximity Spikes (floor UP and wall LEFT)
  for (const sp of stage.hiddenSpikes) {
    if (sp.rise <= 0.05) {
      ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
      if (sp.dir === "LEFT") ctx.fillRect(sp.x - 2, sp.y + 2, 2, sp.h - 4);
      else ctx.fillRect(sp.x + 2, sp.y - 2, sp.w - 4, 2);
      continue;
    }
    if (sp.dir === "LEFT") {
      drawSpikeStrip(ctx, sp.x, sp.y, sp.w * sp.rise, sp.h, "LEFT", "#f43f5e");
    } else {
      const sh = sp.h * sp.rise;
      drawSpikeStrip(ctx, sp.x, sp.y - sh, sp.w, sh, "UP", "#f43f5e");
    }
  }

  // Fake Doors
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

  // Clone Exit Door (visual twin on Level 26)
  if (stage.cloneDoor) {
    const cd = stage.cloneDoor;
    ctx.fillStyle = "#082f49";
    ctx.fillRect(cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 3);
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(cd.x, cd.y, cd.w, cd.h);
  }

  // Real Exit Door
  const d = stage.door;
  const dx = Math.round(d.x), dy = Math.round(d.y);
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
  }

  // Portals, Coin Bombs, Spike Balls, Air Rings
  for (const pt of stage.portals) {
    const ring = (cx, cy, c1, c2, lbl) => {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(pt.angle);
      ctx.strokeStyle = c1; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, pt.r, 0, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.arc(0, 0, pt.r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#f8fafc"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy + 3);
    };
    ring(pt.entryX, pt.entryY, "#c084fc", "rgba(192,132,252,0.35)", "IN");
    ring(pt.exitX, pt.exitY, "#38bdf8", "rgba(56,189,248,0.35)", "OUT");
  }
  for (const b of stage.coinBombs) {
    if (b.state === "coin") {
      const bob = Math.sin(s.animTick * 0.1) * 3;
      ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#a16207"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y + bob, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef9c3"; ctx.fillRect(b.x - 2, b.y + bob - 5, 4, 10);
    } else if (b.state === "armed") {
      ctx.fillStyle = (b.timer % 6 < 3) ? "#ef4444" : "#1f2937";
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2); ctx.fill();
    } else if (b.state === "boom" && b.boomLife > 0) {
      const a = b.boomLife / 18;
      ctx.fillStyle = `rgba(249,115,22,${a * 0.65})`;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.blastR * (1 - a * 0.25), 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const sb of stage.spikeBalls) {
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sb.anchorX, sb.anchorY); ctx.lineTo(sb.x, sb.y); ctx.stroke();
    ctx.save(); ctx.translate(sb.x, sb.y); ctx.rotate(s.animTick * 0.14);
    ctx.fillStyle = "#f43f5e"; ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const rad = i % 2 === 0 ? sb.r + 2 : sb.r * 0.58;
      const ang = (i * Math.PI) / 6;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (const r of s.airRings) {
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${r.life / 16})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Standard Saws & Accelerating Ambush Saws
  const drawSaw = (x, y, r, a, fill) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const rad = i % 2 === 0 ? r : r * 0.52;
      const ang = (i * Math.PI) / 8;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  for (const h of stage.haz) drawSaw(h.x, h.y, h.r, h.a, "#f43f5e");
  for (const aw of stage.accelSaws) {
    if (aw.respawnTimer > 0) continue;
    drawSaw(aw.x, aw.y, aw.r, aw.a, aw.state === "active" ? "#ef4444" : "#f59e0b");
  }

  // Player & Clone
  if (s.deathDelay === 0) {
    drawAnimatedPlayer(ctx, s, 0, false);
    if (stage.hasWrap && s.player.x < 0) drawAnimatedPlayer(ctx, s, W, false);
    if (stage.hasWrap && s.player.x + s.player.w > W) drawAnimatedPlayer(ctx, s, -W, false);
    if (s.clone) drawAnimatedPlayer(ctx, s, 0, true);
  }

  for (const pt of s.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Fake-Crash / Glitch visual distortion (runs live over gameplay!)
  if (s.glitchTimer > 0 && s.deathDelay === 0 && !s.won && !s.mapOpen) {
    drawGlitchOverlay(ctx, s, W, H);
  }

  // Top-left mode indicator (Auto-Runner / Jetpack)
  if (stage.autoRunner) {
    ctx.fillStyle = "rgba(15,23,42,0.82)";
    ctx.fillRect(10, 7, 102, 20);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(">>> AUTO-RUN", 17, 21);
  } else if (stage.jetpack) {
    ctx.fillStyle = "rgba(15,23,42,0.82)";
    ctx.fillRect(10, 7, 128, 20);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(`JETPACK ${Math.round(s.jetFuel)}%`, 17, 21);
  }

  // Top-right clean Tier Badge
  const badgeText = stage.tier.upper;
  ctx.font = "bold 12px system-ui";
  const badgeW = Math.max(72, Math.ceil(ctx.measureText(badgeText).width) + 18);
  const badgeX = W - 12 - badgeW;
  ctx.fillStyle = stage.tier.bg;
  ctx.strokeStyle = stage.tier.border;
  ctx.lineWidth = 1.5;
  ctx.fillRect(badgeX, 7, badgeW, 22);
  ctx.strokeRect(badgeX, 7, badgeW, 22);
  ctx.fillStyle = stage.tier.color;
  ctx.textAlign = "center";
  ctx.fillText(badgeText, badgeX + badgeW / 2, 22);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 13px system-ui";
  ctx.textAlign = "right";
  ctx.fillText(`LVL ${stage.lvl}/${L.TOTAL_LEVELS}`, badgeX - 10, 23);

  if (s.deathDelay > 0 && s.deathBanner) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 18px system-ui";
    ctx.fillText(s.deathBanner, W / 2, H / 2);
  } else if (s.doorToast > 0 && s.doorToastText) {
    ctx.textAlign = "center";
    ctx.fillStyle = s.doorToastText.indexOf("6 FAILS") === 0 ? "#fb7185" : "#fde047";
    ctx.font = "bold 15px system-ui";
    ctx.fillText(s.doorToastText, W / 2, 56);
  }

  if (s.won && !s.mapOpen) {
    ctx.fillStyle = "rgba(9, 13, 28, 0.9)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#064e3b";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.fillRect(W / 2 - 265, H / 2 - 78, 530, 156);
    ctx.strokeRect(W / 2 - 265, H / 2 - 78, 530, 156);
    drawHappyBlinkingFace(ctx, W / 2 - 190, H / 2, 34, s.animTick);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 20px system-ui";
    ctx.fillText("CONGRATULATIONS!", W / 2 + 28, H / 2 - 24);
    ctx.fillStyle = "#ecfdf5";
    ctx.font = "bold 14px system-ui";
    ctx.fillText("You conquered all 30 levels of THE BARBED CAGE!", W / 2 + 28, H / 2 + 8);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "13px system-ui";
    ctx.fillText(`Final Score: ${s.score}  |  Deaths: ${s.deathsCount}`, W / 2 + 28, H / 2 + 38);
  } else if (!s.mapOpen && !s.paused && s.openFaceTimer > 0) {
    const bw = 540, bh = 70, bx = Math.round((W - bw) / 2), by = 36;
    ctx.fillStyle = "rgba(6, 78, 59, 0.94)";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    drawHappyBlinkingFace(ctx, bx + 44, by + bh / 2, 22, s.animTick);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 14px system-ui";
    ctx.fillText(`WELCOME TO LEVEL ${stage.lvl}/${L.TOTAL_LEVELS} (${stage.tier.label})!`, bx + 82, by + 27);
    ctx.fillStyle = "#d1fae5";
    ctx.font = "12px system-ui";
    const line = s.clearedSet[stage.idx] ? `Tricks: ${L.trickLine(stage.idx, true)}` : L.teaserFor(stage.idx);
    ctx.fillText(line.slice(0, 68), bx + 82, by + 48);
  } else if (!s.mapOpen && !s.paused && s.warningTimer > 0) {
    const bw = 590, bh = 44, bx = Math.round((W - bw) / 2), by = 36;
    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.strokeStyle = stage.tier.border;
    ctx.lineWidth = 2;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.textAlign = "center";
    ctx.fillStyle = stage.tier.color;
    ctx.font = "bold 12px system-ui";
    ctx.fillText(L.watchOutFor(stage.lvl, !!s.clearedSet[stage.idx]), W / 2, by + 26);
  }
}

function drawMiniPreview(canvas, idx, revealMode) {
  if (!canvas) return;
  const mg = canvas.getContext("2d");
  if (!mg) return;
  const st = L.buildStage(idx);
  const mw = canvas.width, mh = canvas.height;
  const sx = mw / L.W, sy = mh / L.H;

  mg.fillStyle = st.tier.skyTop;
  mg.fillRect(0, 0, mw, mh);

  if (revealMode === "locked") {
    mg.strokeStyle = "rgba(148, 163, 184, 0.2)";
    for (let x = 20; x < mw; x += 26) { mg.beginPath(); mg.moveTo(x, 0); mg.lineTo(x, mh); mg.stroke(); }
    mg.fillStyle = "rgba(2, 6, 23, 0.72)";
    mg.fillRect(0, 0, mw, mh);
    mg.textAlign = "center";
    mg.fillStyle = st.tier.color;
    mg.font = "bold 13px system-ui";
    mg.fillText(`LEVEL ${idx + 1} LOCKED`, mw / 2, mh / 2 - 6);
    mg.fillStyle = "#94a3b8";
    mg.font = "11px system-ui";
    mg.fillText(`Clear Level ${idx} to reveal blueprint`, mw / 2, mh / 2 + 14);
    mg.strokeStyle = st.tier.border;
    mg.lineWidth = 1.5;
    mg.strokeRect(0.75, 0.75, mw - 1.5, mh - 1.5);
    return;
  }

  for (const p of st.plats) {
    if (revealMode === "teaser" && p.fakeFloor) mg.fillStyle = st.tier.ground;
    else if (p.icy) mg.fillStyle = "#38bdf8";
    else if (p.disappear) mg.fillStyle = "#0284c7";
    else if (p.fakeFloor) mg.fillStyle = "#f97316";
    else if (p.breakable) mg.fillStyle = "#d97706";
    else mg.fillStyle = st.tier.ground;
    mg.fillRect(p.x * sx, p.y * sy, Math.max(2, p.w * sx), Math.max(2, p.h * sy));
  }
  mg.fillStyle = "#22c55e";
  for (const sp of st.springs) mg.fillRect(sp.x * sx, sp.y * sy, Math.max(4, sp.w * sx), 3);
  mg.fillStyle = "#facc15";
  for (const c of st.crushers) mg.fillRect(c.x * sx, c.y * sy, Math.max(5, c.w * sx), Math.max(4, c.h * sy));

  const d = st.door;
  mg.fillStyle = "#fffdf5";
  mg.fillRect(d.x * sx, d.y * sy, Math.max(6, d.w * sx), Math.max(10, d.h * sy));

  mg.fillStyle = "#f43f5e";
  for (const h of st.haz) { mg.beginPath(); mg.arc(h.x * sx, h.y * sy, Math.max(3, h.r * sx), 0, Math.PI * 2); mg.fill(); }
  for (const aw of st.accelSaws) { mg.beginPath(); mg.arc(aw.x * sx, aw.y * sy, Math.max(3, aw.r * sx), 0, Math.PI * 2); mg.fill(); }

  mg.fillStyle = "#4ade80";
  mg.beginPath(); mg.arc((st.spawn.x + L.BASE_W / 2) * sx, (st.spawn.y + L.BASE_H / 2) * sy, 4.5, 0, Math.PI * 2); mg.fill();
  if (st.cloneSpawn) {
    mg.fillStyle = "#38bdf8";
    mg.beginPath(); mg.arc((st.cloneSpawn.x + L.BASE_W / 2) * sx, (st.cloneSpawn.y + L.BASE_H / 2) * sy, 4, 0, Math.PI * 2); mg.fill();
  }

  if (revealMode === "teaser") {
    mg.fillStyle = "rgba(15, 23, 42, 0.72)";
    mg.fillRect(6, 6, 118, 16);
    mg.fillStyle = "#fef08a";
    mg.font = "bold 9px system-ui";
    mg.textAlign = "left";
    mg.fillText("TRAPS HIDDEN (PLAY!)", 12, 17);
  }
  mg.strokeStyle = st.tier.border;
  mg.lineWidth = 1.5;
  mg.strokeRect(0.75, 0.75, mw - 1.5, mh - 1.5);
}

export const render = Object.freeze({ drawGame, drawMiniPreview });