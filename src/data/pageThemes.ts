export type SubPageId =
  | 'events'
  | 'guilds'
  | 'resources'
  | 'team'
  | 'verify'
  | 'partners';

export interface PageHeroStat {
  num: string;
  label: string;
}

export interface PageHeroConfig {
  id: SubPageId;
  eyebrow: string;
  /** Four cycling verbs shown in the folder-cover hero for this specific page. */
  words: readonly [string, string, string, string];
  staticLine: string;
  captionLine1: string;
  captionLine2: string;
  primaryCtaLabel: string;
  primaryCtaAction: 'join' | 'sponsor' | 'scroll';
  secondaryCtaLabel: string;
  secondaryCtaTarget: SubPageId | 'home';
  /** Surface color of the rising folder sheet (.vela-strip + page body). */
  sheetBg: string;
  /** Ink color on the rising folder sheet. */
  sheetInk: string;
  /** Muted secondary text color on the rising folder sheet. */
  sheetMuted: string;
  /** Whether the rising folder sheet is dark-themed (for border/contrast tuning). */
  sheetDark: boolean;
  /** Folder cover visual palette class suffix. */
  paletteTheme: 'crimson' | 'emerald' | 'slate' | 'rose' | 'vault' | 'amber';
  stripLeadLine1: string;
  stripLeadLine2: string;
  scrollHintLabel: string;
  stats: readonly [PageHeroStat, PageHeroStat, PageHeroStat];
  nextPage: {
    id: SubPageId;
    label: string;
    teaser: string;
  };
}

export const PAGE_HERO_CONFIGS: Record<SubPageId, PageHeroConfig> = {
  events: {
    id: 'events',
    eyebrow: 'Sprint Calendar · AIKTC New Panvel',
    words: ['Build', 'Sprint', 'Hack', 'Demo'],
    staticLine: 'on campus',
    captionLine1: '6-hour weekend buildathons, hands-on tech labs,',
    captionLine2: 'and our flagship 36-hour AIKTC campus hackathon.',
    primaryCtaLabel: 'Pre-Register Next Sprint',
    primaryCtaAction: 'join',
    secondaryCtaLabel: 'Explore Guilds',
    secondaryCtaTarget: 'guilds',
    sheetBg: '#0b0708',
    sheetInk: '#ffffff',
    sheetMuted: 'rgba(255, 255, 255, 0.62)',
    sheetDark: true,
    paletteTheme: 'crimson',
    stripLeadLine1: 'Ship before the',
    stripLeadLine2: 'clock hits zero',
    scrollHintLabel: '↓ Open event schedule',
    stats: [
      { num: '5', label: 'Active & recap sessions' },
      { num: '6h / 36h', label: 'Buildathon & flagship formats' },
      { num: 'Free', label: 'Open to every AIKTC branch' },
    ],
    nextPage: {
      id: 'guilds',
      label: 'Practice Guilds',
      teaser: 'Pick one of our 4 engineering guilds before the next sprint.',
    },
  },
  guilds: {
    id: 'guilds',
    eyebrow: 'Practice Guilds · Engineering Houses',
    words: ['Systems', 'Neural', 'Motion', 'Cloud'],
    staticLine: 'guild sprints',
    captionLine1: 'Four focused student engineering houses where freshers',
    captionLine2: 'pair directly with senior builders to ship real URLs.',
    primaryCtaLabel: 'Apply to a Guild',
    primaryCtaAction: 'join',
    secondaryCtaLabel: 'Meet the Leads',
    secondaryCtaTarget: 'team',
    sheetBg: '#F2F6F3',
    sheetInk: '#140d0f',
    sheetMuted: 'rgba(20, 13, 15, 0.58)',
    sheetDark: false,
    paletteTheme: 'emerald',
    stripLeadLine1: 'Four guilds,',
    stripLeadLine2: 'zero passengers',
    scrollHintLabel: '↓ Open guild dossiers',
    stats: [
      { num: '04', label: 'Specialized practice guilds' },
      { num: '16+', label: 'Production stack technologies' },
      { num: '100%', label: 'Peer-mentored shipping cadence' },
    ],
    nextPage: {
      id: 'resources',
      label: 'Starter Resources',
      teaser: 'Fork the starter repos and playbooks used inside our guilds.',
    },
  },
  resources: {
    id: 'resources',
    eyebrow: 'Open Builder Library · HWI × AIKTC',
    words: ['Fork', 'Learn', 'Ship', 'Pitch'],
    staticLine: 'with our kits',
    captionLine1: 'Battle-tested starter repositories, guild roadmaps,',
    captionLine2: 'and the 36-hour hackathon playbook—maintained by AIKTC leads.',
    primaryCtaLabel: 'Request Repo Access',
    primaryCtaAction: 'join',
    secondaryCtaLabel: 'View Events',
    secondaryCtaTarget: 'events',
    sheetBg: '#F4F5F7',
    sheetInk: '#111318',
    sheetMuted: 'rgba(17, 19, 24, 0.58)',
    sheetDark: false,
    paletteTheme: 'slate',
    stripLeadLine1: 'Ready to fork',
    stripLeadLine2: 'from day one',
    scrollHintLabel: '↓ Open toolkit archive',
    stats: [
      { num: '05', label: 'Curated chapter toolkits' },
      { num: '04', label: 'Orientation web codebases' },
      { num: 'MIT', label: 'Open templates for students' },
    ],
    nextPage: {
      id: 'team',
      label: 'Core Team',
      teaser: 'Meet the 6 student leads curating these kits and workshops.',
    },
  },
  team: {
    id: 'team',
    eyebrow: 'Cohort 2026–27 · Student Leadership',
    words: ['Lead', 'Mentor', 'Design', 'Organize'],
    staticLine: 'at AIKTC',
    captionLine1: 'The founding core team running HackWithIndia × AIKTC',
    captionLine2: 'across technology, design, event ops, and industry partnerships.',
    primaryCtaLabel: 'Apply for Core Team',
    primaryCtaAction: 'join',
    secondaryCtaLabel: 'Sponsor Us',
    secondaryCtaTarget: 'partners',
    sheetBg: '#0b0708',
    sheetInk: '#ffffff',
    sheetMuted: 'rgba(255, 255, 255, 0.62)',
    sheetDark: true,
    paletteTheme: 'rose',
    stripLeadLine1: 'Student-led',
    stripLeadLine2: 'from day one',
    scrollHintLabel: '↓ Meet the core leads',
    stats: [
      { num: '06', label: 'Founding chapter leads' },
      { num: '04', label: 'Operational divisions' },
      { num: '26–27', label: 'Active founding cohort' },
    ],
    nextPage: {
      id: 'verify',
      label: 'Credential Registry',
      teaser: 'Verify official student passes and buildathon certificates.',
    },
  },
  verify: {
    id: 'verify',
    eyebrow: 'Official Credential Vault · AIKTC',
    words: ['Verify', 'Audit', 'Trust', 'Confirm'],
    staticLine: 'every record',
    captionLine1: 'Instant public lookup for official HackWithIndia × AIKTC',
    captionLine2: 'workshop certificates, buildathon awards, and chapter passes.',
    primaryCtaLabel: 'Look Up a Credential',
    primaryCtaAction: 'scroll',
    secondaryCtaLabel: 'Back to Events',
    secondaryCtaTarget: 'events',
    sheetBg: '#F6F3F5',
    sheetInk: '#140d0f',
    sheetMuted: 'rgba(20, 13, 15, 0.58)',
    sheetDark: false,
    paletteTheme: 'vault',
    stripLeadLine1: 'Official chapter',
    stripLeadLine2: 'credential ledger',
    scrollHintLabel: '↓ Open credential vault',
    stats: [
      { num: 'Live', label: 'Instant registry verification' },
      { num: '2026', label: 'Standardized ID namespace' },
      { num: '100%', label: 'Chapter-backed authenticity' },
    ],
    nextPage: {
      id: 'partners',
      label: 'Partner Prospectus',
      teaser: 'Interested in backing student hackathons at AIKTC New Panvel?',
    },
  },
  partners: {
    id: 'partners',
    eyebrow: 'Sponsorship Prospectus · New Panvel',
    words: ['Sponsor', 'Mentor', 'Co-Host', 'Back'],
    staticLine: 'AIKTC builders',
    captionLine1: 'Partner directly with Anjuman-I-Islam’s Kalsekar Technical Campus',
    captionLine2: 'to sponsor tracks, cloud credits, and our 36-hour flagship hackathon.',
    primaryCtaLabel: 'Request Sponsor Deck',
    primaryCtaAction: 'sponsor',
    secondaryCtaLabel: 'Explore Events',
    secondaryCtaTarget: 'events',
    sheetBg: '#F7F4EE',
    sheetInk: '#140d0f',
    sheetMuted: 'rgba(20, 13, 15, 0.58)',
    sheetDark: false,
    paletteTheme: 'amber',
    stripLeadLine1: 'Back builders',
    stripLeadLine2: 'who actually ship',
    scrollHintLabel: '↓ Open sponsor tiers',
    stats: [
      { num: '04', label: 'Sponsorship & perk tiers' },
      { num: '36h', label: 'Flagship hackathon reach' },
      { num: 'AIKTC', label: 'Sector 16, New Panvel' },
    ],
    nextPage: {
      id: 'events',
      label: 'Event Calendar',
      teaser: 'See the upcoming buildathons and flagship hackathon on campus.',
    },
  },
};

export function isSubPageId(page: string): page is SubPageId {
  return page in PAGE_HERO_CONFIGS;
}
