"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Centered Aquatic Bubble-Ring Cursor.
 * Stays dead-center on pointer tip and responds smoothly to aquarium glass, photos, and controls.
 */
export function AquariumCursor() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorText, setCursorText] = useState("");
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const cursorX = useSpring(mouseX, { damping: 28, stiffness: 420 });
  const cursorY = useSpring(mouseY, { damping: 28, stiffness: 420 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setMounted(true);

    const handleMouseMove = (e: globalThis.MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isExhibit = !!target.closest(".exhibit-tank, .water-bubble");
      const isAwards = !!target.closest(".gallery-card");
      const isInteractive = !!target.closest("a, button, input, textarea, [role='button']");

      if (isExhibit) {
        setCursorText("XEM DỰ ÁN");
        setIsHovered(true);
      } else if (isAwards) {
        setCursorText("XEM ẢNH");
        setIsHovered(true);
      } else if (isInteractive) {
        setCursorText("");
        setIsHovered(true);
      } else {
        setCursorText("");
        setIsHovered(false);
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [mouseX, mouseY]);

  if (!mounted || !visible) return null;

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[9999] select-none"
      style={{ x: cursorX, y: cursorY }}
    >
      <div
        style={{ transform: "translate(-50%, -50%)" }}
        className={`flex items-center justify-center rounded-full transition-all duration-200 ease-out ${
          cursorText
            ? "h-16 w-16 border border-[#99f6e4]/80 bg-[#05354f]/85 text-[#ecfeff] shadow-[0_0_26px_rgba(45,212,191,0.45)] backdrop-blur-md"
            : isHovered
            ? "h-9 w-9 border border-[#5eead4] bg-[#2dd4bf]/15 shadow-[0_0_16px_rgba(56,189,248,0.35)]"
            : "h-4 w-4 border border-[#a5f3fc]/85 bg-[#2dd4bf]/30 shadow-[0_0_12px_rgba(94,234,212,0.75)]"
        }`}
      >
        {cursorText ? (
          <span className="font-mono text-[8.5px] font-bold tracking-wider text-[#99f6e4]">
            {cursorText}
          </span>
        ) : isHovered ? (
          <span className="h-1.5 w-1.5 rounded-full bg-[#5eead4]" />
        ) : (
          <span className="h-1 w-1 -translate-x-0.5 -translate-y-0.5 rounded-full bg-white/90" />
        )}
      </div>
    </motion.div>
  );
}
