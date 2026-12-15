"use client";

/**
 * Dedicated Web Audio API Rainforest Soundscape Engine for Version 2 (3D Forest Realm):
 * - Breathing tropical canopy breeze (stereo filtered pink/brown noise + gentle LFO)
 * - Soft sunlit jungle waterfall / creek trickle (strongest near 0m gate, softer in deep woods)
 * - Melodic stereo-panned tropical songbirds (0m -> 550m)
 * - Enchanted twilight crickets & warm bamboo/emerald chimes (480m -> 950m)
 * - Tactile SFX: foliage curtain parting whoosh & organic bamboo wood chime
 */
class ForestAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private breezeFilter: BiquadFilterNode | null = null;
  private streamGain: GainNode | null = null;
  private depthRatio = 0; // 0 = sunlit waterfall gate, 1 = deep twilight firefly sanctuary
  private started = false;
  private enabled = false;
  private wildlifeTimer: number | null = null;
  private chimeTimer: number | null = null;

  public setDepthRatio(ratio: number) {
    this.depthRatio = Math.max(0, Math.min(1, ratio));
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.breezeFilter) {
      // Bright rustling canopy at sunlit entrance -> deeper hushed mystical woods at twilight
      const targetFreq = 760 - this.depthRatio * 340;
      this.breezeFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);
    }
    if (this.streamGain) {
      // Sunlit waterfall creek gently softens as you walk deeper into the canopy
      const targetStream = Math.max(0.025, (1 - this.depthRatio * 0.8) * 0.14);
      this.streamGain.gain.setTargetAtTime(targetStream, now, 0.3);
    }
  }

  public isRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === "running" && this.enabled);
  }

  public setEnabled(shouldEnable: boolean) {
    this.enabled = shouldEnable;
    if (typeof window === "undefined") return;

    if (!shouldEnable) {
      this.fadeMaster(0.0001, 0.45);
      return;
    }

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        this.ctx = ctx;

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
        master.connect(ctx.destination);
        this.masterGain = master;

        const sfx = ctx.createGain();
        sfx.gain.setValueAtTime(0.7, ctx.currentTime);
        sfx.connect(master);
        this.sfxGain = sfx;

        this.buildForestBed(ctx, master);
        this.scheduleWildlife();
        this.scheduleForestChimes();
        this.started = true;
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      if (this.started && this.enabled) {
        this.fadeMaster(0.52, 0.9);
      }
    } catch {
      // Gracefully ignore audio errors
    }
  }

  private fadeMaster(target: number, seconds: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + seconds);
  }

  private buildForestBed(ctx: AudioContext, master: GainNode) {
    // 1. Stereo Pink-ish Organic Canopy Noise Buffer
    const length = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.015) * 1.4;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    // Gentle breathing canopy breeze bandpass
    const breeze = ctx.createBiquadFilter();
    breeze.type = "bandpass";
    breeze.frequency.setValueAtTime(760, ctx.currentTime);
    breeze.Q.setValueAtTime(0.95, ctx.currentTime);
    this.breezeFilter = breeze;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(breeze.frequency);
    lfo.start();

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.28, ctx.currentTime);

    src.connect(breeze);
    breeze.connect(breezeGain);
    breezeGain.connect(master);

    // 2. Distant Sunlit Waterfall / Jungle Stream Trickle
    const streamFilter = ctx.createBiquadFilter();
    streamFilter.type = "bandpass";
    streamFilter.frequency.setValueAtTime(1650, ctx.currentTime);
    streamFilter.Q.setValueAtTime(1.4, ctx.currentTime);

    const streamGain = ctx.createGain();
    streamGain.gain.setValueAtTime(0.14, ctx.currentTime);
    this.streamGain = streamGain;

    src.connect(streamFilter);
    streamFilter.connect(streamGain);
    streamGain.connect(master);

    src.start();

    // 3. Soft Organic Warm Forest Harmonic Drone (D2 + A2)
    [
      { f: 73.42, g: 0.028 },
      { f: 110.0, g: 0.018 },
      { f: 146.83, g: 0.01 },
    ].forEach(({ f, g }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      gain.gain.setValueAtTime(g, ctx.currentTime);
      osc.connect(gain);
      gain.connect(master);
      osc.start();
    });
  }

  private scheduleWildlife() {
    const tick = () => {
      if (this.isRunning() && this.ctx && this.masterGain) {
        if (this.depthRatio < 0.56) {
          this.emitSongbird();
        } else {
          this.emitTwilightCricket();
        }
      }
      this.wildlifeTimer = window.setTimeout(tick, 2200 + Math.random() * 3400);
    };
    this.wildlifeTimer = window.setTimeout(tick, 1200);
  }

  private emitSongbird() {
    if (!this.isRunning() || !this.ctx || !this.masterGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const pan = (Math.random() - 0.5) * 1.5;
      const notes = 2 + Math.floor(Math.random() * 2);
      const base = 1750 + Math.random() * 750;

      for (let i = 0; i < notes; i++) {
        const t0 = now + i * (0.14 + Math.random() * 0.06);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const f1 = base * (i % 2 === 0 ? 1 : 1.18);
        const f2 = f1 * (1.16 + Math.random() * 0.14);
        osc.frequency.setValueAtTime(f1, t0);
        osc.frequency.exponentialRampToValueAtTime(f2, t0 + 0.065);
        osc.frequency.exponentialRampToValueAtTime(f1 * 0.96, t0 + 0.12);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.024, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);

        osc.connect(gain);
        if (typeof ctx.createStereoPanner === "function") {
          const p = ctx.createStereoPanner();
          p.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
          gain.connect(p);
          p.connect(this.masterGain);
        } else {
          gain.connect(this.masterGain);
        }
        osc.start(t0);
        osc.stop(t0 + 0.15);
      }
    } catch {
      // ignore
    }
  }

  private emitTwilightCricket() {
    if (!this.isRunning() || !this.ctx || !this.masterGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const pan = (Math.random() - 0.5) * 1.6;
      const pulses = 3 + Math.floor(Math.random() * 3);
      const freq = 3900 + Math.random() * 450;

      for (let i = 0; i < pulses; i++) {
        const t0 = now + i * 0.068;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.011, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.052);

        osc.connect(gain);
        if (typeof ctx.createStereoPanner === "function") {
          const p = ctx.createStereoPanner();
          p.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
          gain.connect(p);
          p.connect(this.masterGain);
        } else {
          gain.connect(this.masterGain);
        }
        osc.start(t0);
        osc.stop(t0 + 0.06);
      }
    } catch {
      // ignore
    }
  }

  private scheduleForestChimes() {
    // Mystical pentatonic emerald forest harmonic swells (D major pentatonic)
    const pentatonic = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33];
    const tick = () => {
      if (this.isRunning() && this.ctx && this.masterGain) {
        try {
          const ctx = this.ctx;
          const now = ctx.currentTime;
          const f = pentatonic[Math.floor(Math.random() * pentatonic.length)];
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const lpf = ctx.createBiquadFilter();
          lpf.type = "lowpass";
          lpf.frequency.setValueAtTime(900, now);

          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.018 + this.depthRatio * 0.012, now + 0.9);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

          osc.connect(lpf);
          lpf.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 4.0);
        } catch {
          // ignore
        }
      }
      this.chimeTimer = window.setTimeout(tick, 5500 + Math.random() * 5500);
    };
    this.chimeTimer = window.setTimeout(tick, 2800);
  }

  /** Lush leaf-curtain rustle whoosh + magical wood-flute bloom when entering/exiting the Rainforest! */
  public playFoliagePart() {
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 0.95;
      const buf = ctx.createBuffer(2, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < d.length; i++) {
          d[i] = Math.random() * 2 - 1;
        }
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(1.5, now);
      filter.frequency.setValueAtTime(480, now);
      filter.frequency.exponentialRampToValueAtTime(1950, now + 0.36);
      filter.frequency.exponentialRampToValueAtTime(620, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);

      // Warm ascending emerald flute harmonic bloom
      [369.99, 440.0, 587.33].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        const t0 = now + 0.08 + idx * 0.07;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t0);
        og.gain.setValueAtTime(0.0001, t0);
        og.gain.linearRampToValueAtTime(0.055, t0 + 0.05);
        og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
        osc.connect(og);
        og.connect(this.sfxGain!);
        osc.start(t0);
        osc.stop(t0 + 0.6);
      });
    } catch {
      // ignore
    }
  }

  /** Warm bamboo/marimba tactile chime on forest interactions */
  public playWoodChime() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [440, 587.33, 659.25];
      const base = notes[Math.floor(Math.random() * notes.length)];
      [base, base * 1.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + idx * 0.045;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.07, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t0);
        osc.stop(t0 + 0.32);
      });
    } catch {
      // ignore
    }
  }

  /** Subtle tactile hollow bamboo detent tap when catching & pausing at a forest clearing */
  public playCheckpointTick() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // ignore
    }
  }

  /** Crisp organic rustle when flying through mossy archways & hanging tropical ferns */
  private lastBrushTs = 0;
  public playLeafBrush(intensity = 0.75) {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    const nowMs = performance.now();
    if (nowMs - this.lastBrushTs < 480) return;
    this.lastBrushTs = nowMs;

    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 0.42;
      const buf = ctx.createBuffer(2, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let prev = 0;
        for (let i = 0; i < d.length; i++) {
          const w = Math.random() * 2 - 1;
          prev = prev * 0.4 + w * 0.6;
          d[i] = prev;
        }
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.14);
      filter.frequency.exponentialRampToValueAtTime(780, now + dur);

      const gain = ctx.createGain();
      const peak = Math.min(0.14, 0.08 + intensity * 0.05);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
    } catch {
      // ignore
    }
  }

  public destroyTimers() {
    if (this.wildlifeTimer) clearTimeout(this.wildlifeTimer);
    if (this.chimeTimer) clearTimeout(this.chimeTimer);
  }
}

export const forestAudio = new ForestAudioEngine();
