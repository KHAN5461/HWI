import { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'hero', label: '01 HERO', selector: 'section' },
  { id: 'manifesto', label: '02 MANIFESTO', selector: '[data-morph-band="manifesto"]' },
  { id: 'events', label: '03 EVENTS', selector: '#events-preview' },
  { id: 'team', label: '04 TEAM', selector: '#home-team-flock' },
  { id: 'faq', label: '05 FAQ', selector: '[data-morph-band="cta-faq"]' },
] as const;

export function ChapterScrollRail() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const mid = window.innerHeight * 0.42;
      let current = 0;
      for (let i = 0; i < CHAPTERS.length; i++) {
        const el = document.querySelector(CHAPTERS[i].selector);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = i;
        }
      }
      setActiveIdx(current);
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

  if (activeIdx === 0) return null;

  const current = CHAPTERS[activeIdx] ?? CHAPTERS[0];

  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex fixed bottom-5 right-6 z-[40] items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#0b0708]/85 backdrop-blur-md border border-white/12 text-white/80 font-mono text-[11px] uppercase tracking-[0.16em] pointer-events-none shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#fb7185] animate-pulse" />
      <span>{current.label}</span>
    </div>
  );
}
