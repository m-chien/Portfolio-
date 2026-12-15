import type { Language } from "./aquarium-data";

export interface CabinDeskProject {
  id: "signsound" | "connect" | "analyst" | "plants";
  name: string;
  tag: string;
  caption: string;
  story: string;
  stack: readonly string[];
  tilt: string;
  href?: string;
  demoHref?: string;
}

export interface DeskCraftGroup {
  label: string;
  items: readonly string[];
}

export interface CastleMemoryPhoto {
  id: string;
  title: string;
  caption: string;
  year: string;
  awardIndex: number;
  tilt: string;
}

export interface CastleLetter {
  id: string;
  title: string;
  body: string;
}

export interface ForestStoryLocale {
  gateEyebrow: string;
  gateGreeting: string;
  gateIntro: string;
  gateCta: string;
  gateHint: string;

  cabinExtTag: string;
  cabinExtTitle: string;
  cabinExtLead: string;
  cabinExtBio: string;
  cabinExtFacts: readonly { label: string; value: string }[];
  cabinExtCta: string;

  cabinInTag: string;
  cabinInLeftTitle: string;
  cabinInLeftSub: string;
  deskCraftGroups: readonly DeskCraftGroup[];
  cabinInRightTitle: string;
  cabinInRightSub: string;
  cabinProjects: readonly CabinDeskProject[];
  cabinInNextCta: string;

  castleTag: string;
  castleTitle: string;
  castleSub: string;
  castlePhotos: readonly CastleMemoryPhoto[];
  castlePhotoHint: string;
  castleLettersTitle: string;
  castleLetters: readonly CastleLetter[];

  campTag: string;
  campSalutation: string;
  campTitle: string;
  campLetterBody: string;
  campSignatureRole: string;
  campAvailability: string;
  campCopyEmail: string;
  campDownloadCv: string;
  campBackBeach: string;
}

export const forestJournalData: Record<Language, ForestStoryLocale> = {
  vi: {
    gateEyebrow: "0m · Lối vào khu rừng nhỏ",
    gateGreeting: "Chào bạn, mình là Trần Minh Chiến.",
    gateIntro:
      "Nếu bên biển là nơi trưng bày sản phẩm, thì lối mòn rừng này dẫn bạn ghé thăm túp lều gỗ nơi mình học và viết code, qua lâu đài đá lưu giữ những kỷ niệm thi đấu, rồi ngồi xuống bên đống lửa trại lúc hoàng hôn.",
    gateCta: "Đi theo lối mòn tới túp lều",
    gateHint: "Lăn chuột nhẹ để bước sâu vào rừng — tự dừng êm ở mỗi địa điểm",

    cabinExtTag: "230m · Túp lều gỗ giữa rừng",
    cabinExtTitle: "Góc trú ẩn nhỏ của một sinh viên CNTT yêu làm sản phẩm.",
    cabinExtLead:
      "Mình là sinh viên năm 4 ngành Công nghệ Thông tin tại Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng (GPA 3.58/4.0).",
    cabinExtBio:
      "Mình thích cảm giác biến một ý tưởng trên giấy nháp thành ứng dụng chạy thật: từ giao diện mượt mà với React/Next.js cho tới luồng API bảo mật bằng Java Spring Boot và cơ sở dữ liệu quan hệ phía sau.",
    cabinExtFacts: [
      { label: "Định hướng", value: "Thực tập sinh Full-stack / Web Developer" },
      { label: "Nền tảng chính", value: "Java Spring Boot · Next.js · TypeScript · SQL Server" },
      { label: "Ngoại ngữ", value: "Tiếng Anh (Trung cấp · đọc tài liệu gốc tốt)" },
    ],
    cabinExtCta: "Mở cửa bước vào trong lều",

    cabinInTag: "470m · Bên trong túp lều gỗ · Góc bàn làm việc",
    cabinInLeftTitle: "Đồ nghề trên mặt bàn",
    cabinInLeftSub: "Những ngôn ngữ & công cụ mình dùng thường xuyên nhất",
    deskCraftGroups: [
      {
        label: "Ngôn ngữ",
        items: ["Java", "TypeScript", "JavaScript", "Python", "SQL"],
      },
      {
        label: "Backend",
        items: ["Spring Boot", "Spring Security", "RESTful APIs", "JWT", "JPA / Hibernate", "WebSocket / STOMP"],
      },
      {
        label: "Frontend",
        items: ["Next.js", "React.js", "Tailwind CSS", "Zustand"],
      },
      {
        label: "Dữ liệu, DevOps & AI",
        items: ["SQL Server", "PostgreSQL", "Redis", "MinIO", "Docker", "Git & GitHub", "Cloudflare Workers AI", "NumPy · Pandas · Scikit-learn"],
      },
    ],
    cabinInRightTitle: "Bản thảo từ góc bàn này",
    cabinInRightSub: "Chạm từng tấm ảnh ghim để đọc câu chuyện phía sau",
    cabinProjects: [
      {
        id: "signsound",
        name: "SignSound",
        tag: "Giải Nhất SURF 2026",
        caption: "Kính AR & họp video AI",
        story:
          "Dự án tâm huyết nhất của mình — kết nối kính AR thông minh với phòng họp video AI để người khiếm thính đọc phụ đề và giao tiếp hai chiều tự nhiên.",
        stack: ["Assistive AI", "AR Glasses", "Python", "WebRTC"],
        tilt: "-rotate-2",
      },
      {
        id: "connect",
        name: "Real-time Connect",
        tag: "Spring Boot · WebSocket",
        caption: "Nhắn tin thời gian thực",
        story:
          "Hệ thống nhắn tin tự dựng trọn luồng bằng Spring Boot, WebSocket/STOMP, xác thực JWT Access/Refresh Token, caching Redis và lưu tệp đính kèm qua MinIO.",
        stack: ["Spring Boot", "WebSocket/STOMP", "JWT", "Redis", "MinIO"],
        tilt: "rotate-2",
        href: "https://github.com/m-chien/messenger-web",
      },
      {
        id: "analyst",
        name: "AI Requirements Analyst",
        tag: "Live SaaS · Vercel",
        caption: "Phân tích yêu cầu AI",
        story:
          "Nền tảng SaaS tích hợp Cloudflare Workers AI bóc tách tài liệu thô thành Requirements, User Stories và cảnh báo xung đột — quản lý state bằng Zustand.",
        stack: ["Next.js", "TypeScript", "Zustand", "Cloudflare Workers AI"],
        tilt: "-rotate-1",
        href: "https://github.com/m-chien/AI-Requirements-Analyst",
        demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
      },
      {
        id: "plants",
        name: "TreeAffiliate",
        tag: "Full-stack Team",
        caption: "Next.js + Java Spring",
        story:
          "Nền tảng bán cây xanh & tiếp thị liên kết làm cùng nhóm — mình phụ trách luồng giao diện Next.js nối API Java Spring Boot và lược đồ SQL Server.",
        stack: ["Next.js", "Java Spring Boot", "SQL Server"],
        tilt: "rotate-1",
        href: "https://github.com/m-chien/TreeAffiliateWebsite",
      },
    ],
    cabinInNextCta: "Rời lều tới Lâu đài đá cổ",

    castleTag: "710m · Lâu đài đá cổ phủ rêu",
    castleTitle: "Những cột mốc & kỷ niệm khó quên.",
    castleSub: "Mỗi bức ảnh là một lần bước ra khỏi vùng an toàn để thử sức ở các sân chơi lớn.",
    castlePhotos: [
      { id: "surf", title: "Giải Nhất SURF 2026", caption: "Khởi nghiệp Đổi mới Sáng tạo · SignSound", year: "2026", awardIndex: 0, tilt: "-rotate-2" },
      { id: "vtv3", title: "Top 8 Sinh viên Thế hệ mới", caption: "Truyền hình quốc gia VTV3", year: "2025", awardIndex: 1, tilt: "rotate-2" },
      { id: "hack", title: "Á quân Global Hackathon", caption: "Agents, Everywhere · Giải đội & Á quân", year: "2025", awardIndex: 2, tilt: "-rotate-1" },
      { id: "nckh", title: "Giải Đặc biệt NCKH", caption: "Nghiên cứu Khoa học Sinh viên", year: "2026", awardIndex: 5, tilt: "rotate-1" },
    ],
    castlePhotoHint: "Chạm vào bất kỳ bức ảnh nào để phóng to ảnh gốc",
    castleLettersTitle: "Vài dòng tự sự dọc đường",
    castleLetters: [
      {
        id: "strength",
        title: "Mình mang lại gì khi vào team thực tập?",
        body: "Mình có thể làm việc êm ở cả frontend lẫn backend: chăm chút giao diện dễ dùng với Next.js/React, đồng thời nắm chắc Java Spring Boot, bảo mật JWT và SQL để hiểu rõ đường đi của dữ liệu. Gặp lỗi lạ mình chủ động đọc docs, dựng bản tái hiện nhỏ rồi mới trao đổi gọn với mentor.",
      },
      {
        id: "surf-vtv3",
        title: "Điều mình học được từ SURF 2026 & VTV3",
        body: "Áp lực thật sự không nằm ở những đêm thức trắng viết code, mà là làm sao để một hệ thống kính AR + AI phức tạp chạy mượt trước giám khảo và ống kính truyền hình trong vài phút. Mình học cách bỏ tính năng thừa, lắng nghe người dùng thật và giữ bình tĩnh khi demo trực tiếp.",
      },
      {
        id: "learning",
        title: "Cách mình học một công nghệ mới",
        body: "Mình học nhanh nhất qua việc tự làm một luồng nhỏ chạy xuyên suốt ngay ngày đầu tiên — ví dụ khi học Redis, MinIO hay WebSocket/STOMP, mình gắn thẳng vào dự án chat thật để va chạm edge-case thay vì chỉ đọc lý thuyết suông.",
      },
    ],

    campTag: "950m · Bến lửa trại hoàng hôn",
    campSalutation: "Gửi anh/chị & những người bạn đồng hành,",
    campTitle: "Cảm ơn bạn đã đi hết khu rừng nhỏ này.",
    campLetterBody:
      "Mình đang tìm kiếm cơ hội thực tập Software / Web Developer (Full-stack Java & Next.js) để được cọ xát với codebase thật, học hỏi từ code review của đội ngũ và đóng góp giá trị cụ thể mỗi ngày. Nếu bạn thấy chúng ta hợp nhịp, rất mong được trò chuyện thêm qua một ly cà phê hoặc buổi phỏng vấn ngắn!",
    campSignatureRole: "Trần Minh Chiến · Sinh viên CNTT năm 4 · UTE Đà Nẵng",
    campAvailability: "Sẵn sàng bắt đầu ngay · Đà Nẵng / Hybrid / Remote",
    campCopyEmail: "Sao chép Email",
    campDownloadCv: "Tải CV (PDF)",
    campBackBeach: "Trở về Bãi biển",
  },
  en: {
    gateEyebrow: "0m · Woodland Trailhead",
    gateGreeting: "Hi, I’m Tran Minh Chien.",
    gateIntro:
      "While the ocean side showcases finished work, this forest trail invites you to my wooden study cabin, through a mossy stone sanctuary of competition memories, and finally to a warm twilight campfire.",
    gateCta: "Follow the trail to the cabin",
    gateHint: "Scroll gently to walk deeper — pauses softly at each landmark",

    cabinExtTag: "230m · The Wooden Forest Cabin",
    cabinExtTitle: "A quiet corner of an IT student who loves shipping real software.",
    cabinExtLead:
      "I’m a fourth-year Information Technology student at The University of Danang – UTE (GPA 3.58/4.0).",
    cabinExtBio:
      "I love turning rough notebook sketches into dependable web products — bridging responsive React & Next.js interfaces with layered Java Spring Boot APIs and clean relational databases.",
    cabinExtFacts: [
      { label: "Seeking", value: "Software / Full-stack Web Developer Intern" },
      { label: "Core craft", value: "Java Spring Boot · Next.js · TypeScript · SQL Server" },
      { label: "Language", value: "English (Intermediate · comfortable with docs & teamwork)" },
    ],
    cabinExtCta: "Step inside the cabin",

    cabinInTag: "470m · Inside the Cabin · Study Desk",
    cabinInLeftTitle: "Tools on my desk",
    cabinInLeftSub: "Languages, frameworks & infrastructure I use regularly",
    deskCraftGroups: [
      {
        label: "Languages",
        items: ["Java", "TypeScript", "JavaScript", "Python", "SQL"],
      },
      {
        label: "Backend",
        items: ["Spring Boot", "Spring Security", "RESTful APIs", "JWT", "JPA / Hibernate", "WebSocket / STOMP"],
      },
      {
        label: "Frontend",
        items: ["Next.js", "React.js", "Tailwind CSS", "Zustand"],
      },
      {
        label: "Data, DevOps & AI",
        items: ["SQL Server", "PostgreSQL", "Redis", "MinIO", "Docker", "Git & GitHub", "Cloudflare Workers AI", "NumPy · Pandas · Scikit-learn"],
      },
    ],
    cabinInRightTitle: "Built from this desk",
    cabinInRightSub: "Click any pinned snapshot to read its build story",
    cabinProjects: [
      {
        id: "signsound",
        name: "SignSound",
        tag: "SURF 2026 First Prize",
        caption: "AR Glasses & AI Meeting",
        story:
          "My proudest team creation — pairing AR smart glasses with AI video meetings so deaf and hard-of-hearing users can follow live conversations naturally.",
        stack: ["Assistive AI", "AR Glasses", "Python", "WebRTC"],
        tilt: "-rotate-2",
      },
      {
        id: "connect",
        name: "Real-time Connect",
        tag: "Spring Boot · WebSocket",
        caption: "Live Messaging System",
        story:
          "A real-time chat system built end-to-end with Spring Boot, WebSocket/STOMP, JWT Access/Refresh tokens, Redis token caching, and MinIO attachment storage.",
        stack: ["Spring Boot", "WebSocket/STOMP", "JWT", "Redis", "MinIO"],
        tilt: "rotate-2",
        href: "https://github.com/m-chien/messenger-web",
      },
      {
        id: "analyst",
        name: "AI Requirements Analyst",
        tag: "Live SaaS · Vercel",
        caption: "AI Spec Workspace",
        story:
          "A SaaS platform powered by Cloudflare Workers AI that extracts requirements, user stories, and risk conflicts from raw documents with a Zustand review workflow.",
        stack: ["Next.js", "TypeScript", "Zustand", "Cloudflare Workers AI"],
        tilt: "-rotate-1",
        href: "https://github.com/m-chien/AI-Requirements-Analyst",
        demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
      },
      {
        id: "plants",
        name: "TreeAffiliate",
        tag: "Full-stack Team",
        caption: "Next.js + Java Spring",
        story:
          "A team plant-commerce & affiliate platform where I contributed across Next.js UI flows, Java Spring Boot endpoints, and SQL Server database modeling.",
        stack: ["Next.js", "Java Spring Boot", "SQL Server"],
        tilt: "rotate-1",
        href: "https://github.com/m-chien/TreeAffiliateWebsite",
      },
    ],
    cabinInNextCta: "Walk onward to the Stone Castle",

    castleTag: "710m · Mossy Stone Sanctuary",
    castleTitle: "Milestones & memories along the way.",
    castleSub: "Each snapshot marks a moment stepping outside my comfort zone on national and global stages.",
    castlePhotos: [
      { id: "surf", title: "SURF 2026 First Prize", caption: "Startup Innovation Festival · SignSound", year: "2026", awardIndex: 0, tilt: "-rotate-2" },
      { id: "vtv3", title: "Top 8 Nationwide · VTV3", caption: "New Generation Students", year: "2025", awardIndex: 1, tilt: "rotate-2" },
      { id: "hack", title: "Global Hackathon Runner-up", caption: "Agents, Everywhere · Team Podium", year: "2025", awardIndex: 2, tilt: "-rotate-1" },
      { id: "nckh", title: "Special Research Prize", caption: "Student Scientific Research", year: "2026", awardIndex: 5, tilt: "rotate-1" },
    ],
    castlePhotoHint: "Click any photo to view full resolution",
    castleLettersTitle: "Short notes from the trail",
    castleLetters: [
      {
        id: "strength",
        title: "What I bring to an internship team",
        body: "I move comfortably across frontend and backend: crafting clean React/Next.js screens while understanding Java Spring Boot services, JWT auth, and SQL schemas underneath. When blocked, I dig into official docs and build small reproductions before bringing clear context to mentors.",
      },
      {
        id: "surf-vtv3",
        title: "Biggest lesson from SURF 2026 & VTV3",
        body: "The hardest challenge wasn’t coding late nights — it was making AR smart glasses and AI video translation work reliably live on national TV in minutes. It taught me to strip away bloat, listen to real users, and stay calm under pressure.",
      },
      {
        id: "learning",
        title: "How I pick up new tools quickly",
        body: "I learn fastest by shipping a working slice inside a real project — when picking up Redis, MinIO, or WebSocket/STOMP, I wired them straight into my messaging app to hit real edge cases rather than reading passively.",
      },
    ],

    campTag: "950m · Twilight Campfire Clearing",
    campSalutation: "Dear hiring team & fellow builders,",
    campTitle: "Thanks for walking all the way through my woods.",
    campLetterBody:
      "I’m looking for a Software / Full-stack Web Developer Internship (Java Spring Boot & Next.js) where I can learn from real production codebases, grow through thoughtful code reviews, and deliver dependable work every day. I’d love to connect over a quick chat or interview!",
    campSignatureRole: "Tran Minh Chien · 4th-year IT Student · UTE Da Nang",
    campAvailability: "Available immediately · Da Nang / Hybrid / Remote",
    campCopyEmail: "Copy Email",
    campDownloadCv: "Download CV (PDF)",
    campBackBeach: "Return to Beach",
  },
};
