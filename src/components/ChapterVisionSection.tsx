import { useEffect, useRef, useState, type RefObject } from 'react';

const STAGES = [
  {
    badge: '01',
    label: 'Stage / Guild Sprints',
    title: 'Small pods ship\nreal software.',
    summary:
      'Every member joins a focused engineering guild—AI, Systems, Design, or Cloud—and ships weekly demos instead of sitting through slide decks.',
    items: ['Weekly Demo Days', 'Focused Guild Pods', 'Live Repo Reviews'],
    image: '/src/assets/images/aiktc_hackathon_studio_1797078113000.jpg',
    caption: 'AIKTC Studio / Guild Sprints',
  },
  {
    badge: '02',
    label: 'Stage / Buildathons',
    title: '36 hours from\nidea to URL.',
    summary:
      'High-intensity weekend buildathons on campus where teams scope, architect, and deploy working prototypes under real-world constraints.',
    items: ['36h Flagship Hack', '6h Rapid Sprints', 'Live Deployments'],
    image: '/src/assets/images/aiktc_hackathon_studio_1797078113000.jpg',
    caption: 'AIKTC Studio / Buildathons',
  },
  {
    badge: '03',
    label: 'Stage / Mentorship',
    title: 'Senior builders\nreview every PR.',
    summary:
      'Direct code reviews, architecture clinics, and career prep led by senior student leads and industry mentors who have shipped at scale.',
    items: ['Code & PR Clinics', 'Architecture Reviews', 'Mock Interviews'],
    image: '/src/assets/images/aiktc_hackathon_studio_1797078113000.jpg',
    caption: 'AIKTC Studio / Mentorship',
  },
  {
    badge: '04',
    label: 'Stage / Network',
    title: 'Connected to\nHackWithIndia.',
    summary:
      'Top campus builders represent AIKTC at national HackWithIndia chapters, partner showcases, and verified credential registries.',
    items: ['National Chapters', 'Verified Records', 'Partner Showcases'],
    image: '/src/assets/images/aiktc_hackathon_studio_1797078113000.jpg',
    caption: 'AIKTC Studio / National Network',
  },
] as const;

interface ChapterVisionSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
}

export function ChapterVisionSection({ sectionRef }: ChapterVisionSectionProps) {
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeStage, setActiveStage] = useState(0);
  const [wipeKey, setWipeKey] = useState(0);
  const [wiping, setWiping] = useState(false);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const mid = window.innerHeight * 0.5;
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

      setActiveStage((prev) => {
        if (prev !== bestIdx) {
          setWipeKey((k) => k + 1);
          setWiping(true);
        }
        return bestIdx;
      });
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

  useEffect(() => {
    if (!wiping) return;
    const t = window.setTimeout(() => setWiping(false), 380);
    return () => window.clearTimeout(t);
  }, [wiping, wipeKey]);

  const current = STAGES[activeStage] ?? STAGES[0];

  return (
    <section
      id="split"
      ref={sectionRef}
      className="relative bg-white text-[#2b0912] border-t border-[#2b0912]/10"
      style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}
    >
      {/* Intro */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-24 pb-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#be123c] mb-3">
            01.5 · How We Build
          </div>
          <h2
            className="m-0 font-normal tracking-[-0.03em] leading-[1.04] text-[#2b0912]"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.75rem)' }}
          >
            A student chapter,
            <br />
            <span className="text-[#2b0912]/50">
              one careful <span className="text-[#be123c] font-medium">stage at a time.</span>
            </span>
          </h2>
        </div>
        <p className="m-0 max-w-[340px] text-[14.5px] leading-[1.6] text-[#2b0912]/65">
          We scope, sprint, and ship in-house—so every cohort hands off working software to the next.
        </p>
      </div>

      {/* 2-Column Sticky Photo Wipe Process */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 pb-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Left: 4 Stages */}
        <div className="space-y-8 md:space-y-0">
          {STAGES.map((stage, idx) => {
            const isActive = idx === activeStage;
            return (
              <div
                key={stage.badge}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                className={`md:min-h-[78vh] flex flex-col justify-center py-8 transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'md:opacity-45'
                }`}
              >
                <div className="flex items-center gap-3 mb-5">
                  <span className="bg-[#be123c] text-white font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[4px]">
                    {stage.badge}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2b0912]/60">
                    {stage.label}
                  </span>
                </div>

                <h3
                  className="m-0 font-medium tracking-[-0.025em] leading-[1.08] text-[#2b0912] whitespace-pre-line mb-5"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)' }}
                >
                  {stage.title}
                </h3>

                <p className="m-0 text-[15px] leading-[1.62] text-[#2b0912]/70 max-w-[440px] mb-6">
                  {stage.summary}
                </p>

                <ul className="m-0 p-0 list-none space-y-2.5">
                  {stage.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#2b0912]/80"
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

        {/* Right: Sticky Photo Card with Clip-Path Wipe */}
        <div className="order-first md:order-last md:sticky md:top-[calc(50vh-min(30vh,19vw))]">
          <div className="relative w-full h-[34vh] md:h-[min(60vh,38vw)] rounded-[16px] overflow-hidden bg-[#1a090e] shadow-[0_24px_64px_rgba(43,9,18,0.16)]">
            <img
              key={`base-${current.badge}`}
              src={current.image}
              alt={current.caption}
              className="w-full h-full object-cover block"
            />
            {wiping && (
              <div
                key={`wipe-${wipeKey}`}
                aria-hidden="true"
                className="absolute inset-0 bg-[#be123c]/20 pointer-events-none transition-[clip-path] duration-300 ease-out"
                style={{ clipPath: 'inset(0 0 0 0)' }}
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0b0708]/75 via-transparent to-transparent"
            />
            <div className="absolute left-4 bottom-4 z-[3] bg-[#0b0708]/85 backdrop-blur-md text-white rounded-[8px] px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.2em]">
              {current.caption}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
