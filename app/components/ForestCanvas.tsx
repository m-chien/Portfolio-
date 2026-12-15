"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

export interface ForestCameraState {
  z: number; // 0 -> 950m forward into the jungle
  vel: number; // forward/backward velocity
  mx: number; // smooth normalized pointer X (-1..1)
  my: number; // smooth normalized pointer Y (-1..1)
}

interface PollenSpore {
  wx: number;
  wy: number;
  wz: number;
  size: number;
  phase: number;
  gold: boolean;
}

interface FallingLeaf {
  wx: number;
  wy: number;
  wz: number;
  rot: number;
  vRot: number;
  fallSpeed: number;
  swayPhase: number;
  size: number;
  color: string;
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

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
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

function createFernSprite(fillDark: string, fillLight: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 240;
  c.height = 170;
  const g = c.getContext("2d");
  if (!g) return c;
  g.translate(16, 84);
  const angles = [-0.46, -0.1, 0.24];
  angles.forEach((ang, idx) => {
    g.save();
    g.rotate(ang);
    g.fillStyle = idx === 1 ? fillLight : fillDark;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(88, -34, 195, 6);
    g.quadraticCurveTo(106, 20, 0, 11);
    g.closePath();
    g.fill();
    for (let k = 1; k <= 5; k++) {
      const lx = k * 31;
      const lw = (6 - k) * 6.2;
      g.beginPath();
      g.ellipse(lx, -lw * 0.65, lw * 1.05, lw * 0.34, -0.55, 0, Math.PI * 2);
      g.ellipse(lx + 5, lw * 0.6, lw * 0.95, lw * 0.32, 0.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  });
  return c;
}

function createSunbeamSprite(isMoon: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 240;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createLinearGradient(0, 0, 75, 512);
  if (!isMoon) {
    grad.addColorStop(0, "rgba(254, 240, 138, 0.28)");
    grad.addColorStop(0.45, "rgba(110, 231, 183, 0.11)");
    grad.addColorStop(1, "rgba(16, 185, 129, 0)");
  } else {
    grad.addColorStop(0, "rgba(167, 243, 208, 0.2)");
    grad.addColorStop(0.5, "rgba(52, 211, 153, 0.08)");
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
 * Ultra-Fast 60fps True 3D Z-Axis Rainforest Tunnel Canvas Engine:
 * Pre-renders offscreen sprites once on mount so EVERY frame executes with ZERO
 * gradient heap allocations and ZERO heavy per-frame bezier loops!
 */
export function ForestCanvas({ camRef }: { camRef: MutableRefObject<ForestCameraState> }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = window.innerWidth;
    let h = window.innerHeight;

    // Keep backing resolution at crisp 1x logical pixels (4x fewer pixels than DPR=2 on 1080p/4K laptops!)
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    // Pre-baked GPU Sprite Stamps (allocated ONCE!)
    const fireflyGold = createGlowSprite(36, "rgba(255,255,255,1)", "rgba(250,204,21,0.7)", "rgba(250,204,21,0)");
    const fireflyLime = createGlowSprite(36, "rgba(240,253,244,1)", "rgba(163,230,53,0.72)", "rgba(52,211,153,0)");
    const pollenGold = createGlowSprite(16, "rgba(254,249,195,0.95)", "rgba(253,224,71,0.35)", "rgba(253,224,71,0)");
    const pollenMint = createGlowSprite(16, "rgba(209,250,229,0.95)", "rgba(52,211,153,0.35)", "rgba(52,211,153,0)");
    const fernNear = createFernSprite("#062e20", "#115e3b");
    const fernFar = createFernSprite("#0d4430", "#1b7449");
    const sunBeam = createSunbeamSprite(false);
    const moonBeam = createSunbeamSprite(true);

    // 1. 3D Sunlit Pollen Motes (72 particles)
    const MAX_SPORE_Z = 600;
    const spores: PollenSpore[] = Array.from({ length: 72 }, () => ({
      wx: (Math.random() - 0.5) * 2.4,
      wy: (Math.random() - 0.5) * 1.85,
      wz: Math.random() * MAX_SPORE_Z,
      size: 4 + Math.random() * 6,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.35,
    }));

    // 2. Tumbling 3D Tropical Leaves (16 leaves)
    const leafColors = ["#15803d", "#22c55e", "#4ade80", "#84cc16", "#eab308", "#10b981"];
    const leaves: FallingLeaf[] = Array.from({ length: 16 }, () => ({
      wx: (Math.random() - 0.5) * 2.1,
      wy: (Math.random() - 0.5) * 1.65,
      wz: 40 + Math.random() * 520,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      fallSpeed: 0.002 + Math.random() * 0.003,
      swayPhase: Math.random() * Math.PI * 2,
      size: 6 + Math.random() * 7,
      color: leafColors[Math.floor(Math.random() * leafColors.length)],
    }));

    // 3. Fluttering Iridescent Blue Morpho & Golden Butterflies (7 butterflies, 0m -> 580m)
    const butterflies: Butterfly[] = Array.from({ length: 7 }, (_, idx) => ({
      wx: (idx % 2 === 0 ? -1 : 1) * (0.28 + Math.random() * 0.62),
      wy: (Math.random() - 0.55) * 0.8,
      wz: 70 + idx * 66,
      vx: (Math.random() - 0.5) * 0.0045,
      vy: (Math.random() - 0.5) * 0.0035,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.22 + Math.random() * 0.08,
      size: 11 + Math.random() * 7,
      morpho: idx % 3 !== 0,
    }));

    // 4. Enchanted Bioluminescent Twilight Fireflies (68 fireflies, stamped via pre-baked glow sprites!)
    const MAX_FF_Z = 580;
    const fireflies: Firefly[] = Array.from({ length: 68 }, () => ({
      wx: (Math.random() - 0.5) * 2.5,
      wy: (Math.random() - 0.5) * 1.8,
      wz: Math.random() * MAX_FF_Z,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.6 + Math.random() * 2.2,
      driftPhase: Math.random() * Math.PI * 2,
      size: 9 + Math.random() * 14,
      gold: Math.random() > 0.4,
    }));

    // 5. 8 Dramatic Repeating Jungle Tree Archways (cleanly spaced along Z)
    const ARCH_COUNT = 8;
    const ARCH_STEP = 120;
    const ARCH_LOOP = ARCH_COUNT * ARCH_STEP;
    const archTraits = Array.from({ length: ARCH_COUNT }, (_, i) => {
      const s1 = Math.sin(i * 19.7 + 1.3);
      const s2 = Math.cos(i * 11.4 + 2.7);
      return {
        leftOffset: 0.44 + s1 * 0.08,
        rightOffset: 0.44 + s2 * 0.08,
        vineCount: 2 + (i % 2),
        vineSeed: i * 3.7,
        fernScale: 0.9 + Math.abs(s1) * 0.35,
      };
    });

    const archOrder = archTraits.map((trait, idx) => ({ trait, idx, dz: 0 }));

    let animId = 0;
    let time = 0;

    const render = () => {
      time += 0.016;
      const cam = camRef.current;
      const camZ = cam.z;
      const depthRatio = clamp(camZ / 950, 0, 1);
      const speedGlow = clamp(Math.abs(cam.vel) / 14, 0, 1);

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const focal = Math.min(w, h) * 0.44;

      // === 1. VOLUMETRIC SUNBEAMS / MOONBEAMS (PRE-BAKED SPRITE STAMPS — ZERO ALLOCATIONS!) ===
      const beamSprite = depthRatio < 0.65 ? sunBeam : moonBeam;
      const beamAlpha = lerp(0.85, 0.45, depthRatio);
      ctx.globalAlpha = beamAlpha;
      for (let r = 0; r < 4; r++) {
        const bx = w * (0.08 + r * 0.24) + Math.sin(time * 0.42 + r * 1.7 + camZ * 0.004) * 30 - cam.mx * 22;
        ctx.drawImage(beamSprite, bx - 120, 0, 320 + r * 30, h * 0.96);
      }

      // === 2. REPEATING 3D PERSPECTIVE JUNGLE ARCHES & STAMPED FERN CANOPIES ===
      for (let i = 0; i < ARCH_COUNT; i++) {
        const raw = (i * ARCH_STEP - camZ * 1.45) % ARCH_LOOP;
        archOrder[i].dz = ((raw + ARCH_LOOP) % ARCH_LOOP) + 30;
        archOrder[i].idx = i;
        archOrder[i].trait = archTraits[i];
      }
      archOrder.sort((a, b) => b.dz - a.dz);

      for (let k = 0; k < ARCH_COUNT; k++) {
        const { trait, dz, idx } = archOrder[k];
        const p = focal / dz;
        const farFade = clamp(1 - (dz - 300) / (ARCH_LOOP - 280), 0, 1);
        const nearFade = clamp((dz - 30) / 65, 0, 1);
        const alpha = farFade * nearFade * 0.88;
        if (alpha <= 0.02) continue;

        const vanishX = cx - cam.mx * 46 * Math.min(1.6, p);
        const vanishY = cy - cam.my * 28 * Math.min(1.6, p);
        const leftX = vanishX - w * trait.leftOffset * p;
        const rightX = vanishX + w * trait.rightOffset * p;
        const trunkW = clamp(44 * p, 6, 175);
        const topY = vanishY - h * 0.46 * p;
        const botY = vanishY + h * 0.68 * p;
        const trunkH = botY - topY + h * 0.25 * p;

        const isNear = dz < 360;
        const fernImg = isNear ? fernNear : fernFar;
        const fernW = clamp(220 * p * trait.fernScale, 32, 540);
        const fernH = fernW * 0.71;

        ctx.globalAlpha = alpha;

        // Left Mossy Trunk + Sunlit Rim Strip + Stamped Ferns
        if (leftX > -trunkW * 2.2 && leftX < w + trunkW) {
          ctx.fillStyle = isNear ? "#081c14" : "#123426";
          ctx.fillRect(leftX - trunkW * 0.55, topY - h * 0.22 * p, trunkW, trunkH);
          ctx.fillStyle = isNear ? "rgba(74, 222, 128, 0.16)" : "rgba(110, 231, 183, 0.12)";
          ctx.fillRect(leftX + trunkW * 0.34, topY - h * 0.22 * p, Math.max(2, trunkW * 0.12), trunkH);

          // Upper & lower lush fern canopies via fast drawImage!
          ctx.drawImage(fernImg, leftX, topY - fernH * 0.35, fernW, fernH);
          ctx.drawImage(fernImg, leftX + trunkW * 0.1, botY - fernH * 0.85, fernW * 0.85, fernH * 0.85);
        }

        // Right Mossy Trunk + Sunlit Rim Strip + Mirrored Stamped Ferns
        if (rightX < w + trunkW * 2.2 && rightX > -trunkW) {
          ctx.fillStyle = isNear ? "#081c14" : "#123426";
          ctx.fillRect(rightX - trunkW * 0.45, topY - h * 0.22 * p, trunkW, trunkH);
          ctx.fillStyle = isNear ? "rgba(253, 224, 71, 0.15)" : "rgba(110, 231, 183, 0.12)";
          ctx.fillRect(rightX - trunkW * 0.45, topY - h * 0.22 * p, Math.max(2, trunkW * 0.12), trunkH);

          ctx.save();
          ctx.translate(rightX, topY - fernH * 0.35);
          ctx.scale(-1, 1);
          ctx.drawImage(fernImg, 0, 0, fernW, fernH);
          ctx.restore();

          ctx.save();
          ctx.translate(rightX - trunkW * 0.1, botY - fernH * 0.85);
          ctx.scale(-1, 1);
          ctx.drawImage(fernImg, 0, 0, fernW * 0.85, fernH * 0.85);
          ctx.restore();
        }

        // Lightweight Hanging Jungle Vines
        ctx.strokeStyle = isNear ? "#07261a" : "#13422f";
        ctx.lineWidth = clamp(2.6 * p, 0.9, 6);
        ctx.beginPath();
        for (let v = 0; v < trait.vineCount; v++) {
          const frac = (v + 1) / (trait.vineCount + 1);
          const vx = lerp(leftX + trunkW * 0.45, rightX - trunkW * 0.45, frac);
          const vLen = (82 + ((v * 47 + idx * 31) % 105)) * p;
          const sway = Math.sin(time * 1.15 + trait.vineSeed + v * 2.1) * 12 * p;
          ctx.moveTo(vx, topY - 16 * p);
          ctx.quadraticCurveTo(vx + sway * 0.5, topY + vLen * 0.5, vx + sway, topY + vLen);
        }
        ctx.stroke();
      }

      // === 3. 3D RUSHING POLLEN SPORES (SPRITE STAMPED!) ===
      for (let i = 0; i < spores.length; i++) {
        const sp = spores[i];
        const rawZ = (sp.wz - camZ * 1.9) % MAX_SPORE_Z;
        const dz = ((rawZ + MAX_SPORE_Z) % MAX_SPORE_Z) + 22;
        const p = focal / dz;

        const sx = cx + (sp.wx * w * 0.42 - cam.mx * 42) * p + Math.sin(time * 0.8 + sp.phase) * 6 * p;
        const sy = cy + (sp.wy * h * 0.42 - cam.my * 26) * p;
        if (sx < -24 || sx > w + 24 || sy < -24 || sy > h + 24) continue;

        const d = clamp(sp.size * p * 0.55, 2.5, 16);
        const a = clamp(1 - dz / MAX_SPORE_Z, 0, 1) * clamp((dz - 22) / 48, 0, 1) * 0.82;

        if (!reducedMotion && speedGlow > 0.16) {
          const prevP = focal / (dz + Math.abs(cam.vel) * 2.2);
          const psx = cx + (sp.wx * w * 0.42 - cam.mx * 42) * prevP;
          const psy = cy + (sp.wy * h * 0.42 - cam.my * 26) * prevP;
          ctx.globalAlpha = a * 0.42 * speedGlow;
          ctx.strokeStyle = sp.gold ? "#fef08a" : "#6ee7b7";
          ctx.lineWidth = Math.max(0.8, d * 0.16);
          ctx.beginPath();
          ctx.moveTo(psx, psy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        ctx.globalAlpha = a;
        ctx.drawImage(sp.gold ? pollenGold : pollenMint, sx - d * 0.5, sy - d * 0.5, d, d);
      }

      // === 4. TUMBLING 3D TROPICAL LEAVES ===
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        if (!reducedMotion) {
          lf.wy += lf.fallSpeed;
          if (lf.wy > 0.92) lf.wy = -0.92;
          lf.rot += lf.vRot;
          lf.swayPhase += 0.025;
        }
        const rawZ = (lf.wz - camZ * 1.55) % 540;
        const dz = ((rawZ + 540) % 540) + 32;
        const p = focal / dz;
        const sx = cx + (lf.wx * w * 0.46 + Math.sin(lf.swayPhase) * 20 - cam.mx * 38) * p;
        const sy = cy + (lf.wy * h * 0.46 - cam.my * 24) * p;
        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

        const sz = clamp(lf.size * p * 0.55, 2.5, 18);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(lf.rot);
        ctx.globalAlpha = clamp(1 - dz / 540, 0, 1) * clamp((dz - 32) / 50, 0, 1) * 0.8;
        ctx.fillStyle = lf.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, sz, sz * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // === 5. IRIDESCENT BLUE MORPHO & GOLDEN BUTTERFLIES (0m -> 580m) ===
      const bfZone = clamp(1 - (depthRatio - 0.44) / 0.22, 0, 1);
      if (bfZone > 0.02) {
        for (let i = 0; i < butterflies.length; i++) {
          const bf = butterflies[i];
          if (!reducedMotion) {
            bf.wx += bf.vx + Math.sin(time * 1.4 + i) * 0.002;
            bf.wy += bf.vy + Math.cos(time * 1.6 + i) * 0.0018;
            if (bf.wx > 0.92 || bf.wx < -0.92) bf.vx *= -1;
            if (bf.wy > 0.52 || bf.wy < -0.62) bf.vy *= -1;
            bf.wingPhase += bf.wingSpeed;
          }
          const rawZ = (bf.wz - camZ * 1.2) % 500;
          const dz = ((rawZ + 500) % 500) + 50;
          const p = focal / dz;
          const sx = cx + (bf.wx * w * 0.44 - cam.mx * 34) * p;
          const sy = cy + (bf.wy * h * 0.42 - cam.my * 20) * p;
          if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

          const s = clamp(bf.size * p * 0.62, 5, 24);
          const wingOpen = Math.max(0.2, Math.abs(Math.sin(bf.wingPhase)));
          const alpha = clamp(1 - dz / 500, 0, 1) * clamp((dz - 50) / 55, 0, 1) * bfZone * 0.92;

          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(Math.sin(time * 1.2 + i) * 0.22);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = bf.morpho ? "#38bdf8" : "#facc15";
          ctx.strokeStyle = bf.morpho ? "#082f49" : "#422006";
          ctx.lineWidth = 1.2;

          const ww = s * wingOpen;
          // Left & right stylized butterfly wings (fast flat fill, zero gradients!)
          ctx.beginPath();
          ctx.ellipse(-ww * 0.55, -s * 0.2, ww * 0.62, s * 0.46, -0.35, 0, Math.PI * 2);
          ctx.ellipse(ww * 0.55, -s * 0.2, ww * 0.62, s * 0.46, 0.35, 0, Math.PI * 2);
          ctx.ellipse(-ww * 0.42, s * 0.28, ww * 0.46, s * 0.34, 0.3, 0, Math.PI * 2);
          ctx.ellipse(ww * 0.42, s * 0.28, ww * 0.46, s * 0.34, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#041a14";
          ctx.fillRect(-1.2, -s * 0.35, 2.4, s * 0.72);
          ctx.restore();
        }
      }

      // === 6. ENCHANTED BIOLUMINESCENT TWILIGHT FIREFLIES (PRE-BAKED GLOW SPRITES!) ===
      const ffGain = clamp((depthRatio - 0.32) / 0.34, 0.14, 1);
      for (let i = 0; i < fireflies.length; i++) {
        const ff = fireflies[i];
        const rawZ = (ff.wz - camZ * 1.65) % MAX_FF_Z;
        const dz = ((rawZ + MAX_FF_Z) % MAX_FF_Z) + 26;
        const p = focal / dz;

        const sx = cx + (ff.wx * w * 0.45 + Math.sin(time * 0.7 + ff.driftPhase) * 22 - cam.mx * 42) * p;
        const sy = cy + (ff.wy * h * 0.43 + Math.cos(time * 0.6 + ff.driftPhase) * 16 - cam.my * 26) * p;
        if (sx < -36 || sx > w + 36 || sy < -36 || sy > h + 36) continue;

        const pulse = 0.28 + 0.72 * Math.abs(Math.sin(time * ff.pulseSpeed + ff.phase));
        const alpha = clamp(1 - dz / MAX_FF_Z, 0, 1) * clamp((dz - 26) / 50, 0, 1) * ffGain * pulse;
        if (alpha < 0.05) continue;

        const sz = clamp(ff.size * p * 0.85, 6, 42);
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
