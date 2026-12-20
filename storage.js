(() => {
  "use strict";
  const TBC = (window.TBC = window.TBC || {});
  const SCORES_KEY = "tbc_scores_v2";
  const STATE_KEY = "tbc_run_state_v2";

  function safeParse(raw, fb) {
    if (raw === null || raw === undefined) return fb;
    const s = String(raw).trim();
    if (!s || s === "undefined" || s === "null" || s === "NaN") return fb;
    try { return JSON.parse(s); } catch (_) { return fb; }
  }

  function loadScores() {
    const parsed = safeParse(localStorage.getItem(SCORES_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function saveScore(entry) {
    const rows = loadScores();
    rows.push({
      name: (entry.name || "Player").trim().slice(0, 16) || "Player",
      score: Math.max(0, Math.round(Number(entry.score) || 0)),
      deaths: Math.max(0, parseInt(entry.deaths || 0, 10) || 0),
      time: Number((Number(entry.time) || 0).toFixed(1))
    });
    rows.sort((a, b) => (b.score - a.score) || (a.deaths - b.deaths) || (a.time - b.time));
    try { localStorage.setItem(SCORES_KEY, JSON.stringify(rows.slice(0, 20))); } catch (_) {}
    return loadScores();
  }

  function loadState() {
    const s = safeParse(localStorage.getItem(STATE_KEY), null);
    return (s && typeof s === "object") ? s : null;
  }

  function saveState(payload) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(payload)); } catch (_) {}
  }

  function clearRunState() {
    try { localStorage.removeItem(STATE_KEY); } catch (_) {}
  }

  TBC.storage = { loadScores, saveScore, loadState, saveState, clearRunState };
})();