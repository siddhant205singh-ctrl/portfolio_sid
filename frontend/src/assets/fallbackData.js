export const PROFILE = {
  name: "Siddhant Singh",
  shortName: "Siddhant",
  monogram: "SS",
  roleLines: [
    "Full-Stack MERN Conjurer",
    "Applied AI/ML Alchemist",
    "Java DSA Duelist",
    "B.Tech CSIT @ KIET Ghaziabad",
  ],
  tagline: "Full-Stack Developer | AI/ML Enthusiast | B.Tech CSIT Student",
  college: "KIET Group of Institutions, Ghaziabad (2nd Year)",
  email: "siddhant.25005194@kiet.edu",
  resumeUrl: "/Siddhant_Singh_Resume.pdf",
  links: {
    github: "https://github.com/siddhant205singh-ctrl",
    linkedin: "https://www.linkedin.com/",
    leetcode: "https://leetcode.com/",
    instagram: "https://www.instagram.com/siddhant00540?igsh=MXMxM3lqYWk5YXo1bA==",
  },
  stats: [
    { label: "Enchanted Builds", value: 6, suffix: "+" },
    { label: "GitHub Archives", value: 38, suffix: "+" },
    { label: "DSA Trials Solved", value: 180, suffix: "+" },
    { label: "O.W.L. & N.E.W.T. Avg", value: 93, suffix: "%" },
  ],
};

export const FALLBACK_PROJECTS = [
  {
    _id: "proj-smartcare",
    title: "SmartCare — Hospital & LifeShare Network",
    slug: "smartcare-hospital-lifeshare",
    tagline: "Predictive consultation analytics, real-time queue streaming & Gemini AI concierge",
    description:
      "Production-grade full-stack hospital management platform engineered to eliminate patient wait times using predictive queue analytics, Socket.IO real-time queue streaming, consent-governed health records, a Gemini AI clinical concierge, and the LifeShare voluntary blood donor network.",
    category: "AI / ML",
    techStack: ["React", "Node.js", "Express", "MongoDB", "Socket.IO", "Gemini AI", "JWT"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/Smart_hospital_management_system",
    liveUrl: "https://smart-hospital-management-system-seven.vercel.app",
    previewTheme: "cyan-violet",
    highlights: [
      "Real-time Socket.IO queue updates & predictive wait times",
      "Gemini AI clinical concierge & consent-based EHR access",
      "LifeShare blood donor milestone & badge verification",
    ],
  },
  {
    _id: "proj-udhaarai",
    title: "UdhaarAi Tracker",
    slug: "udhaar-ai-tracker",
    tagline: "AI credit ledger & recovery assistant for local stores with Hindi/Hinglish NLP",
    description:
      "Smart ledger built for store owners to manage customer credit (udhaar) and repayments. Shopkeepers log entries naturally via Hindi/Hinglish text or voice, while an LLM extracts structured ledger entries, flags low-confidence items, computes FIFO settlements, and generates WhatsApp recovery links.",
    category: "AI / ML",
    techStack: ["React", "Node.js", "Express", "MongoDB", "LLM Extraction", "REST API"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/Due_amount_tracker",
    liveUrl: "https://client-cyan-eight.vercel.app",
    previewTheme: "violet-emerald",
    highlights: [
      "Hindi & Hinglish natural language transaction parsing",
      "Automated FIFO repayment settlement & reliability scoring",
      "One-click WhatsApp payment reminder generation",
    ],
  },
  {
    _id: "proj-apnabazar",
    title: "Apna Bazar — Real-Time Kirana Platform",
    slug: "apna-bazar-kirana",
    tagline: "Quick-commerce grocery platform with dual customer & store-owner panels",
    description:
      "Social Internship full-stack quick-commerce platform built for local Kirana stores. Inspired by Blinkit and Zepto, featuring real-time inventory sync, instant order status updates over Socket.IO, and separate customer and merchant dashboards.",
    category: "Real-Time",
    techStack: ["React 18", "Vite", "Node.js", "Express", "MongoDB Atlas", "Socket.IO", "JWT"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/Apna-bazar",
    liveUrl: "https://apna-bazar-kpx8.vercel.app/",
    previewTheme: "cyan-blue",
    highlights: [
      "Dual customer storefront & merchant inventory portal",
      "Live order lifecycle tracking with Socket.IO",
      "JWT-authenticated checkout and role-based APIs",
    ],
  },
  {
    _id: "proj-kietlms",
    title: "KIET LMS — Moodle Clone",
    slug: "kiet-lms-moodle-clone",
    tagline: "Full-stack Learning Management System tailored for KIET students & faculty",
    description:
      "MERN-stack Learning Management System inspired by Moodle for KIET Group of Institutions. Supports structured course modules, assignment workflows, role-based JWT authentication, and persistent MongoDB Atlas storage.",
    category: "Full-Stack",
    techStack: ["React", "Vite", "Node.js", "Express", "MongoDB Atlas", "JWT"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/Moodle-clone",
    liveUrl: "https://moodle-clone-eosin.vercel.app",
    previewTheme: "indigo-cyan",
    highlights: [
      "Course enrollment & academic material management",
      "JWT auth with protected student/instructor routes",
      "Database seed scripts & modular Express architecture",
    ],
  },
  {
    _id: "proj-expensecap",
    title: "ExpenseCap — Multi-Wallet Finance Tracker",
    slug: "expense-cap-finance",
    tagline: "Personal finance & budgeting suite for wallets, savings goals, and loans",
    description:
      "Open-source personal finance manager enabling users to track expenses across multiple wallets, enforce monthly budget caps, monitor savings goals, and oversee recurring fixed costs and loans in a clean dashboard.",
    category: "Full-Stack",
    techStack: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS", "REST API"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/expense_cap",
    liveUrl: "https://expense-cap.vercel.app",
    previewTheme: "emerald-cyan",
    highlights: [
      "Multi-wallet expense categorization & budget caps",
      "Savings goals, loan tracking & fixed-cost planner",
      "Clean responsive financial analytics interface",
    ],
  },
  {
    _id: "proj-taskflow",
    title: "TaskFlow — Full-Stack Productivity App",
    slug: "taskflow-todo-fullstack",
    tagline: "Decoupled React + Express + MongoDB CRUD workflow with persistent state",
    description:
      "Full-stack task management application separating a responsive React client from a dedicated Express REST API backed by MongoDB, built to master end-to-end client-server data synchronization.",
    category: "Web Apps",
    techStack: ["React", "JavaScript", "Node.js", "Express", "MongoDB"],
    githubUrl: "https://github.com/siddhant205singh-ctrl/Todo_list_frontend",
    liveUrl: "https://todoproject-indol.vercel.app",
    previewTheme: "purple-pink",
    highlights: [
      "Full RESTful CRUD lifecycle with optimistic UI",
      "Dedicated frontend & backend repository architecture",
      "Deployed seamlessly on Vercel with API integration",
    ],
  },
];

export const FALLBACK_SKILLS = [
  {
    category: "Charms (Frontend)",
    accent: "charms",
    description: "Crafting luminous, responsive interfaces, interactive 3D scenes, and fluid motion.",
    items: [
      {
        name: "React & Vite",
        level: 92,
        tag: "UI",
        ingredients: ["React 18", "Hooks", "Context API", "React Router", "Vite"],
      },
      {
        name: "Tailwind CSS",
        level: 93,
        tag: "Styling",
        ingredients: ["Tailwind v4", "Custom Themes", "Responsive Grids", "WCAG Contrast"],
      },
      {
        name: "Motion & 3D Spells",
        level: 85,
        tag: "Animation",
        ingredients: ["Framer Motion", "GSAP ScrollTrigger", "Three.js / R3F", "Lenis"],
      },
      {
        name: "JavaScript & HTML5",
        level: 91,
        tag: "Core",
        ingredients: ["ES2024+", "Semantic HTML", "Web Audio API", "Accessibility"],
      },
    ],
  },
  {
    category: "Transfiguration (Data & ML)",
    accent: "transfiguration",
    description: "Transforming raw text, voice, and records into intelligent AI-driven insights.",
    items: [
      {
        name: "Gemini & LLM APIs",
        level: 86,
        tag: "GenAI",
        ingredients: ["Gemini AI", "Structured JSON Output", "Hinglish NLP", "Prompts"],
      },
      {
        name: "MongoDB & Mongoose",
        level: 88,
        tag: "Database",
        ingredients: ["MongoDB Atlas", "Mongoose Schemas", "Aggregation", "Indexing"],
      },
      {
        name: "Python & ML Basics",
        level: 78,
        tag: "AI/ML",
        ingredients: ["Python", "NumPy", "Pandas", "Predictive Wait Modeling"],
      },
      {
        name: "SQL & Data Modeling",
        level: 80,
        tag: "Data",
        ingredients: ["SQL Queries", "FIFO Ledgers", "Relational Normalization"],
      },
    ],
  },
  {
    category: "Defence Against the Dark Arts (Security & Testing)",
    accent: "defence",
    description: "Shielding APIs against injection, brute-force, spam, and broken edge cases.",
    items: [
      {
        name: "JWT Auth & RBAC",
        level: 88,
        tag: "Auth",
        ingredients: ["JSON Web Tokens", "Timing-Safe Compare", "Protected Routes"],
      },
      {
        name: "API Hardening",
        level: 85,
        tag: "Defense",
        ingredients: ["Helmet Headers", "Strict CORS", "Express Rate Limit"],
      },
      {
        name: "Validation & Sanitization",
        level: 86,
        tag: "Guards",
        ingredients: ["express-validator", "HTML Escaping", "Payload Size Caps"],
      },
      {
        name: "API Testing & QA",
        level: 87,
        tag: "Trials",
        ingredients: ["Postman", "Integration Scripts", "Chrome DevTools"],
      },
    ],
  },
  {
    category: "Potions (Backend & Core CS)",
    accent: "potions",
    description: "Brewing scalable servers, real-time sockets, and fast algorithmic logic in Java.",
    items: [
      {
        name: "Node.js & Express",
        level: 90,
        tag: "Server",
        ingredients: ["Express REST", "Middleware Pipelines", "Nodemailer SMTP", "Morgan"],
      },
      {
        name: "Socket.IO Real-Time",
        level: 85,
        tag: "Live",
        ingredients: ["WebSockets", "Live Order Queues", "Event Rooms"],
      },
      {
        name: "DSA in Java",
        level: 88,
        tag: "Algorithms",
        ingredients: ["Java OOP", "Graphs & Trees", "Dynamic Programming", "LeetCode"],
      },
      {
        name: "Cloud & DevOps",
        level: 86,
        tag: "Deploy",
        ingredients: ["Git & GitHub", "Vercel", "Render", "dotenv"],
      },
    ],
  },
];

export const FALLBACK_EXPERIENCE = [
  {
    title: "B.Tech in Computer Science & Information Technology (CSIT)",
    organization: "KIET Group of Institutions, Ghaziabad",
    location: "Platform 9¾ • Ghaziabad",
    period: "2025 — Present (2nd Year)",
    type: "education",
    description:
      "Pursuing Bachelor of Technology in CSIT. Actively crafting production MERN & AI/ML applications, mastering Data Structures & Algorithms in Java, and engineering campus tech solutions like KIET LMS.",
    highlights: [
      "Built 6+ deployed full-stack & AI web applications",
      "Core focus on MERN stack, Java DSA, and Applied AI/ML",
    ],
  },
  {
    title: "Social Internship — Full-Stack Developer (Apna Bazar)",
    organization: "Community Digitalization Initiative",
    location: "Hogsmeade Station • Ghaziabad",
    period: "2026",
    type: "experience",
    description:
      "Designed and engineered Apna Bazar, a real-time Kirana quick-commerce platform empowering neighborhood grocery stores with live inventory tracking, Socket.IO order streaming, and customer self-service.",
    highlights: [
      "Architected dual customer & storekeeper portals",
      "Integrated real-time Socket.IO updates and JWT auth",
    ],
  },
  {
    title: "Independent Full-Stack & Applied AI Builder",
    organization: "Open Source & Personal Engineering",
    location: "Diagon Alley • Remote",
    period: "2025 — Present",
    type: "experience",
    description:
      "Developed domain-focused products solving real Indian and healthcare challenges—including SmartCare Hospital & LifeShare Network and UdhaarAi Tracker with Hindi/Hinglish LLM transaction extraction.",
    highlights: [
      "38+ public GitHub repositories with live Vercel deployments",
      "Integrated Gemini AI, Nodemailer, and Socket.IO in production workflows",
    ],
  },
  {
    title: "Senior Secondary (Class XII) & Secondary (Class X)",
    organization: "H.P. Children's Academy",
    location: "Origin Terminal • India",
    period: "2022 — 2024",
    type: "education",
    description:
      "Completed schooling with strong academic distinction across Science and Mathematics, forging the analytical foundation for software engineering and algorithmic thinking.",
    highlights: ["Class XII: 91%", "Class X: 95%"],
  },
];

export const HOUSE_HOURGLASSES = [
  {
    house: "Gryffindor",
    label: "Live Deployments",
    points: 6,
    suffix: "+",
    fillPercent: 84,
    gemColor: "from-red-500 via-rose-500 to-amber-400",
    borderColor: "border-red-500/40",
    glowColor: "shadow-red-600/20",
  },
  {
    house: "Ravenclaw",
    label: "O.W.L. & N.E.W.T. Avg",
    points: 93,
    suffix: "%",
    fillPercent: 93,
    gemColor: "from-blue-500 via-indigo-400 to-cyan-300",
    borderColor: "border-blue-500/40",
    glowColor: "shadow-blue-600/20",
  },
  {
    house: "Slytherin",
    label: "DSA Trials Solved",
    points: 180,
    suffix: "+",
    fillPercent: 78,
    gemColor: "from-emerald-500 via-teal-400 to-lime-300",
    borderColor: "border-emerald-500/40",
    glowColor: "shadow-emerald-600/20",
  },
  {
    house: "Hufflepuff",
    label: "GitHub Repositories",
    points: 38,
    suffix: "+",
    fillPercent: 88,
    gemColor: "from-amber-400 via-yellow-400 to-orange-400",
    borderColor: "border-amber-500/40",
    glowColor: "shadow-amber-500/20",
  },
];

export const ACHIEVEMENTS = [
  {
    badge: "GRYFFINDOR // HEALTHCARE + AI",
    title: "SmartCare & LifeShare Platform",
    metric: "Real-Time + Gemini AI",
    description:
      "Engineered predictive consultation queues with Socket.IO streaming, consent-governed health records, and an altruistic blood donor network.",
    accent: "from-red-900/25 to-amber-600/20 border-amber-500/35",
  },
  {
    badge: "HUFFLEPUFF // SOCIAL IMPACT",
    title: "Apna Bazar Social Internship",
    metric: "Quick-Commerce MVP",
    description:
      "Built a dual-sided neighborhood Kirana platform connecting local merchants and shoppers with real-time order and inventory updates.",
    accent: "from-amber-600/25 to-yellow-500/15 border-amber-400/35",
  },
  {
    badge: "SLYTHERIN // APPLIED NLP",
    title: "UdhaarAi Multilingual Ledger",
    metric: "Hindi / Hinglish LLM",
    description:
      "Built voice/text Hinglish transaction parsing with FIFO settlement calculation, credit scoring, and WhatsApp recovery automation.",
    accent: "from-emerald-900/25 to-teal-600/15 border-emerald-500/35",
  },
  {
    badge: "RAVENCLAW // ACADEMICS & CODE",
    title: "38+ Public Repos & 95% / 91%",
    metric: "Order of Merlin Shipper",
    description:
      "Maintained 95% (Class X) & 91% (Class XII) academic excellence while shipping 6+ live production web apps during 2nd year B.Tech CSIT.",
    accent: "from-blue-900/25 to-amber-500/15 border-blue-400/35",
  },
  {
    badge: "DUELING CLUB // JAVA DSA",
    title: "Algorithmic Problem Solving",
    metric: "180+ DSA Trials",
    description:
      "Practicing graphs, dynamic programming, trees, and sliding-window spells in Java to pair strong CS fundamentals with full-stack craft.",
    accent: "from-amber-700/20 to-red-800/20 border-amber-500/35",
  },
];

export const TECH_MARQUEE = [
  "React 18",
  "Node.js",
  "Express.js",
  "MongoDB",
  "Java DSA",
  "Gemini AI",
  "Socket.IO",
  "Tailwind CSS",
  "Three.js",
  "Framer Motion",
  "GSAP",
  "JWT Auth",
  "Vite",
  "Python",
  "Git & GitHub",
];
