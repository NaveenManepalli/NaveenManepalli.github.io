// Everything the page says about Naveen lives here. Edit this file to update content;
// components only render it. Text inside **double stars** is shown in bold.

const BASE = import.meta.env.BASE_URL;

export const profile = {
  name: 'Naveen B',
  firstName: 'Naveen',
  title: 'Developer',
  location: 'Chennai, IST',
  availability: 'Open to work · Remote-first + Onsite',
  email: 'manepallinaveen10@gmail.com',
  links: {
    github: 'https://github.com/NaveenManepalli',
    linkedin: 'https://www.linkedin.com/in/naveen-b-934a52220/',
    resume: `${BASE}Naveen_B_Resume.pdf`,
  },
  photo: {
    /** grayscale photo the point cloud is sampled from (black background works best) */
    cloud: `${BASE}naveen-gray.jpg`,
    thumb: `${BASE}naveen-thumb.jpg`,
  },
};

export const mailto = (subject?: string) =>
  `mailto:${profile.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

export const hero = {
  headline: "HELLO I'M NAVEEN",
  /** shown on phones: two lines so the letters can be bigger */
  headlineMobile: "HELLO\nI'M NAVEEN",
  lines: ['Naveen is the engineer', 'who ships the whole product.'],
  muted: 'He asks before he builds.',
};

/** "Background & Philosophy" block on the first screen, right of the face. **bold** works here. */
export const about = {
  eyebrow: 'Engineer profile',
  title: 'Background & Philosophy',
  paragraphs: [
    "I'm **Naveen B**, a full stack engineer in Chennai with a degree in **AI & Data Science**. I started on a computer-vision inspection pipeline at Capgemini, built **LLM hiring pipelines** at Agentio.ai, and now ship production systems as a freelance consultant for CUBE and TravelKeet.",
    'I like the unglamorous parts that decide whether software survives real users: sync that works with **no signal**, row locks that stop **double bookings**, webhooks verified in constant time, and agents with **a human in the loop**.',
  ],
  quote: "I build systems that keep working when the network, the user or the model doesn't.",
};

export const cardIntro = { chip: 'Naveen OS', line: 'Everything I build,', muted: 'in one quiet place.' };

/** Typed into the composer widget; the second string appears in the "Done." toast. */
export const typingDemo: [string, string][] = [
  ['Build an offline-first sync with zero duplicates', 'Done. Field data syncs with zero duplicates.'],
  ['Lock down every endpoint with JWT + per-screen roles', 'Done. Q-Scan 2.0 is live in production.'],
  ['Match candidates to roles with semantic search', 'Done. Pinecone + Elasticsearch matching is live.'],
  ['Make the AI agents ask before they act', 'Done. Risky actions now wait for approval.'],
];

export const experienceSummary = {
  /** overall experience is counted from this month (Capgemini internship) */
  overallSince: { year: 2023, month: 6 },
  professional: '1.7+',
};

export interface Stat { value: string; label: string; highlight?: boolean }
export interface Project { name: string; tag: string; who: string; body: string; stats: Stat[] }

export const projects: Project[] = [
  {
    name: 'Q-Scan 2.0',
    tag: 'Live · CUBE',
    who: 'Construction quality audits · sole developer · kickoff to production in ~3 months',
    body: 'Offline-first Android app, React + TypeScript console and a **Spring Boot 3 / Java 21** API. A SQLite outbox keyed by device UUIDs lets field engineers log 20–40 findings a day with no signal and sync later with **zero duplicates or data loss**. BCrypt + JWT, per-screen permissions on every endpoint, AES-GCM for Aadhaar numbers.',
    stats: [
      { value: '300+', label: 'endpoints' },
      { value: '1,000+', label: 'automated tests' },
      { value: '0', label: 'sync duplicates', highlight: true },
    ],
  },
  {
    name: 'TravelKeet',
    tag: 'Building now',
    who: 'Three-sided caravan-travel marketplace for India',
    body: 'Booking state machine and pricing engine (add-ons, coupons, 18% GST) with **pessimistic row locks** against double bookings. HMAC-SHA256 webhooks verified in constant time, tiered refunds, operator payouts. Three role-based React apps over ~220 components.',
    stats: [
      { value: '300+', label: 'endpoints' },
      { value: '~220', label: 'components' },
      { value: '3', label: 'role apps', highlight: true },
    ],
  },
  {
    name: 'Polyphus',
    tag: 'Governed AI agents',
    who: 'FastAPI · PostgreSQL 17 + pgvector · Redis · Tauri 2 (Rust)',
    body: 'A workspace where small teams work alongside AI agents. Every tool call is **recorded before it runs**; risky actions wait for an expiring human approval; model egress passes a fail-closed policy gate; spend has a hard monthly ceiling.',
    stats: [
      { value: '178', label: 'endpoints' },
      { value: '64', label: 'tables' },
      { value: '213 ms', label: 'p95 @ 150 users', highlight: true },
    ],
  },
  {
    name: 'Remote Application Control',
    tag: 'Claude Agent SDK',
    who: 'Run Claude Code on your own machine — from your phone',
    body: 'Built every piece: an agent runner on the Claude Agent SDK, a WebSocket relay that needs **no inbound ports**, an Expo mobile app and a VS Code extension.',
    stats: [
      { value: '~27k', label: 'lines of TS' },
      { value: '4', label: 'apps' },
      { value: '0', label: 'open ports', highlight: true },
    ],
  },
];

export const shippedChart = {
  names: ['Q-Scan 2.0', 'Polyphus', 'TravelKeet'],
  metrics: {
    endpoints: { label: 'Endpoints', values: [300, 178, 300], shown: ['300+', '178', '300+'], foot: '770+ REST endpoints across three production codebases' },
    tests: { label: 'Tests', values: [1000, 1359, 1000], shown: ['1,000+', '1,359', '1,000+'], foot: '3,300+ automated tests: JUnit, pytest, Playwright, Rust' },
  },
};

export interface Job { role: string; meta: string; note?: string; current?: boolean }
export const experience: Job[] = [
  { role: 'Freelance Full Stack Engineer', meta: 'CUBE (Q-Scan 2.0), TravelKeet · Jul 2026 – now', current: true },
  {
    role: 'AI Full Stack Engineer — Agentio.ai',
    meta: 'Skilldeo AI hiring platform · May 2025 – Jul 2026',
    note: 'LLM resume-parsing pipelines feeding AI screening; Pinecone + Elasticsearch semantic candidate-to-role matching.',
  },
  { role: 'Full Stack Intern — Campervan Factory', meta: 'IIT Madras Research Park · Jan – May 2025' },
  { role: 'Computer Vision Intern — Capgemini', meta: 'Jun 2023 – Dec 2024' },
];

export const approach = {
  title: 'I build agents that act.',
  muted: 'And ask before they do.',
  body: 'From LLM hiring pipelines at Agentio.ai to Polyphus, I treat AI like any other production system: logged, permissioned, rate-limited and tested. The model does the busywork. People make the calls.',
  pills: [['Approval gate', '⌘A'], ['Policy egress', '⌘P'], ['Spend ceiling', '$']] as [string, string][],
};

export const testSuite = {
  total: '1,359 tests',
  rows: [
    { label: 'pytest', value: 1071 },
    { label: 'Playwright', value: 209 },
    { label: 'Rust', value: 79, highlight: true },
  ],
  p95: '213',
  note: ['150 concurrent users', 'single API process'],
};

export const stack: { group: string; items: string[] }[] = [
  { group: 'Backend', items: ['Java 21', 'Spring Boot 3', 'Spring Security', 'JPA / Hibernate', 'FastAPI', 'Node.js'] },
  { group: 'Frontend & mobile', items: ['React 18', 'TypeScript', 'Redux Saga', 'Vite', 'Tailwind', 'React Native (Expo)'] },
  { group: 'Data & infra', items: ['PostgreSQL', 'pgvector', 'Redis', 'Elasticsearch', 'Docker', 'AWS', 'GitHub / GitLab CI'] },
  { group: 'AI', items: ['LLM APIs', 'RAG', 'Pinecone', 'Claude Agent SDK', 'Prompt engineering'] },
];

export const recognition = {
  tag: 'B.Tech AI & DS · 2025',
  items: [
    { title: 'Intel Unnati Conclave 2023 — 1st place', meta: 'out of 100+ university teams', current: true },
    { title: 'IBC Hackverse — Top 5', meta: 'out of 300 teams across India' },
  ],
};

export const contact = {
  headline: "LET'S BUILD.",
  body: 'Open to remote-first and onsite roles: Java full stack, AI/ML full stack, forward-deployed and AI engineering. I reply within a day.',
  footer: '© 2026 Naveen B · Built with React: my photo, re-drawn as ~90k points on a 2D canvas.',
};

/** Keyboard shortcuts available anywhere on the page. */
export const shortcuts: Record<string, string> = {
  r: profile.links.resume,
  g: profile.links.github,
  l: profile.links.linkedin,
  e: mailto(),
};
