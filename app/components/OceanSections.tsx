"use client";

import Image from "next/image";
import {
  Activity,
  Anchor,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  GitBranch,
  GitCommit,
  Github,
  GraduationCap,
  Layers,
  Maximize2,
  Sparkles,
  Trophy,
  Waves,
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
 * Chamber 02: Kelp Cathedral & Interactive Depth-Pearl Voyage (#journey)
 * Replaces flat vertical card stacks with a winding current of clickable glowing depth pearls
 * feeding a fluid organic water-droplet observation chamber.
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
  const [selectedIdx, setSelectedIdx] = useState(2); // Start highlighting SURF 2026 / recent milestone or 0

  // Automatically jump to matching milestone when user activates a Skill Matrix filter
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
        return <GraduationCap size={18} />;
      case 1:
        return <Trophy size={18} />;
      case 2:
        return <Sparkles size={18} />;
      default:
        return <Anchor size={18} />;
    }
  };

  return (
    <OceanChamber id="journey" imageSrc={aquariumAssets.kelpForest} theme={theme} intensity="medium">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-medium">
            <Waves size={13} />
            {t.journeyZone}
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            {t.journeyTitle} <span className="aqua-headline italic">{t.journeyHighlight}</span>
          </h2>
          <p className="muted mx-auto mt-3.5 max-w-xl text-sm leading-relaxed">{t.journeyText}</p>
        </motion.div>

        {/* Interactive Winding Current & Pearl Buoys + Fluid Observation Chamber */}
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[0.44fr_0.56fr] lg:gap-12">
          {/* Left: Organic Sinuous Pearl Buoy Chain */}
          <div className="relative flex flex-col gap-4">
            {/* Winding Vertical Water Stream behind pearls */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 420"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-8 left-7 top-8 hidden h-[calc(100%-4rem)] w-12 sm:block"
              fill="none"
            >
              <path
                d="M 24 0 C 56 85, -4 170, 26 245 C 54 320, 4 375, 24 420"
                stroke="url(#pearlStream)"
                strokeWidth="2.2"
                strokeDasharray="6 7"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="pearlStream" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#5eead4" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
                </linearGradient>
              </defs>
            </svg>

            {t.milestones.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              const isMatched = activeSkill ? doesSkillMatch(activeSkill, item.tags) : false;
              const waveIndent = idx % 2 === 1 ? "sm:ml-7" : "sm:ml-0";

              return (
                <button
                  key={item.period}
                  type="button"
                  data-ocean-sfx="custom"
                  onClick={() => {
                    oceanAudio.playPearlChime();
                    setSelectedIdx(idx);
                  }}
                  className={`group relative flex items-center gap-4 rounded-full p-2.5 pr-6 text-left backdrop-blur-md transition-all duration-300 cursor-pointer ${waveIndent} ${
                    isSelected
                      ? "border border-[#5eead4]/70 bg-[#053552]/80 shadow-[0_0_32px_rgba(45,212,191,0.34)] scale-[1.02]"
                      : isMatched
                      ? "border border-[#2dd4bf]/55 bg-[#042c44]/65 shadow-[0_0_24px_rgba(45,212,191,0.25)]"
                      : "aqua-glass hover:border-[var(--border-strong)] hover:bg-[#053552]/55"
                  }`}
                >
                  {/* Luminous Spherical Depth Pearl */}
                  <span
                    className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                      isSelected
                        ? "border-[#ccfbf1] bg-gradient-to-br from-[#5eead4] via-[#2dd4bf] to-[#0ea5e9] text-[#03202e] shadow-[0_0_22px_rgba(94,234,212,0.85)]"
                        : "border-[#7dd3fc]/40 bg-[var(--surface-strong)] text-[var(--accent-text)] group-hover:scale-105"
                    }`}
                  >
                    {getIcon(idx)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--accent-text)]">
                        {item.period}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--accent-aqua)] opacity-85">
                        {item.depth}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 truncate text-sm font-semibold ${
                        isSelected ? "text-white" : "text-[var(--text)]"
                      }`}
                    >
                      {item.highlight}
                    </p>
                  </div>

                  {isSelected && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#5eead4] pulse-biolum" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Fluid Organic Water-Lens Milestone Chamber */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedIdx}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.97 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="aqua-tank relative overflow-hidden rounded-[2.6rem_1.8rem_3rem_1.8rem] p-7 sm:p-10"
              >
                {/* Decorative top glossy bubble sheen */}
                <span className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#2dd4bf]/16 blur-3xl" />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-semibold">
                      <Droplets size={12} />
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
                        className="aqua-control grid h-8 w-8 place-items-center rounded-full"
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
                        className="aqua-control grid h-8 w-8 place-items-center rounded-full"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display mt-5 text-2xl font-semibold leading-snug text-[var(--text)] sm:text-3xl">
                    {activeMilestone.role}
                  </h3>
                  <p className="accent mt-1.5 text-xs font-medium">{activeMilestone.organization}</p>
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
                          className={`rounded-full px-3.5 py-1 text-xs font-medium cursor-pointer transition-all ${
                            isTagMatched
                              ? "bg-[#2dd4bf] text-[#03202e] font-bold shadow-[0_0_14px_rgba(45,212,191,0.75)]"
                              : "aqua-pill hover:bg-[#2dd4bf]/15"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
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
 * Chamber 03: Bioluminescent Sonar Reef (#activity)
 * Features floating organic Jelly-Orb KPIs, circular glowing Plankton Contribution Reef,
 * and Concentric Submarine Sonar Radar Rings for stack languages.
 */
export function BioluminescentSonarReef({
  language,
  theme,
}: {
  language: Language;
  theme: Theme;
}) {
  const isVi = language === "vi";
  const t = copy[language];
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);
  const [activeLangIdx, setActiveLangIdx] = useState<number>(0);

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

  // Circular bioluminescent plankton polyp styling
  const getPlanktonDot = (level: number) => {
    switch (level) {
      case 1:
        return "bg-[#0e7490]/50";
      case 2:
        return "bg-[#06b6d4]/75";
      case 3:
        return "bg-[#2dd4bf] shadow-[0_0_8px_rgba(45,212,191,0.75)]";
      case 4:
        return "bg-[#ccfbf1] shadow-[0_0_12px_rgba(165,243,252,0.95)] scale-110";
      default:
        return "bg-[#38bdf8]/[0.15]";
    }
  };

  const languages = [
    {
      name: "Java & Spring",
      percent: 38.4,
      color: "#0ea5e9",
      radius: 92,
      note: isVi ? "Backend & Hệ thống phân tán" : "Backend & Distributed Logic",
    },
    {
      name: "Next.js & React",
      percent: 35.2,
      color: "#2dd4bf",
      radius: 72,
      note: isVi ? "Frontend & Giao diện tương tác" : "Interactive Product UI",
    },
    {
      name: "Python & AI",
      percent: 15.8,
      color: "#67e8f9",
      radius: 52,
      note: isVi ? "Assistive AI & Computer Vision" : "Assistive AI & Computer Vision",
    },
    {
      name: "SQL & Databases",
      percent: 10.6,
      color: "#14b8a6",
      radius: 33,
      note: isVi ? "SQL Server & PostgreSQL" : "SQL Server & PostgreSQL",
    },
  ];

  const featuredRepos = [
    {
      name: "TreeAffiliateWebsite",
      full: "m-chien/TreeAffiliateWebsite",
      href: "https://github.com/m-chien/TreeAffiliateWebsite",
      desc: isVi
        ? "Thương mại điện tử & affiliate: Next.js, Java Spring, SQL Server."
        : "Full-stack affiliate platform: Next.js, Java Spring & SQL Server.",
    },
    {
      name: "AI-Requirements-Analyst",
      full: "m-chien/AI-Requirements-Analyst",
      href: "https://github.com/m-chien/AI-Requirements-Analyst",
      demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
      desc: isVi
        ? "Workspace AI phân tích yêu cầu phần mềm, sinh câu hỏi & schema."
        : "AI requirements workspace with smart clarifications & schema tracking.",
    },
    {
      name: "messenger-web",
      full: "m-chien/messenger-web",
      href: "https://github.com/m-chien/messenger-web",
      desc: isVi
        ? "Nhắn tin & gọi video thời gian thực độ trễ thấp (WebSockets & Java)."
        : "Low-latency real-time messaging & video calls (WebSockets & Java).",
    },
  ];

  const orbs = [
    { label: t.totalCommits, val: t.totalCommitsVal, icon: <GitCommit size={16} className="text-[#2dd4bf]" />, bob: "bob-a", delay: "0s" },
    { label: t.currentStreak, val: t.currentStreakVal, icon: <Flame size={16} className="text-[#67e8f9]" />, bob: "bob-b", delay: "0.7s" },
    { label: t.peakVelocity, val: t.peakVelocityVal, icon: <Activity size={16} className="text-[#38bdf8]" />, bob: "bob-a", delay: "1.4s" },
    { label: t.shippingRate, val: t.shippingRateVal, icon: <Check size={16} strokeWidth={3} className="text-[#5eead4]" />, bob: "bob-b", delay: "2.0s" },
  ];

  return (
    <OceanChamber id="activity" imageSrc={aquariumAssets.biolumReef} theme={theme} intensity="rich">
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-medium">
            <Activity size={13} />
            {t.activityZone}
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            {t.activityTitle} <span className="aqua-headline italic">{t.activityHighlight}</span>
          </h2>
          <p className="muted mx-auto mt-3.5 max-w-xl text-sm leading-relaxed">{t.activityText}</p>
        </motion.div>

        {/* 4 Floating Bioluminescent Jelly-Orbs (Balanced 2x2 on phones, staggered row on sm+!) */}
        <div className="mx-auto mt-10 grid max-w-xs grid-cols-2 place-items-center gap-4 sm:mt-12 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-8">
          {orbs.map((o, idx) => (
            <div
              key={o.label}
              className={`jelly-orb flex h-[132px] w-[132px] flex-col items-center justify-center p-3 text-center sm:h-40 sm:w-40 sm:p-4 ${o.bob} ${
                idx % 2 === 1 ? "sm:mt-6" : ""
              }`}
              style={{ animationDelay: o.delay }}
            >
              <span className="mb-1 sm:mb-1.5">{o.icon}</span>
              <p className="font-display text-xl font-bold text-[var(--text)] sm:text-3xl">{o.val}</p>
              <p className="muted mt-0.5 text-[10.5px] font-medium sm:mt-1 sm:text-[11px]">{o.label}</p>
            </div>
          ))}
        </div>

        {/* Circular Bioluminescent Plankton Contribution Reef (52 weeks) */}
        <div className="aqua-glass mt-10 rounded-3xl p-4 sm:mt-12 sm:rounded-[2.5rem] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2dd4bf] pulse-biolum" />
              <p className="text-xs font-semibold text-[var(--text)] sm:text-sm">
                {isVi ? "Rạn sinh vật phù du đóng góp 52 tuần (@m-chien)" : "52-week bioluminescent plankton reef (@m-chien)"}
              </p>
            </div>
            {hoveredDay ? (
              <span className="aqua-badge rounded-full px-3.5 py-1 font-mono text-xs font-semibold">
                {hoveredDay.count} commits · {hoveredDay.date}
              </span>
            ) : (
              <a
                href="https://github.com/m-chien"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-text)] hover:underline"
              >
                <Github size={14} />
                <span>github.com/m-chien</span>
                <ArrowUpRight size={13} />
              </a>
            )}
          </div>

          <div className="mt-5 overflow-x-auto pb-2">
            <div className="min-w-[740px]">
              <div className="mb-2 flex justify-between pl-8 pr-3 font-mono text-[10px] text-[var(--muted)]">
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
                          className={`aspect-square w-full cursor-pointer rounded-full transition-transform hover:scale-150 ${getPlanktonDot(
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

        {/* Bottom Split: Submarine Concentric Sonar Radar + Streamlined Submarine Capsule Repos */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Concentric Submarine Sonar Language Radar */}
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <div className="relative grid h-56 w-56 shrink-0 place-items-center">
              <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
                {/* Crosshair sonar guide lines */}
                <line x1="110" y1="10" x2="110" y2="210" stroke="rgba(125,211,252,0.14)" strokeWidth="1" />
                <line x1="10" y1="110" x2="210" y2="110" stroke="rgba(125,211,252,0.14)" strokeWidth="1" />
                {languages.map((l, idx) => {
                  const circ = 2 * Math.PI * l.radius;
                  // Visual scaled arc so each ring is clearly readable on the sonar dial
                  const visualPct = Math.min(0.88, (l.percent / 45) * 0.82);
                  const dashOffset = circ * (1 - visualPct);
                  const isActive = activeLangIdx === idx;
                  return (
                    <g key={l.name}>
                      <circle
                        cx="110"
                        cy="110"
                        r={l.radius}
                        fill="none"
                        stroke="rgba(125,211,252,0.12)"
                        strokeWidth={isActive ? 10 : 7}
                      />
                      <circle
                        cx="110"
                        cy="110"
                        r={l.radius}
                        fill="none"
                        stroke={l.color}
                        strokeWidth={isActive ? 10 : 7}
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={dashOffset}
                        className="cursor-pointer transition-all duration-500"
                        style={{
                          filter: isActive ? `drop-shadow(0 0 8px ${l.color})` : undefined,
                          opacity: isActive ? 1 : 0.72,
                        }}
                        onMouseEnter={() => setActiveLangIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>
              {/* Sonar Center Readout */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-lg font-bold text-[var(--text)]">
                  {languages[activeLangIdx].percent}%
                </span>
                <span className="text-[10px] font-medium text-[var(--accent-text)]">
                  {languages[activeLangIdx].name.split(" ")[0]}
                </span>
              </div>
            </div>

            <div className="w-full max-w-xs space-y-2.5">
              <p className="accent mb-2 flex items-center gap-2 text-xs font-semibold">
                <Layers size={14} />
                {t.languagesTitle}
              </p>
              {languages.map((l, idx) => {
                const isActive = activeLangIdx === idx;
                return (
                  <button
                    key={l.name}
                    type="button"
                    onMouseEnter={() => setActiveLangIdx(idx)}
                    onClick={() => setActiveLangIdx(idx)}
                    className={`flex w-full items-center justify-between rounded-full px-4 py-2 text-left transition-all ${
                      isActive
                        ? "border border-[#5eead4]/55 bg-[#053552]/75 shadow-[0_0_20px_rgba(45,212,191,0.22)]"
                        : "aqua-pill hover:bg-[#2dd4bf]/10"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                      <div>
                        <p className={`text-xs font-bold ${isActive ? "text-white" : "text-[var(--text)]"}`}>
                          {l.name}
                        </p>
                        <p className="muted text-[10px]">{l.note}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[var(--accent-text)]">{l.percent}%</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: 3 Streamlined Submarine Capsule Repository Pods */}
          <div className="space-y-3.5">
            <p className="accent flex items-center gap-2 text-xs font-semibold">
              <GitBranch size={14} />
              {t.featuredRepos}
            </p>
            {featuredRepos.map((repo) => (
              <div
                key={repo.name}
                className="aqua-glass group flex flex-col justify-between gap-3 rounded-[2rem] px-6 py-4 transition duration-300 hover:border-[#5eead4]/55 hover:-translate-y-0.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <a
                    href={repo.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text)] hover:text-[var(--accent-text)] transition"
                  >
                    <Github size={15} className="shrink-0 text-[var(--accent-text)]" />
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
                      className="aqua-cta inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px]"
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
                    className="aqua-control grid h-9 w-9 place-items-center rounded-full"
                  >
                    <ArrowUpRight size={15} />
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
 * Chamber 04: Open-Water Submarine Porthole Story & Sculpted Organic Pearl Trophy Vault (#about + #awards)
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

  // Organic varied underwater lens silhouettes for each of the 6 competition memories!
  const pearlFrames = [
    { shape: "rounded-[50%]", size: "h-[235px] w-[235px] sm:h-[310px] sm:w-[310px]", offset: "lg:mt-0", bob: "bob-a" },
    { shape: "rounded-[46%_54%_50%_50%/58%_42%_58%_42%]", size: "h-[245px] w-[220px] sm:h-[325px] sm:w-[285px]", offset: "lg:mt-12", bob: "bob-b" },
    { shape: "rounded-t-[110px] rounded-b-[36px] sm:rounded-t-[130px] sm:rounded-b-[40px]", size: "h-[225px] w-[205px] sm:h-[265px] sm:w-[240px]", offset: "lg:mt-4", bob: "bob-a" },
    { shape: "rounded-[50%]", size: "h-[220px] w-[220px] sm:h-[255px] sm:w-[255px]", offset: "lg:mt-14", bob: "bob-b" },
    { shape: "rounded-[36px_96px_36px_96px] sm:rounded-[40px_120px_40px_120px]", size: "h-[220px] w-[230px] sm:h-[255px] sm:w-[270px]", offset: "lg:mt-2", bob: "bob-a" },
    { shape: "rounded-t-[110px] rounded-b-[40px] sm:rounded-t-[130px] sm:rounded-b-[45px]", size: "h-[225px] w-[210px] sm:h-[265px] sm:w-[245px]", offset: "lg:mt-10", bob: "bob-b" },
  ];

  return (
    <section id="about" className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-28">
      {/* Open-Water Submarine Porthole & Personal Philosophy (NO outer heavy rectangle!) */}
      <div className="relative grid items-center gap-8 md:grid-cols-[0.44fr_0.56fr] md:gap-12 lg:gap-16">
        {isDark && (
          <img
            src={aquariumAssets.jellyfishSolo}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 select-none object-contain opacity-30 mix-blend-screen sm:h-96 sm:w-96"
          />
        )}

        {/* Circular Brass-Glass Submarine Porthole Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto flex flex-col items-center"
        >
          <div className="porthole-frame relative h-[240px] w-[240px] overflow-hidden p-2 sm:h-[330px] sm:w-[330px] sm:p-2.5">
            <div className="relative h-full w-full overflow-hidden rounded-full">
              <Image
                src={media.avatar}
                alt="Trần Minh Chiến"
                fill
                sizes="330px"
                className="object-cover object-[50%_24%]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#021629]/95 via-[#021629]/45 to-transparent px-4 pb-5 pt-14 text-center sm:px-6 sm:pb-6 sm:pt-16">
                <p className="font-display text-sm font-semibold text-white sm:text-base">{t.portraitLabel}</p>
                <p className="mt-0.5 text-[10.5px] text-[#99f6e4]/90 sm:text-[11px]">{t.portraitNote}</p>
              </div>
            </div>
            {/* Curved glass reflection crescent */}
            <span className="bubble-gloss" />
          </div>
        </motion.div>

        {/* Story Floating Cleanly in Open Ocean Water */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75 }}
          className="relative z-10 text-center md:text-left"
        >
          <span className="aqua-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-medium">
            <Droplets size={13} />
            {t.storyZone}
          </span>
          <h2 className="font-display mt-4 max-w-2xl text-2xl font-semibold leading-[1.16] text-[var(--text)] sm:mt-5 sm:text-5xl">
            {t.storyTitle} <span className="aqua-headline italic">{t.storyHighlight}</span>
          </h2>
          <p className="muted mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:mt-5 sm:text-base md:mx-0">{t.storyText}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 sm:mt-7 md:justify-start">
            {t.aboutTags.map((tag) => (
              <span key={tag} className="aqua-pill rounded-full px-4 py-1.5 text-xs font-medium backdrop-blur-md">
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Sculpted Organic Pearl & Porthole Trophy Constellation (#awards) */}
      <div id="awards" className="mt-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="aqua-badge inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-medium">
            <Trophy size={13} />
            SURF 2026 · VTV3 Top 8 · Global Hackathon
          </span>
          <h3 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
            {t.awardsTitle} <span className="aqua-headline italic">{t.awardsHighlight}</span>
          </h3>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-12 sm:gap-x-10">
          {media.competitions.map((image, index) => {
            const frame = pearlFrames[index];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 26, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.65, delay: (index % 3) * 0.08 }}
                className={`${frame.offset}`}
              >
                <div className={`${frame.bob}`} style={{ animationDelay: `${index * 0.55}s` }}>
                  <button
                    type="button"
                    data-ocean-sfx="custom"
                    onClick={() => {
                      oceanAudio.playPearlChime();
                      onSelectAward(index);
                    }}
                    className={`gallery-card group relative overflow-hidden border-2 border-[#7dd3fc]/35 bg-[#031d32] text-left shadow-[0_24px_65px_rgba(1,14,28,0.48),inset_0_1px_12px_rgba(186,230,253,0.3)] transition-all duration-500 hover:scale-[1.05] hover:border-[#5eead4] hover:shadow-[0_28px_75px_rgba(45,212,191,0.3)] ${frame.shape} ${frame.size}`}
                  >
                    <Image
                      src={image}
                      alt={t.awards[index][0]}
                      fill
                      sizes="(max-width: 768px) 280px, 320px"
                      className={`object-cover ${
                        index === 1 ? "object-[50%_15%]" : "object-center"
                      } transition duration-700 group-hover:scale-108`}
                    />
                    <div className="gallery-shade absolute inset-0" />
                    <span className="bubble-gloss" />

                    <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-6 pt-12 text-center">
                      <p className="font-display text-base font-semibold text-white drop-shadow">
                        {t.awards[index][0]}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#bae6fd]/90">{t.awards[index][1]}</p>
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#03243b]/70 px-2.5 py-0.5 text-[10px] font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                        <Maximize2 size={10} />
                        {language === "vi" ? "Phóng to" : "Inspect"}
                      </span>
                    </div>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
