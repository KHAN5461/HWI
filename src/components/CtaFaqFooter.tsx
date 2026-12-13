import { useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Github,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import { CAMPUS_BTS_FRAMES, EVENT_VISUAL_MAP } from '../data/mediaAssets';

const NAV_ITEMS = [
  { label: 'Events', page: 'events' },
  { label: 'Guilds', page: 'guilds' },
  { label: 'Resources', page: 'resources' },
  { label: 'Team', page: 'team' },
] as const;

const PAGE_ITEMS = [
  { label: 'Home', page: 'home' },
  { label: 'Verify', page: 'verify' },
  { label: 'Partners', page: 'partners' },
] as const;

const SOCIAL_LINKS = [
  {
    label: 'Email Chapter Leads',
    href: 'mailto:hackwithindia.aiktc@gmail.com',
    icon: Mail,
    external: false,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/hwi-aiktc',
    icon: Github,
    external: true,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com',
    icon: Linkedin,
    external: true,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com',
    icon: Instagram,
    external: true,
  },
] as const;

interface CtaFaqFooterProps {
  onOpenJoin: () => void;
  onNavigate: (page: string) => void;
}

interface TrailItem {
  id: number;
  x: number;
  y: number;
  rot: number;
  src: string;
}

export function CtaFaqFooter({ onOpenJoin, onNavigate }: CtaFaqFooterProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [trails, setTrails] = useState<TrailItem[]>([]);
  const lastSpawnRef = useRef(0);
  const nextIdRef = useRef(0);
  const faqs = CHAPTER_DATA.faq;

  const trailImages = useMemo(() => {
    const imgs = [
      ...Object.values(EVENT_VISUAL_MAP).map((v) => v.image),
      ...CAMPUS_BTS_FRAMES.map((f) => f.image),
    ].filter(Boolean);
    return imgs;
  }, []);

  const handleCtaMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (trailImages.length === 0) return;

    const now = performance.now();
    if (now - lastSpawnRef.current < 85) return;
    lastSpawnRef.current = now;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rot = Math.random() * 20 - 10;
    const src = trailImages[nextIdRef.current % trailImages.length];
    const id = ++nextIdRef.current;

    setTrails((prev) => [...prev.slice(-10), { id, x, y, rot, src }]);
    window.setTimeout(() => {
      setTrails((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  return (
    <div
      data-dark-section="true"
      data-morph-band="cta-faq"
      className="bg-[#0b0708] text-white"
      style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}
    >
      {/* Borderless-inspired CTA + FAQ */}
      <section className="max-w-[1200px] w-full mx-auto px-6 md:px-10 py-20 max-[900px]:py-14">
        <div className="grid grid-cols-[1.45fr_1fr] gap-8 items-stretch max-[900px]:grid-cols-1 max-[900px]:gap-10">
          {/* Left: Animated Gradient CTA Card with Viktor Oddy Mouse-Trail Spawner */}
          <div
            onMouseMove={handleCtaMouseMove}
            className="c5-animated-gradient relative overflow-hidden rounded-[24px] py-16 px-8 md:px-12 text-white flex flex-col justify-center items-center text-center border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
          >
            {trails.map((item) => (
              <img
                key={item.id}
                src={item.src}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute z-0 w-24 h-16 rounded-xl object-cover shadow-lg transition-all duration-700 opacity-75 scale-90"
                style={{
                  left: item.x,
                  top: item.y,
                  transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
                }}
              />
            ))}
            <div className="relative z-10 flex flex-col items-center">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#fda4af] mb-4">
                05 · Join The Next Cohort
              </div>
              <h2
                className="m-0 font-bold leading-[1.04] tracking-[-0.035em] mb-4"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)' }}
              >
                Ready to Ship
                <br />
                With AIKTC?
              </h2>
              <p className="m-0 text-[15px] text-white/80 max-w-[380px] leading-[1.55] mb-8">
                Pick a guild, build alongside 400+ student engineers, and turn weekend prototypes into shipped URLs.
              </p>
              <button
                type="button"
                onClick={onOpenJoin}
                className="min-h-[48px] px-7 rounded-[12px] bg-white text-[#0b0708] hover:bg-[#fb7185] hover:text-white font-semibold text-[15px] inline-flex items-center gap-2 border-0 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
              >
                <span>Join Cohort</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: FAQ Accordion */}
          <div className="flex flex-col justify-center gap-3">
            {faqs.map((item, idx) => {
              const isOpen = activeIndex === idx;
              return (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => setActiveIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className={`w-full text-left rounded-[12px] py-4 px-5 border transition-all duration-200 cursor-pointer ${
                    isOpen
                      ? 'bg-[#160c10] border-[#fb7185]/45 shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
                      : 'bg-[#11090c] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex justify-between items-center gap-4 text-[15px] font-medium text-white">
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#fb7185] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/55 shrink-0" />
                    )}
                  </div>
                  {isOpen && (
                    <div className="mt-3 text-[14px] text-white/70 leading-[1.6]">
                      {item.a}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Afterburn-inspired Minimal Dark Footer */}
      <footer className="relative overflow-hidden bg-[#000000] text-white">
        {/* Animated Dots Strip */}
        <div
          aria-hidden="true"
          className="relative h-[88px] overflow-hidden bg-[#000000]"
        >
          <div
            className="footer-dots-line absolute left-0 top-1/2 w-[200%] h-[64px] opacity-70"
            style={{
              transform: 'translateY(-50%)',
              backgroundImage:
                'radial-gradient(circle, rgba(251, 113, 133, 0.55) 1.5px, transparent 2px), radial-gradient(circle, rgba(255, 255, 255, 0.32) 1px, transparent 1.5px), radial-gradient(circle, rgba(255, 255, 255, 0.42) 1.2px, transparent 1.8px)',
              backgroundPosition: '0 8px, 24px 22px, 48px 14px',
              backgroundSize: '72px 38px, 110px 44px, 160px 52px',
            }}
          />
        </div>

        <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-8 pb-8">
          {/* Top Grid */}
          <div className="grid grid-cols-[1.35fr_repeat(3,minmax(130px,0.45fr))] gap-10 max-[900px]:grid-cols-2 max-[540px]:grid-cols-1">
            <h2
              className="m-0 font-light tracking-[-0.02em] leading-[1.08] text-white max-w-[520px] max-[900px]:col-span-full"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 3.1rem)' }}
            >
              We Build the Builders Who Ship.
            </h2>

            <nav aria-label="Footer navigation" className="flex flex-col items-start gap-3.5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="bg-transparent border-0 p-0 text-[15px] font-semibold text-white/85 hover:text-white hover:translate-x-1 transition-all cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <nav aria-label="Chapter pages" className="flex flex-col items-start gap-3.5">
              {PAGE_ITEMS.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="bg-transparent border-0 p-0 text-[15px] font-semibold text-white/85 hover:text-white hover:translate-x-1 transition-all cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <nav aria-label="Social links" className="flex flex-col items-start gap-3.5">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-2 text-[15px] font-semibold text-white/85 hover:text-[#fb7185] hover:translate-x-1 transition-all no-underline"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Oversized Brand Wordmark */}
          <div className="mt-12 pt-4 flex items-center gap-4 md:gap-6">
            <img
              src="/assets/hwi-aiktc-mark.png"
              alt="HWI × AIKTC"
              className="w-12 h-12 md:w-16 md:h-16 object-contain shrink-0"
            />
            <div
              className="font-bold tracking-[-0.055em] leading-[0.82] text-white select-none"
              style={{ fontSize: 'clamp(2.75rem, 10.5vw, 9.5rem)' }}
            >
              HWI × AIKTC
            </div>
          </div>

          {/* Legal Line */}
          <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-white/50">
            <p className="m-0">© {new Date().getFullYear()} HackWithIndia × AIKTC. All rights reserved.</p>
            <span>New Panvel · 18.99° N · 73.12° E</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
