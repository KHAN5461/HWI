import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import { CHAPTER_DATA, type TeamMember } from '../data/chapterData';
import { LEAD_CARD_ACCENTS } from '../data/mediaAssets';
import { useFocusTrap } from '../hooks/useFocusTrap';

gsap.registerPlugin(ScrollTrigger);

interface TeamParallaxFlockProps {
  onNavigate?: (page: string) => void;
}

const LEAD_STAMP_ROTATIONS = ['-2.5deg', '2deg', '-1.8deg', '2.5deg', '-2deg', '1.8deg'] as const;

export function TeamParallaxFlock({ onNavigate }: TeamParallaxFlockProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardsGridRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const modalCardRef = useRef<HTMLDivElement | null>(null);

  const [selectedLead, setSelectedLead] = useState<TeamMember | null>(null);

  useFocusTrap(Boolean(selectedLead), modalCardRef, () => setSelectedLead(null));

  // Staggered GSAP ScrollTrigger card reveals (zero dead vertical gap)
  useEffect(() => {
    const section = sectionRef.current;
    const grid = cardsGridRef.current;
    if (!section || !grid) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(cards, { clearProps: 'all', opacity: 1, y: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          cards,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, section);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}px`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}px`);
  };

  const selectedAccent = selectedLead ? LEAD_CARD_ACCENTS[selectedLead.id] : null;

  return (
    <section
      ref={sectionRef}
      id="team-parallax-flock"
      className="team-split-section bg-[#0b0708] text-white py-14 md:py-20"
      data-dark-section="true"
      aria-label="Meet the HWI x AIKTC core team"
    >
      <div className="max-w-[1220px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Column: "Meet the core" + Chapter Stats */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start space-y-6">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-[9px] bg-[#be123c] text-white font-mono text-[11.5px] font-semibold tracking-[0.14em] uppercase">
              AIKTC · COHORT &apos;26–27
            </div>

            <h2 className="text-[clamp(40px,4.6vw,64px)] font-normal leading-[0.98] tracking-[-0.04em] text-white">
              Meet{' '}
              <span className="font-editorial-serif italic text-[#fb7185]">
                the
              </span>{' '}
              core
            </h2>

            <p className="text-[15.5px] leading-[1.6] text-white/68 max-w-[36ch]">
              Six student leads, four engineering divisions. Inspect any founding
              lead to view their focus tracks and verified chapter pass ID.
            </p>

            {/* Chapter Stats Grid */}
            <div className="grid grid-cols-3 gap-3 pt-5 border-t border-white/12">
              <div className="rounded-[14px] bg-white/[0.04] border border-white/10 p-4">
                <div className="font-mono text-[26px] font-medium text-white tabular-nums leading-none">
                  0{CHAPTER_DATA.team.length}
                </div>
                <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#fb7185]">
                  Core Leads
                </div>
              </div>
              <div className="rounded-[14px] bg-white/[0.04] border border-white/10 p-4">
                <div className="font-mono text-[26px] font-medium text-white tabular-nums leading-none">
                  0{CHAPTER_DATA.guilds.length}
                </div>
                <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#fb7185]">
                  Divisions
                </div>
              </div>
              <div className="rounded-[14px] bg-white/[0.04] border border-white/10 p-4">
                <div className="font-mono text-[22px] font-medium text-white tabular-nums leading-none">
                  26–27
                </div>
                <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#fb7185]">
                  Cohort
                </div>
              </div>
            </div>

            <div className="font-mono text-[12px] text-white/45 pt-1">
              {CHAPTER_DATA.brand.campus} · {CHAPTER_DATA.brand.coordinates}
            </div>
          </div>

          {/* Right Column: Staggered 6 Founding Lead Cards */}
          <div
            ref={cardsGridRef}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            {CHAPTER_DATA.team.map((member, idx) => {
              const accent = LEAD_CARD_ACCENTS[member.id];
              const isOffsetRight = idx % 2 === 1;
              return (
                <div
                  key={member.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={isOffsetRight ? 'sm:mt-6' : ''}
                >
                  <button
                    type="button"
                    onPointerMove={handleCardPointerMove}
                    onClick={() => setSelectedLead(member)}
                    className="event-glow-card flock-lead-card text-left w-full aspect-[3/4] transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      background:
                        accent?.surface ??
                        'linear-gradient(155deg, #1b0a0f 0%, #3a0d1c 100%)',
                    }}
                    aria-label={`Inspect profile for ${member.name}, ${member.role}`}
                  >
                    {accent?.portrait && (
                      <img
                        src={accent.portrait}
                        alt={accent.portraitAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="flock-lead-portrait"
                      />
                    )}
                    <div className="flock-lead-scrim" aria-hidden="true" />

                    <div className="relative z-10 flex items-center justify-between gap-3 w-full">
                      <span
                        className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
                        style={{ color: accent?.accent ?? '#fb7185' }}
                      >
                        0{idx + 1} · {member.guild}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-white/75 tabular-nums">
                        <span>#{accent?.credentialId.slice(-3) ?? `00${idx + 1}`}</span>
                        <ArrowUpRight
                          size={14}
                          className="text-white/80"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto pt-10">
                      <div
                        className="flock-name-stamp"
                        style={{
                          ['--tag-rot' as string]:
                            LEAD_STAMP_ROTATIONS[idx % LEAD_STAMP_ROTATIONS.length],
                        }}
                      >
                        {member.name}
                      </div>
                      <p className="mt-2.5 text-[14px] font-medium text-white/95">
                        {member.role}
                      </p>
                      <p className="mt-1 text-[12px] font-mono text-white/70">
                        {member.skills.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lead Profile Modal */}
      {selectedLead && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLead(null);
          }}
        >
          <div
            ref={modalCardRef}
            tabIndex={-1}
            className="modal-card outline-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-heading"
          >
            <div className="modal-header items-start">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                {selectedAccent?.portrait && (
                  <div
                    className="w-16 h-20 sm:w-[74px] sm:h-[90px] rounded-[13px] overflow-hidden border border-[#2b0912]/12 shrink-0 shadow-[0_10px_24px_-14px_rgba(43,9,18,0.45)]"
                    style={{ background: selectedAccent.surface }}
                  >
                    <img
                      src={selectedAccent.portrait}
                      alt={selectedAccent.portraitAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[50%_18%] block"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[12px] font-mono uppercase tracking-[0.14em] text-[#be123c] mb-1">
                    {selectedLead.guild} · Cohort {CHAPTER_DATA.brand.cohort}
                  </p>
                  <h3 id="lead-modal-heading" className="modal-title">
                    {selectedLead.name}
                  </h3>
                  <p className="text-[14px] font-medium text-[#523940] mt-1">
                    {selectedLead.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close shrink-0"
                onClick={() => setSelectedLead(null)}
                aria-label="Close lead profile"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p className="text-[15px] leading-[1.6] text-[#523940] mb-5">
              {selectedLead.bio}
            </p>

            <div className="rounded-[12px] bg-[#f7f4ee] border border-black/8 p-4 mb-5 space-y-2">
              <div className="text-[11.5px] font-mono uppercase tracking-[0.14em] text-[#be123c]">
                Focus &amp; Strengths
              </div>
              <div className="text-[14px] font-medium text-[#140d0f]">
                {selectedLead.skills.join(' · ')}
              </div>
              {selectedAccent && (
                <div className="pt-2 border-t border-black/8 flex items-center justify-between text-[12.5px] font-mono text-[#523940]">
                  <span>Official Pass ID</span>
                  <span className="text-[#140d0f] font-semibold">
                    {selectedAccent.credentialId}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    const credId = selectedAccent?.credentialId;
                    setSelectedLead(null);
                    if (credId) {
                      window.history.pushState(
                        null,
                        '',
                        `${window.location.pathname}?id=${encodeURIComponent(credId)}#verify`
                      );
                    }
                    onNavigate('verify');
                  }}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#be123c] hover:text-[#140d0f] bg-transparent border-0 cursor-pointer transition-colors"
                >
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>Verify in Registry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 rounded-[9px] bg-[#0b0708] hover:bg-[#be123c] text-white text-[13.5px] font-medium border-0 cursor-pointer transition-colors ml-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
