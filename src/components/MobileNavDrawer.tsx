import { useRef } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Code2,
  Handshake,
  Home,
  Search,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import { useFocusTrap } from '../hooks/useFocusTrap';

export const ALL_NAV_ROUTES: ReadonlyArray<{
  label: string;
  page: string;
  hint: string;
  icon: LucideIcon;
  section: 'core' | 'utility';
}> = [
  { label: 'Home', page: 'home', hint: 'Manifesto & overview', icon: Home, section: 'core' },
  { label: 'Events', page: 'events', hint: 'Buildathons & 36h flagship', icon: Calendar, section: 'core' },
  { label: 'Guilds', page: 'guilds', hint: '4 engineering houses', icon: Code2, section: 'core' },
  { label: 'Resources', page: 'resources', hint: 'Starter repos & playbooks', icon: BookOpen, section: 'core' },
  { label: 'Team', page: 'team', hint: 'Founding student leads', icon: Users, section: 'core' },
  { label: 'Verify', page: 'verify', hint: 'Official credential vault', icon: ShieldCheck, section: 'utility' },
  { label: 'Partners', page: 'partners', hint: 'Sponsorship prospectus', icon: Handshake, section: 'utility' },
];

interface MobileNavDrawerProps {
  open: boolean;
  activePage: string;
  isDark?: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onOpenJoin: () => void;
  onOpenCommandPalette?: () => void;
}

export function MobileNavDrawer({
  open,
  activePage,
  isDark = false,
  onClose,
  onNavigate,
  onOpenJoin,
  onOpenCommandPalette,
}: MobileNavDrawerProps) {
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, drawerPanelRef, onClose);

  if (!open) return null;

  const coreRoutes = ALL_NAV_ROUTES.filter((r) => r.section === 'core');
  const utilityRoutes = ALL_NAV_ROUTES.filter((r) => r.section === 'utility');

  return (
    <div
      className="fixed inset-0 z-[90] min-h-[100svh] flex flex-col justify-end sm:justify-start p-0 sm:p-5 bg-[#0b0708]/64 backdrop-blur-md isolate"
      role="dialog"
      aria-modal="true"
      aria-label="Chapter navigation menu"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={drawerPanelRef}
        tabIndex={-1}
        className={`mobile-sheet-enter w-full max-w-[460px] mx-auto rounded-t-[28px] sm:rounded-[22px] border border-b-0 sm:border-b px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom,0px))] sm:p-5 max-h-[88svh] overflow-y-auto transition-colors duration-150 outline-none ${
          isDark
            ? 'bg-[#140a0d] border-white/14 text-white shadow-[0_-20px_56px_-18px_rgba(190,18,60,0.42)]'
            : 'bg-white border-[#2b0912]/12 text-[#2b0912] shadow-[0_-20px_56px_-18px_rgba(43,9,18,0.34)]'
        }`}
        style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}
      >
        {/* Mobile Sheet Grab Handle */}
        <div
          aria-hidden="true"
          className={`sm:hidden w-10 h-1 rounded-full mx-auto mb-3.5 ${
            isDark ? 'bg-white/25' : 'bg-[#2b0912]/20'
          }`}
        />

        {/* Top bar inside drawer */}
        <div
          className={`flex items-center justify-between gap-4 pb-3.5 mb-3 border-b ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
              onClose();
            }}
            className="min-h-[44px] inline-flex items-center gap-2.5 font-semibold text-[16px] tracking-[-0.02em]"
          >
            <img
              src="/assets/hwi-aiktc-mark.png"
              alt=""
              aria-hidden="true"
              className="h-6 w-auto object-contain"
            />
            <span>{CHAPTER_DATA.brand.shortName}</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center border cursor-pointer transition-all duration-100 active:scale-[0.94] ${
              isDark
                ? 'border-white/16 text-white hover:bg-white/10 bg-white/[0.04]'
                : 'border-[#2b0912]/14 text-[#2b0912] hover:bg-[#2b0912]/5 bg-[#2b0912]/[0.03]'
            }`}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Quick Jump search trigger */}
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCommandPalette();
            }}
            className={`w-full min-h-[44px] mb-3 px-3.5 py-2.5 rounded-[13px] border flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors duration-150 active:scale-[0.985] ${
              isDark
                ? 'bg-white/[0.05] border-white/12 text-white/75 hover:bg-white/[0.09] hover:text-white'
                : 'bg-[#f8f3f4] border-[#2b0912]/10 text-[#523940] hover:bg-[#2b0912]/[0.06] hover:text-[#2b0912]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5 text-[14px]">
              <Search size={15} className="text-[#be123c] shrink-0" aria-hidden="true" />
              <span>Search pages, guilds &amp; actions…</span>
            </span>
            <span
              className={`text-[11px] font-mono uppercase tracking-[0.08em] ${
                isDark ? 'text-white/40' : 'text-[#523940]/60'
              }`}
            >
              Jump
            </span>
          </button>
        )}

        {/* Core Route Links with Matching Icons */}
        <nav aria-label="Mobile pages" className="flex flex-col gap-1">
          {coreRoutes.map((route) => {
            const isCurrent = activePage === route.page;
            const Icon = route.icon;
            return (
              <a
                key={route.page}
                href={`#${route.page}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(route.page);
                  onClose();
                }}
                className={`min-h-[48px] px-3 py-2.5 rounded-[14px] flex items-center justify-between gap-3 transition-[background-color,color,transform] duration-150 active:scale-[0.985] ${
                  isCurrent
                    ? isDark
                      ? 'bg-[#be123c]/20 border border-[#fb7185]/35 text-white font-semibold'
                      : 'bg-[#140d0f] text-white font-semibold'
                    : isDark
                      ? 'text-white/85 hover:bg-white/[0.06] hover:text-white'
                      : 'text-[#140d0f] hover:bg-black/[0.04]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-[10px] inline-flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-[#be123c] text-white'
                        : isDark
                          ? 'bg-white/8 text-white/80'
                          : 'bg-[#2b0912]/[0.06] text-[#521f2d]'
                    }`}
                  >
                    <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="text-[15.5px]">{route.label}</span>
                </span>
                <span
                  className={`text-[12px] truncate ${
                    isCurrent
                      ? isDark
                        ? 'text-[#fda4af]'
                        : 'text-white/75'
                      : isDark
                        ? 'text-white/48'
                        : 'text-[#523940]'
                  }`}
                >
                  {route.hint}
                </span>
              </a>
            );
          })}

          {/* Dedicated 2-column cards for Verify & Partners */}
          <div
            className={`mt-3 pt-3 border-t ${
              isDark ? 'border-white/10' : 'border-black/10'
            }`}
          >
            <p
              className={`px-1 mb-2.5 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] ${
                isDark ? 'text-white/50' : 'text-[#523940]/75'
              }`}
            >
              Official &amp; Partnerships
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {utilityRoutes.map((route) => {
                const isCurrent = activePage === route.page;
                const Icon = route.icon;
                return (
                  <a
                    key={route.page}
                    href={`#${route.page}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(route.page);
                      onClose();
                    }}
                    className={`min-h-[86px] p-3.5 rounded-[16px] border flex flex-col justify-between gap-2 transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
                      isCurrent
                        ? isDark
                          ? 'bg-[#be123c]/20 border-[#fb7185]/55 text-white'
                          : 'bg-[#140d0f] border-[#140d0f] text-white'
                        : isDark
                          ? 'bg-white/[0.04] border-white/12 text-white/90 hover:bg-white/[0.08]'
                          : 'bg-[#f8f3f4] border-[#2b0912]/10 text-[#140d0f] hover:bg-[#2b0912]/[0.06]'
                    }`}
                  >
                    <span className="inline-flex items-center justify-between">
                      <Icon
                        size={17}
                        strokeWidth={2}
                        className={
                          isCurrent
                            ? 'text-[#fb7185]'
                            : isDark
                              ? 'text-[#fb7185]'
                              : 'text-[#be123c]'
                        }
                        aria-hidden="true"
                      />
                      <ArrowUpRight
                        size={14}
                        className="opacity-55"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <span className="block text-[14.5px] font-semibold leading-tight">
                        {route.label}
                      </span>
                      <span
                        className={`block mt-0.5 text-[11.5px] leading-snug ${
                          isCurrent
                            ? 'text-white/75'
                            : isDark
                              ? 'text-white/55'
                              : 'text-[#523940]'
                        }`}
                      >
                        {route.hint}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Primary Action (Thumb Zone) */}
        <div
          className={`mt-4 pt-3.5 border-t ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenJoin();
            }}
            className="w-full min-h-[52px] px-5 py-3 rounded-[14px] bg-[#be123c] hover:bg-[#e11d48] text-white text-[15px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 cursor-pointer border-0 transition-all duration-150 active:scale-[0.97] shadow-[0_14px_28px_-12px_rgba(190,18,60,0.52)]"
          >
            <span>Join Cohort &apos;26–27</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
