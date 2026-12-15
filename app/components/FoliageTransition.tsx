"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Trees, Waves } from "lucide-react";
import type { Language } from "./aquarium-data";

/**
 * Lush Tropical Foliage Curtain Parting Transition:
 * Sweeps oversized layered monstera leaves & tropical palm branches closed from left & right,
 * hides the Beach <-> Rainforest realm swap seamlessly, and parts dramatically outward!
 */
export function FoliageTransition({
  phase,
  targetRealm,
  language,
}: {
  phase: "idle" | "closing" | "opening";
  targetRealm: "ocean" | "forest";
  language: Language;
}) {
  const isVi = language === "vi";
  const active = phase !== "idle";

  return (
    <AnimatePresence>
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[170] overflow-hidden"
        >
          {/* Soft Glowing Emerald/Sunlit Atmosphere Wash at peak overlap */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "closing" ? 0.92 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              background:
                targetRealm === "forest"
                  ? "radial-gradient(circle at 50% 50%, #064e3b 0%, #022c22 55%, #01130e 100%)"
                  : "radial-gradient(circle at 50% 50%, #0e7490 0%, #083344 55%, #031926 100%)",
            }}
          />

          {/* LEFT LUSH TROPICAL FOLIAGE CURTAIN PANEL */}
          <motion.div
            initial={{ x: "-105%" }}
            animate={{ x: phase === "closing" ? "0%" : "-108%" }}
            exit={{ x: "-108%" }}
            transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 left-0 w-[62vw] overflow-visible"
          >
            <svg
              viewBox="0 0 640 900"
              preserveAspectRatio="none"
              className="h-full w-full drop-shadow-[18px_0_40px_rgba(1,16,10,0.75)]"
              fill="none"
            >
              <defs>
                <linearGradient id="curtainLeafL1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#022c22" />
                  <stop offset="58%" stopColor="#065f46" />
                  <stop offset="100%" stopColor="#16a34a" />
                </linearGradient>
                <linearGradient id="curtainLeafL2" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#042f2e" />
                  <stop offset="60%" stopColor="#14532d" />
                  <stop offset="100%" stopColor="#4ade80" />
                </linearGradient>
              </defs>
              <rect x="-40" y="0" width="520" height="900" fill="#022c22" />
              {/* Sweeping Giant Tropical Leaves overlapping center seam */}
              <path d="M 0 -20 C 260 20, 480 90, 620 210 C 460 250, 220 230, 0 180 Z" fill="url(#curtainLeafL1)" />
              <path d="M 0 130 C 290 120, 520 190, 638 350 C 470 400, 230 370, 0 320 Z" fill="url(#curtainLeafL2)" />
              <path d="M 0 300 C 310 290, 540 360, 640 520 C 470 575, 220 545, 0 500 Z" fill="url(#curtainLeafL1)" />
              <path d="M 0 470 C 290 460, 520 535, 635 695 C 460 755, 210 725, 0 675 Z" fill="url(#curtainLeafL2)" />
              <path d="M 0 650 C 270 640, 495 720, 615 885 C 445 925, 210 915, 0 900 Z" fill="url(#curtainLeafL1)" />
            </svg>
          </motion.div>

          {/* RIGHT LUSH TROPICAL FOLIAGE CURTAIN PANEL */}
          <motion.div
            initial={{ x: "105%" }}
            animate={{ x: phase === "closing" ? "0%" : "108%" }}
            exit={{ x: "108%" }}
            transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 right-0 w-[62vw] overflow-visible"
          >
            <svg
              viewBox="0 0 640 900"
              preserveAspectRatio="none"
              className="h-full w-full scale-x-[-1] drop-shadow-[18px_0_40px_rgba(1,16,10,0.75)]"
              fill="none"
            >
              <defs>
                <linearGradient id="curtainLeafR1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#022c22" />
                  <stop offset="58%" stopColor="#065f46" />
                  <stop offset="100%" stopColor="#16a34a" />
                </linearGradient>
                <linearGradient id="curtainLeafR2" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#042f2e" />
                  <stop offset="60%" stopColor="#14532d" />
                  <stop offset="100%" stopColor="#4ade80" />
                </linearGradient>
              </defs>
              <rect x="-40" y="0" width="520" height="900" fill="#022c22" />
              <path d="M 0 -10 C 270 30, 490 100, 628 225 C 460 265, 220 245, 0 195 Z" fill="url(#curtainLeafR2)" />
              <path d="M 0 150 C 300 135, 530 205, 640 370 C 470 415, 225 385, 0 335 Z" fill="url(#curtainLeafR1)" />
              <path d="M 0 320 C 305 310, 535 380, 636 545 C 465 595, 215 565, 0 515 Z" fill="url(#curtainLeafR2)" />
              <path d="M 0 490 C 295 480, 520 555, 630 715 C 455 770, 210 740, 0 695 Z" fill="url(#curtainLeafR1)" />
              <path d="M 0 665 C 265 660, 490 735, 610 895 C 440 930, 200 920, 0 900 Z" fill="url(#curtainLeafR2)" />
            </svg>
          </motion.div>

          {/* Center Portal Emblem Briefly Appearing as Leaves Part */}
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: phase === "closing" ? 1 : 0, scale: phase === "closing" ? 1 : 1.18 }}
            transition={{ duration: 0.34 }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#bef264]/50 bg-[#042419]/85 px-6 py-3 text-sm font-bold text-[#fef08a] shadow-[0_0_40px_rgba(52,211,153,0.45)] backdrop-blur-xl">
              {targetRealm === "forest" ? (
                <>
                  <Trees size={18} className="text-[#4ade80]" />
                  <span>{isVi ? "Đang bước vào Rừng Nhiệt Đới 3D..." : "Entering 3D Tropical Rainforest..."}</span>
                </>
              ) : (
                <>
                  <Waves size={18} className="text-[#5eead4]" />
                  <span>{isVi ? "Đang quay lại Bãi Biển Nắng Vàng..." : "Returning to Sunlit Sandy Beach..."}</span>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
