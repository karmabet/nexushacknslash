// Procedural WebAudio synthesizer & adaptive synthwave soundtrack for NEXUS HACKnSLASH.

export class SoundSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicActive = false;
    this.musicTier = 0;
    this.musicBoss = false;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _ready() {
    if (this.muted) return null;
    this.init();
    return this.ctx || null;
  }

  _tone({
    type = 'sine',
    startFreq,
    endFreq = startFreq,
    peak = 0.08,
    duration = 0.15,
    delay = 0,
    attack = 0,
    freqRamp = 'exp',
    stopDuration = duration
  }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    if (endFreq !== startFreq) {
      if (freqRamp === 'linear') {
        osc.frequency.linearRampToValueAtTime(endFreq, t0 + duration);
      } else {
        osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
      }
    }
    if (attack > 0) {
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + attack);
    } else {
      gain.gain.setValueAtTime(peak, t0);
    }
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + stopDuration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + stopDuration);
  }

  playLaser() {
    if (!this._ready()) return;
    this._tone({ type: 'sawtooth', startFreq: 880, endFreq: 110, peak: 0.06, duration: 0.12 });
  }

  playTrooperShot(variant = 'laser') {
    if (!this._ready()) return;
    if (variant === 'shotgun') {
      this._tone({ type: 'sawtooth', startFreq: 240, endFreq: 48, peak: 0.08, duration: 0.16, stopDuration: 0.17 });
    } else if (variant === 'smg') {
      this._tone({ type: 'square', startFreq: 580, endFreq: 160, peak: 0.032, duration: 0.065, stopDuration: 0.07 });
    } else {
      this._tone({ type: 'sawtooth', startFreq: 1120, endFreq: 210, peak: 0.048, duration: 0.14, stopDuration: 0.145 });
    }
  }

  playExplosion() {
    if (!this._ready()) return;
    this._tone({ type: 'triangle', startFreq: 150, endFreq: 25, peak: 0.25, duration: 0.35 });
    this._tone({ type: 'sawtooth', startFreq: 1800, endFreq: 120, peak: 0.04, duration: 0.18, freqRamp: 'linear' });
  }

  playDamage() {
    if (!this._ready()) return;
    this._tone({ type: 'sawtooth', startFreq: 160, endFreq: 45, peak: 0.2, duration: 0.3, freqRamp: 'linear' });
  }

  playAccessGranted() {
    if (!this._ready()) return;
    [329.63, 392.0, 523.25, 659.25].forEach((freq, idx) => {
      this._tone({ type: 'sine', startFreq: freq, peak: 0.08, duration: 0.25, delay: idx * 0.08, attack: 0.02 });
    });
  }

  playGameOver() {
    if (!this._ready()) return;
    [440.0, 392.0, 349.23, 261.63].forEach((freq, idx) => {
      this._tone({ type: 'sawtooth', startFreq: freq, peak: 0.12, duration: 0.45, delay: idx * 0.15, attack: 0.03 });
    });
  }

  playHitCore() {
    if (!this._ready()) return;
    this._tone({ type: 'triangle', startFreq: 920, endFreq: 420, peak: 0.08, duration: 0.07 });
  }

  playHitArmor() {
    if (!this._ready()) return;
    this._tone({ type: 'square', startFreq: 1450, endFreq: 2100, peak: 0.05, duration: 0.05, stopDuration: 0.08 });
  }

  playEnemyCharge() {
    if (!this._ready()) return;
    this._tone({ type: 'sine', startFreq: 280, endFreq: 760, peak: 0.04, duration: 0.28 });
  }

  playGlitch() {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.setValueAtTime(480, now + 0.03);
    osc.frequency.setValueAtTime(1600, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playBossSpawn() {
    if (!this._ready()) return;
    [110, 146.83, 164.81].forEach((freq, idx) => {
      this._tone({ type: 'sawtooth', startFreq: freq, peak: 0.1, duration: 0.6, delay: idx * 0.09, attack: 0.06 });
    });
  }

  playScatter() {
    if (!this._ready()) return;
    this._tone({ type: 'triangle', startFreq: 220, endFreq: 48, peak: 0.16, duration: 0.16 });
    this._tone({ type: 'sawtooth', startFreq: 520, endFreq: 110, peak: 0.06, duration: 0.11 });
  }

  playRail() {
    if (!this._ready()) return;
    this._tone({ type: 'sawtooth', startFreq: 1600, endFreq: 130, peak: 0.11, duration: 0.24 });
    this._tone({ type: 'sine', startFreq: 140, endFreq: 38, peak: 0.14, duration: 0.28 });
  }

  playDash() {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.36);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playPickup() {
    if (!this._ready()) return;
    [523.25, 783.99].forEach((freq, idx) => {
      this._tone({ type: 'triangle', startFreq: freq, peak: 0.08, duration: 0.16, delay: idx * 0.06 });
    });
  }

  playEmp() {
    if (!this._ready()) return;
    this._tone({ type: 'sine', startFreq: 620, endFreq: 32, peak: 0.18, duration: 0.42 });
  }

  playModSelect() {
    if (!this._ready()) return;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      this._tone({ type: 'triangle', startFreq: freq, peak: 0.075, duration: 0.22, delay: idx * 0.055 });
    });
  }

  playKatanaSlash(isDashSlash = false) {
    if (!this._ready()) return;
    this._tone({
      type: 'sawtooth',
      startFreq: isDashSlash ? 1450 : 1080,
      endFreq: isDashSlash ? 160 : 220,
      peak: 0.09,
      duration: 0.16,
      stopDuration: 0.17
    });
    this._tone({ type: 'sine', startFreq: 2400, endFreq: 920, peak: 0.05, duration: 0.12 });
  }

  playKatanaParry() {
    if (!this._ready()) return;
    [1380, 2070, 2760].forEach((freq, idx) => {
      this._tone({
        type: idx === 0 ? 'triangle' : 'sine',
        startFreq: freq,
        endFreq: freq * 1.12,
        peak: idx === 0 ? 0.12 : 0.06,
        duration: 0.24,
        stopDuration: 0.26
      });
    });
  }

  playExecute() {
    if (!this._ready()) return;
    this._tone({ type: 'sine', startFreq: 180, endFreq: 42, peak: 0.18, duration: 0.28 });
    [660, 990, 1320].forEach((freq, idx) => {
      this._tone({ type: 'triangle', startFreq: freq, peak: 0.07, duration: 0.18, delay: idx * 0.03 });
    });
  }

  playGrappleFire() {
    if (!this._ready()) return;
    this._tone({ type: 'triangle', startFreq: 360, endFreq: 1280, peak: 0.09, duration: 0.14, stopDuration: 0.16 });
  }

  playGrappleDetach() {
    if (!this._ready()) return;
    this._tone({ type: 'sine', startFreq: 620, endFreq: 210, peak: 0.07, duration: 0.11, stopDuration: 0.12 });
  }

  setMusicState(active, tier = 0, bossActive = false) {
    this.musicActive = active;
    this.musicTier = tier;
    this.musicBoss = bossActive;
    if (active && !this.muted) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  startMusic() {
    if (this.musicTimer || this.muted || !this.musicActive) return;
    this.init();
    this.musicTimer = setInterval(() => this.playMusicStep(), 145);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playMusicStep() {
    if (!this.musicActive || this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const step = this.musicStep % 16;
    this.musicStep++;

    // Dark Synthwave A-minor rolling bassline
    const bassPattern = [55, 55, 110, 55, 55, 55, 110, 55, 43.65, 43.65, 87.31, 43.65, 49, 49, 98, 65.41];
    this._tone({
      type: 'sawtooth',
      startFreq: bassPattern[step],
      peak: this.musicBoss ? 0.042 : 0.03,
      duration: 0.12,
      stopDuration: 0.125
    });

    // Kick pulse on quarter beats
    if (step % 4 === 0) {
      this._tone({
        type: 'sine',
        startFreq: 115,
        endFreq: 34,
        peak: this.musicBoss ? 0.075 : 0.055,
        duration: 0.11,
        stopDuration: 0.12
      });
    }

    // High synthwave arpeggio layer unlocks at Threat Tier 2+ or Boss
    if ((this.musicTier >= 1 || this.musicBoss) && step % 2 === 1) {
      const arpNotes = [440, 523.25, 659.25, 523.25, 349.23, 440, 523.25, 392];
      const arpFreq = arpNotes[((step - 1) / 2) % arpNotes.length] * (this.musicBoss ? 1.5 : 1);
      this._tone({
        type: 'triangle',
        startFreq: arpFreq,
        peak: 0.018,
        duration: 0.1,
        stopDuration: 0.105
      });
    }
  }
}
