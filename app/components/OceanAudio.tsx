"use client";

import { useEffect, useRef } from "react";

/**
 * Shared singleton Web Audio graph for authentic submerged oceanarium acoustics:
 * - Warm dual-filtered deep-water submersion current (brown noise + breathing LFO)
 * - Organic stereo-panned rising ambient bubble gurgles every ~1.4-3.4s
 * - Soft distant deep-sea harmonic swells (calm, meditative aquarium feel)
 * - Crisp tactile SFX: bubble pop, liquid hover shimmer, pearl chime, water droplet
 */
class OceanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private waterFilter: BiquadFilterNode | null = null;
  private surfGain: GainNode | null = null;
  private submergedRatio = 0; // 0 = sunny beach waves, 1 = deep underwater
  private started = false;
  private enabled = true;
  private bubbleTimer: number | null = null;
  private swellTimer: number | null = null;

  public setSubmersion(ratio: number) {
    this.submergedRatio = Math.max(0, Math.min(1, ratio));
    if (!this.ctx || !this.waterFilter) return;
    const now = this.ctx.currentTime;
    // Smoothly sweep filter from sunlit beach surf (1250Hz) -> muffled deep ocean (210Hz)!
    const targetFreq = 1250 - this.submergedRatio * 1040;
    this.waterFilter.frequency.setTargetAtTime(targetFreq, now, 0.18);
    if (this.surfGain) {
      // Gentle shore surf wave shimmer fades out once fully underwater
      this.surfGain.gain.setTargetAtTime((1 - this.submergedRatio) * 0.16, now, 0.22);
    }
  }

  public isRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === "running" && this.enabled);
  }

  public unlockAndStart(shouldEnable: boolean) {
    this.enabled = shouldEnable;
    if (typeof window === "undefined") return;

    if (!shouldEnable) {
      this.fadeMaster(0.0001, 0.4);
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
        sfx.gain.setValueAtTime(0.65, ctx.currentTime);
        sfx.connect(master);
        this.sfxGain = sfx;

        this.buildAmbientBed(ctx, master);
        this.scheduleAmbientBubbles();
        this.scheduleOceanSwells();
        this.started = true;
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      if (this.started && this.enabled) {
        this.fadeMaster(0.55, 1.1);
      }
    } catch {
      // Gracefully ignore audio restrictions
    }
  }

  private fadeMaster(target: number, seconds: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + seconds);
  }

  private buildAmbientBed(ctx: AudioContext, master: GainNode) {
    // 1. Deep submerged ocean current (warm brown noise through dual lowpass/bandpass water filters)
    const length = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.022 * white) / 1.022;
        data[i] = last * 3.1;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Adaptive ocean filter: bright rolling beach surf above water -> muffled deep water when submerged!
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(1250 - this.submergedRatio * 1040, ctx.currentTime);
    lowpass.Q.setValueAtTime(1.6, ctx.currentTime);
    this.waterFilter = lowpass;

    // Slow gentle rolling wave rhythm LFO (both lapping beach surf & underwater currents)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
    lfoGain.gain.setValueAtTime(95, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start();

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.42, ctx.currentTime);

    noise.connect(lowpass);
    lowpass.connect(bedGain);
    bedGain.connect(master);
    noise.start();

    // 2. Sunlit Shore Surf Wash Layer (audible on sandy beach, fades gently upon diving underwater)
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = "bandpass";
    surfFilter.frequency.setValueAtTime(780, ctx.currentTime);
    surfFilter.Q.setValueAtTime(1.1, ctx.currentTime);

    const surfGain = ctx.createGain();
    surfGain.gain.setValueAtTime((1 - this.submergedRatio) * 0.16, ctx.currentTime);
    this.surfGain = surfGain;

    noise.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(master);

    // 3. Serene submerged harmonic bed (warm soft sine intervals C2 + G2 + D3)
    const droneFreqs = [
      { f: 65.41, g: 0.036 },
      { f: 130.81, g: 0.022 },
      { f: 196.0, g: 0.012 },
    ];
    droneFreqs.forEach(({ f, g }) => {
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

  private scheduleAmbientBubbles() {
    const trigger = () => {
      // Only emit submerged stereo bubbles once diver is under the waves!
      if (this.isRunning() && this.submergedRatio > 0.35 && this.ctx && this.masterGain) {
        const count = 1 + Math.floor(Math.random() * 3);
        const pan = (Math.random() - 0.5) * 1.4;
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => this.emitSingleAmbientBubble(pan), i * (75 + Math.random() * 90));
        }
      }
      this.bubbleTimer = window.setTimeout(trigger, 1400 + Math.random() * 2400);
    };
    this.bubbleTimer = window.setTimeout(trigger, 900);
  }

  private emitSingleAmbientBubble(panVal: number) {
    if (!this.isRunning() || !this.ctx || !this.masterGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = "bandpass";
      const startF = 240 + Math.random() * 260;
      const endF = startF * (1.75 + Math.random() * 0.5);
      filter.frequency.setValueAtTime(startF * 1.3, now);
      filter.Q.setValueAtTime(2.5, now);

      osc.type = "sine";
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(endF, now + 0.09);

      const peak = 0.025 + Math.random() * 0.025;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(filter);
      filter.connect(gain);

      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, panVal)), now);
        gain.connect(panner);
        panner.connect(this.masterGain);
      } else {
        gain.connect(this.masterGain);
      }

      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // ignore
    }
  }

  private scheduleOceanSwells() {
    // Occasional serene distant underwater resonance (like distant marine harmonics)
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0];
    const trigger = () => {
      if (this.isRunning() && this.ctx && this.masterGain) {
        try {
          const ctx = this.ctx;
          const now = ctx.currentTime;
          const freq = notes[Math.floor(Math.random() * notes.length)];
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 4.5);

          filter.type = "lowpass";
          filter.frequency.setValueAtTime(520, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.022, now + 1.6);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 5.0);
        } catch {
          // ignore
        }
      }
      this.swellTimer = window.setTimeout(trigger, 6500 + Math.random() * 6500);
    };
    this.swellTimer = window.setTimeout(trigger, 3200);
  }

  /** Crisp, tactile water-bubble POP + sparkling droplets when popping a Project Bubble! */
  public playBubblePop() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // Primary hollow bubble pop chirp
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.085);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.14);

      // Shimmering secondary water droplet sparkles
      [587.33, 880, 1174.66].forEach((f, idx) => {
        const drop = ctx.createOscillator();
        const dg = ctx.createGain();
        const t0 = now + 0.03 + idx * 0.035;
        drop.type = "sine";
        drop.frequency.setValueAtTime(f, t0);
        drop.frequency.exponentialRampToValueAtTime(f * 1.18, t0 + 0.14);
        dg.gain.setValueAtTime(0.0001, t0);
        dg.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
        dg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        drop.connect(dg);
        dg.connect(this.sfxGain!);
        drop.start(t0);
        drop.stop(t0 + 0.24);
      });
    } catch {
      // ignore
    }
  }

  /** Ultra-gentle liquid ripple ping when hovering a water bubble */
  public playBubbleHover() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      const base = 420 + Math.random() * 140;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.08);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // ignore
    }
  }

  /** Warm submerged crystalline pearl chime when selecting voyage pearls or award vitrines */
  public playPearlChime() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + idx * 0.055;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t0);

        const lpf = ctx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.frequency.setValueAtTime(1100, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.065, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);

        osc.connect(lpf);
        lpf.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(t0);
        osc.stop(t0 + 0.4);
      });
    } catch {
      // ignore
    }
  }

  /** Visceral water-plunge SPLASH + rushing underwater bubble surge when diving beneath the waves! */
  public playDiveSplash() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      // 1. White-noise splash whoosh sweeping bright -> deep muffled underwater
      const dur = 1.35;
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
      filter.Q.setValueAtTime(1.1, now);
      filter.frequency.setValueAtTime(1850, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 1.15);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);

      // 2. Deep underwater sub-bass plunge thump (like diving beneath surface)
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(135, now);
      thump.frequency.exponentialRampToValueAtTime(42, now + 0.42);
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      thump.connect(tGain);
      tGain.connect(this.sfxGain);
      thump.start(now);
      thump.stop(now + 0.5);

      // 3. Cascading chorus of rushing rising plunge bubbles
      for (let i = 0; i < 10; i++) {
        const delay = 0.08 + i * 0.075 + Math.random() * 0.04;
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        const t0 = now + delay;
        const f0 = 220 + Math.random() * 340;
        bOsc.type = "sine";
        bOsc.frequency.setValueAtTime(f0, t0);
        bOsc.frequency.exponentialRampToValueAtTime(f0 * 2.1, t0 + 0.1);
        bGain.gain.setValueAtTime(0.0001, t0);
        bGain.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
        bOsc.connect(bGain);
        bGain.connect(this.sfxGain);
        bOsc.start(t0);
        bOsc.stop(t0 + 0.14);
      }
    } catch {
      // ignore
    }
  }

  /** Soft droplet plop on open water click */
  public playWaterDrop() {
    if (!this.isRunning() || !this.ctx || !this.sfxGain) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const baseFreq = 290 + Math.random() * 190;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.1);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // ignore
    }
  }

  public destroyTimers() {
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    if (this.swellTimer) clearTimeout(this.swellTimer);
  }
}

export const oceanAudio = new OceanAudioEngine();

/**
 * React hook managing ambient underwater soundscape with graceful browser autoplay unlock
 * on first pointer/keyboard interaction so underwater sound begins effortlessly!
 */
export function useOceanSoundscape(enabled: boolean, onAutoUnlocked?: () => void) {
  const enabledRef = useRef(enabled);
  const unlockedRef = useRef(false);

  useEffect(() => {
    enabledRef.current = enabled;
    oceanAudio.unlockAndStart(enabled);
  }, [enabled]);

  useEffect(() => {
    const unlockOnce = () => {
      if (enabledRef.current) {
        oceanAudio.unlockAndStart(true);
        if (!unlockedRef.current && oceanAudio.isRunning()) {
          unlockedRef.current = true;
          onAutoUnlocked?.();
        }
      }
    };

    const handleWaterClick = (e: MouseEvent) => {
      unlockOnce();
      const target = e.target as HTMLElement | null;
      // Avoid double SFX when clicking interactive bubble/pearl buttons (they trigger their own pop/chime)
      if (target?.closest("[data-ocean-sfx='custom']")) return;
      oceanAudio.playWaterDrop();
    };

    let lastSubmerged = false;
    const handleScrollSubmersion = () => {
      const wState = window as unknown as { __OCEAN_SUBMERSION__?: number };
      let ratio = wState.__OCEAN_SUBMERSION__;
      if (typeof ratio !== "number") {
        const topEl = document.getElementById("top");
        const heroH = topEl ? topEl.offsetHeight : window.innerHeight;
        ratio = Math.max(0, Math.min(1, (window.scrollY - heroH * 0.2) / (heroH * 0.45)));
      }
      oceanAudio.setSubmersion(ratio);
      if (ratio >= 0.48 && !lastSubmerged) {
        lastSubmerged = true;
        oceanAudio.playDiveSplash();
      } else if (ratio < 0.22) {
        lastSubmerged = false;
      }
    };

    handleScrollSubmersion();
    window.addEventListener("scroll", handleScrollSubmersion, { passive: true });
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.addEventListener("click", handleWaterClick, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollSubmersion);
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
      window.removeEventListener("click", handleWaterClick);
    };
  }, [onAutoUnlocked]);
}
