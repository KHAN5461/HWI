import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowUpRight } from 'lucide-react';
import { CHAPTER_DATA } from '../../data/chapterData';
import type { ModalContext } from '../DemoModal';

gsap.registerPlugin(Flip);

interface GuildsPageProps {
  onOpenModal: (ctx: ModalContext) => void;
}

export function GuildsPage({ onOpenModal }: GuildsPageProps) {
  const [selectedGuildId, setSelectedGuildId] = useState<string>(CHAPTER_DATA.guilds[0].id);
  const activeGuild =
    CHAPTER_DATA.guilds.find((g) => g.id === selectedGuildId) ?? CHAPTER_DATA.guilds[0];

  const tabListRef = useRef<HTMLDivElement | null>(null);
  const activePillRef = useRef<HTMLSpanElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const chipsContainerRef = useRef<HTMLDivElement | null>(null);

  const handleSelectGuild = (guildId: string) => {
    if (guildId === selectedGuildId) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && activePillRef.current) {
      flipStateRef.current = Flip.getState(activePillRef.current);
    }
    setSelectedGuildId(guildId);
  };

  // GSAP Flip transition for the active guild tab pill
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    const target = activePillRef.current;
    if (!state || !target) return;
    flipStateRef.current = null;
    Flip.from(state, {
      targets: target,
      duration: 0.36,
      ease: 'power3.out',
      absolute: false,
      simple: true,
    });
  }, [selectedGuildId]);

  // GSAP staggered pop-in for tech stack chips on guild switch
  useEffect(() => {
    const container = chipsContainerRef.current;
    if (!container) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chips = Array.from(container.querySelectorAll<HTMLElement>('.guild-stack-chip'));
    if (chips.length === 0) return;

    if (reduced) {
      gsap.set(chips, { clearProps: 'all', opacity: 1, y: 0, scale: 1 });
      return;
    }

    const tween = gsap.fromTo(
      chips,
      { y: 12, scale: 0.92, opacity: 0 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        stagger: 0.04,
        duration: 0.28,
        ease: 'back.out(1.5)',
        overwrite: 'auto',
      }
    );

    return () => {
      tween.kill();
    };
  }, [selectedGuildId]);

  return (
    <div id="subpage-content" className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-11 sm:py-14 md:py-16 text-[#2b0912]">
      {/* Interactive Architectural Guild Dossier Selector */}
      <div className="grid grid-cols-12 gap-7 md:gap-10 pb-14 md:pb-20 border-b border-[#2b0912]/12 max-[900px]:grid-cols-1">
        <div className="col-span-5 max-[900px]:col-span-1">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#be123c] mb-2.5 sm:mb-3">
            Select a Guild Dossier · 01–04
          </p>
          <p className="text-[15px] sm:text-[15.5px] leading-[1.55] text-[#5a3842] mb-5 sm:mb-6">
            Inspect each house&apos;s production stack and weekly shipping tracks.
          </p>

          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Engineering practice guilds"
            className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-col lg:gap-2"
          >
            {CHAPTER_DATA.guilds.map((guild) => {
              const isSelected = guild.id === activeGuild.id;
              return (
                <button
                  key={guild.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectGuild(guild.id)}
                  className={`relative min-h-[60px] lg:min-h-[56px] py-3 px-3.5 sm:py-3.5 sm:px-4 rounded-[14px] text-left flex flex-col items-start justify-between lg:flex-row lg:items-center gap-1 lg:gap-4 transition-[background-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer border overflow-hidden ${
                    isSelected
                      ? 'border-transparent text-white'
                      : 'border-[#2b0912]/12 bg-white/80 text-[#5a3842] hover:text-[#2b0912] hover:bg-white'
                  }`}
                >
                  {isSelected && (
                    <span
                      ref={activePillRef}
                      data-flip-id="guild-active-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[14px] bg-[#0b0708] shadow-[0_14px_30px_-14px_rgba(43,9,18,0.62)] pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 flex items-baseline min-w-0 max-w-full">
                    <span
                      className={`font-mono text-[11.5px] sm:text-[12px] font-semibold mr-2 sm:mr-3 shrink-0 ${
                        isSelected ? 'text-[#fb7185]' : 'text-[#be123c]'
                      }`}
                    >
                      {guild.code}
                    </span>
                    <span className="text-[15.5px] sm:text-[18px] font-medium tracking-[-0.015em] truncate">
                      {guild.name}
                    </span>
                  </div>
                  <span
                    className={`relative z-10 text-[11.5px] sm:text-[13px] font-medium truncate max-w-full lg:whitespace-nowrap ${
                      isSelected ? 'text-white/75' : 'text-[#5a3842]'
                    }`}
                  >
                    {guild.focus}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Guild Dossier Spotlight */}
        <div
          data-dark-section="true"
          className="col-span-7 max-[900px]:col-span-1 rounded-[22px] bg-[#0b0708] text-white border border-white/10 shadow-[0_24px_54px_-22px_rgba(190,18,60,0.28)] p-6 sm:p-8 md:p-11 flex flex-col justify-between gap-7 sm:gap-10"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] sm:text-[13px] text-white/65 mb-5 sm:mb-6">
              <span className="font-mono font-semibold text-[#fb7185]">
                Guild {activeGuild.code} · {activeGuild.focus}
              </span>
              <span className="font-mono text-[12px] sm:text-[12.5px] font-medium">{CHAPTER_DATA.brand.coordinates}</span>
            </div>

            <h3
              key={`heading-${activeGuild.id}`}
              className="clip-line-fast text-[clamp(30px,3.6vw,50px)] font-normal leading-[1.04] tracking-[-0.03em] text-white mb-3.5 sm:mb-4"
            >
              {activeGuild.name}
            </h3>
            <p className="text-[16px] sm:text-[18px] leading-[1.55] text-white/78 max-w-[48ch] mb-6 sm:mb-8">
              {activeGuild.tagline}
            </p>

            <div className="pt-5 sm:pt-6 border-t border-white/12">
              <div className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#fb7185] mb-3.5">
                Core Production Stack
              </div>
              <div
                ref={chipsContainerRef}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
              >
                {activeGuild.stack.map((tech, idx) => (
                  <div
                    key={`${activeGuild.id}-${tech}`}
                    className="guild-stack-chip py-3 px-3 sm:py-3.5 sm:px-3.5 rounded-[12px] bg-white/[0.05] border border-white/12 hover:border-[#be123c]/70 transition-colors"
                  >
                    <div className="font-mono text-[11px] sm:text-[11.5px] font-semibold text-[#fb7185]/85 mb-1">
                      0{idx + 1}
                    </div>
                    <div className="text-[14px] sm:text-[14.5px] font-medium text-white">{tech}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 sm:pt-6 border-t border-white/12">
            <p className="text-[13.5px] sm:text-[14px] text-white/68">
              Open to all AIKTC departments · Weekly mentor code reviews
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenModal({ mode: 'join', preselectGuild: activeGuild.name })
              }
              className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-5 py-2.5 rounded-[11px] sm:rounded-[10px] bg-[#be123c] hover:bg-[#e11d48] text-white text-[14.5px] sm:text-[14px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] shadow-[0_12px_26px_-10px_rgba(190,18,60,0.5)] cursor-pointer border-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Apply to {activeGuild.name}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Complete 4-Guild Directory Blueprint */}
      <div className="py-12 sm:py-16 border-b border-[#2b0912]/12">
        <p className="font-mono text-[12px] uppercase tracking-[0.14em] font-semibold text-[#be123c] mb-4 sm:mb-3">
          Full Guild Blueprint
        </p>
        <div className="grid grid-cols-4 gap-4 sm:gap-6 max-[960px]:grid-cols-2 max-[560px]:grid-cols-1">
          {CHAPTER_DATA.guilds.map((g) => (
            <article
              key={g.id}
              className="pt-5 border-t border-[#2b0912]/15 flex flex-col justify-between gap-4 sm:gap-5 max-[560px]:rounded-[16px] max-[560px]:bg-white max-[560px]:border max-[560px]:border-[#2b0912]/10 max-[560px]:p-5 max-[560px]:shadow-[0_12px_26px_-18px_rgba(43,9,18,0.18)]"
            >
              <div>
                <div className="font-mono text-[12px] font-semibold text-[#be123c] mb-2">
                  {g.code} · {g.focus}
                </div>
                <h3 className="text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-[#2b0912] mb-2">
                  {g.name}
                </h3>
                <p className="text-[14.5px] sm:text-[15px] leading-[1.55] text-[#5a3842] mb-3.5 sm:mb-4">
                  {g.tagline}
                </p>
                <p className="text-[12.5px] sm:text-[13px] font-mono font-medium text-[#6e4b55]">
                  {g.stack.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal({ mode: 'join', preselectGuild: g.name })}
                className="self-start min-h-[44px] px-2.5 -ml-2.5 rounded-[9px] text-[14px] font-semibold text-[#2b0912] hover:text-[#be123c] hover:bg-[#be123c]/[0.06] bg-transparent border-0 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition-[color,background-color,transform] duration-150 active:scale-[0.97] max-[560px]:w-full max-[560px]:justify-between max-[560px]:ml-0 max-[560px]:px-3.5 max-[560px]:bg-[#f8f3f4] max-[560px]:border max-[560px]:border-[#2b0912]/10"
              >
                <span>Join {g.name}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* 4-Step Shipping Cycle + Vision */}
      <div className="pt-16">
        <div className="grid grid-cols-12 gap-8 mb-12 max-[860px]:grid-cols-1">
          <div className="col-span-5 max-[860px]:col-span-1">
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] font-semibold text-[#be123c] mb-2">
              How Every Guild Ships
            </p>
            <h2 className="text-[clamp(26px,2.8vw,38px)] font-normal leading-[1.1] tracking-[-0.03em] text-balance text-[#2b0912]">
              From problem framing to live public URL
            </h2>
          </div>
          <p className="col-span-7 max-[860px]:col-span-1 text-[16px] leading-[1.6] text-[#5a3842]">
            {CHAPTER_DATA.manifesto.vision}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-6 max-[860px]:grid-cols-2 max-[520px]:grid-cols-1">
          {CHAPTER_DATA.shippingCycle.map((phase) => (
            <div
              key={phase.step}
              className="rounded-[16px] bg-white border border-[#2b0912]/12 shadow-[0_14px_30px_-22px_rgba(43,9,18,0.16)] p-6"
            >
              <div className="font-mono text-[13px] font-semibold text-[#be123c] mb-3">
                Step {phase.step}
              </div>
              <h3 className="text-[20px] font-medium text-[#2b0912] mb-2">{phase.title}</h3>
              <p className="text-[15px] leading-[1.55] text-[#5a3842]">
                {phase.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
