"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Maximize2,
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

/**
 * Warm, personal first-person diver's notes so each project reads like a real human engineer
 * sharing what they actually built — never stiff AI-generated card blurbs!
 */
const PERSONAL_NOTES: Record<Language, Record<ProjectKey, { depth: string; note: string; highlight: string }>> = {
  vi: {
    signsound: {
      depth: "-45m",
      highlight: "Giải Nhất SURF 2026 · CYE Junior Vietnam 2026",
      note: "Dự án mình đặt nhiều tâm huyết nhất — cùng đồng đội kết nối kính AR thông minh với phòng họp video AI để người khiếm thính có thể trò chuyện tự nhiên hơn.",
    },
    cinema: {
      depth: "-68m",
      highlight: "Sản phẩm web đặt vé trọn luồng",
      note: "Một rạp chiếu phim thu nhỏ trên web mình làm từ khâu chọn suất, chọn ghế đến quản lý — tập trung để người dùng thao tác nhanh và không bị rối mắt.",
    },
    plants: {
      depth: "-84m",
      highlight: "Dự án nhóm Full-stack",
      note: "Làm cùng team từ giao diện Next.js đến API Java Spring Boot và SQL Server — bài tập lớn giúp mình hiểu rõ cách phối hợp giữa frontend và backend thực tế.",
    },
    sports: {
      depth: "-102m",
      highlight: "Giao diện bán lẻ năng động",
      note: "Cửa hàng đồ thể thao responsive với nhịp điệu màu sắc khỏe khoắn, lọc sản phẩm nhanh và gọn gàng trên cả máy tính lẫn điện thoại.",
    },
    connect: {
      depth: "-118m",
      highlight: "Nhắn tin & gọi video thời gian thực",
      note: "Tự tay dựng hệ thống chat thời gian thực bằng Spring Boot, WebSocket/STOMP, xác thực JWT, caching Redis và lưu tệp đính kèm qua MinIO.",
    },
    analyst: {
      depth: "-135m",
      highlight: "SaaS AI · Đang chạy thực tế trên Vercel",
      note: "Ứng dụng SaaS tích hợp Cloudflare Workers AI giúp bóc tách tài liệu thô thành yêu cầu, User Stories và cảnh báo xung đột — quản lý luồng duyệt bằng Zustand.",
    },
  },
  en: {
    signsound: {
      depth: "-45m",
      highlight: "SURF 2026 First Prize · CYE Junior Vietnam 2026",
      note: "The project closest to my heart — built with my team to pair AR smart glasses with AI video meetings so deaf and hard-of-hearing people can converse naturally.",
    },
    cinema: {
      depth: "-68m",
      highlight: "End-to-end cinema booking flow",
      note: "A complete web cinema experience crafted from movie discovery and seat picking to reservation management, focused on effortless flow.",
    },
    plants: {
      depth: "-84m",
      highlight: "Full-stack team collaboration",
      note: "Built alongside teammates across Next.js frontend, Java Spring Boot APIs, and SQL Server — where I sharpened real full-stack teamwork.",
    },
    sports: {
      depth: "-102m",
      highlight: "Responsive retail storefront",
      note: "An energetic sports storefront designed around crisp navigation, quick discovery, and comfortable browsing on any screen size.",
    },
    connect: {
      depth: "-118m",
      highlight: "Real-time chat & video calls",
      note: "Engineered from scratch with Spring Boot, WebSocket/STOMP, JWT Access/Refresh auth, Redis token caching, and MinIO attachment storage.",
    },
    analyst: {
      depth: "-135m",
      highlight: "Live AI SaaS on Vercel",
      note: "A SaaS workspace integrating Cloudflare Workers AI to turn raw specs into structured requirements, user stories, and risk alerts with a Zustand review flow.",
    },
  },
};

/**
 * Chamber 01: Open-Water Diving Logbook & Living Ocean Viewport (#projects)
 * Zero card grid, zero boxy AI rectangles — projects live directly on open ocean water as a
 * tactile diving depth ledger paired with one luminous, gently shimmering underwater viewing window.
 */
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
  const isDark = theme === "dark";
  const [filter, setFilter] = useState<"all" | "ai" | "fullstack" | "product">("all");
  const [selectedKey, setSelectedKey] = useState<ProjectKey>("signsound");
  const [lightboxKey, setLightboxKey] = useState<ProjectKey | null>(null);

  const filters = projectFilters[language];
  const visibleKeys =
    filter === "all" ? [...projectKeys] : projectKeys.filter((k) => projectMeta[k].category === filter);

  // Keep selectedKey valid when switching category filters
  useEffect(() => {
    if (!visibleKeys.includes(selectedKey) && visibleKeys.length > 0) {
      setSelectedKey(visibleKeys[0]);
    }
  }, [visibleKeys, selectedKey]);

  // Automatically bring the first matching project into the live ocean viewport when a skill is clicked!
  useEffect(() => {
    if (!activeSkill) return;
    const match = visibleKeys.find((k) => doesSkillMatch(activeSkill, projectMeta[k].stack));
    if (match) {
      setSelectedKey(match);
    }
  }, [activeSkill, visibleKeys]);

  // Keyboard navigation in fullscreen inspection view
  useEffect(() => {
    if (!lightboxKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxKey(null);
      if (e.key === "ArrowRight") {
        const idx = visibleKeys.indexOf(lightboxKey);
        const next = visibleKeys[(idx + 1) % visibleKeys.length];
        oceanAudio.playPearlChime();
        setLightboxKey(next);
        setSelectedKey(next);
      }
      if (e.key === "ArrowLeft") {
        const idx = visibleKeys.indexOf(lightboxKey);
        const prev = visibleKeys[(idx - 1 + visibleKeys.length) % visibleKeys.length];
        oceanAudio.playPearlChime();
        setLightboxKey(prev);
        setSelectedKey(prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxKey, visibleKeys]);

  const activeOrigIdx = projectKeys.indexOf(selectedKey);
  const activeProject = t.projects[activeOrigIdx] ?? t.projects[0];
  const activeMeta = projectMeta[selectedKey];
  const activePersonal = PERSONAL_NOTES[language][selectedKey];
  const activeVisibleIdx = Math.max(0, visibleKeys.indexOf(selectedKey));
  const depthPercent =
    visibleKeys.length > 1 ? (activeVisibleIdx / (visibleKeys.length - 1)) * 100 : 0;

  const lightboxOrigIdx = lightboxKey ? projectKeys.indexOf(lightboxKey) : -1;
  const lightboxProject = lightboxOrigIdx >= 0 ? t.projects[lightboxOrigIdx] : null;
  const lightboxMeta = lightboxKey ? projectMeta[lightboxKey] : null;
  const lightboxPersonal = lightboxKey ? PERSONAL_NOTES[language][lightboxKey] : null;

  const selectProject = (key: ProjectKey, playSound = false) => {
    if (key !== selectedKey) {
      if (playSound) oceanAudio.playPearlChime();
      setSelectedKey(key);
    }
  };

  return (
    <OceanChamber id="projects" imageSrc={aquariumAssets.coralGallery} theme={theme} intensity="medium">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-7 sm:py-24 lg:px-10 lg:py-28">
        {/* Quiet, Human Editorial Header Floating Directly on Open Water */}
        <div className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)]">
              {isVi ? "-45m đến -135m · Nhật ký lặn dự án" : "-45m to -135m · Diving Project Logbook"}
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
              {isVi ? "Những sản phẩm mình đã làm." : "Things I’ve built."}
            </h2>
            <p className="muted mt-2.5 text-sm leading-relaxed">
              {isVi
                ? "Lướt qua từng độ sâu bên trái để nhìn vào cửa sổ nước bên phải — chạm để phóng to giao diện thực tế."
                : "Glide down each depth entry to shift the underwater viewing window — click the frame to inspect full-screen."}
            </p>
          </div>

          {/* Simple Text Category Tabs (No Pill Clutter) */}
          <div className="flex flex-wrap items-center gap-5">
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
                  className={`relative pb-1.5 text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? "text-[var(--text)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {f.label}
                  {isActive && (
                    <motion.span
                      layoutId="tideCategoryUnderline"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--accent-text)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Skill Filter Notice (Only Appears When Filtering from #skills or a Tag!) */}
        {activeSkill && (
          <div className="mb-6 flex flex-wrap items-center gap-3 text-xs">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-text)] pulse-biolum" />
            <span className="text-[var(--muted)]">
              {isVi ? "Đang làm nổi bật dự án dùng" : "Highlighting projects built with"}{" "}
              <strong className="font-semibold text-[var(--accent-text)]">{activeSkill}</strong>
            </span>
            <button
              type="button"
              onClick={() => onToggleSkill(null)}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-text)] underline-offset-4 hover:underline"
            >
              <X size={12} />
              <span>{isVi ? "Hiện tất cả" : "Show all"}</span>
            </button>
          </div>
        )}

        {/* === MAIN OPEN-WATER SPLIT STAGE (ZERO CARD GRID!) === */}
        <div className="grid items-start gap-10 lg:grid-cols-[0.46fr_0.54fr] lg:gap-14">
          {/* LEFT: FRAMELESS DIVING DEPTH LEDGER (Sits directly on open water so turtle & manta stay visible!) */}
          <div className="relative pl-5 sm:pl-6">
            {/* Delicate Vertical Diving Depth Line with Live Floating Buoy Marker */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-0 top-4 w-px bg-gradient-to-b from-[var(--accent-text)]/50 via-[var(--accent-text)]/15 to-transparent"
            >
              <span
                className="absolute -left-[3.5px] h-2 w-2 rounded-full bg-[var(--accent-text)] transition-all duration-500 ease-out"
                style={{ top: `calc(${depthPercent}% - 4px)` }}
              />
            </div>

            <div className="divide-y divide-[var(--border)]/70">
              {visibleKeys.map((key, idx) => {
                const origIdx = projectKeys.indexOf(key);
                const project = t.projects[origIdx];
                const meta = projectMeta[key];
                const personal = PERSONAL_NOTES[language][key];
                const isSelected = key === selectedKey;
                const isSkillMatched = activeSkill ? doesSkillMatch(activeSkill, meta.stack) : false;
                const isDimmed = Boolean(activeSkill && !isSkillMatched);

                return (
                  <div
                    key={key}
                    onMouseEnter={() => selectProject(key, false)}
                    className={`transition-opacity duration-300 ${isDimmed ? "opacity-35" : "opacity-100"}`}
                  >
                    <button
                      type="button"
                      data-ocean-sfx="custom"
                      onClick={() => selectProject(key, true)}
                      className="group flex w-full items-baseline justify-between gap-4 py-4 text-left cursor-pointer sm:py-5"
                    >
                      <div className="flex min-w-0 items-baseline gap-3.5 sm:gap-4">
                        <span
                          className={`w-11 shrink-0 font-mono text-[11px] transition-colors ${
                            isSelected
                              ? "font-semibold text-[var(--accent-text)]"
                              : "text-[var(--muted)] opacity-65 group-hover:opacity-100"
                          }`}
                        >
                          {personal.depth}
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`font-display truncate text-xl tracking-tight transition-all duration-300 sm:text-2xl ${
                              isSelected
                                ? "translate-x-1 font-bold text-[var(--text)]"
                                : "font-medium text-[var(--text)]/70 group-hover:translate-x-1 group-hover:text-[var(--text)]"
                            }`}
                          >
                            {project.name}
                          </h3>
                          <p
                            className={`mt-0.5 text-xs transition-colors ${
                              isSelected
                                ? "text-[var(--accent-text)]"
                                : "text-[var(--muted)] opacity-70"
                            }`}
                          >
                            {personal.highlight}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 font-mono text-[11px] transition-all ${
                          isSelected
                            ? "text-[var(--accent-text)] opacity-100"
                            : isSkillMatched
                            ? "text-[#6ee7d8] opacity-90"
                            : "text-[var(--muted)] opacity-40 group-hover:opacity-85"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </button>

                    {/* Warm Human Note Expands Naturally Right Under the Active Depth Entry */}
                    <AnimatePresence initial={false}>
                      {isSelected && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 pl-[3.6rem] pr-2 sm:pl-[3.85rem]">
                            <p className="text-sm leading-relaxed text-[var(--muted)]">
                              {personal.note}
                            </p>

                            {/* Mobile Inline Preview Image so Phone Users See It Immediately Right Under the Note! */}
                            <button
                              type="button"
                              data-ocean-sfx="custom"
                              onClick={() => {
                                oceanAudio.playPearlChime();
                                setLightboxKey(key);
                              }}
                              className="relative mt-4 block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#021422] lg:hidden"
                            >
                              <Image
                                src={media.projects[key]}
                                alt={project.name}
                                fill
                                sizes="92vw"
                                className="object-cover"
                              />
                              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#021728]/80 px-2.5 py-1 font-mono text-[10px] text-white">
                                <Maximize2 size={10} />
                                {isVi ? "Phóng to" : "Expand"}
                              </span>
                            </button>

                            {/* Quiet Inline Tech Mentions & Direct Links */}
                            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                              {meta.stack.map((tech, tIdx) => {
                                const matchedTag = activeSkill && doesSkillMatch(activeSkill, [tech]);
                                return (
                                  <button
                                    key={tech}
                                    type="button"
                                    data-ocean-sfx="custom"
                                    onClick={() => {
                                      oceanAudio.playPearlChime();
                                      onToggleSkill(tech);
                                    }}
                                    className={`font-mono text-[11px] transition cursor-pointer ${
                                      matchedTag
                                        ? "font-bold text-[var(--accent-text)] underline underline-offset-4"
                                        : "text-[var(--muted)] hover:text-[var(--text)]"
                                    }`}
                                  >
                                    {tech}
                                    {tIdx < meta.stack.length - 1 ? " ·" : ""}
                                  </button>
                                );
                              })}
                            </div>

                            {meta.links.length > 0 && (
                              <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs font-semibold">
                                {meta.links.map((link) => (
                                  <a
                                    key={link.href}
                                    href={link.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[var(--accent-text)] transition hover:underline underline-offset-4"
                                  >
                                    {link.kind === "github" ? <Github size={13} /> : <ExternalLink size={13} />}
                                    <span>{link.label}</span>
                                    <ArrowUpRight size={12} />
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT (Desktop Sticky): ONE LIVING UNDERWATER VIEWING WINDOW FLOATING DIRECTLY IN THE OCEAN */}
          <div className="hidden lg:sticky lg:top-28 lg:block">
            <div className="relative">
              {/* Soft Deep-Water Specular Glow Behind Window (Blends Naturally Into Ocean!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] opacity-45 blur-3xl"
                style={{
                  background: isDark
                    ? "radial-gradient(circle at 45% 40%, rgba(167,213,207,0.13), rgba(112,151,160,0.05) 55%, transparent 78%)"
                    : "radial-gradient(circle at 45% 40%, rgba(79,137,146,0.12), transparent 72%)",
                }}
              />

              {/* Sculpted Curved Ocean Viewing Pane (NO heavy SaaS dark wrapper card!) */}
              <button
                type="button"
                data-ocean-sfx="custom"
                onClick={() => {
                  oceanAudio.playPearlChime();
                  setLightboxKey(selectedKey);
                }}
                className="exhibit-tank group relative block aspect-[16/11] w-full overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[#0a202a] shadow-[0_18px_44px_rgba(1,14,20,0.34)] cursor-pointer text-left"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedKey}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={media.projects[selectedKey]}
                      alt={activeProject.name}
                      fill
                      sizes="52vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Gentle Animated Underwater Caustic Light Sheen Across Upper Acrylic Glass */}
                <div
                  aria-hidden="true"
                  className="ocean-caustic-sheen pointer-events-none absolute -left-1/4 -top-1/3 h-2/3 w-[140%]"
                  style={{
                    background:
                      "linear-gradient(115deg, transparent 22%, rgba(218,235,233,0.08) 46%, rgba(167,213,207,0.04) 56%, transparent 78%)",
                  }}
                />

                {/* Subtle Bottom Ocean Vignette for Floating Depth Stamp */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#021424]/85 via-[#021424]/25 to-transparent"
                />

                {/* Minimal Floating Waterline Caption Inside Glass Edge */}
                <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10.5px] tracking-wider text-[#b6d9d3]">
                      {activePersonal.depth} · {isVi ? activeMeta.depthTag.split("·")[1]?.trim() : activeMeta.depthTagEn.split("·")[1]?.trim()}
                    </p>
                    <p className="font-display text-lg font-bold text-white drop-shadow">
                      {activeProject.name}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#102b35]/85 px-3 py-1 font-mono text-[10.5px] text-white transition group-hover:border-[var(--border-strong)] group-hover:text-[#dcebea]">
                    <Maximize2 size={11} />
                    <span>{isVi ? "Xem toàn cảnh" : "Full view"}</span>
                  </span>
                </div>
              </button>

              {/* Subtle Quick Prev/Next Diving Stepper Floating Cleanly Below Window */}
              <div className="mt-4 flex items-center justify-between px-1">
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  0{activeVisibleIdx + 1} / 0{visibleKeys.length} · {activeProject.type}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const prev = visibleKeys[(activeVisibleIdx - 1 + visibleKeys.length) % visibleKeys.length];
                      selectProject(prev, true);
                    }}
                    aria-label={isVi ? "Dự án trước" : "Previous project"}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const next = visibleKeys[(activeVisibleIdx + 1) % visibleKeys.length];
                      selectProject(next, true);
                    }}
                    aria-label={isVi ? "Dự án tiếp theo" : "Next project"}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-SCREEN UNDERWATER INSPECTION VIEW */}
      <AnimatePresence>
        {lightboxKey && lightboxProject && lightboxMeta && lightboxPersonal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxProject.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxKey(null)}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-[#010d19]/88 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[1.75rem] border border-white/15 p-5 shadow-2xl sm:p-8 ${
                isDark ? "bg-[#031a2b]/96 text-white" : "bg-[#f4fcff]/98 text-[#062838]"
              }`}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="font-semibold text-[var(--accent-text)]">{lightboxPersonal.depth}</span>
                  <span className="opacity-45">/</span>
                  <span className="text-[var(--muted)]">{lightboxPersonal.highlight}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const idx = visibleKeys.indexOf(lightboxKey);
                      const prev = visibleKeys[(idx - 1 + visibleKeys.length) % visibleKeys.length];
                      oceanAudio.playPearlChime();
                      setLightboxKey(prev);
                      setSelectedKey(prev);
                    }}
                    aria-label={isVi ? "Dự án trước" : "Previous project"}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      const idx = visibleKeys.indexOf(lightboxKey);
                      const next = visibleKeys[(idx + 1) % visibleKeys.length];
                      oceanAudio.playPearlChime();
                      setLightboxKey(next);
                      setSelectedKey(next);
                    }}
                    aria-label={isVi ? "Dự án tiếp theo" : "Next project"}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                  >
                    <ChevronRight size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxKey(null)}
                    aria-label={t.close}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#021422]">
                <Image
                  src={media.projects[lightboxKey]}
                  alt={lightboxProject.name}
                  fill
                  sizes="(max-width: 1024px) 95vw, 960px"
                  className="object-cover"
                />
              </div>

              <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h3 className="font-display text-2xl font-bold text-[var(--text)] sm:text-3xl">
                    {lightboxProject.name}
                  </h3>
                  <p className="muted mt-2 text-sm leading-relaxed sm:text-base">
                    {lightboxPersonal.note}
                  </p>
                  <p className="mt-3 font-mono text-xs text-[var(--accent-text)]">
                    {lightboxMeta.stack.join(" · ")}
                  </p>
                </div>

                {lightboxMeta.links.length > 0 && (
                  <div className="flex shrink-0 flex-wrap gap-2.5">
                    {lightboxMeta.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                          link.kind === "demo" ? "aqua-cta" : "aqua-control"
                        }`}
                      >
                        {link.kind === "github" ? <Github size={14} /> : <ExternalLink size={14} />}
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </OceanChamber>
  );
}
