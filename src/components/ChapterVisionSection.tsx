import { useEffect, useRef, useState, type RefObject } from 'react';
import { VISION_STAGE_IMAGES } from '../data/mediaAssets';

const STAGES = [
  {
    badge: '01',
    shortLabel: 'Guilds',
    label: 'Stage / Guild Sprints',
    title: 'Small pods ship\nreal software.',
    summary:
      'Every member joins a focused engineering guild—AI, Systems, Design, or Cloud—and ships weekly demos instead of sitting through slide decks.',
    items: ['Weekly Demo Days', 'Focused Guild Pods', 'Live Repo Reviews'],
    image: VISION_STAGE_IMAGES.guildSprints,
    caption: 'AIKTC Studio / Guild Sprints',
  },
  {
    badge: '02',
    shortLabel: 'Buildathons',
    label: 'Stage / Buildathons',
    title: '36 hours from\nidea to URL.',
    summary:
      'High-intensity weekend buildathons on campus where teams scope, architect, and deploy working prototypes under real-world constraints.',
    items: ['36h Flagship Hack', '6h Rapid Sprints', 'Live Deployments'],
    image: VISION_STAGE_IMAGES.buildathons,
    caption: 'AIKTC Studio / Buildathons',
  },
  {
    badge: '03',
    shortLabel: 'Mentors',
    label: 'Stage / Mentorship',
    title: 'Senior builders\nreview every PR.',
    summary:
      'Direct code reviews, architecture clinics, and career prep led by senior student leads and industry mentors who have shipped at scale.',
    items: ['Code & PR Clinics', 'Architecture Reviews', 'Mock Interviews'],
    image: VISION_STAGE_IMAGES.mentorship,
    caption: 'AIKTC Studio / Mentorship',
  },
  {
    badge: '04',
    shortLabel: 'Network',
    label: 'Stage / Network',
    title: 'Connected to\nHackWithIndia.',
    summary:
      'Top campus builders represent AIKTC at national HackWithIndia chapters, partner showcases, and verified credential registries.',
    items: ['National Chapters', 'Verified Records', 'Partner Showcases'],
    image: VISION_STAGE_IMAGES.network,
    caption: 'AIKTC Studio / National Network',
  },
] as const;

interface ChapterVisionSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
}

export function ChapterVisionSection({ sectionRef }: ChapterVisionSectionProps) {
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      // On mobile (< 768px), activeStage is driven by the interactive segmented stage switcher
      if (window.innerWidth < 768) return;

      const mid = window.innerHeight * 0.48;
      let bestIdx = 0;
      let bestDist = Infinity;

      stageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveStage((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const current = STAGES[activeStage] ?? STAGES[0];

  return (
    <section
      id="split"
      ref={sectionRef}
      className="relative bg-white text-[#2b0912] border-t border-[#2b0912]/10"
      style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}
    >
      {/* Intro */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 pt-14 sm:pt-20 md:pt-24 pb-6 md:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-8">
        <div>
          <div className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#be123c] mb-2.5">
            01 · How We Build
          </div>
          <h2
            className="m-0 font-normal tracking-[-0.03em] leading-[1.04] text-[#2b0912] text-balance"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.75rem)' }}
          >
            A student chapter,
            <br />
            <span className="text-[#5a3842]/75">
              one careful <span className="text-[#be123c] font-medium">stage at a time.</span>
            </span>
          </h2>
        </div>
        <blockquote className="pull-quote m-0 max-w-[360px] text-[15px] leading-[1.6] text-[#5a3842]">
          &ldquo;We scope, sprint, and ship in-house—so every cohort hands off working software to the next.&rdquo;
        </blockquote>
      </div>

      {/* Mobile Interactive Stage Switcher + Self-Contained Editorial Card (< 768px) */}
      <div className="md:hidden px-5 pb-16">
        {/* 4-Stage Segmented Control */}
        <div
          role="tablist"
          aria-label="How we build stages"
          className="grid grid-cols-4 gap-1.5 p-1.5 rounded-[14px] bg-[#f8f3f4] border border-[#2b0912]/10 mb-4"
        >
          {STAGES.map((stage, idx) => {
            const isSelected = idx === activeStage;
            return (
              <button
                key={stage.badge}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveStage(idx)}
                className={`min-h-[44px] px-1.5 py-2 rounded-[10px] flex flex-col items-center justify-center gap-0.5 cursor-pointer border-0 transition-all duration-150 active:scale-[0.96] ${
                  isSelected
                    ? 'bg-[#0b0708] text-white shadow-[0_8px_18px_-8px_rgba(43,9,18,0.55)]'
                    : 'bg-transparent text-[#5a3842] hover:text-[#2b0912]'
                }`}
              >
                <span
                  className={`font-mono text-[10.5px] font-semibold leading-none ${
                    isSelected ? 'text-[#fb7185]' : 'text-[#be123c]'
                  }`}
                >
                  {stage.badge}
                </span>
                <span className="text-[11.5px] font-semibold leading-tight truncate max-w-full">
                  {stage.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Unified Mobile Editorial Stage Card */}
        <div className="rounded-[22px] overflow-hidden border border-[#2b0912]/12 bg-white shadow-[0_20px_48px_-22px_rgba(43,9,18,0.22)]">
          {/* Crossfading Campus Media Frame */}
          <div className="relative isolate w-full aspect-[16/10] bg-[#1a090e] overflow-hidden">
            {STAGES.map((stage, idx) => {
              const isCurrent = idx === activeStage;
              return (
                <img
                  key={`mobile-${stage.badge}`}
                  src={stage.image}
                  alt={stage.caption}
                  className={`absolute inset-0 w-full h-full object-cover block transition-[opacity,transform] duration-400 ease-out ${
                    isCurrent
                      ? 'opacity-100 scale-100 z-[1]'
                      : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
                  }`}
                />
              );
            })}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[2] pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(11, 7, 8, 0.78) 0%, rgba(11, 7, 8, 0.22) 38%, rgba(11, 7, 8, 0) 72%)',
              }}
            />
            <div className="absolute left-3.5 right-3.5 bottom-3.5 z-[3] flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/95 truncate">
                {current.caption}
              </span>
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#fda4af] shrink-0">
                {current.badge} / 0{STAGES.length}
              </span>
            </div>
          </div>

          {/* Active Stage Details */}
          <div className="p-5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#be123c] mb-2">
              {current.label}
            </div>
            <h3 className="m-0 text-[24px] font-medium tracking-[-0.025em] leading-[1.12] text-[#2b0912] mb-2.5">
              {current.title.replace('\n', ' ')}
            </h3>
            <p className="m-0 text-[15px] leading-[1.58] text-[#5a3842] mb-4">
              {current.summary}
            </p>
            <ul className="m-0 p-0 list-none pt-3.5 border-t border-[#2b0912]/10 space-y-2">
              {current.items.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#2b0912]/85"
                >
                  <span className="w-4 h-px bg-[#be123c] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Desktop 2-Column Sticky Photo Crossfade Process (>= 768px) */}
      <div className="hidden md:grid max-w-[1200px] mx-auto px-10 pb-24 grid-cols-2 gap-12 items-start">
        {/* Left: 4 Stages */}
        <div>
          {STAGES.map((stage, idx) => {
            const isActive = idx === activeStage;
            return (
              <div
                key={stage.badge}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                className={`min-h-[60svh] flex flex-col justify-center py-8 transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'opacity-40'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-[#be123c] text-white font-mono text-[11.5px] font-semibold px-2.5 py-0.5 rounded-[5px]">
                    {stage.badge}
                  </span>
                  <span className="font-mono text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#5a3842]">
                    {stage.label}
                  </span>
                </div>

                <h3
                  className="m-0 font-medium tracking-[-0.025em] leading-[1.08] text-[#2b0912] whitespace-pre-line mb-4"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)' }}
                >
                  {stage.title}
                </h3>

                <p className="m-0 text-[15.5px] leading-[1.6] text-[#5a3842] max-w-[440px] mb-5">
                  {stage.summary}
                </p>

                <ul className="m-0 p-0 list-none space-y-2">
                  {stage.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 font-mono text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#2b0912]/85"
                    >
                      <span className="w-5 h-px bg-[#be123c] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Photo Card with Smooth Layered Crossfade */}
        <div className="sticky top-[calc(50svh-min(29svh,19vw))]">
          <div className="relative isolate w-full h-[min(58svh,38vw)] rounded-[18px] overflow-hidden bg-[#1a090e] shadow-[0_24px_64px_-16px_rgba(43,9,18,0.28)]">
            {STAGES.map((stage, idx) => {
              const isCurrent = idx === activeStage;
              return (
                <img
                  key={stage.badge}
                  src={stage.image}
                  alt={stage.caption}
                  className={`absolute inset-0 w-full h-full object-cover block transition-[opacity,transform] duration-500 ease-out ${
                    isCurrent
                      ? 'opacity-100 scale-100 z-[1]'
                      : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
                  }`}
                />
              );
            })}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[2] pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(11, 7, 8, 0.78) 0%, rgba(11, 7, 8, 0.28) 32%, rgba(11, 7, 8, 0) 68%)',
              }}
            />
            <div className="absolute left-4 bottom-4 right-4 z-[3] flex items-center justify-between gap-3">
              <span className="bg-[#0b0708]/85 backdrop-blur-md text-white rounded-[8px] px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] border border-white/10">
                {current.caption}
              </span>
              <span className="bg-[#be123c]/90 backdrop-blur-md text-white rounded-[8px] px-2.5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em]">
                {current.badge} / 0{STAGES.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
