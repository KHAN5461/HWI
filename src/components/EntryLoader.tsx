import { useEffect, useRef, useState } from 'react';

function easeIO(x: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function EntryLoader() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDone(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth <= 820;
    const GC = isMobile ? 5 : 10;
    const BAR = 280;
    const STAG = isMobile ? 90 : 52;
    const DUR = (GC - 1) * STAG + BAR;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const drawCells = (ms: number) => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fdf4f5';

      for (let c = 0; c < GC; c++) {
        const p = easeIO(clamp01((ms - c * STAG) / BAR));
        if (p < 1) {
          const x0 = Math.round((c * W) / GC);
          const x1 = Math.round(((c + 1) * W) / GC);
          const y0 = Math.round(p * H);
          ctx.fillRect(x0, y0, x1 - x0, H - y0);
        }
      }
    };

    // Draw initial covered state immediately
    drawCells(0);

    let raf = 0;
    const startTimer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const ms = now - start;
        drawCells(ms);
        if (ms < DUR) {
          raf = requestAnimationFrame(tick);
        } else {
          setDone(true);
        }
      };
      raf = requestAnimationFrame(tick);
    }, 120);

    return () => {
      window.clearTimeout(startTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (done) return null;

  return (
    <canvas
      ref={canvasRef}
      id="cells"
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none block w-full h-full"
    />
  );
}
