"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { oceanZones, type Language, type Theme } from "./aquarium-data";

/**
 * Floating Right-Edge Diving Depth Gauge & Live Species Habitat Navigator.
 */
export function DepthCompass({ language }: { language: Language }) {
  const [altitude, setAltitude] = useState(5); // +5m on sunlit sandy beach -> 0m -> -850m seabed
  const [progress, setProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const zones = oceanZones[language];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const topEl = document.getElementById("top");
      const plungeRunway = topEl ? Math.max(1, topEl.offsetHeight - window.innerHeight) : window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, y / max));
      setProgress(p);

      // Sync exact elevation/depth with the 235vh sticky Ocean Plunge wave breach!
      const breachScroll = plungeRunway * 0.42;
      if (y < breachScroll) {
        setAltitude(Math.max(1, Math.round(5 * (1 - y / breachScroll))));
      } else if (y < plungeRunway) {
        const diveP = (y - breachScroll) / Math.max(1, plungeRunway - breachScroll);
        setAltitude(-Math.round(diveP * 18));
      } else {
        const subP = Math.max(0, Math.min(1, (y - plungeRunway) / Math.max(1, max - plungeRunway)));
        setAltitude(-Math.round(18 + subP * 832));
      }

      let currentIdx = 0;
      zones.forEach((z, idx) => {
        const el = document.getElementById(z.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42) {
            currentIdx = idx;
          }
        }
      });
      setActiveIdx(currentIdx);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [zones]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const activeZone = zones[activeIdx] ?? zones[0];
  const isOnBeach = altitude > 0;
  const depthText = altitude > 0 ? `+${altitude}m` : `${altitude}m`;

  return (
    <aside
      aria-label={language === "vi" ? "Thước đo độ sâu thủy cung" : "Oceanarium depth gauge"}
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2.5"
    >
      {/* Live Elevation / Diving Depth Capsule */}
      <div
        className={`flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] font-semibold backdrop-blur-md transition-colors duration-300 ${
          isOnBeach
            ? "border border-[#063a54]/20 bg-white/75 text-[#06324a] shadow-sm"
            : "aqua-glass text-[var(--accent-text)]"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isOnBeach ? "bg-[#f59e0b]" : "bg-[#2dd4bf] pulse-biolum"
          }`}
        />
        <span>{depthText}</span>
      </div>

      <div
        className={`relative flex flex-col items-center gap-4 rounded-full px-2.5 py-4 backdrop-blur-md transition-colors duration-300 ${
          isOnBeach
            ? "border border-[#063a54]/15 bg-white/70 shadow-sm"
            : "aqua-glass"
        }`}
      >
        <div className="pointer-events-none absolute bottom-5 top-5 w-[2px] rounded-full bg-[#0284c7]/25">
          <div
            className="w-full rounded-full bg-gradient-to-b from-[#f59e0b] via-[#2dd4bf] to-[#0ea5e9] transition-[height] duration-150"
            style={{ height: `${progress * 100}%` }}
          />
        </div>

        {zones.map((z, idx) => {
          const isActive = activeIdx === idx;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => jumpTo(z.id)}
              className="group relative z-10 flex items-center justify-center p-1"
              aria-label={`${z.name} (${z.depth})`}
            >
              <span className="pointer-events-none absolute right-8 flex flex-col items-end whitespace-nowrap rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] px-3.5 py-1.5 text-right opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:right-9 group-hover:opacity-100">
                <span className="text-[11px] font-semibold text-[var(--text)]">
                  {z.short} <span className="ml-1 font-mono text-[10px] text-[var(--accent-text)]">{z.depth}</span>
                </span>
                <span className="text-[10px] text-[var(--muted)]">{z.wildlife}</span>
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? isOnBeach
                      ? "h-3 w-3 border-2 border-white bg-[#f59e0b] shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                      : "h-3 w-3 border-2 border-[#f0fdfa] bg-[#2dd4bf] shadow-[0_0_12px_rgba(45,212,191,0.9)]"
                    : isOnBeach
                    ? "h-2 w-2 bg-[#074a66]/35 group-hover:scale-125 group-hover:bg-[#0284c7]"
                    : "h-2 w-2 bg-[#7dd3fc]/45 group-hover:scale-125 group-hover:bg-[#5eead4]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Subtle Active Habitat Note */}
      <div
        className={`max-w-[152px] rounded-2xl px-2.5 py-1.5 text-right text-[10px] leading-snug backdrop-blur-md transition-colors duration-300 ${
          isOnBeach
            ? "border border-[#063a54]/15 bg-white/75 text-[#08354d]"
            : "aqua-glass text-[var(--muted)] opacity-85"
        }`}
      >
        {activeZone.wildlife}
      </div>
    </aside>
  );
}

/**
 * Wraps each Oceanarium Chamber in a real photorealistic underwater habitat backdrop
 * with genuine scroll-linked 3D depth parallax and feathered top/bottom dissolves.
 */
export function OceanChamber({
  id,
  imageSrc,
  foregroundSrc,
  theme,
  intensity = "medium",
  children,
  className = "",
}: {
  id?: string;
  imageSrc: string;
  foregroundSrc?: string;
  theme: Theme;
  intensity?: "soft" | "medium" | "rich";
  children: ReactNode;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const fgParallaxY = useTransform(scrollYProgress, [0, 1], ["-11%", "11%"]);

  const isDark = theme === "dark";
  const imgOpacity = isDark
    ? intensity === "rich"
      ? "opacity-72"
      : intensity === "medium"
      ? "opacity-56"
      : "opacity-46"
    : intensity === "rich"
    ? "opacity-42"
    : intensity === "medium"
    ? "opacity-30"
    : "opacity-22";

  return (
    <section ref={sectionRef} id={id} className={`relative isolate overflow-hidden ${className}`}>
      {/* Real Underwater Habitat Photography Layer with Scroll Parallax & Feathered Edge Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
      >
        <motion.img
          src={imageSrc}
          alt=""
          loading="lazy"
          style={{ y: parallaxY }}
          className={`h-[114%] w-full -translate-y-[7%] object-cover object-center ${imgOpacity} transition-opacity duration-500`}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(2,19,34,0.74) 0%, rgba(3,23,40,0.34) 50%, rgba(2,15,28,0.78) 100%)"
              : "linear-gradient(180deg, rgba(226,247,253,0.76) 0%, rgba(206,240,250,0.48) 50%, rgba(196,235,248,0.78) 100%)",
          }}
        />
      </div>

      {/* Optional Real Photorealistic Foreground Coral / Kelp Side-Framing Layer (Faster Parallax -> True 3D Depth!) */}
      {foregroundSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 hidden overflow-hidden md:block"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
        >
          <motion.img
            src={foregroundSrc}
            alt=""
            loading="lazy"
            style={{ y: fgParallaxY }}
            className={`h-[120%] w-full -translate-y-[10%] object-cover object-center ${
              isDark ? "opacity-90" : "opacity-55"
            }`}
          />
        </div>
      )}

      {children}
    </section>
  );
}

/**
 * Clean Museum Depth Horizon Rule connecting consecutive Oceanarium Chambers (no redundant glass pills).
 */
export function CurrentBridge({
  depthLabel,
  zoneName,
  wildlife,
}: {
  depthLabel: string;
  zoneName: string;
  wildlife?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:h-20 sm:px-8"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--border)] to-[var(--border)]" />
      <div className="flex items-center gap-2.5 whitespace-nowrap font-mono text-[10.5px] tracking-wide">
        <span className="font-semibold text-[var(--accent-text)]">{depthLabel}</span>
        <span className="text-[var(--muted)] opacity-50">/</span>
        <span className="font-sans text-[11.5px] font-medium text-[var(--text)] opacity-85">{zoneName}</span>
        {wildlife && (
          <span className="hidden text-[10.5px] text-[var(--muted)] opacity-75 md:inline">
            · {wildlife}
          </span>
        )}
      </div>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--border)] to-[var(--border)]" />
    </div>
  );
}
