import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { CHAPTER_DATA, type ChapterEvent } from '../data/chapterData';
import { EVENT_DISPLAY_ORDER, EVENT_VISUAL_MAP } from '../data/mediaAssets';
import { scrollToTarget } from '../hooks/useLenisScroll';
import type { ModalContext } from './DemoModal';

gsap.registerPlugin(ScrollTrigger);

interface PeelingEventStackProps {
  variant: 'home' | 'events';
  onNavigate: (page: string) => void;
  onOpenModal: (ctx: ModalContext) => void;
}

function pad2(n: number): string {
  return (n < 10 ? '0' : '') + n;
}

export function PeelingEventStack({
  variant,
  onNavigate,
  onOpenModal,
}: PeelingEventStackProps) {
  const orderedEvents = useMemo<ChapterEvent[]>(() => {
    const byId = new Map(CHAPTER_DATA.events.map((e) => [e.id, e]));
    const list: ChapterEvent[] = [];
    for (const id of EVENT_DISPLAY_ORDER) {
      const found = byId.get(id);
      if (found) list.push(found);
    }
    for (const ev of CHAPTER_DATA.events) {
      if (!list.some((item) => item.id === ev.id)) list.push(ev);
    }
    return list;
  }, []);

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const clipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const figRefs = useRef<Array<HTMLElement | null>>([]);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const shadeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const contentRefs = useRef<Array<HTMLDivElement | null>>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIdxRef = useRef(0);

  const count = orderedEvents.length;
  const stepVh = 38;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || count === 0) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
        const tilt = 2;
        const zoom = 1.16;
        const drop = 18;
        const drift = 10;

        // Initial states: card 0 visible at y=0, cards 1..N-1 below frame (yPercent: 100)
        for (let i = 0; i < count; i++) {
          const cardEl = cardRefs.current[i];
          const clipEl = clipRefs.current[i];
          const figEl = figRefs.current[i];
          const imgEl = imgRefs.current[i];
          const shadeEl = shadeRefs.current[i];
          const contentEl = contentRefs.current[i];

          if (!cardEl) continue;
          gsap.set(cardEl, {
            yPercent: i === 0 ? 0 : 100,
            zIndex: i + 1,
          });
          if (clipEl) clipEl.style.setProperty('--stk-c', '0');
          if (figEl) gsap.set(figEl, { yPercent: 0, rotate: 0, scale: 1 });
          if (imgEl) gsap.set(imgEl, { yPercent: i === 0 ? 0 : -drift, scale: 1, rotate: 0 });
          if (shadeEl) gsap.set(shadeEl, { opacity: 0 });
          if (contentEl) gsap.set(contentEl, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 16 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: (self) => {
              const raw = self.progress * Math.max(1, count - 1);
              const nextIdx = Math.min(count - 1, Math.max(0, Math.round(raw)));
              if (nextIdx !== activeIdxRef.current) {
                activeIdxRef.current = nextIdx;
                setActiveIndex(nextIdx);
              }
            },
          },
        });

        triggerRef.current = tl.scrollTrigger ?? null;

        for (let i = 1; i < count; i++) {
          const stepStart = i - 1;
          const prevClip = clipRefs.current[i - 1];
          const prevFig = figRefs.current[i - 1];
          const prevImg = imgRefs.current[i - 1];
          const prevShade = shadeRefs.current[i - 1];
          const prevContent = contentRefs.current[i - 1];

          const currCard = cardRefs.current[i];
          const currImg = imgRefs.current[i];
          const currContent = contentRefs.current[i];

          // Incoming card slides up into the frame
          if (currCard) {
            tl.to(
              currCard,
              { yPercent: 0, duration: 1, ease: 'none' },
              stepStart
            );
          }
          if (currImg) {
            tl.to(
              currImg,
              { yPercent: 0, duration: 1, ease: 'none' },
              stepStart
            );
          }
          if (currContent) {
            tl.to(
              currContent,
              { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
              stepStart + 0.45
            );
          }

          // Covered card shrinks, tilts, sinks, and dims underneath
          if (prevClip) {
            tl.to(
              prevClip,
              { '--stk-c': 1, duration: 1, ease: 'none' } as gsap.TweenVars,
              stepStart
            );
          }
          if (prevFig) {
            tl.to(
              prevFig,
              {
                yPercent: drop,
                rotate: i % 2 === 1 ? -tilt : tilt,
                scale: 0.94,
                duration: 1,
                ease: 'none',
              },
              stepStart
            );
          }
          if (prevImg) {
            tl.to(
              prevImg,
              {
                scale: zoom,
                rotate: i % 2 === 1 ? tilt : -tilt,
                duration: 1,
                ease: 'none',
              },
              stepStart
            );
          }
          if (prevShade) {
            tl.to(
              prevShade,
              { opacity: 0.55, duration: 1, ease: 'none' },
              stepStart
            );
          }
          if (prevContent) {
            tl.to(
              prevContent,
              { opacity: 0, y: -10, duration: 0.25, ease: 'power1.in' },
              stepStart
            );
          }
        }
      });
    }, section);

    return () => {
      triggerRef.current = null;
      ctx.revert();
      mm.revert();
    };
  }, [count]);

  const jumpToCard = (idx: number) => {
    const st = triggerRef.current;
    if (!st || count <= 1) return;
    const targetProgress = idx / (count - 1);
    const targetY = st.start + (st.end - st.start) * targetProgress;
    scrollToTarget(targetY);
  };

  return (
    <section
      id="events-preview"
      ref={sectionRef}
      data-dark-section="true"
      data-morph-section="events"
      aria-label="Chapter Events"
      className="relative w-full bg-[#0b0708] text-white"
      style={{
        height: `calc(100svh + ${Math.max(0, count - 1) * stepVh}svh)`,
      }}
    >
      {/* Desktop Sticky Stacking Stage */}
      <div className="hidden md:flex sticky top-0 h-[100svh] w-full flex-col justify-center overflow-hidden px-6 lg:px-10">
        {/* Top Header */}
        <div className="max-w-[1200px] w-full mx-auto mb-5 flex items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#fb7185] mb-2">
              03 · Chapter Events
            </div>
            <h2
              className="m-0 font-bold tracking-[-0.03em] leading-[1.04] text-white"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)' }}
            >
              Rooms Built for Shipping
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {variant === 'home' && (
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="min-h-[42px] px-4 rounded-full inline-flex items-center gap-1.5 text-[13.5px] font-medium text-white hover:text-[#fb7185] bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-[#fb7185]/60 cursor-pointer transition-colors"
              >
                <span>All Events</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Stacking Card Frame */}
        <div className="max-w-[1200px] w-full mx-auto relative">
          <div
            className="relative w-full overflow-hidden rounded-[20px] border border-white/12 bg-[#130b0e] shadow-[0_32px_90px_rgba(0,0,0,0.6)]"
            style={{ height: 'min(62svh, 540px)' }}
          >
            {orderedEvents.map((ev, i) => {
              const visual = EVENT_VISUAL_MAP[ev.id];
              return (
                <div
                  key={ev.id}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="absolute inset-0 will-change-transform"
                >
                  <div
                    ref={(el) => {
                      clipRefs.current[i] = el;
                    }}
                    className="w-full h-full"
                    style={{
                      clipPath:
                        'inset(calc(var(--stk-c, 0) * 6%) calc(var(--stk-c, 0) * 6%) calc(var(--stk-c, 0) * 18%) round 20px)',
                    }}
                  >
                    <figure
                      ref={(el) => {
                        figRefs.current[i] = el;
                      }}
                      className="relative w-full h-full m-0 overflow-hidden rounded-[20px] bg-[#160c10]"
                    >
                      {visual?.image && (
                        <img
                          ref={(el) => {
                            imgRefs.current[i] = el;
                          }}
                          src={visual.image}
                          alt={ev.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block will-change-transform"
                        />
                      )}

                      {/* Editorial gradient scrim */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0b0708] via-[#0b0708]/65 to-[#0b0708]/20"
                      />

                      {/* Covered shade overlay */}
                      <div
                        ref={(el) => {
                          shadeRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#0b0708] pointer-events-none"
                        style={{ opacity: 0 }}
                      />

                      {/* Card Content */}
                      <div
                        ref={(el) => {
                          contentRefs.current[i] = el;
                        }}
                        className="absolute inset-x-0 bottom-0 p-7 lg:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6"
                      >
                        <div className="max-w-[680px]">
                          <div className="flex flex-wrap items-center gap-2.5 mb-3">
                            <span className="font-mono text-[11px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#be123c]/25 border border-[#fb7185]/40 text-[#fda4af]">
                              {ev.category}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70 inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#fb7185]" />
                              {ev.date}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70 inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#fb7185]" />
                              {ev.venue}
                            </span>
                          </div>

                          <h3
                            className="m-0 font-bold tracking-[-0.025em] leading-[1.08] text-white mb-2.5"
                            style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.35rem)' }}
                          >
                            {ev.title}
                          </h3>
                          <p className="m-0 text-[15px] leading-[1.55] text-white/80 line-clamp-2">
                            {ev.summary}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenModal({
                                mode: 'join',
                                preselectEvent: ev.title,
                              })
                            }
                            className="min-h-[44px] px-5 rounded-full bg-white text-[#0b0708] hover:bg-[#fb7185] hover:text-white font-semibold text-[13.5px] inline-flex items-center gap-2 border-0 cursor-pointer transition-colors"
                          >
                            <span>View Event</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </figure>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Counter & Jump Controls */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="font-mono text-[12px] tracking-[0.16em] text-white/60">
              <span className="text-white font-semibold">{pad2(activeIndex + 1)}</span>
              <span className="mx-1.5 text-white/30">/</span>
              <span>{pad2(count)}</span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {orderedEvents.map((ev, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => jumpToCard(i)}
                    aria-label={`Jump to ${ev.title}`}
                    className={`px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.12em] border cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#be123c] border-[#fb7185]/70 text-white'
                        : 'bg-white/[0.04] border-white/10 text-white/60 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {pad2(i + 1)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Fallback List */}
      <div className="md:hidden px-5 py-16 space-y-5">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#fb7185] mb-2">
            03 · Chapter Events
          </div>
          <h2 className="m-0 font-bold tracking-[-0.03em] leading-[1.06] text-[1.75rem] text-white">
            Rooms Built for Shipping
          </h2>
        </div>

        <div className="space-y-4">
          {orderedEvents.map((ev) => {
            const visual = EVENT_VISUAL_MAP[ev.id];
            return (
              <article
                key={ev.id}
                className="rounded-[18px] overflow-hidden border border-white/12 bg-[#140b0e]"
              >
                {visual?.image && (
                  <div className="h-44 w-full overflow-hidden">
                    <img
                      src={visual.image}
                      alt={ev.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                )}
                <div className="p-5">
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#fda4af] mb-1.5">
                    {ev.category} · {ev.date}
                  </div>
                  <h3 className="m-0 text-[18px] font-bold text-white mb-1.5">
                    {ev.title}
                  </h3>
                  <p className="m-0 text-[14px] text-white/75 leading-[1.5] mb-4">
                    {ev.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({
                        mode: 'join',
                        preselectEvent: ev.title,
                      })
                    }
                    className="min-h-[40px] px-4 rounded-full bg-white text-[#0b0708] text-[13px] font-semibold inline-flex items-center gap-1.5 border-0 cursor-pointer"
                  >
                    <span>View Event</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
