import { useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { CHAPTER_DATA } from '../../data/chapterData';
import { filterEventsByCategory } from '../../utils/chapterLogic';
import type { ModalContext } from '../DemoModal';

interface EventsPageProps {
  onNavigate: (page: string) => void;
  onOpenModal: (ctx: ModalContext) => void;
}

const EVENT_CATEGORIES = [
  'All',
  'Open Now',
  'Buildathons',
  'Tech Labs',
  '36h Flagship',
  'Recaps',
] as const;

export function EventsPage({ onNavigate, onOpenModal }: EventsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAllLedger, setShowAllLedger] = useState<boolean>(false);

  const visibleEvents = filterEventsByCategory(CHAPTER_DATA.events, selectedCategory);
  const shouldClamp = selectedCategory === 'All' && !showAllLedger && visibleEvents.length > 4;
  const displayedEvents = shouldClamp ? visibleEvents.slice(0, 4) : visibleEvents;

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}px`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}px`);
  };

  return (
    <div id="subpage-content" data-dark-section="true">
      {/* Dark Obsidian-Crimson Interactive Event Grid */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-11 sm:py-14 md:py-20 text-white">
        <div className="flex flex-wrap items-end justify-between gap-5 sm:gap-6 pb-7 sm:pb-8 border-b border-white/12">
          <div>
            <p className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#fb7185] mb-2.5">
              Full Sprint Ledger · Cohort {CHAPTER_DATA.brand.cohort}
            </p>
            <h2 className="m-0 text-[clamp(26px,3.2vw,42px)] font-bold leading-[1.06] tracking-[-0.03em] text-balance text-white">
              Every buildathon, lab, and completed recap
            </h2>
          </div>

          <div
            className="w-full sm:w-auto flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar items-center gap-1.5 p-1.5 bg-white/[0.05] border border-white/10 rounded-full"
            role="tablist"
            aria-label="Event categories"
          >
            {EVENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-150 cursor-pointer border-0 whitespace-nowrap shrink-0 active:scale-[0.97] ${
                  selectedCategory === cat
                    ? 'bg-[#be123c] text-white shadow-[0_6px_18px_rgba(190,18,60,0.45)]'
                    : 'bg-transparent text-white/70 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-7 sm:mt-9">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {displayedEvents.map((ev, index) => (
              <article
                key={ev.id}
                onPointerMove={handleCardPointerMove}
                className="event-glow-card group relative rounded-[18px] bg-[#0b0708] border border-white/10 text-white p-5 sm:p-7 flex flex-col justify-between gap-5 sm:gap-6 transition-transform duration-200 hover:-translate-y-1 shadow-[0_22px_46px_-22px_rgba(43,9,18,0.55),0_8px_22px_-14px_rgba(190,18,60,0.22)]"
              >
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 sm:mb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#fb7185] px-2.5 sm:px-3 py-1 -ml-0.5 rounded-[7px] bg-[#be123c]/20 border border-[#be123c]/35">
                      <span>0{index + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.trackTag}</span>
                    </span>
                    <span
                      className={`font-mono text-[11.5px] font-semibold tracking-[0.12em] uppercase ${
                        ev.status === 'OPEN'
                          ? 'text-emerald-400'
                          : ev.status === 'COMPLETED'
                            ? 'text-white/50'
                            : 'text-[#fb7185]'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>

                  <h3 className="text-[20px] sm:text-[22px] font-medium leading-[1.18] tracking-[-0.02em] text-white mb-2">
                    {ev.title}
                  </h3>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.58] text-white/74 mb-3.5 sm:mb-4">
                    {ev.summary}
                  </p>

                  {ev.deliverables && (
                    <div className="mt-3 pt-3 border-t border-white/10 text-[12.5px] sm:text-[13px] font-mono text-white/80 leading-[1.5]">
                      <span className="text-[#fb7185] font-semibold">Shipped: </span>
                      {ev.deliverables.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                  <div className="space-y-1 text-[13px] text-white/65 min-w-0">
                    <div className="inline-flex items-center gap-1.5 font-mono font-medium text-white/85">
                      <Calendar size={13} className="text-[#fb7185] shrink-0" aria-hidden="true" />
                      <span>
                        {ev.date}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin size={13} className="text-white/45 shrink-0" aria-hidden="true" />
                      <span className="truncate sm:max-w-[260px]">{ev.venue}</span>
                    </div>
                  </div>

                  {ev.status !== 'COMPLETED' ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal({ mode: 'join', preselectEvent: ev.title })
                      }
                      className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-4 py-2.5 rounded-[11px] sm:rounded-[10px] bg-[#be123c] hover:bg-[#e11d48] text-white text-[14.5px] sm:text-[14px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer border-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(190,18,60,0.55)]"
                    >
                      <span>Reserve seat</span>
                      <ArrowUpRight size={14} className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('resources')}
                      className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-4 py-2.5 rounded-[11px] sm:rounded-[10px] bg-white/10 hover:bg-white/16 text-white text-[14.5px] sm:text-[14px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer border border-white/15 inline-flex items-center justify-center whitespace-nowrap shrink-0"
                    >
                      Fork starter pack
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {shouldClamp && (
            <div className="mt-6 relative pt-10 flex justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 left-0 right-0 h-24"
                style={{
                  background:
                    'linear-gradient(to top, #0b0708 0%, rgba(11,7,8,0.92) 25%, rgba(11,7,8,0.62) 50%, rgba(11,7,8,0.22) 75%, rgba(11,7,8,0) 100%)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowAllLedger(true)}
                className="relative z-10 w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-6 py-2.5 rounded-full bg-[#be123c] hover:bg-[#e11d48] text-white text-[14.5px] sm:text-[14px] font-medium whitespace-nowrap inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.97] cursor-pointer border border-white/15 shadow-[0_14px_30px_-10px_rgba(190,18,60,0.55)]"
              >
                <span>View all {visibleEvents.length} sprints</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
