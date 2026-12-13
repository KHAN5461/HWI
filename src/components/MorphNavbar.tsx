import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Code2,
  Handshake,
  Menu,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import type { SubPageId } from '../data/pageThemes';
import type { UnifiedNavMode } from '../utils/scrollStoryMath';
import { DemoButton } from './DemoButton';
import { MobileNavDrawer } from './MobileNavDrawer';

gsap.registerPlugin(Flip);

export interface MorphNavbarProps {
  activePage: string;
  mode: UnifiedNavMode;
  isDark: boolean;
  showCta: boolean;
  sheetBg?: string;
  progressBarRef: RefObject<HTMLSpanElement | null>;
  onNavigate: (page: string) => void;
  onOpenJoin: () => void;
  onOpenCommandPalette?: () => void;
}

const FOLDER_TAB_ROUTES: ReadonlyArray<{
  num: string;
  label: string;
  page: SubPageId;
  icon: LucideIcon;
  mobileHidden?: boolean;
}> = [
  { num: '01', label: 'Events', page: 'events', icon: Calendar },
  { num: '02', label: 'Guilds', page: 'guilds', icon: Code2 },
  { num: '03', label: 'Resources', page: 'resources', icon: BookOpen },
  { num: '04', label: 'Team', page: 'team', icon: Users },
  { num: '05', label: 'Verify', page: 'verify', icon: ShieldCheck, mobileHidden: true },
  { num: '06', label: 'Partners', page: 'partners', icon: Handshake, mobileHidden: true },
];

export function MorphNavbar({
  activePage,
  mode,
  isDark,
  showCta,
  sheetBg = '#ffffff',
  progressBarRef,
  onNavigate,
  onOpenJoin,
  onOpenCommandPalette,
}: MorphNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const activeBarRef = useRef<HTMLSpanElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const navStyle = {
    '--morph-sheet-bg': isDark ? 'rgba(11, 7, 8, 0.94)' : sheetBg,
  } as CSSProperties;

  const isPill = mode === 'pill';
  const isCover = mode === 'cover';
  const isTabs = mode === 'tabs';
  const isHomeActive = activePage === 'home';
  const isMobileUtilityRoute = activePage === 'verify' || activePage === 'partners';
  const mobileUtilityLabel = activePage === 'verify' ? 'Verify' : 'Partners';

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    flipStateRef.current = null;
    if (!state || !isTabs || !activeBarRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    Flip.from(state, {
      targets: activeBarRef.current,
      duration: 0.34,
      ease: 'power3.out',
      absolute: true,
    });
  }, [activePage, isTabs]);

  const handleTabNavigate = (targetPage: string) => {
    if (
      isTabs &&
      activeBarRef.current &&
      targetPage !== activePage &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      flipStateRef.current = Flip.getState(activeBarRef.current);
    }
    onNavigate(targetPage);
  };

  return (
    <>
      <header
        id="nav"
        data-nav-mode={mode}
        data-nav-dark={isDark ? 'true' : 'false'}
        style={navStyle}
        className={`morph-nav is-mode-${mode} ${isDark ? 'is-dark' : ''} ${
          showCta ? 'has-cta' : ''
        }`}
      >
        <div className="morph-nav-inner">
          <div className="morph-brand-group">
            <a
              href="#home"
              className={`morph-brand ${isHomeActive ? 'is-home-active' : ''}`}
              aria-label={`${CHAPTER_DATA.brand.name} — return to home`}
              aria-current={isHomeActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
            >
              <span className="morph-brand-mark-wrap">
                <img
                  src="/assets/hwi-aiktc-mark.png"
                  alt=""
                  aria-hidden="true"
                  className="morph-brand-mark"
                />
              </span>
              <span className="morph-brand-label">{CHAPTER_DATA.brand.shortName}</span>
            </a>

            {isTabs && isMobileUtilityRoute && (
              <span className="morph-mobile-context-pill" aria-current="page">
                {mobileUtilityLabel}
              </span>
            )}
          </div>

          <nav className="morph-links" aria-label="Chapter pages">
            {FOLDER_TAB_ROUTES.map((item, index) => {
              const isCurrent = activePage === item.page;
              const Icon = item.icon;
              return (
                <a
                  key={item.page}
                  href={`#${item.page}`}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={isCurrent ? 'page' : undefined}
                  style={{ '--morph-stagger': index } as CSSProperties}
                  className={`morph-link ${isCurrent ? 'is-current' : ''} ${
                    item.mobileHidden ? 'morph-link-desktop-only' : ''
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleTabNavigate(item.page);
                  }}
                >
                  <Icon
                    size={17}
                    strokeWidth={2}
                    className="morph-link-icon"
                    aria-hidden="true"
                  />
                  <span className="morph-tab-num" aria-hidden="true">
                    {item.num}
                  </span>
                  <span className="morph-link-text">{item.label}</span>
                  {isTabs && isCurrent && (
                    <span
                      ref={activeBarRef}
                      data-flip-id="morph-active-tab-bar"
                      className="morph-tab-active-bar"
                      aria-hidden="true"
                    />
                  )}
                  {/* Hand-drawn SVG hover underline (Kolibrie micro-craft) */}
                  <svg
                    className="morph-link-sketch"
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M2 5.5 C28 2.2, 72 6.8, 98 3.4" />
                  </svg>
                </a>
              );
            })}
          </nav>

          <div className="morph-actions">
            {isPill ? (
              <div
                aria-hidden={!showCta}
                className={`morph-pill-cta ${showCta ? 'is-open' : ''}`}
              >
                <DemoButton
                  label="Join Cohort"
                  shortLabel="Join"
                  labelClassName="lbl"
                  onClick={onOpenJoin}
                  ariaLabel="Join Cohort from navigation"
                  tabIndex={showCta ? 0 : -1}
                />
              </div>
            ) : (
              <button
                type="button"
                className={`morph-join-btn ${isTabs ? 'is-tabs-cta' : ''} ${
                  isCover ? 'is-cover-cta' : ''
                }`}
                onClick={onOpenJoin}
              >
                <span>
                  Join<span className="morph-join-cohort"> Cohort</span>
                </span>
                <ArrowUpRight
                  size={14}
                  className="morph-join-arrow"
                  aria-hidden="true"
                />
              </button>
            )}

            <button
              type="button"
              className={`morph-menu-btn ${
                isMobileUtilityRoute ? 'has-active-utility' : ''
              }`}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={19} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Hairline scroll-progress bar driven via ref (zero React re-renders) */}
        <span
          ref={progressBarRef}
          className="morph-scroll-progress"
          aria-hidden="true"
        />
      </header>

      <MobileNavDrawer
        open={menuOpen}
        activePage={activePage}
        isDark={isDark}
        onClose={() => setMenuOpen(false)}
        onNavigate={onNavigate}
        onOpenJoin={onOpenJoin}
        onOpenCommandPalette={onOpenCommandPalette}
      />
    </>
  );
}
