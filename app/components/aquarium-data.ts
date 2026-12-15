import type { StaticImageData } from "next/image";
import avatar from "../Image/avatar.jpg";
import surfPrize from "../Image/cuộc thi (1).jpg";
import agentsTeam from "../Image/cuộc thi 2.jpg";
import agentsStage from "../Image/cuộc thi 3.jpg";
import surfTeam from "../Image/cuộc thi 4.jpg";
import researchPrize from "../Image/cuộc thi 5.jpg";
import svTheHeMoi from "../Image/Sinh viên thé hệ trẻ.jpg";
import signsoundShot from "../Image/Signsound.jpg";
import cinemaShot from "../Image/Ảnh web/Ảnh chụp màn hình 2025-12-01 163811.png";
import plantsShot from "../Image/Ảnh web/Ảnh chụp màn hình 2026-06-03 232448.png";
import sportsShot from "../Image/Ảnh web/Ảnh chụp màn hình 2026-10-08 202931.png";
import connectShot from "../Image/Ảnh web/Ảnh chụp màn hình 2026-10-08 203502.png";
import analystShot from "../Image/Ảnh web/Ảnh chụp màn hình 2026-10-08 203549.png";

export type Language = "en" | "vi";
export type Theme = "dark" | "light";

export const aquariumAssets = {
  beachShore: "/aquarium/beach-shore.jpg",
  coconutPalm: "/aquarium/coconut-palm.png",
  heroScene: "/aquarium/hero-oceanarium.jpg",
  coralGallery: "/aquarium/coral-gallery.jpg",
  kelpForest: "/aquarium/kelp-forest.jpg",
  biolumReef: "/aquarium/biolum-jellyfish.jpg",
  seabed: "/aquarium/seabed-sanctuary.jpg",
  reefArchFg: "/aquarium/reef-arch-fg.webp",
  kelpFrameFg: "/aquarium/kelp-frame-fg.webp",
  fishBetta: "/aquarium/fish-betta.jpg",
  fishReef: "/aquarium/fish-reef.jpg",
  fishTurtle: "/aquarium/fish-turtle.jpg",
  fishAngelfish: "/aquarium/fish-angelfish.jpg",
  fishManta: "/aquarium/fish-manta.jpg",
  jellyfishSolo: "/aquarium/jellyfish-solo.jpg",
} as const;

export const forestAssets = {
  sunbeams: "/forest/forest-sunbeams.jpg",
  cabinOutside: "/forest/forest-cabin-outside.jpg",
  cabinInside: "/forest/forest-cabin-inside.jpg",
  castle: "/forest/forest-castle.jpg",
  campfire: "/forest/forest-campfire.jpg",
  entrance: "/forest/forest-entrance.jpg",
  canopy: "/forest/forest-canopy.jpg",
  twilight: "/forest/forest-twilight.jpg",
  portalStone: "/forest/portal-stone.webp",
  portalCabinDoor: "/forest/portal-cabin-door.webp",
  portalFoliage: "/forest/portal-foliage.webp",
  portalRoots: "/forest/portal-roots.webp",
} as const;

export const forestClearings = {
  vi: [
    { id: "gate", z: 0, dist: "0m", short: "Cổng đá", name: "Cổng Đá Rêu Bìa Rừng", ambience: "Nắng sớm & Chim rừng" },
    { id: "cabin-outside", z: 230, dist: "230m", short: "Túp lều", name: "Túp Lều Gỗ Bên Suối", ambience: "Khói bếp & Suối róc rách" },
    { id: "cabin-inside", z: 470, dist: "470m", short: "Trong lều", name: "Bàn Sổ Tay Trong Túp Lều", ambience: "Đèn dầu ấm & Gỗ thông" },
    { id: "castle", z: 710, dist: "710m", short: "Lâu đài", name: "Lâu Đài Đá Rêu Cổ Kính", ambience: "Phòng lưu trữ thành tích" },
    { id: "campfire", z: 950, dist: "950m", short: "Lửa trại", name: "Bãi Lửa Trại Đêm & Liên Hệ", ambience: "Lửa ấm & Đom đóm rừng" },
  ],
  en: [
    { id: "gate", z: 0, dist: "0m", short: "Gate", name: "Mossy Forest Gate", ambience: "Morning sunbeams & birdsong" },
    { id: "cabin-outside", z: 230, dist: "230m", short: "Cabin", name: "Timber Cabin by the Creek", ambience: "Woodsmoke & forest stream" },
    { id: "cabin-inside", z: 470, dist: "470m", short: "Inside", name: "Inside the Explorer's Cabin", ambience: "Warm lantern & field notebook" },
    { id: "castle", z: 710, dist: "710m", short: "Castle", name: "Mossy Stone Castle Hall", ambience: "Pinned memories & candid Q&A" },
    { id: "campfire", z: 950, dist: "950m", short: "Campfire", name: "Twilight Campfire & Letter", ambience: "Warm embers & fireflies" },
  ],
} as const;

export const media = {
  avatar,
  projects: {
    signsound: signsoundShot,
    cinema: cinemaShot,
    plants: plantsShot,
    sports: sportsShot,
    connect: connectShot,
    analyst: analystShot,
  } satisfies Record<string, StaticImageData>,
  competitions: [surfPrize, svTheHeMoi, agentsTeam, agentsStage, surfTeam, researchPrize],
};

export function doesSkillMatch(targetSkill: string | null, skillList: readonly string[]): boolean {
  if (!targetSkill) return false;
  const q = targetSkill.toLowerCase().trim();
  return skillList.some((s) => {
    const item = s.toLowerCase().trim();
    if (item === q || item.includes(q) || q.includes(item)) return true;
    if ((q === "java" || q.includes("spring")) && (item.includes("java") || item.includes("spring"))) return true;
    if ((q === "next.js" || q === "react" || q === "react.js") && (item.includes("next") || item.includes("react"))) return true;
    if ((q === "typescript" || q === "javascript") && (item.includes("typescript") || item.includes("next") || item.includes("react"))) return true;
    if (q === "python" && item.includes("python")) return true;
    if ((q === "sql server" || q === "sql" || q === "postgresql") && (item.includes("sql") || item.includes("database"))) return true;
    if (
      (q === "assistive ai" || q.includes("cloudflare") || q.includes("ai")) &&
      (item.includes("assistive") || item.includes("ai") || item.includes("glasses") || item.includes("surf") || item.includes("cloudflare"))
    ) {
      return true;
    }
    if (
      (q.includes("websocket") || q.includes("stomp") || q === "jwt" || q === "redis" || q === "minio") &&
      (item.includes("websocket") || item.includes("stomp") || item.includes("real-time") || item.includes("jwt") || item.includes("redis") || item.includes("minio"))
    ) {
      return true;
    }
    if ((q === "spring security" || q === "restful apis" || q.includes("jpa") || q.includes("hibernate")) && (item.includes("spring") || item.includes("java"))) return true;
    if (q === "zustand" && (item.includes("zustand") || item.includes("analyst") || item.includes("ai workspace"))) return true;
    if (q === "tailwind css" && (item.includes("tailwind") || item.includes("css") || item.includes("next") || item.includes("react"))) return true;
    return false;
  });
}

export const oceanZones = {
  vi: [
    { id: "top", name: "Bãi biển Nắng vàng", depth: "+5m", short: "Bãi biển", wildlife: "Chim hải âu & Sóng biển" },
    { id: "skills", name: "Dòng Hải Lưu Công Nghệ", depth: "-25m", short: "Kỹ năng", wildlife: "Ngôn ngữ, Framework & Công cụ" },
    { id: "projects", name: "Hành lang Kính Dự án", depth: "-55m", short: "Dự án", wildlife: "Cá thần tiên & Cá rạn san hô" },
    { id: "journey", name: "Rừng Tảo Hải trình", depth: "-160m", short: "Hải trình", wildlife: "Cá đuối Manta & Rùa biển xanh" },
    { id: "activity", name: "Tầng Sứa Phát quang", depth: "-340m", short: "Hoạt động", wildlife: "Sứa mặt trăng & Cá phát sáng" },
    { id: "about", name: "Khoang Quan sát & Thành tích", depth: "-560m", short: "Hồ sơ", wildlife: "Cá đuối đại dương & Sứa biển sâu" },
    { id: "contact", name: "Trạm Đáy biển", depth: "-850m", short: "Liên hệ", wildlife: "San hô đáy biển & Luồng bọt khí" },
  ],
  en: [
    { id: "top", name: "Sunlit Sandy Beach", depth: "+5m", short: "Beach", wildlife: "Soaring Seagulls & Surf Waves" },
    { id: "skills", name: "Tech Ocean Current", depth: "-25m", short: "Skills", wildlife: "Languages, Frameworks & Tools" },
    { id: "projects", name: "Glass Gallery Tanks", depth: "-55m", short: "Projects", wildlife: "Emperor Angelfish & Reef Tangs" },
    { id: "journey", name: "Kelp Forest Voyage", depth: "-160m", short: "Voyage", wildlife: "Oceanic Manta Ray & Sea Turtle" },
    { id: "activity", name: "Bioluminescent Reef", depth: "-340m", short: "Activity", wildlife: "Moon Jellyfish & Luminous Betta" },
    { id: "about", name: "Observatory & Pearls", depth: "-560m", short: "Profile", wildlife: "Deep Manta & Crystal Jellyfish" },
    { id: "contact", name: "Seabed Sanctuary", depth: "-850m", short: "Contact", wildlife: "Coral Floor & Thermal Bubbles" },
  ],
} as const;

export const projectMeta = {
  signsound: {
    category: "ai",
    depthTag: "45m · Vòm Kính Trung Tâm",
    depthTagEn: "45m · Centerpiece Tank",
    stack: ["Assistive AI", "AR Glasses", "WebRTC", "Python"],
    links: [] as readonly { label: string; href: string; kind: "github" | "demo" }[],
  },
  cinema: {
    category: "product",
    depthTag: "68m · Bể Toàn Cảnh",
    depthTagEn: "68m · Panoramic Tank",
    stack: ["Next.js", "Cinema OS", "Booking flow"],
    links: [] as readonly { label: string; href: string; kind: "github" | "demo" }[],
  },
  plants: {
    category: "fullstack",
    depthTag: "84m · Rạn San Hô",
    depthTagEn: "84m · Coral Tank",
    stack: ["Next.js", "TypeScript", "Java Spring Boot", "SQL Server"],
    links: [
      { label: "GitHub", href: "https://github.com/m-chien/TreeAffiliateWebsite", kind: "github" as const },
    ],
  },
  sports: {
    category: "product",
    depthTag: "102m · Dòng Hải Lưu",
    depthTagEn: "102m · Pelagic Tank",
    stack: ["React.js", "JavaScript", "Tailwind CSS"],
    links: [] as readonly { label: string; href: string; kind: "github" | "demo" }[],
  },
  connect: {
    category: "fullstack",
    depthTag: "118m · Tầng Sóng Âm",
    depthTagEn: "118m · Sonar Tank",
    stack: ["Spring Boot", "WebSocket/STOMP", "JWT", "Redis", "MinIO", "Next.js"],
    links: [{ label: "GitHub", href: "https://github.com/m-chien/messenger-web", kind: "github" as const }],
  },
  analyst: {
    category: "ai",
    depthTag: "135m · Hốc Ánh Sáng",
    depthTagEn: "135m · Deep Tank",
    stack: ["Next.js", "TypeScript", "Zustand", "Cloudflare Workers AI", "PostgreSQL"],
    links: [
      { label: "GitHub", href: "https://github.com/m-chien/AI-Requirements-Analyst", kind: "github" as const },
      { label: "Live demo", href: "https://ai-requirements-analyst-sqyt.vercel.app/", kind: "demo" as const },
    ],
  },
} as const;

export const projectKeys = ["signsound", "cinema", "plants", "sports", "connect", "analyst"] as const;

export const projectFilters = {
  en: [
    { key: "all", label: "All Tanks" },
    { key: "ai", label: "AI & Innovation" },
    { key: "fullstack", label: "Full-stack" },
    { key: "product", label: "Web Products" },
  ],
  vi: [
    { key: "all", label: "Tất cả" },
    { key: "ai", label: "AI & Đổi mới" },
    { key: "fullstack", label: "Full-stack" },
    { key: "product", label: "Sản phẩm Web" },
  ],
} as const;

export const copy = {
  en: {
    nav: ["Skills", "Projects", "Voyage", "Activity", "Story & Awards", "Contact"],
    talk: "Contact",
    menu: "Open menu",
    light: "Switch to Sunlit Lagoon",
    dark: "Switch to Deep Oceanarium",
    switchLanguage: "Chuyển sang tiếng Việt",
    heroName: "Tran Minh Chien",
    heroAspiration: "Aspiring Software & Web Developer — seeking an internship to craft reliable web experiences and intelligent systems.",
    play: "Dive beneath the waves",
    downloadCV: "Download CV",
    scroll: "Scroll down to dive beneath the waves",
    selectedZone: "45m · Coral Viewing Tunnel",
    selectedTitle: "Featured",
    selectedHighlight: "exhibition tanks.",
    selectedText: "Six software products displayed across panoramic viewing windows — filter by technology current to trace every connection.",
    projects: [
      {
        type: "Assistive AI · Extended Reality",
        name: "SignSound",
        badge: "SURF 2026 First Prize",
        description:
          "An assistive communication ecosystem pairing AR glasses with AI-powered video meetings, designed to make conversations more inclusive.",
      },
      {
        type: "Web platform · Product systems",
        name: "ChienCINEMA",
        badge: "Cinema OS",
        description:
          "A complete cinema ticket-booking experience with streamlined discovery, reservations, and management.",
      },
      {
        type: "Full-stack · Team project",
        name: "TreeAffiliate Website",
        badge: "Full-stack contribution",
        description:
          "A team affiliate platform where I contributed across the Next.js frontend and Java backend, from interface flow to data-backed features.",
      },
      {
        type: "E-commerce · Responsive web",
        name: "SuperSports",
        badge: "Retail experience",
        description:
          "A high-energy sports retail storefront built around clear navigation and quick product discovery.",
      },
      {
        type: "Personal project · Real-time web",
        name: "Real-time Connect",
        badge: "Personal project",
        description:
          "A personal real-time messaging and video-calling application built to make conversations immediate, clear, and seamless.",
      },
      {
        type: "Personal project · AI workspace",
        name: "AI Requirements Analyst",
        badge: "Personal project",
        description:
          "A personal AI-powered workspace for organizing requirements, clarifying questions, and keeping project work moving.",
      },
    ],
    journeyZone: "160m · Giant Kelp Cathedral",
    journeyTitle: "Voyage through",
    journeyHighlight: "deep milestones.",
    journeyText: "From academic foundations at UTE Da Nang to global hackathons and national innovation stages.",
    milestones: [
      {
        period: "2023 – 2024",
        depth: "-140m",
        role: "Core Foundations & Algorithmic Thinking",
        organization: "The University of Danang – UTE",
        description:
          "Deep-dived into Data Structures & Algorithms, Object-Oriented Programming (Java), and Database Design (SQL Server / PostgreSQL). Built foundational web systems and clean architectural habits.",
        tags: ["Java", "OOP", "SQL Server", "Algorithms"],
        highlight: "Academic Core",
      },
      {
        period: "2024 – 2025",
        depth: "-195m",
        role: "Full-stack Systems & Competitive Podiums",
        organization: "Global Hackathon & National Competitions",
        description:
          "Secured Team Podium and Runner-up at the global 'Agents, Everywhere' Hackathon. Built Next.js and Java backend features for TreeAffiliate & ChienCINEMA, and reached Top 8 nationwide on VTV3's 'New Generation Students'.",
        tags: ["Next.js", "Java Spring", "Full-stack", "VTV3 Top 8"],
        highlight: "Top 8 Nationwide",
      },
      {
        period: "2025 – 2026",
        depth: "-250m",
        role: "Deep Tech Research & Ecosystem Innovation",
        organization: "SignSound Ecosystem · Assistive AI",
        description:
          "Co-created SignSound — pairing AR smart glasses with AI video conferencing. Won First Prize at SURF 2026 Startup Innovation Festival and the Special Prize in Student Scientific Research.",
        tags: ["Assistive AI", "AR Glasses", "SURF First Prize", "Research"],
        highlight: "SURF 2026 Champion",
      },
      {
        period: "Present & Target",
        depth: "-300m",
        role: "Software / Web Developer Internship",
        organization: "Ready for High-Impact Industry Teams",
        description:
          "Ready to join a software engineering team as an intern — bringing clean full-stack execution, strong problem-solving, and rapid adaptability.",
        tags: ["Seeking Internship", "Full-stack Ready", "Fast Learner"],
        highlight: "Available Now",
      },
    ],
    activityZone: "340m · Bioluminescent Jellyfish Zone",
    activityTitle: "Living rhythm of",
    activityHighlight: "daily code.",
    activityText: "Contribution consistency and core stack telemetry from GitHub (@m-chien).",
    totalCommits: "Contributions",
    currentStreak: "Active Streak",
    peakVelocity: "Peak Velocity",
    shippingRate: "Discipline",
    totalCommitsVal: "1,384+",
    currentStreakVal: "48 days",
    peakVelocityVal: "22 / day",
    shippingRateVal: "100%",
    languagesTitle: "Stack Current Composition",
    featuredRepos: "Pinned GitHub Repositories",
    viewGitHub: "View GitHub Profile",
    storyZone: "560m · Observatory & Pearl Vault",
    storyTitle: "Technology shines brightest when people feel",
    storyHighlight: "understood.",
    storyText:
      "I'm an Information Technology student at The University of Danang – University of Technology and Education, focused on software and web development. I enjoy guiding an idea from crisp interface design through backend logic and databases into a genuinely helpful product.",
    portraitLabel: "Tran Minh Chien",
    portraitNote: "Information Technology · UTE, Da Nang",
    aboutTags: ["Seeking Internship", "Next.js + Java", "SQL Server / PostgreSQL", "Full-stack"],
    awardsTitle: "Pearls collected",
    awardsHighlight: "along the journey.",
    awards: [
      ["SURF 2026", "First Prize · Student category"],
      ["Sinh Vien The He Moi", "Top 8 Nationwide · VTV3"],
      ["Agents, Everywhere", "Global Hackathon · Team podium"],
      ["Agents, Everywhere", "Global Hackathon · Runner up"],
      ["SURF 2026", "Innovation Startup Festival"],
      ["Student Research", "Special Prize · 2025–2026"],
    ],
    footerZone: "850m · Seabed Sanctuary",
    footerStatus: "Open for internships & collaborations",
    footerTitle: "Ready to ride the",
    footerHighlight: "next wave",
    footerEnd: "together?",
    surfaceBtn: "Return to surface",
    close: "Close preview",
  },
  vi: {
    nav: ["Kỹ năng", "Bể dự án", "Hải trình", "Hoạt động", "Hồ sơ & Thành tích", "Liên hệ"],
    talk: "Liên hệ",
    menu: "Mở menu",
    light: "Chuyển sang Hồ Nắng sớm",
    dark: "Chuyển sang Thủy cung Biển sâu",
    switchLanguage: "Switch to English",
    heroName: "Trần Minh Chiến",
    heroAspiration:
      "Tìm kiếm cơ hội thực tập Software / Web Developer — mong muốn xây dựng những trải nghiệm web mượt mà và hệ thống thông minh.",
    play: "Lặn xuống thủy cung",
    downloadCV: "Tải CV",
    scroll: "Cuộn xuống để lặn qua làn sóng biển",
    selectedZone: "45m · Hành Lang Kính San Hô",
    selectedTitle: "Những bể trưng bày",
    selectedHighlight: "dự án tiêu biểu.",
    selectedText:
      "Sáu sản phẩm phần mềm trưng bày dọc đường hầm thủy cung — chọn dòng kỹ năng để soi sáng mối liên kết giữa công nghệ và sản phẩm.",
    projects: [
      {
        type: "AI hỗ trợ · Thực tế mở rộng",
        name: "SignSound",
        badge: "Giải Nhất SURF 2026",
        description:
          "Hệ sinh thái giao tiếp hỗ trợ kết hợp kính AR và họp video AI, giúp những cuộc trò chuyện trở nên dễ tiếp cận hơn.",
      },
      {
        type: "Nền tảng web · Hệ thống sản phẩm",
        name: "ChienCINEMA",
        badge: "Cinema OS",
        description: "Trải nghiệm đặt vé xem phim hoàn chỉnh, tối ưu khám phá phim, đặt chỗ và quản lý.",
      },
      {
        type: "Full-stack · Dự án nhóm",
        name: "TreeAffiliate Website",
        badge: "Đóng góp full-stack",
        description:
          "Nền tảng affiliate làm cùng nhóm, nơi mình đóng góp cả Next.js frontend lẫn Java backend — từ luồng giao diện đến các tính năng gắn với dữ liệu.",
      },
      {
        type: "Thương mại điện tử · Web responsive",
        name: "SuperSports",
        badge: "Trải nghiệm bán lẻ",
        description: "Cửa hàng thể thao giàu năng lượng với điều hướng rõ ràng và tìm kiếm sản phẩm nhanh chóng.",
      },
      {
        type: "Dự án cá nhân · Web thời gian thực",
        name: "Real-time Connect",
        badge: "Dự án cá nhân",
        description:
          "Ứng dụng nhắn tin và gọi video thời gian thực cá nhân, tập trung vào trải nghiệm trò chuyện trực quan, liền mạch.",
      },
      {
        type: "Dự án cá nhân · Không gian AI",
        name: "AI Requirements Analyst",
        badge: "Dự án cá nhân",
        description:
          "Không gian làm việc hỗ trợ bởi AI do mình phát triển để quản lý yêu cầu, câu hỏi làm rõ và thúc đẩy tiến độ dự án.",
      },
    ],
    journeyZone: "160m · Rừng Tảo Hải Trình",
    journeyTitle: "Hải trình qua những",
    journeyHighlight: "dấu mốc chiều sâu.",
    journeyText:
      "Từ nền tảng kỹ thuật tại UTE Đà Nẵng đến đấu trường hackathon quốc tế và những sân chơi đổi mới sáng tạo toàn quốc.",
    milestones: [
      {
        period: "2023 – 2024",
        depth: "-140m",
        role: "Nền tảng Kỹ thuật & Tư duy Thuật toán",
        organization: "ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng (UTE)",
        description:
          "Nghiên cứu chuyên sâu Cấu trúc dữ liệu & Giải thuật, Lập trình hướng đối tượng (Java), Cơ sở dữ liệu quan hệ (SQL Server, PostgreSQL). Xây dựng ứng dụng web nền tảng và thói quen clean code.",
        tags: ["Java", "OOP", "SQL Server", "Thuật toán"],
        highlight: "Nền tảng học thuật",
      },
      {
        period: "2024 – 2025",
        depth: "-195m",
        role: "Hệ thống Full-stack & Đấu trường Cuộc thi",
        organization: "Hackathon Quốc tế & Sân chơi Toàn quốc",
        description:
          "Đạt Podium và giải Á quân tại Hackathon toàn cầu 'Agents, Everywhere'. Đóng góp full-stack Next.js và Java cho TreeAffiliate, ChienCINEMA và lọt Top 8 Toàn quốc 'Sinh viên Thế hệ mới' trên VTV3.",
        tags: ["Next.js", "Java Spring", "Full-stack", "VTV3 Top 8"],
        highlight: "Top 8 Toàn quốc",
      },
      {
        period: "2025 – 2026",
        depth: "-250m",
        role: "Nghiên cứu Công nghệ cao & Đổi mới Sáng tạo",
        organization: "Hệ sinh thái SignSound · Assistive AI",
        description:
          "Đồng sáng lập & phát triển SignSound — tích hợp kính AR thông minh và họp video AI. Đạt Giải Nhất khởi nghiệp đổi mới sáng tạo SURF 2026 và Giải Đặc biệt NCKH Sinh viên.",
        tags: ["Assistive AI", "Kính AR", "SURF Giải Nhất", "NCKH"],
        highlight: "SURF 2026 Quán quân",
      },
      {
        period: "Hiện tại & Mục tiêu",
        depth: "-300m",
        role: "Sẵn sàng Thực tập Software / Web Developer",
        organization: "Đóng góp giá trị thực tế cho Doanh nghiệp",
        description:
          "Sẵn sàng gia nhập đội ngũ kỹ thuật với vai trò thực tập sinh Web / Software Developer — đem tư duy giải quyết vấn đề, tinh thần trách nhiệm và tốc độ học hỏi nhanh vào sản phẩm thực tế.",
        tags: ["Tìm kiếm thực tập", "Full-stack", "Học hỏi nhanh"],
        highlight: "Sẵn sàng ngay",
      },
    ],
    activityZone: "340m · Tầng Sứa Phát Quang",
    activityTitle: "Nhịp đập phát sáng",
    activityHighlight: "từ từng dòng code.",
    activityText: "Hoạt động commit thực tế và phân bổ công nghệ trên GitHub (@m-chien).",
    totalCommits: "Đóng góp",
    currentStreak: "Chuỗi liên tục",
    peakVelocity: "Ngày cao điểm",
    shippingRate: "Kỷ luật",
    totalCommitsVal: "1.384+",
    currentStreakVal: "48 ngày",
    peakVelocityVal: "22 / ngày",
    shippingRateVal: "100%",
    languagesTitle: "Thành phần dòng công nghệ",
    featuredRepos: "Kho lưu trữ nổi bật trên GitHub",
    viewGitHub: "Xem GitHub cá nhân",
    storyZone: "560m · Khoang Quan Sát & Vòm Ngọc",
    storyTitle: "Công nghệ giàu sức sống nhất khi khiến con người được",
    storyHighlight: "thấu hiểu.",
    storyText:
      "Mình là sinh viên Công nghệ Thông tin tại Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng, định hướng Software và Web Development. Mình thích đồng hành cùng một ý tưởng từ giao diện tinh tế, logic backend đến cơ sở dữ liệu để tạo thành sản phẩm rõ ràng và hữu ích.",
    portraitLabel: "Trần Minh Chiến",
    portraitNote: "Công nghệ Thông tin · UTE Đà Nẵng",
    aboutTags: ["Tìm cơ hội thực tập", "Next.js + Java", "SQL Server / PostgreSQL", "Full-stack"],
    awardsTitle: "Những viên ngọc thành tích",
    awardsHighlight: "trên hải trình.",
    awards: [
      ["SURF 2026", "Giải Nhất · Bảng sinh viên"],
      ["Sinh viên Thế hệ mới", "Top 8 Sinh viên Thế hệ mới · VTV3"],
      ["Agents, Everywhere", "Global Hackathon · Giải cùng đội"],
      ["Agents, Everywhere", "Global Hackathon · Á quân"],
      ["SURF 2026", "Lễ hội khởi nghiệp đổi mới sáng tạo"],
      ["Nghiên cứu sinh viên", "Giải Đặc biệt · 2025–2026"],
    ],
    footerZone: "850m · Trạm Đáy Biển",
    footerStatus: "Sẵn sàng thực tập & hợp tác",
    footerTitle: "Cùng nhau đón",
    footerHighlight: "làn sóng",
    footerEnd: "tiếp theo.",
    surfaceBtn: "Trồi lên mặt nước",
    close: "Đóng xem ảnh",
  },
} as const;
