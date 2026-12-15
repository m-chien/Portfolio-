"use client";

import { ArrowDown, ArrowUpRight, Copy, FileDown, Trees, Waves } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { aquariumAssets, copy, type Language } from "./aquarium-data";

interface Seagull {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  wingPhase: number;
  wingSpeed: number;
  alpha: number;
}

interface WaterSparkle {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
}

interface SplashDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface PlungeBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  wobble: number;
}

interface DolphinJump {
  active: boolean;
  t: number; // 0..1 jump arc
  startX: number;
  dir: 1 | -1;
  baseY: number;
  spanX: number;
  arcH: number;
  size: number;
  splashStartDone: boolean;
  splashEndDone: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Zone 0: 235vh Sticky "Sunlit Tropical Beach -> Ocean Plunge Portal" Cinema Stage!
 * - At top (progress 0.0): Alive sunlit tropical beach with 3D mouse-parallax palm fronds,
 *   leaping dolphins arcing out of turquoise waves with spray, bobbing sailboat on the horizon,
 *   lively white seagulls, diamond ocean glints, and lacy rolling surf foam on real golden sand.
 * - As you scroll down (progress 0.08 -> 0.72): True National Geographic over-under split-shot!
 *   A live 60fps undulating liquid wave surface physically rises from bottom to top across the screen,
 *   revealing the sunlit underwater oceanarium, blazing caustic shafts, real swimming fish below the wave,
 *   and an explosive surge of rising splash bubbles + dive splash sound!
 */
export function BeachHero({
  language,
  onCopyEmail,
  onEnterForest,
  paused = false,
  gyro,
}: {
  language: Language;
  onCopyEmail: () => void;
  onEnterForest?: () => void;
  paused?: boolean;
  gyro?: { x: number; y: number; active: boolean };
}) {
  const t = copy[language];
  const isVi = language === "vi";
  const [palmHovered, setPalmHovered] = useState(false);

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const beachClipRef = useRef<HTMLDivElement | null>(null);
  const beachPhotoRef = useRef<HTMLImageElement | null>(null);
  const heroTextRef = useRef<HTMLDivElement | null>(null);
  const palmLeftRef = useRef<HTMLButtonElement | null>(null);
  const palmRightRef = useRef<HTMLImageElement | null>(null);
  const underPhotoRef = useRef<HTMLImageElement | null>(null);
  const subWelcomeRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gyroRef = useRef(gyro);
  const pausedRef = useRef(paused);

  useEffect(() => {
    gyroRef.current = gyro;
  }, [gyro]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = fxCanvasRef.current;
    const runway = runwayRef.current;
    if (!canvas || !runway) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Smooth 3D mouse parallax state
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", resize);

    // 1. Lively Flock of White Coastal Seagulls
    const gulls: Seagull[] = [
      { x: w * 0.14, y: h * 0.18, vx: 0.82, vy: -0.04, size: 36, wingPhase: 0.2, wingSpeed: 0.088, alpha: 0.96 },
      { x: w * 0.22, y: h * 0.13, vx: 0.68, vy: -0.02, size: 25, wingPhase: 1.5, wingSpeed: 0.098, alpha: 0.86 },
      { x: w * 0.3, y: h * 0.24, vx: 0.74, vy: 0.02, size: 29, wingPhase: 3.1, wingSpeed: 0.09, alpha: 0.9 },
      { x: w * 0.76, y: h * 0.16, vx: -0.72, vy: 0.03, size: 32, wingPhase: 2.2, wingSpeed: 0.085, alpha: 0.94 },
      { x: w * 0.85, y: h * 0.22, vx: -0.58, vy: -0.02, size: 23, wingPhase: 4.0, wingSpeed: 0.096, alpha: 0.8 },
      { x: w * 0.62, y: h * 0.11, vx: 0.5, vy: 0.01, size: 19, wingPhase: 0.9, wingSpeed: 0.102, alpha: 0.7 },
      { x: w * 0.44, y: h * 0.12, vx: -0.46, vy: 0.02, size: 17, wingPhase: 2.7, wingSpeed: 0.106, alpha: 0.64 },
    ];

    // 2. Diamond Sunlight Glints Across the Turquoise Ocean Strip
    const sparkles: WaterSparkle[] = Array.from({ length: 62 }, () => ({
      x: Math.random(),
      y: 0.505 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: 1.5 + Math.random() * 2.6,
      size: 2.2 + Math.random() * 4.2,
    }));

    // 3. Distant Gleaming Sailboat gliding calmly on the ocean horizon
    const sailboat = { x: w * 0.78, vx: -0.14 };

    // 4. Breaching Dolphins leaping gracefully out of the turquoise sea with white spray!
    const dolphins: DolphinJump[] = [
      {
        active: true,
        t: 0.15,
        startX: w * 0.24,
        dir: 1,
        baseY: h * 0.62,
        spanX: 150,
        arcH: 64,
        size: 32,
        splashStartDone: false,
        splashEndDone: false,
      },
      {
        active: false,
        t: 0,
        startX: w * 0.68,
        dir: -1,
        baseY: h * 0.6,
        spanX: 135,
        arcH: 54,
        size: 26,
        splashStartDone: false,
        splashEndDone: false,
      },
    ];
    let dolphinCooldown = 1.6;
    const sprayDrops: SplashDroplet[] = [];

    // 5. Explosive Underwater Plunge Splash Bubbles (erupt when breaking through the wave line!)
    const plungeBubbles: PlungeBubble[] = [];

    const spawnSpray = (sx: number, sy: number, count = 14) => {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.15 + Math.random() * 0.7);
        const spd = 1.4 + Math.random() * 3.4;
        sprayDrops.push({
          x: sx + (Math.random() - 0.5) * 18,
          y: sy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 1.5 + Math.random() * 2.8,
          alpha: 0.92,
        });
      }
    };

    const spawnPlungeCurtain = (waveY: number, intensity: number) => {
      const count = Math.min(18, Math.ceil(intensity * 10));
      for (let i = 0; i < count; i++) {
        const rx = Math.random() * w;
        plungeBubbles.push({
          x: rx,
          y: waveY + Math.random() * 70,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -2.2 - Math.random() * 5.8,
          r: Math.random() < 0.2 ? 6 + Math.random() * 9 : 1.8 + Math.random() * 4.5,
          alpha: 0.5 + Math.random() * 0.45,
          wobble: Math.random() * Math.PI * 2,
        });
      }
      if (plungeBubbles.length > 220) {
        plungeBubbles.splice(0, plungeBubbles.length - 220);
      }
    };

    const drawSeagull = (g: Seagull) => {
      const flapCycle = Math.sin(g.wingPhase);
      const glideMod = Math.sin(g.wingPhase * 0.24) > 0.42 ? 0.22 : 1;
      const flap = flapCycle * glideMod;
      const s = g.size;
      const tipY = -s * 0.44 * flap;
      const bendY = -s * 0.22 * Math.max(-0.25, flap) - s * 0.13;

      ctx.save();
      ctx.translate(g.x, g.y);
      if (g.vx < 0) ctx.scale(-1, 1);
      ctx.globalAlpha = g.alpha;

      // Crisp depth shadow under wing
      ctx.strokeStyle = "rgba(8, 47, 73, 0.42)";
      ctx.lineWidth = Math.max(2.6, s * 0.12);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-s * 0.95, tipY + 2);
      ctx.quadraticCurveTo(-s * 0.42, bendY + 2, 0, 2);
      ctx.quadraticCurveTo(s * 0.44, bendY + 2, s * 0.92, tipY * 0.92 + 2);
      ctx.stroke();

      // Luminous white wings
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2.2, s * 0.11);
      ctx.beginPath();
      ctx.moveTo(-s * 0.8, tipY * 0.84);
      ctx.quadraticCurveTo(-s * 0.38, bendY, 0, 0);
      ctx.quadraticCurveTo(s * 0.4, bendY, s * 0.78, tipY * 0.78);
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.ellipse(0, 1, s * 0.22, s * 0.065, -0.05, 0, Math.PI * 2);
      ctx.fill();

      // Dark slate outer wingtips
      ctx.strokeStyle = "#1e3a5f";
      ctx.lineWidth = Math.max(1.8, s * 0.085);
      ctx.beginPath();
      ctx.moveTo(-s * 0.74, tipY * 0.78);
      ctx.lineTo(-s * 0.98, tipY);
      ctx.moveTo(s * 0.72, tipY * 0.72);
      ctx.lineTo(s * 0.95, tipY * 0.92);
      ctx.stroke();

      ctx.restore();
    };

    const drawSailboat = (sx: number, sy: number, time: number) => {
      const bob = Math.sin(time * 1.6) * 2.2;
      const tilt = Math.cos(time * 1.3) * 0.045;
      ctx.save();
      ctx.translate(sx, sy + bob);
      ctx.rotate(tilt);

      // Soft reflection ripple on sea
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.beginPath();
      ctx.ellipse(0, 5, 16, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp dark-navy yacht hull
      ctx.fillStyle = "#083344";
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(15, 0);
      ctx.lineTo(10, 4.5);
      ctx.lineTo(-11, 4.5);
      ctx.closePath();
      ctx.fill();

      // Sunlit billowing white main sail + jib sail
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -28);
      ctx.quadraticCurveTo(13, -15, 11, -1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(240, 253, 250, 0.82)";
      ctx.beginPath();
      ctx.moveTo(-2, -1);
      ctx.lineTo(-2, -23);
      ctx.quadraticCurveTo(-12, -11, -10, -1);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const drawBreachingDolphin = (d: DolphinJump) => {
      if (!d.active) return;
      const x = d.startX + d.dir * d.spanX * d.t;
      const arc = 4 * d.t * (1 - d.t); // 0 -> 1 -> 0 clean parabola
      const y = d.baseY - arc * d.arcH;

      // Tangent angle along jump parabola
      const dx = d.dir * d.spanX;
      const dy = -4 * (1 - 2 * d.t) * d.arcH;
      const angle = Math.atan2(dy, dx);
      const s = d.size;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      if (d.dir < 0) ctx.scale(1, -1);

      // Sleek gleaming ocean-slate dolphin body with sunlit silver belly
      const grad = ctx.createLinearGradient(0, -s * 0.35, 0, s * 0.35);
      grad.addColorStop(0, "#0c4a6e");
      grad.addColorStop(0.55, "#0284c7");
      grad.addColorStop(1, "#e0f2fe");
      ctx.fillStyle = grad;

      // Curved sleek body + beak + tail fluke
      ctx.beginPath();
      ctx.moveTo(s * 0.95, 0); // nose/beak tip
      ctx.quadraticCurveTo(s * 0.65, -s * 0.14, s * 0.32, -s * 0.28);
      // Curved dorsal fin
      ctx.quadraticCurveTo(s * 0.05, -s * 0.56, -s * 0.12, -s * 0.24);
      ctx.quadraticCurveTo(-s * 0.52, -s * 0.15, -s * 0.9, -s * 0.05);
      // Tail flukes
      ctx.lineTo(-s * 1.15, -s * 0.28);
      ctx.quadraticCurveTo(-s * 0.98, 0, -s * 1.12, s * 0.24);
      ctx.lineTo(-s * 0.85, s * 0.08);
      ctx.quadraticCurveTo(-s * 0.35, s * 0.26, s * 0.28, s * 0.2);
      ctx.quadraticCurveTo(s * 0.62, s * 0.14, s * 0.95, 0);
      ctx.closePath();
      ctx.fill();

      // Sunlit glossy rim highlight on back
      ctx.strokeStyle = "rgba(224, 242, 254, 0.8)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s * 0.72, -s * 0.08);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.28, -s * 0.52, -s * 0.12);
      ctx.stroke();

      ctx.restore();
    };

    let animId = 0;
    let time = 0;
    let lastProgress = 0;

    const render = () => {
      if (pausedRef.current) {
        animId = requestAnimationFrame(render);
        return;
      }
      time += 0.016;

      // Smooth 3D pointer/gyroscope parallax
      const g = gyroRef.current;
      const targetPX = g?.active ? g.x : mouse.tx;
      const targetPY = g?.active ? g.y : mouse.ty;
      mouse.x = lerp(mouse.x, targetPX, 0.07);
      mouse.y = lerp(mouse.y, targetPY, 0.07);

      // Compute exact scroll progress across the 235vh Plunge Runway (0 = beach, 1 = deep underwater)
      const rect = runway.getBoundingClientRect();
      const scrollRange = Math.max(1, runway.offsetHeight - h);
      const progress = clamp(-rect.top / scrollRange, 0, 1);
      const progressVel = progress - lastProgress;
      lastProgress = progress;

      // Normalized dive phase:
      // 0.00 -> 0.12: Resting on sunny beach (wave rests gently at bottom 91% height)
      // 0.12 -> 0.66: DRAMATIC OVER-UNDER SPLIT-SHOT! Liquid wave sweeps up from 91% -> -12%
      // 0.66 -> 1.00: Fully submerged inside glowing sunlit Oceanarium!
      const divePhase = clamp((progress - 0.08) / 0.58, 0, 1);
      const easedDive = divePhase < 0.5
        ? 2 * divePhase * divePhase
        : 1 - Math.pow(-2 * divePhase + 2, 2) / 2;

      const waveBaseY = lerp(h * 0.92, -h * 0.12, easedDive);
      const waveAmp = lerp(12, 34, Math.sin(divePhase * Math.PI)) + Math.min(28, Math.abs(progressVel) * 900);

      // Expose live waterline & submersion ratio globally for AquariumWorld.tsx + OceanAudio.tsx + Nav!
      const globalWin = window as unknown as {
        __OCEAN_WATERLINE_Y__?: number;
        __OCEAN_SUBMERSION__?: number;
      };
      // When runway scrolls completely off top of viewport, waterline is <= 0 (fully submerged!)
      globalWin.__OCEAN_WATERLINE_Y__ = rect.bottom <= h ? 0 : waveBaseY;
      globalWin.__OCEAN_SUBMERSION__ = divePhase;

      // 1. Apply Live Animated Wave Clip-Path to the Sunlit Beach Layer (ZERO React re-render overhead!)
      if (beachClipRef.current) {
        if (waveBaseY <= -h * 0.08) {
          beachClipRef.current.style.clipPath = "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)";
          beachClipRef.current.style.visibility = "hidden";
        } else {
          beachClipRef.current.style.visibility = "visible";
          const pts: string[] = ["0% 0%", "100% 0%"];
          const steps = 20;
          for (let i = steps; i >= 0; i--) {
            const xPct = (i / steps) * 100;
            const xNorm = i / steps;
            const yPx =
              waveBaseY +
              Math.sin(xNorm * Math.PI * 3.2 + time * 2.8) * waveAmp +
              Math.cos(xNorm * Math.PI * 5.8 - time * 1.9) * (waveAmp * 0.38);
            const yPct = clamp((yPx / h) * 100, -10, 110);
            pts.push(`${xPct.toFixed(1)}% ${yPct.toFixed(2)}%`);
          }
          beachClipRef.current.style.clipPath = `polygon(${pts.join(", ")})`;
        }
      }

      // 2. Apply 3D Camera Dive Zoom + Parallax to Beach Photo, Palms, Text & Underwater Oceanarium
      if (beachPhotoRef.current) {
        const bScale = 1.04 + easedDive * 0.34;
        const bX = mouse.x * -14;
        const bY = mouse.y * -10 - easedDive * 75;
        beachPhotoRef.current.style.transform = `translate3d(${bX.toFixed(1)}px, ${bY.toFixed(1)}px, 0) scale(${bScale.toFixed(3)})`;
      }

      if (palmLeftRef.current) {
        const pX = mouse.x * -24 - easedDive * 175;
        const pY = mouse.y * -14 - easedDive * 90;
        const palmFade = clamp(1 - (progress - 0.14) / 0.32, 0, 1);
        palmLeftRef.current.style.transform = `translate3d(${pX.toFixed(1)}px, ${pY.toFixed(1)}px, 0) scale(${(1 + easedDive * 0.28).toFixed(3)})`;
        palmLeftRef.current.style.opacity = palmFade.toFixed(3);
        palmLeftRef.current.style.pointerEvents = palmFade < 0.2 ? "none" : "auto";
      }

      if (palmRightRef.current) {
        const pX = mouse.x * -28 + easedDive * 140;
        const pY = mouse.y * -20 - easedDive * 110;
        palmRightRef.current.style.transform = `translate3d(${pX.toFixed(1)}px, ${pY.toFixed(1)}px, 0) scaleX(-1) scale(${(1 + easedDive * 0.45).toFixed(3)})`;
      }

      if (heroTextRef.current) {
        const textFade = clamp(1 - (progress - 0.04) / 0.28, 0, 1);
        const textY = -easedDive * 130;
        heroTextRef.current.style.opacity = textFade.toFixed(3);
        heroTextRef.current.style.transform = `translate3d(${(mouse.x * -8).toFixed(1)}px, ${textY.toFixed(1)}px, 0)`;
        heroTextRef.current.style.pointerEvents = textFade < 0.15 ? "none" : "auto";
      }

      if (underPhotoRef.current) {
        const uScale = lerp(1.22, 1.02, clamp(progress, 0, 1));
        const uX = mouse.x * -12;
        const uY = mouse.y * -8;
        underPhotoRef.current.style.transform = `translate3d(${uX.toFixed(1)}px, ${uY.toFixed(1)}px, 0) scale(${uScale.toFixed(3)})`;
      }

      if (subWelcomeRef.current) {
        // Blooms serenely right after the splash clears underwater (progress 0.56 -> 0.96)
        const fadeIn = clamp((progress - 0.52) / 0.22, 0, 1);
        const fadeOut = clamp(1 - (progress - 0.88) / 0.12, 0, 1);
        const opacity = fadeIn * fadeOut;
        const yOff = (1 - fadeIn) * 32;
        subWelcomeRef.current.style.opacity = opacity.toFixed(3);
        subWelcomeRef.current.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
      }

      // 3. Render 60fps Full-Viewport Coastal & Plunge Canvas!
      ctx.clearRect(0, 0, w, h);

      // === A. ABOVE-WATER LIVING TROPICAL COAST (clipped above waveBaseY!) ===
      if (waveBaseY > 10) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w, 0);
        for (let i = 20; i >= 0; i--) {
          const xNorm = i / 20;
          const xPx = xNorm * w;
          const yPx =
            waveBaseY +
            Math.sin(xNorm * Math.PI * 3.2 + time * 2.8) * waveAmp +
            Math.cos(xNorm * Math.PI * 5.8 - time * 1.9) * (waveAmp * 0.38);
          ctx.lineTo(xPx, yPx);
        }
        ctx.closePath();
        ctx.clip();

        // A1. Distant Gleaming Sailboat on the Horizon
        if (!reducedMotion) {
          sailboat.x += sailboat.vx;
          if (sailboat.x < -50) sailboat.x = w + 50;
        }
        drawSailboat(sailboat.x + mouse.x * -10, h * 0.495 - easedDive * 65, time);

        // A2. Twinkling Diamond Sun Glints on the Real Turquoise Ocean Strip
        sparkles.forEach((sp) => {
          const twinkle = Math.pow(Math.max(0, Math.sin(time * sp.speed + sp.phase)), 5);
          if (twinkle < 0.08) return;
          const px = sp.x * w + Math.sin(time * 0.6 + sp.phase) * 6 + mouse.x * -12;
          const py = sp.y * h - easedDive * 70;
          const r = sp.size * twinkle;

          ctx.save();
          ctx.translate(px, py);
          ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.94})`;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.6);
          ctx.quadraticCurveTo(0, 0, r * 1.9, 0);
          ctx.quadraticCurveTo(0, 0, 0, r * 1.6);
          ctx.quadraticCurveTo(0, 0, -r * 1.9, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });

        // A3. Soft sunlit wet-sand shimmer at shoreline edge (blends naturally into real beach photo)
        const surfSurge = Math.sin(time * 1.2) * 8;
        const surfY = h * 0.745 + surfSurge - easedDive * 72;
        const surfGrad = ctx.createLinearGradient(0, surfY - 8, 0, surfY + 12);
        surfGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        surfGrad.addColorStop(0.5, `rgba(240, 253, 250, ${0.22 + 0.12 * Math.sin(time * 1.2)})`);
        surfGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = surfGrad;
        ctx.fillRect(0, surfY - 8, w, 20);

        // A4. Breaching Dolphins Leaping Gracefully Out of the Turquoise Sea!
        if (!reducedMotion) {
          dolphinCooldown -= 0.016;
          dolphins.forEach((d, idx) => {
            if (d.active) {
              if (!d.splashStartDone && d.t > 0.04) {
                d.splashStartDone = true;
                spawnSpray(d.startX, d.baseY - easedDive * 70, 12);
              }
              d.t += 0.011;
              if (!d.splashEndDone && d.t > 0.94) {
                d.splashEndDone = true;
                spawnSpray(d.startX + d.dir * d.spanX, d.baseY - easedDive * 70, 16);
              }
              if (d.t >= 1.02) {
                d.active = false;
              }
              drawBreachingDolphin({ ...d, baseY: d.baseY - easedDive * 70 });
            } else if (dolphinCooldown <= 0) {
              d.active = true;
              d.t = 0;
              d.dir = idx === 0 ? 1 : -1;
              d.startX = idx === 0 ? w * (0.15 + Math.random() * 0.28) : w * (0.58 + Math.random() * 0.25);
              d.baseY = h * (0.58 + Math.random() * 0.08);
              d.splashStartDone = false;
              d.splashEndDone = false;
              dolphinCooldown = 2.6 + Math.random() * 2.2;
            }
          });
        }

        // Dolphin White Water Spray Droplets
        for (let i = sprayDrops.length - 1; i >= 0; i--) {
          const sp = sprayDrops[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.14;
          sp.alpha -= 0.022;
          if (sp.alpha <= 0) {
            sprayDrops.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${sp.alpha})`;
          ctx.fill();
        }

        // A5. Lively White Coastal Seagulls Soaring Across the Sky
        gulls.forEach((g) => {
          if (!reducedMotion) {
            g.x += g.vx;
            g.y += g.vy + Math.sin(time * 1.05 + g.wingPhase) * 0.25;
            g.wingPhase += g.wingSpeed;
            if (g.x > w + 75) {
              g.x = -75;
              g.y = h * (0.1 + Math.random() * 0.2);
            } else if (g.x < -75) {
              g.x = w + 75;
              g.y = h * (0.1 + Math.random() * 0.2);
            }
          }
          drawSeagull({ ...g, y: g.y - easedDive * 60 });
        });

        ctx.restore();
      }

      // === B. THE LUMINOUS 3D RISING LIQUID WATERLINE MENISCUS & FOAM CREST ===
      if (waveBaseY > -40 && waveBaseY < h + 40) {
        ctx.save();
        // Translucent shimmering cyan-aqua underwater meniscus band right under the surface
        const bandGrad = ctx.createLinearGradient(0, waveBaseY - 36, 0, waveBaseY + 56);
        bandGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        bandGrad.addColorStop(0.32, "rgba(240, 253, 250, 0.85)");
        bandGrad.addColorStop(0.52, "rgba(56, 189, 248, 0.72)");
        bandGrad.addColorStop(0.75, "rgba(13, 148, 136, 0.34)");
        bandGrad.addColorStop(1, "rgba(6, 62, 86, 0)");

        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const xn = i / 24;
          const xPx = xn * w;
          const yPx =
            waveBaseY +
            Math.sin(xn * Math.PI * 3.2 + time * 2.8) * waveAmp +
            Math.cos(xn * Math.PI * 5.8 - time * 1.9) * (waveAmp * 0.38);
          if (i === 0) ctx.moveTo(xPx, yPx - 14);
          else ctx.lineTo(xPx, yPx - 14);
        }
        for (let i = 24; i >= 0; i--) {
          const xn = i / 24;
          const xPx = xn * w;
          const yPx =
            waveBaseY +
            Math.sin(xn * Math.PI * 3.2 + time * 2.8) * waveAmp +
            Math.cos(xn * Math.PI * 5.8 - time * 1.9) * (waveAmp * 0.38);
          ctx.lineTo(xPx, yPx + 58);
        }
        ctx.closePath();
        ctx.fillStyle = bandGrad;
        ctx.fill();

        // Glowing sunlit white-foam water surface lip
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const xn = i / 24;
          const xPx = xn * w;
          const yPx =
            waveBaseY +
            Math.sin(xn * Math.PI * 3.2 + time * 2.8) * waveAmp +
            Math.cos(xn * Math.PI * 5.8 - time * 1.9) * (waveAmp * 0.38);
          if (i === 0) ctx.moveTo(xPx, yPx);
          else ctx.lineTo(xPx, yPx);
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
        ctx.lineWidth = 4;
        ctx.shadowColor = "rgba(103, 232, 249, 0.9)";
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Volumetric golden-aqua sunbeams pouring downward from the breaking wave surface!
        const rayAlpha = clamp(divePhase * 1.5, 0.18, 0.85) * (1 - clamp((progress - 0.85) / 0.15, 0, 1));
        for (let r = 0; r < 5; r++) {
          const rx = w * (0.1 + r * 0.2) + Math.sin(time * 0.7 + r * 1.4) * 35;
          const rGrad = ctx.createLinearGradient(rx, waveBaseY, rx + 80, h);
          rGrad.addColorStop(0, `rgba(186, 230, 253, ${0.26 * rayAlpha})`);
          rGrad.addColorStop(0.5, `rgba(45, 212, 191, ${0.09 * rayAlpha})`);
          rGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.moveTo(rx - 30, waveBaseY);
          ctx.lineTo(rx + 42, waveBaseY);
          ctx.lineTo(rx + 150, h);
          ctx.lineTo(rx - 20, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // === C. EXPLOSIVE SURGE OF RISING PLUNGE SPLASH BUBBLES ===
      if (!reducedMotion && divePhase > 0.05 && divePhase < 0.96) {
        const scrollImpulse = Math.abs(progressVel) * 42;
        if (scrollImpulse > 0.14 || Math.random() < 0.35) {
          spawnPlungeCurtain(clamp(waveBaseY, 0, h * 0.9), Math.max(0.25, scrollImpulse));
        }
      }

      for (let i = plungeBubbles.length - 1; i >= 0; i--) {
        const pb = plungeBubbles[i];
        pb.x += pb.vx + Math.sin(time * 3 + pb.wobble) * 0.6;
        pb.y += pb.vy;
        pb.vy *= 0.985;
        pb.alpha -= 0.011;
        if (pb.alpha <= 0 || pb.y < -30) {
          plungeBubbles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, pb.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(224, 242, 254, ${pb.alpha})`;
        ctx.lineWidth = pb.r > 6 ? 1.4 : 0.9;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pb.x - pb.r * 0.3, pb.y - pb.r * 0.3, Math.max(0.8, pb.r * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, pb.alpha * 1.25)})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleSmoothPlunge = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("projects");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section ref={runwayRef} id="top" className="relative h-[165vh] w-full">
      {/* STICKY 100vh CINEMATIC SPLIT-SHOT STAGE */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* === LAYER 1 (UNDERNEATH): SUNLIT DEEP UNDERWATER OCEANARIUM === */}
        <div className="absolute inset-0 -z-20 overflow-hidden bg-[#102733]">
          <img
            ref={underPhotoRef}
            src={aquariumAssets.heroScene}
            alt=""
            className="h-full w-full scale-[1.18] object-cover object-center brightness-[0.76] saturate-[0.82] will-change-transform"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(13,40,49,0.42) 0%, rgba(10,31,41,0.5) 60%, rgba(6,20,28,0.92) 100%)",
            }}
          />
        </div>

        {/* Submerged Welcome Chapter Cue (blooms smoothly right after breaking through the wave!) */}
        <div
          ref={subWelcomeRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-[8] flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold backdrop-blur-md">
            <Waves size={14} />
            {isVi ? "-15m · Chào mừng xuống Thủy cung" : "-15m · Beneath the Waves"}
          </span>
          <h2 className="font-display mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-[#f0fdfa] drop-shadow-[0_8px_28px_rgba(1,16,30,0.65)] sm:text-6xl">
            {isVi ? "Bắt đầu hành trình khám phá" : "Begin the deep-sea"}{" "}
            <span className="aqua-headline italic">{isVi ? "đại dương sáng tạo." : "creative expedition."}</span>
          </h2>
          <p className="mt-4 max-w-lg text-sm text-[#bae6fd]/90 sm:text-base">
            {isVi
              ? "Đàn cá đang dẫn lối bạn tới những bong bóng dự án, rừng tảo hải trình và rạn san hô phát quang bên dưới."
              : "Follow the swimming wildlife toward floating project bubbles, kelp milestones, and bioluminescent reefs below."}
          </p>
        </div>

        {/* === LAYER 2 (DYNAMICALLY CLIPPED ABOVE RISING WAVE): SUNLIT TROPICAL BEACH PARADISE === */}
        <div
          ref={beachClipRef}
          className="absolute inset-0 z-[10] overflow-hidden will-change-[clip-path]"
        >
          {/* Real Tropical Beach Photograph (Grace Bay: Azure Sky + Fluffy Clouds + Turquoise Sea + Golden Sand) */}
          <img
            ref={beachPhotoRef}
            src={aquariumAssets.beachShore}
            alt=""
            className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-[50%_58%] brightness-[0.92] contrast-[1.02] saturate-[0.82] will-change-transform"
          />

          {/* Warm Sunbeam Atmosphere Wash */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(15, 49, 63, 0.32) 0%, rgba(15, 49, 63, 0.16) 44%, rgba(7, 28, 38, 0.12) 76%, rgba(5, 23, 31, 0.38) 100%)",
            }}
          />

          {/* Natural Radiant Sun Corona */}
          <div className="pointer-events-none absolute -left-12 -top-12 h-72 w-72 sm:h-96 sm:w-96">
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.75, 0.95, 0.75] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full rounded-full bg-radial-sun blur-2xl"
            />
          </div>

          {/* INTERACTIVE PHOTOREALISTIC COCONUT PALM TREE PORTAL (Real transparent PNG cutout!) */}
          <button
            ref={palmLeftRef}
            type="button"
            data-ocean-sfx="custom"
            onClick={() => onEnterForest?.()}
            onMouseEnter={() => setPalmHovered(true)}
            onMouseLeave={() => setPalmHovered(false)}
            aria-label={isVi ? "Click cây dừa để bước vào Rừng Rậm 3D" : "Click the coconut palm to enter the 3D Rainforest"}
            className="group absolute -left-8 top-8 z-10 flex h-[38vh] w-[170px] cursor-pointer items-end text-left opacity-90 focus:outline-none md:-bottom-3 md:-left-6 md:top-auto md:z-30 md:h-[88vh] md:w-[330px] md:opacity-100 lg:w-[400px] will-change-transform"
            style={{ display: "none" }}
          >
            {/* Warm Emerald-Gold Rainforest Portal Halo behind the Palm Crown */}
            <div
              className={`pointer-events-none absolute left-8 top-[10%] h-64 w-64 rounded-full blur-3xl transition-all duration-500 ${
                palmHovered ? "scale-125 opacity-85" : "scale-95 opacity-25"
              }`}
              style={{
                background:
                  "radial-gradient(circle, rgba(52, 211, 153, 0.52) 0%, rgba(250, 204, 21, 0.24) 48%, transparent 72%)",
              }}
            />

            {/* Soft Natural Ground Shadow Under Real Trunk Base on Golden Sand */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-4 hidden h-6 w-40 rounded-full bg-[#092935]/35 blur-md md:block"
            />

            {/* Real Photorealistic Coconut Palm Tree Cutout PNG */}
            <img
              src={aquariumAssets.coconutPalm}
              alt=""
              className={`palm-tree-sway h-full w-full select-none object-contain object-left-bottom transition-transform duration-500 ${
                palmHovered
                  ? "scale-[1.035] brightness-[1.05] drop-shadow-[0_14px_34px_rgba(16,185,129,0.42)]"
                  : "drop-shadow-[0_14px_22px_rgba(4,40,46,0.34)]"
              }`}
            />

            {/* Inviting Floating Rainforest Portal Signpost right beside the Palm Trunk (md+ desktop/tablet; mobile uses dedicated CTA pill!) */}
            <div
              className={`hidden md:flex absolute bottom-28 left-16 lg:left-20 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl transition-all duration-300 ${
                palmHovered
                  ? "translate-x-1.5 scale-105 border-[#bef264]/80 bg-[#052e1e]/95 shadow-[0_14px_40px_rgba(16,185,129,0.52)]"
                  : "border-[#6ee7b7]/45 bg-[#052c1d]/85 shadow-[0_10px_30px_rgba(3,28,20,0.45)]"
              }`}
            >
              <span className="firefly-pulse grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#34d399] to-[#eab308] text-[#042115]">
                <Trees size={16} strokeWidth={2.4} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#ecfdf5]">
                  <span>{isVi ? "Vào Rừng Nhiệt Đới" : "Enter 3D Rainforest"}</span>
                  <ArrowUpRight
                    size={13}
                    className={`text-[#fde047] transition-transform duration-300 ${
                      palmHovered ? "translate-x-0.5 -translate-y-0.5" : ""
                    }`}
                  />
                </p>
                <p className="mt-0.5 whitespace-nowrap font-mono text-[10px] text-[#a7f3d0]/90">
                  {isVi ? "Sổ tay kỹ sư · Q&A · Hộ chiếu" : "Field Journal · Blueprints · Q&A"}
                </p>
              </div>
            </div>
          </button>

          {/* Subtle Real Photorealistic Palm Canopy Edge Framing Top-Right Corner */}
          <img
            ref={palmRightRef}
            src={aquariumAssets.coconutPalm}
            alt=""
            aria-hidden="true"
            className="palm-sway-right pointer-events-none absolute -right-28 -top-12 hidden h-[44vh] w-[260px] select-none scale-x-[-1] object-contain object-top opacity-85 drop-shadow-[0_10px_20px_rgba(4,47,46,0.22)] md:block lg:-right-24 lg:h-[50vh] lg:w-[300px] will-change-transform"
          />

          {/* Center-Stage Recruiter-Focused Portfolio Hero Content */}
          <div
            ref={heroTextRef}
            className="absolute inset-0 z-20 mx-auto flex max-w-5xl flex-col items-center justify-center px-4 pb-24 pt-20 text-center sm:px-8 sm:pb-28 sm:pt-16 will-change-transform"
          >
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="mb-3.5 inline-flex max-w-[92vw] items-center gap-2 rounded-full border border-white/25 bg-[#122f3a]/78 px-3.5 py-1.5 text-[11px] font-semibold text-[#e7f0ef] sm:mb-4 sm:px-4 sm:text-xs"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#a7d5cf]" />
              <span className="truncate">
                {isVi
                  ? "Software & Web Developer · CNTT — UTE Đà Nẵng"
                  : "Software & Web Developer · IT — UTE Da Nang"}
              </span>
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.3rem,10.5vw,5.8rem)] font-bold leading-[1.06] tracking-[-0.02em] text-[#f4f8f7] drop-shadow-[0_4px_18px_rgba(2,18,25,0.45)] sm:whitespace-nowrap"
            >
              {t.heroName}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-3.5 max-w-2xl px-1 text-sm font-medium leading-relaxed text-[#e3eceb] drop-shadow-[0_3px_12px_rgba(2,18,25,0.48)] sm:mt-5 sm:text-xl sm:leading-8"
            >
              {t.heroAspiration}
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              aria-label={isVi ? "Tóm tắt năng lực" : "Core profile"}
              className="mt-5 flex max-w-3xl flex-wrap justify-center gap-2 px-1 text-[11px] font-semibold text-white sm:text-xs"
            >
              {(isVi
                ? ["Java · Spring Boot", "Next.js · TypeScript", "GPA 3.58/4.0", "Sẵn sàng thực tập"]
                : ["Java · Spring Boot", "Next.js · TypeScript", "GPA 3.58/4.0", "Open to internships"]
              ).map((item) => (
                <li key={item} className="rounded-full border border-white/20 bg-[#102b35]/80 px-3 py-1.5">
                  {item}
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:max-w-none sm:gap-3"
            >
              <a
                href="#projects"
                onClick={handleSmoothPlunge}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b8d8d3] px-6 py-3 text-sm font-bold text-[#16343b] shadow-[0_10px_24px_rgba(1,16,22,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#c7e2dd] sm:w-auto sm:py-3.5"
              >
                <Waves size={17} />
                <span>{isVi ? "Xem dự án tiêu biểu" : "View selected work"}</span>
                <ArrowDown size={15} className="transition-transform group-hover:translate-y-0.5" />
              </a>

              <div className="flex w-full items-center justify-center gap-2.5 sm:w-auto sm:gap-3">
                <a
                  href="/Tran-Minh-Chien-CV.pdf"
                  download
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/24 bg-[#102b35]/82 px-4 py-3 text-xs font-semibold text-[#edf5f4] transition duration-300 hover:-translate-y-0.5 hover:bg-[#173843] sm:flex-none sm:gap-2 sm:px-5 sm:py-3.5 sm:text-sm"
                >
                  <FileDown size={15} className="text-[#a7d5cf]" />
                  <span>{t.downloadCV}</span>
                </a>

                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/24 bg-[#102b35]/82 px-4 py-3 text-xs font-semibold text-[#edf5f4] transition duration-300 hover:-translate-y-0.5 hover:bg-[#173843] sm:flex-none sm:gap-2 sm:px-5 sm:py-3.5 sm:text-sm"
                  title="chientranminh355@gmail.com"
                >
                  <Copy size={14} className="text-[#a7d5cf] transition-transform group-hover:scale-110" />
                  <span>{isVi ? "Sao chép Email" : "Copy Email"}</span>
                </button>
              </div>

              {/* Mobile-Dedicated Rainforest Field Journal Portal Button (clean, zero overlap on phones!) */}
              <button
                type="button"
                data-ocean-sfx="custom"
                onClick={() => onEnterForest?.()}
                className="flex w-full items-center justify-between gap-2.5 rounded-2xl border border-[#6ee7b7]/55 bg-[#052c1d]/85 px-4 py-2.5 text-left shadow-[0_10px_28px_rgba(3,28,20,0.45)] backdrop-blur-md transition active:scale-[0.98] md:hidden"
                style={{ display: "none" }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="firefly-pulse grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#34d399] to-[#eab308] text-[#042115]">
                    <Trees size={16} strokeWidth={2.4} />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-xs font-bold text-[#ecfdf5]">
                      {isVi ? "Vào Rừng Nhiệt Đới 3D" : "Enter 3D Rainforest"}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-[#a7f3d0]/90">
                      {isVi ? "Sổ tay kỹ sư · Q&A · Hộ chiếu" : "Field Journal · Blueprints · Q&A"}
                    </p>
                  </div>
                </div>
                <ArrowUpRight size={15} className="shrink-0 text-[#fde047]" />
              </button>
            </motion.div>

            {/* Bottom Dive Prompt */}
            <motion.a
              href="#projects"
              onClick={handleSmoothPlunge}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="absolute bottom-9 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#102b35]/82 px-3.5 py-1.5 text-[11px] font-semibold text-[#e7f0ef] transition hover:bg-[#173843] sm:bottom-24 sm:px-4 sm:text-xs"
            >
              <span>{isVi ? "Dự án tiêu biểu" : "Selected work"}</span>
              <ArrowDown size={13} className="animate-bounce text-[#a7d5cf]" />
            </motion.a>
          </div>
        </div>

        {/* === LAYER 3 (FULL-VIEWPORT 60FPS FX CANVAS): SEAGULLS, LEAPING DOLPHINS, SAILBOAT, RISING WAVE MENISCUS & SPLASH BUBBLE SURGE === */}
        <canvas
          ref={fxCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
        />
      </div>
    </section>
  );
}
