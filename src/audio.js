// ============================================================================
// Ante Three — 5-Girl Personalized BGM Grooves + Clash Chimes
// Each girl gets her own cozy minimalist synth loop and signature sound FX!
// ============================================================================

const AUDIO_STORAGE_KEY = 'ante_three_audio_v1';

const BGM_THEMES = {
  // 阿桃: Cheeky upbeat marimba-pop groove
  momo: {
    tempoMs: 250,
    bassType: 'triangle',
    leadType: 'sine',
    bassVol: 0.076,
    leadVol: 0.052,
    bass:  [196, 0, 247, 0, 294, 0, 247, 220, 175, 0, 220, 0, 262, 0, 247, 0],
    lead:  [587, 0, 0, 659, 0, 587, 523, 0, 494, 0, 523, 0, 587, 0, 659, 0],
  },
  // 小幽: Sleepy dreamy music-box lullaby
  yuu: {
    tempoMs: 325,
    bassType: 'sine',
    leadType: 'sine',
    bassVol: 0.066,
    leadVol: 0.048,
    bass:  [175, 0, 0, 220, 196, 0, 0, 247, 165, 0, 0, 196, 175, 0, 0, 0],
    lead:  [523, 0, 659, 0, 784, 0, 659, 0, 587, 0, 523, 0, 494, 0, 523, 0],
  },
  // 柠柠: Fast peppy energetic cat-arcade bounce
  nini: {
    tempoMs: 205,
    bassType: 'triangle',
    leadType: 'triangle',
    bassVol: 0.074,
    leadVol: 0.050,
    bass:  [220, 0, 220, 262, 294, 0, 330, 0, 196, 0, 247, 294, 330, 0, 294, 0],
    lead:  [659, 784, 0, 880, 784, 0, 659, 587, 659, 0, 784, 880, 1046, 0, 880, 0],
  },
  // 梅露: Quirky clever staccato alchemy plucks
  meru: {
    tempoMs: 235,
    bassType: 'triangle',
    leadType: 'sine',
    bassVol: 0.072,
    leadVol: 0.054,
    bass:  [196, 0, 233, 0, 262, 0, 294, 0, 175, 0, 220, 0, 262, 233, 196, 0],
    lead:  [587, 0, 698, 659, 0, 587, 0, 523, 587, 659, 0, 698, 784, 0, 659, 0],
  },
  // 莉莉丝: Classy minor-key baroque waltz (12-step 3/4 groove!)
  riri: {
    tempoMs: 265,
    bassType: 'triangle',
    leadType: 'sine',
    bassVol: 0.074,
    leadVol: 0.052,
    bass:  [220, 330, 330, 196, 294, 294, 175, 262, 262, 165, 247, 247],
    lead:  [659, 0, 784, 659, 587, 523, 587, 0, 659, 523, 494, 0],
  },
};

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

class AnteThreeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmVolume = 0.75;
    this.sfxVolume = 0.85;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.themeId = 'momo';
    this.step = 0;
    this.loadSettings();
  }

  loadSettings() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.bgmVolume === 'number') this.bgmVolume = clamp01(parsed.bgmVolume);
      if (typeof parsed.sfxVolume === 'number') this.sfxVolume = clamp01(parsed.sfxVolume);
    } catch {
      // Ignore storage failures cleanly
    }
  }

  saveSettings() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({
        muted: this.muted,
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
      }));
    } catch {
      // Ignore storage failures cleanly
    }
  }

  isEffectivelyMuted() {
    return this.muted || (this.bgmVolume <= 0 && this.sfxVolume <= 0);
  }

  setBgmVolume(v) {
    this.bgmVolume = clamp01(v);
    if (this.bgmVolume > 0 && this.muted) {
      this.muted = false;
    }
    this.saveSettings();
    if (!this.muted && this.bgmVolume > 0 && !this.bgmPlaying) {
      this.startBgm();
    } else if (this.bgmVolume <= 0 && this.bgmPlaying) {
      this.stopBgm();
    }
  }

  setSfxVolume(v) {
    this.sfxVolume = clamp01(v);
    if (this.sfxVolume > 0 && this.muted) {
      this.muted = false;
    }
    this.saveSettings();
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.saveSettings();
    if (this.muted) this.stopBgm();
    else if (this.bgmVolume > 0) this.startBgm();
    return !this.isEffectivelyMuted();
  }

  setTheme(rivalId) {
    const next = BGM_THEMES[rivalId] ? rivalId : 'momo';
    if (this.themeId === next) return;
    this.themeId = next;
    this.step = 0;
    if (this.bgmPlaying && !this.muted) {
      this.stopBgm();
      this.startBgm();
    }
  }

  startBgm() {
    if (this.muted || this.bgmVolume <= 0 || this.bgmPlaying) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.bgmPlaying = true;

    const theme = BGM_THEMES[this.themeId] || BGM_THEMES.momo;
    const len = theme.bass.length;
    const noteDur = Math.min(0.24, (theme.tempoMs / 1000) * 0.72);

    const tick = () => {
      if (!this.bgmPlaying || this.muted || this.bgmVolume <= 0 || !this.ctx) return;
      const now = this.ctx.currentTime;
      const i = this.step % len;
      this.step += 1;

      const bFreq = theme.bass[i];
      const bGain = theme.bassVol * this.bgmVolume;
      if (bFreq && bGain > 0.001) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = theme.bassType;
        osc.frequency.setValueAtTime(bFreq, now);
        g.gain.setValueAtTime(bGain, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + noteDur);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + noteDur + 0.015);
      }

      const lFreq = theme.lead[i];
      const lGain = theme.leadVol * this.bgmVolume;
      if (lFreq && lGain > 0.001) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = theme.leadType;
        osc.frequency.setValueAtTime(lFreq, now);
        g.gain.setValueAtTime(lGain, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + noteDur * 0.9);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + noteDur + 0.01);
      }
    };

    tick();
    this.bgmTimer = setInterval(tick, theme.tempoMs);
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  tone(freq, dur = 0.12, type = 'triangle', vol = 0.14, slide = null, delay = 0) {
    const effVol = vol * this.sfxVolume;
    if (this.muted || effVol <= 0.001) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + dur);
    g.gain.setValueAtTime(effVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playTap(up = true) {
    this.tone(up ? 500 : 460, 0.06, 'triangle', 0.12, up ? 690 : 320);
  }

  playFlip() {
    this.tone(330, 0.08, 'triangle', 0.12, 560);
  }

  playReveal() {
    this.tone(294, 0.10, 'triangle', 0.13, 440, 0);
    this.tone(440, 0.16, 'sine', 0.14, 587, 0.09);
  }

  playTraitAlert(rivalId = 'momo') {
    if (rivalId === 'yuu') {
      // Soft descending dreamy chime
      this.tone(659, 0.16, 'sine', 0.10, 523, 0);
      this.tone(523, 0.20, 'sine', 0.09, 440, 0.12);
    } else if (rivalId === 'nini') {
      // Energetic double-tap dare sting
      this.tone(587, 0.08, 'triangle', 0.13, 880, 0);
      this.tone(880, 0.12, 'triangle', 0.14, 1175, 0.08);
    } else if (rivalId === 'meru') {
      // Bubbly potion splash chirp
      this.tone(440, 0.07, 'sine', 0.11, 740, 0);
      this.tone(622, 0.08, 'sine', 0.11, 988, 0.06);
      this.tone(784, 0.11, 'sine', 0.10, 1175, 0.12);
    } else if (rivalId === 'riri') {
      // Aristocratic minor harmonic sting
      this.tone(440, 0.12, 'triangle', 0.11, 523, 0);
      this.tone(659, 0.18, 'sine', 0.11, 587, 0.09);
    } else {
      // Momo mischievous slap chime
      this.tone(523, 0.08, 'triangle', 0.13, 784, 0);
      this.tone(784, 0.13, 'sine', 0.12, 1046, 0.07);
    }
  }

  playDrain() {
    // Smooth vampiric +1 Heart shimmer!
    this.tone(330, 0.14, 'sine', 0.12, 494, 0);
    this.tone(494, 0.16, 'triangle', 0.13, 659, 0.08);
    this.tone(659, 0.22, 'sine', 0.12, 880, 0.16);
  }

  playEco() {
    // Smart tactical fold -> rising golden power-up chord!
    this.tone(392, 0.09, 'triangle', 0.12, 330, 0);
    this.tone(494, 0.12, 'triangle', 0.13, 587, 0.09);
    this.tone(659, 0.15, 'sine', 0.14, 880, 0.18);
    this.tone(988, 0.18, 'triangle', 0.12, 1175, 0.26);
  }

  playTutorialStep() {
    this.tone(587, 0.08, 'sine', 0.12, 784, 0);
    this.tone(880, 0.14, 'triangle', 0.12, 1046, 0.07);
  }

  playCoin() {
    // Crisp golden tabletop chip clink!
    this.tone(988, 0.06, 'sine', 0.12, 1319, 0);
    this.tone(1319, 0.13, 'triangle', 0.13, 1568, 0.05);
  }

  playCharmPop(isBig = false) {
    // Sparkling desk charm proc chime!
    this.tone(784, 0.08, 'triangle', 0.13, 1046, 0);
    this.tone(1175, 0.14, 'sine', 0.13, isBig ? 1760 : 1397, 0.05);
    if (isBig) this.tone(1568, 0.18, 'triangle', 0.12, 2093, 0.10);
  }

  playRuneSlap(legendary = false) {
    this.tone(190, 0.05, 'square', 0.10, 95);
    this.tone(660, 0.09, 'triangle', 0.14, 990, 0.03);
    this.tone(990, 0.13, 'sine', 0.13, 1320, 0.08);
    if (legendary) this.tone(1320, 0.20, 'triangle', 0.15, 1760, 0.13);
  }

  playItem() {
    this.tone(440, 0.08, 'triangle', 0.13, 740);
    this.tone(740, 0.12, 'sine', 0.13, 1020, 0.06);
  }

  playChainHit(stepIdx, isMult = false, isRival = false) {
    const scale = isRival
      ? [392, 440, 494, 587, 659, 784, 880, 988, 1175]
      : [523, 587, 659, 784, 880, 1046, 1175, 1319, 1568, 1760];
    const f = scale[Math.min(stepIdx, scale.length - 1)];
    if (isMult) {
      this.tone(130, 0.11, 'sine', 0.15, 52);
      this.tone(f, 0.20, 'sawtooth', 0.09, f * 1.03);
      this.tone(f * 1.5, 0.24, 'triangle', 0.15, f * 1.52, 0.02);
      this.tone(f * 2, 0.18, 'sine', 0.08, null, 0.05);
    } else {
      this.tone(f, 0.14, 'triangle', 0.15, f * 1.02);
      this.tone(f * 2, 0.09, 'sine', 0.05, null, 0.02);
    }
  }

  playClashHit(playerWon, overkill = false) {
    if (playerWon) {
      this.tone(180, 0.18, 'sawtooth', 0.14, 55);
      const notes = overkill ? [523, 659, 784, 1046, 1319] : [523, 659, 784];
      notes.forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.14, null, 0.04 + i * 0.06));
    } else {
      this.tone(140, 0.24, 'sawtooth', overkill ? 0.17 : 0.13, 38);
      this.tone(330, 0.18, 'triangle', 0.11, 220, 0.06);
    }
  }

  playPoke() {
    this.tone(640, 0.07, 'sine', 0.13, 960);
    this.tone(960, 0.08, 'sine', 0.10, 780, 0.05);
  }

  playWin() {
    [523, 659, 784, 1046, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.15, null, i * 0.07));
  }

  playLose() {
    [415, 370, 311].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, f * 0.94, i * 0.12));
  }
}

export const audio = new AnteThreeAudio();
