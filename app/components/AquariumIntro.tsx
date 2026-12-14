"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { aquariumAssets, type Language } from "./aquarium-data";

const INTRO_BUBBLES = [
  { left: "12%", size: 11, delay: 0.05, duration: 2.0 },
  { left: "24%", size: 15, delay: 0.14, duration: 2.2 },
  { left: "38%", size: 8, delay: 0.3, duration: 1.8 },
  { left: "52%", size: 13, delay: 0.12, duration: 2.1 },
  { left: "66%", size: 17, delay: 0.08, duration: 2.3 },
  { left: "78%", size: 9, delay: 0.25, duration: 1.9 },
  { left: "89%", size: 12, delay: 0.18, duration: 2.0 },
];

export function AquariumIntro({
  language,
  onComplete,
}: {
  language: Language;
  onComplete?: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const [depth, setDepth] = useState(0);
  const isVi = language === "vi";

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const start = performance.now();
    const duration = 2050;
    let frameId: number;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDepth(eased * 15);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 2350);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    onComplete?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="aquarium-intro"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-106%",
            transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-visible bg-[#021426] text-[#ecfeff]"
        >
          {/* Real Photorealistic Underwater Scene gently zooming in */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.img
              src={aquariumAssets.heroScene}
              alt=""
              initial={{ scale: 1.15, opacity: 0.45 }}
              animate={{ scale: 1.02, opacity: 0.65 }}
              transition={{ duration: 2.3, ease: "easeOut" }}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#042c44]/75 via-[#031d32]/80 to-[#021224]/95" />

            {/* Rising Sparkling Bubbles */}
            {INTRO_BUBBLES.map((b, idx) => (
              <motion.span
                key={idx}
                initial={{ y: "105vh", opacity: 0, scale: 0.7 }}
                animate={{
                  y: "-12vh",
                  opacity: [0, 0.75, 0.45, 0],
                  x: [0, idx % 2 === 0 ? 14 : -14, 0],
                }}
                transition={{ duration: b.duration, delay: b.delay, ease: "easeOut" }}
                style={{ left: b.left, width: b.size, height: b.size }}
                className="absolute bottom-0 rounded-full border border-[#a5f3fc]/60 bg-gradient-to-br from-white/50 via-[#67e8f9]/15 to-transparent shadow-[0_0_12px_rgba(103,232,249,0.35)]"
              />
            ))}
          </div>

          {/* Center Porthole with Real Photorealistic Turquoise Betta Fish */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <motion.div
              initial={{ scale: 0.84, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative grid h-48 w-48 place-items-center sm:h-56 sm:w-56"
            >
              {/* Water Ripple Rings */}
              <motion.div
                initial={{ scale: 0.82, opacity: 0.65 }}
                animate={{ scale: 1.38, opacity: 0 }}
                transition={{ duration: 2.0, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-full border border-[#5eead4]/45"
              />
              <motion.div
                initial={{ scale: 0.88, opacity: 0.45 }}
                animate={{ scale: 1.24, opacity: 0 }}
                transition={{ duration: 2.0, delay: 0.55, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-full border border-[#38bdf8]/40"
              />

              {/* Circular Acrylic Porthole Lens */}
              <div className="relative grid h-44 w-44 place-items-center overflow-hidden rounded-full border border-[#99f6e4]/40 bg-[#02182b]/75 shadow-[0_0_70px_rgba(45,212,191,0.3),inset_0_1px_16px_rgba(186,230,253,0.3)] backdrop-blur-xl sm:h-52 sm:w-52">
                {/* Real Macro Betta Fish gliding smoothly across the porthole */}
                <motion.img
                  src={aquariumAssets.fishBetta}
                  alt=""
                  initial={{ x: -84, y: 12, opacity: 0, rotate: -6, scale: 0.9 }}
                  animate={{ x: [-84, 2, 22], y: [12, -4, -2], opacity: [0, 1, 1], rotate: [-6, 1, 0] }}
                  transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
                  className="w-40 select-none object-contain mix-blend-screen sm:w-48"
                />

                <span className="absolute bottom-3.5 font-mono text-[11px] font-semibold tracking-wider text-[#99f6e4]">
                  -{depth.toFixed(1)}m
                </span>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="font-display mt-7 text-3xl font-semibold tracking-tight text-[#f0fdfa] sm:text-4xl"
            >
              Trần Minh Chiến
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42 }}
              className="mt-2 text-xs font-medium text-[#bae6fd] sm:text-sm"
            >
              {isVi
                ? "Từ bờ biển nắng vàng · Lặn xuống lòng thủy cung"
                : "From sunlit shores · Into the deep oceanarium"}
            </motion.p>

            <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#2dd4bf] via-[#67e8f9] to-[#38bdf8]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="absolute right-6 top-6 z-20 rounded-full border border-[#99f6e4]/30 bg-[#04243b]/65 px-4 py-1.5 text-xs font-medium text-[#ccfbf1] backdrop-blur-md transition hover:border-[#5eead4]/65 hover:bg-[#063854]/85"
          >
            {isVi ? "Vào ngay" : "Skip dive"}
          </button>

          {/* Bottom Organic Water Wave Edge (hangs cleanly below lifting curtain) */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-16 left-0 h-20 w-full"
          >
            <path
              d="M0,20 C240,105 480,0 720,58 C960,115 1200,15 1440,65 L1440,0 L0,0 Z"
              fill="#021224"
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
