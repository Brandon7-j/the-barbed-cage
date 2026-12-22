import { sfx } from "./sfx.js?v=1797936707";
import { storage } from "./storage.js?v=1797936707";
import { levels as L } from "./levels.js?v=1797936707";
import { render } from "./render.js?v=1797936707";
import { engine } from "./engine.js?v=1797936707";

const PLAY_URL = "https://brandon7-j.github.io/the-barbed-cage/";
const SVG_NS = "http://www.w3.org/2000/svg";
const mqShortLand = window.matchMedia("(max-height: 32.5rem) and (orientation: landscape)");

let drawerOpen = false;
let toastTimer = null;

const $ = (id) => document.getElementById(id);

function guardFraming() {
  if (window.top === window.self) return false;
  const wrap = document.createElement("div");
  wrap.className = "frame-block";
  const h = document.createElement("h2");
  h.textContent = "THE BARBED CAGE";
  const p = document.createElement("p");
  p.textContent = "Playing inside third-party embedded frames is disabled.";
  const a = document.createElement("a");
  a.href = PLAY_URL;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.className = "primary-btn";
  a.textContent = "Open Game Directly";
  wrap.append(h, p, a);
  document.body.replaceChildren(wrap);
  return true;
}

function setInert(el, hidden) {
  if (!el) return;
  if (hidden) {
    if (el.contains(document.activeElement)) { try { document.activeElement.blur(); } catch (_) {} }
    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
  } else {
    el.removeAttribute("inert");
    el.removeAttribute("aria-hidden");
  }
}

function showToast(msg) {
  const el = $("toastPop");
  if (!el) return;
  el.textContent = msg;
  el.style.display = "block";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = "none"; }, 2600);
}

function shareScore() {
  const s = engine.getSnapshot();
  const lvl = s.levelIdx + 1;
  const text = `I reached Level ${lvl}/${L.TOTAL_LEVELS} (Score: ${s.score}/100, Deaths: ${s.deathsCount}) on THE BARBED CAGE by Brandon Odeny! Try beating it: ${PLAY_URL}`;
  if (navigator.share) {
    navigator.share({ title: "THE BARBED CAGE", text, url: PLAY_URL }).catch(() => {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("Scorecard copied! Opening WhatsApp...")).catch(() => {});
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

function renderScores() {
  const tbody = $("scoresBody");
  if (!tbody) return;
  const rows = storage.loadScores();
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = "No winners yet. Be the first!";
    tr.appendChild(td);
    tbody.replaceChildren(tr);
    return;
  }
  const frag = document.createDocumentFragment();
  rows.slice(0, 10).forEach((row, i) => {
    const tr = document.createElement("tr");
    [String(i + 1), String(row.name), `${row.score}/100`, String(row.deaths)].forEach((val) => {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    });
    frag.appendChild(tr);
  });
  tbody.replaceChildren(frag);
}

function nodePosOf(idx) {
  const row = Math.floor(idx / 5);
  const c = idx % 5;
  return { row, col: row % 2 === 0 ? c : (4 - c) };
}

function buildMapNodes() {
  const wrap = $("mapNodes");
  if (!wrap || wrap.children.length) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < L.TOTAL_LEVELS; i++) {
    const pos = nodePosOf(i);
    const t = L.tierOf(i + 1);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `map-node tier-${t.label.toLowerCase()}`;
    btn.dataset.idx = String(i);
    btn.style.gridRowStart = String(pos.row + 1);
    btn.style.gridColumnStart = String(pos.col + 1);

    const numSpan = document.createElement("span");
    numSpan.className = "n-num";
    numSpan.textContent = String(i + 1);
    const tagSpan = document.createElement("span");
    tagSpan.className = "n-tag";
    btn.append(numSpan, tagSpan);

    btn.addEventListener("click", () => engine.setMapSelected(i));
    frag.appendChild(btn);
  }
  wrap.replaceChildren(frag);
}

function makeTrickChip(heading, body) {
  const box = document.createElement("div");
  box.className = "trick-chip";
  const b = document.createElement("b");
  b.textContent = heading;
  const sp = document.createElement("span");
  sp.textContent = body;
  box.append(b, sp);
  return box;
}

function renderMap() {
  const s = engine.getSnapshot();
  const clearedSet = new Set(s.clearedList);
  buildMapNodes();

  const titleEl = $("mapTitle"), subEl = $("mapSubtitle"), nextBtn = $("mapNextBtn");
  if (s.mapMode === "victory") {
    titleEl.textContent = "CONGRATULATIONS! ALL 30 LEVELS CLEARED!";
    subEl.textContent = s.lastClearBreakdown || "Browse your completed map, then finish to save your score.";
    nextBtn.textContent = "FINISH & SAVE SCORE";
  } else if (s.mapMode === "clear") {
    titleEl.textContent = `LEVEL ${s.clearedLvlNum} CLEARED!`;
    subEl.textContent = s.lastClearBreakdown || "Browse the campaign trail, then launch the next level.";
    nextBtn.textContent = `NEXT LEVEL (${s.pendingNextIdx + 1}/${L.TOTAL_LEVELS}) >`;
  } else {
    titleEl.textContent = "30-LEVEL CAMPAIGN MAP";
    subEl.textContent = "Click any node to inspect cleared plans or check upcoming tiers.";
    nextBtn.textContent = `RESUME LEVEL ${s.levelIdx + 1}`;
  }

  $("mapStats").textContent = `Score: ${s.score}/100  |  Deaths: ${s.deathsCount}`;

  const svg = $("mapSvg");
  const svgFrag = document.createDocumentFragment();
  for (let i = 0; i < L.TOTAL_LEVELS - 1; i++) {
    const a = nodePosOf(i), b = nodePosOf(i + 1);
    const clearedEdge = i < (s.won ? L.TOTAL_LEVELS : s.maxUnlocked);
    const nextEdge = (s.mapMode === "clear" && i === s.clearedLvlNum - 1);
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", String(a.col * 100 + 50));
    line.setAttribute("y1", String(a.row * 70 + 35));
    line.setAttribute("x2", String(b.col * 100 + 50));
    line.setAttribute("y2", String(b.row * 70 + 35));
    line.setAttribute("stroke", clearedEdge ? "#22c55e" : (nextEdge ? "#38bdf8" : "#334155"));
    line.setAttribute("stroke-width", nextEdge ? "6" : "5");
    line.setAttribute("stroke-linecap", "round");
    if (!clearedEdge && !nextEdge) line.setAttribute("stroke-dasharray", "6 6");
    svgFrag.appendChild(line);
  }
  svg.replaceChildren(svgFrag);

  document.querySelectorAll("#mapNodes .map-node").forEach((btn) => {
    const i = parseInt(btn.dataset.idx, 10);
    const tag = btn.querySelector(".n-tag");
    const isCleared = clearedSet.has(i) || s.won;
    const isNext = (s.mapMode === "clear" && i === s.pendingNextIdx);
    const isCurrent = (s.mapMode === "browse" && i === s.levelIdx);
    const isUnlocked = i <= s.maxUnlocked;

    btn.classList.toggle("is-cleared", isCleared);
    btn.classList.toggle("is-next", isNext);
    btn.classList.toggle("is-current", isCurrent);
    btn.classList.toggle("is-locked", !isUnlocked && !isCleared && !isNext);
    btn.classList.toggle("is-selected", i === s.mapSelectedIdx);

    tag.textContent = isNext ? "NEXT" : (isCurrent ? "NOW" : (isCleared ? "DONE" : "LOCK"));
  });

  const sel = s.mapSelectedIdx;
  const tier = L.tierOf(sel + 1);
  const isSelCleared = clearedSet.has(sel) || s.won;
  const isSelUnlocked = sel <= s.maxUnlocked;
  const revealMode = isSelCleared ? "full" : (isSelUnlocked ? "teaser" : "locked");

  $("inspLevelTitle").textContent = `Level ${sel + 1}/${L.TOTAL_LEVELS}`;
  const tb = $("inspTierBadge");
  tb.textContent = tier.upper;
  tb.style.color = tier.color;
  tb.style.background = tier.bg;
  tb.style.borderColor = tier.border;

  const stEl = $("inspStatus");
  if (s.mapMode === "clear" && sel === s.pendingNextIdx) { stEl.textContent = "UP NEXT"; stEl.style.color = "#38bdf8"; }
  else if (s.mapMode === "browse" && sel === s.levelIdx) { stEl.textContent = "CURRENT"; stEl.style.color = "#fde047"; }
  else if (isSelCleared) { stEl.textContent = "CLEARED"; stEl.style.color = "#4ade80"; }
  else { stEl.textContent = `LOCKED (CLEAR ${sel})`; stEl.style.color = "#94a3b8"; }

  const tricksDiv = $("inspTricks");
  const tFrag = document.createDocumentFragment();
  if (revealMode === "full") {
    const info = L.getRevealedTricks(sel, true) || [];
    info.forEach((tr, k) => tFrag.appendChild(makeTrickChip(`Trick ${k + 1}: ${tr.name}`, `${tr.tip}.`)));
  } else if (revealMode === "teaser") {
    tFrag.appendChild(makeTrickChip("Active Stage Intel", L.teaserFor(sel)));
    tFrag.appendChild(makeTrickChip("Clear to Reveal", `Finish Level ${sel + 1} to unlock full trap intel.`));
  } else {
    tFrag.appendChild(makeTrickChip("Classified Blueprint", `Clear Level ${sel} first to unlock this stage.`));
  }
  tricksDiv.replaceChildren(tFrag);

  $("mapPrevBtn").disabled = (sel <= 0);
  $("mapBrowseNextBtn").disabled = (sel >= L.TOTAL_LEVELS - 1);
  render.drawMiniPreview($("mapMiniCanvas"), sel, revealMode);
}

function syncDrawer() {
  const drawer = $("tbcDrawer");
  const menuBtn = $("tbcMenuBtn");
  if (!drawer || !menuBtn) return;
  drawer.classList.toggle("is-open", drawerOpen);
  menuBtn.setAttribute("aria-expanded", String(drawerOpen));
  setInert(drawer, !drawerOpen);
}

function syncViewportLayout() {
  const ae = document.activeElement;
  if (!(ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA"))) {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    if (h && Number.isFinite(h)) document.documentElement.style.setProperty("--vvh", `${Math.round(h)}px`);
  }

  const controls = $("touchControls");
  const stageEl = $("theaterStage");
  if (controls && stageEl && stageEl.parentNode) {
    if (mqShortLand.matches) {
      if (controls.parentElement !== stageEl) stageEl.appendChild(controls);
      controls.classList.add("is-overlay");
    } else {
      if (controls.parentElement === stageEl) stageEl.parentNode.insertBefore(controls, stageEl.nextSibling);
      controls.classList.remove("is-overlay");
    }
  }
  syncDrawer();
}

function makeChip(cls, text) {
  const sp = document.createElement("span");
  sp.className = "chip " + cls;
  sp.textContent = text;
  return sp;
}

function syncUI() {
  const s = engine.getSnapshot();
  const cur = s.levelIdx + 1;
  const tier = L.tierOf(cur);

  $("lvl").textContent = `Level ${cur}/${L.TOTAL_LEVELS} (${tier.label})`;
  $("points").textContent = `Score: ${s.score}/100`;
  $("deaths").textContent = `Deaths: ${s.deathsCount}`;
  $("chipJumps").textContent = `Jumps: ${s.jumpsLeft}/${s.maxJumps || 2}`;

  const fChip = $("chipFails");
  fChip.textContent = `Fails: ${s.levelFails}/${L.MAX_FAILS}`;
  fChip.className = "chip" + (s.levelFails >= L.MAX_FAILS ? " danger" : (s.levelFails >= 4 ? " warn" : ""));

  const flagFrag = document.createDocumentFragment();
  if (s.controlInverted) flagFrag.appendChild(makeChip("flip", "KEYS FLIPPED")); if (s.gravDir === -1) flagFrag.appendChild(makeChip("grav", "GRAV: UP")); if (s.jetpack) flagFrag.appendChild(makeChip("size", `JET ${s.jetFuel}%`)); if (s.autoRunner) flagFrag.appendChild(makeChip("warn", "AUTO-RUN")); if (s.hasClone) flagFrag.appendChild(makeChip("size", "CLONE")); if (s.hasChaser) flagFrag.appendChild(makeChip("danger", "CHASER")); if (s.roleReversal) flagFrag.appendChild(makeChip(s.roleFlipped ? "ok" : "danger", s.roleFlipped ? "DOOR SAFE" : "MIMIC DOOR")); if (s.maxJumps === 1) flagFrag.appendChild(makeChip("rule", "1 JUMP"));
  if (s.playerScale < 0.9) flagFrag.appendChild(makeChip("size", "SIZE: TINY"));
  if (s.playerScale > 1.1) flagFrag.appendChild(makeChip("size", "SIZE: GIANT"));
  if (s.hasWrap) flagFrag.appendChild(makeChip("wrap", "WRAP ON"));
  if (s.btnTotal > 0) {
    flagFrag.appendChild(makeChip(s.btnPressed === s.btnTotal ? "ok" : "danger", `BTN ${s.btnPressed}/${s.btnTotal}`));
  }
  if (s.ruleForbidDir) {
    flagFrag.appendChild(makeChip("rule", s.ruleForbidDir === "LEFT" ? "NO LEFT ->" : "<- NO RIGHT"));
  }
  $("chipFlags").replaceChildren(flagFrag);

  document.body.classList.toggle("theater-mode", !!s.theaterOn);
  document.body.classList.toggle("reduced-motion", !!s.reducedMotion);
  $("muteSfxBtn").textContent = `Sound: ${sfx.isSfx() ? "ON" : "OFF"}`;
  $("muteMusicBtn").textContent = `Music: ${sfx.isMusic() ? "ON" : "OFF"}`;
  $("motionBtn").textContent = `Shake: ${s.reducedMotion ? "OFF" : "ON"}`;
  $("theaterBtn").textContent = `Theater: ${s.theaterOn ? "ON" : "OFF"}`;
  $("pauseBtn").textContent = s.paused ? "Resume" : "Pause";

  const startOv = $("startOverlay");
  const pauseOv = $("pauseOverlay");
  const mapOv = $("levelMapOverlay");
  const saveOv = $("saveOverlay");

  const showStart = !s.started;
  const showPause = s.started && s.paused && !s.mapOpen && !s.won;
  const showMap = s.mapOpen;
  const showSave = s.won && s.saveOpen && !s.mapOpen;

  startOv.style.display = showStart ? "flex" : "none";
  pauseOv.style.display = showPause ? "flex" : "none";
  mapOv.style.display = showMap ? "flex" : "none";
  saveOv.style.display = showSave ? "flex" : "none";

  const hasProgress = s.maxUnlocked > 0 || s.score > 0 || s.deathsCount > 0;
  $("startGameBtn").textContent = hasProgress ? `CONTINUE (LEVEL ${cur})` : "START GAME";
  $("startNewRunBtn").classList.toggle("is-hidden", !hasProgress);
  if (s.activeUsername && !$("startUsername").value) $("startUsername").value = s.activeUsername;
  if (s.activeUsername && !$("playerName").value) $("playerName").value = s.activeUsername;

  const anyModal = showStart || showPause || showMap || showSave;
  setInert($("gameShell"), anyModal);
  setInert(startOv, !showStart);
  setInert(pauseOv, !showPause);
  setInert(mapOv, !showMap);
  setInert(saveOv, !showSave);

  if (showMap) renderMap();
}

function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (_) {}
}

function bindEvents() {
  const closeDrawer = () => { drawerOpen = false; syncDrawer(); };

  $("tbcMenuBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    drawerOpen = !drawerOpen;
    syncDrawer();
  });
  document.addEventListener("click", (e) => {
    if (drawerOpen && !$("tbcDrawer").contains(e.target) && e.target !== $("tbcMenuBtn")) closeDrawer();
  });

  $("pauseBtn").addEventListener("click", () => { closeDrawer(); engine.togglePause(); });
  $("mapBtn").addEventListener("click", () => {
    closeDrawer();
    const s = engine.getSnapshot();
    if (s.started || s.won) engine.openMap(s.won ? "victory" : "browse", s.levelIdx);
  });
  $("restartBtn").addEventListener("click", () => { closeDrawer(); engine.restartLevel(); });
  $("homeBtn").addEventListener("click", () => { closeDrawer(); engine.goHome(); });
  $("newRunBtn").addEventListener("click", () => { closeDrawer(); engine.newRun(false); });
  $("muteSfxBtn").addEventListener("click", () => engine.toggleSfx());
  $("muteMusicBtn").addEventListener("click", () => engine.toggleMusic());
  $("motionBtn").addEventListener("click", () => engine.toggleMotion());
  $("theaterBtn").addEventListener("click", () => engine.toggleTheater());
  $("fullscreenBtn").addEventListener("click", () => { closeDrawer(); toggleFullscreen(); });
  $("shareBtn").addEventListener("click", () => { closeDrawer(); shareScore(); });

  document.addEventListener("fullscreenchange", () => {
    $("fullscreenBtn").textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
  });

  const tryStart = () => {
    const val = $("startUsername").value.trim();
    if (!val) { $("startUsernameMessage").textContent = "Please enter your username to start."; return; }
    $("startUsernameMessage").textContent = "";
    engine.startOrContinue(val);
  };
  $("startGameBtn").addEventListener("click", tryStart);
  $("startUsername").addEventListener("keydown", (e) => { if (e.key === "Enter") tryStart(); });
  $("startNewRunBtn").addEventListener("click", () => {
    const val = $("startUsername").value.trim() || "Player";
    if (engine.newRun(false)) engine.startOrContinue(val);
  });

  $("resumeBtn").addEventListener("click", () => engine.togglePause());
  $("pauseMapBtn").addEventListener("click", () => { const s = engine.getSnapshot(); engine.openMap("browse", s.levelIdx); });
  $("pauseRestartBtn").addEventListener("click", () => engine.restartLevel());
  $("pauseHomeBtn").addEventListener("click", () => engine.goHome());

  $("mapPrevBtn").addEventListener("click", () => engine.setMapSelected(engine.getSnapshot().mapSelectedIdx - 1));
  $("mapBrowseNextBtn").addEventListener("click", () => engine.setMapSelected(engine.getSnapshot().mapSelectedIdx + 1));
  $("mapHomeBtn").addEventListener("click", () => engine.goHome());
  $("mapShareBtn").addEventListener("click", shareScore);
  $("mapNextBtn").addEventListener("click", () => engine.proceedFromMap());

  $("saveBtn").addEventListener("click", () => engine.saveVictoryScore($("playerName").value));
  $("victoryShareBtn").addEventListener("click", shareScore);
  $("saveCloseBtn").addEventListener("click", () => engine.closeSaveModal());

  const bindHold = (id, down, up) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); sfx.unlock(); down(); });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("pointercancel", up);
  };
  bindHold("left", () => engine.setKey("left", true), () => engine.setKey("left", false));
  bindHold("right", () => engine.setKey("right", true), () => engine.setKey("right", false));
  bindHold("jump", () => { engine.setJumpHeld(true); engine.requestJump(); }, () => engine.setJumpHeld(false));

  window.addEventListener("keydown", (e) => {
    const s = engine.getSnapshot();
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (e.code === "KeyF" && !e.repeat) { toggleFullscreen(); return; }
    if (e.code === "KeyT" && !e.repeat) { engine.toggleTheater(); return; }
    if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) {
      if (drawerOpen) { closeDrawer(); return; }
      if (s.saveOpen) { engine.closeSaveModal(); return; }
      if (s.mapOpen && s.mapMode === "browse") { engine.proceedFromMap(); return; }
      if (s.started && !s.mapOpen && !s.won) { engine.togglePause(); return; }
    }
    if (s.mapOpen) {
      if (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); engine.setMapSelected(s.mapSelectedIdx + 1); }
      else if (e.code === "ArrowLeft" || e.code === "KeyA") { e.preventDefault(); engine.setMapSelected(s.mapSelectedIdx - 1); }
      else if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); engine.setMapSelected(s.mapSelectedIdx + 5); }
      else if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); engine.setMapSelected(s.mapSelectedIdx - 5); }
      else if ((e.code === "Enter" || e.code === "Space") && !e.repeat) { e.preventDefault(); engine.proceedFromMap(); }
      return;
    }
    if (!s.started || s.paused) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") engine.setKey("left", true);
    if (e.code === "ArrowRight" || e.code === "KeyD") engine.setKey("right", true);
    const isJumpKey = (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight"); if (isJumpKey) e.preventDefault(); if (isJumpKey && !e.repeat) {
      e.preventDefault();
      engine.setJumpHeld(true); engine.requestJump();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") engine.setKey("left", false);
    if (e.code === "ArrowRight" || e.code === "KeyD") engine.setKey("right", false); if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") engine.setJumpHeld(false);
  });

  window.addEventListener("resize", syncViewportLayout);
  window.addEventListener("orientationchange", () => setTimeout(syncViewportLayout, 120));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewportLayout);
  if (mqShortLand.addEventListener) mqShortLand.addEventListener("change", syncViewportLayout);
}

if (!guardFraming()) {
  bindEvents();
  renderScores();
  engine.init({ onSync: syncUI, onScores: renderScores, onToast: showToast });
  syncViewportLayout();
  syncUI();
}