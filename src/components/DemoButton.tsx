import type { CSSProperties } from 'react';

interface DemoButtonProps {
  label?: string;
  shortLabel?: string;
  large?: boolean;
  className?: string;
  style?: CSSProperties;
  labelClassName?: string;
  onClick?: () => void;
  ariaLabel?: string;
  tabIndex?: number;
}

export function DemoButton({
  label = 'Join Cohort',
  shortLabel,
  large = false,
  className = '',
  style,
  labelClassName,
  onClick,
  ariaLabel,
  tabIndex,
}: DemoButtonProps) {
  const classes = ['btn', large ? 'lg' : '', className].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      className={classes}
      style={style}
      onClick={onClick}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
    >
      <span className={labelClassName}>
        {shortLabel ? (
          <>
            <span className="lbl-full">{label}</span>
            <span className="lbl-short">{shortLabel}</span>
          </>
        ) : (
          label
        )}
      </span>
      <span className="dot" aria-hidden="true">
        <svg viewBox="0 0 12 12" fill="none">
          <path
            d="M4.5 2.5 8 6l-3.5 3.5"
            stroke="#2b0912"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
}
