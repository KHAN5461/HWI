export interface ShippingStep {
  step: string;
  title: string;
  summary: string;
}

export interface GuildItem {
  id: string;
  code: string;
  name: string;
  focus: string;
  tagline: string;
  stack: readonly string[];
}

export interface TeamMember {
  id: string;
  initials: string;
  name: string;
  role: string;
  guild: string;
  bio: string;
  skills: readonly string[];
}

export type EventStatus = 'COMPLETED' | 'OPEN' | 'UPCOMING';

export interface ChapterEvent {
  id: string;
  status: EventStatus;
  category: string;
  trackTag: string;
  title: string;
  date: string;
  time?: string;
  venue: string;
  summary: string;
  deliverables?: readonly string[];
}

export interface ResourcePreviewSlide {
  label: string;
  file: string;
  accent: string;
}

export interface ChapterResource {
  id: string;
  code: string;
  category: string;
  level: string;
  title: string;
  description: string;
  cloneCommand: string;
  repoTree: readonly string[];
  previewSlides: readonly ResourcePreviewSlide[];
}

export interface PartnerTier {
  name: string;
  scope: string;
  summary: string;
}

export interface ChapterFaq {
  q: string;
  a: string;
}

export interface VerificationRecord {
  id: string;
  holderName: string;
  roleOrAward: string;
  guild: string;
  eventTitle: string;
  issuedDate: string;
  cohort: string;
  status: 'VERIFIED';
}

export const CHAPTER_DATA = {
  brand: {
    name: 'HackWithIndia × AIKTC',
    shortName: 'HWI × AIKTC',
    tagline: 'We build the builders who ship.',
    subtagline:
      "Student-led hackathons, open-source sprints, and engineering guilds at Anjuman-I-Islam's Kalsekar Technical Campus.",
    campus: "Anjuman-I-Islam's Kalsekar Technical Campus (AIKTC)",
    address: 'Plot 2 & 3, Sector 16, New Panvel, Navi Mumbai',
    coordinates: '18.99° N · 73.12° E',
    cohort: '2026–27',
    theme: {
      darkBg: '#0b0708',
      darkSurface: '#140d0f',
      lightBg: '#f7f4ee',
      lightSurface: '#ffffff',
      crimsonAccent: '#e11d48',
      crimsonLight: '#be123c',
    },
  },
  manifesto: {
    eyebrow: '01 · CHAPTER MANIFESTO',
    statement:
      "A college coding club shouldn't just host slide decks—it should run like a launch studio where student ideas become shipped URLs.",
    vision:
      'To be the launchpad at AIKTC where student curiosity turns into real-world software, hackathon-winning products, and confident technical leadership.',
    mission: [
      'Replace classroom-only learning with hands-on guild sprints where every member ships a live project each semester.',
      'Host 6-hour buildathons and 36-hour campus hackathons that simulate real startup and engineering deadlines.',
      'Pair freshers directly with senior builders across Web, AI, Design, and Cloud so nobody builds alone.',
      "Connect AIKTC teams with HackWithIndia's national network, industry sponsors, and verifiable credentials.",
    ],
  },
  shippingCycle: [
    {
      step: '01',
      title: 'Ideate',
      summary:
        'Frame real campus and industry problems in mixed-guild squads before writing a single line of code.',
    },
    {
      step: '02',
      title: 'Sprint',
      summary:
        'Lock in for focused 6-hour weekend buildathons and 36-hour hackathons with live mentor checkpoints.',
    },
    {
      step: '03',
      title: 'Ship',
      summary:
        'Push production-ready web apps, AI agents, and CLI tools to public GitHub repos and live URLs.',
    },
    {
      step: '04',
      title: 'Demo',
      summary:
        'Pitch working software in front of peers, faculty, and industry judges—no slideware allowed.',
    },
  ] as readonly ShippingStep[],
  guilds: [
    {
      id: 'tech-pirates',
      code: '01',
      name: 'Tech Pirates',
      focus: 'Systems & Full-Stack',
      tagline: 'Clean architecture, fast shipping, and zero fluff.',
      stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    },
    {
      id: 'neural-forge',
      code: '02',
      name: 'Neural Forge',
      focus: 'AI & Data Science',
      tagline: 'From notebooks to real-world inference.',
      stack: ['Python', 'PyTorch', 'LangGraph', 'APIs'],
    },
    {
      id: 'pixel-motion',
      code: '03',
      name: 'Pixel & Motion',
      focus: 'Design & Creative Dev',
      tagline: 'Interfaces people actually want to use.',
      stack: ['Figma', 'Tailwind CSS', 'GSAP', 'Motion'],
    },
    {
      id: 'cloud-cyber',
      code: '04',
      name: 'Cloud & Cyber',
      focus: 'Infra & Security',
      tagline: 'Deploy, harden, and scale.',
      stack: ['Docker', 'Linux', 'AWS', 'GitHub Actions'],
    },
  ] as readonly GuildItem[],
  team: [
    {
      id: 'danish-khan',
      initials: 'DK',
      name: 'Danish Khan',
      role: 'Club President',
      guild: 'Leadership',
      bio: 'Leads chapter vision, institutional partnerships, and cross-guild execution at AIKTC New Panvel.',
      skills: ['Strategy', 'Leadership', 'Community Ops'],
    },
    {
      id: 'naseem-choudhary',
      initials: 'NC',
      name: 'Naseem Choudhary',
      role: 'Tech Lead · Tech Pirates',
      guild: 'Tech Pirates',
      bio: 'Oversees technical architecture, guild mentorship, and hands-on engineering workshops.',
      skills: ['Jack Of All Trades', 'Dependable', 'Problem-Solving'],
    },
    {
      id: 'faizan-khan',
      initials: 'FK',
      name: 'Faizan Khan',
      role: 'Media & Marketing Lead',
      guild: 'Design & Media',
      bio: 'Drives chapter storytelling, event campaigns, and digital reach across campus.',
      skills: ['Digital Marketing', 'Social Media', 'Content Creation'],
    },
    {
      id: 'riyaz-khan',
      initials: 'RK',
      name: 'Riyaz Khan',
      role: 'Design Team Lead',
      guild: 'Design & Media',
      bio: "Shapes the chapter's visual language, event branding, and UI/UX direction.",
      skills: ['Design', 'Creativity', 'Visual Identity'],
    },
    {
      id: 'khwaja-habiburrahman',
      initials: 'KH',
      name: 'Khwaja Habiburrahman',
      role: 'Event Management Team Lead',
      guild: 'Events & PR',
      bio: 'Coordinates venue logistics, sprint schedules, and seamless on-ground event operations.',
      skills: ['Event Planning', 'Team Leadership', 'Execution'],
    },
    {
      id: 'mohd-ayan-ansari',
      initials: 'MA',
      name: 'Mohd Ayan Ansari',
      role: 'Sponsorship & PR Lead',
      guild: 'Events & PR',
      bio: 'Builds industry relationships, community partnerships, and sponsor support for chapter events.',
      skills: ['Sponsorship Outreach', 'Public Relations', 'Communication'],
    },
  ] as readonly TeamMember[],
  events: [
    {
      id: 'web-dev-orientation-2026',
      status: 'COMPLETED',
      category: 'Recaps',
      trackTag: 'WEB ORIENTATION',
      title: 'Web Development Event-cum-Orientation',
      date: '23 Nov 2026',
      time: '10:30 AM IST',
      venue: '3rd Floor, Engineering Building, AIKTC, New Panvel',
      summary:
        'Hands-on orientation introducing HTML, CSS, and JavaScript through four live mini-projects.',
      deliverables: [
        'To-Do List',
        'Personal Portfolio',
        'Expense Tracker',
        'Weather Dashboard',
      ],
    },
    {
      id: 'cohort-26-27-drive',
      status: 'OPEN',
      category: 'Open Now',
      trackTag: 'OPEN SOURCE',
      title: "Cohort '26–27 Core Contributor Drive",
      date: 'Ongoing',
      venue: 'AIKTC Campus & Discord',
      summary:
        'Open applications for student builders, designers, and volunteers across all AIKTC departments.',
    },
    {
      id: 'weekend-guild-buildathon',
      status: 'UPCOMING',
      category: 'Buildathons',
      trackTag: '6H BUILDATHON',
      title: 'Weekend Guild Buildathon',
      date: 'Upcoming · Alternate Saturdays',
      venue: 'AIKTC New Panvel',
      summary:
        '6-hour campus sprint where mixed-guild squads build and demo a working prototype.',
    },
    {
      id: 'neural-forge-ai-lab',
      status: 'UPCOMING',
      category: 'Tech Labs',
      trackTag: 'APPLIED AI LAB',
      title: 'Neural Forge Lab: Applied AI & APIs',
      date: 'Upcoming',
      venue: 'AIKTC Engineering Lab',
      summary:
        'Hands-on session building and deploying an AI web tool with structured prompts and live APIs.',
    },
    {
      id: 'flagship-36h-hackathon',
      status: 'UPCOMING',
      category: '36h Flagship',
      trackTag: '36H HACKATHON',
      title: 'HWI × AIKTC Flagship 36-Hour Hackathon',
      date: 'Upcoming',
      venue: 'AIKTC Main Auditorium, New Panvel',
      summary:
        'Flagship 36-hour campus hackathon with mentorship, judging, prizes, and verified chapter credentials.',
    },
  ] as readonly ChapterEvent[],
  resources: [
    {
      id: 'web-dev-starter',
      code: 'KIT-01',
      category: 'Starter Repos',
      level: 'Beginner',
      title: "Nov '26 Web Dev Starter Pack",
      description:
        'Codebases for the To-Do List, Portfolio, Expense Tracker, and Weather Dashboard from our 23 Nov 2026 orientation.',
      cloneCommand: 'git clone https://github.com/hwi-aiktc/web-dev-starter-26.git',
      repoTree: [
        '├── 01-todo-app/ (vanilla JS state + localStorage)',
        '├── 02-portfolio/ (responsive semantic HTML & CSS Grid)',
        '├── 03-expense-tracker/ (charting + CSV export)',
        '└── 04-weather-dashboard/ (live REST fetch + deploy config)',
      ],
      previewSlides: [
        { label: '01', file: 'todo-app.ts', accent: '#be123c' },
        { label: '02', file: 'portfolio.css', accent: '#2b0912' },
        { label: '03', file: 'weather.json', accent: '#1f2937' },
      ],
    },
    {
      id: 'tech-pirates-roadmap',
      code: 'KIT-02',
      category: 'Starter Repos',
      level: 'Intermediate',
      title: 'Tech Pirates Full-Stack Roadmap',
      description:
        'Git/GitHub workflow, React + TypeScript, REST APIs, and free deployment on Netlify and Vercel.',
      cloneCommand: 'git clone https://github.com/hwi-aiktc/tech-pirates-fullstack.git',
      repoTree: [
        '├── apps/web/ (React 19 + TypeScript + Tailwind scaffold)',
        '├── apps/api/ (Express REST starter + Zod validation)',
        '├── db/schema.sql (PostgreSQL starter migrations)',
        '└── netlify.toml (zero-config preview + production deploy)',
      ],
      previewSlides: [
        { label: 'TS', file: 'router.tsx', accent: '#be123c' },
        { label: 'API', file: 'server.ts', accent: '#140d0f' },
        { label: 'CI', file: 'deploy.yml', accent: '#334155' },
      ],
    },
    {
      id: 'neural-forge-guide',
      code: 'KIT-03',
      category: 'AI & Agents',
      level: 'Intermediate',
      title: 'Neural Forge AI & Agents Guide',
      description:
        'Python, prompt engineering, RAG basics, and rapid AI hackathon prototyping.',
      cloneCommand: 'git clone https://github.com/hwi-aiktc/neural-forge-agents.git',
      repoTree: [
        '├── notebooks/01_rag_pipeline.ipynb (chunking + embeddings)',
        '├── agents/langgraph_flow.py (multi-step tool router)',
        '├── evals/rubric_runner.py (structured output tests)',
        '└── requirements.txt (PyTorch + LangGraph + FastAPI)',
      ],
      previewSlides: [
        { label: 'AI', file: 'langgraph.py', accent: '#be123c' },
        { label: 'RAG', file: 'retriever.py', accent: '#1e1b4b' },
        { label: 'API', file: 'inference.py', accent: '#0f172a' },
      ],
    },
    {
      id: 'pixel-motion-kit',
      code: 'KIT-04',
      category: 'UI & Motion',
      level: 'All Levels',
      title: 'Pixel & Motion Design Kit',
      description:
        'Figma component basics, Tailwind CSS patterns, and GSAP/Motion animation references.',
      cloneCommand: 'git clone https://github.com/hwi-aiktc/pixel-motion-kit.git',
      repoTree: [
        '├── tokens/crimson-obsidian.json (studio color & type scale)',
        '├── patterns/scroll-triggers.tsx (GSAP Flip + ScrollTrigger)',
        '├── figma/aiktc-ui-kit.fig (wireframe & social templates)',
        '└── README.md (reduced-motion & 60fps checklist)',
      ],
      previewSlides: [
        { label: 'UI', file: 'tokens.css', accent: '#be123c' },
        { label: 'FX', file: 'flip-tabs.tsx', accent: '#3f1021' },
        { label: 'FIG', file: 'kit.fig', accent: '#1c1917' },
      ],
    },
    {
      id: 'hackathon-playbook',
      code: 'KIT-05',
      category: 'Pitch & Demo Kits',
      level: 'All Levels',
      title: 'Hackathon 36-Hour Playbook',
      description:
        'Pitch deck template, README structure, demo video checklist, and judging rubric tips.',
      cloneCommand: 'git clone https://github.com/hwi-aiktc/hackathon-36h-playbook.git',
      repoTree: [
        '├── README-template.md (architecture + live URL badges)',
        '├── pitch-3min-outline.md (problem -> live demo -> impact)',
        '├── demo-checklist.md (zero-slideware recording guide)',
        '└── judging-rubric.md (scoring criteria from HWI mentors)',
      ],
      previewSlides: [
        { label: '36H', file: 'timeline.md', accent: '#be123c' },
        { label: 'DOC', file: 'rubric.md', accent: '#140d0f' },
        { label: 'URL', file: 'demo-check.md', accent: '#27272a' },
      ],
    },
  ] as readonly ChapterResource[],
  verify: {
    formatExample: 'HWI-AIKTC-2026-001',
    disclaimer: 'Confirms records stored in the official HWI × AIKTC chapter database.',
  },
  partners: {
    contactLead: 'Mohd Ayan Ansari (Sponsorship & PR Lead)',
    tiers: [
      {
        name: 'Title Sponsor',
        scope: 'Flagship · 36-Hour Hackathon',
        summary:
          'Co-brand the flagship HWI × AIKTC 36-Hour Hackathon and lead opening keynote + judging.',
      },
      {
        name: 'Track Partner',
        scope: 'Guild or Hackathon Track',
        summary:
          'Sponsor a dedicated track (AI, Web, Cloud, or Design) with custom API/SDK workshops.',
      },
      {
        name: 'Swag & Cloud Credits',
        scope: 'Builder Perks',
        summary:
          'Empower student teams with API credits, domains, merch, or developer licenses.',
      },
      {
        name: 'Community Partner',
        scope: 'Ecosystem & Media',
        summary:
          'Cross-promote hackathons, speaker sessions, and open-source sprints across campuses.',
      },
    ] as readonly PartnerTier[],
  },
  faq: [
    {
      q: 'What is HWI × AIKTC?',
      a: 'The official HackWithIndia student chapter at AIKTC New Panvel—built around weekly practice guilds, 6-hour buildathons, and 36-hour hackathons.',
    },
    {
      q: 'Who can join a Practice Guild?',
      a: 'Any AIKTC student across Computer, IT, AI & DS, and allied engineering branches—no prior hackathon experience required.',
    },
    {
      q: 'Is there any registration fee?',
      a: 'No. Chapter membership, workshops, and guild sprints are 100% free and open to all AIKTC students.',
    },
    {
      q: 'How do I verify a certificate or chapter pass?',
      a: 'Open the Verify page and enter your HWI-AIKTC-XXXX ID to check your official chapter record.',
    },
  ] as readonly ChapterFaq[],
} as const;

export const OFFICIAL_CHAPTER_RECORDS: readonly VerificationRecord[] = [
  {
    id: 'HWI-AIKTC-2026-001',
    holderName: 'Danish Khan',
    roleOrAward: 'Club President · Chapter Founding Core',
    guild: 'Leadership',
    eventTitle: "Cohort '26–27 Founding Leadership Pass",
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
  {
    id: 'HWI-AIKTC-2026-002',
    holderName: 'Naseem Choudhary',
    roleOrAward: 'Tech Lead · Tech Pirates',
    guild: 'Tech Pirates',
    eventTitle: 'Web Development Event-cum-Orientation (Lead Mentor)',
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
  {
    id: 'HWI-AIKTC-2026-003',
    holderName: 'Faizan Khan',
    roleOrAward: 'Media & Marketing Lead',
    guild: 'Design & Media',
    eventTitle: "Cohort '26–27 Core Chapter Pass",
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
  {
    id: 'HWI-AIKTC-2026-004',
    holderName: 'Riyaz Khan',
    roleOrAward: 'Design Team Lead',
    guild: 'Design & Media',
    eventTitle: "Cohort '26–27 Core Chapter Pass",
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
  {
    id: 'HWI-AIKTC-2026-005',
    holderName: 'Khwaja Habiburrahman',
    roleOrAward: 'Event Management Team Lead',
    guild: 'Events & PR',
    eventTitle: 'Web Development Event-cum-Orientation (Operations Lead)',
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
  {
    id: 'HWI-AIKTC-2026-006',
    holderName: 'Mohd Ayan Ansari',
    roleOrAward: 'Sponsorship & PR Lead',
    guild: 'Events & PR',
    eventTitle: "Cohort '26–27 Core Chapter Pass",
    issuedDate: '23 Nov 2026',
    cohort: '2026–27',
    status: 'VERIFIED',
  },
];
