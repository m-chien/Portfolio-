"use client";

import { ArrowDown, X } from "lucide-react";
import { motion } from "framer-motion";
import { useState, type CSSProperties } from "react";
import {
  aquariumAssets,
  doesSkillMatch,
  type Language,
  type Theme,
} from "./aquarium-data";
import { oceanAudio } from "./OceanAudio";
import { OceanChamber } from "./OceanConnector";

interface WaterSkillWord {
  name: string;
  noteVi: string;
  noteEn: string;
  filterKey?: string;
}

interface DepthCurrentRow {
  id: string;
  depthClass: string;
  dir: "left" | "right";
  durationSec: number;
  items: readonly WaterSkillWord[];
}

const DEPTH_CURRENTS: readonly DepthCurrentRow[] = [
  {
    id: "near-current",
    depthClass: "text-2xl font-bold tracking-tight sm:text-4xl lg:text-[3.1rem]",
    dir: "left",
    durationSec: 34,
    items: [
      { name: "Java", noteVi: "Ngôn ngữ cốt lõi · OOP, giải thuật & hệ thống backend", noteEn: "Core language · OOP, algorithms & backend systems", filterKey: "Java" },
      { name: "Spring Boot", noteVi: "Xây dựng RESTful APIs, phân lớp Service & nghiệp vụ production", noteEn: "Production RESTful APIs & layered backend services", filterKey: "Spring Boot" },
      { name: "Next.js", noteVi: "App Router, SSR/SSG & kiến trúc ứng dụng web full-stack", noteEn: "App Router, SSR/SSG & full-stack web architecture", filterKey: "Next.js" },
      { name: "TypeScript", noteVi: "Kiểm soát kiểu dữ liệu chặt chẽ cho frontend & luồng API", noteEn: "End-to-end type safety across UI & API workflows", filterKey: "TypeScript" },
      { name: "React.js", noteVi: "Thiết kế component mô-đun, custom hooks & giao diện tương tác", noteEn: "Modular UI components, hooks & interactive views", filterKey: "React" },
      { name: "Python", noteVi: "Phát triển tính năng AI hỗ trợ & xử lý dữ liệu", noteEn: "Assistive AI pipelines & data scripting", filterKey: "Python" },
      { name: "SQL Server", noteVi: "Thiết kế cơ sở dữ liệu quan hệ, khóa ngoại & truy vấn tối ưu", noteEn: "Relational schema design, constraints & tuned queries", filterKey: "SQL Server" },
      { name: "PostgreSQL", noteVi: "Lưu trữ dữ liệu phức tạp (Entity Relations) cho nền tảng SaaS", noteEn: "Complex entity relations storage for SaaS workflows", filterKey: "PostgreSQL" },
    ],
  },
  {
    id: "mid-current",
    depthClass: "text-lg font-medium tracking-tight sm:text-2xl lg:text-[1.95rem]",
    dir: "right",
    durationSec: 40,
    items: [
      { name: "Spring Security", noteVi: "Bảo mật endpoint, kiểm soát phiên & phân quyền người dùng", noteEn: "Endpoint security, session control & role guards", filterKey: "Spring Boot" },
      { name: "RESTful APIs", noteVi: "Thiết kế hợp đồng API rõ ràng, chuẩn hóa phản hồi & xử lý lỗi", noteEn: "Clean REST contracts, validation & error handling", filterKey: "Spring Boot" },
      { name: "JWT Auth", noteVi: "Xác thực bằng Access Token & Refresh Token cho ứng dụng chat", noteEn: "Access & Refresh Token authentication architecture", filterKey: "JWT" },
      { name: "JPA / Hibernate", noteVi: "Ánh xạ đối tượng ORM & tối ưu thao tác dữ liệu quan hệ", noteEn: "ORM entity mapping & relational persistence", filterKey: "Spring Boot" },
      { name: "WebSocket / STOMP", noteVi: "Nhắn tin & đồng bộ sự kiện thời gian thực độ trễ thấp", noteEn: "Low-latency real-time messaging & event sync", filterKey: "WebSockets" },
      { name: "Redis", noteVi: "Quản lý token đăng nhập & bộ nhớ đệm tốc độ cao", noteEn: "Token management & high-speed caching", filterKey: "Redis" },
      { name: "MinIO", noteVi: "Lưu trữ & phục vụ tệp đính kèm người dùng tải lên chuẩn S3", noteEn: "S3-compatible object storage for user attachments", filterKey: "MinIO" },
      { name: "Tailwind CSS", noteVi: "Hệ thống giao diện sạch, tinh gọn & responsive mọi màn hình", noteEn: "Clean, responsive styling across desktop & mobile", filterKey: "Tailwind CSS" },
      { name: "Zustand", noteVi: "Quản lý state mượt gọn cho luồng duyệt dữ liệu AI phức tạp", noteEn: "Streamlined state management for AI review flows", filterKey: "Zustand" },
    ],
  },
  {
    id: "deep-current",
    depthClass: "text-sm font-normal tracking-wide sm:text-lg lg:text-[1.28rem]",
    dir: "left",
    durationSec: 48,
    items: [
      { name: "Docker", noteVi: "Đóng gói môi trường chạy đồng nhất từ máy phát triển đến triển khai", noteEn: "Containerized environments for reliable setup & deploy" },
      { name: "Git & GitHub", noteVi: "Quản lý nhánh, làm việc nhóm & duy trì nhịp commit hằng ngày", noteEn: "Branching workflows, team PRs & daily commit discipline" },
      { name: "Cloudflare Workers AI", noteVi: "Tích hợp LLM trích xuất yêu cầu, User Stories & phát hiện xung đột", noteEn: "LLM pipelines extracting requirements, user stories & risks", filterKey: "Cloudflare Workers AI" },
      { name: "JavaScript", noteVi: "Nền tảng ES6+, xử lý bất đồng bộ & DOM hiệu năng cao", noteEn: "Modern ES6+, async flows & interactive browser APIs", filterKey: "JavaScript" },
      { name: "SQL", noteVi: "Ngôn ngữ truy vấn, tổng hợp báo cáo & phân tích dữ liệu", noteEn: "Structured querying, joins & reporting analytics", filterKey: "SQL" },
      { name: "NumPy & Pandas", noteVi: "Làm sạch, biến đổi & phân tích bảng dữ liệu bằng Python", noteEn: "Data wrangling & tabular analysis in Python", filterKey: "Python" },
      { name: "Matplotlib", noteVi: "Trực quan hóa dữ liệu và biểu đồ phân tích cơ bản", noteEn: "Foundational data plotting & visual charts", filterKey: "Python" },
      { name: "Scikit-learn", noteVi: "Mô hình Machine Learning nền tảng trong nghiên cứu & bài toán dữ liệu", noteEn: "Foundational machine learning modeling", filterKey: "Python" },
      { name: "Framer Motion", noteVi: "Chuyển động giao diện mượt mà & có kiểm soát", noteEn: "Intentional, responsive UI choreography" },
      { name: "English (Intermediate)", noteVi: "Đọc hiểu tài liệu kỹ thuật gốc & trao đổi công việc tiếng Anh", noteEn: "Technical documentation fluency & team communication" },
    ],
  },
];

/**
 * Chamber 00.5: Museum Oceanarium Frameless Multi-Depth Typographic Current (#skills)
 * Zero pills or boxed cards — sculptural text glides directly through open sunlit water
 * and physically weaves BEHIND photorealistic foreground coral reef walls on the left & right edges!
 */
export function OceanSkillsReef({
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
  const isVi = language === "vi";
  const isDark = theme === "dark";
  const [hoveredWord, setHoveredWord] = useState<WaterSkillWord | null>(null);

  const handleWordClick = (word: WaterSkillWord) => {
    oceanAudio.playPearlChime();
    if (word.filterKey) {
      onToggleSkill(word.filterKey);
    }
  };

  const scrollToProjects = () => {
    oceanAudio.playPearlChime();
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <OceanChamber
      id="skills"
      imageSrc={aquariumAssets.heroScene}
      foregroundSrc={aquariumAssets.reefArchFg}
      theme={theme}
      intensity="medium"
    >
      <div className="relative py-16 sm:py-24 lg:py-28">
        {/* Clean Minimal Museum Title centered in open water canyon (above foreground reef edges) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative z-30 mx-auto max-w-2xl px-5 text-center"
        >
          <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--accent-text)] opacity-90">
            {isVi ? "-25m · Ngôn ngữ & Công cụ" : "-25m · Languages & Toolkit"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
            {isVi ? "Công nghệ mình sử dụng hằng ngày." : "Technologies I build with daily."}
          </h2>
          <p className="muted mt-2.5 text-xs sm:text-sm">
            {isVi
              ? "GPA 3.58 / 4.0 · CNTT ĐH Sư phạm Kỹ thuật Đà Nẵng · English (Intermediate)"
              : "GPA 3.58 / 4.0 · IT at UTE Da Nang · English (Intermediate)"}
          </p>
        </motion.div>

        {/* FULL-BLEED 3-LAYER FRAMELESS KINETIC TYPOGRAPHY (z-10 -> LITERALLY WEAVES BEHIND z-20 CORAL REEF WALLS!) */}
        <div className="relative z-10 mt-10 flex flex-col gap-5 sm:mt-14 sm:gap-7">
          {DEPTH_CURRENTS.map((row, rowIdx) => {
            const trackClass = row.dir === "left" ? "current-track-left" : "current-track-right";
            const style = { "--swim-duration": `${row.durationSec}s` } as CSSProperties;
            const baseOpacity =
              rowIdx === 0
                ? isDark
                  ? "text-[#f8fdff]/95"
                  : "text-[#042436]/95"
                : rowIdx === 1
                ? isDark
                  ? "text-[#c8e7f4]/78"
                  : "text-[#0a3c54]/78"
                : isDark
                ? "text-[#92c2d6]/58"
                : "text-[#175570]/62";

            const renderItems = (prefix: string) =>
              row.items.map((item) => {
                const isSelected = Boolean(
                  activeSkill && item.filterKey && doesSkillMatch(activeSkill, [item.filterKey, item.name])
                );
                const isHovered = hoveredWord?.name === item.name;
                return (
                  <div key={`${prefix}-${item.name}`} className="flex shrink-0 items-center">
                    <button
                      type="button"
                      data-ocean-sfx="custom"
                      onMouseEnter={() => setHoveredWord(item)}
                      onMouseLeave={() => setHoveredWord((prev) => (prev?.name === item.name ? null : prev))}
                      onFocus={() => setHoveredWord(item)}
                      onBlur={() => setHoveredWord((prev) => (prev?.name === item.name ? null : prev))}
                      onClick={() => handleWordClick(item)}
                      className={`group relative cursor-pointer whitespace-nowrap px-4 py-1 transition-all duration-300 sm:px-7 ${row.depthClass} ${
                        isSelected
                          ? isDark
                            ? "text-[#6ee7d8] drop-shadow-[0_0_24px_rgba(110,231,216,0.65)]"
                            : "text-[#0f766e]"
                          : isHovered
                          ? isDark
                            ? "text-white drop-shadow-[0_0_20px_rgba(186,230,253,0.45)]"
                            : "text-[#021c2c]"
                          : `${baseOpacity} hover:text-[var(--text)]`
                      }`}
                    >
                      <span>{item.name}</span>
                      {/* Minimal laser-etched underline when selected or hovered */}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-4 right-4 h-[1.5px] origin-center rounded-full transition-transform duration-300 sm:left-7 sm:right-7 ${
                          isSelected
                            ? "scale-x-100 bg-[#6ee7d8]"
                            : isHovered
                            ? "scale-x-75 bg-white/55"
                            : "scale-x-0 bg-white/30"
                        }`}
                      />
                    </button>
                    {/* Whisper-fine luminous dot separator floating in water */}
                    <span
                      aria-hidden="true"
                      className={`h-1 w-1 shrink-0 rounded-full ${
                        isDark ? "bg-[#7dd3fc]/35" : "bg-[#0e7490]/30"
                      }`}
                    />
                  </div>
                );
              });

            return (
              <div key={row.id} className="current-lane relative w-full overflow-hidden">
                <div className="current-lane-mask py-1">
                  <div className={`flex items-center ${trackClass}`} style={style}>
                    {renderItems("a")}
                    {renderItems("b")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MINIMAL LASER-ETCHED MUSEUM READOUT LINE (Fixed center in open water canyon, zero boxes!) */}
        <div className="relative z-30 mx-auto mt-10 max-w-2xl px-5 sm:mt-12">
          <div className="flex min-h-[52px] flex-wrap items-center justify-center gap-x-3 gap-y-2 border-y border-[var(--border)] py-3 text-center text-xs sm:text-sm">
            {activeSkill ? (
              <>
                <span className="font-mono text-[11px] text-[var(--accent-text)]">{activeSkill}</span>
                <span className="text-[var(--muted)]">
                  {hoveredWord
                    ? isVi
                      ? hoveredWord.noteVi
                      : hoveredWord.noteEn
                    : isVi
                    ? "Đang làm nổi bật các bể dự án sử dụng công nghệ này"
                    : "Highlighting exhibition tanks built with this technology"}
                </span>
                <button
                  type="button"
                  onClick={scrollToProjects}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline"
                >
                  <span>{isVi ? "Xem dự án" : "View projects"}</span>
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSkill(null)}
                  className="inline-flex items-center gap-1 text-xs text-[var(--muted)] transition hover:text-[var(--text)]"
                >
                  <X size={13} />
                  <span>{isVi ? "Bỏ lọc" : "Clear"}</span>
                </button>
              </>
            ) : hoveredWord ? (
              <>
                <span className="font-semibold text-[var(--text)]">{hoveredWord.name}</span>
                <span className="text-[var(--muted)] opacity-50">—</span>
                <span className="text-[var(--muted)]">
                  {isVi ? hoveredWord.noteVi : hoveredWord.noteEn}
                </span>
              </>
            ) : (
              <span className="text-[var(--muted)]">
                {isVi
                  ? "Rê chuột lên bất kỳ dòng chữ nào để dừng lại xem chi tiết — bấm vào kỹ năng để lọc dự án bên dưới."
                  : "Hover any drifting technology to pause & inspect — click to highlight matching projects below."}
              </span>
            )}
          </div>
        </div>
      </div>
    </OceanChamber>
  );
}
