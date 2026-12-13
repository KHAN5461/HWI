import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChapterVisionSection } from './components/ChapterVisionSection';
import { CommandPalette } from './components/CommandPalette';
import { CtaFaqFooter } from './components/CtaFaqFooter';
import { DemoButton } from './components/DemoButton';
import { DemoModal, type ModalContext } from './components/DemoModal';
import { HomeChapterRail } from './components/HomeChapterRail';
import { EntryLoader } from './components/EntryLoader';
import { HomeSections } from './components/HomeSections';
import { useLenisScroll } from './hooks/useLenisScroll';
import { MorphNavbar } from './components/MorphNavbar';
import { PartnerLogos } from './components/PartnerLogos';
import { SubPageContent } from './components/SubPageContent';
import { VelaHero } from './components/VelaHero';
import { CHAPTER_DATA } from './data/chapterData';
import { PAGE_HERO_CONFIGS, type SubPageId } from './data/pageThemes';
import { isDarkSubpageSheet } from './utils/subpageNavigation';
import {
  BOWL_HEIGHT,
  BOWL_INTRO_START,
  BOWL_SEGMENTS,
  BOWL_WIDTH,
  applyIdleDrift,
  chaseBowlParams,
  clamp,
  computeIntroBowl,
  renderBowlPixels,
  sampleBowlTable,
  type BowlParams,
} from './utils/bowlEngine';
import { extractCredentialIdFromUrl } from './utils/credentialUrl';
import {
  ACCENT_HL_RGB,
  INK_RGB,
  REVEAL_ACCENT_RGB,
  WHITE_RGB,
  paintChars,
  splitElementChars,
  type RevealPalette,
} from './utils/letterReveal';
import {
  clamp01,
  computeUnifiedNavState,
  type UnifiedNavMode,
} from './utils/scrollStoryMath';

const HERO_STMT_PALETTE: RevealPalette = {
  final: INK_RGB,
  accent: REVEAL_ACCENT_RGB,
  ghost: WHITE_RGB,
  hlFinal: ACCENT_HL_RGB,
};

const SUB_PAGES = new Set<SubPageId>([
  'events',
  'guilds',
  'resources',
  'team',
  'verify',
  'partners',
]);

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    ready?: Promise<void>;
    finished?: Promise<void>;
  };
};

function runWithViewTransition(update: () => void): void {
  const doc = document as ViewTransitionDocument;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && typeof doc.startViewTransition === 'function') {
    const vt = doc.startViewTransition(update);
    vt?.ready?.catch(() => {});
    vt?.finished?.catch(() => {});
  } else {
    update();
  }
}

function readPageFromLocation(): string {
  const params = new URLSearchParams(window.location.search);
  const queryPage = params.get('page')?.toLowerCase() as SubPageId | undefined;
  if (queryPage && SUB_PAGES.has(queryPage)) return queryPage;

  const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase() as SubPageId;
  if (rawHash && SUB_PAGES.has(rawHash)) return rawHash;

  if (extractCredentialIdFromUrl(window.location.search, window.location.hash)) {
    return 'verify';
  }

  return 'home';
}

function detectDarkZoneUnderNav(navMidY = 44): boolean {
  const darkNodes = document.querySelectorAll<HTMLElement>('[data-dark-section="true"]');
  for (let i = 0; i < darkNodes.length; i++) {
    const rect = darkNodes[i].getBoundingClientRect();
    if (rect.top <= navMidY && rect.bottom > navMidY) {
      return true;
    }
  }
  return false;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const stmtSectionRef = useRef<HTMLElement | null>(null);
  const stmtRef = useRef<HTMLParagraphElement | null>(null);
  const splitRef = useRef<HTMLElement | null>(null);
  const stripTopRef = useRef<number | null>(null);

  const [activePage, setActivePage] = useState<string>(() => readPageFromLocation());
  const [modalContext, setModalContext] = useState<ModalContext | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navMode, setNavMode] = useState<UnifiedNavMode>(() =>
    readPageFromLocation() === 'home' ? 'pill' : 'cover'
  );
  const [isNavDark, setIsNavDark] = useState(false);
  const [isNavCtaVisible, setIsNavCtaVisible] = useState(false);

  const isHome = activePage === 'home';
  useLenisScroll(isHome);

  // Global Cmd+K / Ctrl+K Quick Jump Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback((page: string) => {
    const normalized = SUB_PAGES.has(page as SubPageId) ? page : 'home';
    stripTopRef.current = null;
    const nextHash = normalized === 'home' ? '#home' : `#${normalized}`;
    if (window.location.hash !== nextHash) {
      const cleanUrl =
        normalized === 'verify'
          ? `${window.location.pathname}${window.location.search}${nextHash}`
          : `${window.location.pathname}${nextHash}`;
      window.history.pushState(null, '', cleanUrl);
    }

    window.scrollTo(0, 0);
    runWithViewTransition(() => {
      setActivePage(normalized);
      setNavMode(normalized === 'home' ? 'pill' : 'cover');
      setIsNavDark(false);
      setIsNavCtaVisible(normalized !== 'home');
    });
  }, []);

  const handleStripTopChange = useCallback((stripTopPx: number) => {
    stripTopRef.current = stripTopPx;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = readPageFromLocation();
      stripTopRef.current = null;
      window.scrollTo(0, 0);
      runWithViewTransition(() => {
        setActivePage(next);
        setNavMode(next === 'home' ? 'pill' : 'cover');
        setIsNavDark(false);
        setIsNavCtaVisible(next !== 'home');
      });
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Unified global scroll observer for MorphNavbar state + hairline progress bar across all routes
  useEffect(() => {
    let lastMode: UnifiedNavMode | null = null;
    let lastDark: boolean | null = null;
    let lastCta: boolean | null = null;
    let rafPending = false;

    const evaluateNav = () => {
      rafPending = false;
      const vh = Math.max(window.innerHeight, 1);
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - vh
      );
      const docProgress = clamp01(window.scrollY / docHeight);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${docProgress.toFixed(4)})`;
      }

      const splitEl = splitRef.current;
      const deepHomeReached =
        isHome &&
        (splitEl
          ? splitEl.getBoundingClientRect().top <= 120
          : window.scrollY > vh * 1.9);

      const stripEl = document.getElementById('vela-folder-strip');
      const liveStripTop = stripEl
        ? stripEl.getBoundingClientRect().top
        : stripTopRef.current;

      const isDarkZone =
        detectDarkZoneUnderNav(44) || (!isHome && isDarkSubpageSheet(activePage));

      const next = computeUnifiedNavState({
        activePage,
        scrollY: window.scrollY,
        viewportHeight: vh,
        stripTopPx: isHome ? null : liveStripTop,
        deepHomeReached,
        isDarkZone,
        docProgress,
      });

      if (next.mode !== lastMode) {
        lastMode = next.mode;
        setNavMode(next.mode);
      }
      if (next.isDark !== lastDark) {
        lastDark = next.isDark;
        setIsNavDark(next.isDark);
      }
      if (next.showCta !== lastCta) {
        lastCta = next.showCta;
        setIsNavCtaVisible(next.showCta);
      }
    };

    const scheduleNav = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(evaluateNav);
    };

    evaluateNav();
    window.addEventListener('scroll', scheduleNav, { passive: true });
    window.addEventListener('resize', scheduleNav, { passive: true });
    window.addEventListener('hwi-nav-sync', scheduleNav);
    return () => {
      window.removeEventListener('scroll', scheduleNav);
      window.removeEventListener('resize', scheduleNav);
      window.removeEventListener('hwi-nav-sync', scheduleNav);
    };
  }, [activePage, isHome]);

  // Home Hero Bowl Glow Canvas + Sharp Statement Reveal Choreography
  useEffect(() => {
    if (!isHome) return;

    const canvas = canvasRef.current;
    const stmtSectionEl = stmtSectionRef.current;
    const stmtEl = stmtRef.current;
    const splitEl = splitRef.current;

    if (!canvas || !stmtEl || !splitEl || !stmtSectionEl) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const autostart =
      reducedMotion ||
      new URLSearchParams(window.location.search).get('autostart') === '1';

    const stmtOriginal = stmtEl.innerHTML;
    const stmtChars = splitElementChars(stmtEl);
    paintChars(stmtChars, reducedMotion ? 1 : 0, 0.16, HERO_STMT_PALETTE);

    const imageData = ctx.createImageData(BOWL_WIDTH, BOWL_HEIGHT);
    const cxBuf = new Float32Array(BOWL_SEGMENTS);
    const cyBuf = new Float32Array(BOWL_SEGMENTS);

    const getBowlQ = () => {
      const h = Math.max(window.innerHeight, 1);
      // Scale q across our tightened statement runway so the crimson-pink glow floods smoothly before #split
      return clamp((window.scrollY / h) * 1.18, 0, 1.8);
    };

    let tgt: BowlParams = sampleBowlTable(getBowlQ());
    let cur: BowlParams = autostart ? { ...tgt } : { ...BOWL_INTRO_START };

    let lastScrollY = -1;
    let lastInnerW = 0;
    let lastInnerH = 0;
    let splitOccludesViewport = false;

    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1);
      lastScrollY = window.scrollY;
      lastInnerW = window.innerWidth;
      lastInnerH = h;
      const splitRect = splitEl.getBoundingClientRect();
      splitOccludesViewport = splitRect.top <= 1;

      tgt = sampleBowlTable(getBowlQ());

      if (reducedMotion) {
        stmtEl.style.transform = 'translate3d(0, 0, 0)';
        paintChars(stmtChars, 1, 0.16, HERO_STMT_PALETTE);
        return;
      }

      const stmtRect = stmtSectionEl.getBoundingClientRect();
      const totalTravel = Math.max(1, stmtRect.height - h * 0.55);
      const localProgress = clamp((-stmtRect.top + h * 0.28) / totalTravel, 0, 1);
      const riseEase = clamp(localProgress / 0.35, 0, 1);
      const risePx = 0.14 * (1 - riseEase) * (1 - riseEase) * h;

      stmtEl.style.transform = `translate3d(0, ${risePx.toFixed(2)}px, 0)`;
      paintChars(stmtChars, clamp(localProgress * 1.18, 0, 1), 0.16, HERO_STMT_PALETTE);
    };

    onScroll();

    const drawStaticBowl = (params: BowlParams) => {
      const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      renderBowlPixels(
        imageData.data,
        BOWL_WIDTH,
        BOWL_HEIGHT,
        aspect,
        params,
        cxBuf,
        cyBuf
      );
      ctx.putImageData(imageData, 0, 0);
    };

    if (reducedMotion) {
      document.body.classList.add('ready');
      drawStaticBowl(tgt);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        document.body.classList.remove('ready');
        stmtEl.innerHTML = stmtOriginal;
      };
    }

    let rafId = 0;
    let startTime = 0;
    let disposed = false;

    const startRaf = requestAnimationFrame((now) => {
      if (disposed) return;
      document.body.classList.add('ready');
      startTime = autostart ? now - 2000 : now;

      const tick = (t: number) => {
        if (disposed) return;
        const elapsed = t - startTime;

        if (
          window.scrollY !== lastScrollY ||
          window.innerWidth !== lastInnerW ||
          window.innerHeight !== lastInnerH
        ) {
          onScroll();
        }

        const intro = computeIntroBowl(elapsed, tgt);
        if (intro.inIntro) {
          onScroll();
          cur = intro.params;
        } else {
          cur = chaseBowlParams(cur, tgt, 0.14);
        }

        if (!splitOccludesViewport) {
          const driftWeight = intro.inIntro ? intro.progress : 1;
          const frameParams = applyIdleDrift(cur, t, driftWeight);
          drawStaticBowl(frameParams);
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(startRaf);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.body.classList.remove('ready');
      stmtEl.innerHTML = stmtOriginal;
    };
  }, [isHome]);

  const activeSheetBg = isHome
    ? '#ffffff'
    : PAGE_HERO_CONFIGS[activePage as SubPageId]?.sheetBg ?? '#ffffff';

  return (
    <>
      <MorphNavbar
        activePage={activePage}
        mode={navMode}
        isDark={isNavDark}
        showCta={isNavCtaVisible}
        sheetBg={activeSheetBg}
        progressBarRef={progressBarRef}
        onNavigate={handleNavigate}
        onOpenJoin={() => setModalContext({ mode: 'join' })}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      {isHome ? (
        <>
          <div className="atmo">
            <canvas
              id="bg"
              ref={canvasRef}
              width={BOWL_WIDTH}
              height={BOWL_HEIGHT}
              data-testid="bowl-canvas"
              aria-hidden="true"
            />
          </div>

          <HomeChapterRail isDark={isNavDark} />

          <main>
            <section className="hero" id="hero">
              <h1 id="h1" className="hero-h1-wipe">
                <span className="clip-line" style={{ '--wipe-delay': '0.06s' } as CSSProperties}>
                  We build the builders
                </span>
                <span className="clip-line" style={{ '--wipe-delay': '0.16s' } as CSSProperties}>
                  who <span className="hl">ship.</span>
                </span>
              </h1>

              <p className="trust fade-up" style={{ '--d': '0.32s' } as CSSProperties}>
                {CHAPTER_DATA.brand.subtagline}
              </p>

              <DemoButton
                label="Join Cohort '26–27"
                large
                className="hero-cta fade-up"
                style={{ '--d': '0.42s' } as CSSProperties}
                onClick={() => setModalContext({ mode: 'join' })}
              />

              <PartnerLogos onNavigate={handleNavigate} />
            </section>

            <section className="statement" id="statement" ref={stmtSectionRef}>
              <div className="pin">
                <p id="stmt" ref={stmtRef}>
                  A college coding club
                  <br />{' '}
                  shouldn&apos;t just host slide decks—
                  <br />{' '}
                  it should run like a launch studio
                  <br />{' '}
                  where student ideas become shipped URLs.
                </p>
              </div>
            </section>

            <ChapterVisionSection sectionRef={splitRef} />

            <HomeSections
              onNavigate={handleNavigate}
              onOpenModal={setModalContext}
            />

            <CtaFaqFooter
              onOpenJoin={() => setModalContext({ mode: 'join' })}
              onNavigate={handleNavigate}
            />
          </main>
          <EntryLoader />
        </>
      ) : (
        <main>
          <VelaHero
            activePage={activePage as SubPageId}
            onNavigate={handleNavigate}
            onOpenJoin={() => setModalContext({ mode: 'join' })}
            onOpenSponsor={() => setModalContext({ mode: 'sponsor' })}
            onOpenCommandPalette={() => setPaletteOpen(true)}
            onStripTopChange={handleStripTopChange}
          >
            <SubPageContent
              activePage={activePage as SubPageId}
              onNavigate={handleNavigate}
              onOpenModal={setModalContext}
            />
          </VelaHero>

          <CtaFaqFooter
            onOpenJoin={() => setModalContext({ mode: 'join' })}
            onNavigate={handleNavigate}
          />
        </main>
      )}

      <DemoModal context={modalContext} onClose={() => setModalContext(null)} />
      <CommandPalette
        open={paletteOpen}
        activePage={activePage}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenModal={setModalContext}
      />
    </>
  );
}
