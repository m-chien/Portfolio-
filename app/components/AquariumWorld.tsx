"use client";

import { useEffect, useRef } from "react";
import { aquariumAssets, type Theme } from "./aquarium-data";

type SpeciesKind = "turtle" | "manta" | "angelfish" | "reef" | "betta";

interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  alpha: number;
  layer: "back" | "front";
}

interface MarineCreature {
  kind: SpeciesKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  baseSpeed: number;
  phase: number;
  depthLayer: number; // 0.35 (distant) .. 1.0 (closer)
  facing: number; // smoothly interpolates -1 .. +1 (never snaps!)
  pitch: number; // clamped natural tilt [-0.34, 0.34]
  minScroll: number; // authentic depth zone visibility range
  maxScroll: number;
}

interface BoidFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface FloatingJelly {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface TrailBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerpRGB(c1: [number, number, number], c2: [number, number, number], t: number) {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(lerp(c1[1], c2[1], t))}, ${Math.round(
    lerp(c1[2], c2[2], t)
  )})`;
}

/**
 * Studio-Grade Black-Matte Removal + Anti-Aliased Edge Defringing!
 * 1. Flood-fills exterior near-black pixels from image edges (preserving dark eyes & interior stripes 100%).
 * 2. Erodes 1px muddy JPEG fringe halo and runs a smooth 3x3 feather blur on silhouette boundary pixels.
 * 3. Decontaminates dark boundary fringe pixels with subtle underwater cyan-teal rim lift so creatures
 *    blend like real underwater cinematography with ZERO ugly black outlines!
 */
function extractCleanMarineSprite(img: HTMLImageElement, maxWidth = 380): HTMLCanvasElement {
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  const tctx = temp.getContext("2d", { willReadFrequently: true });
  if (!tctx) return temp;

  tctx.drawImage(img, 0, 0, w, h);
  const imgData = tctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Threshold slightly generous (32) to catch JPEG dark compression halos outside the creature
  const isBg = (idx: number) => {
    const p = idx * 4;
    const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
    return maxC < 32;
  };

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx] && isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // Distance map (0 = bg, 1 = immediate edge, 2 = 2nd ring, 3 = interior)
  const distMap = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    distMap[i] = visited[i] ? 0 : 3;
  }

  // Identify 1px edge ring touching background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (distMap[idx] === 0) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - w] ||
        visited[idx + w] ||
        visited[idx - w - 1] ||
        visited[idx - w + 1] ||
        visited[idx + w - 1] ||
        visited[idx + w + 1]
      ) {
        distMap[idx] = 1;
      }
    }
  }

  // Identify 2px ring touching 1px edge
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (distMap[idx] !== 3) continue;
      if (
        distMap[idx - 1] === 1 ||
        distMap[idx + 1] === 1 ||
        distMap[idx - w] === 1 ||
        distMap[idx + w] === 1
      ) {
        distMap[idx] = 2;
      }
    }
  }

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      const ring = distMap[idx];

      if (ring === 0) {
        data[p + 3] = 0;
        continue;
      }

      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);

      if (ring === 1) {
        // Outer 1px rim: softly feather & decontaminate black JPEG matte
        const feather = clamp((maxC - 28) / 85, 0, 0.72);
        data[p + 3] = Math.round(feather * 255);
        if (feather > 0.05) {
          // Lift dark matte fringe toward clean ocean turquoise light
          const boost = Math.min(2.1, 1 / Math.max(0.45, feather));
          data[p] = clamp(Math.round(r * boost), 0, 255);
          data[p + 1] = clamp(Math.round(g * boost + 12), 0, 255);
          data[p + 2] = clamp(Math.round(b * boost + 18), 0, 255);
        }
      } else if (ring === 2) {
        // 2nd transition ring: gentle anti-alias smoothing & slight de-matte
        const soft = maxC < 65 ? clamp((maxC - 16) / 52, 0.25, 1) : 1;
        data[p + 3] = Math.round(soft * 255);
        if (maxC < 75) {
          data[p + 1] = clamp(g + 8, 0, 255);
          data[p + 2] = clamp(b + 12, 0, 255);
        }
      } else {
        // Interior: keep crisp & solid, with subtle natural marine lighting integration
        data[p + 3] = 255;
      }

      if (data[p + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  tctx.putImageData(imgData, 0, 0);
  if (maxX <= minX || maxY <= minY) return temp;

  const pad = 6;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + pad * 2 + 1);
  const ch = Math.min(h - cy, maxY - minY + pad * 2 + 1);

  const cropped = document.createElement("canvas");
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext("2d");
  if (cctx) {
    cctx.drawImage(temp, cx, cy, cw, ch, 0, 0, cw, ch);
  }
  return cropped;
}

/**
 * Extracts naturally glass-translucent glowing jellyfish sprite from black macro studio shot.
 */
function extractTranslucentJellySprite(img: HTMLImageElement, maxWidth = 230): HTMLCanvasElement {
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  const tctx = temp.getContext("2d", { willReadFrequently: true });
  if (!tctx) return temp;

  tctx.drawImage(img, 0, 0, w, h);
  const imgData = tctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
      const alpha = clamp((maxC - 12) / 148, 0, 1);
      const a255 = Math.round(Math.pow(alpha, 0.8) * 255);
      data[p + 3] = a255;

      if (a255 > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  tctx.putImageData(imgData, 0, 0);
  if (maxX <= minX || maxY <= minY) return temp;

  const pad = 4;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + pad * 2 + 1);
  const ch = Math.min(h - cy, maxY - minY + pad * 2 + 1);

  const cropped = document.createElement("canvas");
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext("2d");
  if (cctx) {
    cctx.drawImage(temp, cx, cy, cw, ch, 0, 0, cw, ch);
  }
  return cropped;
}

/**
 * Draws a real photographic marine creature with SPECIES-APPROPRIATE graceful motion:
 * - Sea Turtle & Manta Ray: zero distortion slicing! Silky whole-body hydrodynamic glide + subtle wing/flipper breathing.
 * - Angelfish, Reef Tang & Betta: ultra-refined gentle trailing tail-only undulation (never rubbery paper wobble!).
 * - Smooth horizontal turning (`facing` smoothly pivots) + natural clamped pitch (`±20°` max) so NO fish ever flips upside down!
 */
function drawNaturalMarineCreature(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number,
  facing: number,
  pitch: number,
  targetW: number,
  phase: number,
  kind: SpeciesKind,
  alpha: number,
  biolumAura = false
) {
  const sw = sprite.width;
  const sh = sprite.height;
  if (sw <= 1 || sh <= 1 || alpha <= 0.01) return;

  const targetH = targetW * (sh / sw);
  const safeScaleX = Math.abs(facing) < 0.14 ? (facing >= 0 ? 0.14 : -0.14) : facing;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pitch);
  ctx.scale(safeScaleX, 1);

  if (biolumAura) {
    const aura = ctx.createRadialGradient(0, 0, targetW * 0.05, 0, 0, targetW * 0.72);
    aura.addColorStop(0, "rgba(94, 234, 212, 0.22)");
    aura.addColorStop(0.55, "rgba(56, 189, 248, 0.08)");
    aura.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, targetW * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = alpha;

  // Majestic Gliders (Turtle & Manta Ray): smooth harmonic wing/flipper glide, ZERO vertical chopping
  if (kind === "turtle" || kind === "manta") {
    const glide = Math.sin(phase * 0.85);
    const scaleY = 1 + glide * (kind === "manta" ? 0.055 : 0.032);
    const bobY = Math.cos(phase * 0.85) * (kind === "manta" ? 4.5 : 3);
    ctx.translate(0, bobY);
    ctx.scale(1, scaleY);
    ctx.drawImage(sprite, -targetW * 0.5, -targetH * 0.5, targetW, targetH);
    ctx.restore();
    return;
  }

  // Graceful Reef & Silk Fish (Angelfish, Reef Tang, Betta): ultra-subtle refined tail-only propulsion
  const slices = 14;
  const srcSliceW = sw / slices;
  const dstSliceW = targetW / slices;
  const waveAmp = targetH * (kind === "betta" ? 0.055 : 0.03);

  for (let i = 0; i < slices; i++) {
    // Head is on RIGHT (i = slices-1), tail on LEFT (i = 0)
    const tailRatio = 1 - i / (slices - 1);
    // Keep front 50% (head + torso) rock-steady, flex gently toward tail tip
    const flex = tailRatio > 0.35 ? Math.pow((tailRatio - 0.35) / 0.65, 2.1) : 0;
    const offsetY = Math.sin(phase - tailRatio * 3.0) * flex * waveAmp;

    const sx = i * srcSliceW;
    const dx = -targetW * 0.5 + i * dstSliceW;
    ctx.drawImage(
      sprite,
      sx,
      0,
      srcSliceW + 0.6,
      sh,
      dx,
      -targetH * 0.5 + offsetY,
      dstSliceW + 0.8,
      targetH
    );
  }

  ctx.restore();
}

function drawPulsingPhotoJelly(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  j: FloatingJelly,
  time: number,
  alpha: number
) {
  const sw = sprite.width;
  const sh = sprite.height;
  if (sw <= 1 || sh <= 1 || alpha <= 0.01) return;

  const pulse = Math.sin(time * 1.8 + j.phase);
  const w = j.size * (1 + pulse * 0.07);
  const h = w * (sh / sw) * (1 - pulse * 0.05);
  const tilt = Math.sin(time * 0.6 + j.phase) * 0.09;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(tilt);
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
}

/**
 * Draws a sleek shimmering silver-aqua schooling reef fish (used in synchronized Boids school).
 */
function drawSchoolingFish(
  ctx: CanvasRenderingContext2D,
  b: BoidFish,
  isDark: boolean,
  alpha: number
) {
  const angle = Math.atan2(b.vy, b.vx);
  const s = b.size;
  const wag = Math.sin(b.phase) * s * 0.25;

  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Sleek shimmering teardrop body
  const grad = ctx.createLinearGradient(-s, 0, s, 0);
  if (isDark) {
    grad.addColorStop(0, "rgba(56, 189, 248, 0.28)");
    grad.addColorStop(0.55, "rgba(165, 243, 252, 0.72)");
    grad.addColorStop(1, "rgba(240, 253, 250, 0.92)");
  } else {
    grad.addColorStop(0, "rgba(14, 116, 144, 0.25)");
    grad.addColorStop(0.6, "rgba(2, 132, 199, 0.55)");
    grad.addColorStop(1, "rgba(7, 89, 133, 0.75)");
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(s * 0.95, 0);
  ctx.quadraticCurveTo(s * 0.2, -s * 0.34, -s * 0.75, wag * 0.4);
  ctx.lineTo(-s * 1.28, -s * 0.34 + wag);
  ctx.lineTo(-s * 0.96, wag * 0.65);
  ctx.lineTo(-s * 1.28, s * 0.34 + wag);
  ctx.lineTo(-s * 0.75, wag * 0.4);
  ctx.quadraticCurveTo(s * 0.2, s * 0.34, s * 0.95, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function AquariumWorld({
  theme,
  activeSkill,
}: {
  theme: Theme;
  activeSkill?: string | null;
}) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  const skillRef = useRef<string | null | undefined>(activeSkill);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    skillRef.current = activeSkill;
  }, [activeSkill]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fgCtx = fgCanvas.getContext("2d");
    if (!bgCtx || !fgCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Load & defringe all 6 real photorealistic marine wildlife species!
    const sprites: Record<SpeciesKind, HTMLCanvasElement | null> & { jelly: HTMLCanvasElement | null } = {
      turtle: null,
      manta: null,
      angelfish: null,
      reef: null,
      betta: null,
      jelly: null,
    };

    const loadImg = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => onLoad(img);
      img.src = src;
    };

    loadImg(aquariumAssets.fishTurtle, (img) => (sprites.turtle = extractCleanMarineSprite(img, 420)));
    loadImg(aquariumAssets.fishManta, (img) => (sprites.manta = extractCleanMarineSprite(img, 460)));
    loadImg(aquariumAssets.fishAngelfish, (img) => (sprites.angelfish = extractCleanMarineSprite(img, 320)));
    loadImg(aquariumAssets.fishReef, (img) => (sprites.reef = extractCleanMarineSprite(img, 300)));
    loadImg(aquariumAssets.fishBetta, (img) => (sprites.betta = extractCleanMarineSprite(img, 340)));
    loadImg(aquariumAssets.jellyfishSolo, (img) => (sprites.jelly = extractTranslucentJellySprite(img, 240)));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      bgCanvas.width = Math.floor(width * dpr);
      bgCanvas.height = Math.floor(height * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fgCanvas.width = Math.floor(width * dpr);
      fgCanvas.height = Math.floor(height * dpr);
      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -999, y: -999, active: false };
    let scrollY = window.scrollY;
    let lastScrollY = scrollY;
    let smoothScrollVel = 0;
    let scrollProgress = 0;

    // 1. HERO SCROLL-COMPANION GUIDE (Graceful Emperor Angelfish near top -> Sea Turtle mid -> Luminous Betta deep!)
    // Glides serenely along outer corridors so it NEVER crowds hero headline or reading content.
    const guide = {
      x: width * 0.86,
      y: height * 0.68,
      vx: -0.6,
      vy: 0,
      facing: -1,
      pitch: 0,
      phase: 0,
    };

    const escort = {
      x: width * 0.92,
      y: height * 0.74,
      facing: -1,
      pitch: 0,
      phase: 1.5,
    };

    // 2. DIVERSE MULTI-SPECIES OCEANARIUM ECOSYSTEM (Depth-authentic distribution!)
    const creatures: MarineCreature[] = [
      // Majestic Green Sea Turtles gliding across sunlit & kelp zones
      {
        kind: "turtle",
        x: width * 0.16,
        y: height * 0.28,
        vx: 0.42,
        vy: 0.04,
        width: width < 768 ? 130 : 195,
        baseSpeed: 0.42,
        phase: 0.4,
        depthLayer: 0.78,
        facing: 1,
        pitch: 0,
        minScroll: 0,
        maxScroll: 0.68,
      },
      {
        kind: "turtle",
        x: width * 0.84,
        y: height * 0.66,
        vx: -0.32,
        vy: -0.02,
        width: width < 768 ? 105 : 145,
        baseSpeed: 0.32,
        phase: 2.2,
        depthLayer: 0.52,
        facing: -1,
        pitch: 0,
        minScroll: 0.12,
        maxScroll: 0.85,
      },
      // Majestic Oceanic Manta Rays soaring slowly in mid & deep ocean
      {
        kind: "manta",
        x: width * 0.76,
        y: height * 0.24,
        vx: -0.36,
        vy: 0.03,
        width: width < 768 ? 175 : 275,
        baseSpeed: 0.36,
        phase: 1.1,
        depthLayer: 0.65,
        facing: -1,
        pitch: 0,
        minScroll: 0.15,
        maxScroll: 1.0,
      },
      {
        kind: "manta",
        x: width * 0.18,
        y: height * 0.74,
        vx: 0.28,
        vy: -0.02,
        width: width < 768 ? 135 : 205,
        baseSpeed: 0.28,
        phase: 3.4,
        depthLayer: 0.44,
        facing: 1,
        pitch: 0,
        minScroll: 0.0,
        maxScroll: 0.9,
      },
      // Vibrant Emperor Angelfish (electric blue & luminous gold stripes!)
      {
        kind: "angelfish",
        x: width * 0.24,
        y: height * 0.56,
        vx: 0.58,
        vy: 0.04,
        width: width < 768 ? 82 : 112,
        baseSpeed: 0.58,
        phase: 0.8,
        depthLayer: 0.82,
        facing: 1,
        pitch: 0,
        minScroll: 0.0,
        maxScroll: 0.75,
      },
      {
        kind: "angelfish",
        x: width * 0.72,
        y: height * 0.42,
        vx: -0.48,
        vy: -0.03,
        width: width < 768 ? 66 : 88,
        baseSpeed: 0.48,
        phase: 2.5,
        depthLayer: 0.62,
        facing: -1,
        pitch: 0,
        minScroll: 0.05,
        maxScroll: 0.82,
      },
      // Royal Blue Reef Tangs cruising in pairs
      {
        kind: "reef",
        x: width * 0.42,
        y: height * 0.78,
        vx: 0.66,
        vy: -0.04,
        width: width < 768 ? 64 : 86,
        baseSpeed: 0.66,
        phase: 1.4,
        depthLayer: 0.74,
        facing: 1,
        pitch: 0,
        minScroll: 0.0,
        maxScroll: 0.72,
      },
      {
        kind: "reef",
        x: width * 0.62,
        y: height * 0.22,
        vx: -0.54,
        vy: 0.03,
        width: width < 768 ? 52 : 70,
        baseSpeed: 0.54,
        phase: 3.1,
        depthLayer: 0.54,
        facing: -1,
        pitch: 0,
        minScroll: 0.0,
        maxScroll: 0.85,
      },
      // Luminous Turquoise Betta gracefully patrolling deeper twilight zones
      {
        kind: "betta",
        x: width * 0.26,
        y: height * 0.44,
        vx: 0.46,
        vy: 0.03,
        width: width < 768 ? 88 : 122,
        baseSpeed: 0.46,
        phase: 1.9,
        depthLayer: 0.78,
        facing: 1,
        pitch: 0,
        minScroll: 0.35,
        maxScroll: 1.0,
      },
    ];

    // 3. SYNCHRONIZED BOIDS SCHOOL OF SHIMMERING SILVER-AQUA FISH (fluid liquid-silver flocking!)
    const schoolCount = width < 768 ? 14 : 24;
    const schoolOriginX = width * 0.28;
    const schoolOriginY = height * 0.34;
    const boids: BoidFish[] = Array.from({ length: schoolCount }, (_, i) => ({
      x: schoolOriginX + (Math.random() - 0.5) * 180,
      y: schoolOriginY + (Math.random() - 0.5) * 90,
      vx: 1.2 + Math.random() * 0.6,
      vy: (Math.random() - 0.5) * 0.4,
      size: 6.5 + (i % 4) * 1.4,
      phase: Math.random() * Math.PI * 2,
    }));

    // 4. Deep-Zone Photorealistic Crystal Jellyfish
    const jellies: FloatingJelly[] = Array.from({ length: width < 768 ? 3 : 5 }, (_, i) => ({
      x: width * (0.12 + i * 0.2),
      y: height * (0.22 + (i % 3) * 0.28),
      size: 58 + (i % 3) * 26,
      phase: i * 1.6,
      speed: 0.18 + (i % 3) * 0.08,
    }));

    // 5. Specular Bubbles & Bioluminescent Plankton
    const bubbles: Bubble[] = Array.from({ length: width < 768 ? 26 : 46 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 6 === 0 ? 5 + Math.random() * 4 : 1.4 + Math.random() * 3,
      speed: 0.35 + Math.random() * 0.8,
      wobbleAmp: 0.28 + Math.random() * 0.55,
      wobbleFreq: 0.8 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.36,
      layer: i % 5 === 0 ? "front" : "back",
    }));

    const plankton = Array.from({ length: width < 768 ? 24 : 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.5,
      vy: -0.07 - Math.random() * 0.16,
      vx: (Math.random() - 0.5) * 0.12,
      phase: Math.random() * Math.PI * 2,
    }));

    const trailBubbles: TrailBubble[] = [];
    const ripples: Ripple[] = [];

    const updateBackdropGradient = (progress: number, currentTheme: Theme) => {
      if (!backdropRef.current) return;
      const p = clamp(progress, 0, 1);
      if (currentTheme === "dark") {
        const top = lerpRGB([6, 62, 86], [2, 19, 36], p);
        const mid = lerpRGB([3, 38, 60], [1, 13, 27], p);
        const bot = lerpRGB([2, 22, 40], [1, 7, 16], p);
        backdropRef.current.style.background = `linear-gradient(180deg, ${top} 0%, ${mid} 50%, ${bot} 100%)`;
      } else {
        const top = lerpRGB([230, 249, 254], [192, 234, 246], p);
        const mid = lerpRGB([204, 239, 249], [164, 219, 237], p);
        const bot = lerpRGB([178, 227, 243], [136, 203, 227], p);
        backdropRef.current.style.background = `linear-gradient(180deg, ${top} 0%, ${mid} 52%, ${bot} 100%)`;
      }
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = clamp(currentY / maxScroll, 0, 1);
      scrollY = currentY;
      updateBackdropGradient(scrollProgress, themeRef.current);
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 96, alpha: 0.65 });
      ripples.push({ x: e.clientX, y: e.clientY, r: 2, maxR: 56, alpha: 0.45 });
      for (let i = 0; i < 6; i++) {
        trailBubbles.push({
          x: e.clientX + (Math.random() - 0.5) * 18,
          y: e.clientY + (Math.random() - 0.5) * 18,
          r: 1.8 + Math.random() * 3.2,
          vx: (Math.random() - 0.5) * 0.85,
          vy: -0.85 - Math.random() * 1.35,
          alpha: 0.75,
        });
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("click", handleClick, { passive: true });

    handleScroll();

    let animId = 0;
    let time = 0;

    const render = () => {
      time += 0.016;
      const isDark = themeRef.current === "dark";
      const hasSkill = Boolean(skillRef.current);

      const rawVel = scrollY - lastScrollY;
      lastScrollY = scrollY;
      smoothScrollVel = lerp(smoothScrollVel, rawVel, 0.11);

      updateBackdropGradient(scrollProgress, themeRef.current);

      bgCtx.clearRect(0, 0, width, height);
      fgCtx.clearRect(0, 0, width, height);

      // Clip ALL underwater marine wildlife strictly BELOW the live rising split-shot waterline!
      const liveWaterline = (window as unknown as { __OCEAN_WATERLINE_Y__?: number }).__OCEAN_WATERLINE_Y__;
      let waterlineY = 0;
      if (typeof liveWaterline === "number") {
        waterlineY = Math.max(0, liveWaterline);
      } else {
        const topSection = document.getElementById("top");
        waterlineY = topSection ? Math.max(0, topSection.getBoundingClientRect().bottom - 56) : 0;
      }
      if (waterlineY >= height) {
        // Still completely above water on the sunny sandy beach -> keep sky pure!
        animId = requestAnimationFrame(render);
        return;
      }

      bgCtx.save();
      fgCtx.save();
      if (waterlineY > 0) {
        bgCtx.beginPath();
        bgCtx.rect(0, waterlineY, width, height - waterlineY);
        bgCtx.clip();

        fgCtx.beginPath();
        fgCtx.rect(0, waterlineY, width, height - waterlineY);
        fgCtx.clip();
      }

      // 1. Subtle Shimmering Caustic Sunlight Beams
      const rayStrength = Math.max(0.06, 1 - scrollProgress * 0.88) * (isDark ? 0.8 : 0.6);
      for (let i = 0; i < 4; i++) {
        const baseX = width * (0.14 + i * 0.24) + Math.sin(time * 0.3 + i * 1.7) * 40;
        const topW = 70 + (i % 3) * 38;
        const botW = topW * 3.0;
        const rayH = height * 0.84;
        const grad = bgCtx.createLinearGradient(baseX, 0, baseX + 100, rayH);
        if (isDark) {
          grad.addColorStop(0, `rgba(125, 211, 252, ${0.1 * rayStrength})`);
          grad.addColorStop(0.45, `rgba(45, 212, 191, ${0.04 * rayStrength})`);
          grad.addColorStop(1, "rgba(14, 165, 233, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.3 * rayStrength})`);
          grad.addColorStop(0.5, `rgba(103, 232, 249, ${0.12 * rayStrength})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        }
        bgCtx.fillStyle = grad;
        bgCtx.beginPath();
        bgCtx.moveTo(baseX - topW * 0.5, -20);
        bgCtx.lineTo(baseX + topW * 0.5, -20);
        bgCtx.lineTo(baseX + botW * 0.5 + 115, rayH);
        bgCtx.lineTo(baseX - botW * 0.5 + 55, rayH);
        bgCtx.closePath();
        bgCtx.fill();
      }

      // 2. Bioluminescent Plankton Dust
      plankton.forEach((p) => {
        if (!reducedMotion) {
          p.y += p.vy - smoothScrollVel * 0.05;
          p.x += p.vx + Math.sin(time * 0.55 + p.phase) * 0.09;
        }
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.35 + 0.65 * Math.sin(time * 1.7 + p.phase);
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = isDark
          ? `rgba(153, 246, 228, ${twinkle * (0.24 + scrollProgress * 0.34)})`
          : `rgba(14, 116, 144, ${twinkle * 0.22})`;
        bgCtx.fill();
      });

      // 3. SYNCHRONIZED BOIDS SCHOOL OF SHIMMERING SILVER-AQUA FISH
      if (!reducedMotion) {
        const schoolTargetX = width * (0.5 + 0.36 * Math.sin(time * 0.18 + scrollProgress * 3));
        const schoolTargetY = height * (0.38 + 0.24 * Math.cos(time * 0.22));

        for (let i = 0; i < boids.length; i++) {
          const b = boids[i];
          let sepX = 0, sepY = 0;
          let aliX = 0, aliY = 0;
          let cohX = 0, cohY = 0;
          let neighbors = 0;

          for (let j = 0; j < boids.length; j++) {
            if (i === j) continue;
            const o = boids[j];
            const dx = b.x - o.x;
            const dy = b.y - o.y;
            const d = Math.hypot(dx, dy);
            if (d > 0 && d < 85) {
              aliX += o.vx;
              aliY += o.vy;
              cohX += o.x;
              cohY += o.y;
              neighbors++;
              if (d < 28) {
                sepX += dx / d;
                sepY += dy / d;
              }
            }
          }

          if (neighbors > 0) {
            b.vx += (aliX / neighbors - b.vx) * 0.045;
            b.vy += (aliY / neighbors - b.vy) * 0.045;
            b.vx += (cohX / neighbors - b.x) * 0.00055;
            b.vy += (cohY / neighbors - b.y) * 0.00055;
          }

          b.vx += sepX * 0.085;
          b.vy += sepY * 0.085;

          // Gentle attraction to roaming ocean current waypoint
          b.vx += (schoolTargetX - b.x) * 0.00018;
          b.vy += (schoolTargetY - b.y) * 0.00018;

          // Gracefully part around mouse cursor like a real glass aquarium school!
          if (pointer.active) {
            const dxP = b.x - pointer.x;
            const dyP = b.y - pointer.y;
            const distP = Math.hypot(dxP, dyP);
            if (distP < 130 && distP > 1) {
              const flee = (1 - distP / 130) * 0.32;
              b.vx += (dxP / distP) * flee;
              b.vy += (dyP / distP) * flee;
            }
          }

          // Clamp smooth school swimming velocity
          const speed = Math.hypot(b.vx, b.vy) || 0.01;
          const clampedSpeed = clamp(speed, 1.05, 2.35);
          b.vx = (b.vx / speed) * clampedSpeed;
          b.vy = (b.vy / speed) * clampedSpeed;

          b.x += b.vx;
          b.y += b.vy - smoothScrollVel * 0.14;
          b.phase += 0.22;

          if (b.x < -40) b.x = width + 40;
          if (b.x > width + 40) b.x = -40;
          if (b.y < -40) b.y = height + 40;
          if (b.y > height + 40) b.y = -40;

          drawSchoolingFish(bgCtx, b, isDark, isDark ? 0.56 : 0.42);
        }
      }

      // 4. Real Photorealistic Deep-Zone Moon Jellyfish
      if (sprites.jelly) {
        const jellyOpacity = clamp((scrollProgress - 0.18) * 1.15, 0.05, 0.62);
        jellies.forEach((j) => {
          if (!reducedMotion) {
            j.y -= j.speed + Math.sin(time * 1.35 + j.phase) * 0.16 + smoothScrollVel * 0.11;
            j.x += Math.sin(time * 0.36 + j.phase) * 0.22;
          }
          if (j.y < -140) {
            j.y = height + 120;
            j.x = Math.random() * width;
          } else if (j.y > height + 160) {
            j.y = -120;
          }
          drawPulsingPhotoJelly(bgCtx, sprites.jelly!, j, time, isDark ? jellyOpacity : jellyOpacity * 0.48);
        });
      }

      // 5. DIVERSE BACKGROUND OCEANARIUM SPECIES (Sea Turtles, Manta Rays, Emperor Angelfish, Reef Tangs, Luminous Betta)
      creatures.forEach((c) => {
        const sprite = sprites[c.kind];
        if (!sprite) return;

        // Smooth depth-zone fade so authentic species naturally appear as you dive into their habitat!
        const inZone =
          scrollProgress < c.minScroll
            ? clamp(1 - (c.minScroll - scrollProgress) * 5, 0.08, 1)
            : scrollProgress > c.maxScroll
            ? clamp(1 - (scrollProgress - c.maxScroll) * 5, 0.08, 1)
            : 1;

        if (!reducedMotion) {
          const scrollDriftY = -smoothScrollVel * 0.14 * c.depthLayer;

          if (pointer.active && c.kind !== "manta" && c.kind !== "turtle") {
            const dx = c.x - pointer.x;
            const dy = c.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140 && dist > 1) {
              const force = (1 - dist / 140) * 0.12;
              c.vx += (dx / dist) * force;
              c.vy += (dy / dist) * force;
            }
          }

          const desiredVx = (c.vx >= 0 ? 1 : -1) * c.baseSpeed;
          c.vx = lerp(c.vx, desiredVx, 0.025);
          c.vy = lerp(c.vy, Math.sin(time * 0.7 + c.phase) * 0.18, 0.035);

          c.x += c.vx;
          c.y += c.vy + scrollDriftY;

          // Smooth horizontal facing hysteresis + gentle clamped pitch (NEVER snaps upside down!)
          const targetFacing = c.vx >= 0 ? 1 : -1;
          c.facing = lerp(c.facing, targetFacing, 0.08);
          const rawPitch = Math.atan2(c.vy + smoothScrollVel * 0.015, Math.abs(c.vx) + 0.45);
          c.pitch = lerp(c.pitch, clamp(rawPitch, -0.28, 0.28) * (c.facing >= 0 ? 1 : -1), 0.08);

          const pad = c.width + 60;
          if (c.x > width + pad) c.x = -pad;
          if (c.x < -pad) c.x = width + pad;
          if (c.y > height + pad) c.y = -pad;
          if (c.y < -pad) c.y = height + pad;
        }

        c.phase += c.kind === "turtle" || c.kind === "manta" ? 0.045 : 0.075;

        const baseAlpha = isDark
          ? (0.34 + c.depthLayer * 0.42) * inZone
          : (0.28 + c.depthLayer * 0.36) * inZone;

        drawNaturalMarineCreature(
          bgCtx,
          sprite,
          c.x,
          c.y,
          c.facing,
          c.pitch,
          c.width,
          c.phase,
          c.kind,
          baseAlpha,
          c.kind === "betta"
        );
      });

      // 6. Rising Specular Air Bubbles
      bubbles.forEach((b) => {
        if (!reducedMotion) {
          b.y -= b.speed + Math.max(0, smoothScrollVel * 0.14);
          b.x += Math.sin(time * b.wobbleFreq + b.phase) * b.wobbleAmp;
        }
        if (b.y < -20) {
          b.y = height + 20;
          b.x = Math.random() * width;
        } else if (b.y > height + 30) {
          b.y = -15;
        }

        const ctx = b.layer === "front" ? fgCtx : bgCtx;
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(186, 230, 253, ${b.alpha})`
          : `rgba(14, 116, 144, ${b.alpha * 0.78})`;
        ctx.lineWidth = b.r > 5 ? 1.2 : 0.85;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, Math.max(0.7, b.r * 0.27), 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(240, 253, 250, ${b.alpha * 1.4})`
          : `rgba(255, 255, 255, ${Math.min(0.95, b.alpha * 1.8)})`;
        ctx.fill();
        ctx.restore();
      });

      // 7. FOREGROUND SCROLL-COMPANION GUIDE PAIR (Graceful Emperor Angelfish + Blue Tang Escort)
      // Stays poised along outer-edge viewing corridors so text is NEVER obstructed!
      const guideSprite = scrollProgress > 0.58 ? sprites.betta : sprites.angelfish;
      const guideKind: SpeciesKind = scrollProgress > 0.58 ? "betta" : "angelfish";

      if (!reducedMotion && width >= 640 && guideSprite) {
        // Gentle side-edge sweeping patrol synchronized with scroll depth
        const wave = Math.sin(scrollProgress * Math.PI * 4.5 + 0.9);
        const edgeX = wave >= 0 ? width - 92 - (1 - wave) * 28 : 92 + (1 + wave) * 28;
        const targetX = edgeX + Math.sin(time * 0.75) * 16;
        const diveY = clamp(smoothScrollVel * 3.2, -75, 110);
        const targetY =
          height * (0.58 + 0.16 * Math.cos(scrollProgress * Math.PI * 2.4)) +
          diveY +
          Math.cos(time * 0.95) * 14;

        const prevX = guide.x;
        const prevY = guide.y;
        guide.x = lerp(guide.x, targetX, 0.036);
        guide.y = lerp(guide.y, targetY, 0.048);
        guide.vx = guide.x - prevX;
        guide.vy = guide.y - prevY;

        // Smooth horizontal turn hysteresis (NEVER snaps upside down!)
        if (guide.vx > 0.28) guide.facing = lerp(guide.facing, 1, 0.1);
        else if (guide.vx < -0.28) guide.facing = lerp(guide.facing, -1, 0.1);
        else {
          const idleDir = guide.x > width * 0.5 ? -1 : 1;
          guide.facing = lerp(guide.facing, idleDir, 0.04);
        }

        // Gentle natural diving tilt clamped to ±19° max!
        const desiredPitch = clamp((guide.vy + smoothScrollVel * 0.08) * 0.038, -0.33, 0.33);
        guide.pitch = lerp(guide.pitch, desiredPitch * (guide.facing >= 0 ? 1 : -1), 0.09);

        const swimEffort = 1 + Math.min(2.2, (Math.hypot(guide.vx, guide.vy) + Math.abs(smoothScrollVel) * 0.1) * 0.14);
        guide.phase += 0.085 * swimEffort;

        // Delicate trailing oxygen bubbles when gliding downward
        if (Math.abs(smoothScrollVel) > 2.2 || Math.random() < 0.06) {
          const tailOffset = guide.facing >= 0 ? -42 : 42;
          trailBubbles.push({
            x: guide.x + tailOffset + (Math.random() - 0.5) * 10,
            y: guide.y + (Math.random() - 0.5) * 12,
            r: 1.4 + Math.random() * 2.2,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.65 - Math.random() * 0.85,
            alpha: 0.62,
          });
        }

        // Smaller Reef Tang escort following calmly behind
        if (sprites.reef) {
          const eTargetX = guide.x + (guide.facing >= 0 ? -68 : 68) + Math.sin(time * 1.2) * 10;
          const eTargetY = guide.y + 42 + Math.cos(time * 1.05) * 10;
          const exPrev = escort.x;
          const eyPrev = escort.y;
          escort.x = lerp(escort.x, eTargetX, 0.044);
          escort.y = lerp(escort.y, eTargetY, 0.048);
          const evx = escort.x - exPrev;
          const evy = escort.y - eyPrev;

          if (evx > 0.2) escort.facing = lerp(escort.facing, 1, 0.1);
          else if (evx < -0.2) escort.facing = lerp(escort.facing, -1, 0.1);
          else escort.facing = lerp(escort.facing, guide.facing, 0.06);

          escort.pitch = lerp(
            escort.pitch,
            clamp((evy + smoothScrollVel * 0.06) * 0.036, -0.28, 0.28) * (escort.facing >= 0 ? 1 : -1),
            0.09
          );
          escort.phase += 0.095 * swimEffort;

          drawNaturalMarineCreature(
            fgCtx,
            sprites.reef,
            escort.x,
            escort.y,
            escort.facing,
            escort.pitch,
            66,
            escort.phase,
            "reef",
            isDark ? 0.82 : 0.74,
            hasSkill
          );
        }

        drawNaturalMarineCreature(
          fgCtx,
          guideSprite,
          guide.x,
          guide.y,
          guide.facing,
          guide.pitch,
          guideKind === "betta" ? 116 : 108,
          guide.phase,
          guideKind,
          isDark ? 0.92 : 0.84,
          true
        );
      }

      // 8. Trail Bubbles & Water Click Ripples
      for (let i = trailBubbles.length - 1; i >= 0; i--) {
        const tb = trailBubbles[i];
        tb.x += tb.vx;
        tb.y += tb.vy;
        tb.alpha -= 0.011;
        if (tb.alpha <= 0) {
          trailBubbles.splice(i, 1);
          continue;
        }
        fgCtx.beginPath();
        fgCtx.arc(tb.x, tb.y, tb.r, 0, Math.PI * 2);
        fgCtx.strokeStyle = isDark
          ? `rgba(165, 243, 252, ${tb.alpha})`
          : `rgba(13, 148, 136, ${tb.alpha})`;
        fgCtx.lineWidth = 1;
        fgCtx.stroke();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.7;
        rp.alpha *= 0.94;
        if (rp.alpha < 0.02 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        fgCtx.beginPath();
        fgCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        fgCtx.strokeStyle = isDark
          ? `rgba(125, 211, 252, ${rp.alpha})`
          : `rgba(2, 132, 199, ${rp.alpha * 0.75})`;
        fgCtx.lineWidth = 1.3;
        fgCtx.stroke();
      }

      bgCtx.restore();
      fgCtx.restore();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <>
      {/* Dynamic Depth-Interpolated Ocean Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-30 transition-colors duration-500"
        style={{
          background:
            theme === "dark"
              ? "linear-gradient(180deg, #063e56 0%, #03263c 50%, #021628 100%)"
              : "linear-gradient(180deg, #e6f9fe 0%, #cceff9 52%, #b2e3f3 100%)",
        }}
      />

      {/* Background Ecosystem Canvas (Sea Turtles, Manta Rays, Emperor Angelfish, Blue Tangs, Silver Schooling Boids, Moon Jellyfish) */}
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      />

      {/* Foreground Canvas: Graceful Scroll-Companion Guide Pair, Front Bubbles & Water Ripples */}
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />
    </>
  );
}
