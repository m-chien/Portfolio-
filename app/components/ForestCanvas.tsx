"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

export interface ForestCameraState {
  z: number;
  vel: number;
  mx: number;
  my: number;
}

interface DustMote {
  wx: number;
  wy: number;
  wz: number;
  size: number;
  phase: number;
  warm: boolean;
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
}

interface Firefly {
  wx: number;
  wy: number;
  wz: number;
  phase: number;
  pulseSpeed: number;
  driftPhase: number;
  size: number;
  warm: boolean;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function createGlowSprite(size: number, inner: string, mid: string, outer: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const half = size * 0.5;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.32, mid);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return canvas;
}

function createSunbeamSprite(isDusk: boolean): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const gradient = context.createLinearGradient(0, 0, 80, 512);
  if (isDusk) {
    gradient.addColorStop(0, "rgba(214, 226, 190, 0.1)");
    gradient.addColorStop(0.5, "rgba(132, 157, 111, 0.035)");
  } else {
    gradient.addColorStop(0, "rgba(250, 239, 204, 0.13)");
    gradient.addColorStop(0.45, "rgba(198, 213, 176, 0.045)");
  }
  gradient.addColorStop(1, "rgba(42, 61, 39, 0)");

  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(45, 0);
  context.lineTo(125, 0);
  context.lineTo(235, 512);
  context.lineTo(15, 512);
  context.closePath();
  context.fill();
  return canvas;
}

/**
 * A deliberately restrained ambient layer. The real photographs carry the scene;
 * this canvas only adds a little depth while keeping type sharp and mobile smooth.
 */
export function ForestCanvas({ camRef }: { camRef: MutableRefObject<ForestCameraState> }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = window.innerWidth < 768;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Full CSS resolution prevents the washed-out, upscaled canvas look. Cap DPR
      // so this remains inexpensive on high-density displays and phones.
      const pixelRatio = compact ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      return () => window.removeEventListener("resize", resize);
    }

    const dustWarm = createGlowSprite(16, "rgba(255,253,240,0.9)", "rgba(228,205,142,0.25)", "rgba(228,205,142,0)");
    const dustCool = createGlowSprite(16, "rgba(242,247,233,0.84)", "rgba(171,194,147,0.2)", "rgba(171,194,147,0)");
    const fireflyWarm = createGlowSprite(28, "rgba(255,255,244,0.95)", "rgba(224,194,111,0.48)", "rgba(224,194,111,0)");
    const fireflyCool = createGlowSprite(28, "rgba(246,250,236,0.9)", "rgba(164,190,125,0.42)", "rgba(164,190,125,0)");
    const daylightBeam = createSunbeamSprite(false);
    const duskBeam = createSunbeamSprite(true);

    const dustDepth = 580;
    const motes: DustMote[] = Array.from({ length: compact ? 10 : 18 }, () => ({
      wx: (Math.random() - 0.5) * 2.2,
      wy: (Math.random() - 0.5) * 1.7,
      wz: Math.random() * dustDepth,
      size: 3 + Math.random() * 3.5,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.42,
    }));

    const butterflies: Butterfly[] = Array.from({ length: compact ? 0 : 2 }, (_, index) => ({
      wx: (index === 0 ? -1 : 1) * (0.3 + Math.random() * 0.35),
      wy: (Math.random() - 0.55) * 0.62,
      wz: 140 + index * 150,
      vx: (Math.random() - 0.5) * 0.0025,
      vy: (Math.random() - 0.5) * 0.002,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.12 + Math.random() * 0.04,
      size: 6.5 + Math.random() * 2,
    }));

    const fireflyDepth = 560;
    const fireflies: Firefly[] = Array.from({ length: compact ? 6 : 12 }, () => ({
      wx: (Math.random() - 0.5) * 2.25,
      wy: (Math.random() - 0.5) * 1.65,
      wz: Math.random() * fireflyDepth,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.75 + Math.random() * 0.75,
      driftPhase: Math.random() * Math.PI * 2,
      size: 6 + Math.random() * 6,
      warm: Math.random() > 0.45,
    }));

    let animationId = 0;
    let lastFrame = 0;
    let time = 0;

    const render = (now: number) => {
      const camera = camRef.current;
      const moving = Math.abs(camera.vel) > 0.12;
      // Idle scenes update at 24 fps; transitions are allowed 60 fps.
      const frameInterval = moving ? 1000 / 60 : 1000 / 24;
      if (now - lastFrame < frameInterval) {
        animationId = requestAnimationFrame(render);
        return;
      }
      const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
      lastFrame = now;

      if (document.hidden) {
        animationId = requestAnimationFrame(render);
        return;
      }

      time += elapsed;
      const depthRatio = clamp(camera.z / 950, 0, 1);
      const speedGlow = clamp(Math.abs(camera.vel) / 14, 0, 1);
      const focal = Math.min(width, height) * 0.45;
      const centerX = width * 0.5;
      const centerY = height * 0.5;

      context.clearRect(0, 0, width, height);

      const beamSprite = depthRatio < 0.65 ? daylightBeam : duskBeam;
      context.globalAlpha = depthRatio < 0.65 ? 0.22 : 0.16;
      for (let index = 0; index < 2; index += 1) {
        const beamX = width * (0.24 + index * 0.42) + Math.sin(time * 0.22 + index * 2) * 12 - camera.mx * 12;
        context.drawImage(beamSprite, beamX - 95, 0, 270, height * 0.9);
      }

      for (const mote of motes) {
        const rawDepth = (mote.wz - camera.z * 1.85) % dustDepth;
        const depth = ((rawDepth + dustDepth) % dustDepth) + 26;
        const perspective = focal / depth;
        const x = centerX + (mote.wx * width * 0.42 - camera.mx * 28) * perspective + Math.sin(time * 0.52 + mote.phase) * 3 * perspective;
        const y = centerY + (mote.wy * height * 0.42 - camera.my * 18) * perspective + Math.cos(time * 0.44 + mote.phase) * 3 * perspective;
        if (x < -20 || x > width + 20 || y < -20 || y > height + 20) continue;

        const size = clamp(mote.size * perspective * 0.5, 2, 9);
        const alpha = clamp(1 - depth / dustDepth, 0, 1) * clamp((depth - 26) / 55, 0, 1) * 0.4;

        if (moving && speedGlow > 0.22) {
          const previousPerspective = focal / (depth + Math.abs(camera.vel) * 1.4);
          context.globalAlpha = alpha * 0.22 * speedGlow;
          context.strokeStyle = mote.warm ? "#e5d3a0" : "#b8c6a3";
          context.lineWidth = Math.max(0.6, size * 0.13);
          context.beginPath();
          context.moveTo(centerX + (mote.wx * width * 0.42 - camera.mx * 28) * previousPerspective, centerY + (mote.wy * height * 0.42 - camera.my * 18) * previousPerspective);
          context.lineTo(x, y);
          context.stroke();
        }

        context.globalAlpha = alpha;
        context.drawImage(mote.warm ? dustWarm : dustCool, x - size * 0.5, y - size * 0.5, size, size);
      }

      const butterflyZone = clamp(1 - (depthRatio - 0.38) / 0.22, 0, 1);
      if (butterflyZone > 0.02) {
        butterflies.forEach((butterfly, index) => {
          butterfly.wx += butterfly.vx + Math.sin(time * 0.7 + index) * 0.0008;
          butterfly.wy += butterfly.vy + Math.cos(time * 0.9 + index) * 0.0007;
          if (butterfly.wx > 0.82 || butterfly.wx < -0.82) butterfly.vx *= -1;
          if (butterfly.wy > 0.45 || butterfly.wy < -0.52) butterfly.vy *= -1;
          butterfly.wingPhase += butterfly.wingSpeed;

          const rawDepth = (butterfly.wz - camera.z * 1.15) % 480;
          const depth = ((rawDepth + 480) % 480) + 60;
          const perspective = focal / depth;
          const x = centerX + (butterfly.wx * width * 0.42 - camera.mx * 22) * perspective;
          const y = centerY + (butterfly.wy * height * 0.4 - camera.my * 15) * perspective;
          if (x < -28 || x > width + 28 || y < -28 || y > height + 28) return;

          const size = clamp(butterfly.size * perspective * 0.52, 4, 13);
          const wingOpen = Math.max(0.25, Math.abs(Math.sin(butterfly.wingPhase)));
          const alpha = clamp(1 - depth / 480, 0, 1) * clamp((depth - 60) / 60, 0, 1) * butterflyZone * 0.42;
          context.save();
          context.translate(x, y);
          context.rotate(Math.sin(time * 0.7 + index) * 0.1);
          context.globalAlpha = alpha;
          context.fillStyle = "#d7c58c";
          const wingWidth = size * wingOpen;
          context.beginPath();
          context.ellipse(-wingWidth * 0.52, -size * 0.18, wingWidth * 0.58, size * 0.42, -0.32, 0, Math.PI * 2);
          context.ellipse(wingWidth * 0.52, -size * 0.18, wingWidth * 0.58, size * 0.42, 0.32, 0, Math.PI * 2);
          context.ellipse(-wingWidth * 0.4, size * 0.24, wingWidth * 0.42, size * 0.3, 0.28, 0, Math.PI * 2);
          context.ellipse(wingWidth * 0.4, size * 0.24, wingWidth * 0.42, size * 0.3, -0.28, 0, Math.PI * 2);
          context.fill();
          context.restore();
        });
      }

      const fireflyGain = clamp((depthRatio - 0.48) / 0.28, 0, 0.72);
      if (fireflyGain > 0) {
        for (const firefly of fireflies) {
          const rawDepth = (firefly.wz - camera.z * 1.55) % fireflyDepth;
          const depth = ((rawDepth + fireflyDepth) % fireflyDepth) + 30;
          const perspective = focal / depth;
          const x = centerX + (firefly.wx * width * 0.44 + Math.sin(time * 0.45 + firefly.driftPhase) * 12 - camera.mx * 26) * perspective;
          const y = centerY + (firefly.wy * height * 0.42 + Math.cos(time * 0.4 + firefly.driftPhase) * 9 - camera.my * 18) * perspective;
          if (x < -28 || x > width + 28 || y < -28 || y > height + 28) continue;

          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * firefly.pulseSpeed + firefly.phase));
          const alpha = clamp(1 - depth / fireflyDepth, 0, 1) * clamp((depth - 30) / 50, 0, 1) * fireflyGain * pulse;
          if (alpha < 0.04) continue;

          const size = clamp(firefly.size * perspective * 0.65, 5, 23);
          context.globalAlpha = alpha;
          context.drawImage(firefly.warm ? fireflyWarm : fireflyCool, x - size * 0.5, y - size * 0.5, size, size);
        }
      }

      context.globalAlpha = 1;
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [camRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[12] h-full w-full" />;
}
