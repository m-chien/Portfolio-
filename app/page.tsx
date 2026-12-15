"use client";

import Image from "next/image";
import {
  Activity,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Command,
  Copy,
  Cpu,
  FileDown,
  Github,
  GraduationCap,
  Languages,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  Trees,
  Trophy,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  aquariumAssets,
  copy,
  media,
  oceanZones,
  type Language,
  type Theme,
} from "./components/aquarium-data";
import { AquariumCursor } from "./components/AquariumCursor";
import { AquariumIntro } from "./components/AquariumIntro";
import { AquariumWorld } from "./components/AquariumWorld";
import { BeachHero } from "./components/BeachHero";
import { FoliageTransition } from "./components/FoliageTransition";
import { forestAudio } from "./components/ForestAudio";
import { ForestRealm } from "./components/ForestRealm";
import { oceanAudio, useOceanSoundscape } from "./components/OceanAudio";
import { CurrentBridge, DepthCompass } from "./components/OceanConnector";
import {
  BioluminescentSonarReef,
  KelpPearlVoyage,
  ObservatoryAndPearlVault,
} from "./components/OceanSections";
import { OceanSkillsReef } from "./components/OceanSkillsReef";
import { ProjectBubbles } from "./components/ProjectBubbles";

function useDeviceGyroscope() {
  const [gyro, setGyro] = useState<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const rawRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      return;
    }

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedGamma = Math.max(-45, Math.min(45, e.gamma));
      const clampedBeta = Math.max(-45, Math.min(45, e.beta - 45));
      rawRef.current = { x: clampedGamma / 45, y: clampedBeta / 45 };
    };

    let animId: number;
    let smoothX = 0;
    let smoothY = 0;

    const loop = () => {
      smoothX += (rawRef.current.x - smoothX) * 0.12;
      smoothY += (rawRef.current.y - smoothY) * 0.12;
      if (Math.abs(smoothX) > 0.005 || Math.abs(smoothY) > 0.005) {
        setGyro({ x: smoothX, y: smoothY, active: true });
      }
      animId = requestAnimationFrame(loop);
    };

    window.addEventListener("deviceorientation", handleOrientation);
    animId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation);
      cancelAnimationFrame(animId);
    };
  }, []);

  return gyro;
}

function IconButton({ label, children, onClick }: { label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="aqua-control grid h-9 w-9 place-items-center rounded-full transition hover:-translate-y-0.5"
    >
      {children}
    </button>
  );
}

function AquariumNav({
  language,
  setLanguage,
  theme,
  setTheme,
  soundEnabled,
  setSoundEnabled,
  onOpenCmd,
  onEnterForest,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onOpenCmd: () => void;
  onEnterForest: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [altitude, setAltitude] = useState(5);
  const t = copy[language];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const topEl = document.getElementById("top");
      const plungeRunway = topEl ? Math.max(1, topEl.offsetHeight - window.innerHeight) : window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      const breachScroll = plungeRunway * 0.46;
      if (y < breachScroll) {
        setAltitude(Math.max(1, Math.round(5 * (1 - y / breachScroll))));
      } else if (y < plungeRunway) {
        const diveP = (y - breachScroll) / Math.max(1, plungeRunway - breachScroll);
        setAltitude(-Math.round(diveP * 18));
      } else {
        const subP = Math.max(0, Math.min(1, (y - plungeRunway) / Math.max(1, max - plungeRunway)));
        setAltitude(-Math.round(18 + subP * 832));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isOnBeach = altitude > 0;
  const depthLabel =
    altitude > 0
      ? language === "vi"
        ? `Bờ biển +${altitude}m`
        : `Coast +${altitude}m`
      : language === "vi"
      ? `Độ sâu ${altitude}m`
      : `Depth ${altitude}m`;

  const links = [
    [t.nav[0], "#skills"],
    [t.nav[1], "#projects"],
    [t.nav[2], "#journey"],
    [t.nav[3], "#activity"],
    [t.nav[4], "#about"],
    [t.nav[5], "#contact"],
  ] as const;

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-3 py-2 backdrop-blur-xl transition-all duration-500 sm:px-5 ${
          isOnBeach
            ? "border border-[#063a54]/15 bg-white/70 text-[#062d44] shadow-[0_12px_36px_rgba(6,58,84,0.12)]"
            : "nav-glass text-[var(--text)]"
        }`}
      >
        <a href="#top" className="group flex items-center gap-2.5 text-sm font-semibold">
          <span
            className={`grid h-8 w-8 place-items-center rounded-full text-[11px] font-extrabold transition-all group-hover:scale-105 ${
              isOnBeach
                ? "bg-gradient-to-br from-[#fbbf24] via-[#f59e0b] to-[#0ea5e9] text-[#052436] shadow-sm"
                : "bg-gradient-to-br from-[#5eead4] via-[#2dd4bf] to-[#0ea5e9] text-[#03202e] shadow-[0_0_16px_rgba(45,212,191,0.45)]"
            }`}
          >
            TC
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[13.5px] font-semibold tracking-tight sm:text-[15px]">Minh Chiến</span>
            <span
              className={`mt-0.5 font-mono text-[9px] sm:text-[9.5px] ${
                isOnBeach ? "text-[#0c6b80]" : "text-[var(--accent-text)]"
              }`}
            >
              {depthLabel}
            </span>
          </div>
        </a>

        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className={`relative text-[13px] font-medium transition after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:rounded-full after:transition-all hover:after:w-full ${
                isOnBeach
                  ? "text-[#0c3f59]/80 hover:text-[#05263b] after:bg-[#0284c7]"
                  : "muted hover:text-[var(--text)] after:bg-[#2dd4bf]"
              }`}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Underwater & Coastal Soundscape Toggle */}
          <button
            type="button"
            data-ocean-sfx="custom"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) {
                oceanAudio.unlockAndStart(true);
                window.setTimeout(() => oceanAudio.playPearlChime(), 80);
              }
            }}
            aria-label={
              soundEnabled
                ? language === "vi"
                  ? "Tắt âm thanh biển"
                  : "Mute ocean sound"
                : language === "vi"
                ? "Bật âm thanh biển"
                : "Enable ocean sound"
            }
            className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition ${
              soundEnabled
                ? isOnBeach
                  ? "border border-[#0284c7]/30 bg-[#0284c7]/10 text-[#053b54]"
                  : "border border-[#5eead4]/55 bg-[#2dd4bf]/15 text-[var(--accent-text)] shadow-[0_0_14px_rgba(45,212,191,0.22)]"
                : isOnBeach
                ? "border border-[#063a54]/15 bg-white/50 text-[#0c3f59]/70"
                : "aqua-control text-[var(--muted)]"
            }`}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="hidden md:inline">
              {soundEnabled
                ? language === "vi"
                  ? "Âm biển"
                  : "Ocean SFX"
                : language === "vi"
                ? "Tắt tiếng"
                : "Muted"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCmd}
            aria-label="Command Palette"
            title={language === "vi" ? "Tìm kiếm nhanh (Ctrl + K)" : "Quick Search (Ctrl + K)"}
            className={`hidden sm:flex h-9 items-center gap-1.5 rounded-full px-3 text-xs transition ${
              isOnBeach
                ? "border border-[#063a54]/15 bg-white/55 text-[#08354d] hover:bg-white/85"
                : "aqua-control text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            <Command size={13} className={isOnBeach ? "text-[#0284c7]" : "text-[var(--accent-text)]"} />
            <span className="font-mono text-[10px] font-semibold">Ctrl K</span>
          </button>

          <button
            type="button"
            aria-label={theme === "dark" ? t.light : t.dark}
            title={theme === "dark" ? t.light : t.dark}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className={`grid h-9 w-9 place-items-center rounded-full transition hover:-translate-y-0.5 ${
              isOnBeach
                ? "border border-[#063a54]/15 bg-white/55 text-[#062d44] hover:bg-white/85"
                : "aqua-control"
            }`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            aria-label={t.switchLanguage}
            onClick={() => setLanguage(language === "en" ? "vi" : "en")}
            className={`flex h-9 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold transition ${
              isOnBeach
                ? "border border-[#063a54]/15 bg-white/55 text-[#062d44] hover:bg-white/85"
                : "aqua-control"
            }`}
          >
            <Languages size={14} />
            <span>{language === "en" ? "VI" : "EN"}</span>
          </button>

          <a
            href="#contact"
            className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold sm:inline-flex transition ${
              isOnBeach
                ? "bg-gradient-to-r from-[#044e69] to-[#0d9488] text-white shadow-sm hover:brightness-110"
                : "aqua-cta"
            }`}
          >
            {t.talk}
            <ArrowUpRight size={14} />
          </a>

          <div className="lg:hidden">
            <button
              type="button"
              aria-label={t.menu}
              onClick={() => setOpen(!open)}
              className={`grid h-9 w-9 place-items-center rounded-full transition ${
                isOnBeach
                  ? "border border-[#063a54]/15 bg-white/60 text-[#062d44] hover:bg-white/85"
                  : "aqua-control"
              }`}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="nav-glass mx-auto mt-2.5 flex max-w-6xl flex-col gap-1 rounded-3xl p-3 lg:hidden"
          >
            {links.map(([label, href]) => (
              <a
                onClick={() => setOpen(false)}
                key={label}
                href={href}
                className="muted rounded-xl px-3.5 py-2.5 text-sm font-medium transition hover:bg-[#2dd4bf]/10 hover:text-[var(--text)]"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onEnterForest();
              }}
              className="mt-1 flex items-center justify-between rounded-2xl border border-[#6ee7b7]/35 bg-[#052c1d]/85 px-3.5 py-2.5 text-left text-xs font-bold text-[#ecfdf5]"
            >
              <span className="flex items-center gap-2">
                <Trees size={15} className="text-[#4ade80]" />
                <span>{language === "vi" ? "Rừng Nhiệt Đới 3D (Sổ tay kỹ sư)" : "3D Rainforest (Field Journal)"}</span>
              </span>
              <ArrowUpRight size={14} className="text-[#fde047]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function PhotoLightbox({ index, language, close }: { index: number | null; language: Language; close: () => void }) {
  const t = copy[language];
  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.awards[index][0]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[155] grid place-items-center bg-[#010d1a]/86 p-4 backdrop-blur-lg"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.28 }}
            className="relative h-[min(82vh,760px)] w-[min(92vw,1100px)] overflow-hidden rounded-[2rem] border border-[#7dd3fc]/35 bg-[#031c31] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={media.competitions[index]}
              alt={t.awards[index][0]}
              fill
              sizes="1100px"
              className="object-contain"
            />
            <button
              type="button"
              aria-label={t.close}
              onClick={close}
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-[#99f6e4]/35 bg-[#02192b]/75 text-white backdrop-blur transition hover:bg-[#053552]"
            >
              <X size={18} />
            </button>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#010e1c]/95 to-transparent px-6 pb-5 pt-16">
              <p className="font-display text-xl font-semibold text-white">{t.awards[index][0]}</p>
              <p className="mt-1 text-sm text-[#bae6fd]/85">{t.awards[index][1]}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Zone 05: Open-Water Seabed Sanctuary Footer (NO boxy outer wrapper!)
 * Typography & buoyant bubble actions float freely over real coral sand dunes & rising bubbles.
 */
function SeabedFooter({
  language,
  theme,
  onCopyEmail,
}: {
  language: Language;
  theme: Theme;
  onCopyEmail: () => void;
}) {
  const t = copy[language];
  const isDark = theme === "dark";

  return (
    <footer
      id="contact"
      className="relative isolate mt-8 flex min-h-[540px] flex-col justify-between overflow-hidden px-5 pb-12 pt-28 text-center sm:px-7 sm:pt-36 lg:px-10"
    >
      {/* Real Photorealistic Turquoise Seabed, Coral & Bubble Streams */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
        }}
      >
        <img
          src={aquariumAssets.seabed}
          alt=""
          loading="lazy"
          className={`h-full w-full object-cover object-bottom ${isDark ? "opacity-70 brightness-[0.76]" : "opacity-50"}`}
        />
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(1,14,28,0.8) 0%, rgba(2,22,40,0.42) 55%, rgba(1,12,24,0.84) 100%)"
              : "linear-gradient(180deg, rgba(206,240,250,0.75) 0%, rgba(190,233,246,0.42) 60%, rgba(164,218,238,0.82) 100%)",
          }}
        />
      </div>

      {/* Open-Water Centered Invitation */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75 }}
        className="relative z-10 mx-auto max-w-3xl"
      >
        <div className="aqua-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#2dd4bf] pulse-biolum" />
          <span>{t.footerStatus}</span>
        </div>

        <h2 className="font-display mt-6 text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[1.08] tracking-tight text-[var(--text)] drop-shadow-[0_10px_30px_rgba(1,16,30,0.4)]">
          {t.footerTitle} <span className="aqua-headline">{t.footerHighlight}</span> {t.footerEnd}
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            data-ocean-sfx="custom"
            onClick={() => {
              oceanAudio.playPearlChime();
              onCopyEmail();
            }}
            className="aqua-glass-strong group inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs font-semibold text-[var(--text)] transition hover:-translate-y-0.5 hover:border-[#5eead4] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-sm"
          >
            <Copy size={15} className="shrink-0 text-[var(--accent-text)] transition-transform group-hover:scale-110" />
            <span>chientranminh355@gmail.com</span>
          </button>

          <a
            href="/Tran-Minh-Chien-CV.pdf"
            download
            className="aqua-cta inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm transition"
          >
            <FileDown size={17} />
            <span>{t.downloadCV}</span>
          </a>

          <a
            href="#top"
            title={t.surfaceBtn}
            className="aqua-control grid h-12 w-12 place-items-center rounded-full text-[var(--text)] transition hover:-translate-y-0.5 hover:border-[#6ee7d8]"
            aria-label={t.surfaceBtn}
          >
            <ArrowUp size={18} className="text-[var(--accent-text)]" />
          </a>
        </div>
      </motion.div>

      {/* Clean Seabed Floor Footer Strip */}
      <div className="muted relative z-10 mx-auto mt-20 flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs sm:flex-row">
        <p>© {new Date().getFullYear()} Trần Minh Chiến · {t.footerZone}</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href="https://github.com/m-chien"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 transition hover:text-[var(--text)]"
          >
            <Github size={14} />
            m-chien
          </a>
          <button
            type="button"
            onClick={onCopyEmail}
            className="flex items-center gap-1.5 transition hover:text-[var(--text)]"
          >
            <Mail size={14} className="text-[var(--accent-text)]" />
            chientranminh355@gmail.com
          </button>
          <a
            href="#top"
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:underline"
          >
            <ArrowUp size={12} />
            <span>{t.surfaceBtn}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  badge?: string;
  action: () => void;
}

function CommandPalette({
  open,
  onClose,
  language,
  setLanguage,
  theme,
  setTheme,
  soundEnabled,
  setSoundEnabled,
  onCopyEmail,
  onEnterForest,
}: {
  open: boolean;
  onClose: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onCopyEmail: () => void;
  onEnterForest: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isVi = language === "vi";

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const navigateTo = (hash: string) => {
    onClose();
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const items: CommandItem[] = [
    {
      id: "enter-forest-v2",
      title: isVi ? "Sổ Tay Kỹ Sư Rừng Nhiệt Đới 3D (Version 2)" : "3D Rainforest Field Journal (Version 2)",
      subtitle: isVi
        ? "Sơ đồ kiến trúc, Cây kỹ năng RPG, Lửa trại Q&A & Hộ chiếu thực tập"
        : "System blueprints, RPG skill tree, campfire Q&A & internship passport",
      badge: "V2 · 3D",
      icon: <Trees size={16} className="text-[#4ade80]" />,
      action: () => {
        onClose();
        onEnterForest();
      },
    },
    {
      id: "nav-top",
      title: isVi ? "Trồi lên Mặt nước (Đầu trang)" : "Return to Sunlit Surface",
      subtitle: "0m · Trần Minh Chiến",
      icon: <Waves size={16} className="text-[#5eead4]" />,
      action: () => navigateTo("#top"),
    },
    {
      id: "nav-skills",
      title: isVi ? "Kỹ năng, Ngôn ngữ & Công cụ" : "Skills, Languages & Tools",
      subtitle: isVi
        ? "25m · Java, TypeScript, Python, Spring Boot, Next.js, SQL Server, Redis, Docker"
        : "25m · Java, TypeScript, Python, Spring Boot, Next.js, SQL Server, Redis, Docker",
      badge: "CV Stack",
      icon: <Cpu size={16} className="text-[#38bdf8]" />,
      action: () => navigateTo("#skills"),
    },
    {
      id: "nav-projects",
      title: isVi ? "Bong bóng Dự án" : "Floating Project Bubbles",
      subtitle: isVi ? "55m · Chạm làm vỡ bong bóng khám phá 6 dự án" : "55m · Pop bubbles to explore 6 projects",
      icon: <Code2 size={16} className="text-[#2dd4bf]" />,
      action: () => navigateTo("#projects"),
    },
    {
      id: "nav-journey",
      title: isVi ? "Rừng Tảo & Chuỗi Ngọc Hải trình" : "Kelp Pearl Voyage",
      subtitle: isVi ? "160m · Dấu mốc UTE, SURF 2026 & Thực tập" : "160m · Milestones from UTE to SURF 2026",
      icon: <GraduationCap size={16} className="text-[#38bdf8]" />,
      action: () => navigateTo("#journey"),
    },
    {
      id: "nav-activity",
      title: isVi ? "Tầng Sứa & Rạn Sinh Học GitHub" : "Bioluminescent Sonar Reef",
      subtitle: isVi ? "340m · 1.384+ commits & radar công nghệ" : "340m · 1,384+ commits & stack radar",
      icon: <Activity size={16} className="text-[#67e8f9]" />,
      action: () => navigateTo("#activity"),
    },
    {
      id: "nav-about",
      title: isVi ? "Khoang Tàu Ngầm & Vòm Ngọc Thành tích" : "Submarine Porthole & Pearl Awards",
      subtitle: isVi ? "560m · Câu chuyện cá nhân & 6 giải thưởng" : "560m · Story & 6 awards",
      icon: <Trophy size={16} className="text-[#5eead4]" />,
      action: () => navigateTo("#about"),
    },
    {
      id: "act-sound",
      title: soundEnabled
        ? isVi
          ? "Tắt âm thanh dưới nước"
          : "Mute underwater ambience"
        : isVi
        ? "Bật âm thanh dưới nước"
        : "Enable underwater ambience",
      icon: soundEnabled ? <VolumeX size={16} className="text-[#99cadb]" /> : <Volume2 size={16} className="text-[#2dd4bf]" />,
      action: () => {
        setSoundEnabled(!soundEnabled);
        onClose();
      },
    },
    {
      id: "act-copy-email",
      title: isVi ? "Sao chép Email" : "Copy Email",
      subtitle: "chientranminh355@gmail.com",
      badge: isVi ? "Nhanh" : "Quick",
      icon: <Copy size={16} className="text-[#2dd4bf]" />,
      action: () => {
        onCopyEmail();
        onClose();
      },
    },
    {
      id: "act-download-cv",
      title: isVi ? "Tải xuống CV (PDF)" : "Download Resume (PDF)",
      subtitle: "Tran-Minh-Chien-CV.pdf",
      icon: <FileDown size={16} className="text-[#38bdf8]" />,
      action: () => {
        const link = document.createElement("a");
        link.href = "/Tran-Minh-Chien-CV.pdf";
        link.download = "Tran-Minh-Chien-CV.pdf";
        link.click();
        onClose();
      },
    },
    {
      id: "act-toggle-theme",
      title: isVi
        ? `Chuyển sang ${theme === "dark" ? "Hồ Nắng sớm (Sáng)" : "Thủy cung Biển sâu (Tối)"}`
        : `Switch to ${theme === "dark" ? "Sunlit Lagoon (Light)" : "Deep Oceanarium (Dark)"}`,
      icon: theme === "dark" ? <Sun size={16} className="text-[#67e8f9]" /> : <Moon size={16} className="text-[#0284c7]" />,
      action: () => {
        setTheme(theme === "dark" ? "light" : "dark");
        onClose();
      },
    },
    {
      id: "act-toggle-lang",
      title: isVi ? "Switch to English" : "Chuyển sang Tiếng Việt",
      icon: <Languages size={16} className="text-[#2dd4bf]" />,
      action: () => {
        setLanguage(language === "vi" ? "en" : "vi");
        onClose();
      },
    },
  ];

  const filtered = items.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(q))
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[selectedIndex]?.action();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[150] grid place-items-start overflow-y-auto bg-[#010c19]/75 p-4 backdrop-blur-md sm:place-items-center sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -14 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="aqua-glass-strong mt-12 w-full max-w-2xl overflow-hidden rounded-3xl sm:mt-0"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
              <Search size={18} className="shrink-0 text-[var(--accent-text)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder={
                  isVi
                    ? "Tìm khoang thủy cung, bong bóng dự án, bật âm thanh..."
                    : "Search oceanarium zones, project bubbles, sound..."
                }
                className="w-full bg-transparent text-sm text-[var(--text)] placeholder-[var(--muted)] outline-none"
              />
              <span className="hidden rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:inline-block">
                ESC
              </span>
            </div>

            <div className="max-h-[380px] overflow-y-auto p-2.5">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-sm text-[var(--muted)]">
                  {isVi ? "Không tìm thấy điểm lặn phù hợp" : "No matching dive zones found"}
                </div>
              ) : (
                filtered.map((item, index) => {
                  const isSelected = index === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? "border border-[#5eead4]/40 bg-[#2dd4bf]/15 text-[var(--text)]"
                          : "border border-transparent text-[var(--text)] hover:bg-[#7dd3fc]/10"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--soft)]">
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate text-xs font-semibold">
                            <span>{item.title}</span>
                            {item.badge && (
                              <span className="aqua-badge rounded-full px-2 py-0.5 font-mono text-[9px] font-bold">
                                {item.badge}
                              </span>
                            )}
                          </p>
                          {item.subtitle && (
                            <p className="muted mt-0.5 truncate text-[11px]">{item.subtitle}</p>
                          )}
                        </div>
                      </div>
                      <ArrowUpRight
                        size={14}
                        className={`shrink-0 transition-transform ${
                          isSelected ? "translate-x-0.5 -translate-y-0.5 text-[var(--accent-text)]" : "muted"
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ToastNotification({
  message,
  visible,
  onClose,
}: {
  message: string;
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 left-1/2 z-[160] -translate-x-1/2 sm:left-auto sm:right-8 sm:translate-x-0"
        >
          <div className="aqua-glass-strong flex items-center gap-3 rounded-full border-[#5eead4]/45 px-5 py-3 text-sm font-medium text-[var(--text)] shadow-[0_18px_50px_rgba(1,16,32,0.5)]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#2dd4bf] text-[#03202e]">
              <Check size={14} strokeWidth={3} />
            </span>
            <span>{message}</span>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 rounded-full p-1 opacity-60 transition hover:bg-white/10 hover:opacity-100"
              aria-label="Close notification"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("vi");
  const [theme, setTheme] = useState<Theme>("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [realm, setRealm] = useState<"ocean" | "forest">("ocean");
  const [transitionPhase, setTransitionPhase] = useState<"idle" | "closing" | "opening">("idle");
  const [transitionTarget, setTransitionTarget] = useState<"ocean" | "forest">("forest");
  const [selectedCompetition, setSelectedCompetition] = useState<number | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const savedOceanScrollRef = useRef(0);

  const gyro = useDeviceGyroscope();
  useOceanSoundscape(soundEnabled && realm === "ocean");
  const zones = oceanZones[language];

  const switchRealm = (nextRealm: "ocean" | "forest") => {
    if (nextRealm === realm || transitionPhase !== "idle") return;
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];

    if (nextRealm === "forest") {
      savedOceanScrollRef.current = window.scrollY;
    }

    setTransitionTarget(nextRealm);
    setTransitionPhase("closing");

    if (soundEnabled) {
      forestAudio.setEnabled(true);
      window.setTimeout(() => forestAudio.playFoliagePart(), 40);
    }

    const tSwap = window.setTimeout(() => {
      setRealm(nextRealm);
      setTransitionPhase("opening");
      if (nextRealm === "ocean") {
        forestAudio.setEnabled(false);
        if (soundEnabled) oceanAudio.unlockAndStart(true);
        window.requestAnimationFrame(() => window.scrollTo(0, savedOceanScrollRef.current));
      } else {
        oceanAudio.unlockAndStart(false);
      }
    }, 450);

    const tDone = window.setTimeout(() => {
      setTransitionPhase("idle");
    }, 960);

    transitionTimersRef.current.push(tSwap, tDone);
  };

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleToggleSkill = (skill: string | null) => {
    setActiveSkill((prev) => (prev === skill ? null : skill));
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("chientranminh355@gmail.com");
    setToastMessage(
      language === "vi"
        ? "Đã sao chép Email: chientranminh355@gmail.com"
        : "Copied Email: chientranminh355@gmail.com"
    );
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("portfolio-language");
    const storedTheme = window.localStorage.getItem("portfolio-theme");
    if (storedLanguage === "en" || storedLanguage === "vi") {
      setLanguage(storedLanguage);
    } else {
      setLanguage("vi");
    }
    if (storedTheme === "dark" || storedTheme === "light") {
      setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem("portfolio-language", language);
  }, [language]);

  useEffect(() => {
    window.localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  return (
    <main className={`theme-root theme-${theme} relative isolate min-h-screen overflow-x-clip`}>
      {/* Opening Submersion Curtain with Real Underwater Scene & Betta Fish */}
      <AquariumIntro language={language} />

      {/* Living Photorealistic Multi-Species Marine Wildlife Canvas (paused while in 3D Forest for peak 60fps!) */}
      {realm === "ocean" && <AquariumWorld theme={theme} activeSkill={activeSkill} />}

      {/* Centered Water-Droplet Cursor */}
      <AquariumCursor />

      {/* Right-Edge Diving Depth Gauge & Live Species Guide */}
      {realm === "ocean" && <DepthCompass language={language} />}

      {/* Floating Glass Observation Deck Nav */}
      {realm === "ocean" && (
        <AquariumNav
          language={language}
          setLanguage={setLanguage}
          theme={theme}
          setTheme={setTheme}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          onOpenCmd={() => setCmdOpen(true)}
          onEnterForest={() => switchRealm("forest")}
        />
      )}

      {/* Entire Beach & Oceanarium Realm — hidden completely via display:none while in 3D Forest so ZERO background CSS animations consume GPU! */}
      <div className={realm === "forest" ? "hidden" : "block"}>
        {/* Zone 0: 235vh Sticky Sunlit Beach -> Over-Under Split-Shot Ocean Plunge Portal + Left Coconut Palm Forest Portal */}
        <BeachHero
          language={language}
          onCopyEmail={handleCopyEmail}
          onEnterForest={() => switchRealm("forest")}
          paused={realm === "forest"}
          gyro={gyro}
        />

        <CurrentBridge depthLabel={zones[1].depth} zoneName={zones[1].name} wildlife={zones[1].wildlife} />

        {/* Zone 1: Tech Coral Reef — Complete Languages, Frameworks, Databases & Tools Showcase */}
        <OceanSkillsReef
          language={language}
          theme={theme}
          activeSkill={activeSkill}
          onToggleSkill={handleToggleSkill}
        />

        <CurrentBridge depthLabel={zones[2].depth} zoneName={zones[2].name} wildlife={zones[2].wildlife} />

        {/* Zone 2: Giant Floating Project Water Bubbles that POP Open! */}
        <ProjectBubbles
          language={language}
          theme={theme}
          activeSkill={activeSkill}
          onToggleSkill={handleToggleSkill}
        />

        <CurrentBridge depthLabel={zones[3].depth} zoneName={zones[3].name} wildlife={zones[3].wildlife} />

        {/* Zone 3: Kelp Cathedral & Interactive Depth-Pearl Voyage */}
        <KelpPearlVoyage
          language={language}
          theme={theme}
          activeSkill={activeSkill}
          onToggleSkill={(s) => handleToggleSkill(s)}
        />

        <CurrentBridge depthLabel={zones[4].depth} zoneName={zones[4].name} wildlife={zones[4].wildlife} />

        {/* Zone 4: Bioluminescent Jelly-Orbs, Plankton Reef & Concentric Sonar Radar */}
        <BioluminescentSonarReef language={language} theme={theme} />

        <CurrentBridge depthLabel={zones[5].depth} zoneName={zones[5].name} wildlife={zones[5].wildlife} />

        {/* Zone 5: Open-Water Submarine Porthole & Sculpted Pearl Awards Constellation */}
        <ObservatoryAndPearlVault
          language={language}
          theme={theme}
          onSelectAward={setSelectedCompetition}
        />

        {/* Zone 5: Open-Water Seabed Sanctuary Footer */}
        <SeabedFooter language={language} theme={theme} onCopyEmail={handleCopyEmail} />
      </div>

      {/* Version 2: True 3D Z-Axis Tropical Rainforest Expedition (Entered via Left Coconut Palm!) */}
      {realm === "forest" && (
        <ForestRealm
          language={language}
          setLanguage={setLanguage}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          onExitForest={() => switchRealm("ocean")}
          onCopyEmail={handleCopyEmail}
          onSelectAward={setSelectedCompetition}
          lightboxOpen={selectedCompetition !== null}
          onCloseLightbox={() => setSelectedCompetition(null)}
          gyro={gyro}
        />
      )}

      {/* Lush Foliage Curtain Parting Transition Overlay (Beach <-> Rainforest) */}
      <FoliageTransition phase={transitionPhase} targetRealm={transitionTarget} language={language} />

      {/* Fullscreen Photo Lightbox */}
      <PhotoLightbox
        index={selectedCompetition}
        language={language}
        close={() => setSelectedCompetition(null)}
      />

      {/* Floating Active Skill Filter Pill */}
      {activeSkill && (
        <div className="aqua-glass-strong fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between gap-2.5 rounded-full border-[#5eead4]/50 px-4 py-2.5 text-xs shadow-[0_12px_36px_rgba(45,212,191,0.35)] sm:bottom-6 sm:left-6 sm:right-auto sm:justify-start">
          <span className="h-2 w-2 rounded-full bg-[#2dd4bf] pulse-biolum" />
          <span className="muted">{language === "vi" ? "Đang soi kỹ năng:" : "Skill highlight:"}</span>
          <span className="aqua-badge rounded-full px-2.5 py-0.5 font-mono font-semibold">
            {activeSkill}
          </span>
          <button
            type="button"
            onClick={() => setActiveSkill(null)}
            className="ml-0.5 rounded-full p-1 text-[var(--muted)] transition hover:bg-white/10 hover:text-[var(--text)]"
            title={language === "vi" ? "Bỏ lọc kỹ năng" : "Clear filter"}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Quick Sonar Search */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        language={language}
        setLanguage={setLanguage}
        theme={theme}
        setTheme={setTheme}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onCopyEmail={handleCopyEmail}
        onEnterForest={() => switchRealm("forest")}
      />

      <ToastNotification
        visible={!!toastMessage}
        message={toastMessage || ""}
        onClose={() => setToastMessage(null)}
      />
    </main>
  );
}
