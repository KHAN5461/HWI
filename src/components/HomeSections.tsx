import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
            { opacity: 0.9 },
            {
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: band,
                start: 'top 92%',
                end: 'top 35%',
                scrub: 0.4,
              },
            }
          );
        });
      });
    }, root);

    // Refresh ScrollTrigger once images/fonts settle so pinned sections stay aligned
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="relative z-[2]" style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}>
      {/* Seamless Eased Light-to-Dark Transition Band */}
      <div
        aria-hidden="true"
        className="w-full h-24 md:h-36"
        style={{
          background:
            'linear-gradient(to bottom, #ffffff 0%, #f5e6ea 24%, #821d38 52%, #240a11 78%, #0b0708 100%)',
        }}
      />

      {/* 02 · Horizontal Sideways Manifesto Scroll with Pop-In Chapter & Guild Stamps */}
      <div data-morph-band="manifesto">
        <HorizontalManifesto onNavigate={onNavigate} />
      </div>

      {/* Build Showcase Dual-Row Scroll Marquee */}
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

      <MorphBridge fromLabel="03 Events" toLabel="04 Core Team" />

      {/* 04 · Scroll-Animated Sticky-Title Parallax Team Gallery */}
      <div data-morph-band="team">
        <HomeTeamFlock onNavigate={onNavigate} />
      </div>

      <MorphBridge fromLabel="04 Core Team" toLabel="05 Join Cohort" />
    </div>
  );
}
