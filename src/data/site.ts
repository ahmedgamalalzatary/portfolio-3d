// Every piece of copy on the site lives here. Edit this file, not the components.

export const site = {
  name: "Ahmed Gamal",
  fullName: "Ahmed Gamal Alzatary",
  role: "Full-Stack Engineer",
  location: "Cairo, Egypt",
  timezone: "Africa/Cairo",
  email: "ahmedalzatary716@gmail.com",
  available: true,
  intro:
    "I design, build and ship complete products: storefronts, ERPs, mobile apps and the APIs and servers behind them. From the first schema to the production deploy.",
  manifesto:
    "I don't hand over mockups or half systems. I take a business problem, model it, and ship the whole thing — web, mobile, API, database, servers — then keep it running in production.",
  socials: [
    { label: "GitHub", href: "https://github.com/ahmedgamalalzatary" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ahmed-alzatary" },
    { label: "WhatsApp", href: "https://wa.me/201554459196" },
  ],
} as const;

export type Project = {
  id: string;
  index: string;
  name: string;
  nameAr?: string;
  kind: string;
  year: string;
  summary: string;
  points: string[];
  stack: string[];
  links: { label: string; href: string }[];
  /** two colors used for the card artwork */
  hue: [string, string];
};

export const projects: Project[] = [
  {
    id: "capella",
    index: "01",
    name: "Capella",
    kind: "Commerce · ERP · HR · POS",
    year: "2025 — now",
    summary:
      "A bilingual Arabic/English commerce platform and the business suite around it: storefront, Arabic ERP, HR with face-verified attendance, a beauty-center POS and factory operations.",
    points: [
      "Turborepo monorepo: storefront, ERP, mobile client and one Express API share typed Zod contracts",
      "HR system with a Python face-verification service (detection, liveness, embeddings) for attendance kiosks",
      "Sellable editions (HR, ERP, full) resolved at startup from one modular codebase",
    ],
    stack: ["Next.js", "React 19", "Express", "Drizzle", "MySQL", "Expo", "Python", "Docker"],
    links: [
      { label: "capellacares.com", href: "https://capellacares.com" },
    ],
    hue: ["#ff6a3d", "#ffb36b"],
  },
  {
    id: "wassal",
    index: "02",
    name: "Wassal",
    nameAr: "وصّل",
    kind: "Delivery platform",
    year: "2026",
    summary:
      "A delivery platform with a native mobile app, a versioned API and an operations dashboard, live in production with forced-update control per platform.",
    points: [
      "Mobile app for Android and iOS with server-controlled minimum and latest builds",
      "API and admin dashboard shipped together through a one-command, self-checking deploy",
      "Cairo-time business logic on top of a UTC database, transactional email with SPF/DKIM/DMARC",
    ],
    stack: ["Expo", "React Native", "TypeScript", "Node.js", "MySQL", "Docker", "nginx"],
    links: [],
    hue: ["#7c5cff", "#3de0ff"],
  },
  {
    id: "minikoshk",
    index: "03",
    name: "Minikoshk",
    kind: "E-commerce",
    year: "2026",
    summary:
      "A full online store with its own ERP back office and API, running on a dedicated server with one certificate across storefront, ERP and API domains.",
    points: [
      "Customer storefront, back-office ERP and API as separate services",
      "MySQL 8.4 with migrations and seeds owned by a shared database package",
      "Production stack on Docker Compose behind nginx with health-checked API",
    ],
    stack: ["Next.js", "Express", "MySQL", "Tailwind", "Docker"],
    links: [{ label: "minikoshk.com", href: "https://minikoshk.com" }],
    hue: ["#ff4ecd", "#ff9a8b"],
  },
  {
    id: "maqar",
    index: "04",
    name: "Maqar",
    nameAr: "مقر",
    kind: "Real estate",
    year: "2026",
    summary:
      "A real-estate platform for buyers, owners and sales agents: an iOS and Android app, a NestJS API and an admin dashboard, built phase by phase against a written contract.",
    points: [
      "Expo Router mobile app for iOS and Android",
      "NestJS API on MySQL through Drizzle, with enums, labels and types shared across every app",
      "Contract-first delivery: every feature specified before it is built, each phase shipped green",
    ],
    stack: ["Expo", "NestJS", "Next.js", "Drizzle", "MySQL", "Turborepo"],
    links: [{ label: "mqr.systems", href: "https://mqr.systems" }],
    hue: ["#3dffb0", "#3d8bff"],
  },
];

export const capabilities = [
  {
    title: "Product engineering",
    body: "Storefronts, dashboards and ERPs in Next.js and React, bilingual and right-to-left ready.",
    tags: ["Next.js", "React", "Tailwind", "RTL / i18n"],
  },
  {
    title: "Mobile apps",
    body: "iOS and Android apps in Expo and React Native, sharing types and contracts with the web.",
    tags: ["Expo", "React Native", "EAS"],
  },
  {
    title: "APIs & data",
    body: "Typed REST APIs in Express and NestJS, MySQL schemas and migrations with Drizzle ORM.",
    tags: ["Node.js", "NestJS", "Drizzle", "MySQL"],
  },
  {
    title: "Infrastructure",
    body: "Docker Compose stacks on Linux servers, nginx, TLS, backups and deploy scripts that check themselves.",
    tags: ["Docker", "nginx", "Linux", "CI"],
  },
  {
    title: "Applied AI",
    body: "Face verification and liveness for attendance, computer-vision models and LLM-powered tooling.",
    tags: ["Python", "Computer vision", "LLMs"],
  },
];

export const stack = [
  "TypeScript",
  "Next.js",
  "React",
  "React Native",
  "Expo",
  "Node.js",
  "Express",
  "NestJS",
  "Drizzle ORM",
  "MySQL",
  "Tailwind CSS",
  "Docker",
  "nginx",
  "Python",
  "Three.js",
  "GSAP",
];

export const journey = [
  {
    year: "2023",
    title: "First lines",
    body: "Started with HTML, CSS and JavaScript, building dozens of small sites and UI clones to learn the craft.",
  },
  {
    year: "2023 — 24",
    title: "Full-stack contract",
    body: "Built Task-Flow, an education management platform for universities: students, courses and sections.",
  },
  {
    year: "2025",
    title: "Freelance",
    body: "Went independent: dashboards, CRMs, service marketplaces and Shopify themes for clients.",
  },
  {
    year: "2025 — now",
    title: "Production systems",
    body: "Shipping and running complete platforms — commerce, ERP, HR, delivery, real estate — on my own servers.",
  },
];
