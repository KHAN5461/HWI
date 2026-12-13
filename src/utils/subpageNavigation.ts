import { PAGE_HERO_CONFIGS, type SubPageId } from '../data/pageThemes';

export interface SubpageRouteMeta {
  id: SubPageId;
  num: string;
  label: string;
  shortDesc: string;
}

export const SUBPAGE_ROUTES: readonly SubpageRouteMeta[] = [
  {
    id: 'events',
    num: '01',
    label: 'Events',
    shortDesc: '6h buildathons, labs & 36h flagship',
  },
  {
    id: 'guilds',
    num: '02',
    label: 'Guilds',
    shortDesc: 'Four student engineering houses',
  },
  {
    id: 'resources',
    num: '03',
    label: 'Resources',
    shortDesc: 'Starter repos & hackathon kits',
  },
  {
    id: 'team',
    num: '04',
    label: 'Team',
    shortDesc: 'Founding student leads at AIKTC',
  },
  {
    id: 'verify',
    num: '05',
    label: 'Verify',
    shortDesc: 'Official credential registry lookup',
  },
  {
    id: 'partners',
    num: '06',
    label: 'Partners',
    shortDesc: 'Campus sponsorship prospectus',
  },
] as const;

export interface SubpageNeighbors {
  current: SubpageRouteMeta;
  index: number;
  total: number;
  prev: SubpageRouteMeta;
  next: SubpageRouteMeta;
}

export function getSubpageNeighbors(pageId: SubPageId): SubpageNeighbors {
  const total = SUBPAGE_ROUTES.length;
  const rawIdx = SUBPAGE_ROUTES.findIndex((r) => r.id === pageId);
  const index = rawIdx >= 0 ? rawIdx : 0;
  const prevIndex = (index - 1 + total) % total;
  const nextIndex = (index + 1) % total;

  return {
    current: SUBPAGE_ROUTES[index],
    index,
    total,
    prev: SUBPAGE_ROUTES[prevIndex],
    next: SUBPAGE_ROUTES[nextIndex],
  };
}

export function isDarkSubpageSheet(pageId: string): boolean {
  if (pageId in PAGE_HERO_CONFIGS) {
    return PAGE_HERO_CONFIGS[pageId as SubPageId].sheetDark;
  }
  return false;
}

export interface QuickJumpItem {
  id: string;
  group: 'Pages' | 'Guilds' | 'Actions';
  title: string;
  subtitle: string;
  badge?: string;
  keywords: readonly string[];
  actionType: 'navigate' | 'join' | 'sponsor';
  targetPage?: string;
  preselectGuild?: string;
}

export function filterQuickJumpItems(
  query: string,
  items: readonly QuickJumpItem[]
): QuickJumpItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...items];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const haystack = [
      item.title,
      item.subtitle,
      item.group,
      item.badge ?? '',
      ...item.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}
