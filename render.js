(() => {
  "use strict";
  const TBC = (window.TBC = window.TBC || {});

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

    // Subtle parallax cage bars
    const shift = ((playerX || 0) * 0.06) % 64;
    ctx.fillStyle = st.tier.barCol;
    for (let x = -64; x < W + 64; x += 64) {
      ctx.fillRect(Math.round(x - shift), 0, 5, H);
    }

    // Parallax barbed wire strands across upper backdrop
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
        ctx.moveTo(px - 4, wy - 5);
        ctx.lineTo(px + 4, wy + 5);
        ctx.moveTo(px + 4, wy - 5);
        ctx.lineTo(px - 4, wy + 5);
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

  function drawAnimatedPlayer(ctx, s, ox) {
    const p = s.player;
    const cx = p.x + ox + p.w / 2;
    const footY = s.gravDir === 1 ? p.y + p.h : p.y;
    const pw = p.w;
    const ph = p.h;
    const walkSwing = p.grounded && Math.abs(p.vx) > 0.2 ? Math.sin(s.animTick * 0.42) * 3.5 : 0;

    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(s.squashX, s.squashY * s.gravDir);
    ctx.translate(-pw / 2, -ph);

    // Legs with walk swing
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(pw * 0.2, ph * 0.72 + Math.max(0, walkSwing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, walkSwing * 0.4));
    ctx.fillRect(pw * 0.57, ph * 0.72 + Math.max(0, -walkSwing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, -walkSwing * 0.4));

    // Torso
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.38);
    ctx.fillStyle = "#fda4af";
    ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.08);

    // Head
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(pw * 0.5, ph * 0.2, pw * 0.29, 0, Math.PI * 2);
    ctx.fill();

    // Directional eyes
    const eyeShift = (s.facing || 1) * pw * 0.09;
    const blink = (s.animTick % 140) < 5;
    ctx.fillStyle = "#0f172a";
    if (blink) {
      ctx.fillRect(pw * 0.34 + eyeShift, ph * 0.19, pw * 0.32, 1.5);
    } else {
      ctx.fillRect(pw * 0.36 + eyeShift, ph * 0.16, 2.3, 3);
      ctx.fillRect(pw * 0.56 + eyeShift, ph * 0.16, 2.3, 3);
    }
    ctx.restore();

    // Floating on-player status tag so players read rule-flips without glancing away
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
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1;
      ctx.fillRect(cx - tw / 2, fy - 10, tw, 14);
      ctx.strokeRect(cx - tw / 2, fy - 10, tw, 14);
      ctx.fillStyle = "#fef08a";
      ctx.textAlign = "center";
      ctx.fillText(txt, cx, fy);
      ctx.restore();
    }
  }

  function drawGame(ctx, s) {
    const L = TBC.levels;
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
      ctx.fillStyle = "#bae6fd";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "left";
      ctx.fillText("<< WRAP", 8, FLOOR_Y - 12);
      ctx.textAlign = "right";
      ctx.fillText("WRAP >>", W - 8, FLOOR_Y - 12);
    }

    // Subtle midpoint guide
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

    // Trigger zones
    for (const z of stage.flipZones) drawZone(ctx, z.x, z.y, z.w, z.h, z.fired ? "rgba(192,132,252,0.14)" : "rgba(192,132,252,0.3)", "FLIP");
    for (const z of stage.sizeZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(56,189,248,0.24)", z.label);
    for (const z of stage.gravZones) drawZone(ctx, z.x, z.y, z.w, z.h, z.targetGrav === -1 ? "rgba(244,114,182,0.28)" : "rgba(74,222,128,0.24)", z.targetGrav === -1 ? "UP^" : "DNv");
    for (const z of stage.ruleZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(249,115,22,0.28)", z.forbidDir === "LEFT" ? "NO<" : "NO>");

    // Moving rails & saw tracks
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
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

    // Platforms with distinct accessible patterns (solid brick, cracked stair, hollow fake, dashed blue vanish)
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
      if (p.disappear) {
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
        // Crack pattern (distinct for colorblind clarity)
        ctx.beginPath();
        ctx.moveTo(bx + p.w * 0.3, by + 4); ctx.lineTo(bx + p.w * 0.36, by + p.h * 0.55); ctx.lineTo(bx + p.w * 0.28, by + p.h);
        ctx.moveTo(bx + p.w * 0.68, by + 4); ctx.lineTo(bx + p.w * 0.62, by + p.h * 0.6); ctx.lineTo(bx + p.w * 0.72, by + p.h);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.state === "cracking" ? "#fb7185" : (p.isGround ? stage.tier.ground : "#92400e");
        ctx.fillRect(bx, by, p.w, p.h);
        ctx.fillStyle = stage.tier.groundTop;
        ctx.fillRect(bx, by, p.w, 4);
        // Subtle solid brick seams
        ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
        ctx.lineWidth = 1;
        for (let sx = bx + 28; sx < bx + p.w - 8; sx += 28) {
          ctx.beginPath();
          ctx.moveTo(sx, by + 4);
          ctx.lineTo(sx, by + p.h);
          ctx.stroke();
        }
        if (p.fakeFloor && p.state === "solid") {
          ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
          ctx.beginPath();
          ctx.moveTo(bx + p.w * 0.46, by + 4);
          ctx.lineTo(bx + p.w * 0.53, by + p.h * 0.52);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Pushable Crates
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

    // Buttons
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

    // Hidden Spikes
    for (const sp of stage.hiddenSpikes) {
      if (sp.rise <= 0.05) {
        ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
        ctx.fillRect(sp.x + 2, sp.y - 2, sp.w - 4, 2);
        continue;
      }
      const sh = sp.h * sp.rise;
      ctx.fillStyle = "#f43f5e";
      const tw = sp.w / 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(sp.x + i * tw, sp.y);
        ctx.lineTo(sp.x + i * tw + tw / 2, sp.y - sh);
        ctx.lineTo(sp.x + (i + 1) * tw, sp.y);
        ctx.closePath();
        ctx.fill();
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
      const done = stage.buttons.filter((b) => b.pressed).length;
      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 9px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(`LOCK ${done}/${stage.buttons.length}`, dx + d.w / 2, dy - 6);
    }

    // Portals
    for (const pt of stage.portals) {
      const ring = (cx, cy, c1, c2, lbl) => {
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
      ring(pt.entryX, pt.entryY, "#c084fc", "rgba(192,132,252,0.35)", "IN");
      ring(pt.exitX, pt.exitY, "#38bdf8", "rgba(56,189,248,0.35)", "OUT");
    }

    // Coin Bombs
    for (const b of stage.coinBombs) {
      if (b.state === "coin") {
        const bob = Math.sin(s.animTick * 0.1) * 3;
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
      } else if (b.state === "boom" && b.boomLife > 0) {
        const a = b.boomLife / 18;
        ctx.fillStyle = `rgba(249,115,22,${a * 0.65})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.blastR * (1 - a * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Spike Balls
    for (const sb of stage.spikeBalls) {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sb.anchorX, sb.anchorY);
      ctx.lineTo(sb.x, sb.y);
      ctx.stroke();
      ctx.save();
      ctx.translate(sb.x, sb.y);
      ctx.rotate(s.animTick * 0.14);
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

    // Air rings
    for (const r of s.airRings) {
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.life / 16})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Saws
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

    // Animated Player
    if (s.deathDelay === 0) {
      drawAnimatedPlayer(ctx, s, 0);
      if (stage.hasWrap && s.player.x < 0) drawAnimatedPlayer(ctx, s, W);
      if (stage.hasWrap && s.player.x + s.player.w > W) drawAnimatedPlayer(ctx, s, -W);
    }

    // Particles
    for (const pt of s.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Top-right clean Tier Badge inside canvas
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

    // Floating event messages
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

    // Victory / Welcome Happy Face / Side-Transition Warning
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
      ctx.fillText("You escaped THE BARBED CAGE by BRANDON!", W / 2 + 28, H / 2 + 8);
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
      const line = s.clearedSet[stage.idx] ? `Tricks: ${L.trickLine(stage.idx)}` : L.teaserFor(stage.idx);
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
    // revealMode: "full" (cleared), "teaser" (current/next), "locked" (fog-of-war)
    if (!canvas) return;
    const mg = canvas.getContext("2d");
    if (!mg) return;
    const L = TBC.levels;
    const st = L.buildStage(idx);
    const mw = canvas.width, mh = canvas.height;
    const sx = mw / L.W, sy = mh / L.H;

    mg.fillStyle = st.tier.skyTop;
    mg.fillRect(0, 0, mw, mh);

    if (revealMode === "locked") {
      // Fog-of-war barbed lock screen
      mg.strokeStyle = "rgba(148, 163, 184, 0.2)";
      for (let x = 20; x < mw; x += 26) {
        mg.beginPath();
        mg.moveTo(x, 0); mg.lineTo(x, mh);
        mg.stroke();
      }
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

    if (st.hasWrap) {
      mg.fillStyle = "rgba(56,189,248,0.8)";
      mg.fillRect(0, L.CEIL_Y * sy, 3, mh - L.CEIL_Y * sy);
      mg.fillStyle = "rgba(192,132,252,0.8)";
      mg.fillRect(mw - 3, L.CEIL_Y * sy, 3, mh - L.CEIL_Y * sy);
    }

    for (const p of st.plats) {
      if (revealMode === "teaser" && p.fakeFloor) mg.fillStyle = st.tier.ground; // Don't spoil fake floor!
      else if (p.disappear) mg.fillStyle = "#0284c7";
      else if (p.fakeFloor) mg.fillStyle = "#f97316";
      else if (p.breakable) mg.fillStyle = "#d97706";
      else mg.fillStyle = st.tier.ground;
      mg.fillRect(p.x * sx, p.y * sy, Math.max(2, p.w * sx), Math.max(2, p.h * sy));
    }

    mg.fillStyle = "#fde68a";
    for (const pb of st.pushBlocks) mg.fillRect(pb.x * sx, pb.y * sy, Math.max(4, pb.w * sx), Math.max(4, pb.h * sy));
    mg.fillStyle = "#ef4444";
    for (const b of st.buttons) mg.fillRect(b.x * sx, b.y * sy, Math.max(6, b.w * sx), Math.max(3, b.h * sy));

    if (revealMode === "full") {
      mg.fillStyle = "#fb7185";
      for (const sp of st.hiddenSpikes) mg.fillRect(sp.x * sx, (sp.y - 6) * sy, Math.max(6, sp.w * sx), 3);
      mg.fillStyle = "rgba(239,68,68,0.7)";
      for (const fd of st.fakeDoors) mg.fillRect(fd.x * sx, fd.y * sy, Math.max(5, fd.w * sx), Math.max(8, fd.h * sy));
    }

    const d = st.door;
    mg.fillStyle = st.buttons.length ? "#94a3b8" : "#fffdf5";
    mg.fillRect(d.x * sx, d.y * sy, Math.max(6, d.w * sx), Math.max(10, d.h * sy));

    mg.fillStyle = "#f43f5e";
    for (const h of st.haz) {
      mg.beginPath();
      mg.arc(h.x * sx, h.y * sy, Math.max(3, h.r * sx), 0, Math.PI * 2);
      mg.fill();
    }

    mg.fillStyle = "#4ade80";
    mg.beginPath();
    mg.arc((st.spawn.x + L.BASE_W / 2) * sx, (st.spawn.y + L.BASE_H / 2) * sy, 4.5, 0, Math.PI * 2);
    mg.fill();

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

  TBC.render = { drawGame, drawMiniPreview };
})();