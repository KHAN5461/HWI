import { ArrowLeft, ArrowRight, Command } from 'lucide-react';
import { PAGE_HERO_CONFIGS, type SubPageId } from '../data/pageThemes';
import {
  SUBPAGE_ROUTES,
  getSubpageNeighbors,
} from '../utils/subpageNavigation';

interface SubpageRouteFooterProps {
  activePage: SubPageId;
  onNavigate: (page: string) => void;
  onOpenCommandPalette?: () => void;
}

export function SubpageRouteFooter({
  activePage,
  onNavigate,
  onOpenCommandPalette,
}: SubpageRouteFooterProps) {
  const config = PAGE_HERO_CONFIGS[activePage];
  const { prev, next, current } = getSubpageNeighbors(activePage);
  const isDark = config.sheetDark;

  return (
    <section
      aria-label="Chapter navigation"
      data-testid="subpage-route-footer"
      className={`border-t ${
        isDark
          ? 'border-white/12 bg-[#0b0708] text-white'
          : 'border-[#2b0912]/10 text-[#140d0f]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-9 py-12 sm:py-16">
        {/* 6-Chapter Index Bar */}
        <div
          className={`flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-8 mb-8 border-b ${
            isDark ? 'border-white/10' : 'border-[#2b0912]/10'
          }`}
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`text-[11px] font-mono font-semibold uppercase tracking-[0.14em] mr-1 ${
                isDark ? 'text-white/45' : 'text-[#523940]/75'
              }`}
              style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
            >
              Index · {current.num}/06
            </span>
            <nav
              aria-label="All chapter pages"
              className="flex items-center flex-wrap gap-x-1 gap-y-1.5"
            >
              {SUBPAGE_ROUTES.map((route) => {
                const isActive = route.id === activePage;
                return (
                  <button
                    key={route.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(route.id)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-[8px] text-[13px] whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer border-0 transition-colors duration-150 ${
                      isActive
                        ? isDark
                          ? 'bg-[#be123c]/25 text-[#fda4af] font-semibold'
                          : 'bg-[#be123c]/10 text-[#be123c] font-semibold'
                        : isDark
                          ? 'bg-transparent text-white/62 hover:text-white hover:bg-white/[0.06]'
                          : 'bg-transparent text-[#523940] hover:text-[#140d0f] hover:bg-[#2b0912]/[0.05]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] ${
                        isActive
                          ? isDark
                            ? 'text-[#fb7185]'
                            : 'text-[#be123c]'
                          : 'opacity-55'
                      }`}
                      style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
                    >
                      {route.num}
                    </span>
                    <span>{route.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className={`hidden md:inline-flex items-center gap-2 min-h-[36px] px-3 rounded-[9px] border text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                isDark
                  ? 'border-white/14 bg-white/[0.04] text-white/75 hover:bg-white/[0.09] hover:text-white'
                  : 'border-[#2b0912]/14 bg-white/70 text-[#523940] hover:bg-white hover:text-[#140d0f]'
              }`}
            >
              <Command size={13} className="text-[#be123c]" aria-hidden="true" />
              <span>Quick Jump</span>
              <kbd
                className={`ml-0.5 text-[11px] font-mono opacity-65 ${
                  isDark ? 'text-white/60' : 'text-[#523940]'
                }`}
              >
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Asymmetric Prev / Next Chapter Handoff */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          {/* Previous Chapter (col-span-5) */}
          <button
            type="button"
            onClick={() => onNavigate(prev.id)}
            className={`group md:col-span-5 p-5 sm:p-6 rounded-[18px] border text-left flex flex-col justify-between gap-5 cursor-pointer transition-[transform,border-color,background-color] duration-200 active:scale-[0.985] ${
              isDark
                ? 'border-white/12 bg-white/[0.025] hover:border-white/28 hover:bg-white/[0.05]'
                : 'border-[#2b0912]/12 bg-white/65 hover:border-[#2b0912]/28 hover:bg-white'
            }`}
          >
            <span
              className={`inline-flex items-center gap-2 text-[11.5px] font-mono font-semibold uppercase tracking-[0.12em] ${
                isDark ? 'text-white/50' : 'text-[#523940]/75'
              }`}
              style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
            >
              <ArrowLeft
                size={13}
                className="transition-transform duration-200 group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>
                {prev.num} · Previous Chapter
              </span>
            </span>
            <div>
              <p className="text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] leading-tight">
                {prev.label}
              </p>
              <p
                className={`mt-1.5 text-[14px] leading-snug ${
                  isDark ? 'text-white/58' : 'text-[#523940]'
                }`}
              >
                {prev.shortDesc}
              </p>
            </div>
          </button>

          {/* Dominant Next Chapter (col-span-7) */}
          <button
            type="button"
            data-testid="subpage-next-chapter"
            onClick={() => onNavigate(next.id)}
            className={`group md:col-span-7 p-6 sm:p-7 rounded-[18px] border text-left flex flex-col justify-between gap-5 cursor-pointer transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.985] ${
              isDark
                ? 'border-[#be123c]/40 bg-gradient-to-br from-[#be123c]/[0.16] via-[#1a0b10] to-[#12080b] hover:border-[#fb7185]/65 shadow-[0_18px_40px_-22px_rgba(190,18,60,0.48)]'
                : 'border-[#2b0912]/14 bg-[#140d0f] text-white hover:border-[#be123c] shadow-[0_20px_42px_-24px_rgba(43,9,18,0.45)]'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <span
                className="text-[11.5px] font-mono font-semibold uppercase tracking-[0.12em] text-[#fb7185]"
                style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
              >
                {next.num} · Continue Chapter
              </span>
              <span className="w-9 h-9 rounded-full bg-[#be123c] text-white inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </div>

            <div>
              <p className="text-[24px] sm:text-[28px] font-medium tracking-[-0.025em] leading-tight text-white">
                {config.nextPage.label}
              </p>
              <p className="mt-2 text-[14.5px] sm:text-[15px] leading-relaxed text-white/72 max-w-[54ch]">
                {config.nextPage.teaser}
              </p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
