(() => {
  "use strict";
  const TBC = (window.TBC = window.TBC || {});
  const PLAY_URL = "https://brandon7-j.github.io/the-barbed-cage/";

  const mqNarrow = window.matchMedia("(max-width: 47.99rem)");
  const mqShortLand = window.matchMedia("(max-height: 32.5rem) and (orientation: landscape)");

  let drawerOpen = false;
  let devOpen = false;
  let devPausedRun = false;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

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
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 2400);
  }

  function shareScore() {
    const s = TBC.engine.getState();
    const lvl = s.levelIdx + 1;
    const text = `I reached Level ${lvl}/${TBC.levels.TOTAL_LEVELS} (Score: ${s.score}, Deaths: ${s.deathsCount}) on THE BARBED CAGE by BRANDON! Try beating it on your phone: ${PLAY_URL}`;
    if (navigator.share) {
      navigator.share({ title: "THE BARBED CAGE by BRANDON", text, url: PLAY_URL }).catch(() => {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Scorecard copied! Opening WhatsApp...")).catch(() => {});
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  function renderScores() {
    const tbody = $("scoresBody");
    if (!tbody) return;
    const rows = TBC.storage.loadScores();
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5">No winners yet. Be the first to escape!</td></tr>';
      return;
    }
    tbody.innerHTML = "";
    rows.slice(0, 10).forEach((row, i) => {
      const tr = document.createElement("tr");
      [String(i + 1), String(row.name), String(row.score), String(row.deaths), `${Number(row.time || 0).toFixed(1)}s`].forEach((val) => {
        const td = document.createElement("td");
        td.textContent = val;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function nodePosOf(idx) {
    const row = Math.floor(idx / 5);
    const c = idx % 5;
    return { row, col: row % 2 === 0 ? c : (4 - c) };
  }

  function buildMapNodes() {
    const wrap = $("mapNodes");
    if (!wrap || wrap.children.length) return;
    const L = TBC.levels;
    for (let i = 0; i < L.TOTAL_LEVELS; i++) {
      const pos = nodePosOf(i);
      const t = L.tierOf(i + 1);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-node tier-${t.label.toLowerCase()}`;
      btn.dataset.idx = String(i);
      btn.style.gridRowStart = String(pos.row + 1);
      btn.style.gridColumnStart = String(pos.col + 1);
      btn.innerHTML = `<span class="n-num">${i + 1}</span><span class="n-tag"></span>`;
      btn.addEventListener("click", () => TBC.engine.setMapSelected(i));
      wrap.appendChild(btn);
    }
  }

  function renderMap() {
    const s = TBC.engine.getState();
    const L = TBC.levels;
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
      subEl.textContent = "Timer paused. Click any node to inspect cleared plans or check upcoming tiers.";
      nextBtn.textContent = `RESUME LEVEL ${s.levelIdx + 1}`;
    }

    $("mapStats").textContent = `Score: ${s.score}  |  Deaths: ${s.deathsCount}  |  Time: ${s.elapsedSec.toFixed(1)}s`;

    const svg = $("mapSvg");
    const lines = [];
    for (let i = 0; i < L.TOTAL_LEVELS - 1; i++) {
      const a = nodePosOf(i), b = nodePosOf(i + 1);
      const x1 = a.col * 100 + 50, y1 = a.row * 70 + 35;
      const x2 = b.col * 100 + 50, y2 = b.row * 70 + 35;
      const clearedEdge = i < (s.won ? L.TOTAL_LEVELS : s.maxUnlocked);
      const nextEdge = (s.mapMode === "clear" && i === s.clearedLvlNum - 1);
      const stroke = clearedEdge ? "#22c55e" : (nextEdge ? "#38bdf8" : "#334155");
      const dash = (!clearedEdge && !nextEdge) ? ' stroke-dasharray="6 6"' : "";
      lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${nextEdge ? 6 : 5}" stroke-linecap="round"${dash} />`);
    }
    svg.innerHTML = lines.join("");

    document.querySelectorAll("#mapNodes .map-node").forEach((btn) => {
      const i = parseInt(btn.dataset.idx, 10);
      const tag = btn.querySelector(".n-tag");
      const isCleared = !!s.clearedSet[i] || s.won;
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
    const isSelCleared = !!s.clearedSet[sel] || s.won;
    const isSelUnlocked = sel <= s.maxUnlocked;
    const revealMode = isSelCleared ? "full" : (isSelUnlocked ? "teaser" : "locked");

    $("inspLevelTitle").textContent = `Level ${sel + 1}/${L.TOTAL_LEVELS}`;
    const tb = $("inspTierBadge");
    tb.textContent = tier.upper;
    tb.style.color = tier.color; tb.style.background = tier.bg; tb.style.borderColor = tier.border;

    const stEl = $("inspStatus");
    if (s.mapMode === "clear" && sel === s.pendingNextIdx) { stEl.textContent = "UP NEXT"; stEl.style.color = "#38bdf8"; }
    else if (s.mapMode === "browse" && sel === s.levelIdx) { stEl.textContent = "CURRENT"; stEl.style.color = "#fde047"; }
    else if (isSelCleared) { stEl.textContent = "CLEARED"; stEl.style.color = "#4ade80"; }
    else { stEl.textContent = `LOCKED (CLEAR ${sel})`; stEl.style.color = "#94a3b8"; }

    const tricksDiv = $("inspTricks");
    if (revealMode === "full") {
      const pair = L.LEVEL_TRICKS[sel];
      tricksDiv.innerHTML = [0, 1].map((k) => `<div class="trick-chip"><b>Trick ${k + 1}: ${L.TRICK_NAMES[pair[k]]}</b><span>${L.TRICK_TIPS[pair[k]]}.</span></div>`).join("");
    } else if (revealMode === "teaser") {
      tricksDiv.innerHTML = `<div class="trick-chip"><b>Active Stage Intel (No Spoilers)</b><span>${L.teaserFor(sel)}</span></div><div class="trick-chip"><b>Clear to Reveal</b><span>Finish Level ${sel + 1} to unlock exact trap details on the map.</span></div>`;
    } else {
      tricksDiv.innerHTML = `<div class="trick-chip"><b>Classified Blueprint</b><span>Clear Level ${sel} first to unlock this stage's terrain and trap intel.</span></div>`;
    }

    $("mapPrevBtn").disabled = (sel <= 0);
    $("mapBrowseNextBtn").disabled = (sel >= L.TOTAL_LEVELS - 1);
    TBC.render.drawMiniPreview($("mapMiniCanvas"), sel, revealMode);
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

    const drawer = $("tbcDrawer");
    const menuBtn = $("tbcMenuBtn");
    const compact = mqNarrow.matches || mqShortLand.matches;
    if (drawer && menuBtn) {
      if (!compact) {
        drawerOpen = false;
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        setInert(drawer, false);
      } else {
        drawer.classList.toggle("is-open", drawerOpen);
        menuBtn.setAttribute("aria-expanded", String(drawerOpen));
        setInert(drawer, !drawerOpen);
      }
    }
  }

  function syncUI() {
    const s = TBC.engine.getState();
    const L = TBC.levels;
    const cur = s.levelIdx + 1;
    const tier = L.tierOf(cur);

    $("lvl").textContent = `Lvl ${cur}/${L.TOTAL_LEVELS} (${tier.label})`;
    $("points").textContent = `Score: ${s.score}`;
    $("deaths").textContent = `Deaths: ${s.deathsCount}`;
    $("timer").textContent = `${s.elapsedSec.toFixed(1)}s`;

    // Crisp HTML status chips
    $("chipJumps").textContent = `JUMPS ${s.jumpsLeft}/2`;
    const fChip = $("chipFails");
    fChip.textContent = `FAILS ${s.levelFails}/${L.MAX_FAILS}`;
    fChip.className = "chip" + (s.levelFails >= L.MAX_FAILS ? " danger" : (s.levelFails >= 4 ? " warn" : ""));

    const flags = [];
    if (s.controlInverted) flags.push('<span class="chip flip">KEYS FLIPPED</span>');
    if (s.gravDir === -1) flags.push('<span class="chip grav">GRAV: UP</span>');
    if (s.playerScale < 0.9) flags.push('<span class="chip size">SIZE: TINY</span>');
    if (s.playerScale > 1.1) flags.push('<span class="chip size">SIZE: GIANT</span>');
    if (s.stage && s.stage.hasWrap) flags.push('<span class="chip wrap">WRAP ON</span>');
    if (s.stage && s.stage.buttons.length) {
      const done = s.stage.buttons.filter((b) => b.pressed).length;
      flags.push(`<span class="chip ${done === s.stage.buttons.length ? "ok" : "danger"}">BTN ${done}/${s.stage.buttons.length}</span>`);
    }
    if (s.ruleForbidDir) flags.push(`<span class="chip rule">${s.ruleForbidDir === "LEFT" ? "NO LEFT ->" : "<- NO RIGHT"}</span>`);
    $("chipFlags").innerHTML = flags.join("");

    const warnEl = $("warn");
    warnEl.textContent = s.warningTimer > 0 ? L.watchOutFor(cur, !!s.clearedSet[s.levelIdx]) : "";

    // Button labels & mode classes
    document.body.classList.toggle("theater-mode", !!s.theaterOn);
    document.body.classList.toggle("reduced-motion", !!s.reducedMotion);
    $("muteSfxBtn").textContent = `Sound: ${TBC.sfx.isSfx() ? "ON" : "OFF"}`;
    $("muteMusicBtn").textContent = `Music: ${TBC.sfx.isMusic() ? "ON" : "OFF"}`;
    $("motionBtn").textContent = `Shake: ${s.reducedMotion ? "OFF" : "ON"}`;
    $("theaterBtn").textContent = `Theater: ${s.theaterOn ? "ON" : "OFF"}`;
    $("pauseBtn").textContent = s.paused ? "Resume" : "Pause";

    // Overlays + inert accessibility isolation
    const startOv = $("startOverlay");
    const pauseOv = $("pauseOverlay");
    const mapOv = $("levelMapOverlay");
    const saveBox = $("saveBox");

    const showStart = !s.started;
    const showPause = s.started && s.paused && !s.mapOpen && !s.won && !devOpen;
    const showMap = s.mapOpen;
    const showSave = s.won && !s.mapOpen;

    startOv.style.display = showStart ? "flex" : "none";
    pauseOv.style.display = showPause ? "flex" : "none";
    mapOv.style.display = showMap ? "flex" : "none";
    saveBox.style.display = showSave ? "flex" : "none";

    const hasProgress = s.maxUnlocked > 0 || s.score > 0 || s.deathsCount > 0;
    $("startGameBtn").textContent = hasProgress ? `CONTINUE (LEVEL ${cur})` : "START GAME";
    $("startNewRunBtn").style.display = hasProgress ? "inline-flex" : "none";
    if (s.activeUsername && !$("startUsername").value) $("startUsername").value = s.activeUsername;
    if (s.activeUsername && !$("playerName").value) $("playerName").value = s.activeUsername;

    const devOv = $('devOverlay');
    const showDev = devOpen && !showStart && !showMap;
    if (devOv) { devOv.style.display = showDev ? 'flex' : 'none'; setInert(devOv, !showDev); }
    const anyModal = showStart || showPause || showMap || showDev;
    setInert($("gameShell"), anyModal);
    setInert(startOv, !showStart);
    setInert(pauseOv, !showPause);
    setInert(mapOv, !showMap);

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
    const closeDrawer = () => { drawerOpen = false; syncViewportLayout(); };

    $("tbcMenuBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      drawerOpen = !drawerOpen;
      syncViewportLayout();
    });
    document.addEventListener("click", (e) => {
      if (drawerOpen && !$("tbcDrawer").contains(e.target) && e.target !== $("tbcMenuBtn")) closeDrawer();
    });

    $("pauseBtn").addEventListener("click", () => { closeDrawer(); TBC.engine.togglePause(); });
    $("mapBtn").addEventListener("click", () => {
      closeDrawer();
      const s = TBC.engine.getState();
      if (s.started || s.won) TBC.engine.openMap(s.won ? "victory" : "browse", s.levelIdx);
    });
    $("restartBtn").addEventListener("click", () => { closeDrawer(); TBC.engine.restartLevel(); });
    $("homeBtn").addEventListener("click", () => { closeDrawer(); TBC.engine.goHome(); });
    $("newRunBtn").addEventListener("click", () => { closeDrawer(); TBC.engine.newRun(false); });
    $("muteSfxBtn").addEventListener("click", () => TBC.engine.toggleSfx());
    $("muteMusicBtn").addEventListener("click", () => TBC.engine.toggleMusic());
    $("motionBtn").addEventListener("click", () => TBC.engine.toggleMotion());
    $("theaterBtn").addEventListener("click", () => TBC.engine.toggleTheater());
    $("fullscreenBtn").addEventListener("click", () => { closeDrawer(); toggleFullscreen(); });
    $("shareBtn").addEventListener("click", () => { closeDrawer(); shareScore(); });
    const closeDevModal = () => {
      if (!devOpen) return;
      devOpen = false;
      if (devPausedRun) { devPausedRun = false; TBC.engine.togglePause(); }
      else syncUI();
    };
    if ($("devBtn")) {
      $("devBtn").addEventListener("click", () => {
        closeDrawer();
        const st = TBC.engine.getState();
        devPausedRun = !!(st.started && !st.paused && !st.won && !st.mapOpen);
        devOpen = true;
        if (devPausedRun) TBC.engine.togglePause();
        else syncUI();
      });
    }
    if ($("devCloseBtn")) $("devCloseBtn").addEventListener("click", closeDevModal);
    if ($("devOverlay")) {
      $("devOverlay").addEventListener("click", (e) => { if (e.target === $("devOverlay")) closeDevModal(); });
    }

    document.addEventListener("fullscreenchange", () => {
      $("fullscreenBtn").textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
    });

    // Start card
    const tryStart = () => {
      const val = $("startUsername").value.trim();
      if (!val) { $("startUsernameMessage").textContent = "Please enter your name to start."; return; }
      $("startUsernameMessage").textContent = "";
      TBC.engine.startOrContinue(val);
    };
    $("startGameBtn").addEventListener("click", tryStart);
    $("startUsername").addEventListener("keydown", (e) => { if (e.key === "Enter") tryStart(); });
    $("startNewRunBtn").addEventListener("click", () => {
      const val = $("startUsername").value.trim() || "Player";
      if (TBC.engine.newRun(false)) TBC.engine.startOrContinue(val);
    });

    // Pause card
    $("resumeBtn").addEventListener("click", () => TBC.engine.togglePause());
    $("pauseMapBtn").addEventListener("click", () => { const s = TBC.engine.getState(); TBC.engine.openMap("browse", s.levelIdx); });
    $("pauseRestartBtn").addEventListener("click", () => TBC.engine.restartLevel());
    $("pauseHomeBtn").addEventListener("click", () => TBC.engine.goHome());

    // Campaign map buttons
    $("mapPrevBtn").addEventListener("click", () => TBC.engine.setMapSelected(TBC.engine.getState().mapSelectedIdx - 1));
    $("mapBrowseNextBtn").addEventListener("click", () => TBC.engine.setMapSelected(TBC.engine.getState().mapSelectedIdx + 1));
    $("mapHomeBtn").addEventListener("click", () => TBC.engine.goHome());
    $("mapShareBtn").addEventListener("click", shareScore);
    $("mapNextBtn").addEventListener("click", () => TBC.engine.proceedFromMap());

    // Victory save & share
    $("saveBtn").addEventListener("click", () => {
      TBC.engine.saveVictoryScore($("playerName").value);
      $("saveBox").style.display = "none";
    });
    $("victoryShareBtn").addEventListener("click", shareScore);

    // Touch controls
    const bindHold = (id, down, up) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener("contextmenu", (e) => e.preventDefault());
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); TBC.sfx.unlock(); down(); });
      el.addEventListener("pointerup", up);
      el.addEventListener("pointerleave", up);
      el.addEventListener("pointercancel", up);
    };
    bindHold("left", () => TBC.engine.setKey("left", true), () => TBC.engine.setKey("left", false));
    bindHold("right", () => TBC.engine.setKey("right", true), () => TBC.engine.setKey("right", false));
    bindHold("jump", () => TBC.engine.requestJump(), () => {});

    // Keyboard controls + modal focus trap
    window.addEventListener("keydown", (e) => {
      const s = TBC.engine.getState();
      if (document.activeElement && document.activeElement.tagName === "INPUT") return;
      if (e.code === "KeyF" && !e.repeat) { toggleFullscreen(); return; }
      if (e.code === "KeyT" && !e.repeat) { TBC.engine.toggleTheater(); return; }
      if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) {
        if (devOpen) { closeDevModal(); return; } if (drawerOpen) { closeDrawer(); return; }
        if (s.mapOpen && s.mapMode === "browse") { TBC.engine.proceedFromMap(); return; }
        if (s.started && !s.mapOpen && !s.won) { TBC.engine.togglePause(); return; }
      }
      if (s.mapOpen) {
        if (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); TBC.engine.setMapSelected(s.mapSelectedIdx + 1); }
        else if (e.code === "ArrowLeft" || e.code === "KeyA") { e.preventDefault(); TBC.engine.setMapSelected(s.mapSelectedIdx - 1); }
        else if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); TBC.engine.setMapSelected(s.mapSelectedIdx + 5); }
        else if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); TBC.engine.setMapSelected(s.mapSelectedIdx - 5); }
        else if ((e.code === "Enter" || e.code === "Space") && !e.repeat) { e.preventDefault(); TBC.engine.proceedFromMap(); }
        return;
      }
      if (!s.started || s.paused) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") TBC.engine.setKey("left", true);
      if (e.code === "ArrowRight" || e.code === "KeyD") TBC.engine.setKey("right", true);
      if ((e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) {
        e.preventDefault();
        TBC.engine.requestJump();
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") TBC.engine.setKey("left", false);
      if (e.code === "ArrowRight" || e.code === "KeyD") TBC.engine.setKey("right", false);
    });

    window.addEventListener("resize", syncViewportLayout);
    window.addEventListener("orientationchange", () => setTimeout(syncViewportLayout, 120));
    if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewportLayout);
    if (mqNarrow.addEventListener) mqNarrow.addEventListener("change", syncViewportLayout);
    if (mqShortLand.addEventListener) mqShortLand.addEventListener("change", syncViewportLayout);
  }

  TBC.ui = { syncUI, renderScores, showToast };

  bindEvents();
  renderScores();
  TBC.engine.init();
  syncViewportLayout();
  syncUI();
})();