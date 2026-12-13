import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CHAPTER_DATA } from '../../data/chapterData';
import type { ModalContext } from '../DemoModal';

interface PartnersPageProps {
  onOpenModal: (ctx: ModalContext) => void;
}

export function PartnersPage({ onOpenModal }: PartnersPageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Lightweight IntersectionObserver card reveals (reduced-motion safe)
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('.io-reveal'));
    if (nodes.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      id="subpage-content"
      className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-16 text-[#2b0912]"
    >
      {/* Stacked Numbered Prospectus Tiers Table */}
      <div className="space-y-4 min-[821px]:space-y-0 min-[821px]:divide-y min-[821px]:divide-[#2b0912]/12 mb-12 sm:mb-16 min-[821px]:border-b min-[821px]:border-[#2b0912]/12">
        {CHAPTER_DATA.partners.tiers.map((tier, idx) => (
          <article
            key={tier.name}
            style={{ transitionDelay: `${idx * 65}ms` }}
            className="io-reveal py-6 min-[821px]:py-9 grid grid-cols-12 gap-4 min-[821px]:gap-6 items-center max-[820px]:grid-cols-1 max-[820px]:rounded-[18px] max-[820px]:bg-white max-[820px]:border max-[820px]:border-[#2b0912]/10 max-[820px]:p-5 max-[820px]:shadow-[0_14px_30px_-22px_rgba(43,9,18,0.2)]"
          >
            <div className="col-span-4 max-[820px]:col-span-1">
              <div className="font-mono text-[12px] sm:text-[12.5px] font-semibold text-[#be123c] mb-1">
                Tier 0{idx + 1} · {tier.scope}
              </div>
              <h3 className="text-[22px] sm:text-[26px] font-medium tracking-[-0.02em] text-[#2b0912]">
                {tier.name}
              </h3>
            </div>

            <p className="col-span-5 max-[820px]:col-span-1 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#5a3842]">
              {tier.summary}
            </p>

            <div className="col-span-3 max-[820px]:col-span-1 flex md:justify-end pt-1 min-[821px]:pt-0">
              <button
                type="button"
                onClick={() =>
                  onOpenModal({ mode: 'sponsor', preselectTier: tier.name })
                }
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-5 py-2.5 rounded-[11px] sm:rounded-[10px] bg-[#0b0708] hover:bg-[#be123c] text-white text-[14.5px] sm:text-[14px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] shadow-[0_10px_22px_-12px_rgba(43,9,18,0.4)] cursor-pointer border-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Sponsor as {tier.name}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Campus Venue & Deck Banner */}
      <div
        data-dark-section="true"
        className="io-reveal rounded-[22px] bg-[#0b0708] text-white border border-white/10 shadow-[0_24px_54px_-22px_rgba(190,18,60,0.3)] p-6 sm:p-8 md:p-11 grid grid-cols-12 gap-5 sm:gap-6 items-center max-[820px]:grid-cols-1"
      >
        <div className="col-span-8 max-[820px]:col-span-1">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] font-semibold text-[#fb7185] mb-2">
            Host Campus Venue
          </p>
          <h3 className="text-[clamp(22px,2.4vw,30px)] font-normal tracking-[-0.02em] mb-2">
            {CHAPTER_DATA.brand.campus}
          </h3>
          <p className="text-[14.5px] sm:text-[15px] text-white/70 leading-[1.55]">
            {CHAPTER_DATA.brand.address} · <span className="font-mono text-[13.5px] sm:text-[14px]">{CHAPTER_DATA.brand.coordinates}</span>
          </p>
        </div>

        <div className="col-span-4 max-[820px]:col-span-1 flex md:justify-end">
          <button
            type="button"
            onClick={() => onOpenModal({ mode: 'sponsor' })}
            className="w-full sm:w-auto min-h-[50px] sm:min-h-[46px] px-6 py-3 rounded-[12px] sm:rounded-[10px] bg-[#be123c] hover:bg-[#e11d48] text-white text-[15px] sm:text-[14.5px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] shadow-[0_12px_26px_-10px_rgba(190,18,60,0.5)] cursor-pointer border-0 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Request Sponsorship Deck</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
