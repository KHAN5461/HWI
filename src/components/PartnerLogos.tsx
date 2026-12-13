import type { CSSProperties } from 'react';

const CELL_DELAYS = [
  '1.25s',
  '1.32s',
  '1.39s',
  '1.46s',
  '1.42s',
  '1.49s',
  '1.56s',
  '1.63s',
] as const;

function delayStyle(delay: string): CSSProperties {
  return { '--d': delay } as CSSProperties;
}

interface PartnerLogosProps {
  onNavigate: (page: string) => void;
}

export function PartnerLogos({ onNavigate }: PartnerLogosProps) {
  return (
    <div className="logos" aria-label="HWI x AIKTC engineering guilds and chapter pillars">
      {/* 1. TECH PIRATES */}
      <button
        type="button"
        onClick={() => onNavigate('guilds')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[0])}
        aria-label="Explore Tech Pirates guild"
      >
        <span className="logo-mark">
          <svg viewBox="0 0 26 20" fill="none" aria-hidden="true">
            <path
              d="M7 5 2.5 10 7 15M19 5 23.5 10 19 15M15 4 11 16"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="logo-txt">TECH PIRATES</span>
        </span>
      </button>

      {/* 2. Neural Forge */}
      <button
        type="button"
        onClick={() => onNavigate('guilds')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[1])}
        aria-label="Explore Neural Forge guild"
      >
        <span className="logo-mark logo-nordhavn">Neural Forge</span>
      </button>

      {/* 3. PIXEL & MOTION */}
      <button
        type="button"
        onClick={() => onNavigate('guilds')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[2])}
        aria-label="Explore Pixel and Motion guild"
      >
        <span className="logo-mark">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="1.5" y="8" width="4" height="10" rx="0.6" fill="currentColor" />
            <rect x="8" y="3" width="4" height="15" rx="0.6" fill="currentColor" />
            <rect x="14.5" y="6" width="4" height="12" rx="0.6" fill="currentColor" />
          </svg>
          <span className="logo-txt">PIXEL &amp; MOTION</span>
        </span>
      </button>

      {/* 4. CLOUD & CYBER */}
      <button
        type="button"
        onClick={() => onNavigate('guilds')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[3])}
        aria-label="Explore Cloud and Cyber guild"
      >
        <span className="logo-mark logo-kelpway">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <polygon
              points="10,3 18,17 2,17"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </svg>
          <span className="logo-txt">CLOUD</span>
        </span>
      </button>

      {/* 5. AIKTC */}
      <button
        type="button"
        onClick={() => onNavigate('team')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[4])}
        aria-label="AIKTC campus chapter leadership"
      >
        <span className="logo-mark logo-tideline">AIKTC</span>
      </button>

      {/* 6. HACKWITHINDIA */}
      <button
        type="button"
        onClick={() => onNavigate('partners')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[5])}
        aria-label="HackWithIndia chapter partners"
      >
        <span className="logo-mark">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M4.5 3v14M15.5 3v14M4.5 10h11"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="square"
            />
          </svg>
          <span className="logo-txt">HACKWITHINDIA</span>
        </span>
      </button>

      {/* 7. buildathon */}
      <button
        type="button"
        onClick={() => onNavigate('events')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[6])}
        aria-label="Explore buildathons and events"
      >
        <span className="logo-mark logo-seaflux">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="2.1" />
            <circle cx="10" cy="10" r="2.6" fill="currentColor" />
          </svg>
          <span className="logo-txt">buildathon</span>
        </span>
      </button>

      {/* 8. NEW PANVEL */}
      <button
        type="button"
        onClick={() => onNavigate('verify')}
        className="logo-cell logo-cell-btn fade-up"
        style={delayStyle(CELL_DELAYS[7])}
        aria-label="Verify AIKTC New Panvel chapter pass"
      >
        <span className="logo-mark logo-porterra">
          <svg viewBox="0 0 24 20" fill="none" aria-hidden="true">
            <path d="M1 17 8.5 5.5 13 12 16 7.5 23 17Z" fill="currentColor" />
          </svg>
          <span className="logo-txt">NEW PANVEL</span>
        </span>
      </button>
    </div>
  );
}
