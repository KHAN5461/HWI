import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import { PAGE_HERO_CONFIGS, type SubPageId } from '../data/pageThemes';
import {
  computeFolderParallax,
  shouldConvertHeaderToTabs,
} from '../utils/folderParallax';
import { VELA_SLIDES, computeVelaFrame } from '../utils/velaClock';

interface VelaHeroProps {
  activePage: SubPageId;
  onNavigate: (page: string) => void;
  onOpenJoin: () => void;
  onOpenSponsor: () => void;
  onStripTopChange?: (stripTopPx: number, isTabsMode: boolean) => void;
  children?: ReactNode;
}

export function VelaHero({
  activePage,
  onNavigate,
  onOpenJoin,
  onOpenSponsor,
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

  // Single Web Animation clock for cycling words + ambient pastel layers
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
    const target = document.getElementById('subpage-content');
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
            <p className="vela-eyebrow">{config.eyebrow}</p>

            {/* Headline */}
            <div className="vela-headline-wrap">
              <h1 className="vela-h1">
                <span className="vela-slot" aria-live="polite">
                  <span className="vela-slot-spacer" aria-hidden="true">
                    {config.words[0]}
                  </span>
                  {VELA_SLIDES.map((slide, idx) => (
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
                        style={
                          {
                            '--tint': slide.tint,
                            '--icon-url': `url("${slide.iconUrl}")`,
                          } as CSSProperties
                        }
                      >
                        <img
                          src={slide.iconUrl}
                          alt=""
                          aria-hidden="true"
                          className="vela-icon-img"
                        />
                        <span className="vela-icon-tint" aria-hidden="true" />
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
                  ))}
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
        </div>

        {children}
      </div>
    </section>
  );
}
