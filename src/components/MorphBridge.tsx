import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MorphBridgeProps {
  fromLabel: string;
  toLabel: string;
}

export function MorphBridge({ fromLabel, toLabel }: MorphBridgeProps) {
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const archRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bridge = bridgeRef.current;
    if (!bridge) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (archRef.current) {
          gsap.fromTo(
            archRef.current,
            {
              scaleX: 0.86,
              borderTopLeftRadius: '44px',
              borderTopRightRadius: '44px',
              opacity: 0.55,
            },
            {
              scaleX: 1,
              borderTopLeftRadius: '0px',
              borderTopRightRadius: '0px',
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: bridge,
                start: 'top 90%',
                end: 'bottom 35%',
                scrub: 0.4,
              },
            }
          );
        }

        if (lineRef.current) {
          gsap.fromTo(
            lineRef.current,
            { scaleX: 0.12, opacity: 0.25 },
            {
              scaleX: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: bridge,
                start: 'top 85%',
                end: 'bottom 40%',
                scrub: 0.35,
              },
            }
          );
        }

        if (glowRef.current) {
          gsap.fromTo(
            glowRef.current,
            { scale: 0.6, opacity: 0.15 },
            {
              scale: 1.15,
              opacity: 0.5,
              ease: 'none',
              scrollTrigger: {
                trigger: bridge,
                start: 'top 85%',
                end: 'bottom 35%',
                scrub: 0.4,
              },
            }
          );
        }
      });
    }, bridge);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={bridgeRef}
      aria-hidden="true"
      className="relative w-full h-24 md:h-28 bg-[#0b0708] overflow-hidden flex items-center justify-center select-none"
    >
      {/* Ambient crimson morph glow */}
      <div
        ref={glowRef}
        className="absolute w-[340px] h-[90px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(251, 113, 133, 0.26) 0%, rgba(190, 18, 60, 0.1) 55%, transparent 80%)',
          filter: 'blur(24px)',
        }}
      />

      {/* Morphing arch surface */}
      <div
        ref={archRef}
        className="w-full h-full flex flex-col items-center justify-center px-6 md:px-10 will-change-transform"
      >
        <div className="max-w-[1200px] w-full flex items-center gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 shrink-0">
            {fromLabel}
          </span>
          <div
            ref={lineRef}
            className="h-px flex-1 origin-center bg-gradient-to-r from-transparent via-[#fb7185]/60 to-transparent"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#fb7185]/75 shrink-0">
            {toLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
