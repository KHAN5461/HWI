import hackathonStudioImg from '../assets/images/aiktc_hackathon_studio_1797078113000.jpg';
import campusBtsCodingImg from '../assets/images/hwi_campus_bts_coding_1797100257345.jpg';
import campusBtsDemoImg from '../assets/images/hwi_campus_bts_demo_1797100257425.jpg';
import flagshipHackathonImg from '../assets/images/hwi_flagship_hackathon_1797100255271.jpg';
import neuralAiLabImg from '../assets/images/hwi_neural_ai_lab_1797100256797.jpg';
import webOrientationImg from '../assets/images/hwi_web_orientation_1797100256447.jpg';
import weekendBuildathonImg from '../assets/images/hwi_weekend_buildathon_1797100255268.jpg';
import leadDanishImg from '../assets/images/lead_danish_khan_1797189278087.jpg';
import leadNaseemImg from '../assets/images/lead_naseem_choudhary_1797189279359.jpg';
import leadFaizanImg from '../assets/images/lead_faizan_khan_1797189280398.jpg';
import leadRiyazImg from '../assets/images/lead_riyaz_khan_1797189280619.jpg';
import leadKhwajaImg from '../assets/images/lead_khwaja_habiburrahman_1797189281057.jpg';
import leadAyanImg from '../assets/images/lead_mohd_ayan_ansari_1797189281556.jpg';

export interface EventVisualMeta {
  image: string;
  alt: string;
  frameColor: string;
  fallbackGradient: string;
  badgeTag: string;
  ctaLabel: string;
}

export interface CampusBtsFrame {
  id: string;
  image: string;
  alt: string;
  caption: string;
  tag: string;
  aspectClass: string;
  column: 'left' | 'right';
  speed: number;
  offsetClass: string;
}

export const VISION_STAGE_IMAGES = {
  guildSprints: hackathonStudioImg,
  buildathons: flagshipHackathonImg,
  mentorship: webOrientationImg,
  network: weekendBuildathonImg,
} as const;

export const EVENT_VISUAL_MAP: Record<string, EventVisualMeta> = {
  'flagship-36h-hackathon': {
    image: flagshipHackathonImg,
    alt: 'AIKTC engineering teams coding late at night under crimson spotlights during the 36-hour flagship campus hackathon',
    frameColor: '#be123c',
    fallbackGradient: 'linear-gradient(135deg, #2b0912 0%, #881337 55%, #140d0f 100%)',
    badgeTag: '36h Flagship',
    ctaLabel: 'Pre-Register Team',
  },
  'cohort-26-27-drive': {
    image: hackathonStudioImg,
    alt: 'HWI x AIKTC student builders collaborating around laptops during Cohort 26-27 contributor onboarding',
    frameColor: '#881337',
    fallbackGradient: 'linear-gradient(135deg, #140d0f 0%, #3f1d28 60%, #0b0708 100%)',
    badgeTag: 'Applications Open',
    ctaLabel: 'Apply for Cohort',
  },
  'weekend-guild-buildathon': {
    image: weekendBuildathonImg,
    alt: 'Mixed-guild student squad sketching system architecture on a glass whiteboard at a 6-hour weekend buildathon',
    frameColor: '#1e3a5f',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0b0f19 100%)',
    badgeTag: '6h Sprint',
    ctaLabel: 'Reserve Buildathon Seat',
  },
  'neural-forge-ai-lab': {
    image: neuralAiLabImg,
    alt: 'Students building and deploying live AI web workflows in the Neural Forge lab at AIKTC New Panvel',
    frameColor: '#9a3412',
    fallbackGradient: 'linear-gradient(135deg, #1c100b 0%, #7c2d12 58%, #0b0708 100%)',
    badgeTag: 'Applied AI Lab',
    ctaLabel: 'Pre-Register AI Lab',
  },
  'web-dev-orientation-2026': {
    image: webOrientationImg,
    alt: 'Senior student mentor guiding a fresher through four live web mini-projects during the AIKTC Web Development Orientation',
    frameColor: '#1f4d3b',
    fallbackGradient: 'linear-gradient(135deg, #0d1f18 0%, #1f4d3b 58%, #0b0708 100%)',
    badgeTag: 'Completed Recap',
    ctaLabel: 'Open Starter Pack',
  },
};

export const EVENT_DISPLAY_ORDER = [
  'flagship-36h-hackathon',
  'cohort-26-27-drive',
  'weekend-guild-buildathon',
  'neural-forge-ai-lab',
  'web-dev-orientation-2026',
] as const;

export const CAMPUS_BTS_FRAMES: readonly CampusBtsFrame[] = [
  {
    id: 'bts-wireframe-chai',
    image: campusBtsCodingImg,
    alt: 'Candid behind-the-scenes shot of AIKTC student designers sketching UI wireframes with notebooks and chai',
    caption: 'Wireframes & late-evening chai · New Panvel',
    tag: 'BTS 01',
    aspectClass: 'aspect-[3/4]',
    column: 'right',
    speed: 1.25,
    offsetClass: 'md:mt-16',
  },
  {
    id: 'bts-demo-projector',
    image: campusBtsDemoImg,
    alt: 'Student engineer presenting a live web prototype on the campus seminar room projector',
    caption: 'Live URL demos — zero slide decks',
    tag: 'BTS 02',
    aspectClass: 'aspect-[3/4]',
    column: 'left',
    speed: 0.9,
    offsetClass: 'md:mt-10',
  },
  {
    id: 'bts-auditorium-sprint',
    image: flagshipHackathonImg,
    alt: 'Wide night shot of the AIKTC auditorium filled with builders during the 36-hour sprint',
    caption: '36-Hour Flagship Auditorium Floor',
    tag: 'BTS 03',
    aspectClass: 'aspect-[16/10]',
    column: 'right',
    speed: 1.1,
    offsetClass: 'md:mt-8',
  },
  {
    id: 'bts-guild-whiteboard',
    image: weekendBuildathonImg,
    alt: 'Guild leads reviewing backend architecture on a transparent glass board during a Saturday buildathon',
    caption: 'Alternate-Saturday Guild Sync',
    tag: 'BTS 04',
    aspectClass: 'aspect-[16/10]',
    column: 'left',
    speed: 1.35,
    offsetClass: 'md:mt-12',
  },
];

export interface LeadVisualAccent {
  surface: string;
  accent: string;
  credentialId: string;
  portrait: string;
  portraitAlt: string;
}

export const LEAD_CARD_ACCENTS: Record<string, LeadVisualAccent> = {
  'danish-khan': {
    surface: 'linear-gradient(155deg, #1b0a0f 0%, #3a0d1c 62%, #11070a 100%)',
    accent: '#fb7185',
    credentialId: 'HWI-AIKTC-2026-001',
    portrait: leadDanishImg,
    portraitAlt: 'Editorial portrait of Danish Khan, Club President at HWI x AIKTC',
  },
  'naseem-choudhary': {
    surface: 'linear-gradient(155deg, #0d1624 0%, #1c3556 62%, #090e16 100%)',
    accent: '#93c5fd',
    credentialId: 'HWI-AIKTC-2026-002',
    portrait: leadNaseemImg,
    portraitAlt: 'Editorial portrait of Naseem Choudhary, Tech Lead of Tech Pirates guild',
  },
  'faizan-khan': {
    surface: 'linear-gradient(155deg, #21120c 0%, #5c2714 62%, #120907 100%)',
    accent: '#fdba74',
    credentialId: 'HWI-AIKTC-2026-003',
    portrait: leadFaizanImg,
    portraitAlt: 'Editorial portrait of Faizan Khan, Media and Marketing Lead at HWI x AIKTC',
  },
  'riyaz-khan': {
    surface: 'linear-gradient(155deg, #1b0f21 0%, #4c1d4f 62%, #100814 100%)',
    accent: '#f0abfc',
    credentialId: 'HWI-AIKTC-2026-004',
    portrait: leadRiyazImg,
    portraitAlt: 'Editorial portrait of Riyaz Khan, Design Team Lead at HWI x AIKTC',
  },
  'khwaja-habiburrahman': {
    surface: 'linear-gradient(155deg, #0c1d18 0%, #1d4d3e 62%, #07110e 100%)',
    accent: '#6ee7b7',
    credentialId: 'HWI-AIKTC-2026-005',
    portrait: leadKhwajaImg,
    portraitAlt: 'Editorial portrait of Khwaja Habiburrahman, Event Management Team Lead at HWI x AIKTC',
  },
  'mohd-ayan-ansari': {
    surface: 'linear-gradient(155deg, #1f190d 0%, #574118 62%, #110d07 100%)',
    accent: '#fcd34d',
    credentialId: 'HWI-AIKTC-2026-006',
    portrait: leadAyanImg,
    portraitAlt: 'Editorial portrait of Mohd Ayan Ansari, Sponsorship and PR Lead at HWI x AIKTC',
  },
};
