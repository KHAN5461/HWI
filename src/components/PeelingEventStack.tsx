import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { CHAPTER_DATA, type ChapterEvent } from '../data/chapterData';
import { EVENT_DISPLAY_ORDER, EVENT_VISUAL_MAP } from '../data/mediaAssets';
import { scrollToTarget } from '../hooks/useLenisScroll';
import {
  computeNextDeckIndex,
  computeSnapIndexFromScroll,
  formatDeckCounter,
} from '../utils/mobileDeckMath';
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
  const mobileRailRef = useRef<HTMLDivElement | null>(null);
  const [mobileIdx, setMobileIdx] = useState(0);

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

  const handleMobileRailScroll = () => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const firstCard = rail.querySelector<HTMLElement>('[data-mobile-event-card]');
    const stride = firstCard ? firstCard.offsetWidth + 14 : rail.clientWidth * 0.86;
    const next = computeSnapIndexFromScroll(rail.scrollLeft, stride, count);
    setMobileIdx((prev) => (prev === next ? prev : next));
  };

  const scrollMobileDeckTo = (targetIdx: number) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const cards = rail.querySelectorAll<HTMLElement>('[data-mobile-event-card]');
    const card = cards[targetIdx];
    if (card) {
      rail.scrollTo({
        left: card.offsetLeft - 20,
        behavior: 'smooth',
      });
      setMobileIdx(targetIdx);
    }
  };

  return (
    <section
      id="events-preview"
      ref={sectionRef}
      data-dark-section="true"
      data-morph-section="events"
      aria-label="Chapter Events"
      className="peel-stack-section relative w-full bg-[#0b0708] text-white"
      style={
        {
          '--peel-desktop-h': `calc(100svh + ${Math.max(0, count - 1) * stepVh}svh)`,
        } as CSSProperties
      }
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
                className="min-h-[44px] px-4 rounded-full inline-flex items-center gap-1.5 text-[13.5px] font-medium text-white hover:text-[#fb7185] bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-[#fb7185]/60 cursor-pointer whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97]"
              >
                <span>All Events</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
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
                            className="min-h-[44px] px-5 rounded-full bg-white text-[#0b0708] hover:bg-[#fb7185] hover:text-white font-semibold text-[13.5px] whitespace-nowrap inline-flex items-center gap-2 border-0 cursor-pointer transition-[background-color,color,transform] duration-150 active:scale-[0.97]"
                          >
                            <span>Reserve Seat</span>
                            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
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

            <div className="flex items-center gap-2 flex-wrap justify-end">
              {orderedEvents.map((ev, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => jumpToCard(i)}
                    aria-label={`Jump to ${ev.title}`}
                    className={`min-h-[44px] min-w-[44px] px-3 rounded-full font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] border cursor-pointer transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] ${
                      isActive
                        ? 'bg-[#be123c] border-[#fb7185]/70 text-white'
                        : 'bg-white/[0.04] border-white/12 text-white/65 hover:text-white hover:border-white/30'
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

      {/* Mobile Touch-First Horizontal Snap Card Deck (< 768px) */}
      <div className="md:hidden py-14">
        <div className="px-5 mb-5 flex items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fb7185] mb-1.5">
              03 · Chapter Events
            </div>
            <h2 className="m-0 font-bold tracking-[-0.03em] leading-[1.06] text-[1.75rem] text-white text-balance">
              Rooms Built for Shipping
            </h2>
          </div>

          {variant === 'home' && (
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="min-h-[44px] px-3.5 rounded-full inline-flex items-center gap-1 text-[13px] font-medium text-white bg-white/[0.06] active:bg-white/[0.14] border border-white/15 cursor-pointer whitespace-nowrap shrink-0 transition-[background-color,transform] duration-150 active:scale-[0.96]"
            >
              <span>All</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Horizontal Snap Carousel */}
        <div
          ref={mobileRailRef}
          onScroll={handleMobileRailScroll}
          className="no-scrollbar flex gap-3.5 overflow-x-auto snap-x snap-mandatory px-5 pb-2 scroll-pl-5"
          aria-label="Swipeable chapter events"
        >
          {orderedEvents.map((ev, idx) => {
            const visual = EVENT_VISUAL_MAP[ev.id];
            return (
              <article
                key={ev.id}
                data-mobile-event-card
                className="w-[84vw] max-w-[336px] shrink-0 snap-start rounded-[22px] overflow-hidden border border-white/14 bg-[#140b0e] shadow-[0_22px_48px_-24px_rgba(190,18,60,0.34)] flex flex-col justify-between"
              >
                <div>
                  {visual?.image && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1b0c11]">
                      <img
                        src={visual.image}
                        alt={ev.title}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#140b0e] via-[#140b0e]/25 to-[#0b0708]/30"
                      />
                      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2 font-mono text-[11px] font-semibold tracking-[0.14em]">
                        <span className="text-white/95 drop-shadow">
                          {pad2(idx + 1)} / {pad2(count)}
                        </span>
                        <span className="uppercase text-[#fda4af]">
                          {ev.category}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="px-5 pt-3.5 pb-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] font-medium text-white/68 mb-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#fb7185] shrink-0" aria-hidden="true" />
                        <span>{ev.date}</span>
                      </span>
                    </div>

                    <h3 className="m-0 text-[19px] font-semibold leading-[1.18] tracking-[-0.02em] text-white mb-2 text-balance">
                      {ev.title}
                    </h3>
                    <p className="m-0 text-[14.5px] text-white/75 leading-[1.52] line-clamp-3 mb-3">
                      {ev.summary}
                    </p>
                    <div className="flex items-center gap-1.5 text-[12.5px] text-white/58">
                      <MapPin className="w-3.5 h-3.5 text-[#fb7185] shrink-0" aria-hidden="true" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({
                        mode: 'join',
                        preselectEvent: ev.title,
                      })
                    }
                    className="w-full min-h-[48px] px-5 rounded-[13px] bg-white text-[#0b0708] hover:bg-[#fb7185] hover:text-white active:bg-[#be123c] active:text-white text-[14.5px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 border-0 cursor-pointer transition-[background-color,color,transform] duration-150 active:scale-[0.97]"
                  >
                    <span>Reserve Seat</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile Deck Counter + Progress Indicators + Prev/Next Buttons */}
        <div className="px-5 mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-white/85">
              {formatDeckCounter(mobileIdx, count)}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {orderedEvents.map((ev, i) => (
                <span
                  key={ev.id}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === mobileIdx ? 'w-5 bg-[#be123c]' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={mobileIdx === 0}
              onClick={() =>
                scrollMobileDeckTo(computeNextDeckIndex(mobileIdx, -1, count))
              }
              aria-label="Previous event card"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/15 bg-white/[0.05] text-white disabled:opacity-35 inline-flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.94]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={mobileIdx >= count - 1}
              onClick={() =>
                scrollMobileDeckTo(computeNextDeckIndex(mobileIdx, 1, count))
              }
              aria-label="Next event card"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/15 bg-white/[0.05] text-white disabled:opacity-35 inline-flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.94]"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
