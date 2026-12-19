/* ==========================================================================
   js/audio.js — WEB AUDIO API 3 KATMANLI SES MOTORU
   Retro Cadence Synth (NPC Ses Profilleri) • Katmanlı Silah • Zemin Adımları
   ========================================================================== */
window.PF = window.PF || {};

PF.Audio = (function () {
  let ctx = null;
  const settings = { master: 0.7, sfx: 0.8, voice: 0.75 };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function makeNoiseBuffer(duration) {
    const c = ensureCtx();
    if (!c) return null;
    const len = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // KATMAN 3 — ANALOG PİKSEL KONUŞMA SENTEZİ (Karakter Profillerine Özel)
  const VOICE_PROFILES = {
    caleb:  { freq: 118, type: "triangle", dur: 0.048, filter: 420, jitter: 14 },
    martha: { freq: 215, type: "sine",     dur: 0.036, filter: 980, jitter: 10, click: true },
    tomasz: { freq: 94,  type: "sawtooth", dur: 0.055, filter: 320, jitter: 12 },
    inez:   { freq: 285, type: "triangle", dur: 0.038, filter: 1250, jitter: 28 },
    gideon: { freq: 240, type: "sine",     dur: 0.030, filter: 1100, jitter: 34 },
    frost:  { freq: 102, type: "triangle", dur: 0.062, filter: 520, jitter: 6 },
    elder:  { freq: 148, type: "sawtooth", dur: 0.045, filter: 580, jitter: 22 },
    male:   { freq: 135, type: "triangle", dur: 0.042, filter: 600, jitter: 16 },
    female: { freq: 265, type: "sine",     dur: 0.040, filter: 1180, jitter: 18 }
  };

  function playVoiceCadence(voiceId) {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.voice * 0.16;
    if (vol <= 0.002) return;

    const p = VOICE_PROFILES[voiceId] || VOICE_PROFILES.male;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    osc.type = p.type;
    const f = p.freq + (Math.random() * 2 - 1) * p.jitter;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(55, f * 0.86), now + p.dur);

    filter.type = "lowpass";
    filter.frequency.value = p.filter;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.01);
  }

  // KATMANLI SİLAH ATEŞ SESLERİ
  function playGunshot(weaponId) {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx;
    if (vol <= 0.002) return;
    const now = c.currentTime;

    const cfg = {
      schofield: { dur: 0.20, sub: 115, cutoff: 1400, gain: 0.45 },
      winchester:{ dur: 0.28, sub: 92,  cutoff: 2100, gain: 0.56 },
      shotgun:   { dur: 0.36, sub: 65,  cutoff: 950,  gain: 0.72 },
      dynamite:  { dur: 0.14, sub: 180, cutoff: 1800, gain: 0.22 }
    }[weaponId] || { dur: 0.22, sub: 110, cutoff: 1400, gain: 0.45 };

    // 1. Barut gürültü patlaması
    const noiseBuf = makeNoiseBuffer(cfg.dur);
    if (noiseBuf) {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const filt = c.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(cfg.cutoff, now);
      filt.frequency.exponentialRampToValueAtTime(240, now + cfg.dur);
      const g = c.createGain();
      g.gain.setValueAtTime(vol * cfg.gain, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + cfg.dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      src.start(now);
    }

    // 2. Sub-bass darbe
    const osc = c.createOscillator();
    const og = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(cfg.sub, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.13);
    og.gain.setValueAtTime(vol * cfg.gain * 0.7, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playExplosion() {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx;
    if (vol <= 0.002) return;
    const now = c.currentTime;

    const nb = makeNoiseBuffer(0.95);
    if (nb) {
      const src = c.createBufferSource();
      src.buffer = nb;
      const filt = c.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(520, now);
      filt.frequency.exponentialRampToValueAtTime(70, now + 0.9);
      const g = c.createGain();
      g.gain.setValueAtTime(vol * 0.85, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      src.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      src.start(now);
    }
    const osc = c.createOscillator();
    const og = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.65);
    og.gain.setValueAtTime(vol * 0.75, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  function playReload() {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx * 0.25;
    if (vol <= 0.002) return;
    const now = c.currentTime;
    [0, 0.14, 0.28].forEach((offset, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520 + i * 160, now + offset);
      g.gain.setValueAtTime(vol, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    });
  }

  function playHit(isCrit) {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx * 0.3;
    if (vol <= 0.002) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = isCrit ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(isCrit ? 640 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 190 : 90, now + 0.09);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playFootstep(surface, isHorse) {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx * (isHorse ? 0.18 : 0.08);
    if (vol <= 0.002) return;
    const now = c.currentTime;
    const cutoff = surface === "snow" ? 1600 : (surface === "wood" ? 420 : (surface === "stone" ? 1100 : 650));
    const nb = makeNoiseBuffer(0.055);
    if (!nb) return;
    const src = c.createBufferSource();
    src.buffer = nb;
    const filt = c.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = cutoff + Math.random() * 140;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    src.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  function playWhistle() {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx * 0.22;
    if (vol <= 0.002) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(1520, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.34);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  function playUI(kind) {
    const c = ensureCtx();
    if (!c) return;
    const vol = settings.master * settings.sfx * 0.14;
    if (vol <= 0.002) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(kind === "loot" ? 580 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(kind === "loot" ? 880 : 440, now + 0.08);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function setSettings(s) {
    if (s.master != null) settings.master = s.master;
    if (s.sfx != null) settings.sfx = s.sfx;
    if (s.voice != null) settings.voice = s.voice;
  }

  return {
    playVoiceCadence,
    playGunshot,
    playExplosion,
    playReload,
    playHit,
    playFootstep,
    playWhistle,
    playUI,
    setSettings,
    getSettings: () => ({ ...settings })
  };
})();