import { levels as L } from "./levels.js?v=1797936707";

function drawHappyFace(ctx, cx, cy, r, tick) {
  const y = cy + Math.sin(tick * 0.14) * 3, wink = (tick % 44) < 12;
  ctx.save(); ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(244,63,94,0.45)";
  ctx.beginPath(); ctx.arc(cx - r * 0.48, y + r * 0.18, r * 0.16, 0, Math.PI * 2); ctx.arc(cx + r * 0.48, y + r * 0.18, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(cx - r * 0.34, y - r * 0.18, r * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2.4;
  if (wink) { ctx.beginPath(); ctx.arc(cx + r * 0.34, y - r * 0.12, r * 0.16, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(cx + r * 0.34, y - r * 0.18, r * 0.13, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(cx, y + r * 0.06, r * 0.46, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore();
}

function drawBackdrop(ctx, st, px, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, st.tier.skyTop); g.addColorStop(1, st.tier.skyBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sh = ((px || 0) * 0.06) % 64; ctx.fillStyle = st.tier.barCol;
  for (let x = -64; x < W + 64; x += 64) ctx.fillRect(Math.round(x - sh), 0, 5, H);
  ctx.strokeStyle = st.tier.wireCol; ctx.lineWidth = 1.4;
  const ws = ((px || 0) * 0.12) % 80;
  [52, 92].forEach((wy, i) => {
    ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(W, wy + (i === 0 ? 6 : -6)); ctx.stroke();
    for (let bx = -40; bx < W + 40; bx += 40) { const x = bx - ws + i * 18; ctx.beginPath(); ctx.moveTo(x - 4, wy - 5); ctx.lineTo(x + 4, wy + 5); ctx.moveTo(x + 4, wy - 5); ctx.lineTo(x - 4, wy + 5); ctx.stroke(); }
  });
}

function drawZone(ctx, x, y, w, h, col, lbl) {
  ctx.save(); ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.setLineDash([4, 4]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  ctx.fillStyle = "#f8fafc"; ctx.font = "bold 10px system-ui"; ctx.textAlign = "center"; ctx.fillText(lbl, x + w / 2, y + h / 2 + 4); ctx.restore();
}

function drawSpikes(ctx, x, y, w, h, dir, col) {
  ctx.fillStyle = col || "#f43f5e";
  const n = Math.max(2, Math.round((dir === "LEFT" ? h : w) / 14));
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    if (dir === "DOWN") { const tw = w / n; ctx.moveTo(x + i * tw, y); ctx.lineTo(x + i * tw + tw / 2, y + h); ctx.lineTo(x + (i + 1) * tw, y); }
    else if (dir === "LEFT") { const th = h / n; ctx.moveTo(x, y + i * th); ctx.lineTo(x - w, y + i * th + th / 2); ctx.lineTo(x, y + (i + 1) * th); }
    else { const tw = w / n; ctx.moveTo(x + i * tw, y + h); ctx.lineTo(x + i * tw + tw / 2, y); ctx.lineTo(x + (i + 1) * tw, y + h); }
    ctx.closePath(); ctx.fill();
  }
}

function drawSaw(ctx, x, y, r, a, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 16; i++) { const rad = i % 2 === 0 ? r : r * 0.52, ang = (i * Math.PI) / 8; if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad); else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function drawPlayer(ctx, s, isClone) {
  const p = isClone ? s.clone : s.player; if (!p) return;
  const cx = p.x + p.w / 2, footY = s.gravDir === 1 ? p.y + p.h : p.y, pw = p.w, ph = p.h;
  const swing = p.grounded && Math.abs(p.vx) > 0.2 ? Math.sin(s.animTick * 0.42) * 3.5 : 0;
  ctx.save(); ctx.translate(cx, footY); ctx.scale(isClone ? 1 : s.squashX, (isClone ? 1 : s.squashY) * s.gravDir); ctx.translate(-pw / 2, -ph);
  if (s.stage && s.stage.jetpack && !isClone) {
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(-5, ph * 0.36, 6, ph * 0.36);
    if (s.jumpHeld && s.jetFuel > 0) { ctx.fillStyle = (s.animTick % 4 < 2) ? "#facc15" : "#f97316"; ctx.beginPath(); ctx.moveTo(-4, ph * 0.72); ctx.lineTo(0, ph * 0.72); ctx.lineTo(-2, ph * 0.72 + 10 + (s.animTick % 5)); ctx.closePath(); ctx.fill(); }
  }
  ctx.fillStyle = isClone ? "#bae6fd" : "#e2e8f0";
  ctx.fillRect(pw * 0.2, ph * 0.72 + Math.max(0, swing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, swing * 0.4));
  ctx.fillRect(pw * 0.57, ph * 0.72 + Math.max(0, -swing * 0.4), pw * 0.23, ph * 0.28 - Math.max(0, -swing * 0.4));
  ctx.fillStyle = isClone ? "#0ea5e9" : "#f43f5e"; ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.38);
  ctx.fillStyle = isClone ? "#7dd3fc" : "#fda4af"; ctx.fillRect(pw * 0.14, ph * 0.36, pw * 0.72, ph * 0.08);
  ctx.fillStyle = isClone ? "#e0f2fe" : "#fde68a"; ctx.beginPath(); ctx.arc(pw * 0.5, ph * 0.2, pw * 0.29, 0, Math.PI * 2); ctx.fill();
  const es = (s.facing || 1) * pw * 0.09; ctx.fillStyle = "#0f172a";
  if ((s.animTick % 140) < 5) ctx.fillRect(pw * 0.34 + es, ph * 0.19, pw * 0.32, 1.5);
  else { ctx.fillRect(pw * 0.36 + es, ph * 0.16, 2.3, 3); ctx.fillRect(pw * 0.56 + es, ph * 0.16, 2.3, 3); }
  ctx.restore();
  if (isClone) { ctx.fillStyle = "#7dd3fc"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("CLONE", cx, p.y - 5); return; }
  if (s.stage && s.stage.jetpack) {
    const bw = 28, bx = cx - 14, by = p.y - 11;
    ctx.fillStyle = "#0f172a"; ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
    ctx.fillStyle = s.jetFuel < 25 ? "#ef4444" : "#38bdf8"; ctx.fillRect(bx, by, Math.round((bw * s.jetFuel) / 100), 5);
  }
  const b = [];
  if (s.controlInverted) b.push("<->");
  if (s.gravDir === -1) b.push("UP");
  if (s.ruleForbidDir === "LEFT") b.push("NO<");
  if (b.length) {
    const txt = b.join(" "), fy = s.gravDir === 1 ? p.y - 10 : p.y + p.h + 15;
    ctx.save(); ctx.font = "bold 10px system-ui"; const tw = Math.ceil(ctx.measureText(txt).width) + 10;
    ctx.fillStyle = "rgba(15,23,42,0.88)"; ctx.strokeStyle = s.controlInverted ? "#e879f9" : "#facc15"; ctx.lineWidth = 1.2;
    ctx.fillRect(cx - tw / 2, fy - 10, tw, 14); ctx.strokeRect(cx - tw / 2, fy - 10, tw, 14);
    ctx.fillStyle = s.controlInverted ? "#f5d0fe" : "#fef08a"; ctx.textAlign = "center"; ctx.fillText(txt, cx, fy); ctx.restore();
  }
}

function drawGlitch(ctx, s, W, H) {
  const t = s.animTick; ctx.save(); ctx.fillStyle = "rgba(2,6,23,0.78)"; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 3 === 0 ? "rgba(244,63,94,0.34)" : (i % 3 === 1 ? "rgba(56,189,248,0.34)" : "rgba(250,204,21,0.24)"); ctx.fillRect(0, (t * 29 + i * 37) % H, W, 6 + ((i * 7) % 16)); }
  const jx = ((t * 13) % 7) - 3, jy = ((t * 17) % 5) - 2;
  ctx.fillStyle = "rgba(30,58,138,0.9)"; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 2; ctx.fillRect(190 + jx, 82 + jy, 420, 118); ctx.strokeRect(190 + jx, 82 + jy, 420, 118);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px monospace"; ctx.textAlign = "left"; ctx.fillText(":(  FATAL_CAGE_ERROR 0x00028", 210 + jx, 114 + jy);
  ctx.font = "12px monospace"; ctx.fillStyle = "#bae6fd"; ctx.fillText("DISPLAY_DRIVER_STOPPED - REBOOTING...", 210 + jx, 142 + jy);
  ctx.fillStyle = "#fde047"; ctx.fillText("KEEP JUMPING! TRAPS ARE STILL LIVE!", 210 + jx, 172 + jy);
  const p = s.player, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  ctx.strokeStyle = "rgba(56,189,248,0.88)"; ctx.lineWidth = 1.6; ctx.strokeRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
  ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12); ctx.stroke(); ctx.restore();
}

function drawGame(ctx, s) {
  const W = L.W, H = L.H, st = s.stage; if (!st) return;
  drawBackdrop(ctx, st, s.player.x, W, H);

  ctx.save();
  if (s.camZoom > 1.005 || Math.abs(s.camPanX) > 0.5 || Math.abs(s.camPanY) > 0.5) {
    const fx = Math.max(W * 0.25, Math.min(W * 0.75, s.player.x + s.player.w / 2));
    const fy = Math.max(H * 0.3, Math.min(H * 0.7, s.player.y + s.player.h / 2));
    ctx.translate(W / 2 + s.camPanX, H / 2 + s.camPanY); ctx.scale(s.camZoom, s.camZoom); ctx.translate(-fx, -fy);
  }
  if (s.screenShake > 0 && !s.reducedMotion) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);

  const pit = ctx.createLinearGradient(0, H - 22, 0, H); pit.addColorStop(0, "rgba(244,63,94,0)"); pit.addColorStop(1, "rgba(244,63,94,0.38)");
  ctx.fillStyle = pit; ctx.fillRect(0, H - 22, W, 22);

  for (const z of st.flipZones) drawZone(ctx, z.x, z.y, z.w, z.h, z.fired ? "rgba(192,132,252,0.14)" : "rgba(192,132,252,0.34)", "FLIP");
  for (const z of st.sizeZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(56,189,248,0.24)", z.label);
  for (const z of st.gravZones) { if (z.subtle) { ctx.fillStyle = "rgba(244,114,182,0.08)"; ctx.fillRect(z.x, z.y, z.w, z.h); } else drawZone(ctx, z.x, z.y, z.w, z.h, z.targetGrav === -1 ? "rgba(244,114,182,0.28)" : "rgba(74,222,128,0.24)", z.targetGrav === -1 ? "UP^" : "DNv"); }
  for (const z of st.ruleZones) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(249,115,22,0.28)", "NO<");
  for (const z of st.glitchZones) if (!z.fired) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(34,211,238,0.14)", "ERR");
  for (const z of st.camZones) if (!z.fired) drawZone(ctx, z.x, z.y, z.w, z.h, "rgba(250,204,21,0.12)", "CAM");

  for (const p of st.plats) {
    if (p.hiddenUntilBtn || (p.disappear && p.gone)) {
      ctx.save(); ctx.strokeStyle = "rgba(56,189,248,0.35)"; ctx.setLineDash([4, 5]); ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2); ctx.restore(); continue;
    }
    if (p.state === "ghost") {
      if (p.ghostAlpha > 0.04) {
        ctx.save(); ctx.globalAlpha = p.ghostAlpha; ctx.strokeStyle = "#fb7185"; ctx.setLineDash([4, 4]);
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        ctx.fillStyle = "#fecaca"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center";
        ctx.fillText("FAKE", p.x + p.w / 2, p.y + 15); ctx.restore();
      }
      continue;
    }
    if (p.state === "broken" && (p.y > H + 40 || p.y + p.h < -40)) continue;
    const bx = p.x + (p.state === "cracking" ? ((p.timer % 4 < 2) ? -3 : 3) : 0), by = p.y;
    ctx.save(); if (p.state === "broken") ctx.globalAlpha = 0.55;
    if (p.icy) { ctx.fillStyle = p.state === "cracking" ? "#fb7185" : "#0ea5e9"; ctx.fillRect(bx, by, p.w, p.h); ctx.fillStyle = "#e0f2fe"; ctx.fillRect(bx, by, p.w, 6); }
    else if (p.shrinkRate) { const r = p.w / Math.max(1, p.origW); ctx.fillStyle = r < 0.45 ? "#ef4444" : "#7c3aed"; ctx.fillRect(bx, by, p.w, p.h); ctx.fillStyle = r < 0.45 ? "#fecaca" : "#c4b5fd"; ctx.fillRect(bx, by, p.w, 4); }
    else if (p.disappear) { const fl = p.warnBlink && (s.animTick % 8 < 4); ctx.fillStyle = fl ? "#f8fafc" : "#0284c7"; ctx.fillRect(bx, by, p.w, p.h); ctx.fillStyle = fl ? "#fde047" : "#7dd3fc"; ctx.fillRect(bx, by, p.w, 4); }
    else if (p.breakable) { ctx.fillStyle = p.state === "cracking" ? "#ef4444" : (p.stairDir === "V" ? "#ea580c" : "#d97706"); ctx.fillRect(bx, by, p.w, p.h); ctx.fillStyle = p.state === "cracking" ? "#fecaca" : "#fde68a"; ctx.fillRect(bx, by, p.w, 4); ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(bx + 1, by + 1, p.w - 2, p.h - 2); }
    else { ctx.fillStyle = p.state === "cracking" ? "#fb7185" : (p.isGround ? st.tier.ground : "#92400e"); ctx.fillRect(bx, by, p.w, p.h); ctx.fillStyle = st.tier.groundTop; ctx.fillRect(bx, by, p.w, 4); }
    ctx.restore();
  }

  for (const sw of st.shiftWalls) {
    ctx.fillStyle = sw.triggered ? "#7c2d12" : "#334155"; ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
    ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 2; ctx.strokeRect(sw.x + 1, sw.y + 1, sw.w - 2, sw.h - 2);
  }
  for (const cp of st.fakeCheckpoints) {
    if (!cp.visible) continue;
    const wave = Math.sin(s.animTick * 0.16) * 2.5;
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(cp.x + 3, cp.y, 3, cp.h);
    ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.moveTo(cp.x + 6, cp.y + 2); ctx.lineTo(cp.x + 22, cp.y + 8 + wave); ctx.lineTo(cp.x + 6, cp.y + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#86efac"; ctx.font = "bold 8px system-ui"; ctx.textAlign = "center"; ctx.fillText("SAVE", cp.x + 11, cp.y - 3);
  }
  for (const cs of st.chasingSpikes) {
    drawSpikes(ctx, cs.x, cs.y - cs.h, cs.w, cs.h, "UP", "#e879f9");
    ctx.fillStyle = "#1e1b4b"; ctx.fillRect(cs.x, cs.y - 4, cs.w, 4);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(cs.x + 8, cs.y - 8, 3, 3); ctx.fillRect(cs.x + cs.w - 11, cs.y - 8, 3, 3);
  }
  for (const sp of st.staticSpikes) drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h, sp.dir, "#f43f5e");
  for (const fh of st.fakeHazards) {
    const real = !!(st.roleReversal && s.roleFlipped && fh.flipOnRole);
    if (fh.revealed && !real) continue;
    ctx.save(); if (!real) ctx.globalAlpha = 0.86;
    if (fh.kind === "saw") drawSaw(ctx, fh.x, fh.y, fh.r, fh.a, real ? "#f43f5e" : "#fb7185");
    else drawSpikes(ctx, fh.x, fh.y, fh.w, fh.h, fh.dir || "UP", real ? "#ef4444" : "#fb7185");
    ctx.restore();
  }
  if (st.roleSwitch && !st.roleSwitch.triggered) {
    const rs = st.roleSwitch; drawSpikes(ctx, rs.x, rs.y, rs.w, rs.h, "UP", "#22c55e");
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("SAFE?", rs.x + rs.w / 2, rs.y - 4);
  }
  for (const sp of st.springs) {
    const ty = sp.y - (sp.bounceAnim > 0 ? 8 : 0);
    ctx.fillStyle = "#334155"; ctx.fillRect(sp.x, sp.y + sp.h - 4, sp.w, 4);
    ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(sp.x + 6, sp.y + sp.h - 4); ctx.lineTo(sp.x + sp.w - 6, ty + 5); ctx.lineTo(sp.x + 6, ty + 2); ctx.stroke();
    ctx.fillStyle = "#22c55e"; ctx.fillRect(sp.x - 2, ty, sp.w + 4, 5);
  }
  for (const c of st.crushers) {
    const sx = c.state === "warn" ? ((s.animTick % 4 < 2) ? -3 : 3) : 0;
    ctx.fillStyle = "#475569";
    if (c.dir === "UP") ctx.fillRect(c.x + c.w / 2 - 4, c.y + c.h, 8, Math.max(0, H - (c.y + c.h)));
    else ctx.fillRect(c.x + c.w / 2 - 4, 0, 8, c.y);
    ctx.fillStyle = c.state === "slam" || c.state === "warn" ? "#991b1b" : "#334155"; ctx.fillRect(c.x + sx, c.y, c.w, c.h);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.strokeRect(c.x + sx + 1, c.y + 1, c.w - 2, c.h - 2);
    if (c.dir === "UP") drawSpikes(ctx, c.x + sx, c.y - 8, c.w, 8, "UP", "#cbd5e1");
    else drawSpikes(ctx, c.x + sx, c.y + c.h, c.w, 8, "DOWN", "#cbd5e1");
  }
  for (const pb of st.pushBlocks) { if (pb.respawnTimer > 0) continue; ctx.fillStyle = "#b45309"; ctx.fillRect(pb.x, pb.y, pb.w, pb.h); ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2; ctx.strokeRect(pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2); }
  for (const b of st.buttons) {
    const bh = b.pressed ? 5 : b.h, by = b.y + (b.h - bh);
    ctx.fillStyle = "#334155"; ctx.fillRect(b.x - 3, b.y + b.h - 3, b.w + 6, 4);
    ctx.fillStyle = b.pressed ? "#22c55e" : "#ef4444"; ctx.fillRect(b.x, by, b.w, bh);
    ctx.fillStyle = "#f8fafc"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText(b.pressed ? "ON" : b.label, b.x + b.w / 2, by - 4);
  }
  for (const sp of st.hiddenSpikes) {
    if (sp.rise <= 0.05) {
      if (sp.invisible) continue;
      ctx.fillStyle = "rgba(244,63,94,0.35)";
      if (sp.dir === "LEFT") ctx.fillRect(sp.x - 2, sp.y + 2, 2, sp.h - 4); else if (sp.dir === "DOWN") ctx.fillRect(sp.x + 2, sp.y, sp.w - 4, 2); else ctx.fillRect(sp.x + 2, sp.y - 2, sp.w - 4, 2);
      continue;
    }
    if (sp.dir === "LEFT") drawSpikes(ctx, sp.x, sp.y, sp.w * sp.rise, sp.h, "LEFT", "#f43f5e");
    else if (sp.dir === "DOWN") drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h * sp.rise, "DOWN", "#f43f5e");
    else drawSpikes(ctx, sp.x, sp.y - sp.h * sp.rise, sp.w, sp.h * sp.rise, "UP", "#f43f5e");
  }
  for (const fd of st.fakeDoors) {
    if (fd.popped) { ctx.fillStyle = "rgba(239,68,68,0.35)"; ctx.fillRect(fd.x, fd.y, fd.w, fd.h); ctx.fillStyle = "#fecaca"; ctx.font = "bold 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("FAKE", fd.x + fd.w / 2, fd.y + 28); }
    else { ctx.fillStyle = "#18181b"; ctx.fillRect(fd.x - 3, fd.y - 3, fd.w + 6, fd.h + 3); ctx.fillStyle = "#fef2f2"; ctx.fillRect(fd.x, fd.y, fd.w, fd.h); }
  }
  if (st.cloneDoor) { const cd = st.cloneDoor; ctx.fillStyle = "#082f49"; ctx.fillRect(cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 3); ctx.fillStyle = "#bae6fd"; ctx.fillRect(cd.x, cd.y, cd.w, cd.h); }
  if (st.roleReversal && st.mimicDoor && !st.mimicDoor.tamed) {
    const md = st.mimicDoor; ctx.fillStyle = "#450a0a"; ctx.fillRect(md.x - 3, md.y - 3, md.w + 6, md.h + 3); ctx.fillStyle = "#dc2626"; ctx.fillRect(md.x, md.y, md.w, md.h);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(md.x + 6, md.y + 12, 7, 5); ctx.fillRect(md.x + 21, md.y + 12, 7, 5);
    ctx.fillStyle = "#fff"; for (let tx = md.x + 5; tx < md.x + md.w - 6; tx += 7) ctx.fillRect(tx, md.y + 30, 4, 6);
    ctx.fillStyle = "#fecaca"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("RUN!", md.x + md.w / 2, md.y - 6);
  } else {
    const d = st.door, dx = Math.round(d.x), dy = Math.round(d.y), locked = st.buttons.some((b) => !b.pressed);
    ctx.fillStyle = "#09090b"; ctx.fillRect(dx - 3, dy - 3, d.w + 6, d.h + 3); ctx.fillStyle = locked ? "#64748b" : "#fffdf5"; ctx.fillRect(dx, dy, d.w, d.h);
    if (locked) { ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(dx + 8, dy); ctx.lineTo(dx + 8, dy + d.h); ctx.moveTo(dx + 17, dy); ctx.lineTo(dx + 17, dy + d.h); ctx.moveTo(dx + 26, dy); ctx.lineTo(dx + 26, dy + d.h); ctx.stroke(); }
  }
  for (const pt of st.portals) {
    const ring = (cx, cy, c1, c2, lbl) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(pt.angle); ctx.strokeStyle = c1; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, pt.r, 0, Math.PI * 1.5); ctx.stroke(); ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(0, 0, pt.r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.restore(); ctx.fillStyle = "#f8fafc"; ctx.font = "bold 9px system-ui"; ctx.textAlign = "center"; ctx.fillText(lbl, cx, cy + 3); };
    ring(pt.entryX, pt.entryY, "#c084fc", "rgba(192,132,252,0.35)", "IN"); ring(pt.exitX, pt.exitY, "#38bdf8", "rgba(56,189,248,0.35)", "OUT");
  }
  for (const b of st.coinBombs) {
    if (b.state === "coin") {
      if (b.style === "bomb") {
        ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#facc15"; ctx.beginPath(); ctx.moveTo(b.x, b.y - b.r); ctx.lineTo(b.x + 5, b.y - b.r - 6); ctx.stroke();
        ctx.fillStyle = (s.animTick % 6 < 3) ? "#f97316" : "#fef08a"; ctx.beginPath(); ctx.arc(b.x + 5, b.y - b.r - 6, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        const bob = Math.sin(s.animTick * 0.1) * 3; ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(b.x, b.y + bob, b.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (b.state === "armed") { ctx.fillStyle = (b.timer % 6 < 3) ? "#ef4444" : "#1f2937"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2); ctx.fill(); }
    else if (b.state === "boom" && b.boomLife > 0) { ctx.fillStyle = `rgba(249,115,22,${(b.boomLife / 18) * 0.65})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.blastR, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const sb of st.spikeBalls) { ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sb.anchorX, sb.anchorY); ctx.lineTo(sb.x, sb.y); ctx.stroke(); drawSaw(ctx, sb.x, sb.y, sb.r + 1, s.animTick * 0.14, "#f43f5e"); }
  for (const r of s.airRings) { ctx.save(); ctx.strokeStyle = `rgba(56,189,248,${r.life / 16})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  for (const h of st.haz) drawSaw(ctx, h.x, h.y, h.r, h.a, "#f43f5e");
  for (const aw of st.accelSaws) if (aw.respawnTimer <= 0) drawSaw(ctx, aw.x, aw.y, aw.r, aw.a, aw.state === "active" ? "#ef4444" : "#f59e0b");
  for (const ch of st.chasers) { drawSaw(ctx, ch.x, ch.y, ch.r, ch.a, "#a855f7"); ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(ch.x + 4, ch.y - 3, 2.6, 0, Math.PI * 2); ctx.fill(); }
  if (s.deathDelay === 0) { drawPlayer(ctx, s, false); if (s.clone) drawPlayer(ctx, s, true); }
  for (const pt of s.particles) { ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.restore();

  if (s.flashTimer > 0 && !s.reducedMotion) { ctx.fillStyle = `rgba(250,204,21,${(s.flashTimer / 18) * 0.35})`; ctx.fillRect(0, 0, W, H); }
  if (s.glitchTimer > 0 && s.deathDelay === 0 && !s.won && !s.mapOpen) drawGlitch(ctx, s, W, H);

  let modeLabel = "", modeCol = "#fde047";
  if (st.autoRunner) modeLabel = ">>> AUTO-RUN";
  else if (st.jetpack) { modeLabel = `JETPACK ${Math.round(s.jetFuel)}%`; modeCol = "#38bdf8"; }
  else if (st.maxJumps === 1) { modeLabel = "1 JUMP ONLY"; modeCol = "#fb923c"; }
  else if (st.roleReversal) { modeLabel = s.roleFlipped ? "DOOR IS SAFE!" : "ESCAPE THE DOOR!"; modeCol = s.roleFlipped ? "#4ade80" : "#fb7185"; }
  if (modeLabel) { ctx.fillStyle = "rgba(15,23,42,0.84)"; ctx.fillRect(10, 7, 134, 20); ctx.fillStyle = modeCol; ctx.font = "bold 11px system-ui"; ctx.textAlign = "left"; ctx.fillText(modeLabel, 17, 21); }

  const bt = st.tier.upper; ctx.font = "bold 12px system-ui"; const bw = Math.max(72, Math.ceil(ctx.measureText(bt).width) + 18), bx = W - 12 - bw;
  ctx.fillStyle = st.tier.bg; ctx.strokeStyle = st.tier.border; ctx.lineWidth = 1.5; ctx.fillRect(bx, 7, bw, 22); ctx.strokeRect(bx, 7, bw, 22);
  ctx.fillStyle = st.tier.color; ctx.textAlign = "center"; ctx.fillText(bt, bx + bw / 2, 22);
  ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 13px system-ui"; ctx.textAlign = "right"; ctx.fillText(`LVL ${st.lvl}/${L.TOTAL_LEVELS}`, bx - 10, 23);

  if (s.deathDelay > 0 && s.deathBanner) { ctx.textAlign = "center"; ctx.fillStyle = "#fef08a"; ctx.font = "bold 18px system-ui"; ctx.fillText(s.deathBanner, W / 2, H / 2); }
  else if (s.doorToast > 0 && s.doorToastText) { ctx.textAlign = "center"; ctx.fillStyle = s.doorToastText.startsWith("6 FAILS") ? "#fb7185" : "#fde047"; ctx.font = "bold 15px system-ui"; ctx.fillText(s.doorToastText, W / 2, 56); }

  if (s.won && !s.mapOpen) {
    ctx.fillStyle = "rgba(9,13,28,0.9)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#064e3b"; ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3; ctx.fillRect(W / 2 - 265, H / 2 - 78, 530, 156); ctx.strokeRect(W / 2 - 265, H / 2 - 78, 530, 156);
    drawHappyFace(ctx, W / 2 - 190, H / 2, 34, s.animTick);
    ctx.textAlign = "center"; ctx.fillStyle = "#fef08a"; ctx.font = "bold 20px system-ui"; ctx.fillText("YOU WIN! CONGRATULATIONS!", W / 2 + 28, H / 2 - 24);
    ctx.fillStyle = "#ecfdf5"; ctx.font = "bold 14px system-ui"; ctx.fillText("You conquered all 30 levels of THE BARBED CAGE!", W / 2 + 28, H / 2 + 8);
    ctx.fillStyle = "#a7f3d0"; ctx.font = "13px system-ui"; ctx.fillText(`Final Score: ${s.score}/100  |  Deaths: ${s.deathsCount}`, W / 2 + 28, H / 2 + 38);
  } else if (!s.mapOpen && !s.paused && s.openFaceTimer > 0) {
    const w2 = 540, x2 = Math.round((W - w2) / 2);
    ctx.fillStyle = "rgba(6,78,59,0.94)"; ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.fillRect(x2, 36, w2, 70); ctx.strokeRect(x2, 36, w2, 70);
    drawHappyFace(ctx, x2 + 44, 71, 22, s.animTick);
    ctx.textAlign = "left"; ctx.fillStyle = "#fef08a"; ctx.font = "bold 14px system-ui"; ctx.fillText(`WELCOME TO LEVEL ${st.lvl}/${L.TOTAL_LEVELS} (${st.tier.label})!`, x2 + 82, 63);
    ctx.fillStyle = "#d1fae5"; ctx.font = "12px system-ui"; ctx.fillText((s.clearedSet[st.idx] ? `Tricks: ${L.trickLine(st.idx, true)}` : L.teaserFor(st.idx)).slice(0, 68), x2 + 82, 84);
  } else if (!s.mapOpen && !s.paused && s.warningTimer > 0) {
    const w2 = 590, x2 = Math.round((W - w2) / 2);
    ctx.fillStyle = "rgba(15,23,42,0.94)"; ctx.strokeStyle = st.tier.border; ctx.lineWidth = 2; ctx.fillRect(x2, 36, w2, 44); ctx.strokeRect(x2, 36, w2, 44);
    ctx.textAlign = "center"; ctx.fillStyle = st.tier.color; ctx.font = "bold 12px system-ui"; ctx.fillText(L.watchOutFor(st.lvl, !!s.clearedSet[st.idx]), W / 2, 62);
  }
}

function drawMiniPreview(canvas, idx, revealMode) {
  if (!canvas) return;
  const mg = canvas.getContext("2d"); if (!mg) return;
  const st = L.buildStage(idx), mw = canvas.width, mh = canvas.height, sx = mw / L.W, sy = mh / L.H;
  mg.fillStyle = st.tier.skyTop; mg.fillRect(0, 0, mw, mh);
  if (revealMode === "locked") {
    mg.strokeStyle = "rgba(148,163,184,0.2)"; for (let x = 20; x < mw; x += 26) { mg.beginPath(); mg.moveTo(x, 0); mg.lineTo(x, mh); mg.stroke(); }
    mg.fillStyle = "rgba(2,6,23,0.72)"; mg.fillRect(0, 0, mw, mh);
    mg.textAlign = "center"; mg.fillStyle = st.tier.color; mg.font = "bold 13px system-ui"; mg.fillText(`LEVEL ${idx + 1} LOCKED`, mw / 2, mh / 2 - 6);
    mg.fillStyle = "#94a3b8"; mg.font = "11px system-ui"; mg.fillText(`Clear Level ${idx} to reveal blueprint`, mw / 2, mh / 2 + 14);
    mg.strokeStyle = st.tier.border; mg.lineWidth = 1.5; mg.strokeRect(0.75, 0.75, mw - 1.5, mh - 1.5); return;
  }
  for (const p of st.plats) {
    if (p.hiddenUntilBtn) continue;
    mg.fillStyle = (revealMode === "teaser" && (p.fakeFloor || p.ghostFake)) ? st.tier.ground : (p.ghostFake ? "#fb7185" : (p.shrinkRate ? "#7c3aed" : (p.icy ? "#38bdf8" : (p.disappear ? "#0284c7" : (p.fakeFloor ? "#f97316" : (p.breakable ? "#d97706" : st.tier.ground))))));
    mg.fillRect(p.x * sx, p.y * sy, Math.max(2, p.w * sx), Math.max(2, p.h * sy));
  }
  mg.fillStyle = "#fb923c"; for (const sw of st.shiftWalls) mg.fillRect(sw.x * sx, sw.y * sy, Math.max(3, sw.w * sx), Math.max(4, sw.h * sy));
  mg.fillStyle = "#e879f9"; for (const cs of st.chasingSpikes) mg.fillRect(cs.x * sx, (cs.y - cs.h) * sy, Math.max(5, cs.w * sx), 4);
  mg.fillStyle = "#22c55e"; for (const sp of st.springs) mg.fillRect(sp.x * sx, sp.y * sy, Math.max(4, sp.w * sx), 3);
  mg.fillStyle = "#facc15"; for (const c of st.crushers) mg.fillRect(c.x * sx, c.y * sy, Math.max(5, c.w * sx), Math.max(4, c.h * sy));
  mg.fillStyle = st.roleReversal ? "#dc2626" : "#fffdf5"; mg.fillRect(st.door.x * sx, st.door.y * sy, Math.max(6, st.door.w * sx), Math.max(10, st.door.h * sy));
  mg.fillStyle = "#f43f5e"; for (const h of st.haz) { mg.beginPath(); mg.arc(h.x * sx, h.y * sy, Math.max(3, h.r * sx), 0, Math.PI * 2); mg.fill(); }
  for (const aw of st.accelSaws) { mg.beginPath(); mg.arc(aw.x * sx, aw.y * sy, Math.max(3, aw.r * sx), 0, Math.PI * 2); mg.fill(); }
  mg.fillStyle = "#4ade80"; mg.beginPath(); mg.arc((st.spawn.x + L.BASE_W / 2) * sx, (st.spawn.y + L.BASE_H / 2) * sy, 4.5, 0, Math.PI * 2); mg.fill();
  if (revealMode === "teaser") { mg.fillStyle = "rgba(15,23,42,0.72)"; mg.fillRect(6, 6, 118, 16); mg.fillStyle = "#fef08a"; mg.font = "bold 9px system-ui"; mg.textAlign = "left"; mg.fillText("TRAPS HIDDEN (PLAY!)", 12, 17); }
  mg.strokeStyle = st.tier.border; mg.lineWidth = 1.5; mg.strokeRect(0.75, 0.75, mw - 1.5, mh - 1.5);
}

export const render = Object.freeze({ drawGame, drawMiniPreview });