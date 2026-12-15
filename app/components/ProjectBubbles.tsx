"use client";

import Image from "next/image";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  ExternalLink,
  Github,
  Sparkles,
  Trophy,
  Waves,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  aquariumAssets,
  copy,
  doesSkillMatch,
  media,
  projectFilters,
  projectKeys,
  projectMeta,
  type Language,
  type Theme,
} from "./aquarium-data";
import { oceanAudio } from "./OceanAudio";
import { OceanChamber } from "./OceanConnector";

type ProjectKey = (typeof projectKeys)[number];

const BUBBLE_DROPLETS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 === 0 ? 0.1 : -0.1);
  const dist = 115 + (i % 3) * 34;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 5 + (i % 4) * 3.5,
  };
});

/**
 * Radial water-droplet burst + concentric water ripple rings when a project bubble pops!
 */
function PopBurstOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
      {/* Expanding shockwave water rings */}
      <motion.span
        initial={{ scale: 0.75, opacity: 0.95 }}
        animate={{ scale: 1.85, opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="absolute h-full w-full rounded-full border-2 border-[#99f6e4]"
      />
      <motion.span
        initial={{ scale: 0.6, opacity: 0.8 }}
        animate={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.38, delay: 0.05, ease: "easeOut" }}
        className="absolute h-full w-full rounded-full border border-[#38bdf8]"
      />

      {/* Sparkling flying water droplets */}
      {BUBBLE_DROPLETS.map((d, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, scale: 1.1, opacity: 1 }}
          animate={{ x: d.x, y: d.y, scale: 0.25, opacity: 0 }}
          transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: d.size, height: d.size }}
          className="absolute rounded-full border border-white/80 bg-gradient-to-br from-[#f0fdfa] via-[#5eead4] to-[#38bdf8] shadow-[0_0_12px_rgba(94,234,212,0.85)]"
        />
      ))}
    </div>
  );
}

export function ProjectBubbles({
  language,
  theme,
  activeSkill,
  onToggleSkill,
}: {
  language: Language;
  theme: Theme;
  activeSkill: string | null;
  onToggleSkill: (skill: string | null) => void;
}) {
  const t = copy[language];
  const isVi = language === "vi";
  const [filter, setFilter] = useState<"all" | "ai" | "fullstack" | "product">("all");
  const [poppingKey, setPoppingKey] = useState<ProjectKey | null>(null);
  const [openedKey, setOpenedKey] = useState<ProjectKey | null>(null);

  const filters = projectFilters[language];
  const visibleKeys =
    filter === "all" ? [...projectKeys] : projectKeys.filter((k) => projectMeta[k].category === filter);

  const skillMatrixButtons = [
    { key: "Java", label: "Java / Spring" },
    { key: "Next.js", label: "Next.js / React" },
    { key: "Python", label: "Python AI" },
    { key: "SQL Server", label: "SQL & DB" },
    { key: "Assistive AI", label: "Assistive AI & AR" },
    { key: "WebSockets", label: "WebSockets" },
  ];

  // Bubble sizing & buoyant organic stagger offsets (breaks away from rigid rectangular grids!)
  const bubbleSpecs: Record<
    ProjectKey,
    { sizeClass: string; offsetClass: string; bobClass: string; delay: string }
  > = {
    signsound: {
      sizeClass: "h-[248px] w-[248px] sm:h-[330px] sm:w-[330px]",
      offsetClass: "lg:mt-0",
      bobClass: "bob-a",
      delay: "0s",
    },
    cinema: {
      sizeClass: "h-[214px] w-[214px] sm:h-[260px] sm:w-[260px]",
      offsetClass: "lg:mt-16",
      bobClass: "bob-b",
      delay: "0.9s",
    },
    plants: {
      sizeClass: "h-[212px] w-[212px] sm:h-[255px] sm:w-[255px]",
      offsetClass: "lg:mt-8",
      bobClass: "bob-a",
      delay: "1.7s",
    },
    sports: {
      sizeClass: "h-[206px] w-[206px] sm:h-[245px] sm:w-[245px]",
      offsetClass: "lg:mt-4",
      bobClass: "bob-b",
      delay: "0.4s",
    },
    connect: {
      sizeClass: "h-[214px] w-[214px] sm:h-[262px] sm:w-[262px]",
      offsetClass: "lg:-mt-6",
      bobClass: "bob-a",
      delay: "1.3s",
    },
    analyst: {
      sizeClass: "h-[212px] w-[212px] sm:h-[258px] sm:w-[258px]",
      offsetClass: "lg:mt-10",
      bobClass: "bob-b",
      delay: "2.1s",
    },
  };

  const handlePopBubble = (key: ProjectKey) => {
    oceanAudio.playBubblePop();
    setPoppingKey(key);
    window.setTimeout(() => {
      setOpenedKey(key);
      setPoppingKey(null);
    }, 290);
  };

  // Keyboard navigation inside popped project chamber
  useEffect(() => {
    if (!openedKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedKey(null);
      if (e.key === "ArrowRight") {
        const idx = visibleKeys.indexOf(openedKey);
        const next = visibleKeys[(idx + 1) % visibleKeys.length];
        oceanAudio.playPearlChime();
        setOpenedKey(next);
      }
      if (e.key === "ArrowLeft") {
        const idx = visibleKeys.indexOf(openedKey);
        const prev = visibleKeys[(idx - 1 + visibleKeys.length) % visibleKeys.length];
        oceanAudio.playPearlChime();
        setOpenedKey(prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openedKey, visibleKeys]);

  const openedIndex = openedKey ? projectKeys.indexOf(openedKey) : -1;
  const openedProject = openedIndex >= 0 ? t.projects[openedIndex] : null;
  const openedMeta = openedKey ? projectMeta[openedKey] : null;

  return (
    <OceanChamber id="projects" imageSrc={aquariumAssets.coralGallery} theme={theme} intensity="medium">
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-28">
        {/* Clean Floating Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-medium">
            <Compass size={13} />
            {t.selectedZone}
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            {isVi ? "Bong bóng nước" : "Floating bubbles of"}{" "}
            <span className="aqua-headline italic">{isVi ? "dự án sống động." : "living projects."}</span>
          </h2>
          <p className="muted mx-auto mt-3.5 max-w-xl text-sm leading-relaxed sm:text-base">
            {isVi
              ? "Mỗi dự án lơ lửng trong một bong bóng nước lớn — chạm vào bất kỳ bong bóng nào để làm vỡ và khám phá toàn bộ câu chuyện bên trong."
              : "Each project floats inside a translucent water bubble — click any bubble to pop it open and explore its full story."}
          </p>
        </motion.div>

        {/* Streamlined Floating Skill & Filter Pills (open water, zero heavy card box) */}
        <div className="mt-9 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {filters.map((f) => {
              const isActive = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  data-ocean-sfx="custom"
                  onClick={() => {
                    oceanAudio.playPearlChime();
                    setFilter(f.key as typeof filter);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-md transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8] text-[#03202e] shadow-[0_6px_22px_rgba(45,212,191,0.4)]"
                      : "aqua-pill muted hover:text-[var(--text)]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 text-[11px] font-medium text-[var(--accent-text)]">
              <Waves size={12} />
              {isVi ? "Soi kỹ năng:" : "Skill highlight:"}
            </span>
            {skillMatrixButtons.map((item) => {
              const isSelected = activeSkill && doesSkillMatch(activeSkill, [item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  data-ocean-sfx="custom"
                  onClick={() => {
                    oceanAudio.playPearlChime();
                    onToggleSkill(item.key);
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition-all ${
                    isSelected
                      ? "bg-[#2dd4bf] text-[#03202e] shadow-[0_0_18px_rgba(45,212,191,0.65)] scale-105 font-bold"
                      : "aqua-pill muted hover:text-[var(--text)] hover:bg-[#2dd4bf]/15"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {activeSkill && (
              <button
                type="button"
                onClick={() => onToggleSkill(null)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-text)] hover:underline"
              >
                <X size={12} />
                {isVi ? "Bỏ lọc" : "Clear"}
              </button>
            )}
          </div>
        </div>

        {/* GIANT FLOATING WATER BUBBLE CONSTELLATION */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-12 sm:gap-x-12 lg:gap-x-14 lg:gap-y-10">
          {visibleKeys.map((key, idx) => {
            const origIdx = projectKeys.indexOf(key);
            const project = t.projects[origIdx];
            const meta = projectMeta[key];
            const spec = bubbleSpecs[key];
            const isMatched = activeSkill ? doesSkillMatch(activeSkill, meta.stack) : false;
            const isDimmed = activeSkill ? !isMatched : false;
            const isPopping = poppingKey === key;
            const isFlagship = key === "signsound";

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, scale: 0.82, y: 30 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex flex-col items-center ${spec.offsetClass}`}
              >
                {/* Buoyant floating wrapper */}
                <div
                  className={`relative ${spec.bobClass}`}
                  style={{ animationDelay: spec.delay }}
                >
                  {/* Orbiting tiny satellite bubbles for organic underwater life */}
                  <span className="pointer-events-none absolute -right-3 top-8 h-4 w-4 rounded-full border border-[#a5f3fc]/60 bg-white/15 shadow-[inset_1px_1px_4px_rgba(255,255,255,0.65)]" />
                  <span className="pointer-events-none absolute -left-2 bottom-12 h-2.5 w-2.5 rounded-full border border-[#99f6e4]/55 bg-[#5eead4]/20" />
                  {isFlagship && (
                    <span className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#5eead4]/30 animate-[spin_28s_linear_infinite]" />
                  )}

                  {/* Popping Burst Water Droplets */}
                  {isPopping && <PopBurstOverlay />}

                  {/* Interactive Giant Water Bubble */}
                  <motion.button
                    type="button"
                    data-ocean-sfx="custom"
                    onMouseEnter={() => oceanAudio.playBubbleHover()}
                    onClick={() => handlePopBubble(key)}
                    animate={
                      isPopping
                        ? { scale: 1.24, opacity: 0, filter: "blur(6px)" }
                        : { scale: isMatched ? 1.06 : 1, opacity: isDimmed ? 0.32 : 1, filter: "blur(0px)" }
                    }
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ duration: isPopping ? 0.28 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={`water-bubble group relative flex flex-col items-center justify-end overflow-hidden text-center cursor-pointer ${spec.sizeClass} ${
                      isMatched
                        ? "!border-[#5eead4] ring-4 ring-[#2dd4bf]/45 !shadow-[0_0_65px_rgba(45,212,191,0.58)]"
                        : ""
                    }`}
                  >
                    {/* Project Screenshot Submerged Inside the Bubble */}
                    <div className="absolute inset-[7px] overflow-hidden rounded-full">
                      <Image
                        src={media.projects[key]}
                        alt={project.name}
                        fill
                        sizes="(max-width: 768px) 280px, 340px"
                        className="object-cover transition duration-700 group-hover:scale-110"
                      />
                      {/* Spherical Water Curvature & Readability Shade */}
                      <div
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{
                          background:
                            "radial-gradient(circle at 32% 24%, rgba(165,243,252,0.12) 0%, rgba(3,28,48,0.22) 52%, rgba(2,18,34,0.88) 100%)",
                        }}
                      />
                    </div>

                    {/* Glossy 3D Bubble Reflection & Caustic Rim */}
                    <span className="bubble-gloss z-20" />
                    <span className="bubble-caustic-rim z-20" />

                    {/* Top Floating Status Pill inside Bubble */}
                    <div className="absolute top-5 z-20 flex items-center gap-1.5 rounded-full border border-white/25 bg-[#02192b]/65 px-3 py-0.5 text-[10px] font-semibold text-[#ccfbf1] backdrop-blur-md">
                      {isMatched ? (
                        <>
                          <Check size={11} className="text-[#2dd4bf]" strokeWidth={3} />
                          <span className="text-[#5eead4]">{activeSkill}</span>
                        </>
                      ) : isFlagship ? (
                        <>
                          <Sparkles size={11} className="text-[#5eead4]" />
                          <span>SURF 1st Prize</span>
                        </>
                      ) : key === "analyst" ? (
                        <>
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2dd4bf]" />
                          <span>Live Demo</span>
                        </>
                      ) : (
                        <span>{project.badge}</span>
                      )}
                    </div>

                    {/* Bottom Curved Water Caption inside Bubble */}
                    <div className="relative z-20 w-full px-6 pb-6 pt-10">
                      <h3 className="font-display text-xl font-semibold leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-2xl">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-[11px] font-medium text-[#99f6e4]/90 line-clamp-1">
                        {project.type}
                      </p>
                      <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#5eead4]/45 bg-[#042c44]/75 px-3 py-1 text-[10px] font-semibold text-[#ccfbf1] opacity-90 backdrop-blur-md transition group-hover:bg-[#2dd4bf] group-hover:text-[#03202e] group-hover:opacity-100">
                        <Droplets size={11} />
                        {isVi ? "Chạm để mở bong bóng" : "Pop bubble to explore"}
                      </span>
                    </div>
                  </motion.button>
                </div>

                {/* Subtle Stack Bubbles Floating Below Each Giant Bubble */}
                <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                  {meta.stack.slice(0, 3).map((tag) => {
                    const matchedTag = activeSkill && doesSkillMatch(activeSkill, [tag]);
                    return (
                      <button
                        key={tag}
                        type="button"
                        data-ocean-sfx="custom"
                        onClick={() => {
                          oceanAudio.playPearlChime();
                          onToggleSkill(tag);
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md transition ${
                          matchedTag
                            ? "bg-[#2dd4bf] text-[#03202e] font-bold shadow-[0_0_12px_rgba(45,212,191,0.75)]"
                            : "aqua-pill muted hover:text-[var(--text)]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* POPPED CRYSTAL WATER-PORTAL SHOWCASE MODAL */}
      <AnimatePresence>
        {openedKey && openedProject && openedMeta && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={openedProject.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenedKey(null)}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-[#010e1c]/82 p-4 backdrop-blur-xl sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.72, borderRadius: "50%" }}
              animate={{ opacity: 1, scale: 1, borderRadius: "2.25rem" }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="aqua-glass-strong relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border-[#5eead4]/40 p-5 shadow-[0_32px_100px_rgba(0,12,24,0.8),0_0_60px_rgba(45,212,191,0.22)] sm:p-8"
            >
              {/* Top Controls Bar */}
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="aqua-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold">
                    <Sparkles size={12} />
                    {openedProject.badge}
                  </span>
                  <span className="hidden rounded-full border border-[var(--border)] bg-[var(--soft)] px-3 py-1 font-mono text-[10px] text-[var(--muted)] sm:inline-block">
                    {isVi ? openedMeta.depthTag : openedMeta.depthTagEn}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const idx = visibleKeys.indexOf(openedKey);
                      const prev = visibleKeys[(idx - 1 + visibleKeys.length) % visibleKeys.length];
                      oceanAudio.playPearlChime();
                      setOpenedKey(prev);
                    }}
                    aria-label={isVi ? "Dự án trước" : "Previous project"}
                    className="aqua-control grid h-9 w-9 place-items-center rounded-full"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const idx = visibleKeys.indexOf(openedKey);
                      const next = visibleKeys[(idx + 1) % visibleKeys.length];
                      oceanAudio.playPearlChime();
                      setOpenedKey(next);
                    }}
                    aria-label={isVi ? "Dự án tiếp theo" : "Next project"}
                    className="aqua-control grid h-9 w-9 place-items-center rounded-full"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenedKey(null)}
                    aria-label={t.close}
                    className="aqua-control grid h-9 w-9 place-items-center rounded-full"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Unobstructed High-Res Project Viewport */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#7dd3fc]/30 bg-[#02192b]">
                <Image
                  src={media.projects[openedKey]}
                  alt={openedProject.name}
                  fill
                  sizes="(max-width: 1024px) 95vw, 900px"
                  className="object-cover"
                />
              </div>

              {/* Project Narrative & Links */}
              <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-start">
                <div>
                  <p className="accent text-xs font-semibold">{openedProject.type}</p>
                  <h3 className="font-display mt-1.5 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
                    {openedProject.name}
                  </h3>
                  <p className="muted mt-3 text-sm leading-relaxed sm:text-base">
                    {openedProject.description}
                  </p>

                  {openedKey === "signsound" && (
                    <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-[#5eead4]/25 bg-[#2dd4bf]/10 p-3.5 text-xs text-[var(--text)]">
                      <span className="flex items-center gap-2">
                        <Trophy size={14} className="text-[#5eead4]" />
                        {isVi
                          ? "Giải Nhất Cuộc thi Khởi nghiệp Đổi mới Sáng tạo SURF 2026"
                          : "First Prize Winner at SURF 2026 Innovation Startup Festival"}
                      </span>
                      <span className="flex items-center gap-2">
                        <Droplets size={14} className="text-[#38bdf8]" />
                        {isVi
                          ? "Kết hợp kính AR thông minh và nền tảng họp video AI hỗ trợ giao tiếp"
                          : "Combines AR Smart Glasses with AI-powered inclusive video conferencing"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--soft)] p-5">
                  <p className="text-xs font-semibold text-[var(--accent-text)]">
                    {isVi ? "Công nghệ sử dụng" : "Technology Stack"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {openedMeta.stack.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        data-ocean-sfx="custom"
                        onClick={() => {
                          oceanAudio.playPearlChime();
                          onToggleSkill(tech);
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          activeSkill && doesSkillMatch(activeSkill, [tech])
                            ? "bg-[#2dd4bf] text-[#03202e]"
                            : "aqua-pill hover:bg-[#2dd4bf]/15"
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>

                  {openedMeta.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2.5 border-t border-[var(--border)] pt-4">
                      {openedMeta.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                            link.kind === "demo" ? "aqua-cta" : "aqua-secondary"
                          }`}
                        >
                          {link.kind === "github" ? <Github size={14} /> : <ExternalLink size={14} />}
                          <span>{link.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </OceanChamber>
  );
}
