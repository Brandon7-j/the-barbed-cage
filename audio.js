const SFX = (() => {
  let ctx = null, sfxMuted = false, musicMuted = false;
  let activeTrack = null;
  let lastTrackIndex = -1;
  const soundtrack = [
    new Audio("it-was-a-good-day.mp4"),
    new Audio("ordinary.mp4"),
  ];
  soundtrack.forEach(track => {
    track.loop = false;
    track.volume = 0.35;
    track.preload = "auto";
  });

  function stopTrack() {
    if (activeTrack) {
      activeTrack.pause();
      activeTrack.currentTime = 0;
      activeTrack = null;
    }
  }

  function playNextTrack() {
    if (sfxMuted) return;
    let index;
    do {
      index = soundtrack.length > 1
        ? Math.floor(Math.random() * soundtrack.length)
        : 0;
    } while (index === lastTrackIndex && soundtrack.length > 1);
    lastTrackIndex = index;
    stopTrack();
    activeTrack = soundtrack[index];
    activeTrack.play().catch(() => {});
  }

  soundtrack.forEach(track => {
    track.addEventListener("ended", playNextTrack);
  });

  function init() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, dur, type = "square", vol = 0.05, slideTo = null) {
    if (sfxMuted || !freq) return;
    try {
      init();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  // Best fit for THE BARBED CAGE: ROCKS (sharp stone fracture + dry gravel crumble)
  function crackSound() {
    if (musicMuted) return;
    try {
      init();
      const now = ctx.currentTime;

      // 1) Initial sharp stone split
      const snapLen = Math.floor(ctx.sampleRate * 0.06);
      const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
      const snapData = snapBuf.getChannelData(0);
      for (let i = 0; i < snapLen; i++) {
        snapData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 2.8);
      }
      const snapSrc = ctx.createBufferSource();
      snapSrc.buffer = snapBuf;
      const snapFilter = ctx.createBiquadFilter();
      snapFilter.type = "bandpass";
      snapFilter.frequency.setValueAtTime(1600, now);
      snapFilter.Q.setValueAtTime(1.4, now);
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.65, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      snapSrc.connect(snapFilter); snapFilter.connect(snapGain); snapGain.connect(ctx.destination);
      snapSrc.start(now);

      // 2) Secondary rocky crumble / falling debris rattle
      const crumbLen = Math.floor(ctx.sampleRate * 0.16);
      const crumbBuf = ctx.createBuffer(1, crumbLen, ctx.sampleRate);
      const crumbData = crumbBuf.getChannelData(0);
      for (let i = 0; i < crumbLen; i++) {
        const grit = (i % 190 < 45) ? 1 : 0.35;
        crumbData[i] = (Math.random() * 2 - 1) * grit * Math.pow(1 - i / crumbLen, 1.7);
      }
      const crumbSrc = ctx.createBufferSource();
      crumbSrc.buffer = crumbBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(900, now + 0.03);
      lp.frequency.exponentialRampToValueAtTime(220, now + 0.19);
      const crumbGain = ctx.createGain();
      crumbGain.gain.setValueAtTime(0.45, now + 0.03);
      crumbGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      crumbSrc.connect(lp); lp.connect(crumbGain); crumbGain.connect(ctx.destination);
      crumbSrc.start(now + 0.03);

      // 3) Heavy stone thump
      tone(210, 0.06, "triangle", 0.28, 75);
      setTimeout(() => tone(140, 0.07, "sawtooth", 0.18, 55), 35);
    } catch (e) {}
  }

  function crashSound() {
    if (sfxMuted) return;
    try {
      init();
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.35);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.35);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.45, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      noise.connect(filter); filter.connect(ng); ng.connect(ctx.destination);
      noise.start(now);
      tone(130, 0.28, "sawtooth", 0.35, 32);
      tone(85, 0.32, "triangle", 0.4, 24);
    } catch (e) {}
  }

    // Realistic steel blade slicing sound (sharp metallic ring + air whoosh + cut)
  function sliceSound(heavy = true) {
    if (sfxMuted) return;
    try {
      init();
      const now = ctx.currentTime;
      const dur = heavy ? 0.22 : 0.14;

      // 1) High-speed blade air-cut (swept bandpass noise)
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI) * Math.pow(1 - i / len, 0.8);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(heavy ? 5200 : 3800, now);
      bp.frequency.exponentialRampToValueAtTime(1100, now + dur);
      bp.Q.setValueAtTime(2.8, now);

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.75 : 0.35, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
      noise.start(now);

      // 2) Sharp metallic steel "shing" harmonic sweep
      const o1 = ctx.createOscillator(), g1 = ctx.createGain();
      o1.type = "sawtooth";
      o1.frequency.setValueAtTime(heavy ? 3600 : 2600, now);
      o1.frequency.exponentialRampToValueAtTime(950, now + dur * 0.75);
      g1.gain.setValueAtTime(heavy ? 0.16 : 0.07, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.75);
      o1.connect(g1); g1.connect(ctx.destination);
      o1.start(now); o1.stop(now + dur * 0.75);

      // 3) Crisp steel edge transient on direct slice
      if (heavy) {
        const o2 = ctx.createOscillator(), g2 = ctx.createGain();
        o2.type = "triangle";
        o2.frequency.setValueAtTime(6400, now);
        o2.frequency.exponentialRampToValueAtTime(1800, now + 0.055);
        g2.gain.setValueAtTime(0.22, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        o2.connect(g2); g2.connect(ctx.destination);
        o2.start(now); o2.stop(now + 0.055);
      }
    } catch (e) {}
  }

    // Synthesized vocal scream (formant-filtered pitch glide + vibrato)
  function screamSound() {
    if (sfxMuted) return;
    try {
      init();
      const now = ctx.currentTime;
      const dur = 0.42;

      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(340, now + dur);

      // Vocal vibrato
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(28, now);
      lfoGain.gain.setValueAtTime(32, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      // Throat/mouth formant filter ("AAAH!")
      const formant = ctx.createBiquadFilter();
      formant.type = "bandpass";
      formant.frequency.setValueAtTime(1450, now);
      formant.frequency.exponentialRampToValueAtTime(850, now + dur);
      formant.Q.setValueAtTime(3.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(formant); formant.connect(gain); gain.connect(ctx.destination);
      osc.start(now); lfo.start(now);
      osc.stop(now + dur); lfo.stop(now + dur);
    } catch (e) {}
  }

  // Synthesized effort/victory shout ("HA!" / "YEAH!")
  function shoutSound(high = false) {
    if (sfxMuted) return;
    try {
      init();
      const now = ctx.currentTime;
      const dur = high ? 0.24 : 0.14;

      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(high ? 340 : 250, now);
      osc.frequency.exponentialRampToValueAtTime(high ? 580 : 360, now + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(high ? 460 : 220, now + dur);

      const formant = ctx.createBiquadFilter();
      formant.type = "bandpass";
      formant.frequency.setValueAtTime(high ? 1600 : 1100, now);
      formant.Q.setValueAtTime(2.6, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(formant); formant.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + dur);
    } catch (e) {}
  }

  // Quick startled gasp when sensing a trap
  function gaspSound() {
    if (muted) return;
    try {
      init();
      const now = ctx.currentTime;
      const dur = 0.12;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1900, now);
      bp.Q.setValueAtTime(2.2, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start(now);
    } catch (e) {}
  }

  function crySound() {
    if (sfxMuted) return;
    try {
      init();
      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(520, now);
      oscillator.frequency.exponentialRampToValueAtTime(260, now + 0.42);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.42);
    } catch (_) {}
  }

  return {
    cry: () => crySound(),
    scream: () => screamSound(),
    shout: (high = false) => shoutSound(high),
    gasp: () => gaspSound(),
    slice: (heavy = true) => sliceSound(heavy),
    unlock: () => {
      init();
      if (!activeTrack) playNextTrack();
    },
    setBoss: () => {},
    toggleMute: () => {
      sfxMuted = !sfxMuted;
      return sfxMuted;
    },
    toggleMusic: () => {
      musicMuted = !musicMuted;
      if (musicMuted) stopTrack();
      else playNextTrack();
      return musicMuted;
    },
    crack: () => crackSound(),
    crash: () => crashSound(),
    die: () => crashSound(),
    jump: () => tone(260, 0.11, "square", 0.06, 520),
    spring: () => tone(220, 0.2, "sine", 0.09, 880),
    key: () => { tone(660, 0.08, "square", 0.07); setTimeout(() => tone(990, 0.14, "square", 0.07), 70); },
    trap: () => crackSound(),
    laugh: () => [420, 360, 310, 260].forEach((f, i) => setTimeout(() => tone(f, 0.09, "sawtooth", 0.08, f - 40), i * 85)),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.12, "square", 0.07), i * 75))
  };
})();


