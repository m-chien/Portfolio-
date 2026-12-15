"use client";

import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  DoorOpen,
  ExternalLink,
  FileDown,
  Flame,
  Github,
  Languages,
  Maximize2,
  Mouse,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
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
  const clearings = forestClearings[language];
  const journal = forestJournalData[language];

  // Live reactive HUD & interactive sanctuary states (ZERO per-frame meter state -> 0 mid-scroll React renders!)
  const [activeStop, setActiveStop] = useState(0);
  const [isPausedAtStop, setIsPausedAtStop] = useState(true);

  // Inside Cabin (470m): open field notebook project selection
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [detailProjectIdx, setDetailProjectIdx] = useState<number | null>(null);

  // Mossy Castle (710m): personal letter selection
  const [activeLetterIdx, setActiveLetterIdx] = useState(0);

  // High-frequency 60fps camera & tactile checkpoint detent refs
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
  const detailOpenRef = useRef(false);

  // 5 photorealistic sanctuary backdrops & 4 transparent-center fly-through portals
  const backdropRefs = useRef<(HTMLImageElement | null)[]>([]);
  const portalRefs = useRef<(HTMLImageElement | null)[]>([]);
  const portalCrossedRef = useRef<boolean[]>([false, false, false, false]);
  const tintOverlayRef = useRef<HTMLDivElement | null>(null);
  const clearingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const topMobileMetersRef = useRef<HTMLSpanElement | null>(null);
  const topDesktopMetersRef = useRef<HTMLSpanElement | null>(null);
  const bottomMobileMetersRef = useRef<HTMLSpanElement | null>(null);
  const bottomDesktopMetersRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    gyroRef.current = gyro;
  }, [gyro]);

  const lightboxOpenRef = useRef(Boolean(lightboxOpen));
  const onExitForestRef = useRef(onExitForest);
  const onCloseLightboxRef = useRef(onCloseLightbox);

  useEffect(() => {
    detailOpenRef.current = detailProjectIdx !== null;
    modalOpenRef.current = Boolean(lightboxOpen) || detailOpenRef.current;
    lightboxOpenRef.current = Boolean(lightboxOpen);
    onExitForestRef.current = onExitForest;
    onCloseLightboxRef.current = onCloseLightbox;
  }, [detailProjectIdx, lightboxOpen, onExitForest, onCloseLightbox]);

  // Pre-decode all 5 forest sanctuary photos & 4 transparent portals into GPU memory on mount (ZERO stutter!)
  useEffect(() => {
    const imgs = [...backdropRefs.current, ...portalRefs.current];
    imgs.forEach((img) => {
      if (img && typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
  }, []);

  // Sync forest audio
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

  // Locked-viewport Z-axis scroll + Tactile Checkpoint Detents ("khựng lại" at every sanctuary!)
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
      const dy = touchStartY - curY;
      touchStartY = curY;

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
        } else if (detailOpenRef.current) {
          setDetailProjectIdx(null);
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

  // 60fps Pure GPU Compositor Z-Space & Portal Engine (0 mid-scroll React re-renders, 0 CSS filter passes!)
  useEffect(() => {
    let animId = 0;
    let lastHudMeters = -1;
    let lastStop = -1;
    let lastPaused = true;
    let lastDrawnZ = -999;
    let lastDrawnMx = -999;
    let lastDrawnMy = -999;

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

      const needsDomSync =
        Math.abs(cam.z - lastDrawnZ) >= 0.005 ||
        Math.abs(cam.mx - lastDrawnMx) >= 0.0008 ||
        Math.abs(cam.my - lastDrawnMy) >= 0.0008;

      if (needsDomSync) {
        lastDrawnZ = cam.z;
        lastDrawnMx = cam.mx;
        lastDrawnMy = cam.my;

        // 1. Cross-fade the 5 Photorealistic Forest Sanctuaries (Sunlit Gate -> Cabin Outside -> Inside Cabin -> Castle -> Campfire!)
        const bgOps = [
          clamp(1 - (cam.z - 80) / 140, 0, 1),                                                        // 0m: Sunbeams Gate
          clamp((cam.z - 65) / 135, 0, 1) * clamp(1 - (cam.z - 305) / 135, 0, 1),                     // 230m: Cabin Exterior
          clamp((cam.z - 295) / 140, 0, 1) * clamp(1 - (cam.z - 545) / 140, 0, 1),                    // 470m: Inside Cabin!
          clamp((cam.z - 535) / 140, 0, 1) * clamp(1 - (cam.z - 785) / 140, 0, 1),                    // 710m: Mossy Stone Castle
          clamp((cam.z - 775) / 145, 0, 1),                                                           // 950m: Twilight Campfire
        ];

        const bgCenters = [0, 230, 470, 710, 950];
        for (let i = 0; i < bgOps.length; i++) {
          const imgEl = backdropRefs.current[i];
          if (!imgEl) continue;
          const op = bgOps[i];
          if (op < 0.004) {
            if (imgEl.style.visibility !== "hidden") imgEl.style.visibility = "hidden";
          } else {
            if (imgEl.style.visibility !== "visible") imgEl.style.visibility = "visible";
            const localProgress = clamp((cam.z - (bgCenters[i] - 180)) / 380, 0, 1);
            const sc = 1.03 + localProgress * 0.22;
            imgEl.style.opacity = op.toFixed(3);
            imgEl.style.transform = `translate3d(${(cam.mx * -10).toFixed(1)}px, ${(cam.my * -6).toFixed(1)}px, 0) scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
          }
        }

        // 1.5. 4 Photorealistic Transparent-Center Fly-Through Portals
        // Highlight: Portal 1 (255 -> 435) literally flies straight through the swung-open wooden cabin doors!
        const portalWindows: { start: number; end: number; preFramed: boolean }[] = [
          { start: 0, end: 175, preFramed: true },     // Portal 0: Mossy Stone Gate at 0m
          { start: 255, end: 435, preFramed: false },  // Portal 1: Swung-open Wooden Cabin Doors -> Enter Inside Cabin!
          { start: 495, end: 675, preFramed: false },  // Portal 2: Ancient Mossy Tree-Root Arch -> Toward Castle
          { start: 735, end: 915, preFramed: false },  // Portal 3: Jungle Fern Tunnel -> Toward Twilight Campfire
        ];

        for (let i = 0; i < portalWindows.length; i++) {
          const el = portalRefs.current[i];
          if (!el) continue;
          const win = portalWindows[i];
          if (cam.z < win.start - 2 || cam.z > win.end + 2) {
            if (el.style.visibility !== "hidden") {
              el.style.visibility = "hidden";
              el.style.opacity = "0";
            }
            portalCrossedRef.current[i] = false;
            continue;
          }

          const p = clamp((cam.z - win.start) / (win.end - win.start), 0, 1);
          const fadeIn = win.preFramed ? 1 : clamp(p / 0.22, 0, 1);
          const fadeOut = clamp((1 - p) / 0.24, 0, 1);
          const op = fadeIn * fadeIn * (3 - 2 * fadeIn) * (fadeOut * fadeOut * (3 - 2 * fadeOut)) * 0.98;
          const sc = 1.04 + Math.pow(p, 1.7) * 2.25;

          const parallaxMult = Math.min(1.6, sc);
          const tx = -cam.mx * 22 * parallaxMult;
          const ty = -cam.my * 10 * parallaxMult;

          if (el.style.visibility !== "visible") el.style.visibility = "visible";
          el.style.opacity = op.toFixed(3);
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;

          const inThreshold = p > 0.38 && p < 0.72;
          if (inThreshold && !portalCrossedRef.current[i] && Math.abs(cam.vel) > 0.45) {
            portalCrossedRef.current[i] = true;
            forestAudio.playLeafBrush(0.75);
          } else if (!inThreshold) {
            portalCrossedRef.current[i] = false;
          }
        }

        if (tintOverlayRef.current) {
          tintOverlayRef.current.style.opacity = lerp(0.32, 0.56, depthRatio).toFixed(3);
        }

        // 2. Position the 5 Warm Organic Clearings in Z-Space (leave portal transitions clear to admire the scenery!)
        CLEARING_ZS.forEach((cz, idx) => {
          const el = clearingRefs.current[idx];
          if (!el) return;
          const dz = cz - cam.z;

          if (dz > 142 || dz < -92) {
            if (el.style.visibility !== "hidden") {
              el.style.opacity = "0";
              el.style.visibility = "hidden";
              el.style.pointerEvents = "none";
            }
            return;
          }

          if (el.style.visibility !== "visible") el.style.visibility = "visible";

          let scale = 1;
          let opacity = 1;
          let yShift = 0;

          if (dz >= 0) {
            scale = clamp(1 / (1 + dz * 0.0062), 0.5, 1);
            const raw = clamp(1 - dz / 136, 0, 1);
            opacity = raw * raw * (3 - 2 * raw);
            yShift = dz * 0.055;
          } else {
            const past = -dz;
            scale = 1 + past * 0.009;
            opacity = clamp(1 - past / 86, 0, 1);
            yShift = -past * 0.085;
          }

          const px = -cam.mx * 7 * scale;
          const py = -cam.my * 4 * scale + yShift;

          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
          const nextZ = Math.abs(dz) < 42 ? "26" : dz > 0 ? "22" : "28";
          if (el.style.zIndex !== nextZ) el.style.zIndex = nextZ;
          const nextPe = Math.abs(dz) < 62 && opacity > 0.72 ? "auto" : "none";
          if (el.style.pointerEvents !== nextPe) el.style.pointerEvents = nextPe;
        });

        // 3. Pure GPU scaleX progress trail
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${depthRatio.toFixed(4)})`;
        }
      }

      // 4. Direct DOM meter readout (ZERO React re-renders during scroll!)
      const roundedM = Math.round(cam.z);
      const meterLabel = `${roundedM}m`;
      if (roundedM !== lastHudMeters) {
        lastHudMeters = roundedM;
        if (topMobileMetersRef.current) topMobileMetersRef.current.textContent = meterLabel;
        if (topDesktopMetersRef.current) topDesktopMetersRef.current.textContent = meterLabel;
      }
      if (bottomMobileMetersRef.current && bottomMobileMetersRef.current.textContent !== meterLabel) {
        bottomMobileMetersRef.current.textContent = meterLabel;
      }
      if (bottomDesktopMetersRef.current && bottomDesktopMetersRef.current.textContent !== meterLabel) {
        bottomDesktopMetersRef.current.textContent = meterLabel;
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
  const activeProject = journal.cabinProjects[activeProjectIdx] ?? journal.cabinProjects[0];
  const detailProject =
    detailProjectIdx === null
      ? null
      : journal.cabinProjects[detailProjectIdx] ?? journal.cabinProjects[0];
  const activeLetter = journal.castleLetters[activeLetterIdx] ?? journal.castleLetters[0];

  const backdropSrcs = [
    forestAssets.sunbeams,
    forestAssets.cabinOutside,
    forestAssets.cabinInside,
    forestAssets.castle,
    forestAssets.campfire,
  ];

  const portalSrcs = [
    forestAssets.portalStone,
    forestAssets.portalCabinDoor,
    forestAssets.portalRoots,
    forestAssets.portalFoliage,
  ];

  return (
    <div
      className="fixed inset-0 z-[110] h-[100dvh] w-screen overflow-hidden bg-[#14100c] text-[#f7f0e2] select-none"
      aria-label={isVi ? "Hành trình Rừng, Túp Lều & Lâu Đài Đá Rêu" : "Forest, Cabin & Mossy Castle Journey"}
    >
      {/* === LAYER 1: 5 REAL PHOTOREALISTIC FOREST SANCTUARIES (ZERO CSS FILTER PASSES!) === */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#14100c]" style={{ contain: "strict" }}>
        {backdropSrcs.map((src, i) => (
          <img
            key={src}
            ref={(el) => {
              backdropRefs.current[i] = el;
            }}
            src={src}
            alt=""
            decoding="async"
            style={i === 0 ? undefined : { opacity: 0, visibility: "hidden" }}
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />
        ))}
      </div>

      {/* === LAYER 1.5: 4 TRANSPARENT-CENTER FLY-THROUGH PORTALS (INCL. REAL WOODEN CABIN DOORWAY!) === */}
      <div className="pointer-events-none fixed inset-0 z-[8] overflow-hidden" style={{ contain: "strict" }}>
        {portalSrcs.map((src, i) => (
          <img
            key={src}
            ref={(el) => {
              portalRefs.current[i] = el;
            }}
            src={src}
            alt=""
            decoding="async"
            style={i === 0 ? undefined : { opacity: 0, visibility: "hidden" }}
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          />
        ))}

        {/* Gentle warm woodland edge vignette (keeps the real cabin, castle & fire richly visible!) */}
        <div
          ref={tintOverlayRef}
          className="absolute inset-0 will-change-[opacity]"
          style={{
            opacity: 0.36,
            background:
              "radial-gradient(circle at 50% 48%, rgba(16, 12, 8, 0.14) 0%, rgba(14, 10, 7, 0.44) 68%, rgba(8, 6, 4, 0.78) 100%)",
          }}
        />
      </div>

      {/* === LAYER 2: LIGHTWEIGHT 60FPS ATMOSPHERE CANVAS (GOLDEN DUST, SUNBEAMS & FIREFLIES) === */}
      <ForestCanvas camRef={camRef} />

      {/* === LAYER 3: WARM TIMBER TOP NAVIGATION BAR === */}
      <header className="fixed left-0 right-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-3.5 lg:px-8">
        <div className="forest-hud-glass mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full px-2.5 py-1.5 sm:px-5 sm:py-2">
          <button
            type="button"
            onClick={onExitForest}
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#e2c89c]/30 bg-[#2a1f16]/80 px-3 py-1.5 text-[11px] font-semibold text-[#f7f0e2] transition hover:border-[#e6b96e]/80 hover:bg-[#38291d] sm:gap-2 sm:px-3.5 sm:text-xs"
          >
            <ArrowLeft size={13} className="text-[#e6b96e] transition-transform group-hover:-translate-x-0.5 sm:h-[14px] sm:w-[14px]" />
            <Waves size={13} className="hidden text-[#9fd7e3] sm:inline" />
            <span className="sm:hidden">{isVi ? "Bãi biển" : "Beach"}</span>
            <span className="hidden sm:inline">{isVi ? "Quay lại Bãi biển" : "Back to Beach"}</span>
          </button>

          {/* Compact Mobile Readout */}
          <div className="flex items-center gap-1.5 md:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e6b96e]" />
            <span ref={topMobileMetersRef} className="font-mono text-[11px] font-bold text-[#e6b96e]">0m</span>
            <span className="max-w-[96px] truncate text-[11px] font-medium text-[#f7f0e2]">
              · {currentClearingInfo.short}
            </span>
          </div>

          {/* Desktop Sanctuary Location Readout */}
          <div className="hidden items-center gap-2.5 md:flex">
            <span className="h-2 w-2 rounded-full bg-[#e6b96e]" />
            <span ref={topDesktopMetersRef} className="font-mono text-xs font-bold text-[#e6b96e]">0m</span>
            <span className="text-xs text-[#d6c3a5]/55">/ 950m</span>
            <span className="h-3.5 w-[1px] bg-[#e2c89c]/25" />
            <span className="text-xs font-semibold text-[#f7f0e2]">{currentClearingInfo.name}</span>
            <span className="text-[11px] text-[#d6c3a5]/80">· {currentClearingInfo.ambience}</span>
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
                  ? "border-[#e6b96e]/50 bg-[#e6b96e]/15 text-[#f9e7c2]"
                  : "border-[#e2c89c]/20 bg-white/5 text-[#d6c3a5]/70"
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
              className="flex h-8 items-center gap-1 rounded-full border border-[#e2c89c]/25 bg-white/5 px-2.5 text-[11px] font-bold text-[#f7f0e2] transition hover:border-[#e6b96e]/70"
            >
              <Languages size={13} />
              <span>{language === "vi" ? "EN" : "VI"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* === LAYER 4: 5 HANDCRAFTED NATURE SANCTUARY CLEARINGS === */}
      <div className="fixed inset-0 z-20 flex items-center justify-center px-3 pb-24 pt-16 sm:px-6 sm:pb-24 sm:pt-20">
        {/* ----------------------------------------------------------------------
            STOP 0 (0m): MOSSY FOREST GATE — 100% Frameless Open-Air Title Over Real Sunbeams!
            ---------------------------------------------------------------------- */}
        <div
          ref={(el) => {
            clearingRefs.current[0] = el;
          }}
          className="absolute inset-x-0 mx-auto flex max-w-3xl flex-col items-center px-4 text-center will-change-transform"
        >
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#f2dfb9] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {journal.gateEyebrow}
          </p>

          <h1 className="forest-headline font-display mt-3 text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
            {isVi ? "Trần Minh Chiến" : "Tran Minh Chien"}
          </h1>

          <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-[#f7f0e2]/95 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] sm:text-base">
            {journal.gateIntro}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => flyToStop(1)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#f5e4c3]/50 bg-[#f6eedb] px-6 py-3 text-xs font-bold text-[#241b13] shadow-[0_14px_38px_rgba(8,6,4,0.55)] transition hover:-translate-y-0.5 hover:bg-white sm:text-sm"
            >
              <span>{journal.gateCta}</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium text-[#f2dfb9]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            <Mouse size={13} />
            <span>
              {journal.gateHint}
            </span>
          </p>
        </div>

        {/* ----------------------------------------------------------------------
            STOP 1 (230m): OUTSIDE THE WOODEN CABIN BY THE CREEK
            Leaves the gorgeous real timber cabin richly visible, with one warm cream field card!
            ---------------------------------------------------------------------- */}
        <div
          ref={(el) => {
            clearingRefs.current[1] = el;
          }}
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-x-0 mx-auto flex max-w-5xl items-center justify-center px-3 sm:px-5 lg:justify-end will-change-transform"
        >
          <div className="forest-parchment relative w-full max-w-md rounded-2xl p-5 sm:p-7">
            {/* Small rustic brass pin at top center */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[#7c5c36] bg-[#c89a56] shadow-sm"
            />

            <p className="mt-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7a5a32]">
              {journal.cabinExtTag}
            </p>

            <h2 className="font-display mt-2 text-2xl font-bold leading-snug text-[#241b13] sm:text-[1.75rem]">
              {journal.cabinExtTitle}
            </h2>

            <p className="mt-2.5 text-xs leading-relaxed text-[#4b3b2c] sm:text-sm">
              {journal.cabinExtLead}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-[#4b3b2c] sm:text-sm">{journal.cabinExtBio}</p>

            {/* 3 Small Warm Printed Snapshots Peeking on the Field Note */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {journal.cabinProjects.slice(0, 3).map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    forestAudio.playWoodChime();
                    setActiveProjectIdx(idx);
                    setDetailProjectIdx(idx);
                  }}
                  aria-label={isVi ? `Xem chi tiết ${project.name}` : `View ${project.name} details`}
                  className="overflow-hidden rounded-lg border border-[#bda47d]/60 bg-[#fbf7ee] p-1 shadow-sm"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded">
                    <Image src={media.projects[project.id]} alt={project.name} fill sizes="120px" className="object-cover" />
                  </div>
                  <p className="mt-1 truncate text-center font-mono text-[9.5px] font-semibold text-[#473626]">
                    {project.name}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#cbb48d]/60 pt-4">
              <button
                type="button"
                onClick={() => flyToStop(2)}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2a1f15] px-4 py-2.5 text-xs font-bold text-[#f8f1e2] shadow-md transition hover:bg-[#3d2d1e] sm:w-auto sm:text-sm"
              >
                <DoorOpen size={15} className="text-[#e6b96e]" />
                <span>{journal.cabinExtCta}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <span className="font-mono text-[10px] text-[#7a5a32]">
                {isVi ? "hoặc lăn tiếp ↓" : "or scroll in ↓"}
              </span>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------------
            STOP 2 (470m): INSIDE THE WOODEN CABIN — OPEN TWO-PAGE FIELD NOTEBOOK ON THE CEDAR DESK!
            ---------------------------------------------------------------------- */}
        <div
          ref={(el) => {
            clearingRefs.current[2] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-x-0 mx-auto max-h-[76dvh] w-full max-w-5xl overflow-y-auto px-3 sm:px-5 will-change-transform"
        >
          <div className="forest-parchment relative overflow-hidden rounded-2xl">
            {/* Subtle vertical book-spine crease shadow down the center on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#7a5b34]/15 to-transparent lg:block"
            />

            <div className="grid divide-y divide-[#cbb590]/70 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* LEFT PAGE: Pinned build notes from real projects */}
              <div className="p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7a5a32]">
                    <BookOpen size={13} />
                    {journal.cabinInTag}
                  </span>
                  <span className="font-mono text-[10px] text-[#8a6d48]">470m</span>
                </div>

                <h3 className="font-display mt-2.5 text-xl font-bold text-[#241b13] sm:text-2xl">
                  {journal.cabinInRightTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4b3b2c]">{journal.cabinInRightSub}</p>

                {/* Warm ink project tabs */}
                <div className="mt-3 flex flex-wrap gap-1.5 border-b border-[#cbb590]/65 pb-3">
                  {journal.cabinProjects.map((project, idx) => {
                    const isSel = idx === activeProjectIdx;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => {
                          forestAudio.playWoodChime();
                          setActiveProjectIdx(idx);
                        }}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          isSel
                            ? "bg-[#2b2016] text-[#f8f1e2]"
                            : "bg-[#e7dac0]/75 text-[#4f3e2d] hover:bg-[#ded0b2]"
                        }`}
                      >
                        {project.name}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 rounded-xl border border-[#d4c09e]/75 bg-[#fbf7ee]/80 p-3.5">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#8a6130]">
                    {activeProject.tag} · {activeProject.caption}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#4b3b2c] sm:text-[13px]">{activeProject.story}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#decba9]/70 pt-3">
                    {activeProject.stack.map((item) => (
                      <span key={item} className="rounded-full bg-[#e9dcc2] px-2 py-1 font-mono text-[10px] font-semibold text-[#51402c]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    forestAudio.playWoodChime();
                    setDetailProjectIdx(activeProjectIdx);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#8b683b]/70 bg-[#f3e8d1] px-3 py-2 text-xs font-bold text-[#342618] transition hover:bg-[#ead9bb]"
                >
                  <BookOpen size={13} />
                  <span>{isVi ? "Xem chi tiết dự án" : "Read the project details"}</span>
                </button>

                {(activeProject.href || activeProject.demoHref) && (
                  <div className="mt-3.5 flex flex-wrap gap-3 pt-1 text-xs font-bold">
                    {activeProject.href && (
                      <a
                        href={activeProject.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#2b2016] underline decoration-[#9d7a4a] underline-offset-4 hover:text-[#6e4e24]"
                      >
                        <Github size={13} />
                        <span>GitHub</span>
                      </a>
                    )}
                    {activeProject.demoHref && (
                      <a
                        href={activeProject.demoHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#2b5234] underline decoration-[#588157] underline-offset-4 hover:text-[#1b3822]"
                      >
                        <ExternalLink size={13} />
                        <span>Live Demo</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* RIGHT PAGE: Warm ink inventory of real languages & tools */}
              <div className="flex flex-col justify-between p-5 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#2f5233]">
                      {journal.cabinInTag}
                    </span>
                    <span className="font-mono text-[10px] text-[#7a5a32]">GPA 3.58/4.0</span>
                  </div>

                  <h3 className="font-display mt-2.5 text-xl font-bold text-[#241b13] sm:text-2xl">
                    {journal.cabinInLeftTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4b3b2c]">{journal.cabinInLeftSub}</p>

                  <div className="mt-4 divide-y divide-[#d4c09e]/75">
                    {journal.deskCraftGroups.map((grp) => (
                      <div key={grp.label} className="py-3 first:pt-1">
                        <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#7a5a32]">
                          {grp.label}
                        </p>
                        <p className="mt-1 text-xs font-medium leading-relaxed text-[#2b2016] sm:text-[13px]">
                          {grp.items.join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#cbb590]/75 pt-3.5 text-xs">
                  <span className="font-medium text-[#4b3b2c]">
                    {isVi ? "Ngoại ngữ: English (Intermediate)" : "Language: English (Intermediate)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => flyToStop(3)}
                    className="inline-flex items-center gap-1 font-bold text-[#2f5233] hover:underline underline-offset-4"
                  >
                    <span>{journal.cabinInNextCta}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------------
            STOP 3 (710m): ANCIENT MOSSY STONE CASTLE — PINNED REAL POLAROIDS + CANDID Q&A PARCHMENT
            ---------------------------------------------------------------------- */}
        <div
          ref={(el) => {
            clearingRefs.current[3] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-x-0 mx-auto max-h-[76dvh] w-full max-w-5xl overflow-y-auto px-3 sm:px-5 will-change-transform"
        >
          <div className="grid items-center gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-7">
            {/* LEFT: 4 Real Competition Photos in Warm Cream Polaroid Mats */}
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-2 px-1">
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#f2dfb9] drop-shadow">
                    {journal.castleTag}
                  </p>
                  <h2 className="forest-headline font-display mt-0.5 text-xl font-bold sm:text-2xl">
                    {journal.castleTitle}
                  </h2>
                  <p className="mt-1 max-w-xl text-xs text-[#f2dfb9]/90 drop-shadow sm:text-[13px]">{journal.castleSub}</p>
                </div>
                <span className="hidden font-mono text-[10px] text-[#f2dfb9]/80 sm:inline">
                  {journal.castlePhotoHint}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {journal.castlePhotos.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => {
                      forestAudio.playWoodChime();
                      onSelectAward(card.awardIndex);
                    }}
                    className={`forest-polaroid group relative rounded-xl p-2 pb-2.5 text-left transition-transform duration-300 hover:z-10 hover:rotate-0 hover:scale-[1.04] sm:p-2.5 sm:pb-3 ${card.tilt}`}
                  >
                    {/* Tiny translucent paper masking tape at top */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 left-1/2 h-3 w-10 -translate-x-1/2 rotate-1 bg-[#e5d5b3]/85 shadow-xs"
                    />
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#1a1510]">
                      <Image
                        src={media.competitions[card.awardIndex]}
                        alt={card.title}
                        fill
                        sizes="(max-width: 768px) 44vw, 240px"
                        className={`object-cover ${
                          card.awardIndex === 1 ? "object-[50%_15%]" : "object-center"
                        } transition duration-500 group-hover:scale-105`}
                      />
                      <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                        <Maximize2 size={11} />
                      </span>
                    </div>
                    <p className="mt-2 truncate font-display text-xs font-bold text-[#241b13] sm:text-[13px]">
                      {card.title}
                    </p>
                    <p className="truncate text-[10px] text-[#6d5740] sm:text-[11px]">{card.caption}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: Personal notes on warm parchment */}
            <div className="forest-parchment rounded-2xl p-5 sm:p-6">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7a5a32]">
                {journal.castleLettersTitle}
              </p>

              {/* Concise letter selector */}
              <div className="mt-3 flex flex-wrap gap-1.5 border-b border-[#cbb590]/65 pb-3">
                {journal.castleLetters.map((letter, idx) => {
                  const isSel = idx === activeLetterIdx;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => {
                        forestAudio.playCheckpointTick();
                        setActiveLetterIdx(idx);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        isSel
                          ? "bg-[#2b2016] text-[#f8f1e2]"
                          : "bg-[#e7dac0]/75 text-[#4f3e2d] hover:bg-[#dcd0b5]"
                      }`}
                    >
                      {isVi ? `Ghi chú ${idx + 1}` : `Note ${idx + 1}`}
                    </button>
                  );
                })}
              </div>

              <h3 className="font-display mt-3.5 text-base font-bold leading-snug text-[#241b13] sm:text-lg">
                “{activeLetter.title}”
              </h3>

              <p className="mt-2.5 text-xs leading-relaxed text-[#463628] sm:text-[13.5px]">
                {activeLetter.body}
              </p>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------------
            STOP 4 (950m): TWILIGHT CAMPFIRE — HEARTFELT PERSONAL LETTER & DIRECT CONTACT
            ---------------------------------------------------------------------- */}
        <div
          ref={(el) => {
            clearingRefs.current[4] = el;
          }}
          data-forest-scroll="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-x-0 mx-auto max-h-[76dvh] w-full max-w-2xl overflow-y-auto px-3 sm:px-5 will-change-transform"
        >
          <div className="forest-parchment relative rounded-2xl p-6 sm:p-9">
            <div className="flex items-start justify-between gap-4 border-b border-[#cbb590]/70 pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8a5724]">
                  <Flame size={13} className="text-[#c26d27]" />
                  {journal.campTag}
                </p>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#241b13] sm:text-3xl">
                  {journal.campSalutation}
                </h2>
              </div>

              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#b79464] shadow-sm sm:h-16 sm:w-16">
                <Image
                  src={media.avatar}
                  alt="Trần Minh Chiến"
                  fill
                  sizes="64px"
                  className="object-cover object-[50%_22%]"
                />
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#3f3023] sm:text-sm">
              <p>
                {journal.campLetterBody}
              </p>
              <p className="font-medium text-[#2f5233]">
                {journal.campAvailability}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2a1f15] px-4 py-2.5 text-xs font-bold text-[#f8f1e2] shadow-sm transition hover:bg-[#3f2e1f]"
              >
                <Copy size={13} className="text-[#e6b96e]" />
                <span>chientranminh355@gmail.com</span>
              </button>

              <a
                href="/Tran-Minh-Chien-CV.pdf"
                download
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#9d7c50] bg-[#efe3cb] px-4 py-2.5 text-xs font-bold text-[#241b13] transition hover:bg-[#e5d4b4]"
              >
                <FileDown size={14} />
                <span>{journal.campDownloadCv}</span>
              </a>

              <a
                href="https://github.com/m-chien"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#b79a70] px-3.5 py-2.5 text-xs font-bold text-[#3f3023] transition hover:bg-[#eadcc3]"
              >
                <Github size={14} />
                <span>@m-chien</span>
                <ArrowUpRight size={12} />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#cbb590]/70 pt-3.5 text-xs">
              <span className="font-display font-bold text-[#241b13]">
                — {journal.campSignatureRole}
              </span>
              <button
                type="button"
                onClick={onExitForest}
                className="inline-flex items-center gap-1.5 font-semibold text-[#235669] hover:underline underline-offset-4"
              >
                <Waves size={13} />
                <span>{journal.campBackBeach}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {detailProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forest-project-detail-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#100c08]/80 px-3 py-5 backdrop-blur-[2px] sm:px-6"
          onClick={() => setDetailProjectIdx(null)}
        >
          <article
            data-forest-scroll="true"
            className="forest-parchment relative max-h-[88dvh] w-full max-w-4xl overflow-y-auto rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailProjectIdx(null)}
              aria-label={isVi ? "Đóng chi tiết dự án" : "Close project details"}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-[#9d7c50]/60 bg-[#f9f1df]/95 text-[#3b2b1b] transition hover:bg-white"
            >
              <X size={17} />
            </button>

            <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
              <div className="relative min-h-56 overflow-hidden bg-[#241b13] sm:min-h-80">
                <Image
                  src={media.projects[detailProject.id]}
                  alt={detailProject.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#17100a]/85 to-transparent p-5 pt-16 text-[#fff8e9] sm:p-7 sm:pt-20">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f2cf94]">
                    {detailProject.tag}
                  </p>
                  <h2 id="forest-project-detail-title" className="font-display mt-1 text-2xl font-bold sm:text-3xl">
                    {detailProject.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#fff3d7]/90">{detailProject.caption}</p>
                </div>
              </div>

              <div className="flex flex-col p-5 sm:p-7">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7a5a32]">
                  {isVi ? "Sổ tay dự án" : "Project field note"}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#463628]">{detailProject.story}</p>

                <div className="mt-5 border-y border-[#cbb590]/70 py-4">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#7a5a32]">
                    {isVi ? "Công nghệ sử dụng" : "Built with"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {detailProject.stack.map((item) => (
                      <span key={item} className="rounded-full bg-[#e9dcc2] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#51402c]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {detailProject.href && (
                    <a
                      href={detailProject.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a1f15] px-4 py-2.5 text-xs font-bold text-[#f8f1e2] transition hover:bg-[#3d2d1e]"
                    >
                      <Github size={14} />
                      <span>GitHub</span>
                    </a>
                  )}
                  {detailProject.demoHref && (
                    <a
                      href={detailProject.demoHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#9d7c50] bg-[#efe3cb] px-4 py-2.5 text-xs font-bold text-[#241b13] transition hover:bg-[#e5d4b4]"
                    >
                      <ExternalLink size={14} />
                      <span>{isVi ? "Mở bản chạy thử" : "Open live demo"}</span>
                    </a>
                  )}
                  {!detailProject.href && !detailProject.demoHref && (
                    <p className="text-xs leading-relaxed text-[#6b5540]">
                      {isVi ? "Dự án này hiện được lưu trong hồ sơ thành tích của mình." : "This project is documented in my achievement portfolio."}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* === LAYER 5: WARM TIMBER BOTTOM TRAIL COMPASS (0m -> 950m) === */}
      <nav
        aria-label={isVi ? "La bàn đường rừng" : "Forest trail compass"}
        className="fixed bottom-3 left-1/2 z-50 flex w-[min(94vw,700px)] -translate-x-1/2 flex-col items-center gap-1.5 sm:bottom-3.5"
      >
        <div
          className={`pointer-events-none inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[9.5px] transition-colors duration-300 sm:gap-2 sm:text-[10px] ${
            isPausedAtStop
              ? "border-[#e6b96e]/45 bg-[#1b140e]/92 text-[#f6e4bf]"
              : "border-[#e2c89c]/25 bg-[#1b140e]/82 text-[#d9c7aa]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              isPausedAtStop ? "bg-[#e6b96e]" : "animate-ping bg-[#a3c293]"
            }`}
          />
          <span className="truncate sm:hidden">
            {isPausedAtStop ? (
              `${currentClearingInfo.dist} · ${currentClearingInfo.short}`
            ) : (
              <>
                <span ref={bottomMobileMetersRef}>0m</span> / 950m
              </>
            )}
          </span>
          <span className="hidden truncate sm:inline">
            {isPausedAtStop ? (
              activeStop < clearings.length - 1 ? (
                isVi ? (
                  `${currentClearingInfo.dist} · ${currentClearingInfo.name} · Lăn tiếp để đi sâu`
                ) : (
                  `${currentClearingInfo.dist} · ${currentClearingInfo.name} · Scroll to continue`
                )
              ) : isVi ? (
                `${currentClearingInfo.dist} · ${currentClearingInfo.name}`
              ) : (
                `${currentClearingInfo.dist} · ${currentClearingInfo.name}`
              )
            ) : (
              <>
                {isVi ? "Đang bước dọc đường rừng · " : "Walking deeper into the woods · "}
                <span ref={bottomDesktopMetersRef}>0m</span> / 950m
              </>
            )}
          </span>
        </div>

        <div className="forest-hud-glass flex w-full items-center gap-2 rounded-full px-3 py-2 sm:gap-3 sm:px-4">
          <button
            type="button"
            disabled={activeStop === 0}
            onClick={() => flyToStop(activeStop - 1)}
            aria-label={isVi ? "Điểm dừng trước" : "Previous stop"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e2c89c]/25 bg-[#241b13] text-[#f7f0e2] transition hover:border-[#e6b96e] disabled:opacity-30"
          >
            <ChevronLeft size={15} />
          </button>

          <div className="relative flex flex-1 items-center justify-between px-1">
            <div className="pointer-events-none absolute left-3 right-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#e2c89c]/20">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#a9c497] via-[#e6b96e] to-[#f4d7a1] will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>

            {clearings.map((cl, idx) => {
              const isCurrent = idx === activeStop;
              const isPassed = idx < activeStop;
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
                        ? "scale-125 border-[#fbf0d8] bg-[#e6b96e]"
                        : isPassed
                        ? "border-[#c2d4b4] bg-[#8eb07c]"
                        : "border-[#e2c89c]/40 bg-[#1d150f] group-hover:border-[#e6b96e]"
                    }`}
                  />
                  <span
                    className={`hidden font-mono text-[10px] font-semibold transition sm:inline ${
                      isCurrent ? "text-[#f8e4bc]" : "text-[#d6c3a5]/75 group-hover:text-white"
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
            aria-label={isVi ? "Điểm dừng kế tiếp" : "Next stop"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e2c89c]/25 bg-[#241b13] text-[#f7f0e2] transition hover:border-[#e6b96e] disabled:opacity-30"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </nav>
    </div>
  );
}
