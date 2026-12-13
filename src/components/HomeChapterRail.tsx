import { useEffect, useState } from 'react';
import { scrollToTarget } from '../hooks/useLenisScroll';

interface ChapterWaypoint {
  id: string;
  index: string;
  label: string;
}

const HOME_CHAPTERS: readonly ChapterWaypoint[] = [
  { id: 'hero', index: '00', label: 'Hero' },
  { id: 'split', index: '01', label: 'How We Build' },
  { id: 'manifesto-horizontal', index: '02', label: 'Manifesto' },
  { id: 'events-preview', index: '03', label: 'Events' },
  { id: 'home-team-flock', index: '04', label: 'Core Team' },
  { id: 'cta-faq-footer', index: '05', label: 'Join' },
];

interface HomeChapterRailProps {
  isDark: boolean;
}

export function HomeChapterRail({ isDark }: HomeChapterRailProps) {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    let rafPending = false;

    const updateActive = () => {
      rafPending = false;
      const probeY = window.innerHeight * 0.42;
      let current = HOME_CHAPTERS[0].id;

      for (let i = 0; i < HOME_CHAPTERS.length; i++) {
        const el = document.getElementById(HOME_CHAPTERS[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = HOME_CHAPTERS[i].id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const schedule = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    scrollToTarget(`#${id}`);
  };

  return (
    <nav
      aria-label="Home chapter index"
      className={`chapter-rail hidden min-[1320px]:flex ${isDark ? 'is-dark' : ''}`}
    >
      {HOME_CHAPTERS.map((chapter) => {
        const isActive = chapter.id === activeId;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => handleJump(chapter.id)}
            aria-current={isActive ? 'location' : undefined}
            aria-label={`Jump to chapter ${chapter.index}: ${chapter.label}`}
            className={`chapter-rail-item ${isActive ? 'is-active' : ''}`}
          >
            <span className="chapter-rail-label">{chapter.label}</span>
            <span className="chapter-rail-index">{chapter.index}</span>
            <span className="chapter-rail-tick" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
}
