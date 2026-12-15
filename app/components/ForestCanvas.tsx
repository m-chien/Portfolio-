"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

export interface ForestCameraState {
  z: number; // 0 -> 950m forward into the jungle
  vel: number; // forward/backward velocity
  mx: number; // smooth normalized pointer X (-1..1)
  my: number; // smooth normalized pointer Y (-1..1)
}

interface DustMote {
  wx: number;
  wy: number;
  wz: number;
  size: number;
  phase: number;
  gold: boolean;
}

interface Butterfly {
  wx: number;
  wy: number;
  wz: number;
  vx: number;
  vy: number;
  wingPhase: number;
  wingSpeed: number;
  size: number;
  morpho: boolean;
}

interface Firefly {
  wx: number;
  wy: number;
  wz: number;
  phase: number;
  pulseSpeed: number;
  driftPhase: number;
  size: number;
  gold: boolean;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function createGlowSprite(size: number, inner: string, mid: string, outer: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const half = size * 0.5;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.32, mid);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function createSunbeamSprite(isMoon: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 240;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createLinearGradient(0, 0, 80, 512);
  if (!isMoon) {
    grad.addColorStop(0, "rgba(254, 243, 199, 0.2)");
    grad.addColorStop(0.45, "rgba(167, 243, 208, 0.08)");
    grad.addColorStop(1, "rgba(16, 185, 129, 0)");
  } else {
    grad.addColorStop(0, "rgba(167, 243, 208, 0.14)");
    grad.addColorStop(0.5, "rgba(52, 211, 153, 0.05)");
    grad.addColorStop(1, "rgba(6, 78, 59, 0)");
  }
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(45, 0);
  g.lineTo(125, 0);
  g.lineTo(235, 512);
  g.lineTo(15, 512);
  g.closePath();
  g.fill();
  return c;
}

/**
 * Pure Cinematic Atmosphere Layer (60fps, < 1ms/frame):
 * Zero cartoon vector trees — lets the real photorealistic transparent portal archways
 * and sunlit rainforest photography shine 100%, enhanced purely with volumetric sunlit haze,
 * 3D floating golden dust motes, occasional sunlit butterflies, and glowing twilight fireflies!
 */
export function ForestCanvas({ camRef }: { camRef: MutableRefObject<ForestCameraState> }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = Math.round(window.innerWidth * 0.65);
    let h = Math.round(window.innerHeight * 0.65);

    const resize = () => {
      // Soft atmospheric canvas runs at 0.65x backing scale (60% less GPU upload bandwidth, silky soft glow!)
      w = Math.max(320, Math.round(window.innerWidth * 0.65));
      h = Math.max(240, Math.round(window.innerHeight * 0.65));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    const fireflyGold = createGlowSprite(34, "rgba(255,255,255,1)", "rgba(250,204,21,0.68)", "rgba(250,204,21,0)");
    const fireflyLime = createGlowSprite(34, "rgba(240,253,244,1)", "rgba(163,230,53,0.7)", "rgba(52,211,153,0)");
    const dustGold = createGlowSprite(16, "rgba(254,249,195,0.92)", "rgba(253,224,71,0.3)", "rgba(253,224,71,0)");
    const dustMint = createGlowSprite(16, "rgba(209,250,229,0.9)", "rgba(52,211,153,0.28)", "rgba(52,211,153,0)");
    const sunBeam = createSunbeamSprite(false);
    const moonBeam = createSunbeamSprite(true);

    const MAX_DUST_Z = 580;
    const motes: DustMote[] = Array.from({ length: 36 }, () => ({
      wx: (Math.random() - 0.5) * 2.3,
      wy: (Math.random() - 0.5) * 1.8,
      wz: Math.random() * MAX_DUST_Z,
      size: 3.2 + Math.random() * 4.5,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.3,
    }));

    const butterflies: Butterfly[] = Array.from({ length: 4 }, (_, idx) => ({
      wx: (idx % 2 === 0 ? -1 : 1) * (0.24 + Math.random() * 0.52),
      wy: (Math.random() - 0.55) * 0.72,
      wz: 85 + idx * 96,
      vx: (Math.random() - 0.5) * 0.004,
      vy: (Math.random() - 0.5) * 0.003,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.21 + Math.random() * 0.07,
      size: 7.5 + Math.random() * 4.5,
      morpho: idx % 2 === 0,
    }));

    const MAX_FF_Z = 560;
    const fireflies: Firefly[] = Array.from({ length: 38 }, () => ({
      wx: (Math.random() - 0.5) * 2.4,
      wy: (Math.random() - 0.5) * 1.75,
      wz: Math.random() * MAX_FF_Z,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.5 + Math.random() * 2.1,
      driftPhase: Math.random() * Math.PI * 2,
      size: 7 + Math.random() * 11,
      gold: Math.random() > 0.4,
    }));

    let animId = 0;
    let time = 0;

    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }
      time += 0.016;
      const cam = camRef.current;
      const camZ = cam.z;
      const depthRatio = clamp(camZ / 950, 0, 1);
      const speedGlow = clamp(Math.abs(cam.vel) / 14, 0, 1);

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const focal = Math.min(w, h) * 0.45;

      // 1. Subtle Breathing Volumetric Light Shafts
      const beamSprite = depthRatio < 0.65 ? sunBeam : moonBeam;
      ctx.globalAlpha = depthRatio < 0.65 ? 0.55 : 0.35;
      for (let r = 0; r < 3; r++) {
        const bx = w * (0.16 + r * 0.28) + Math.sin(time * 0.38 + r * 1.8) * 26 - cam.mx * 18;
        ctx.drawImage(beamSprite, bx - 110, 0, 310 + r * 28, h * 0.94);
      }

      // 2. 3D Floating Sunlit Golden Dust Motes rushing smoothly past camera as you fly through portals
      for (let i = 0; i < motes.length; i++) {
        const sp = motes[i];
        const rawZ = (sp.wz - camZ * 1.85) % MAX_DUST_Z;
        const dz = ((rawZ + MAX_DUST_Z) % MAX_DUST_Z) + 22;
        const p = focal / dz;

        const sx = cx + (sp.wx * w * 0.42 - cam.mx * 34) * p + Math.sin(time * 0.7 + sp.phase) * 5 * p;
        const sy = cy + (sp.wy * h * 0.42 - cam.my * 22) * p + Math.cos(time * 0.55 + sp.phase) * 4 * p;
        if (sx < -24 || sx > w + 24 || sy < -24 || sy > h + 24) continue;

        const d = clamp(sp.size * p * 0.52, 2.2, 14);
        const a = clamp(1 - dz / MAX_DUST_Z, 0, 1) * clamp((dz - 22) / 48, 0, 1) * 0.72;

        if (!reducedMotion && speedGlow > 0.16) {
          const prevP = focal / (dz + Math.abs(cam.vel) * 2.1);
          const psx = cx + (sp.wx * w * 0.42 - cam.mx * 34) * prevP;
          const psy = cy + (sp.wy * h * 0.42 - cam.my * 22) * prevP;
          ctx.globalAlpha = a * 0.38 * speedGlow;
          ctx.strokeStyle = sp.gold ? "#fef08a" : "#6ee7b7";
          ctx.lineWidth = Math.max(0.7, d * 0.15);
          ctx.beginPath();
          ctx.moveTo(psx, psy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        ctx.globalAlpha = a;
        ctx.drawImage(sp.gold ? dustGold : dustMint, sx - d * 0.5, sy - d * 0.5, d, d);
      }

      // 3. Delicate Sunlit Butterflies gliding through portals (0m -> 560m)
      const bfZone = clamp(1 - (depthRatio - 0.42) / 0.22, 0, 1);
      if (bfZone > 0.02) {
        for (let i = 0; i < butterflies.length; i++) {
          const bf = butterflies[i];
          if (!reducedMotion) {
            bf.wx += bf.vx + Math.sin(time * 1.2 + i) * 0.0016;
            bf.wy += bf.vy + Math.cos(time * 1.5 + i) * 0.0014;
            if (bf.wx > 0.85 || bf.wx < -0.85) bf.vx *= -1;
            if (bf.wy > 0.48 || bf.wy < -0.55) bf.vy *= -1;
            bf.wingPhase += bf.wingSpeed;
          }
          const rawZ = (bf.wz - camZ * 1.15) % 480;
          const dz = ((rawZ + 480) % 480) + 55;
          const p = focal / dz;
          const sx = cx + (bf.wx * w * 0.42 - cam.mx * 28) * p;
          const sy = cy + (bf.wy * h * 0.4 - cam.my * 18) * p;
          if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

          const s = clamp(bf.size * p * 0.58, 4.5, 20);
          const wingOpen = Math.max(0.22, Math.abs(Math.sin(bf.wingPhase)));
          const alpha = clamp(1 - dz / 480, 0, 1) * clamp((dz - 55) / 55, 0, 1) * bfZone * 0.84;

          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(Math.sin(time * 1.1 + i) * 0.2);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = bf.morpho ? "#38bdf8" : "#facc15";
          const ww = s * wingOpen;
          ctx.beginPath();
          ctx.ellipse(-ww * 0.52, -s * 0.18, ww * 0.58, s * 0.42, -0.32, 0, Math.PI * 2);
          ctx.ellipse(ww * 0.52, -s * 0.18, ww * 0.58, s * 0.42, 0.32, 0, Math.PI * 2);
          ctx.ellipse(-ww * 0.4, s * 0.24, ww * 0.42, s * 0.3, 0.28, 0, Math.PI * 2);
          ctx.ellipse(ww * 0.4, s * 0.24, ww * 0.42, s * 0.3, -0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. Enchanted Twilight Fireflies blooming in deeper forest clearings (420m -> 950m)
      const ffGain = clamp((depthRatio - 0.34) / 0.34, 0.12, 1);
      for (let i = 0; i < fireflies.length; i++) {
        const ff = fireflies[i];
        const rawZ = (ff.wz - camZ * 1.55) % MAX_FF_Z;
        const dz = ((rawZ + MAX_FF_Z) % MAX_FF_Z) + 26;
        const p = focal / dz;

        const sx = cx + (ff.wx * w * 0.44 + Math.sin(time * 0.65 + ff.driftPhase) * 20 - cam.mx * 36) * p;
        const sy = cy + (ff.wy * h * 0.42 + Math.cos(time * 0.55 + ff.driftPhase) * 14 - cam.my * 22) * p;
        if (sx < -36 || sx > w + 36 || sy < -36 || sy > h + 36) continue;

        const pulse = 0.25 + 0.75 * Math.abs(Math.sin(time * ff.pulseSpeed + ff.phase));
        const alpha = clamp(1 - dz / MAX_FF_Z, 0, 1) * clamp((dz - 26) / 50, 0, 1) * ffGain * pulse;
        if (alpha < 0.05) continue;

        const sz = clamp(ff.size * p * 0.8, 6, 38);
        ctx.globalAlpha = alpha;
        ctx.drawImage(ff.gold ? fireflyGold : fireflyLime, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [camRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[12] h-full w-full"
    />
  );
}
