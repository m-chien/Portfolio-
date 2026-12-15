"use client";

import Image from "next/image";
import {
  Activity,
  Anchor,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  GitBranch,
  GitCommit,
  Github,
  GraduationCap,
  Layers,
  Maximize2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  aquariumAssets,
  copy,
  doesSkillMatch,
  media,
  type Language,
  type Theme,
} from "./aquarium-data";
import { oceanAudio } from "./OceanAudio";
import { OceanChamber } from "./OceanConnector";

/**
 * Chamber 02: Giant Kelp Cathedral & Depth-Line Milestone Ledger (#journey)
 * Framed by photorealistic foreground Pacific kelp fronds (kelpFrameFg) with true 3D scroll parallax.
 */
export function KelpPearlVoyage({
  language,
  theme,
  activeSkill,
  onToggleSkill,
}: {
  language: Language;
  theme: Theme;
  activeSkill?: string | null;
  onToggleSkill?: (skill: string) => void;
}) {
  const t = copy[language];
  const isVi = language === "vi";
  const isDark = theme === "dark";
  const [selectedIdx, setSelectedIdx] = useState(2);

  useEffect(() => {
    if (!activeSkill) return;
    const matchIdx = t.milestones.findIndex((m) => doesSkillMatch(activeSkill, m.tags));
    if (matchIdx >= 0) {
      setSelectedIdx(matchIdx);
    }
  }, [activeSkill, t.milestones]);

  const activeMilestone = t.milestones[selectedIdx] ?? t.milestones[0];

  const getIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <GraduationCap size={16} />;
      case 1:
        return <Trophy size={16} />;
      case 2:
        return <Sparkles size={16} />;
      default:
        return <Anchor size={16} />;
    }
  };

  return (
    <OceanChamber
      id="journey"
      imageSrc={aquariumAssets.kelpForest}
      foregroundSrc={aquariumAssets.kelpFrameFg}
      theme={theme}
      intensity="medium"
    >
      <div className="relative z-30 mx-auto max-w-5xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)]">
            {t.journeyZone}
          </p>
          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
            {t.journeyTitle} {t.journeyHighlight}
          </h2>
          <p className="muted mt-2.5 text-sm leading-relaxed">{t.journeyText}</p>
        </div>

        {/* Clean Architectural Depth Ledger + Observatory Reading Plaque */}
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.42fr_0.58fr] lg:gap-10">
          {/* Left: Vertical Hairline Depth Ticks */}
          <div className="relative flex flex-col border-l border-[var(--border)]">
            {t.milestones.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              const isMatched = activeSkill ? doesSkillMatch(activeSkill, item.tags) : false;

              return (
                <button
                  key={item.period}
                  type="button"
                  data-ocean-sfx="custom"
                  onClick={() => {
                    oceanAudio.playPearlChime();
                    setSelectedIdx(idx);
                  }}
                  className={`group relative flex items-start gap-3.5 border-b border-[var(--border)]/60 py-4 pl-5 pr-4 text-left transition-colors cursor-pointer last:border-b-0 ${
                    isSelected
                      ? isDark
                        ? "bg-[#052940]/70"
                        : "bg-white/75"
                      : "hover:bg-[var(--soft)]"
                  }`}
                >
                  {/* Crisp Active Vertical Depth Marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[2px] bottom-2 top-2 w-[3px] rounded-full transition-opacity ${
                      isSelected
                        ? "bg-[#6ee7d8] opacity-100"
                        : isMatched
                        ? "bg-[#38bdf8] opacity-75"
                        : "bg-transparent opacity-0"
                    }`}
                  />

                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors ${
                      isSelected
                        ? "border-[#6ee7d8]/70 bg-[#2dd4bf]/15 text-[var(--accent-text)]"
                        : "border-[var(--border)] text-[var(--muted)] group-hover:text-[var(--text)]"
                    }`}
                  >
                    {getIcon(idx)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className={isSelected ? "font-semibold text-[var(--accent-text)]" : "text-[var(--muted)]"}>
                        {item.period}
                      </span>
                      <span className="text-[10px] text-[var(--muted)] opacity-70">{item.depth}</span>
                    </div>
                    <p
                      className={`mt-1 text-sm font-semibold leading-snug ${
                        isSelected ? "text-[var(--text)]" : "text-[var(--muted)] group-hover:text-[var(--text)]"
                      }`}
                    >
                      {item.highlight}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Clean Museum Observatory Detail Panel */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-2xl border border-[var(--border)] p-6 sm:p-8 ${
                  isDark ? "bg-[#031b2c]/82" : "bg-white/85"
                }`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <span className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                    {activeMilestone.period} · {activeMilestone.depth}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-ocean-sfx="custom"
                      onClick={() => {
                        oceanAudio.playPearlChime();
                        setSelectedIdx((prev) => (prev - 1 + t.milestones.length) % t.milestones.length);
                      }}
                      aria-label={isVi ? "Mốc trước" : "Previous milestone"}
                      className="aqua-control grid h-8 w-8 place-items-center rounded-lg"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      data-ocean-sfx="custom"
                      onClick={() => {
                        oceanAudio.playPearlChime();
                        setSelectedIdx((prev) => (prev + 1) % t.milestones.length);
                      }}
                      aria-label={isVi ? "Mốc tiếp theo" : "Next milestone"}
                      className="aqua-control grid h-8 w-8 place-items-center rounded-lg"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <h3 className="font-display mt-5 text-2xl font-bold leading-snug text-[var(--text)] sm:text-[1.75rem]">
                  {activeMilestone.role}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--accent-text)]">{activeMilestone.organization}</p>
                <p className="muted mt-4 text-sm leading-relaxed sm:text-base">
                  {activeMilestone.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-5">
                  {activeMilestone.tags.map((tag) => {
                    const isTagMatched = activeSkill && doesSkillMatch(activeSkill, [tag]);
                    return (
                      <button
                        key={tag}
                        type="button"
                        data-ocean-sfx="custom"
                        onClick={() => {
                          oceanAudio.playPearlChime();
                          onToggleSkill?.(tag);
                        }}
                        className={`rounded-md border px-3 py-1 font-mono text-xs transition cursor-pointer ${
                          isTagMatched
                            ? "border-[#6ee7d8] bg-[#2dd4bf]/20 font-bold text-[var(--accent-text)]"
                            : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </OceanChamber>
  );
}

/**
 * Chamber 03: Deep-Water GitHub Telemetry & Code Rhythm (#activity)
 * Clean architectural metric bar, crisp 52-week bioluminescent contribution reef,
 * and readable horizontal stack ratio bars + pinned repositories.
 */
export function BioluminescentSonarReef({
  language,
  theme,
}: {
  language: Language;
  theme: Theme;
}) {
  const isVi = language === "vi";
  const isDark = theme === "dark";
  const t = copy[language];
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);

  const contributionWeeks = useMemo(() => {
    const weeks: { days: { date: string; count: number; level: number }[] }[] = [];
    const today = new Date(2026, 9, 30);

    let dayIndex = 0;
    for (let w = 51; w >= 0; w--) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const dateObj = new Date(today);
        dateObj.setDate(today.getDate() - (w * 7 + (6 - d)));
        const dateStr = dateObj.toLocaleDateString(isVi ? "vi-VN" : "en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        const seed = Math.sin(dayIndex * 12.9898 + w * 4.1414) * 43758.5453;
        const rand = seed - Math.floor(seed);

        let count = 0;
        let level = 0;
        const isSprint = (w >= 10 && w <= 25) || (w >= 32 && w <= 51);
        if (d === 0 && rand > 0.45) {
          count = rand > 0.7 ? Math.floor(rand * 5) + 1 : 0;
        } else if (isSprint) {
          if (rand > 0.82) {
            count = Math.floor(rand * 8) + 10;
            level = 4;
          } else if (rand > 0.5) {
            count = Math.floor(rand * 4) + 6;
            level = 3;
          } else if (rand > 0.18) {
            count = Math.floor(rand * 3) + 3;
            level = 2;
          } else {
            count = Math.floor(rand * 2) + 1;
            level = 1;
          }
        } else {
          if (rand > 0.88) {
            count = Math.floor(rand * 5) + 8;
            level = 3;
          } else if (rand > 0.6) {
            count = Math.floor(rand * 3) + 4;
            level = 2;
          } else if (rand > 0.25) {
            count = Math.floor(rand * 2) + 1;
            level = 1;
          } else {
            count = 0;
            level = 0;
          }
        }

        days.push({ date: dateStr, count, level });
        dayIndex++;
      }
      weeks.push({ days });
    }
    return weeks;
  }, [isVi]);

  const monthLabels = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

  const getPlanktonDot = (level: number) => {
    switch (level) {
      case 1:
        return "bg-[#0e7490]/55";
      case 2:
        return "bg-[#06b6d4]/75";
      case 3:
        return "bg-[#2dd4bf]";
      case 4:
        return "bg-[#ccfbf1] shadow-[0_0_8px_rgba(165,243,252,0.85)]";
      default:
        return isDark ? "bg-white/[0.08]" : "bg-[#0e7490]/[0.12]";
    }
  };

  const languages = [
    {
      name: "Java & Spring Boot",
      percent: 38.4,
      color: "#38bdf8",
      note: isVi ? "Backend, Security, JWT & WebSocket/STOMP" : "Backend, Security, JWT & WebSocket/STOMP",
    },
    {
      name: "TypeScript, Next.js & React",
      percent: 35.2,
      color: "#2dd4bf",
      note: isVi ? "Frontend, Tailwind CSS & Zustand" : "Frontend, Tailwind CSS & Zustand",
    },
    {
      name: "Python & AI / Data",
      percent: 15.8,
      color: "#67e8f9",
      note: isVi ? "Assistive AI, Cloudflare Workers AI & ML" : "Assistive AI, Cloudflare Workers AI & ML",
    },
    {
      name: "SQL Server, PostgreSQL & Redis",
      percent: 10.6,
      color: "#7dd3fc",
      note: isVi ? "ERD, Caching, MinIO & Docker" : "ERD, Caching, MinIO & Docker",
    },
  ];

  const featuredRepos = [
    {
      name: "TreeAffiliateWebsite",
      full: "m-chien/TreeAffiliateWebsite",
      href: "https://github.com/m-chien/TreeAffiliateWebsite",
      desc: isVi
        ? "Thương mại điện tử & affiliate: Next.js, Java Spring Boot, SQL Server."
        : "Full-stack affiliate platform: Next.js, Java Spring Boot & SQL Server.",
    },
    {
      name: "AI-Requirements-Analyst",
      full: "m-chien/AI-Requirements-Analyst",
      href: "https://github.com/m-chien/AI-Requirements-Analyst",
      demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
      desc: isVi
        ? "SaaS AI phân tích yêu cầu phần mềm với Cloudflare Workers AI, Zustand & Next.js."
        : "AI requirements SaaS with Cloudflare Workers AI, Zustand & Next.js.",
    },
    {
      name: "messenger-web",
      full: "m-chien/messenger-web",
      href: "https://github.com/m-chien/messenger-web",
      desc: isVi
        ? "Nhắn tin thời gian thực với Spring Boot, WebSocket/STOMP, JWT, Redis & MinIO."
        : "Real-time messaging with Spring Boot, WebSocket/STOMP, JWT, Redis & MinIO.",
    },
  ];

  const metrics = [
    { label: t.totalCommits, val: t.totalCommitsVal, icon: <GitCommit size={15} className="text-[var(--accent-text)]" /> },
    { label: t.currentStreak, val: t.currentStreakVal, icon: <Flame size={15} className="text-[var(--accent-text)]" /> },
    { label: t.peakVelocity, val: t.peakVelocityVal, icon: <Activity size={15} className="text-[var(--accent-text)]" /> },
    { label: t.shippingRate, val: t.shippingRateVal, icon: <Check size={15} strokeWidth={2.5} className="text-[var(--accent-text)]" /> },
  ];

  return (
    <OceanChamber id="activity" imageSrc={aquariumAssets.biolumReef} theme={theme} intensity="rich">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)]">
              {t.activityZone}
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
              {t.activityTitle} {t.activityHighlight}
            </h2>
            <p className="muted mt-2.5 text-sm leading-relaxed">{t.activityText}</p>
          </div>

          <a
            href="https://github.com/m-chien"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-text)] hover:underline"
          >
            <Github size={15} />
            <span>github.com/m-chien</span>
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Clean Architectural 4-Column Telemetry Strip (Zero Bouncing Cartoon Circles!) */}
        <div
          className={`mt-9 grid grid-cols-2 divide-y border sm:grid-cols-4 sm:divide-x sm:divide-y-0 rounded-2xl border-[var(--border)] divide-[var(--border)] ${
            isDark ? "bg-[#031b2c]/78" : "bg-white/82"
          }`}
        >
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col gap-1.5 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                {m.icon}
                <span>{m.label}</span>
              </div>
              <p className="font-display text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                {m.val}
              </p>
            </div>
          ))}
        </div>

        {/* Crisp 52-Week Bioluminescent Contribution Reef */}
        <div
          className={`mt-6 rounded-2xl border border-[var(--border)] p-5 sm:p-7 ${
            isDark ? "bg-[#031b2c]/78" : "bg-white/82"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-[var(--text)] sm:text-sm">
              {isVi ? "Nhịp độ đóng góp 52 tuần (@m-chien)" : "52-week contribution activity (@m-chien)"}
            </p>
            <span className="font-mono text-xs text-[var(--accent-text)]">
              {hoveredDay
                ? `${hoveredDay.count} commits · ${hoveredDay.date}`
                : isVi
                ? "Rê chuột lên từng ô để xem số commit"
                : "Hover any day to inspect commits"}
            </span>
          </div>

          <div className="mt-5 overflow-x-auto pb-1">
            <div className="min-w-[720px]">
              <div className="mb-2 flex justify-between pl-8 pr-2 font-mono text-[10px] text-[var(--muted)]">
                {monthLabels.map((m, idx) => (
                  <span key={idx}>{m}</span>
                ))}
              </div>
              <div className="flex gap-2">
                <div className="flex select-none flex-col justify-between py-0.5 pr-1 font-mono text-[9px] text-[var(--muted)]">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                </div>
                <div className="flex flex-1 gap-[4px]">
                  {contributionWeeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-1 flex-col gap-[4px]">
                      {week.days.map((day, dIdx) => (
                        <div
                          key={dIdx}
                          onMouseEnter={() => setHoveredDay({ date: day.date, count: day.count })}
                          onMouseLeave={() => setHoveredDay(null)}
                          className={`aspect-square w-full cursor-pointer rounded-[3px] transition-transform hover:scale-125 ${getPlanktonDot(
                            day.level
                          )}`}
                          title={`${day.count} commits on ${day.date}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Split: Clean Horizontal Stack Composition + Pinned GitHub Repos */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div
            className={`rounded-2xl border border-[var(--border)] p-6 ${
              isDark ? "bg-[#031b2c]/78" : "bg-white/82"
            }`}
          >
            <p className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-text)]">
              <Layers size={14} />
              <span>{t.languagesTitle}</span>
            </p>
            <div className="mt-5 space-y-4">
              {languages.map((l) => (
                <div key={l.name}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text)]">{l.name}</span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-text)]">
                      {l.percent}%
                    </span>
                  </div>
                  <p className="muted mt-0.5 text-[11px]">{l.note}</p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, l.percent * 2.1)}%`,
                        backgroundColor: l.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`flex flex-col divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] ${
              isDark ? "bg-[#031b2c]/78" : "bg-white/82"
            }`}
          >
            <div className="px-6 py-4">
              <p className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-text)]">
                <GitBranch size={14} />
                <span>{t.featuredRepos}</span>
              </p>
            </div>
            {featuredRepos.map((repo) => (
              <div
                key={repo.name}
                className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-[var(--soft)] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <a
                    href={repo.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text)] transition hover:text-[var(--accent-text)]"
                  >
                    <Github size={14} className="shrink-0 text-[var(--accent-text)]" />
                    <span className="truncate">{repo.name}</span>
                  </a>
                  <p className="muted mt-1 text-xs leading-relaxed">{repo.desc}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {repo.demoHref && (
                    <a
                      href={repo.demoHref}
                      target="_blank"
                      rel="noreferrer"
                      className="aqua-cta inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px]"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight size={12} />
                    </a>
                  )}
                  <a
                    href={repo.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={repo.full}
                    className="aqua-control grid h-8 w-8 place-items-center rounded-lg"
                  >
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </OceanChamber>
  );
}

/**
 * Chamber 04: Clean Submarine Portrait Story & Museum Photography Awards Wall (#about + #awards)
 * Eliminates irregular bouncing CSS blobs so real competition photography (SURF 2026, VTV3 Top 8,
 * Global Hackathon, Student Research) reads sharply, authentically, and prestigiously.
 */
export function ObservatoryAndPearlVault({
  language,
  theme,
  onSelectAward,
}: {
  language: Language;
  theme: Theme;
  onSelectAward: (index: number) => void;
}) {
  const t = copy[language];
  const isDark = theme === "dark";

  return (
    <section id="about" className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
      {/* Personal Story & Clean Portrait */}
      <div className="grid items-center gap-8 border-b border-[var(--border)] pb-16 md:grid-cols-[0.38fr_0.62fr] md:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65 }}
          className="mx-auto w-full max-w-[290px]"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#021422] shadow-2xl">
            <Image
              src={media.avatar}
              alt="Trần Minh Chiến"
              fill
              sizes="300px"
              className="object-cover object-[50%_22%]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#021322]/95 via-[#021322]/45 to-transparent px-5 pb-5 pt-14">
              <p className="font-display text-base font-bold text-white">{t.portraitLabel}</p>
              <p className="mt-0.5 text-xs text-[#bfe4f0]">{t.portraitNote}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65 }}
        >
          <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)]">
            {t.storyZone}
          </p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold leading-[1.18] text-[var(--text)] sm:text-5xl">
            {t.storyTitle} {t.storyHighlight}
          </h2>
          <p className="muted mt-4 max-w-xl text-sm leading-relaxed sm:text-base">{t.storyText}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {t.aboutTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[var(--border)] px-3 py-1 font-mono text-xs text-[var(--text)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Museum Photo Exhibition Wall (#awards) */}
      <div id="awards" className="pt-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)]">
              SURF 2026 · VTV3 Top 8 · Global Hackathon · CYE 2026
            </p>
            <h3 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
              {t.awardsTitle} {t.awardsHighlight}
            </h3>
          </div>
          <p className="muted text-xs">
            {language === "vi" ? "Chạm vào bất kỳ khung ảnh nào để phóng to" : "Click any exhibition frame to inspect"}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {media.competitions.map((image, index) => (
            <motion.button
              key={index}
              type="button"
              data-ocean-sfx="custom"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (index % 3) * 0.06 }}
              onClick={() => {
                oceanAudio.playPearlChime();
                onSelectAward(index);
              }}
              className={`gallery-card group relative overflow-hidden rounded-2xl border border-[var(--border)] text-left transition-all duration-300 hover:border-[var(--border-strong)] ${
                isDark ? "bg-[#031b2c]/78" : "bg-white/85"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#021422]">
                <Image
                  src={image}
                  alt={t.awards[index][0]}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={`object-cover ${
                    index === 1 ? "object-[50%_15%]" : "object-center"
                  } transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                />
                <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-[#021728]/70 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                  <Maximize2 size={13} />
                </span>
              </div>
              <div className="px-4 py-3.5">
                <p className="font-display text-sm font-bold text-[var(--text)] sm:text-base">
                  {t.awards[index][0]}
                </p>
                <p className="muted mt-0.5 text-xs">{t.awards[index][1]}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
