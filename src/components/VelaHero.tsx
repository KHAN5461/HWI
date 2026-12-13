import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowDown,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Code2,
  Command,
  Compass,
  Cpu,
  FileCheck2,
  Flame,
  GitFork,
  Handshake,
  Layers,
  Palette,
  Presentation,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { PAGE_HERO_CONFIGS, type SubPageId } from '../data/pageThemes';
import {
  computeFolderParallax,
  shouldConvertHeaderToTabs,
} from '../utils/folderParallax';
import { SUBPAGE_ROUTES } from '../utils/subpageNavigation';
import { VELA_SLIDES, computeVelaFrame } from '../utils/velaClock';
import { SubpageRouteFooter } from './SubpageRouteFooter';

interface VelaHeroProps {
  activePage: SubPageId;
  onNavigate: (page: string) => void;
  onOpenJoin: () => void;
  onOpenSponsor: () => void;
  onOpenCommandPalette?: () => void;
  onStripTopChange?: (stripTopPx: number, isTabsMode: boolean) => void;
  children?: ReactNode;
}

const PAGE_SLIDE_ICONS: Record<
  SubPageId,
  readonly [LucideIcon, LucideIcon, LucideIcon, LucideIcon]
> = {
  events: [Flame, Zap, Terminal, Rocket],
  guilds: [Cpu, Sparkles, Palette, Cloud],
  resources: [GitFork, BookOpen, Code2, Presentation],
  team: [Compass, Users, Layers, Calendar],
  verify: [ShieldCheck, FileCheck2, Award, CheckCircle2],
  partners: [Handshake, Users, Trophy, Rocket],
};

export function VelaHero({
  activePage,
  onNavigate,
  onOpenJoin,
  onOpenSponsor,
  onOpenCommandPalette,
  onStripTopChange,
  children,
}: VelaHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const panelSurfaceRef = useRef<HTMLDivElement | null>(null);
  const panelContentRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const notchWrapRef = useRef<HTMLDivElement | null>(null);

  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const slideRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const iconWrapRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const wordTextRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const primaryBtnRef = useRef<HTMLButtonElement | null>(null);

  const [isTabsMode, setIsTabsMode] = useState(false);

  const config = PAGE_HERO_CONFIGS[activePage];
  const slideIcons = PAGE_SLIDE_ICONS[activePage];
  const routeMeta =
    SUBPAGE_ROUTES.find((r) => r.id === activePage) ?? SUBPAGE_ROUTES[0];
  const notchLabel = config.scrollHintLabel.replace(/^↓\s*/, '');

  // Single Web Animation clock for cycling words + ambient editorial layers
  useEffect(() => {
    const clockHost = heroRef.current;
    if (!clockHost) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;

    const params = new URLSearchParams(window.location.search);
    const fixedTimeParam = params.get('velaTime');
    const fixedTimeMs =
      fixedTimeParam !== null && !Number.isNaN(Number(fixedTimeParam))
        ? Number(fixedTimeParam)
        : null;

    const clock = clockHost.animate([], {
      duration: 1_000_000_000,
      fill: 'both',
    });

    if (fixedTimeMs !== null) {
      clock.currentTime = fixedTimeMs;
      clock.pause();
    }

    const onVisibilityChange = () => {
      if (fixedTimeMs !== null) return;
      if (document.hidden) {
        clock.pause();
      } else {
        clock.play();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    mediaQuery.addEventListener('change', onReducedMotionChange);

    let rafId = 0;
    let disposed = false;

    const paintFrame = () => {
      const t = Number(clock.currentTime ?? 0);
      const frame = computeVelaFrame(t, reducedMotion);

      for (let i = 0; i < VELA_SLIDES.length; i++) {
        const layer = layerRefs.current[i];
        if (!layer) continue;
        const op = frame.panelOpacities[i];
        layer.style.opacity = op.toFixed(4);
        const drift = frame.panelDrift[i];
        layer.style.transform = `translate3d(${drift.xPct.toFixed(2)}%, ${drift.yPct.toFixed(2)}%, 0) scale(1.08)`;
      }

      for (let i = 0; i < VELA_SLIDES.length; i++) {
        const slideEl = slideRefs.current[i];
        const iconEl = iconWrapRefs.current[i];
        const wordEl = wordTextRefs.current[i];
        if (!slideEl || !iconEl || !wordEl) continue;

        if (i === frame.activeIndex) {
          slideEl.style.visibility = 'visible';
          slideEl.setAttribute('aria-hidden', 'false');

          const w = frame.word;
          const wipePct = Math.max(0, Math.min(100, (1 - w.opacity) * 100));
          wordEl.style.opacity = w.opacity.toFixed(3);
          wordEl.style.transform = `translate3d(0, ${w.translateYEm.toFixed(4)}em, 0) scale(${w.scale.toFixed(4)})`;
          wordEl.style.clipPath =
            wipePct > 0.5 ? `inset(0 0 ${wipePct.toFixed(1)}% 0)` : 'inset(0 0 0% 0)';
          wordEl.style.filter = '';

          const ic = frame.icon;
          iconEl.style.opacity = ic.opacity.toFixed(3);
          iconEl.style.transform = `translate3d(0, ${ic.translateYEm.toFixed(4)}em, 0) scale(${ic.scale.toFixed(4)}) rotate(${ic.rotateDeg.toFixed(2)}deg)`;
          iconEl.style.filter = '';
        } else {
          slideEl.style.visibility = 'hidden';
          slideEl.setAttribute('aria-hidden', 'true');
          wordEl.style.opacity = '0';
          wordEl.style.clipPath = 'inset(0 0 100% 0)';
          wordEl.style.filter = '';
          iconEl.style.opacity = '0';
          iconEl.style.filter = '';
        }
      }

      if (primaryBtnRef.current) {
        primaryBtnRef.current.classList.toggle('is-flash', frame.appStoreFlash);
      }
    };

    const tick = () => {
      if (disposed) return;
      paintFrame();
      if (fixedTimeMs === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    paintFrame();
    if (fixedTimeMs === null) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clock.cancel();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      mediaQuery.removeEventListener('change', onReducedMotionChange);
    };
  }, [activePage]);

  // Folder-closing scroll parallax: .vela-panel sticks & recedes while .vela-strip rises up over it
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;
    let lastTabsMode = false;
    let rafPending = false;

    const applyScroll = () => {
      rafPending = false;
      const vh = Math.max(window.innerHeight, 1);
      const state = computeFolderParallax(window.scrollY, vh, reducedMotion);

      const surface = panelSurfaceRef.current;
      if (surface) {
        surface.style.transform = `translate3d(0, ${state.panelTranslateYVh.toFixed(3)}vh, 0) scale(${state.panelScale.toFixed(4)})`;
        surface.style.borderRadius = `${state.panelRadiusPx.toFixed(1)}px`;
      }

      const content = panelContentRef.current;
      if (content) {
        content.style.transform = `translate3d(0, ${state.heroContentShiftPx.toFixed(2)}px, 0)`;
      }

      const scrim = scrimRef.current;
      if (scrim) {
        scrim.style.opacity = state.scrimOpacity.toFixed(3);
      }

      const notch = notchWrapRef.current;
      if (notch) {
        notch.style.filter = `drop-shadow(0 -14px 28px rgba(10, 4, 6, ${state.flapShadowOpacity.toFixed(3)}))`;
      }

      const heroEl = heroRef.current;
      if (heroEl) {
        heroEl.dataset.folderProgress = state.progress.toFixed(2);
      }

      const stripEl = stripRef.current;
      const stripTop = stripEl ? stripEl.getBoundingClientRect().top : vh;
      const nextTabsMode = shouldConvertHeaderToTabs(stripTop, 116);

      if (onStripTopChange) {
        onStripTopChange(stripTop, nextTabsMode);
      }

      if (nextTabsMode !== lastTabsMode) {
        lastTabsMode = nextTabsMode;
        setIsTabsMode(nextTabsMode);
      }
    };

    const scheduleScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(applyScroll);
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      applyScroll();
    };

    applyScroll();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll, { passive: true });
    mediaQuery.addEventListener('change', onReducedChange);

    return () => {
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('resize', scheduleScroll);
      mediaQuery.removeEventListener('change', onReducedChange);
    };
  }, [activePage, onStripTopChange]);

  const scrollToContent = () => {
    const target =
      document.getElementById('subpage-sheet-intro') ??
      document.getElementById('subpage-content');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrimaryCta = () => {
    if (config.primaryCtaAction === 'join') {
      onOpenJoin();
    } else if (config.primaryCtaAction === 'sponsor') {
      onOpenSponsor();
    } else {
      scrollToContent();
    }
  };

  const heroVars = {
    '--v-sheet-bg': config.sheetBg,
    '--v-sheet-ink': config.sheetInk,
    '--v-sheet-sec': config.sheetMuted,
    '--v-sheet-hint': config.sheetDark
      ? 'rgba(255, 255, 255, 0.56)'
      : 'rgba(13, 13, 12, 0.45)',
  } as CSSProperties;

  return (
    <section
      className={`vela-hero vela-theme-${config.paletteTheme}`}
      data-page={activePage}
      data-folder-progress="0.00"
      data-tabs-mode={isTabsMode ? 'true' : 'false'}
      style={heroVars}
      ref={heroRef}
    >
      {/* div:nth-of-type(1) — Sticky back cover that recedes into the folder pocket on scroll */}
      <div className="vela-panel">
        <div className="vela-panel-surface" ref={panelSurfaceRef}>
          <div className="vela-bg" aria-hidden="true">
            {VELA_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                ref={(el) => {
                  layerRefs.current[idx] = el;
                }}
                className={`vela-layer vela-layer-${idx}`}
              />
            ))}
            <svg className="vela-grain" aria-hidden="true">
              <filter id={`vela-noise-${activePage}`}>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.82"
                  numOctaves="3"
                  stitchTiles="stitch"
                />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect
                width="100%"
                height="100%"
                filter={`url(#vela-noise-${activePage})`}
              />
            </svg>
          </div>

          <div className="vela-panel-content" ref={panelContentRef}>
            <p className="vela-eyebrow">
              <span
                className="font-mono font-semibold text-[#be123c] mr-2"
                style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
              >
                {routeMeta.num}
              </span>
              {config.eyebrow}
            </p>

            {/* Headline with bespoke Lucide SVG badge */}
            <div className="vela-headline-wrap">
              <h1 className="vela-h1">
                <span className="vela-slot" aria-live="polite">
                  <span className="vela-slot-spacer" aria-hidden="true">
                    {config.words[0]}
                  </span>
                  {VELA_SLIDES.map((slide, idx) => {
                    const SlideIcon = slideIcons[idx];
                    return (
                      <span
                        key={slide.id}
                        ref={(el) => {
                          slideRefs.current[idx] = el;
                        }}
                        className="vela-slide"
                        aria-hidden={idx !== 0}
                      >
                        <span
                          ref={(el) => {
                            iconWrapRefs.current[idx] = el;
                          }}
                          className="vela-icon-wrap"
                          aria-hidden="true"
                        >
                          <span className="vela-icon-badge">
                            <SlideIcon className="vela-icon-svg" strokeWidth={1.75} />
                          </span>
                        </span>
                        <span
                          ref={(el) => {
                            wordTextRefs.current[idx] = el;
                          }}
                          className="vela-word"
                        >
                          {config.words[idx]}
                        </span>
                      </span>
                    );
                  })}
                </span>
                <span className="vela-static-line">{config.staticLine}</span>
              </h1>
            </div>

            {/* Row: Action buttons + 2-line caption */}
            <div className="vela-cta-row">
              <div className="vela-stores">
                <button
                  type="button"
                  ref={primaryBtnRef}
                  className="vela-store-btn"
                  onClick={handlePrimaryCta}
                >
                  <span>{config.primaryCtaLabel}</span>
                </button>

                <button
                  type="button"
                  className="vela-store-btn vela-store-btn-secondary"
                  onClick={() => onNavigate(config.secondaryCtaTarget)}
                >
                  <span>{config.secondaryCtaLabel}</span>
                </button>
              </div>

              <p className="vela-caption">
                {config.captionLine1}
                <br />{' '}
                {config.captionLine2}
              </p>
            </div>
          </div>

          {/* Folder-closing depth veil */}
          <div className="vela-folder-scrim" ref={scrimRef} aria-hidden="true" />
        </div>
      </div>

      {/* div:nth-of-type(2) — Rising folder front flap + page content */}
      <div
        className={`vela-strip ${config.sheetDark ? 'is-dark-sheet' : ''}`}
        ref={stripRef}
        id="vela-folder-strip"
      >
        <div className="vela-notch-wrap" ref={notchWrapRef}>
          <svg
            className="vela-notch-svg"
            viewBox="0 0 1440 62"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 62 H1062 C1092 62 1098 54 1116 34 C1138 9 1146 1 1178 1 H1440 V62 Z"
              fill={config.sheetBg}
            />
          </svg>

          <button
            type="button"
            data-testid="vela-notch-cta"
            onClick={scrollToContent}
            className={`vela-notch-cta ${isTabsMode ? 'is-hidden' : ''}`}
            aria-label={notchLabel}
          >
            <span>{notchLabel}</span>
            <ArrowDown size={14} className="vela-notch-arrow" aria-hidden="true" />
          </button>
        </div>

        {/* Editorial Sub-Page Sheet Intro: Breadcrumb + 2-Line Lead + 3-Col Tabular Stats */}
        <header
          id="subpage-sheet-intro"
          data-testid="subpage-sheet-intro"
          className={`border-b ${
            config.sheetDark ? 'border-white/10' : 'border-[#2b0912]/10'
          }`}
        >
          <div className="max-w-[1240px] mx-auto px-5 sm:px-9 pt-7 sm:pt-9 pb-8 sm:pb-10">
            {/* Breadcrumb & Folio Bar */}
            <div
              className={`flex items-center justify-between gap-4 pb-5 mb-6 sm:mb-7 border-b ${
                config.sheetDark ? 'border-white/10' : 'border-[#2b0912]/10'
              }`}
            >
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-[12.5px] sm:text-[13px] min-w-0"
              >
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home');
                  }}
                  className={`font-medium transition-colors ${
                    config.sheetDark
                      ? 'text-white/60 hover:text-white'
                      : 'text-[#523940] hover:text-[#140d0f]'
                  }`}
                >
                  Home
                </a>
                <ChevronRight
                  size={13}
                  className={config.sheetDark ? 'text-white/35' : 'text-[#523940]/45'}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono text-[11.5px] font-semibold ${
                    config.sheetDark ? 'text-[#fb7185]' : 'text-[#be123c]'
                  }`}
                  style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
                >
                  {routeMeta.num}
                </span>
                <span
                  aria-current="page"
                  className="font-semibold truncate"
                >
                  {routeMeta.label}
                </span>
              </nav>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`text-[11.5px] font-mono font-semibold uppercase tracking-[0.12em] ${
                    config.sheetDark ? 'text-white/48' : 'text-[#523940]/70'
                  }`}
                  style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
                >
                  {routeMeta.num} / 06
                </span>

                {onOpenCommandPalette && (
                  <button
                    type="button"
                    onClick={onOpenCommandPalette}
                    className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                      config.sheetDark
                        ? 'border-white/14 bg-white/[0.04] text-white/75 hover:bg-white/[0.1] hover:text-white'
                        : 'border-[#2b0912]/14 bg-white/75 text-[#523940] hover:bg-white hover:text-[#140d0f]'
                    }`}
                  >
                    <Command size={12} className="text-[#be123c]" aria-hidden="true" />
                    <span>Jump</span>
                    <kbd className="font-mono text-[11px] opacity-65">⌘K</kbd>
                  </button>
                )}
              </div>
            </div>

            {/* 2-Column Editorial Lead & 3-Stat Folio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
              <div className="lg:col-span-5">
                <p className="text-[28px] sm:text-[34px] font-normal tracking-[-0.03em] leading-[1.06]">
                  {config.stripLeadLine1}
                  <br />
                  <span
                    className={
                      config.sheetDark ? 'text-[#fb7185]' : 'text-[#be123c]'
                    }
                  >
                    {config.stripLeadLine2}
                  </span>
                </p>
              </div>

              <dl
                className={`lg:col-span-7 grid grid-cols-3 gap-4 sm:gap-6 pt-5 lg:pt-0 border-t lg:border-t-0 ${
                  config.sheetDark ? 'border-white/10' : 'border-[#2b0912]/10'
                }`}
              >
                {config.stats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`flex flex-col ${
                      idx > 0
                        ? `pl-4 sm:pl-6 border-l ${
                            config.sheetDark ? 'border-white/10' : 'border-[#2b0912]/10'
                          }`
                        : ''
                    }`}
                  >
                    <dt
                      className={`text-[12px] sm:text-[13px] leading-snug order-2 mt-1.5 ${
                        config.sheetDark ? 'text-white/58' : 'text-[#523940]'
                      }`}
                    >
                      {stat.label}
                    </dt>
                    <dd
                      className="order-1 text-[22px] sm:text-[28px] font-medium tracking-[-0.025em] leading-none"
                      style={{ fontVariantNumeric: 'tabular-nums slashed-zero' }}
                    >
                      {stat.num}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </header>

        {children}

        <SubpageRouteFooter
          activePage={activePage}
          onNavigate={onNavigate}
          onOpenCommandPalette={onOpenCommandPalette}
        />
      </div>
    </section>
  );
}
