import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Code2,
  Compass,
  Handshake,
  Home,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import {
  SUBPAGE_ROUTES,
  filterQuickJumpItems,
  type QuickJumpItem,
} from '../utils/subpageNavigation';
import type { ModalContext } from './DemoModal';

interface CommandPaletteProps {
  open: boolean;
  activePage: string;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onOpenModal: (ctx: ModalContext) => void;
}

const ROUTE_ICONS: Record<string, typeof Home> = {
  home: Home,
  events: Calendar,
  guilds: Code2,
  resources: BookOpen,
  team: Users,
  verify: ShieldCheck,
  partners: Handshake,
};

export function CommandPalette({
  open,
  activePage,
  onClose,
  onNavigate,
  onOpenModal,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const allItems = useMemo<QuickJumpItem[]>(() => {
    const pageItems: QuickJumpItem[] = [
      {
        id: 'page-home',
        group: 'Pages',
        title: 'Home — Chapter Overview',
        subtitle: 'Hero, manifesto, events preview & core team',
        badge: '00',
        keywords: ['home', 'overview', 'manifesto', 'landing', 'start'],
        actionType: 'navigate',
        targetPage: 'home',
      },
      ...SUBPAGE_ROUTES.map((route) => ({
        id: `page-${route.id}`,
        group: 'Pages' as const,
        title: route.label,
        subtitle: route.shortDesc,
        badge: route.num,
        keywords: [route.id, route.label, route.shortDesc, 'chapter'],
        actionType: 'navigate' as const,
        targetPage: route.id,
      })),
    ];

    const guildItems: QuickJumpItem[] = CHAPTER_DATA.guilds.map((guild) => ({
      id: `guild-${guild.id}`,
      group: 'Guilds',
      title: `Apply · ${guild.name}`,
      subtitle: `${guild.focus} — ${guild.stack.slice(0, 3).join(', ')}`,
      badge: guild.code,
      keywords: [guild.name, guild.focus, ...guild.stack, 'guild', 'apply'],
      actionType: 'join',
      preselectGuild: guild.name,
    }));

    const actionItems: QuickJumpItem[] = [
      {
        id: 'action-join',
        group: 'Actions',
        title: "Join Cohort '26–27",
        subtitle: 'Open student registration for AIKTC New Panvel',
        keywords: ['join', 'register', 'apply', 'cohort', 'student', 'signup'],
        actionType: 'join',
      },
      {
        id: 'action-sponsor',
        group: 'Actions',
        title: 'Request Sponsorship Deck',
        subtitle: 'Back tracks, prizes & the 36-hour flagship hackathon',
        keywords: ['sponsor', 'partner', 'deck', 'company', 'sponsorship'],
        actionType: 'sponsor',
      },
    ];

    return [...pageItems, ...guildItems, ...actionItems];
  }, []);

  const filteredItems = useMemo(
    () => filterQuickJumpItems(query, allItems),
    [query, allItems]
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setSelectedIndex(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previouslyFocusedRef.current?.focus();
    };
  }, [open]);

  const executeItem = (item: QuickJumpItem) => {
    onClose();
    if (item.actionType === 'navigate' && item.targetPage) {
      onNavigate(item.targetPage);
    } else if (item.actionType === 'join') {
      onOpenModal({ mode: 'join', preselectGuild: item.preselectGuild });
    } else if (item.actionType === 'sponsor') {
      onOpenModal({ mode: 'sponsor' });
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length === 0
            ? 0
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
        e.preventDefault();
        executeItem(filteredItems[selectedIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filteredItems, selectedIndex, onClose]);

  if (!open) return null;

  const grouped: Array<{ label: string; items: Array<{ item: QuickJumpItem; flatIndex: number }> }> = [];
  const groupOrder: Array<QuickJumpItem['group']> = ['Pages', 'Guilds', 'Actions'];
  let runningIdx = 0;

  for (const grp of groupOrder) {
    const matches = filteredItems.filter((item) => item.group === grp);
    if (matches.length > 0) {
      grouped.push({
        label: grp,
        items: matches.map((item) => ({ item, flatIndex: runningIdx++ })),
      });
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick chapter navigation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[130] flex flex-col justify-end sm:items-center sm:justify-start sm:pt-[12vh] sm:px-5 bg-[#0b0708]/72 backdrop-blur-md"
    >
      <div className="mobile-sheet-enter w-full sm:max-w-[580px] rounded-t-[26px] sm:rounded-[20px] bg-[#0e090b] text-white border border-white/14 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85),0_12px_32px_-12px_rgba(190,18,60,0.3)] overflow-hidden flex flex-col max-h-[82svh] sm:max-h-[72svh]">
        {/* Mobile bottom-sheet grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10">
          <Search size={18} className="text-[#fb7185] shrink-0" aria-hidden="true" />
          <label htmlFor="chapter-quick-jump-input" className="sr-only">
            Jump to page, guild, or action
          </label>
          <input
            ref={inputRef}
            id="chapter-quick-jump-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Events, Guilds, Verify, Neural Forge..."
            className="flex-1 bg-transparent border-0 outline-none text-[16px] sm:text-[15px] text-white placeholder:text-white/42 min-h-[36px]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/12 text-white/75 hover:text-white inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Filtered Results List */}
        <div
          className="overflow-y-auto px-2.5 sm:px-3 py-3 space-y-4"
          role="listbox"
          aria-label="Matching chapter destinations"
        >
          {grouped.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <p className="text-[14.5px] text-white/60 mb-1">
                No chapter pages or guilds matched &ldquo;{query}&rdquo;.
              </p>
              <p className="text-[12.5px] font-mono text-white/40">
                Try &ldquo;events&rdquo;, &ldquo;neural&rdquo;, &ldquo;verify&rdquo;, or &ldquo;sponsor&rdquo;.
              </p>
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.label}>
                <div className="px-3 pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/42">
                  {section.label}
                </div>
                <div className="space-y-1">
                  {section.items.map(({ item, flatIndex }) => {
                    const isSelected = flatIndex === selectedIndex;
                    const isCurrentRoute =
                      item.actionType === 'navigate' &&
                      item.targetPage === activePage;
                    const Icon =
                      (item.targetPage && ROUTE_ICONS[item.targetPage]) ||
                      (item.group === 'Guilds' ? Code2 : item.actionType === 'sponsor' ? Handshake : Sparkles);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setSelectedIndex(flatIndex)}
                        onClick={() => executeItem(item)}
                        className={`w-full min-h-[48px] px-3 py-2.5 rounded-[12px] text-left flex items-center justify-between gap-3 cursor-pointer border transition-colors duration-100 ${
                          isSelected
                            ? 'bg-[#be123c]/22 border-[#be123c]/50 text-white'
                            : 'bg-transparent border-transparent text-white/80 hover:bg-white/[0.05]'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-[10px] inline-flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#be123c] text-white'
                                : 'bg-white/[0.06] text-white/70'
                            }`}
                          >
                            <Icon size={16} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-2">
                              {item.badge && (
                                <span className="font-mono text-[11px] font-semibold text-[#fb7185] shrink-0">
                                  {item.badge}
                                </span>
                              )}
                              <span className="text-[14.5px] font-medium text-white truncate">
                                {item.title}
                              </span>
                              {isCurrentRoute && (
                                <span className="font-mono text-[10.5px] text-white/45 shrink-0">
                                  · Current
                                </span>
                              )}
                            </span>
                            <span className="block text-[12.5px] text-white/55 truncate mt-0.5">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>

                        <ArrowRight
                          size={15}
                          className={`shrink-0 transition-transform duration-150 ${
                            isSelected
                              ? 'text-[#fb7185] translate-x-0.5'
                              : 'text-white/30'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer keyboard hints */}
        <div
          className="px-4 sm:px-5 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-[11.5px] font-mono text-white/48"
          style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
        >
          <span className="inline-flex items-center gap-1.5">
            <Compass size={13} className="text-[#fb7185]" aria-hidden="true" />
            <span>HWI × AIKTC Directory</span>
          </span>
          <span className="hidden sm:inline">↑↓ Move · ↵ Open · Esc Close</span>
        </div>
      </div>
    </div>
  );
}
