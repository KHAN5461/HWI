import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import { computeVelocitySkewDeg } from '../utils/chapterVisionMath';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalManifestoProps {
  onNavigate: (page: string) => void;
}

type ManifestoSegment =
  | { kind: 'word'; id: string; text: string; serif?: boolean; highlight?: boolean }
  | {
      kind: 'stamp';
      id: string;
      label: string;
      meta: string;
      target: string;
      bg: string;
      color: string;
      rotate: string;
    };

const MANIFESTO_SEGMENTS: readonly ManifestoSegment[] = [
  { kind: 'word', id: 'w1', text: 'Building' },
  { kind: 'word', id: 'w2', text: 'in public', serif: true, highlight: true },
  {
    kind: 'stamp',
    id: 's1',
    label: 'Cohort 2026–27',
    meta: 'AIKTC New Panvel',
    target: 'events',
    bg: '#e11d48',
    color: '#ffffff',
    rotate: '-3deg',
  },
  { kind: 'word', id: 'w3', text: 'Ideate' },
  { kind: 'word', id: 'w4', text: '→', highlight: true },
  { kind: 'word', id: 'w5', text: 'Sprint' },
  { kind: 'word', id: 'w6', text: '→', highlight: true },
  { kind: 'word', id: 'w7', text: 'Ship' },
  { kind: 'word', id: 'w8', text: '→', highlight: true },
  { kind: 'word', id: 'w9', text: 'Demo', serif: true },
  {
    kind: 'stamp',
    id: 's2',
    label: 'Tech Pirates',
    meta: 'Systems & Full-Stack',
    target: 'guilds',
    bg: '#fbf6ef',
    color: '#140d0f',
    rotate: '2.5deg',
  },
  {
    kind: 'stamp',
    id: 's3',
    label: 'Neural Forge',
    meta: 'AI & Data Science',
    target: 'guilds',
    bg: '#1e3a5f',
    color: '#ffffff',
    rotate: '-2.5deg',
  },
  { kind: 'word', id: 'w10', text: 'zero slideware,' },
  { kind: 'word', id: 'w11', text: 'only live URLs', serif: true, highlight: true },
  {
    kind: 'stamp',
    id: 's4',
    label: 'Pixel & Motion',
    meta: 'Design & Creative Dev',
    target: 'guilds',
    bg: '#f5d0d8',
    color: '#2b0912',
    rotate: '3deg',
  },
  {
    kind: 'stamp',
    id: 's5',
    label: 'Cloud & Cyber',
    meta: 'Infra & Security',
    target: 'guilds',
    bg: '#1f4d3b',
    color: '#ffffff',
    rotate: '-2deg',
  },
  { kind: 'word', id: 'w12', text: 'at AIKTC' },
  {
    kind: 'stamp',
    id: 's6',
    label: '36h Flagship Hackathon',
    meta: '6h Weekend Buildathons',
    target: 'events',
    bg: '#ffffff',
    color: '#140d0f',
    rotate: '2deg',
  },
];

export function HorizontalManifesto({ onNavigate }: HorizontalManifestoProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const items = itemRefs.current.filter(Boolean) as HTMLElement[];

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(track, { clearProps: 'transform' });
        if (barRef.current) gsap.set(barRef.current, { scaleX: 1 });
        items.forEach((el) => {
          el.classList.add('is-revealed');
          gsap.set(el, { clearProps: 'opacity,transform' });
        });
      });

      // Desktop (>= 768px): GSAP ScrollTrigger horizontal scrub + velocity skew + elastic stamp pop-ins
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const getTravelDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const setSkew = gsap.quickTo(track, 'skewX', {
          duration: 0.35,
          ease: 'power3.out',
        });

        let skewResetTimeout: number | undefined;

        const horizontalTween = gsap.to(track, {
          x: () => -getTravelDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(window.innerHeight * 0.65, getTravelDistance() * 0.42)}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (barRef.current) {
                gsap.set(barRef.current, {
                  scaleX: Math.max(0.04, self.progress),
                });
              }
              const skew = computeVelocitySkewDeg(self.getVelocity(), 4);
              setSkew(skew);
              window.clearTimeout(skewResetTimeout);
              skewResetTimeout = window.setTimeout(() => setSkew(0), 110);
            },
          },
        });

        items.forEach((el, idx) => {
          const isStamp = el.classList.contains('h-manifesto-stamp');
          el.classList.add('is-revealed');

          if (idx < 3) {
            gsap.fromTo(
              el,
              { opacity: 0.25, y: 20, scale: isStamp ? 0.9 : 1 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                delay: idx * 0.06,
                ease: isStamp ? 'back.out(1.6)' : 'power3.out',
                scrollTrigger: {
                  trigger: section,
                  start: 'top 65%',
                  once: true,
                },
              }
            );
            return;
          }

          gsap.fromTo(
            el,
            { opacity: isStamp ? 0 : 0.24, y: isStamp ? 28 : 16, scale: isStamp ? 0.86 : 1 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: isStamp ? 0.65 : 0.45,
              ease: isStamp ? 'back.out(1.7)' : 'power2.out',
              scrollTrigger: {
                trigger: el,
                containerAnimation: horizontalTween,
                start: 'left 90%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        return () => {
          window.clearTimeout(skewResetTimeout);
        };
      });

      // Mobile (< 768px): Unpinned GSAP ScrollTrigger staggered word & stamp reveal
      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.set(track, { clearProps: 'transform' });
        if (barRef.current) {
          gsap.fromTo(
            barRef.current,
            { scaleX: 0.06 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top 75%',
                end: 'bottom 40%',
                scrub: 0.6,
              },
            }
          );
        }

        items.forEach((el) => el.classList.add('is-revealed'));

        gsap.fromTo(
          items,
          { opacity: 0, y: 20, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.045,
            duration: 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: track,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, section);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="manifesto-horizontal"
      data-dark-section="true"
      className="h-manifesto relative bg-[#0b0708] text-white border-t border-white/10"
      aria-label="HWI x AIKTC shipping manifesto"
    >
      <div className="h-manifesto-sticky">
        {/* Top chapter rail */}
        <div className="h-manifesto-header">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#fb7185]">
              02 · THE SHIPPING MANIFESTO
            </p>
          </div>
        </div>

        {/* Sideways editorial track */}
        <div className="h-manifesto-viewport">
          <div ref={trackRef} className="h-manifesto-track">
            {MANIFESTO_SEGMENTS.map((seg, idx) =>
              seg.kind === 'word' ? (
                <span
                  key={seg.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={`h-manifesto-word ${seg.serif ? 'font-editorial-serif italic' : ''} ${
                    seg.highlight ? 'text-[#fb7185]' : 'text-white'
                  }`}
                >
                  {seg.text}
                </span>
              ) : (
                <button
                  key={seg.id}
                  type="button"
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  onClick={() => onNavigate(seg.target)}
                  style={{
                    backgroundColor: seg.bg,
                    color: seg.color,
                    ['--stamp-rot' as string]: seg.rotate,
                  }}
                  className="h-manifesto-stamp"
                >
                  <span className="h-manifesto-stamp-title">
                    {seg.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                  <span className="h-manifesto-stamp-meta">{seg.meta}</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
