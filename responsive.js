(() => {
  "use strict";

  const BRAND_SVG = [
    '<svg class="tbc-brand-icon" viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">',
    '  <rect x="2" y="2" width="28" height="28" rx="6" fill="#0f172a" stroke="#f59e0b" stroke-width="2"></rect>',
    '  <path d="M9 5v22M16 5v22M23 5v22" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"></path>',
    '  <path d="M5 12l4-2 3 4 4-4 4 4 3-4 4 2" fill="none" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>',
    '  <path d="M5 20l4 2 3-4 4 4 4-4 3 4 4-2" fill="none" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>',
    '</svg>'
  ].join("");

  const mqNarrow = window.matchMedia("(max-width: 47.99rem)");
  const mqShortLand = window.matchMedia("(max-height: 32.5rem) and (orientation: landscape)");

  let drawer = null;
  let menuBtn = null;
  let drawerOpen = false;
  let controlsBar = null;
  let stageEl = null;

  function setInertState(el, isHidden) {
    if (!el) return;
    if (isHidden) {
      if (el.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    } else {
      el.removeAttribute("inert");
      el.removeAttribute("aria-hidden");
    }
  }

  function isCompactViewport() {
    return mqNarrow.matches || mqShortLand.matches;
  }

  function updateVisualViewportVar() {
    const ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA")) return;
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    if (h && Number.isFinite(h)) {
      document.documentElement.style.setProperty("--vvh", `${Math.round(h)}px`);
    }
  }

  function syncDrawerState() {
    if (!drawer || !menuBtn) return;
    if (!isCompactViewport()) {
      drawerOpen = false;
      drawer.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      setInertState(drawer, false);
    } else {
      drawer.classList.toggle("is-open", drawerOpen);
      menuBtn.setAttribute("aria-expanded", String(drawerOpen));
      setInertState(drawer, !drawerOpen);
    }
  }

  function syncControlsPlacement() {
    if (!controlsBar || !stageEl || !stageEl.parentNode) return;
    if (mqShortLand.matches) {
      if (controlsBar.parentElement !== stageEl) {
        stageEl.appendChild(controlsBar);
      }
      controlsBar.classList.add("is-overlay");
    } else {
      if (controlsBar.parentElement === stageEl) {
        stageEl.parentNode.insertBefore(controlsBar, stageEl.nextSibling);
      }
      controlsBar.classList.remove("is-overlay");
    }
  }

  function syncOverlayInert(el) {
    if (!el) return;
    const cs = window.getComputedStyle(el);
    const hidden = (cs.display === "none" || cs.visibility === "hidden");
    setInertState(el, hidden);
  }

  function observeOverlay(el) {
    if (!el || el.dataset.tbcObs === "1") return;
    el.dataset.tbcObs = "1";
    syncOverlayInert(el);
    const mo = new MutationObserver(() => syncOverlayInert(el));
    mo.observe(el, { attributes: true, attributeFilter: ["style", "class"] });
  }

  function setupResponsiveUI() {
    const canvas = document.getElementById("game");
    if (!canvas) return;

    stageEl = document.querySelector(".theater-stage") || canvas.parentElement;
    if (!stageEl || stageEl === document.body) {
      stageEl = document.createElement("div");
      stageEl.className = "theater-stage";
      canvas.parentNode.insertBefore(stageEl, canvas);
      stageEl.appendChild(canvas);
    }

    const leftBtn = document.getElementById("left");
    if (leftBtn && leftBtn.parentElement && leftBtn.parentElement !== document.body) {
      controlsBar = leftBtn.parentElement;
      controlsBar.classList.add("touch-controls-bar");
      controlsBar.querySelectorAll("button").forEach((b) => {
        b.addEventListener("contextmenu", (e) => e.preventDefault());
      });
    }

    // Add SVG mark inside startCard heading without disturbing layout
    const startCard = document.getElementById("startCard");
    if (startCard && !startCard.querySelector(".tbc-brand-icon")) {
      const startHeading = startCard.querySelector("h1, h2");
      if (startHeading) {
        const badge = document.createElement("div");
        badge.className = "tbc-start-brand";
        badge.innerHTML = BRAND_SVG;
        startCard.insertBefore(badge, startHeading);
      }
    }

    // Wrap top heading + HUD + collapsible button drawer inside a single fluid header
    if (!document.getElementById("tbcTopbar")) {
      const lvlEl = document.getElementById("lvl");
      const hudGroup = (lvlEl && lvlEl.parentElement !== document.body) ? lvlEl.parentElement : null;
      const sfxEl = document.getElementById("muteSfxBtn");
      const rawBtnParent = (sfxEl && sfxEl.parentElement !== document.body) ? sfxEl.parentElement : null;

      const topbar = document.createElement("header");
      topbar.id = "tbcTopbar";
      topbar.className = "tbc-topbar";

      const brand = document.createElement("div");
      brand.className = "tbc-brand";
      brand.innerHTML = BRAND_SVG;

      const outerHeading = Array.from(document.querySelectorAll("h1, h2")).find(
        (el) => !el.closest("#startOverlay") && !el.closest("#levelMapOverlay")
      );
      if (outerHeading) {
        outerHeading.classList.add("tbc-heading");
        brand.appendChild(outerHeading);
      } else {
        const titleSpan = document.createElement("span");
        titleSpan.className = "tbc-heading";
        titleSpan.textContent = "THE BARBED CAGE";
        brand.appendChild(titleSpan);
      }
      topbar.appendChild(brand);

      const warnEl = document.getElementById("warn");
      const anchor = hudGroup || warnEl || stageEl;
      anchor.parentNode.insertBefore(topbar, anchor);

      if (hudGroup) {
        hudGroup.classList.add("tbc-hud");
        // Separate buttons cleanly if HUD and buttons share the exact same parent
        const buttonsInHud = Array.from(hudGroup.querySelectorAll("button"));
        if (rawBtnParent === hudGroup && buttonsInHud.length > 0) {
          drawer = document.createElement("div");
          drawer.id = "tbcDrawer";
          drawer.className = "tbc-drawer";
          buttonsInHud.forEach((b) => drawer.appendChild(b));
        }
        topbar.appendChild(hudGroup);
      }

      if (!drawer && rawBtnParent && rawBtnParent !== hudGroup) {
        rawBtnParent.classList.add("tbc-drawer");
        rawBtnParent.id = rawBtnParent.id || "tbcDrawer";
        drawer = rawBtnParent;
      }

      if (drawer) {
        menuBtn = document.createElement("button");
        menuBtn.id = "tbcMenuBtn";
        menuBtn.className = "mini tbc-menu-toggle";
        menuBtn.type = "button";
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-controls", drawer.id);
        menuBtn.textContent = "Menu";
        menuBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          drawerOpen = !drawerOpen;
          syncDrawerState();
        });

        topbar.appendChild(menuBtn);
        topbar.appendChild(drawer);

        // Close drawer after navigation actions on compact viewports
        drawer.addEventListener("click", (e) => {
          const btn = e.target.closest("button");
          if (!btn || !isCompactViewport()) return;
          if (btn.id === "mapBtn" || btn.id === "homeBtn" || btn.id === "restartBtn" || btn.id === "fullscreenBtn") {
            drawerOpen = false;
            syncDrawerState();
          }
        });

        document.addEventListener("click", (e) => {
          if (drawerOpen && isCompactViewport() && !drawer.contains(e.target) && e.target !== menuBtn) {
            drawerOpen = false;
            syncDrawerState();
          }
        });

        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && drawerOpen && isCompactViewport()) {
            drawerOpen = false;
            syncDrawerState();
            menuBtn.focus();
          }
        });
      }
    }

    // Wrap tables so narrow screens scroll inside the table box instead of widening body
    document.querySelectorAll("table").forEach((tbl) => {
      if (!tbl.closest(".table-scroll")) {
        const wrap = document.createElement("div");
        wrap.className = "table-scroll";
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }
    });

    // Observe existing & lazily-created overlays to maintain inert state when hidden
    ["startOverlay", "saveBox", "levelMapOverlay"].forEach((id) => {
      observeOverlay(document.getElementById(id));
    });
    const bodyMo = new MutationObserver(() => {
      const lm = document.getElementById("levelMapOverlay");
      if (lm) observeOverlay(lm);
    });
    bodyMo.observe(document.body, { childList: true });

    updateVisualViewportVar();
    syncControlsPlacement();
    syncDrawerState();
  }

  const onViewportChange = () => {
    updateVisualViewportVar();
    syncControlsPlacement();
    syncDrawerState();
  };

  window.addEventListener("resize", onViewportChange);
  window.addEventListener("orientationchange", () => setTimeout(onViewportChange, 120));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateVisualViewportVar);
  }
  if (mqNarrow.addEventListener) mqNarrow.addEventListener("change", onViewportChange);
  if (mqShortLand.addEventListener) mqShortLand.addEventListener("change", onViewportChange);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupResponsiveUI);
  } else {
    setupResponsiveUI();
  }
})();