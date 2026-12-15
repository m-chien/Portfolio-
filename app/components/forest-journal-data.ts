import type { Language } from "./aquarium-data";

export interface BlueprintNode {
  id: string;
  step: string;
  title: string;
  tech: string;
  role: string;
  solved: string;
}

export interface SystemBlueprint {
  id: string;
  name: string;
  badge: string;
  summary: string;
  href?: string;
  demoHref?: string;
  nodes: readonly BlueprintNode[];
}

export interface SkillBranch {
  id: string;
  name: string;
  subtitle: string;
  mastery: string;
  proof: string;
  skills: readonly { name: string; level: number; note: string }[];
}

export interface CampfireQA {
  id: string;
  question: string;
  shortTag: string;
  answer: string;
  highlights: readonly string[];
}

export interface PassportStamp {
  id: string;
  title: string;
  sub: string;
  year: string;
  awardIndex: number; // Links straight to PhotoLightbox!
  tilt: string;
  color: "gold" | "emerald" | "amber" | "teal";
}

export const forestJournalData: Record<
  Language,
  {
    gateEyebrow: string;
    gateSubtitle: string;
    gatePhilosophy: string;
    gateCoords: readonly string[];
    gateCta: string;
    gateHint: string;
    blueprintEyebrow: string;
    blueprintTitle: string;
    blueprintHighlight: string;
    blueprintHint: string;
    blueprints: readonly SystemBlueprint[];
    treeEyebrow: string;
    treeTitle: string;
    treeHighlight: string;
    treeCoreLabel: string;
    treeCoreSub: string;
    branches: readonly SkillBranch[];
    campfireEyebrow: string;
    campfireTitle: string;
    campfireHighlight: string;
    campfirePromptHint: string;
    campfireHostRole: string;
    qas: readonly CampfireQA[];
    passportEyebrow: string;
    passportHeader: string;
    passportCode: string;
    passportHolderLabel: string;
    passportRoleLabel: string;
    passportRoleVal: string;
    passportBaseLabel: string;
    passportBaseVal: string;
    passportStatusLabel: string;
    passportStatusVal: string;
    passportStampsTitle: string;
    passportStampHint: string;
    stamps: readonly PassportStamp[];
  }
> = {
  vi: {
    gateEyebrow: "0m · Sổ Tay Kỹ Sư & Hành Trình Tư Duy",
    gateSubtitle: "Khác với Thủy cung trưng bày sản phẩm — khu rừng này mở ra cách mình thiết kế kiến trúc, rèn kỹ năng và giải quyết bài toán thực tế.",
    gatePhilosophy: "“Code tốt không chỉ chạy đúng trên máy mình, mà phải rõ ràng cho đồng đội và chạm tới trải nghiệm người dùng.”",
    gateCoords: ["16°04'N · Đà Nẵng", "CNTT · ĐH SPKT (UTE)", "Full-stack & Assistive AI"],
    gateCta: "Mở sơ đồ kiến trúc (230m)",
    gateHint: "Lăn chuột để tiến sâu qua từng trạm — tự động khựng lại ở mỗi trảng để dễ đọc",
    blueprintEyebrow: "230m · Sơ Đồ Kiến Trúc Hệ Thống",
    blueprintTitle: "Cách mình thiết kế",
    blueprintHighlight: "luồng dữ liệu & hệ thống.",
    blueprintHint: "Bấm vào từng khối kiến trúc bên dưới để soi vai trò và bài toán kỹ thuật đã xử lý",
    blueprints: [
      {
        id: "signsound",
        name: "SignSound · AR & Assistive AI",
        badge: "Giải Nhất SURF 2026",
        summary: "Luồng chuyển đổi ngôn ngữ ký hiệu & giọng nói thời gian thực kết nối kính AR thông minh với phòng họp trực tuyến.",
        nodes: [
          {
            id: "capture",
            step: "01 · INPUT",
            title: "Kính AR & Camera Stream",
            tech: "WebRTC · Video Feed",
            role: "Thu nhận luồng hình ảnh cử chỉ tay và âm thanh hội thoại liên tục với độ trễ thấp.",
            solved: "Tối ưu khung hình truyền tải ổn định trong điều kiện mạng di động không đồng đều.",
          },
          {
            id: "ai-core",
            step: "02 · AI CORE",
            title: "Nhận diện & Chuyển ngữ AI",
            tech: "Python · Assistive AI",
            role: "Phân tích chuỗi cử chỉ ký hiệu và giọng nói song song để tạo phụ đề hai chiều tức thì.",
            solved: "Giảm trễ xử lý bằng cơ chế tách luồng frame và gom ngữ cảnh câu tự nhiên.",
          },
          {
            id: "sync",
            step: "03 · SYNC",
            title: "Đồng bộ Phòng họp Video",
            tech: "WebSockets · Room State",
            role: "Phát luồng phụ đề thời gian thực tới đồng thời kính AR và giao diện người tham gia.",
            solved: "Đảm bảo thứ tự hiển thị tin nhắn & phụ đề khớp chính xác giữa nhiều thiết bị.",
          },
          {
            id: "hud",
            step: "04 · OUTPUT",
            title: "Hiển thị Kính AR & Web HUD",
            tech: "Responsive UI · Low-glare HUD",
            role: "Trình chiếu phụ đề trực quan trong tầm mắt giúp người khiếm thính giao tiếp tự nhiên.",
            solved: "Thiết kế tương phản cao, cỡ chữ đọc lướt nhanh mà không che khuất người đối diện.",
          },
        ],
      },
      {
        id: "treeaffiliate",
        name: "TreeAffiliate · Full-stack Platform",
        badge: "Next.js + Java Spring",
        summary: "Kiến trúc tách lớp giữa giao diện Next.js hiện đại, API bảo mật Java Spring và hệ cơ sở dữ liệu SQL Server.",
        href: "https://github.com/m-chien/TreeAffiliateWebsite",
        nodes: [
          {
            id: "ui",
            step: "01 · FRONTEND",
            title: "Next.js Storefront & Portal",
            tech: "Next.js · Tailwind CSS",
            role: "Trình bày danh mục cây xanh, giỏ hàng, dashboard cộng tác viên và link giới thiệu.",
            solved: "Tổ chức component tái sử dụng rõ ràng, tối ưu tốc độ tải trang và responsive mobile.",
          },
          {
            id: "api",
            step: "02 · GATEWAY",
            title: "REST API & Phân quyền",
            tech: "Java Spring · Auth Layer",
            role: "Xử lý xác thực phiên, kiểm tra dữ liệu đầu vào và định tuyến nghiệp vụ an toàn.",
            solved: "Chuẩn hóa cấu trúc response lỗi & tách biệt rõ Controller – Service – Repository.",
          },
          {
            id: "engine",
            step: "03 · BUSINESS",
            title: "Động cơ Tracking Hoa hồng",
            tech: "Java Business Logic",
            role: "Ghi nhận mã giới thiệu affiliate, tính hoa hồng theo tầng đơn hàng và trạng thái duyệt.",
            solved: "Ngăn trùng lặp đơn hoa hồng và giữ tính nhất quán khi nhiều yêu cầu cập nhật cùng lúc.",
          },
          {
            id: "db",
            step: "04 · DATABASE",
            title: "Lưu trữ Quan hệ & Báo cáo",
            tech: "SQL Server · Relational Schema",
            role: "Thiết kế bảng đơn hàng, người dùng, cây liên kết affiliate và truy vấn thống kê nhanh.",
            solved: "Chuẩn hóa khóa ngoại & tối ưu truy vấn tổng hợp doanh thu theo cộng tác viên.",
          },
        ],
      },
      {
        id: "connect",
        name: "Real-time Connect · Messaging OS",
        badge: "WebSockets + AI Workspace",
        summary: "Hệ thống giao tiếp tức thời độ trễ thấp với nhắn tin thời gian thực, trạng thái trực tuyến và gọi video.",
        href: "https://github.com/m-chien/messenger-web",
        demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
        nodes: [
          {
            id: "client",
            step: "01 · CLIENT",
            title: "Giao diện Chat Thời gian thực",
            tech: "Next.js · Optimistic UI",
            role: "Hiển thị tin nhắn tức thì, trạng thái đang nhập và chuyển đổi phòng trò chuyện mượt mà.",
            solved: "Cập nhật UI lạc quan (optimistic update) giúp người dùng không cảm thấy khựng khi gửi.",
          },
          {
            id: "ws",
            step: "02 · SOCKET",
            title: "Kênh Kết nối Song công",
            tech: "WebSockets · Signaling",
            role: "Duy trì kết nối hai chiều cho tin nhắn đẩy tức thì và tín hiệu thiết lập cuộc gọi video.",
            solved: "Xử lý tự động kết nối lại (reconnect) và đồng bộ trạng thái online/offline ổn định.",
          },
          {
            id: "backend",
            step: "03 · SERVER",
            title: "Bộ Định tuyến & Phiên",
            tech: "Java Backend · Event Hub",
            role: "Quản lý phòng chat, phân phối sự kiện đúng người nhận và lưu vết lịch sử hội thoại.",
            solved: "Phân tách sự kiện tin nhắn và tín hiệu cuộc gọi giúp dễ mở rộng thêm tính năng nhóm.",
          },
          {
            id: "persist",
            step: "04 · STORAGE",
            title: "Lịch sử & Tìm kiếm Nhanh",
            tech: "PostgreSQL · Indexing",
            role: "Lưu trữ bền vững tin nhắn, tệp đính kèm và phân trang mượt khi cuộn lịch sử dài.",
            solved: "Tải lịch sử theo từng trang (cursor pagination) tránh quá tải bộ nhớ trình duyệt.",
          },
        ],
      },
    ],
    treeEyebrow: "470m · Cổ Thụ Kỹ Năng RPG",
    treeTitle: "Bản đồ năng lực",
    treeHighlight: "theo 4 nhánh thực chiến.",
    treeCoreLabel: "Trần Minh Chiến",
    treeCoreSub: "Full-stack Core",
    branches: [
      {
        id: "frontend",
        name: "Frontend Craft",
        subtitle: "Next.js · React · Giao diện mượt",
        mastery: "Trọng tâm · 90%",
        proof: "Xây dựng trọn vẹn UI tương tác cho ChienCINEMA, SuperSports, Real-time Connect & Portfolio 2 thế giới này.",
        skills: [
          { name: "Next.js & React", level: 90, note: "App Router, component architecture, state flow" },
          { name: "TypeScript & Modern JS", level: 86, note: "Strict typing, clean async & modular hooks" },
          { name: "Tailwind CSS & Motion", level: 92, note: "Responsive layout, micro-interactions, 60fps Canvas" },
        ],
      },
      {
        id: "backend",
        name: "Java Backend",
        subtitle: "Java Core · Spring · Clean OOP",
        mastery: "Nền tảng vững · 88%",
        proof: "Thiết kế REST API, phân lớp nghiệp vụ và xử lý logic dữ liệu trong TreeAffiliate & Real-time Connect.",
        skills: [
          { name: "Java & OOP Architecture", level: 90, note: "Cấu trúc dữ liệu, giải thuật & hướng đối tượng chuẩn" },
          { name: "Java Spring Backend", level: 84, note: "RESTful APIs, Service layer & xác thực người dùng" },
          { name: "Clean Code & Git Workflow", level: 88, note: "1.384+ đóng góp GitHub, làm việc nhóm theo branch" },
        ],
      },
      {
        id: "ai",
        name: "AI & Đổi Mới",
        subtitle: "Assistive AI · Python · Prompt Flow",
        mastery: "Đạt giải quốc gia · 82%",
        proof: "Đồng sáng lập SignSound (Giải Nhất SURF 2026) và xây dựng AI Requirements Analyst chạy thực tế trên Vercel.",
        skills: [
          { name: "Python & AI Integration", level: 82, note: "Tích hợp mô hình nhận diện & xử lý ngôn ngữ tự nhiên" },
          { name: "AI Workspace Design", level: 86, note: "Biến AI thành công cụ phân tích yêu cầu rõ ràng cho dev" },
          { name: "Rapid Hackathon Prototyping", level: 90, note: "Á quân Global Hackathon 'Agents, Everywhere'" },
        ],
      },
      {
        id: "data",
        name: "Data & Real-time",
        subtitle: "SQL Server · PostgreSQL · WebSockets",
        mastery: "Thực chiến · 84%",
        proof: "Thiết kế lược đồ quan hệ nhiều bảng, truy vấn báo cáo và đồng bộ tin nhắn/cuộc gọi thời gian thực.",
        skills: [
          { name: "SQL Server & PostgreSQL", level: 85, note: "Thiết kế ERD, chuẩn hóa khóa ngoại & tối ưu truy vấn" },
          { name: "WebSockets & WebRTC", level: 80, note: "Truyền tải sự kiện hai chiều & gọi video thời gian thực" },
          { name: "Deploy & Vercel CI/CD", level: 86, note: "Đưa sản phẩm từ local lên production ổn định" },
        ],
      },
    ],
    campfireEyebrow: "710m · Lửa Trại Hỏi Đáp Nhà Tuyển Dụng",
    campfireTitle: "Ngồi xuống trò chuyện",
    campfireHighlight: "trước buổi phỏng vấn.",
    campfirePromptHint: "Chọn một câu hỏi bên trái để nghe mình chia sẻ thẳng thắn:",
    campfireHostRole: "Trần Minh Chiến · Đang trực tuyến bên lửa trại",
    qas: [
      {
        id: "strength",
        question: "Điểm mạnh lớn nhất của bạn khi gia nhập team thực tập là gì?",
        shortTag: "Điểm mạnh",
        answer:
          "Mình có thể làm việc trơn tru ở cả hai đầu: đủ kỹ tính về giao diện để sản phẩm trông gọn gàng, mượt mà cho người dùng, đồng thời nắm vững Java và cơ sở dữ liệu để hiểu rõ luồng API phía sau. Khi gặp bug hay công nghệ lạ, mình chủ động tự tìm tài liệu, dựng bản thử nhỏ rồi trao đổi rõ ràng với mentor thay vì ngồi chờ.",
        highlights: ["Tư duy Full-stack Next.js + Java", "Chủ động tự học nhanh", "Tỉ mỉ trải nghiệm người dùng"],
      },
      {
        id: "why-intern",
        question: "Vì sao bạn đang tìm kiếm vị trí thực tập Software / Web Developer?",
        shortTag: "Mục tiêu thực tập",
        answer:
          "Sau nhiều dự án cá nhân, dự án nhóm và các cuộc thi, điều mình khao khát nhất bây giờ là được cọ xát với codebase thật của doanh nghiệp — học cách review code, tối ưu hiệu năng ở quy mô người dùng thực và phối hợp theo quy trình Agile bài bản để trưởng thành nhanh thành một kỹ sư phần mềm tin cậy.",
        highlights: ["Muốn va chạm dự án production thật", "Ham học code review & quy trình team", "Gắn bó lâu dài nếu phù hợp"],
      },
      {
        id: "awards-story",
        question: "Kỷ niệm & bài học lớn nhất từ Giải Nhất SURF 2026 và Top 8 VTV3?",
        shortTag: "SURF 2026 & VTV3",
        answer:
          "Áp lực lớn nhất không phải viết code đêm khuya, mà là phải biến ý tưởng phức tạp (kính AR + AI cho người khiếm thính) thành bản demo chạy mượt trước ban giám khảo và truyền hình quốc gia chỉ trong vài phút. Mình học được cách lắng nghe người dùng thật, cắt bỏ tính năng thừa và giữ bình tĩnh xử lý sự cố ngay trên sân khấu.",
        highlights: ["Giải Nhất SURF 2026", "Top 8 Sinh viên Thế hệ mới VTV3", "Tư duy lấy người dùng làm gốc"],
      },
      {
        id: "learn-fast",
        question: "Khi dự án dùng framework hoặc stack mới, bạn tiếp cận ra sao?",
        shortTag: "Cách học công nghệ",
        answer:
          "Mình học nhanh nhất qua 'build-to-learn': đọc nhanh kiến trúc cốt lõi từ tài liệu chính thức, dựng một luồng end-to-end nhỏ chạy được ngay trong ngày đầu, rồi mới tối ưu cấu trúc và edge cases. Thói quen commit đều đặn mỗi ngày trên GitHub cũng giúp mình giữ kỷ luật và kiểm chứng rõ tiến độ học.",
        highlights: ["Build-to-learn thực chiến", "Đọc docs gốc & kiểm chứng bằng code", "Kỷ luật commit đều đặn"],
      },
      {
        id: "availability",
        question: "Khi nào bạn có thể bắt đầu thực tập và làm việc tại đâu?",
        shortTag: "Thời gian & Địa điểm",
        answer:
          "Mình có thể bắt đầu thực tập ngay, linh hoạt làm việc trực tiếp tại Đà Nẵng hoặc hình thức hybrid/remote tùy theo nhu cầu của đội ngũ. Mình ưu tiên môi trường có bài toán thực tế, có mentor góp ý thẳng thắn để mình đóng góp được giá trị rõ ràng cho sản phẩm sớm nhất có thể.",
        highlights: ["Sẵn sàng onboard ngay", "Đà Nẵng / Hybrid / Remote", "Cam kết trách nhiệm cao"],
      },
    ],
    passportEyebrow: "950m · Trạm Cuối — Hộ Chiếu Thám Hiểm & Thực Tập",
    passportHeader: "HỘ CHIẾU KỸ SƯ THỰC TẬP",
    passportCode: "ID · VN-UTE-2026-TMC",
    passportHolderLabel: "HỌ VÀ TÊN",
    passportRoleLabel: "VỊ TRÍ MỤC TIÊU",
    passportRoleVal: "Software / Web Developer Intern",
    passportBaseLabel: "CĂN CỨ & ĐÀO TẠO",
    passportBaseVal: "CNTT · ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng",
    passportStatusLabel: "TRẠNG THÁI",
    passportStatusVal: "Sẵn sàng nhận phỏng vấn & thực tập ngay",
    passportStampsTitle: "DẤU MỘC THÀNH TÍCH ĐÃ XÁC THỰC",
    passportStampHint: "Bấm vào từng dấu mộc để mở ảnh giải thưởng thực tế",
    stamps: [
      { id: "surf", title: "SURF 2026", sub: "GIẢI NHẤT · BẢNG SV", year: "2026", awardIndex: 0, tilt: "-rotate-3", color: "gold" },
      { id: "vtv3", title: "VTV3 · SVTHM", sub: "TOP 8 TOÀN QUỐC", year: "2025", awardIndex: 1, tilt: "rotate-2", color: "emerald" },
      { id: "hack", title: "AGENTS EVERYWHERE", sub: "GLOBAL HACKATHON", year: "2025", awardIndex: 2, tilt: "rotate-3", color: "amber" },
      { id: "nckh", title: "NCKH SINH VIÊN", sub: "GIẢI ĐẶC BIỆT", year: "2026", awardIndex: 5, tilt: "-rotate-2", color: "teal" },
    ],
  },
  en: {
    gateEyebrow: "0m · Engineer's Field Journal & Thinking Map",
    gateSubtitle: "While the Oceanarium showcases finished products, this rainforest reveals how I architect systems, sharpen skills, and solve real-world problems.",
    gatePhilosophy: "“Great code doesn't just run on my machine — it reads clearly for teammates and feels effortless for real users.”",
    gateCoords: ["16°04'N · Da Nang", "IT · UTE Da Nang", "Full-stack & Assistive AI"],
    gateCta: "Inspect System Blueprints (230m)",
    gateHint: "Scroll forward to explore each clearing — snaps gently to a stop at every station",
    blueprintEyebrow: "230m · System Architecture Blueprints",
    blueprintTitle: "How I design",
    blueprintHighlight: "data flows & architecture.",
    blueprintHint: "Click any pipeline block below to inspect its role and the engineering challenge solved",
    blueprints: [
      {
        id: "signsound",
        name: "SignSound · AR & Assistive AI",
        badge: "SURF 2026 First Prize",
        summary: "Real-time sign-language & speech translation pipeline bridging smart AR glasses with inclusive video meetings.",
        nodes: [
          {
            id: "capture",
            step: "01 · INPUT",
            title: "AR Glasses & Video Stream",
            tech: "WebRTC · Live Feed",
            role: "Captures continuous hand gestures and spoken audio with minimal latency.",
            solved: "Kept video streams steady across uneven mobile & campus network bandwidth.",
          },
          {
            id: "ai-core",
            step: "02 · AI CORE",
            title: "Assistive AI Translation",
            tech: "Python · Vision & Speech",
            role: "Processes gesture sequences and voice concurrently into bidirectional captions.",
            solved: "Reduced lag via decoupled frame sampling and natural sentence grouping.",
          },
          {
            id: "sync",
            step: "03 · SYNC",
            title: "Real-time Meeting Relay",
            tech: "WebSockets · Room State",
            role: "Broadcasts synchronized subtitles simultaneously to AR glasses and web participants.",
            solved: "Maintained strict message ordering across multiple connected client screens.",
          },
          {
            id: "hud",
            step: "04 · OUTPUT",
            title: "AR Heads-Up Display",
            tech: "Low-glare HUD · Web UI",
            role: "Projects readable captions inside the wearer's view for natural face-to-face dialogue.",
            solved: "Balanced high contrast legibility without obstructing eye contact.",
          },
        ],
      },
      {
        id: "treeaffiliate",
        name: "TreeAffiliate · Full-stack Platform",
        badge: "Next.js + Java Spring",
        summary: "Clean layered architecture separating a responsive Next.js storefront, Java Spring APIs, and SQL Server.",
        href: "https://github.com/m-chien/TreeAffiliateWebsite",
        nodes: [
          {
            id: "ui",
            step: "01 · FRONTEND",
            title: "Next.js Storefront & Portal",
            tech: "Next.js · Tailwind CSS",
            role: "Delivers plant catalog browsing, cart checkout, and affiliate dashboards.",
            solved: "Structured reusable UI modules for fast page loads and clean mobile flows.",
          },
          {
            id: "api",
            step: "02 · GATEWAY",
            title: "REST API & Auth Layer",
            tech: "Java Spring · Security",
            role: "Handles session authentication, payload validation, and clean endpoint routing.",
            solved: "Enforced crisp Controller–Service–Repository separation and uniform error payloads.",
          },
          {
            id: "engine",
            step: "03 · BUSINESS",
            title: "Commission Tracking Engine",
            tech: "Java Domain Logic",
            role: "Attributes referral links, calculates tiered commissions, and tracks payout approvals.",
            solved: "Prevented duplicate commission credits during concurrent order status updates.",
          },
          {
            id: "db",
            step: "04 · DATABASE",
            title: "Relational Schema & Reports",
            tech: "SQL Server · Indexing",
            role: "Models orders, users, referral trees, and affiliate performance analytics.",
            solved: "Normalized foreign keys and tuned aggregation queries for fast dashboard stats.",
          },
        ],
      },
      {
        id: "connect",
        name: "Real-time Connect · Messaging OS",
        badge: "WebSockets + AI Workspace",
        summary: "Low-latency real-time messaging and video calling architecture built for immediate, seamless conversations.",
        href: "https://github.com/m-chien/messenger-web",
        demoHref: "https://ai-requirements-analyst-sqyt.vercel.app/",
        nodes: [
          {
            id: "client",
            step: "01 · CLIENT",
            title: "Instant Chat Interface",
            tech: "Next.js · Optimistic UI",
            role: "Renders live messages, typing indicators, and instant thread switching.",
            solved: "Used optimistic UI rendering so sending messages feels instantaneous.",
          },
          {
            id: "ws",
            step: "02 · SOCKET",
            title: "Full-Duplex Socket Channel",
            tech: "WebSockets · Signaling",
            role: "Maintains persistent bidirectional delivery for messages and video-call signaling.",
            solved: "Added graceful reconnect handling and reliable online/offline presence sync.",
          },
          {
            id: "backend",
            step: "03 · SERVER",
            title: "Event Router & Sessions",
            tech: "Java Backend · Event Hub",
            role: "Manages active chat rooms, routes payloads to recipients, and coordinates calls.",
            solved: "Decoupled chat payloads from WebRTC signaling to keep group scaling clean.",
          },
          {
            id: "persist",
            step: "04 · STORAGE",
            title: "History & Fast Retrieval",
            tech: "PostgreSQL · Cursor Paging",
            role: "Persists message threads and media metadata cleanly over long conversations.",
            solved: "Implemented cursor-based history pagination to keep browser memory light.",
          },
        ],
      },
    ],
    treeEyebrow: "470m · Ancient RPG Skill Tree",
    treeTitle: "Engineering strengths",
    treeHighlight: "across 4 live branches.",
    treeCoreLabel: "Tran Minh Chien",
    treeCoreSub: "Full-stack Core",
    branches: [
      {
        id: "frontend",
        name: "Frontend Craft",
        subtitle: "Next.js · React · Fluid Interfaces",
        mastery: "Primary · 90%",
        proof: "Built complete responsive frontends for ChienCINEMA, SuperSports, Real-time Connect, and this dual-realm portfolio.",
        skills: [
          { name: "Next.js & React", level: 90, note: "App Router, clean component composition & state" },
          { name: "TypeScript & Modern JS", level: 86, note: "Type-safe APIs, hooks & async reliability" },
          { name: "Tailwind CSS & Motion", level: 92, note: "Responsive craft, micro-interactions & 60fps Canvas" },
        ],
      },
      {
        id: "backend",
        name: "Java Backend",
        subtitle: "Java Core · Spring · Clean OOP",
        mastery: "Strong Core · 88%",
        proof: "Engineered REST APIs, layered business services, and data logic in TreeAffiliate and Real-time Connect.",
        skills: [
          { name: "Java & OOP Architecture", level: 90, note: "Data structures, algorithms & solid OOP design" },
          { name: "Java Spring Backend", level: 84, note: "RESTful APIs, service layers & authentication" },
          { name: "Clean Code & Git Discipline", level: 88, note: "1,384+ GitHub contributions & team branching" },
        ],
      },
      {
        id: "ai",
        name: "AI & Innovation",
        subtitle: "Assistive AI · Python · Prototyping",
        mastery: "Award-Winning · 82%",
        proof: "Co-created SignSound (SURF 2026 First Prize) and shipped AI Requirements Analyst live on Vercel.",
        skills: [
          { name: "Python & AI Integration", level: 82, note: "Assistive recognition pipelines & NLP workflows" },
          { name: "AI Workspace Products", level: 86, note: "Turning LLMs into structured requirement tools" },
          { name: "Hackathon Execution", level: 90, note: "Runner-up at global 'Agents, Everywhere' Hackathon" },
        ],
      },
      {
        id: "data",
        name: "Data & Real-time",
        subtitle: "SQL Server · PostgreSQL · Sockets",
        mastery: "Production Ready · 84%",
        proof: "Designed relational schemas, reporting queries, and low-latency WebSockets/WebRTC communication flows.",
        skills: [
          { name: "SQL Server & PostgreSQL", level: 85, note: "ERD modeling, constraints & reporting queries" },
          { name: "WebSockets & WebRTC", level: 80, note: "Real-time bidirectional events & video calls" },
          { name: "Deployment & Vercel CI/CD", level: 86, note: "Shipping reliable web builds from local to cloud" },
        ],
      },
    ],
    campfireEyebrow: "710m · Recruiter Campfire Q&A",
    campfireTitle: "Pull up a seat",
    campfireHighlight: "before the interview.",
    campfirePromptHint: "Pick a real interview question on the left for my candid answer:",
    campfireHostRole: "Tran Minh Chien · Live by the campfire",
    qas: [
      {
        id: "strength",
        question: "What is your biggest strength joining an engineering team as an intern?",
        shortTag: "Core Strength",
        answer:
          "I bridge both ends cleanly: I care deeply about crisp, smooth frontend craft while understanding Java backend logic and relational databases underneath. When hitting an unfamiliar bug or framework, I dig into docs, build a small repro, and bring clear context to mentors instead of getting stuck.",
        highlights: ["Full-stack Next.js + Java", "Fast independent learner", "User-obsessed UI polish"],
      },
      {
        id: "why-intern",
        question: "Why are you looking for a Software / Web Developer internship now?",
        shortTag: "Internship Goal",
        answer:
          "After building personal systems, team platforms, and award-winning competition projects, I'm eager to work inside a real production codebase — learning through thorough code reviews, real user scale, and disciplined engineering workflows so I can grow rapidly into a dependable software engineer.",
        highlights: ["Production codebase impact", "Eager for code reviews", "Long-term growth mindset"],
      },
      {
        id: "awards-story",
        question: "Biggest lesson from SURF 2026 First Prize & VTV3 Top 8 Nationwide?",
        shortTag: "SURF & VTV3",
        answer:
          "The hardest part wasn't coding late nights — it was turning complex AR glasses + AI technology into a reliable live demo for judges and national TV in just a few minutes. It taught me to listen deeply to real users, cut unnecessary complexity, and stay calm under live pressure.",
        highlights: ["SURF 2026 First Prize", "VTV3 Top 8 Nationwide", "Human-centered engineering"],
      },
      {
        id: "learn-fast",
        question: "How do you ramp up quickly on an unfamiliar tech stack?",
        shortTag: "Learning Style",
        answer:
          "I learn fastest by building: I read official architecture docs first, ship a tiny working end-to-end vertical slice on day one, then refine structure and edge cases. My daily GitHub commit habit keeps my momentum consistent and verifiable.",
        highlights: ["Build-to-learn approach", "Docs-first fundamentals", "Consistent daily commits"],
      },
      {
        id: "availability",
        question: "When are you available to start, and where can you work?",
        shortTag: "Availability",
        answer:
          "I am ready to onboard immediately — flexible for on-site in Da Nang as well as hybrid or remote collaboration. I thrive in teams with real product challenges and candid mentorship where I can contribute measurable value early.",
        highlights: ["Available immediately", "Da Nang / Hybrid / Remote", "High ownership"],
      },
    ],
    passportEyebrow: "950m · Final Clearing — Verified Internship Passport",
    passportHeader: "ENGINEERING INTERN PASSPORT",
    passportCode: "ID · VN-UTE-2026-TMC",
    passportHolderLabel: "CANDIDATE",
    passportRoleLabel: "TARGET ROLE",
    passportRoleVal: "Software / Web Developer Intern",
    passportBaseLabel: "BASE & EDUCATION",
    passportBaseVal: "IT · The University of Danang – UTE",
    passportStatusLabel: "CLEARANCE",
    passportStatusVal: "Open for interviews & immediate onboarding",
    passportStampsTitle: "VERIFIED ACHIEVEMENT STAMPS",
    passportStampHint: "Click any ink stamp to inspect the real competition photo",
    stamps: [
      { id: "surf", title: "SURF 2026", sub: "FIRST PRIZE · STUDENT", year: "2026", awardIndex: 0, tilt: "-rotate-3", color: "gold" },
      { id: "vtv3", title: "VTV3 · NEW GEN", sub: "TOP 8 NATIONWIDE", year: "2025", awardIndex: 1, tilt: "rotate-2", color: "emerald" },
      { id: "hack", title: "AGENTS EVERYWHERE", sub: "GLOBAL HACKATHON", year: "2025", awardIndex: 2, tilt: "rotate-3", color: "amber" },
      { id: "nckh", title: "STUDENT RESEARCH", sub: "SPECIAL PRIZE", year: "2026", awardIndex: 5, tilt: "-rotate-2", color: "teal" },
    ],
  },
};
