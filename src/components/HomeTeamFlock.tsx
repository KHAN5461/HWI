import {
  useEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, ShieldCheck, X } from 'lucide-react';
import { CHAPTER_DATA, type TeamMember } from '../data/chapterData';
import {
  CAMPUS_BTS_FRAMES,
  LEAD_CARD_ACCENTS,
  type CampusBtsFrame,
} from '../data/mediaAssets';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  computeNextDeckIndex,
  computeSnapIndexFromScroll,
  formatDeckCounter,
} from '../utils/mobileDeckMath';
import {
  computeActiveFlockIndex,
  computeParallaxOffset,
} from '../utils/scrollStoryMath';

gsap.registerPlugin(ScrollTrigger);

interface HomeTeamFlockProps {
  onNavigate: (page: string) => void;
}

type FlockItem =
  | {
      kind: 'lead';
      id: string;
      member: TeamMember;
      memberIdx: number;
      speed: number;
      rot: string;
    }
  | {
      kind: 'bts';
      id: string;
      frame: CampusBtsFrame;
      speed: number;
    };

const LEAD_ROTATIONS = ['-2.4deg', '2.1deg', '-1.8deg', '2.4deg', '-2deg', '1.9deg'] as const;

const DIVISION_GLOWS: Record<string, [string, string, string]> = {
  'danish-khan': ['rgba(190, 18, 60, 0.24)', 'rgba(159, 18, 57, 0.12)', 'rgba(92, 12, 34, 0.04)'],
  'naseem-choudhary': ['rgba(225, 29, 72, 0.22)', 'rgba(159, 18, 57, 0.11)', 'rgba(84, 12, 34, 0.04)'],
  'faizan-khan': ['rgba(180, 32, 62, 0.22)', 'rgba(136, 19, 55, 0.11)', 'rgba(76, 10, 30, 0.04)'],
  'riyaz-khan': ['rgba(159, 18, 57, 0.23)', 'rgba(116, 16, 46, 0.11)', 'rgba(66, 9, 26, 0.04)'],
  'khwaja-habiburrahman': ['rgba(205, 24, 68, 0.21)', 'rgba(136, 19, 55, 0.10)', 'rgba(72, 10, 28, 0.03)'],
  'mohd-ayan-ansari': ['rgba(190, 18, 60, 0.22)', 'rgba(136, 19, 55, 0.11)', 'rgba(76, 11, 30, 0.04)'],
};

export function HomeTeamFlock({ onNavigate }: HomeTeamFlockProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);
  const wrapRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const innerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const reducedMotionRef = useRef(false);
  const modalCardRef = useRef<HTMLDivElement | null>(null);

  const [selectedLead, setSelectedLead] = useState<TeamMember | null>(null);
  const [activeLeadIdx, setActiveLeadIdx] = useState(0);
  const activeLeadIdxRef = useRef(0);
  const mobileLeadRailRef = useRef<HTMLDivElement | null>(null);
  const [mobileLeadIdx, setMobileLeadIdx] = useState(0);

  useFocusTrap(Boolean(selectedLead), modalCardRef, () => setSelectedLead(null));

  const leads = CHAPTER_DATA.team;
  const bts = CAMPUS_BTS_FRAMES;

  const leftItems: FlockItem[] = [
    { kind: 'lead', id: leads[0].id, member: leads[0], memberIdx: 0, speed: 1.04, rot: LEAD_ROTATIONS[0] },
    { kind: 'bts', id: bts[1].id, frame: bts[1], speed: 0.86 },
    { kind: 'lead', id: leads[2].id, member: leads[2], memberIdx: 2, speed: 0.92, rot: LEAD_ROTATIONS[2] },
    { kind: 'bts', id: bts[3].id, frame: bts[3], speed: 1.18 },
    { kind: 'lead', id: leads[4].id, member: leads[4], memberIdx: 4, speed: 1.08, rot: LEAD_ROTATIONS[4] },
  ];

  const rightItems: FlockItem[] = [
    { kind: 'bts', id: bts[0].id, frame: bts[0], speed: 1.2 },
    { kind: 'lead', id: leads[1].id, member: leads[1], memberIdx: 1, speed: 1.12, rot: LEAD_ROTATIONS[1] },
    { kind: 'lead', id: leads[3].id, member: leads[3], memberIdx: 3, speed: 0.96, rot: LEAD_ROTATIONS[3] },
    { kind: 'bts', id: bts[2].id, frame: bts[2], speed: 1.06 },
    { kind: 'lead', id: leads[5].id, member: leads[5], memberIdx: 5, speed: 1.15, rot: LEAD_ROTATIONS[5] },
  ];

  const allItems = [...leftItems, ...rightItems];

  // Differential scroll-driven parallax + velocity tilt + ambient lead spotlight tracking
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        reducedMotionRef.current = true;
        allItems.forEach((item) => {
          const wrap = wrapRefs.current[item.id];
          const inner = innerRefs.current[item.id];
          if (wrap) gsap.set(wrap, { clearProps: 'transform' });
          if (inner) gsap.set(inner, { clearProps: 'transform' });
        });
      });

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        reducedMotionRef.current = false;

        let velocityTimeout: number | undefined;
        const setSkewY = gsap.quickTo(
          Object.values(wrapRefs.current).filter(Boolean),
          'skewY',
          { duration: 0.35, ease: 'power3.out' }
        );

        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.4,
          onUpdate: (self) => {
            allItems.forEach((item) => {
              const wrap = wrapRefs.current[item.id];
              if (!wrap) return;
              const yOffset = computeParallaxOffset(self.progress, item.speed, 118);
              gsap.set(wrap, { y: yOffset });
            });

            // Subtle scroll-velocity momentum tilt
            const velTilt = Math.max(-2.4, Math.min(2.4, self.getVelocity() / 950));
            setSkewY(velTilt);
            window.clearTimeout(velocityTimeout);
            velocityTimeout = window.setTimeout(() => setSkewY(0), 110);

            // Live centered lead readout across active scroll window
            const spotlightProgress = Math.max(0, Math.min(1, (self.progress - 0.12) / 0.76));
            const nextIdx = computeActiveFlockIndex(spotlightProgress, leads.length);
            if (nextIdx !== activeLeadIdxRef.current) {
              activeLeadIdxRef.current = nextIdx;
              setActiveLeadIdx(nextIdx);
            }
          },
        });

        return () => {
          window.clearTimeout(velocityTimeout);
        };
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        reducedMotionRef.current = false;
        allItems.forEach((item) => {
          const wrap = wrapRefs.current[item.id];
          if (!wrap) return;
          gsap.fromTo(
            wrap,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: wrap,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      });
    }, section);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [leads.length]);

  const activeLead = leads[activeLeadIdx] ?? leads[0];
  const activeGlowStops = DIVISION_GLOWS[activeLead.id] ?? [
    'rgba(190, 18, 60, 0.22)',
    'rgba(136, 19, 55, 0.11)',
    'rgba(76, 10, 30, 0.04)',
  ];
  const selectedAccent = selectedLead ? LEAD_CARD_ACCENTS[selectedLead.id] : null;

  const handleMobileLeadScroll = () => {
    const rail = mobileLeadRailRef.current;
    if (!rail) return;
    const firstCard = rail.querySelector<HTMLElement>('[data-mobile-lead-card]');
    const stride = firstCard ? firstCard.offsetWidth + 12 : rail.clientWidth * 0.78;
    const next = computeSnapIndexFromScroll(rail.scrollLeft, stride, leads.length);
    setMobileLeadIdx((prev) => (prev === next ? prev : next));
  };

  const scrollMobileLeadTo = (targetIdx: number) => {
    const rail = mobileLeadRailRef.current;
    if (!rail) return;
    const cards = rail.querySelectorAll<HTMLElement>('[data-mobile-lead-card]');
    const card = cards[targetIdx];
    if (card) {
      rail.scrollTo({
        left: card.offsetLeft - 20,
        behavior: 'smooth',
      });
      setMobileLeadIdx(targetIdx);
    }
  };

  const renderFlockItem = (item: FlockItem) => {
    if (item.kind === 'bts') {
      const { frame } = item;
      return (
        <div
          key={item.id}
          ref={(el) => {
            wrapRefs.current[item.id] = el;
          }}
          className="flock-card-wrap"
        >
          <div
            ref={(el) => {
              innerRefs.current[item.id] = el;
            }}
            className="flock-card-inner"
          >
            <figure className={`flock-bts-card ${frame.aspectClass}`}>
              <img
                src={frame.image}
                alt={frame.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
              <div className="flock-bts-scrim" aria-hidden="true" />
              <figcaption className="flock-bts-caption">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#fb7185] mb-1">
                  {frame.tag} · AIKTC Studio
                </div>
                <p className="text-[13.5px] leading-[1.35] text-white/90 font-medium">
                  {frame.caption}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      );
    }

    const { member, memberIdx, rot } = item;
    const accent = LEAD_CARD_ACCENTS[member.id];

    return (
      <div
        key={item.id}
        ref={(el) => {
          wrapRefs.current[item.id] = el;
        }}
        className="flock-card-wrap"
      >
        <div
          ref={(el) => {
            innerRefs.current[item.id] = el;
          }}
          className="flock-card-inner"
        >
          <button
            type="button"
            onClick={() => setSelectedLead(member)}
            className="event-glow-card flock-lead-card text-left w-full aspect-[3/4]"
            style={{
              background:
                accent?.surface ??
                'linear-gradient(155deg, #1b0a0f 0%, #3a0d1c 100%)',
            }}
            aria-label={`Inspect profile for ${member.name}, ${member.role}`}
          >
            {accent?.portrait && (
              <img
                src={accent.portrait}
                alt={accent.portraitAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="flock-lead-portrait"
              />
            )}
            <div className="flock-lead-scrim" aria-hidden="true" />

            <div className="relative z-10 flex items-center justify-between gap-3 w-full">
              <span
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: accent?.accent ?? '#fb7185' }}
              >
                0{memberIdx + 1} · {member.guild}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/75 tabular-nums">
                <span>#{accent?.credentialId.slice(-3) ?? `00${memberIdx + 1}`}</span>
                <ArrowUpRight size={14} className="text-white/80" aria-hidden="true" />
              </span>
            </div>

            <div className="relative z-10 mt-auto pt-10">
              <div
                className="flock-name-stamp"
                style={{ ['--tag-rot' as string]: rot }}
              >
                {member.name}
              </div>
              <p className="mt-2.5 text-[14px] font-medium text-white/95">
                {member.role}
              </p>
              <p className="mt-1 text-[12px] font-mono text-white/70">
                {member.skills.slice(0, 2).join(' · ')}
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="home-team-flock"
      data-dark-section="true"
      className="flock-section is-dark border-t border-white/10"
      aria-label="Meet the HWI x AIKTC core team"
    >
      <div className="flock-inner max-w-[1200px] mx-auto px-6 md:px-10">
        {/* Centered Sticky Editorial Anchor with Dynamic Eased Crimson-Burgundy Ambient Glow */}
        <div className="flock-sticky-title">
          <div
            ref={ambientGlowRef}
            className="flock-ambient-glow"
            style={{
              background: `radial-gradient(circle at center, ${activeGlowStops[0]} 0%, ${activeGlowStops[1]} 28%, ${activeGlowStops[2]} 54%, rgba(11, 7, 8, 0) 76%)`,
            }}
            aria-hidden="true"
          />

          <p className="relative z-10 font-mono text-[12px] font-semibold tracking-[0.18em] uppercase text-[#fb7185] mb-4">
            04 · CORE TEAM
          </p>

          <div className="flock-chapter-sticker relative z-10">
            AIKTC · COHORT &apos;26–27
          </div>

          <h2 className="flock-headline relative z-10 text-balance">
            Meet{' '}
            <span className="font-editorial-serif italic text-[#fb7185]">
              the
            </span>{' '}
            core
          </h2>

          <p className="flock-subtitle relative z-10">
            Six student leads running four engineering guilds across AIKTC New
            Panvel. Flick or click any card to inspect their track.
          </p>

          {/* Live Scroll-Tracked Active Lead Readout */}
          <div
            className="relative z-10 mt-6 flex flex-col items-center gap-3 pointer-events-auto"
            aria-live="polite"
          >
            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="min-h-[44px] px-4 rounded-full inline-flex items-center gap-1.5 text-[14px] font-medium text-white hover:text-[#fb7185] bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 hover:border-[#fb7185]/60 cursor-pointer whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97]"
            >
              <span>Explore Full Team</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Touch-First Core Lead Horizontal Deck + 2-Column BTS Mosaic (< 768px) */}
        <div className="md:hidden -mx-6 mt-2">
          <div
            ref={mobileLeadRailRef}
            onScroll={handleMobileLeadScroll}
            className="no-scrollbar flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 pb-2 scroll-pl-5"
            aria-label="Swipeable core team leads"
          >
            {leads.map((member, memberIdx) => {
              const accent = LEAD_CARD_ACCENTS[member.id];
              return (
                <button
                  key={`mobile-${member.id}`}
                  type="button"
                  data-mobile-lead-card
                  onClick={() => setSelectedLead(member)}
                  className="w-[78vw] max-w-[296px] shrink-0 snap-start rounded-[22px] overflow-hidden border border-white/14 bg-[#12090c] text-left flex flex-col justify-between cursor-pointer transition-transform duration-150 active:scale-[0.97] shadow-[0_20px_44px_-22px_rgba(0,0,0,0.6)]"
                  aria-label={`Inspect profile for ${member.name}, ${member.role}`}
                >
                  {/* Editorial Portrait Top Frame */}
                  <div
                    className="relative w-full aspect-[4/3.8] overflow-hidden"
                    style={{
                      background:
                        accent?.surface ??
                        'linear-gradient(155deg, #1b0a0f 0%, #3a0d1c 100%)',
                    }}
                  >
                    {accent?.portrait && (
                      <img
                        src={accent.portrait}
                        alt={accent.portraitAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[50%_18%] block"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-[#0b0708]/65 via-transparent via-45% to-[#12090c]"
                    />
                    <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                        style={{ color: accent?.accent ?? '#fb7185' }}
                      >
                        0{memberIdx + 1} · {member.guild}
                      </span>
                      <span className="font-mono text-[10.5px] text-white/75 tabular-nums">
                        #{accent?.credentialId.slice(-3) ?? `00${memberIdx + 1}`}
                      </span>
                    </div>
                  </div>

                  {/* Clean Metadata & Action Footer */}
                  <div className="px-4.5 pb-4.5 pt-2 flex flex-col gap-3">
                    <div>
                      <div className="text-[20px] font-semibold tracking-[-0.02em] text-white leading-tight">
                        {member.name}
                      </div>
                      <p className="mt-1 text-[13.5px] font-medium text-white/80">
                        {member.role}
                      </p>
                      <p className="mt-1.5 text-[12px] font-mono text-white/58 truncate">
                        {member.skills.slice(0, 2).join(' · ')}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/12 flex items-center justify-between text-[13px] font-medium text-white/90">
                      <span>Inspect dossier</span>
                      <ArrowUpRight size={15} className="text-[#fb7185]" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Lead Deck Counter + Controls */}
          <div className="px-5 mt-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-white/85">
                {formatDeckCounter(mobileLeadIdx, leads.length)}
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {leads.map((m, i) => (
                  <span
                    key={m.id}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      i === mobileLeadIdx ? 'w-5 bg-[#be123c]' : 'w-1.5 bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={mobileLeadIdx === 0}
                onClick={() =>
                  scrollMobileLeadTo(
                    computeNextDeckIndex(mobileLeadIdx, -1, leads.length)
                  )
                }
                aria-label="Previous team lead"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/15 bg-white/[0.05] text-white disabled:opacity-35 inline-flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.94]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={mobileLeadIdx >= leads.length - 1}
                onClick={() =>
                  scrollMobileLeadTo(
                    computeNextDeckIndex(mobileLeadIdx, 1, leads.length)
                  )
                }
                aria-label="Next team lead"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/15 bg-white/[0.05] text-white disabled:opacity-35 inline-flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.94]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact 2-Column Campus BTS Mosaic */}
          <div className="px-5 mt-7 grid grid-cols-2 gap-3">
            {bts.map((frame) => (
              <figure
                key={`mobile-${frame.id}`}
                className="relative aspect-[4/5] rounded-[16px] overflow-hidden border border-white/12 bg-[#140d0f] m-0"
              >
                <img
                  src={frame.image}
                  alt={frame.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
                <div className="flock-bts-scrim" aria-hidden="true" />
                <figcaption className="absolute left-3 right-3 bottom-3">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fb7185] mb-0.5">
                    {frame.tag}
                  </div>
                  <p className="text-[12px] leading-[1.3] text-white/90 font-medium line-clamp-2 m-0">
                    {frame.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Desktop Two Flanking Differential Parallax Columns (Leads + Campus BTS) */}
        <div className="hidden md:grid flock-columns isolate">
          <div className="flock-col flock-col-left">
            {leftItems.map((item) => renderFlockItem(item))}
          </div>
          <div className="flock-col flock-col-right">
            {rightItems.map((item) => renderFlockItem(item))}
          </div>
        </div>
      </div>

      {/* Focus-Trapped Lead Dossier Modal (Bottom Sheet on Mobile) */}
      {selectedLead && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLead(null);
          }}
        >
          <div
            ref={modalCardRef}
            tabIndex={-1}
            className="modal-card outline-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-lead-modal-heading"
          >
            <div
              aria-hidden="true"
              className="sm:hidden w-10 h-1 rounded-full bg-[#2b0912]/20 mx-auto mb-3.5"
            />
            <div className="modal-header items-start">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                {selectedAccent?.portrait && (
                  <div
                    className="w-16 h-20 sm:w-[74px] sm:h-[90px] rounded-[13px] overflow-hidden border border-[#2b0912]/12 shrink-0 shadow-[0_10px_24px_-14px_rgba(43,9,18,0.45)]"
                    style={{ background: selectedAccent.surface }}
                  >
                    <img
                      src={selectedAccent.portrait}
                      alt={selectedAccent.portraitAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[50%_18%] block"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[12px] font-mono uppercase tracking-[0.14em] text-[#be123c] mb-1">
                    {selectedLead.guild} · Cohort {CHAPTER_DATA.brand.cohort}
                  </p>
                  <h3 id="home-lead-modal-heading" className="modal-title">
                    {selectedLead.name}
                  </h3>
                  <p className="text-[14px] font-medium text-[#523940] mt-1">
                    {selectedLead.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close shrink-0"
                onClick={() => setSelectedLead(null)}
                aria-label="Close lead profile"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p className="text-[15px] leading-[1.6] text-[#523940] mb-5">
              {selectedLead.bio}
            </p>

            <div className="rounded-[12px] bg-[#f8f3f4] border border-[#2b0912]/10 p-4 mb-5 space-y-2">
              <div className="text-[11.5px] font-mono font-semibold uppercase tracking-[0.14em] text-[#be123c]">
                Focus &amp; Strengths
              </div>
              <div className="text-[14.5px] font-medium text-[#2b0912]">
                {selectedLead.skills.join(' · ')}
              </div>
              {selectedAccent && (
                <div className="pt-2 border-t border-[#2b0912]/10 flex items-center justify-between text-[12.5px] font-mono text-[#5a3842]">
                  <span>Official Pass ID</span>
                  <span className="text-[#2b0912] font-semibold">
                    {selectedAccent.credentialId}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const credId = selectedAccent?.credentialId;
                  setSelectedLead(null);
                  if (credId) {
                    window.history.pushState(
                      null,
                      '',
                      `${window.location.pathname}?id=${encodeURIComponent(credId)}#verify`
                    );
                  }
                  onNavigate('verify');
                }}
                className="min-h-[44px] px-2.5 -ml-2.5 rounded-[9px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#be123c] hover:text-[#2b0912] hover:bg-[#be123c]/[0.06] bg-transparent border-0 cursor-pointer whitespace-nowrap transition-[color,background-color,transform] duration-150 active:scale-[0.97]"
              >
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Verify in Registry</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="min-h-[44px] px-5 rounded-[10px] bg-[#0b0708] hover:bg-[#be123c] text-white text-[14px] font-medium border-0 cursor-pointer whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.97] ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
