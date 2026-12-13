import { useEffect, useMemo, useRef } from 'react';
import { CAMPUS_BTS_FRAMES, EVENT_VISUAL_MAP } from '../data/mediaAssets';
import { AnimatedText } from './AnimatedText';

export function EchoMarqueeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);

  const { row1, row2 } = useMemo(() => {
    const eventImgs = Object.values(EVENT_VISUAL_MAP)
      .map((v) => v.image)
      .filter(Boolean);
    const btsImgs = CAMPUS_BTS_FRAMES.map((f) => f.image).filter(Boolean);
    const all = [...eventImgs, ...btsImgs];
    const half = Math.ceil(all.length / 2);
    const r1 = all.slice(0, half);
    const r2 = all.slice(half);
    return {
      row1: [...r1, ...r1, ...r1],
      row2: [...r2, ...r2, ...r2],
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const next = (window.scrollY - sectionTop + window.innerHeight) * 0.28;
      if (row1Ref.current) {
        row1Ref.current.style.transform = `translate3d(${next - 200}px, 0, 0)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translate3d(${-(next - 200)}px, 0, 0)`;
      }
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

  return (
    <section
      ref={sectionRef}
      data-dark-section="true"
      className="bg-[#0b0708] text-white py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 mb-12 md:mb-16 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#fb7185] mb-4">
          Build Showcase · AIKTC Campus
        </div>
        <AnimatedText
          text="From weekend prototypes to live production URLs, our guilds ship software that stands out."
          className="m-0 mx-auto max-w-[680px] font-medium leading-[1.45] text-[#f4f0d8] text-[clamp(1.15rem,2.2vw,1.65rem)]"
        />
      </div>

      <div className="flex flex-col gap-3">
        {/* Row 1: moves RIGHT on scroll */}
        <div
          ref={row1Ref}
          className="flex gap-3 w-max"
          style={{
            transform: 'translate3d(-200px, 0, 0)',
            willChange: 'transform',
          }}
        >
          {row1.map((src, idx) => (
            <div
              key={`r1-${idx}`}
              className="w-[280px] sm:w-[360px] md:w-[420px] h-[180px] sm:h-[230px] md:h-[270px] rounded-2xl overflow-hidden bg-[#180c10] shrink-0 border border-white/10"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
            </div>
          ))}
        </div>

        {/* Row 2: moves LEFT on scroll */}
        <div
          ref={row2Ref}
          className="flex gap-3 w-max"
          style={{
            transform: 'translate3d(200px, 0, 0)',
            willChange: 'transform',
          }}
        >
          {row2.map((src, idx) => (
            <div
              key={`r2-${idx}`}
              className="w-[280px] sm:w-[360px] md:w-[420px] h-[180px] sm:h-[230px] md:h-[270px] rounded-2xl overflow-hidden bg-[#180c10] shrink-0 border border-white/10"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
