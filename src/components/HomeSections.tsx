import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import type { ModalContext } from './DemoModal';
import { EchoMarqueeSection } from './EchoMarqueeSection';
import { HorizontalManifesto } from './HorizontalManifesto';
import { HomeTeamFlock } from './HomeTeamFlock';
import { MorphBridge } from './MorphBridge';
import { PeelingEventStack } from './PeelingEventStack';

gsap.registerPlugin(ScrollTrigger);

interface HomeSectionsProps {
  onNavigate: (page: string) => void;
  onOpenModal: (ctx: ModalContext) => void;
}

export function HomeSections({ onNavigate, onOpenModal }: HomeSectionsProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dirSectionRef = useRef<HTMLElement | null>(null);
  const dirRuleRef = useRef<HTMLSpanElement | null>(null);
  const dirCardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const bands = Array.from(root.querySelectorAll<HTMLElement>('[data-morph-band]'));
        bands.forEach((band) => {
          gsap.fromTo(
            band,
            {
              opacity: 0.88,
            },
            {
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: band,
                start: 'top 92%',
                end: 'top 30%',
                scrub: 0.45,
              },
            }
          );
        });

        // Velocity-reactive skew on non-pinned directory cards
        const dirCards = dirCardRefs.current.filter(Boolean) as HTMLButtonElement[];
        if (dirCards.length > 0) {
          const setSkew = gsap.quickTo(dirCards, 'skewY', {
            duration: 0.35,
            ease: 'power3.out',
          });
          ScrollTrigger.create({
            trigger: dirSectionRef.current ?? root,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              const v = self.getVelocity();
              const clamped = Math.max(-2.5, Math.min(2.5, v / 450));
              setSkew(clamped);
            },
            onLeave: () => setSkew(0),
            onLeaveBack: () => setSkew(0),
          });
        }
      });
    }, root);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  useEffect(() => {
    const section = dirSectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const cards = dirCardRefs.current.filter(Boolean) as HTMLButtonElement[];

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (dirRuleRef.current) {
          gsap.fromTo(
            dirRuleRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.85,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }

        gsap.fromTo(
          cards,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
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

  return (
    <div ref={rootRef} className="relative z-[2]" style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}>
      {/* Seamless Light-to-Dark Transition Band */}
      <div
        aria-hidden="true"
        className="w-full h-24 md:h-32"
        style={{
          background: 'linear-gradient(to bottom, #ffffff 0%, #1a090e 58%, #0b0708 100%)',
        }}
      />

      {/* 02 · Horizontal Sideways Manifesto Scroll with Pop-In Chapter & Guild Stamps */}
      <div data-morph-band="manifesto">
        <HorizontalManifesto onNavigate={onNavigate} />
      </div>

      {/* Echo-inspired Dual-Row Scroll Marquee + Character-by-Character Statement */}
      <EchoMarqueeSection />

      <MorphBridge fromLabel="02 Manifesto" toLabel="03 Events" />

      {/* 03 · Stacking Event Cards with Sticky Stage & Jump Controls */}
      <div data-morph-band="events">
        <PeelingEventStack
          variant="home"
          onNavigate={onNavigate}
          onOpenModal={onOpenModal}
        />
      </div>

      <MorphBridge fromLabel="03 Events" toLabel="04 Team" />

      {/* 04 · Scroll-Animated Sticky-Title Parallax Team Gallery */}
      <div data-morph-band="team">
        <HomeTeamFlock onNavigate={onNavigate} />
      </div>

      <MorphBridge fromLabel="04 Team" toLabel="05 Directory" />

      {/* Quick Chapter Directory Strip (Glowcard-inspired) */}
      <section
        ref={dirSectionRef}
        data-dark-section="true"
        data-morph-band="directory"
        className="hidden bg-[#0b0708] text-white pb-24 pt-6"
      >
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <div className="relative pt-10 grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
            <span
              ref={dirRuleRef}
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-px bg-white/12 origin-left block"
            />
            {[
              {
                label: 'Core Team',
                detail: `${CHAPTER_DATA.team.length} student leads`,
                page: 'team',
                isMono: false,
                gradient: 'linear-gradient(137deg, #be123c 0%, #fb7185 50%, #fda4af 100%)',
              },
              {
                label: 'Starter Kits',
                detail: `${CHAPTER_DATA.resources.length} curated build kits`,
                page: 'resources',
                isMono: false,
                gradient: 'linear-gradient(137deg, #e11d48 0%, #f43f5e 50%, #fb923c 100%)',
              },
              {
                label: 'Verify Every Record',
                detail: CHAPTER_DATA.verify.formatExample,
                page: 'verify',
                isMono: true,
                gradient: 'linear-gradient(137deg, #9f1239 0%, #fb7185 50%, #ffffff 100%)',
              },
              {
                label: 'Partner Tiers',
                detail: `${CHAPTER_DATA.partners.tiers.length} sponsor tracks`,
                page: 'partners',
                isMono: false,
                gradient: 'linear-gradient(137deg, #881337 0%, #e11d48 50%, #fda4af 100%)',
              },
            ].map((item, idx) => (
              <div key={item.page} className="relative group">
                <div
                  aria-hidden="true"
                  className="absolute inset-1 rounded-[22px] opacity-20 group-hover:opacity-45 transition-opacity duration-300 pointer-events-none"
                  style={{ background: item.gradient, filter: 'blur(26px)' }}
                />
                <button
                  type="button"
                  ref={(el) => {
                    dirCardRefs.current[idx] = el;
                  }}
                  onClick={() => onNavigate(item.page)}
                  className="relative z-10 w-full text-left min-h-[108px] rounded-[20px] p-5 border-2 border-transparent transition-transform duration-200 group-hover:-translate-y-1 active:scale-[0.98] cursor-pointer flex flex-col justify-between"
                  style={{
                    background: `linear-gradient(#130b0e, #130b0e) padding-box, ${item.gradient} border-box`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[16px] font-semibold text-white mb-2 whitespace-nowrap">
                    <span>{item.label}</span>
                    {item.page === 'verify' ? (
                      <ShieldCheck size={17} className="text-[#fb7185] shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight
                        size={17}
                        className="text-white/55 group-hover:text-[#fb7185] transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div
                    className={`text-[13.5px] text-white/65 ${
                      item.isMono ? 'font-mono text-[12px]' : ''
                    }`}
                  >
                    {item.detail}
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
