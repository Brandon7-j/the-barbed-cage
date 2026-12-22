const SCORES_KEY = "tbc_scores_v4";
const STATE_KEY = "tbc_run_state_v4";
const SIG_SALT = "tbc#v4|odeny|cage-guard";
const MAX_SCORE_CAP = 100;
const MAX_SCORES = 20;

function signData(obj) {
  const str = SIG_SALT + "|" + JSON.stringify(obj);
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = ((h2 << 5) + h2 + c) >>> 0;
  }
  return h1.toString(36) + "-" + h2.toString(36);
}

function cleanName(raw) {
  return String(raw || "Player").replace(/[\u0000-\u001F<>]/g, "").trim().slice(0, 16) || "Player";
}

function readSigned(key) {
  let raw = null;
  try { raw = localStorage.getItem(key); } catch (_) { return { ok: false, data: null, tampered: false }; }
  if (!raw || raw.length > 16384) return { ok: false, data: null, tampered: !!raw };
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch (_) { return { ok: false, data: null, tampered: true }; }
  if (!parsed || typeof parsed !== "object" || typeof parsed.sig !== "string" || !("d" in parsed)) {
    return { ok: false, data: null, tampered: true };
  }
  if (signData(parsed.d) !== parsed.sig) {
    return { ok: false, data: null, tampered: true };
  }
  return { ok: true, data: parsed.d, tampered: false };
}

function writeSigned(key, data) {
  try {
    const wrapped = { d: data, sig: signData(data) };
    localStorage.setItem(key, JSON.stringify(wrapped));
  } catch (_) {}
}

function sanitizeScoreEntry(e) {
  if (!e || typeof e !== "object") return null;
  const score = Math.round(Number(e.score));
  const deaths = parseInt(e.deaths, 10);
  if (!Number.isFinite(score) || score < 0 || score > MAX_SCORE_CAP) return null;
  if (!Number.isFinite(deaths) || deaths < 0 || deaths > 100000) return null;
  return { name: cleanName(e.name), score, deaths };
}

function loadScores() {
  const res = readSigned(SCORES_KEY);
  if (!res.ok || !Array.isArray(res.data)) {
    if (res.tampered) { try { localStorage.removeItem(SCORES_KEY); } catch (_) {} }
    return [];
  }
  const clean = [];
  for (let i = 0; i < Math.min(res.data.length, MAX_SCORES); i++) {
    const item = sanitizeScoreEntry(res.data[i]);
    if (item) clean.push(item);
  }
  return clean;
}

function saveScore(entry) {
  const safe = sanitizeScoreEntry(entry);
  if (!safe) return loadScores();
  const rows = loadScores();
  rows.push(safe);
  rows.sort((a, b) => (b.score - a.score) || (a.deaths - b.deaths));
  const trimmed = rows.slice(0, MAX_SCORES);
  writeSigned(SCORES_KEY, trimmed);
  return trimmed;
}

function sanitizeClearedList(list) {
  const seen = Object.create(null);
  const out = [];
  if (!Array.isArray(list)) return out;
  for (let i = 0; i < Math.min(list.length, 30); i++) {
    const n = parseInt(list[i], 10);
    if (Number.isInteger(n) && n >= 0 && n < 30 && !seen[n]) {
      seen[n] = true;
      out.push(n);
    }
  }
  out.sort((a, b) => a - b);
  return out;
}

function loadState() {
  const res = readSigned(STATE_KEY);
  if (!res.ok || !res.data || typeof res.data !== "object" || Array.isArray(res.data)) {
    if (res.tampered) { try { localStorage.removeItem(STATE_KEY); } catch (_) {} }
    return { state: null, tampered: res.tampered };
  }
  const d = res.data;
  const clearedList = sanitizeClearedList(d.clearedList);
  const maxUnlocked = Math.max(0, Math.min(29, parseInt(d.maxUnlocked, 10) || 0));
  const levelIdx = Math.max(0, Math.min(maxUnlocked, parseInt(d.levelIdx, 10) || 0));
  let maxPossible = 0; for (const ci of clearedList) maxPossible += ci < 10 ? 2 : (ci < 20 ? 3 : 5); const score = Math.max(0, Math.min(maxPossible, MAX_SCORE_CAP, Math.round(Number(d.score) || 0)));
  const deathsCount = Math.max(0, Math.min(100000, parseInt(d.deathsCount, 10) || 0));
  const levelFails = Math.max(0, Math.min(5, parseInt(d.levelFails, 10) || 0));

  // Consistency check: cannot claim score > 0 with zero cleared levels and level 1
  if (clearedList.length === 0 && maxUnlocked === 0 && score > 0) {
    try { localStorage.removeItem(STATE_KEY); } catch (_) {}
    return { state: null, tampered: true };
  }

  return {
    tampered: false,
    state: {
      levelIdx,
      maxUnlocked,
      score,
      deathsCount,
      levelFails,
      won: !!d.won && clearedList.length >= 30,
      saveOpen: !!d.saveOpen && !!d.won,
      started: !!d.started,
      activeUsername: typeof d.activeUsername === "string" ? cleanName(d.activeUsername) : "",
      clearedList,
      sfxOn: typeof d.sfxOn === "boolean" ? d.sfxOn : true,
      musicOn: typeof d.musicOn === "boolean" ? d.musicOn : true,
      theaterOn: typeof d.theaterOn === "boolean" ? d.theaterOn : true,
      reducedMotion: typeof d.reducedMotion === "boolean" ? d.reducedMotion : false,
      currentSide: d.currentSide === "RIGHT" ? "RIGHT" : "LEFT",
      mapOpen: !!d.mapOpen,
      mapMode: (d.mapMode === "clear" || d.mapMode === "victory" || d.mapMode === "browse") ? d.mapMode : "browse",
      mapSelectedIdx: Math.max(0, Math.min(29, parseInt(d.mapSelectedIdx, 10) || 0)),
      pendingNextIdx: Math.max(0, Math.min(29, parseInt(d.pendingNextIdx, 10) || 0)),
      clearedLvlNum: Math.max(0, Math.min(30, parseInt(d.clearedLvlNum, 10) || 0)),
      playerX: Number.isFinite(Number(d.playerX)) ? Math.round(Number(d.playerX)) : null,
      playerY: Number.isFinite(Number(d.playerY)) ? Math.round(Number(d.playerY)) : null,
      gravDir: d.gravDir === -1 ? -1 : 1,
      playerScale: (Number(d.playerScale) >= 0.5 && Number(d.playerScale) <= 1.6) ? Number(d.playerScale) : 1
    }
  };
}

function saveState(payload) {
  if (!payload || typeof payload !== "object") return;
  writeSigned(STATE_KEY, payload);
}

export const storage = Object.freeze({ loadScores, saveScore, loadState, saveState });