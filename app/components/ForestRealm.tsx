"use client";

import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Brain,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileDown,
  Flame,
  Github,
  Languages,
  Layers,
  MessageSquareQuote,
  Mouse,
  Server,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trees,
  Volume2,
  VolumeX,
  Waves,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  copy,
  forestAssets,
  forestClearings,
  media,
  type Language,
} from "./aquarium-data";
import { forestJournalData } from "./forest-journal-data";
import { forestAudio } from "./ForestAudio";
import { ForestCanvas, type ForestCameraState } from "./ForestCanvas";

const MAX_Z = 950;
const CLEARING_ZS: readonly number[] = [0, 230, 470, 710, 950];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function ForestRealm({
  language,
  setLanguage,
  soundEnabled,
  setSoundEnabled,
  onExitForest,
  onCopyEmail,
  onSelectAward,
  lightboxOpen,
  onCloseLightbox,
  gyro,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onExitForest: () => void;
  onCopyEmail: () => void;
  onSelectAward: (idx: number) => void;
  lightboxOpen?: boolean;
  onCloseLightbox?: () => void;
  gyro?: { x: number; y: number; active: boolean };
}) {
  const isVi = language === "vi";
  const t = copy[language];
  const clearings = forestClearings[language];
  const journal = forestJournalData[language];

  // Live reactive HUD & interactive clearing states
  const [hudMeters, setHudMeters] = useState(0);
  const [activeStop, setActiveStop] = useState(0);
  const [isPausedAtStop, setIsPausedAtStop] = useState(true);

  // Clearing 1 (230m): System Blueprint state
  const [activeBlueprintIdx, setActiveBlueprintIdx] = useState(0);
  const [activeNodeIdx, setActiveNodeIdx] = useState(1);

  // Clearing 2 (470m): RPG Skill Tree branch state
  const [activeBranchIdx, setActiveBranchIdx] = useState(0);

  // Clearing 3 (710m): Campfire Q&A state
  const [activeQaIdx, setActiveQaIdx] = useState(0);

  // High-frequency 60fps camera & tactile checkpoint detent refs (zero per-frame React re-renders!)
  const camRef = useRef<ForestCameraState>({ z: 0, vel: 0, mx: 0, my: 0 });
  const targetZRef = useRef(0);
  const lockedStopRef = useRef<number | null>(0);
  const lockUntilRef = useRef(0);
  const escapeAccumRef = useRef(0);
  const programmaticStopRef = useRef<number | null>(null);
  const lastWheelTsRef = useRef(0);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const gyroRef = useRef(gyro);
  const modalOpenRef = useRef(false);

  const backdrop0Ref = useRef<HTMLImageElement | null>(null);
  const backdrop1Ref = useRef<HTMLImageElement | null>(null);
  const backdrop2Ref = useRef<HTMLImageElement | null>(null);
  const tintOverlayRef = useRef<HTMLDivElement | null>(null);
  const clearingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gyroRef.current = gyro;
  }, [gyro]);

  const lightboxOpenRef = useRef(Boolean(lightboxOpen));
  const onExitForestRef = useRef(onExitForest);
  const onCloseLightboxRef = useRef(onCloseLightbox);

  useEffect(() => {
    modalOpenRef.current = Boolean(lightboxOpen);
    lightboxOpenRef.current = Boolean(lightboxOpen);
    onExitForestRef.current = onExitForest;
    onCloseLightboxRef.current = onCloseLightbox;
  }, [lightboxOpen, onExitForest, onCloseLightbox]);

  // Sync rainforest soundscape enabled state
  useEffect(() => {
    forestAudio.setEnabled(soundEnabled);
    return () => {
      forestAudio.setEnabled(false);
    };
  }, [soundEnabled]);

  const flyToStop = useCallback((stopIdx: number) => {
    const safeIdx = clamp(stopIdx, 0, CLEARING_ZS.length - 1);
    programmaticStopRef.current = safeIdx;
    lockedStopRef.current = null;
    escapeAccumRef.current = 0;
    targetZRef.current = CLEARING_ZS[safeIdx];
    lastWheelTsRef.current = performance.now();
    forestAudio.playWoodChime();
  }, []);

  // Lock body scroll & capture wheel / touch / keyboard with TACTILE CHECKPOINT DETENTS at every clearing!
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const HOLD_LOCK_MS = 520;
    const ESCAPE_THRESHOLD = 92;
    const CATCH_RADIUS = 26;

    const applyScrollInput = (rawDelta: number) => {
      const now = performance.now();
      const delta = clamp(rawDelta, -120, 120);
      if (Math.abs(delta) < 0.5) return;

      programmaticStopRef.current = null;
      lastWheelTsRef.current = now;

      // 1. Locked ("khựng lại") at a clearing checkpoint
      if (lockedStopRef.current !== null) {
        const stopIdx = lockedStopRef.current;
        const stopZ = CLEARING_ZS[stopIdx];

        if (now < lockUntilRef.current) return;
        if ((stopIdx === 0 && delta < 0) || (stopIdx === CLEARING_ZS.length - 1 && delta > 0)) {
          escapeAccumRef.current = 0;
          return;
        }

        if (escapeAccumRef.current !== 0 && Math.sign(escapeAccumRef.current) !== Math.sign(delta)) {
          escapeAccumRef.current = 0;
        }
        escapeAccumRef.current += delta;

        if (Math.abs(escapeAccumRef.current) >= ESCAPE_THRESHOLD) {
          const dir = Math.sign(escapeAccumRef.current);
          lockedStopRef.current = null;
          escapeAccumRef.current = 0;
          targetZRef.current = clamp(stopZ + dir * 34, 0, MAX_Z);
        }
        return;
      }

      // 2. Gliding freely through the 3D forest corridor between clearings
      const prevZ = targetZRef.current;
      const nextZ = clamp(prevZ + delta * 0.34, 0, MAX_Z);
      const dir = Math.sign(delta);

      if (dir > 0) {
        for (let i = 0; i < CLEARING_ZS.length; i++) {
          const cz = CLEARING_ZS[i];
          if (prevZ < cz - CATCH_RADIUS && nextZ >= cz - CATCH_RADIUS) {
            targetZRef.current = cz;
            lockedStopRef.current = i;
            lockUntilRef.current = now + HOLD_LOCK_MS;
            escapeAccumRef.current = 0;
            forestAudio.playCheckpointTick();
            return;
          }
        }
      } else if (dir < 0) {
        for (let i = CLEARING_ZS.length - 1; i >= 0; i--) {
          const cz = CLEARING_ZS[i];
          if (prevZ > cz + CATCH_RADIUS && nextZ <= cz + CATCH_RADIUS) {
            targetZRef.current = cz;
            lockedStopRef.current = i;
            lockUntilRef.current = now + HOLD_LOCK_MS;
            escapeAccumRef.current = 0;
            forestAudio.playCheckpointTick();
            return;
          }
        }
      }

      targetZRef.current = nextZ;

      if (nextZ <= 1) {
        targetZRef.current = 0;
        lockedStopRef.current = 0;
        lockUntilRef.current = now + 260;
      } else if (nextZ >= MAX_Z - 1) {
        targetZRef.current = MAX_Z;
        lockedStopRef.current = CLEARING_ZS.length - 1;
        lockUntilRef.current = now + 260;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      e.preventDefault();
      applyScrollInput(e.deltaY);
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current) return;
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current) return;
      const curY = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - curY; // > 0 swiping up (moving forward deeper), < 0 swiping down
      touchStartY = curY;

      // On mobile screens, allow native vertical scroll inside tall clearings before advancing Z!
      const target = e.target as HTMLElement | null;
      const scroller = target?.closest("[data-forest-scroll='true']") as HTMLElement | null;
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 8) {
        const atTop = scroller.scrollTop <= 2;
        const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
        if ((dy > 0 && !atBottom) || (dy < 0 && !atTop)) {
          return;
        }
      }

      applyScrollInput(dy * 2.4);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerTargetRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTargetRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxOpenRef.current) {
          onCloseLightboxRef.current?.();
        } else {
          onExitForestRef.current();
        }
        return;
      }
      if (modalOpenRef.current) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        const curIdx = CLEARING_ZS.reduce(
          (best, cz, i) => (Math.abs(cz - targetZRef.current) < Math.abs(CLEARING_ZS[best] - targetZRef.current) ? i : best),
          0
        );
        flyToStop(Math.min(CLEARING_ZS.length - 1, curIdx + 1));
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        const curIdx = CLEARING_ZS.reduce(
          (best, cz, i) => (Math.abs(cz - targetZRef.current) < Math.abs(CLEARING_ZS[best] - targetZRef.current) ? i : best),
          0
        );
        flyToStop(Math.max(0, curIdx - 1));
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [flyToStop]);

  // 60fps Master Camera Physics & Pure GPU-Composited Z-Space Loop!
  useEffect(() => {
    let animId = 0;
    let lastHudMeters = -1;
    let lastStop = -1;
    let lastPaused = true;

    const tick = (now: number) => {
      const cam = camRef.current;

      if (programmaticStopRef.current !== null) {
        const destIdx = programmaticStopRef.current;
        const destZ = CLEARING_ZS[destIdx];
        if (Math.abs(cam.z - destZ) < 1.5) {
          cam.z = destZ;
          targetZRef.current = destZ;
          lockedStopRef.current = destIdx;
          lockUntilRef.current = now + 220;
          programmaticStopRef.current = null;
        }
      } else if (!modalOpenRef.current) {
        if (lockedStopRef.current === null && now - lastWheelTsRef.current > 240) {
          let nearestIdx = 0;
          let minDist = Infinity;
          CLEARING_ZS.forEach((cz, idx) => {
            const d = Math.abs(cz - targetZRef.current);
            if (d < minDist) {
              minDist = d;
              nearestIdx = idx;
            }
          });
          if (minDist < 82) {
            targetZRef.current = CLEARING_ZS[nearestIdx];
            lockedStopRef.current = nearestIdx;
            lockUntilRef.current = now + 200;
            escapeAccumRef.current = 0;
          }
        }

        if (lockedStopRef.current !== null && escapeAccumRef.current !== 0 && now - lastWheelTsRef.current > 200) {
          escapeAccumRef.current *= 0.8;
          if (Math.abs(escapeAccumRef.current) < 1) escapeAccumRef.current = 0;
        }
      }

      let effectiveTargetZ = targetZRef.current;
      if (lockedStopRef.current !== null && escapeAccumRef.current !== 0) {
        effectiveTargetZ = clamp(
          CLEARING_ZS[lockedStopRef.current] + clamp(escapeAccumRef.current / 92, -1, 1) * 9,
          0,
          MAX_Z
        );
      }

      const prevZ = cam.z;
      const damp = lockedStopRef.current !== null ? 0.165 : programmaticStopRef.current !== null ? 0.11 : 0.135;
      cam.z = lerp(cam.z, effectiveTargetZ, damp);
      if (Math.abs(effectiveTargetZ - cam.z) < 0.08) {
        cam.z = effectiveTargetZ;
      }
      cam.vel = cam.z - prevZ;

      const g = gyroRef.current;
      const tmx = g?.active ? g.x : pointerTargetRef.current.x;
      const tmy = g?.active ? g.y : pointerTargetRef.current.y;
      cam.mx = lerp(cam.mx, tmx, 0.075);
      cam.my = lerp(cam.my, tmy, 0.075);

      const depthRatio = clamp(cam.z / MAX_Z, 0, 1);
      forestAudio.setDepthRatio(depthRatio);

      // 1. Update 3 Cross-Fading Real Forest Backdrops (hide invisible ones for peak 60fps!)
      const b0Op = clamp(1 - (cam.z - 170) / 260, 0, 1);
      const b1In = clamp((cam.z - 120) / 220, 0, 1);
      const b1Out = clamp(1 - (cam.z - 540) / 240, 0, 1);
      const b1Op = b1In * b1Out;
      const b2Op = clamp((cam.z - 500) / 260, 0, 1);

      if (backdrop0Ref.current) {
        if (b0Op < 0.004) {
          backdrop0Ref.current.style.visibility = "hidden";
        } else {
          const s0 = 1.04 + clamp(cam.z / 450, 0, 1) * 0.3;
          backdrop0Ref.current.style.visibility = "visible";
          backdrop0Ref.current.style.opacity = b0Op.toFixed(3);
          backdrop0Ref.current.style.transform = `translate3d(${(cam.mx * -14).toFixed(1)}px, ${(cam.my * -8).toFixed(1)}px, 0) scale(${s0.toFixed(3)})`;
        }
      }
      if (backdrop1Ref.current) {
        if (b1Op < 0.004) {
          backdrop1Ref.current.style.visibility = "hidden";
        } else {
          const s1 = 1.02 + clamp((cam.z - 120) / 620, 0, 1) * 0.32;
          backdrop1Ref.current.style.visibility = "visible";
          backdrop1Ref.current.style.opacity = b1Op.toFixed(3);
          backdrop1Ref.current.style.transform = `translate3d(${(cam.mx * -14).toFixed(1)}px, ${(cam.my * -8).toFixed(1)}px, 0) scale(${s1.toFixed(3)})`;
        }
      }
      if (backdrop2Ref.current) {
        if (b2Op < 0.004) {
          backdrop2Ref.current.style.visibility = "hidden";
        } else {
          const s2 = 1.02 + clamp((cam.z - 500) / 480, 0, 1) * 0.28;
          backdrop2Ref.current.style.visibility = "visible";
          backdrop2Ref.current.style.opacity = b2Op.toFixed(3);
          backdrop2Ref.current.style.transform = `translate3d(${(cam.mx * -14).toFixed(1)}px, ${(cam.my * -8).toFixed(1)}px, 0) scale(${s2.toFixed(3)})`;
        }
      }
      if (tintOverlayRef.current) {
        tintOverlayRef.current.style.opacity = lerp(0.56, 0.94, depthRatio).toFixed(3);
      }

      // 2. Update All 5 Unique Field Journal Clearings in Pure GPU Z-Space!
      CLEARING_ZS.forEach((cz, idx) => {
        const el = clearingRefs.current[idx];
        if (!el) return;
        const dz = cz - cam.z;

        if (dz > 235 || dz < -130) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
          return;
        }

        el.style.visibility = "visible";

        let scale = 1;
        let opacity = 1;
        let yShift = 0;

        if (dz >= 0) {
          scale = clamp(1 / (1 + dz * 0.0052), 0.42, 1);
          const raw = clamp(1 - dz / 225, 0, 1);
          opacity = raw * raw * (3 - 2 * raw);
          yShift = dz * 0.05;
        } else {
          const past = -dz;
          scale = 1 + past * 0.0086;
          opacity = clamp(1 - past / 118, 0, 1);
          yShift = -past * 0.08;
        }

        const px = -cam.mx * 7 * scale;
        const py = -cam.my * 4 * scale + yShift;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(30 - Math.round(Math.abs(dz) * 0.06));
        el.style.pointerEvents = Math.abs(dz) < 70 && opacity > 0.72 ? "auto" : "none";
      });

      // 3. Progress Trail Line
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${(depthRatio * 100).toFixed(2)}%`;
      }

      // 4. Sparing HUD State Sync
      const roundedM = Math.round(cam.z);
      if (Math.abs(roundedM - lastHudMeters) >= 2) {
        lastHudMeters = roundedM;
        setHudMeters(roundedM);
      }
      let nearestIdx = 0;
      let nearestDist = Infinity;
      CLEARING_ZS.forEach((cz, idx) => {
        const d = Math.abs(cz - cam.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = idx;
        }
      });
      if (nearestIdx !== lastStop) {
        lastStop = nearestIdx;
        setActiveStop(nearestIdx);
      }
      const nowPaused = lockedStopRef.current !== null && Math.abs(CLEARING_ZS[lockedStopRef.current] - cam.z) < 10;
      if (nowPaused !== lastPaused) {
        lastPaused = nowPaused;
        setIsPausedAtStop(nowPaused);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const currentClearingInfo = clearings[activeStop] ?? clearings[0];
  const activeBlueprint = journal.blueprints[activeBlueprintIdx] ?? journal.blueprints[0];
  const activeNode = activeBlueprint.nodes[activeNodeIdx] ?? activeBlueprint.nodes[0];
  const activeBranch = journal.branches[activeBranchIdx] ?? journal.branches[0];
  const activeQa = journal.qas[activeQaIdx] ?? journal.qas[0];

  const getBranchIcon = (id: string) => {
    switch (id) {
      case "frontend":
        return <Code2 size={18} />;
      case "backend":
        return <Server size={18} />;
      case "ai":
        return <Brain size={18} />;
      default:
        return <Database size={18} />;
    }
  };

  const getStampStyle = (color: "gold" | "emerald" | "amber" | "teal") => {
    switch (color) {
      case "gold":
        return "border-[#fde047]/80 text-[#fef08a] bg-[#fde047]/[0.08] hover:bg-[#fde047]/[0.18]";
      case "emerald":
        return "border-[#4ade80]/80 text-[#bbf7d0] bg-[#4ade80]/[0.08] hover:bg-[#4ade80]/[0.18]";
      case "amber":
        return "border-[#fb923c]/80 text-[#fed7aa] bg-[#fb923c]/[0.08] hover:bg-[#fb923c]/[0.18]";
      default:
        return "border-[#5eead4]/80 text-[#ccfbf1] bg-[#5eead4]/[0.08] hover:bg-[#5eead4]/[0.18]";
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] h-[100dvh] w-screen overflow-hidden bg-[#03140e] text-[#ecfdf5] select-none"
      aria-label={isVi ? "Sổ Tay Kỹ Sư Rừng Nhiệt Đới 3D" : "3D Rainforest Engineering Field Journal"}
    >
      {/* === LAYER 1: 3 CROSS-FADING HIGH-RES REAL RAINFOREST PHOTOGRAPHS === */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#03140e]">
        <img
          ref={backdrop0Ref}
          src={forestAssets.entrance}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.8] contrast-[1.06] saturate-[1.12] will-change-transform"
        />
        <img
          ref={backdrop1Ref}
          src={forestAssets.canopy}
          alt=""
          style={{ opacity: 0, visibility: "hidden" }}
          className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.7] contrast-[1.08] saturate-[1.14] will-change-transform"
        />
        <img
          ref={backdrop2Ref}
          src={forestAssets.twilight}
          alt=""
          style={{ opacity: 0, visibility: "hidden" }}
          className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.64] contrast-[1.12] saturate-[1.06] hue-rotate-[-10deg] will-change-transform"
        />
        <div
          ref={tintOverlayRef}
          className="absolute inset-0 will-change-[opacity]"
          style={{
            opacity: 0.56,
            background:
              "radial-gradient(circle at 50% 44%, rgba(5, 42, 28, 0.36) 0%, rgba(2, 20, 14, 0.72) 66%, rgba(1, 10, 7, 0.94) 100%)",
          }}
        />
      </div>

      {/* === LAYER 2: 60FPS SPRITE-STAMPED 3D Z-AXIS FOREST CANVAS === */}
      <ForestCanvas camRef={camRef} />

      {/* === LAYER 3: TOP FOREST EXPEDITION HUD === */}
      <header className="fixed left-0 right-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-3.5 lg:px-8">
        <div className="forest-hud-glass mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full px-2.5 py-1.5 sm:px-5 sm:py-2">
          <button
            type="button"
            onClick={onExitForest}
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/35 bg-[#064e3b]/70 px-3 py-1.5 text-[11px] font-bold text-[#ecfdf5] transition hover:-translate-x-0.5 hover:border-[#fde047]/70 hover:bg-[#065f46]/85 sm:gap-2 sm:px-3.5 sm:text-xs"
          >
            <ArrowLeft size={13} className="text-[#fde047] transition-transform group-hover:-translate-x-0.5 sm:h-[14px] sm:w-[14px]" />
            <Waves size={13} className="hidden text-[#5eead4] sm:inline" />
            <span className="sm:hidden">{isVi ? "Bãi biển" : "Beach"}</span>
            <span className="hidden sm:inline">{isVi ? "Quay lại Bãi biển" : "Back to Beach"}</span>
          </button>

          {/* Compact Mobile Live Depth Readout */}
          <div className="flex items-center gap-1.5 md:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-[#bef264] firefly-pulse" />
            <span className="font-mono text-[11px] font-bold text-[#fde047]">{hudMeters}m</span>
            <span className="max-w-[96px] truncate text-[11px] font-semibold text-[#ecfdf5]">
              · {currentClearingInfo.short}
            </span>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <span className="h-2 w-2 rounded-full bg-[#bef264] firefly-pulse" />
            <span className="font-mono text-xs font-bold text-[#fde047]">{hudMeters}m</span>
            <span className="text-xs text-[#6ee7b7]/50">/ 950m</span>
            <span className="h-3.5 w-[1px] bg-[#6ee7b7]/25" />
            <span className="text-xs font-semibold text-[#ecfdf5]">{currentClearingInfo.name}</span>
            <span className="rounded-full bg-[#10b981]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#a7f3d0]">
              {currentClearingInfo.ambience}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) {
                  forestAudio.setEnabled(true);
                  window.setTimeout(() => forestAudio.playWoodChime(), 90);
                }
              }}
              className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition ${
                soundEnabled
                  ? "border-[#bef264]/50 bg-[#10b981]/20 text-[#fef08a]"
                  : "border-[#6ee7b7]/20 bg-white/5 text-[#a7f3d0]/70"
              }`}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span className="hidden sm:inline">
                {soundEnabled ? (isVi ? "Âm rừng" : "Forest SFX") : isVi ? "Tắt tiếng" : "Muted"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === "vi" ? "en" : "vi")}
              className="flex h-8 items-center gap-1 rounded-full border border-[#6ee7b7]/25 bg-white/5 px-2.5 text-[11px] font-bold text-[#ecfdf5] transition hover:border-[#bef264]/60"
            >
              <Languages size={13} className="text-[#6ee7b7]" />
              <span>{language === "vi" ? "EN" : "VI"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* === LAYER 4: 5 UNIQUE INTERACTIVE FIELD JOURNAL CLEARINGS IN 3D Z-SPACE === */}
      <div className="fixed inset-0 z-20 flex items-center justify-center overflow-hidden">
        {/* =========================================================================
            CLEARING 0 (0m): NATIONAL GEOGRAPHIC EDITORIAL FIELD COVER (ZERO BOXES!)
           ========================================================================= */}
        <div
          ref={(el) => {
            clearingRefs.current[0] = el;
          }}
          data-forest-scroll="true"
          className="absolute inset-0 flex items-center justify-center overflow-y-auto overscroll-contain px-4 pb-[106px] pt-[70px] will-change-transform sm:px-6 sm:pb-24 sm:pt-20"
        >
          <div className="mx-auto my-auto flex max-w-4xl flex-col items-center text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px] tracking-widest uppercase text-[#fef08a] sm:gap-2 sm:text-[11px]">
              <Trees size={13} className="text-[#4ade80]" />
              <span>{journal.gateEyebrow}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-y border-[#bef264]/30 px-3 py-1 font-mono text-[10px] text-[#a7f3d0]/90 sm:mt-4 sm:gap-x-4 sm:px-4 sm:py-1.5 sm:text-[11px]">
              {journal.gateCoords.map((coord, idx) => (
                <span key={coord} className="flex items-center gap-2.5 sm:gap-4">
                  {idx > 0 && <span className="h-1 w-1 rounded-full bg-[#fde047]" />}
                  <span>{coord}</span>
                </span>
              ))}
            </div>

            <h1 className="font-display mt-4 text-[clamp(2.25rem,10vw,5.7rem)] font-bold leading-[1.05] tracking-tight text-white [text-shadow:0_8px_32px_rgba(2,18,12,0.88)] sm:mt-5">
              {t.heroName}
            </h1>

            <p className="mt-2.5 max-w-2xl text-[13px] font-medium leading-relaxed text-[#ecfdf5]/95 [text-shadow:0_3px_16px_rgba(2,18,12,0.9)] sm:mt-3 sm:text-lg">
              {journal.gateSubtitle}
            </p>

            <p className="font-display mt-2.5 max-w-xl text-sm italic text-[#fef08a]/95 [text-shadow:0_3px_14px_rgba(2,18,12,0.85)] sm:mt-3 sm:text-lg">
              {journal.gatePhilosophy}
            </p>

            <div className="mt-5 flex w-full max-w-sm flex-col items-center justify-center gap-2.5 sm:mt-7 sm:max-w-none sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={() => flyToStop(1)}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#34d399] via-[#a3e635] to-[#fde047] px-5 py-3 text-xs font-bold text-[#042115] shadow-[0_12px_34px_rgba(163,230,53,0.4)] transition hover:-translate-y-0.5 hover:brightness-105 sm:w-auto sm:px-6 sm:text-sm"
              >
                <Compass size={15} />
                <span>{journal.gateCta}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="/Tran-Minh-Chien-CV.pdf"
                download
                className="forest-glass inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#ecfdf5] transition hover:-translate-y-0.5 hover:border-[#bef264]/75 sm:w-auto sm:py-3 sm:text-sm"
              >
                <FileDown size={14} className="text-[#fde047]" />
                <span>{t.downloadCV}</span>
              </a>
            </div>

            <div className="mt-5 hidden items-center gap-2 rounded-full border border-[#6ee7b7]/35 bg-[#042419]/90 px-4 py-1.5 text-xs text-[#a7f3d0] sm:mt-7 sm:inline-flex">
              <Mouse size={13} className="animate-bounce text-[#fde047]" />
              <span>{journal.gateHint}</span>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CLEARING 1 (230m): INTERACTIVE SYSTEM ARCHITECTURE BLUEPRINT LAB
           ========================================================================= */}
        <div
          ref={(el) => {
            clearingRefs.current[1] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-0 flex items-start justify-center overflow-y-auto overscroll-contain px-3.5 pb-[108px] pt-[66px] will-change-transform sm:px-6 sm:pb-24 sm:pt-20 lg:items-center"
        >
          <div className="mx-auto my-auto w-full max-w-6xl">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bef264]/40 bg-[#052c1d]/90 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#fef08a] sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[11px]">
                <Layers size={12} className="text-[#4ade80]" />
                {journal.blueprintEyebrow}
              </span>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white [text-shadow:0_6px_22px_rgba(2,18,12,0.8)] sm:mt-2 sm:text-4xl lg:text-5xl">
                {journal.blueprintTitle} <span className="forest-headline italic">{journal.blueprintHighlight}</span>
              </h2>
            </div>

            {/* 3 System Architecture Selector Tabs */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2">
              {journal.blueprints.map((bp, idx) => {
                const selected = idx === activeBlueprintIdx;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => {
                      forestAudio.playWoodChime();
                      setActiveBlueprintIdx(idx);
                      setActiveNodeIdx(0);
                    }}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition sm:gap-2 sm:px-4 sm:text-xs ${
                      selected
                        ? "border-[#fde047]/80 bg-gradient-to-r from-[#065f46] to-[#044735] text-[#fef08a] shadow-[0_0_24px_rgba(250,204,21,0.22)]"
                        : "border-[#6ee7b7]/25 bg-[#042419]/90 text-[#a7f3d0] hover:border-[#6ee7b7]/60 hover:text-white"
                    }`}
                  >
                    <Cpu size={12} className={selected ? "text-[#fde047]" : "text-[#34d399]"} />
                    <span>{bp.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Glowing Interactive Schematic Blueprint Board */}
            <div className="forest-glass relative mt-3 overflow-hidden rounded-3xl border-[#bef264]/30 p-3.5 sm:mt-4 sm:rounded-[2rem] sm:p-6">
              {/* Blueprint grid lines background */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #6ee7b7 1px, transparent 1px), linear-gradient(to bottom, #6ee7b7 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                }}
              />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6ee7b7]/20 pb-2.5 sm:pb-3">
                  <div>
                    <span className="rounded-full border border-[#fde047]/40 bg-[#fde047]/10 px-2.5 py-0.5 font-mono text-[9.5px] font-bold text-[#fef08a] sm:text-[10px]">
                      {activeBlueprint.badge}
                    </span>
                    <p className="mt-1 text-[11.5px] leading-snug text-[#d1fae5]/90 sm:mt-1.5 sm:text-sm">
                      {activeBlueprint.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeBlueprint.href && (
                      <a
                        href={activeBlueprint.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/40 bg-[#064e3b]/70 px-3 py-1 font-mono text-[10.5px] font-semibold text-[#ecfdf5] transition hover:border-[#fde047] sm:py-1.5 sm:text-[11px]"
                      >
                        <Github size={12} />
                        <span>GitHub</span>
                      </a>
                    )}
                    {activeBlueprint.demoHref && (
                      <a
                        href={activeBlueprint.demoHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#34d399] to-[#fde047] px-3 py-1 font-mono text-[10.5px] font-bold text-[#042115] transition hover:brightness-105 sm:py-1.5 sm:text-[11px]"
                      >
                        <ExternalLink size={11} />
                        <span>Live Demo</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* 4 Connected Interactive Data-Flow Pipeline Nodes */}
                <div className="relative mt-3.5 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 lg:grid-cols-4">
                  {/* Glowing Horizontal Conduit Line strictly BEHIND opaque cards (visible only in the gaps!) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-10 right-10 top-1/2 z-0 hidden h-[2px] -translate-y-1/2 bg-gradient-to-r from-[#34d399]/40 via-[#fde047]/70 to-[#34d399]/40 lg:block"
                  />

                  {activeBlueprint.nodes.map((node, idx) => {
                    const isNodeActive = idx === activeNodeIdx;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          forestAudio.playWoodChime();
                          setActiveNodeIdx(idx);
                        }}
                        className={`relative z-10 flex flex-col rounded-2xl border p-2.5 text-left transition-all sm:p-3.5 ${
                          isNodeActive
                            ? "border-[#fde047] bg-[#074a37] shadow-[0_0_26px_rgba(250,204,21,0.3)] -translate-y-0.5 sm:-translate-y-1"
                            : "border-[#6ee7b7]/30 bg-[#042117] hover:border-[#bef264]/70 hover:bg-[#062d20]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-[9px] font-bold sm:text-[10px] ${
                              isNodeActive ? "text-[#fde047]" : "text-[#6ee7b7]"
                            }`}
                          >
                            {node.step}
                          </span>
                          <span
                            className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
                              isNodeActive ? "bg-[#fde047] shadow-[0_0_8px_#fde047]" : "bg-[#34d399]/45"
                            }`}
                          />
                        </div>
                        <p className="mt-1 font-display text-xs font-bold leading-snug text-white sm:mt-1.5 sm:text-base">
                          {node.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[9.5px] text-[#a7f3d0]/85 sm:mt-1 sm:text-[10.5px]">
                          {node.tech}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Node Engineering Spec Readout */}
                <div className="mt-3 grid gap-2.5 rounded-2xl border border-[#bef264]/25 bg-[#021710]/95 p-3 sm:mt-4 sm:grid-cols-2 sm:gap-3 sm:p-4">
                  <div>
                    <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#6ee7b7] sm:text-[10.5px]">
                      {isVi ? `Vai trò khối · ${activeNode.title}` : `Module Role · ${activeNode.title}`}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#ecfdf5]/95 sm:mt-1.5 sm:text-sm">{activeNode.role}</p>
                  </div>
                  <div className="border-t border-[#6ee7b7]/15 pt-2.5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#fde047] sm:text-[10.5px]">
                      {isVi ? "Bài toán kỹ thuật đã giải quyết" : "Engineering Challenge Solved"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#fef9c3]/95 sm:mt-1.5 sm:text-sm">{activeNode.solved}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CLEARING 2 (470m): INTERACTIVE BOTANICAL RPG SKILL TREE
           ========================================================================= */}
        <div
          ref={(el) => {
            clearingRefs.current[2] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-0 flex items-start justify-center overflow-y-auto overscroll-contain px-3.5 pb-[108px] pt-[66px] will-change-transform sm:px-6 sm:pb-24 sm:pt-20 lg:items-center"
        >
          <div className="mx-auto my-auto w-full max-w-6xl">
            <div className="mb-3 text-center sm:mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bef264]/40 bg-[#052c1d]/90 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#fef08a] sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[11px]">
                <Sparkles size={12} className="text-[#4ade80]" />
                {journal.treeEyebrow}
              </span>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white [text-shadow:0_6px_22px_rgba(2,18,12,0.8)] sm:mt-2 sm:text-4xl lg:text-5xl">
                {journal.treeTitle} <span className="forest-headline italic">{journal.treeHighlight}</span>
              </h2>
            </div>

            <div className="grid items-center gap-3.5 sm:gap-5 lg:grid-cols-[0.48fr_0.52fr]">
              {/* Mobile/Tablet (< lg): Compact 2x2 Tactile Branch Selector Grid */}
              <div className="grid grid-cols-2 gap-2 lg:hidden">
                {journal.branches.map((branch, idx) => {
                  const isActive = idx === activeBranchIdx;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => {
                        forestAudio.playWoodChime();
                        setActiveBranchIdx(idx);
                      }}
                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                        isActive
                          ? "border-[#fde047] bg-[#065f46]/95 shadow-[0_0_20px_rgba(250,204,21,0.3)]"
                          : "forest-glass border-[#6ee7b7]/30"
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                          isActive
                            ? "bg-gradient-to-br from-[#fde047] to-[#34d399] text-[#042115]"
                            : "bg-[#042419] text-[#6ee7b7]"
                        }`}
                      >
                        {getBranchIcon(branch.id)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{branch.name}</p>
                        <p className="truncate font-mono text-[9px] text-[#bef264]">{branch.mastery}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Desktop (lg+): Organic Interactive Glowing Skill-Tree Constellation */}
              <div className="relative mx-auto hidden h-[360px] w-full max-w-[440px] lg:block">
                {/* Glowing Botanical Sap Veins connecting Core -> 4 Branches */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 440 360"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  fill="none"
                >
                  {[
                    { idx: 0, d: "M 220 180 C 175 150, 130 110, 96 76" },
                    { idx: 1, d: "M 220 180 C 265 150, 310 110, 344 76" },
                    { idx: 2, d: "M 220 180 C 175 215, 130 250, 96 284" },
                    { idx: 3, d: "M 220 180 C 265 215, 310 250, 344 284" },
                  ].map((limb) => {
                    const isActive = limb.idx === activeBranchIdx;
                    return (
                      <g key={limb.idx}>
                        <path
                          d={limb.d}
                          stroke={isActive ? "#fde047" : "rgba(110, 231, 183, 0.3)"}
                          strokeWidth={isActive ? "4" : "2.2"}
                          strokeLinecap="round"
                        />
                        {isActive && (
                          <path
                            d={limb.d}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            strokeDasharray="6 8"
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    );
                  })}
                  <circle cx="220" cy="180" r="68" stroke="rgba(190, 242, 100, 0.2)" strokeDasharray="4 6" />
                  <circle cx="220" cy="180" r="118" stroke="rgba(110, 231, 183, 0.12)" />
                </svg>

                <div className="forest-glass absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-[#bef264]/65 text-center shadow-[0_0_34px_rgba(52,211,153,0.3)]">
                  <Trees size={20} className="text-[#fde047]" />
                  <p className="mt-1 font-display text-xs font-bold leading-tight text-white">{journal.treeCoreLabel}</p>
                  <span className="mt-0.5 font-mono text-[9px] text-[#86efac]">{journal.treeCoreSub}</span>
                </div>

                {[
                  "left-2 top-3",
                  "right-2 top-3",
                  "left-2 bottom-3",
                  "right-2 bottom-3",
                ].map((posCls, idx) => {
                  const branch = journal.branches[idx];
                  const isActive = idx === activeBranchIdx;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => {
                        forestAudio.playWoodChime();
                        setActiveBranchIdx(idx);
                      }}
                      className={`absolute ${posCls} flex w-[184px] items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                        isActive
                          ? "border-[#fde047] bg-[#065f46]/95 shadow-[0_0_26px_rgba(250,204,21,0.35)] scale-105"
                          : "forest-glass border-[#6ee7b7]/30 hover:border-[#bef264]/70"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                          isActive
                            ? "bg-gradient-to-br from-[#fde047] to-[#34d399] text-[#042115]"
                            : "bg-[#042419] text-[#6ee7b7]"
                        }`}
                      >
                        {getBranchIcon(branch.id)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{branch.name}</p>
                        <p className="truncate font-mono text-[9.5px] text-[#bef264]">{branch.mastery}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Illuminated Botanical Branch Detail Sheet */}
              <div className="forest-glass rounded-3xl border-[#bef264]/35 p-4 sm:rounded-[2rem] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6ee7b7]/20 pb-2.5 sm:pb-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white sm:text-2xl">{activeBranch.name}</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-[#86efac] sm:text-xs">{activeBranch.subtitle}</p>
                  </div>
                  <span className="rounded-full border border-[#fde047]/50 bg-[#fde047]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#fef08a] sm:px-3 sm:py-1 sm:text-xs">
                    {activeBranch.mastery}
                  </span>
                </div>

                <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-3.5">
                  {activeBranch.skills.map((sk) => (
                    <div key={sk.name}>
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>{sk.name}</span>
                        <span className="font-mono text-[#fef08a]">{sk.level}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#031d14] sm:mt-1.5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#10b981] via-[#84cc16] to-[#fde047] transition-all duration-500"
                          style={{ width: `${sk.level}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10.5px] text-[#a7f3d0]/85 sm:text-[11px]">{sk.note}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-3.5 rounded-2xl border border-[#bef264]/25 bg-[#031d14]/95 p-3 sm:mt-4 sm:p-3.5">
                  <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#fde047] sm:text-[10px]">
                    {isVi ? "Chứng minh thực chiến" : "Real-World Proof"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#ecfdf5]/90">{activeBranch.proof}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CLEARING 3 (710m): INTERACTIVE RECRUITER CAMPFIRE Q&A
           ========================================================================= */}
        <div
          ref={(el) => {
            clearingRefs.current[3] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-0 flex items-start justify-center overflow-y-auto overscroll-contain px-3.5 pb-[108px] pt-[66px] will-change-transform sm:px-6 sm:pb-24 sm:pt-20 lg:items-center"
        >
          <div className="mx-auto my-auto w-full max-w-6xl">
            <div className="mb-3 text-center sm:mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fbbf24]/45 bg-[#291706]/95 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#fde68a] sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[11px]">
                <Flame size={12} className="text-[#fb923c]" />
                {journal.campfireEyebrow}
              </span>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white [text-shadow:0_6px_22px_rgba(2,18,12,0.85)] sm:mt-2 sm:text-4xl lg:text-5xl">
                {journal.campfireTitle}{" "}
                <span className="bg-gradient-to-r from-[#fef08a] via-[#fbbf24] to-[#fb923c] bg-clip-text italic text-transparent">
                  {journal.campfireHighlight}
                </span>
              </h2>
            </div>

            <div className="grid items-stretch gap-3 sm:gap-4 lg:grid-cols-[0.44fr_0.56fr]">
              {/* Mobile/Tablet (< lg): Compact Wrapping Question Topic Pills */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 lg:hidden">
                {journal.qas.map((item, idx) => {
                  const isActive = idx === activeQaIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        forestAudio.playWoodChime();
                        setActiveQaIdx(idx);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                        isActive
                          ? "border-[#fbbf24] bg-gradient-to-r from-[#2c1a08] to-[#093221] text-[#fef08a] shadow-[0_0_16px_rgba(251,146,60,0.3)]"
                          : "border-[#6ee7b7]/25 bg-[#042117]/95 text-[#a7f3d0]"
                      }`}
                    >
                      <span className="font-mono text-[10px] text-[#fb923c]">Q{idx + 1}</span>
                      <span>{item.shortTag}</span>
                    </button>
                  );
                })}
              </div>

              {/* Desktop (lg+): 5 Full Interview Question Timber Prompts */}
              <div className="hidden flex-col justify-between gap-2 lg:flex">
                <p className="px-1 font-mono text-[11px] text-[#fde68a]/85">{journal.campfirePromptHint}</p>
                {journal.qas.map((item, idx) => {
                  const isActive = idx === activeQaIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        forestAudio.playWoodChime();
                        setActiveQaIdx(idx);
                      }}
                      className={`group flex items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                        isActive
                          ? "border-[#fbbf24]/85 bg-gradient-to-r from-[#2c1a08]/95 to-[#093221]/95 shadow-[0_0_24px_rgba(251,146,60,0.28)]"
                          : "forest-glass border-[#6ee7b7]/20 hover:border-[#fbbf24]/55"
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold ${
                          isActive
                            ? "bg-gradient-to-br from-[#fde047] to-[#f97316] text-[#1c1005]"
                            : "bg-[#05291c] text-[#a7f3d0]"
                        }`}
                      >
                        Q{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#fbbf24]">
                          {item.shortTag}
                        </span>
                        <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-white">{item.question}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Warm Amber-Lit Campfire Conversation Sheet */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#fbbf24]/45 bg-gradient-to-br from-[#23170b]/95 via-[#0a2b1f]/95 to-[#041812]/95 p-4 shadow-[0_24px_56px_rgba(2,12,8,0.65)] sm:rounded-[2rem] sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full"
                  style={{
                    background: "radial-gradient(circle, rgba(251,146,60,0.24) 0%, transparent 70%)",
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-center gap-3 border-b border-[#fbbf24]/20 pb-3 sm:pb-3.5">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#fbbf24]/75 sm:h-12 sm:w-12">
                      <Image
                        src={media.avatar}
                        alt={t.portraitLabel}
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#fef08a] sm:gap-2 sm:text-xs">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#fb923c] firefly-pulse" />
                        <span className="truncate">{journal.campfireHostRole}</span>
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[#a7f3d0]/80 sm:text-[10.5px]">
                        #{activeQa.shortTag}
                      </p>
                    </div>
                    <MessageSquareQuote size={20} className="ml-auto shrink-0 text-[#fbbf24]/45 sm:h-6 sm:w-6" />
                  </div>

                  <h3 className="font-display mt-3 text-lg font-semibold leading-snug text-[#fef9c3] sm:mt-4 sm:text-2xl">
                    “{activeQa.question}”
                  </h3>

                  <p className="mt-3 text-[13px] leading-relaxed text-[#ecfdf5]/95 sm:mt-4 sm:text-base">
                    {activeQa.answer}
                  </p>
                </div>

                <div className="relative z-10 mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#fbbf24]/15 pt-3 sm:mt-5 sm:gap-2 sm:pt-4">
                  {activeQa.highlights.map((hl) => (
                    <span
                      key={hl}
                      className="inline-flex items-center gap-1 rounded-full border border-[#fbbf24]/35 bg-[#fbbf24]/10 px-2.5 py-1 text-[11px] font-medium text-[#fde68a] sm:gap-1.5 sm:px-3 sm:text-xs"
                    >
                      <Flame size={10} className="text-[#fb923c]" />
                      <span>{hl}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CLEARING 4 (950m): TACTILE OPEN INTERNSHIP PASSPORT & INK STAMPS
           ========================================================================= */}
        <div
          ref={(el) => {
            clearingRefs.current[4] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-0 flex items-start justify-center overflow-y-auto overscroll-contain px-3.5 pb-[108px] pt-[66px] will-change-transform sm:px-6 sm:pb-24 sm:pt-20 lg:items-center"
        >
          <div className="mx-auto my-auto w-full max-w-5xl">
            <div className="mb-2.5 text-center sm:mb-3.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fde047]/45 bg-[#052c1d]/90 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#fef08a] sm:gap-2 sm:px-3.5 sm:py-1 sm:text-[11px]">
                <Stamp size={12} className="text-[#fde047]" />
                {journal.passportEyebrow}
              </span>
            </div>

            {/* Open Two-Page Dark-Emerald & Gold-Foil Expedition Passport Booklet */}
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#fde047]/45 bg-gradient-to-br from-[#06291e]/95 via-[#041d15]/95 to-[#03140f] shadow-[0_28px_70px_rgba(1,10,7,0.75)] sm:rounded-[2rem]">
              {/* Top Embossed Gold Passport Strip */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#fde047]/25 bg-[#fde047]/[0.07] px-4 py-2 font-mono text-[10px] sm:px-5 sm:py-2.5 sm:text-[11px]">
                <div className="flex items-center gap-1.5 font-bold tracking-[0.12em] text-[#fef08a] sm:gap-2 sm:tracking-[0.18em]">
                  <ShieldCheck size={13} className="text-[#fde047]" />
                  <span>{journal.passportHeader}</span>
                </div>
                <span className="text-[#a7f3d0]/85">{journal.passportCode}</span>
              </div>

              <div className="grid lg:grid-cols-2">
                {/* LEFT PASSPORT PAGE: Candidate Identity & Direct Actions */}
                <div className="flex flex-col justify-between border-b border-dashed border-[#fde047]/25 p-4 sm:p-6 lg:border-b-0 lg:border-r">
                  <div className="flex flex-row items-start gap-3.5 sm:gap-4">
                    {/* Crisp Rectangular Passport Photo */}
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#fde047]/55 bg-[#02140e] shadow-md sm:h-32 sm:w-28">
                      <Image
                        src={media.avatar}
                        alt={t.portraitLabel}
                        fill
                        sizes="120px"
                        className="object-cover object-top"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2.5">
                      <div>
                        <p className="font-mono text-[8.5px] tracking-widest text-[#6ee7b7]/80 sm:text-[9.5px]">
                          {journal.passportHolderLabel}
                        </p>
                        <h3 className="font-display text-lg font-bold text-white sm:text-2xl">{t.portraitLabel}</h3>
                      </div>

                      <div>
                        <p className="font-mono text-[8.5px] tracking-widest text-[#6ee7b7]/80 sm:text-[9.5px]">
                          {journal.passportRoleLabel}
                        </p>
                        <p className="text-xs font-semibold text-[#fef08a] sm:text-sm">{journal.passportRoleVal}</p>
                      </div>

                      <div>
                        <p className="font-mono text-[8.5px] tracking-widest text-[#6ee7b7]/80 sm:text-[9.5px]">
                          {journal.passportBaseLabel}
                        </p>
                        <p className="text-[11px] leading-snug text-[#d1fae5]/90 sm:text-xs">{journal.passportBaseVal}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl border border-[#34d399]/30 bg-[#064e3b]/35 px-3 py-2 sm:mt-4 sm:px-3.5 sm:py-2.5">
                    <p className="font-mono text-[8.5px] tracking-widest text-[#6ee7b7]/80 sm:text-[9.5px]">
                      {journal.passportStatusLabel}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-[11px] font-semibold text-[#ecfdf5] sm:text-xs">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#4ade80] firefly-pulse" />
                      <span>{journal.passportStatusVal}</span>
                    </p>
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-2 sm:mt-5">
                    <button
                      type="button"
                      onClick={() => {
                        forestAudio.playWoodChime();
                        onCopyEmail();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#34d399] to-[#fde047] px-3.5 py-2 text-[11px] font-bold text-[#042115] transition hover:brightness-105 sm:px-4 sm:text-xs"
                    >
                      <Copy size={12} />
                      <span>chientranminh355@gmail.com</span>
                    </button>

                    <a
                      href="/Tran-Minh-Chien-CV.pdf"
                      download
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#fde047]/45 bg-[#064e3b]/65 px-3 py-2 text-[11px] font-semibold text-[#fef08a] transition hover:bg-[#065f46] sm:px-3.5 sm:text-xs"
                    >
                      <FileDown size={12} />
                      <span>{t.downloadCV}</span>
                    </a>

                    <a
                      href="https://github.com/m-chien"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/35 bg-[#042419] px-3 py-2 text-[11px] font-semibold text-[#ecfdf5] transition hover:border-[#bef264] sm:px-3.5 sm:text-xs"
                    >
                      <Github size={12} />
                      <span>@m-chien</span>
                    </a>

                    <button
                      type="button"
                      onClick={onExitForest}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#5eead4]/45 bg-[#083344]/85 px-3 py-2 text-[11px] font-semibold text-[#99f6e4] transition hover:bg-[#0e4a61] sm:px-3.5 sm:text-xs"
                    >
                      <Waves size={12} />
                      <span>{isVi ? "Về Bãi biển" : "Back to Beach"}</span>
                    </button>
                  </div>
                </div>

                {/* RIGHT PASSPORT PAGE: 4 Clickable Tilted Vintage Ink Achievement Stamps */}
                <div className="flex flex-col justify-between p-4 sm:p-6">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#fef08a] sm:text-[10.5px] sm:tracking-[0.16em]">
                      {journal.passportStampsTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#a7f3d0]/80 sm:mt-1 sm:text-xs">{journal.passportStampHint}</p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3.5">
                    {journal.stamps.map((stamp) => (
                      <button
                        key={stamp.id}
                        type="button"
                        onClick={() => {
                          forestAudio.playWoodChime();
                          onSelectAward(stamp.awardIndex);
                        }}
                        className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-2.5 text-center transition-all hover:scale-105 sm:p-3.5 ${stamp.tilt} ${getStampStyle(
                          stamp.color
                        )}`}
                      >
                        <span className="font-mono text-[8px] tracking-[0.14em] opacity-80 sm:text-[9px] sm:tracking-[0.2em]">
                          ★ {stamp.year} ★
                        </span>
                        <p className="mt-0.5 font-display text-xs font-extrabold tracking-wide sm:mt-1 sm:text-base">
                          {stamp.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[8.5px] font-bold opacity-90 sm:text-[9.5px]">{stamp.sub}</p>
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 font-mono text-[8.5px] opacity-85 transition group-hover:opacity-100 sm:mt-2 sm:text-[9px]">
                          <span>{isVi ? "Xem ảnh" : "View photo"}</span>
                          <ArrowUpRight size={9} />
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 hidden border-t border-[#fde047]/20 pt-2.5 font-mono text-[10px] tracking-[0.22em] text-[#6ee7b7]/55 sm:mt-4 sm:block">
                    P&lt;VNMTRAN&lt;&lt;MINH&lt;CHIEN&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;UTE2026
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === LAYER 5: BOTTOM INTERACTIVE FOREST TRAIL COMPASS (0m -> 950m) === */}
      <nav
        aria-label={isVi ? "La bàn lối mòn rừng 3D" : "3D Forest Trail Compass"}
        className="fixed bottom-3 left-1/2 z-50 flex w-[min(94vw,700px)] -translate-x-1/2 flex-col items-center gap-1.5 sm:bottom-3.5"
      >
        <div
          className={`pointer-events-none inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[9.5px] transition-all duration-300 sm:gap-2 sm:text-[10px] ${
            isPausedAtStop
              ? "border-[#bef264]/45 bg-[#042419]/95 text-[#fef08a]"
              : "border-[#6ee7b7]/25 bg-[#042419]/80 text-[#a7f3d0]/90"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              isPausedAtStop ? "bg-[#fde047] shadow-[0_0_8px_#fde047]" : "animate-ping bg-[#34d399]"
            }`}
          />
          <span className="truncate sm:hidden">
            {isPausedAtStop
              ? `${currentClearingInfo.dist} · ${currentClearingInfo.name}`
              : `${hudMeters}m / 950m`}
          </span>
          <span className="hidden truncate sm:inline">
            {isPausedAtStop
              ? activeStop < clearings.length - 1
                ? isVi
                  ? `Điểm dừng ${currentClearingInfo.dist} · ${currentClearingInfo.name} · Lăn tiếp để đi sâu`
                  : `Stopped at ${currentClearingInfo.dist} · ${currentClearingInfo.name} · Scroll to continue`
                : isVi
                ? `Điểm dừng cuối ${currentClearingInfo.dist} · ${currentClearingInfo.name}`
                : `Final stop ${currentClearingInfo.dist} · ${currentClearingInfo.name}`
              : isVi
              ? `Đang tiến sâu vào rừng · ${hudMeters}m / 950m`
              : `Gliding deeper into forest · ${hudMeters}m / 950m`}
          </span>
        </div>

        <div className="forest-hud-glass flex w-full items-center gap-2 rounded-full px-3 py-2 sm:gap-3 sm:px-4">
          <button
            type="button"
            disabled={activeStop === 0}
            onClick={() => flyToStop(activeStop - 1)}
            aria-label={isVi ? "Lùi lại trảng trước" : "Previous clearing"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#6ee7b7]/25 bg-[#042419]/75 text-[#ecfdf5] transition hover:border-[#bef264] disabled:opacity-30"
          >
            <ChevronLeft size={15} />
          </button>

          <div className="relative flex flex-1 items-center justify-between px-1">
            <div className="pointer-events-none absolute left-3 right-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#6ee7b7]/20">
              <div
                ref={progressBarRef}
                className="h-full rounded-full bg-gradient-to-r from-[#34d399] via-[#a3e635] to-[#fde047] shadow-[0_0_12px_rgba(190,242,100,0.85)]"
                style={{ width: "0%" }}
              />
            </div>

            {clearings.map((cl, idx) => {
              const isCurrent = idx === activeStop;
              const isPassed = hudMeters >= cl.z - 25;
              return (
                <button
                  key={cl.id}
                  type="button"
                  onClick={() => flyToStop(idx)}
                  className="group relative z-10 flex flex-col items-center gap-0.5 rounded-full px-1.5 py-0.5 transition"
                >
                  <span
                    className={`h-3 w-3 rounded-full border transition-all duration-300 ${
                      isCurrent
                        ? "scale-125 border-[#fef08a] bg-[#fde047] shadow-[0_0_14px_rgba(253,224,71,0.95)]"
                        : isPassed
                        ? "border-[#6ee7b7] bg-[#34d399]"
                        : "border-[#6ee7b7]/40 bg-[#042419] group-hover:border-[#bef264]"
                    }`}
                  />
                  <span
                    className={`hidden font-mono text-[10px] font-semibold transition sm:inline ${
                      isCurrent ? "text-[#fef08a]" : "text-[#a7f3d0]/75 group-hover:text-white"
                    }`}
                  >
                    {cl.short}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={activeStop === clearings.length - 1}
            onClick={() => flyToStop(activeStop + 1)}
            aria-label={isVi ? "Tiến tới trảng kế tiếp" : "Next clearing"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#6ee7b7]/25 bg-[#042419]/75 text-[#ecfdf5] transition hover:border-[#bef264] disabled:opacity-30"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </nav>
    </div>
  );
}
