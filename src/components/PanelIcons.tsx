// Icon-only controls for a code panel (owner, 2026-12-02): full screen (YouTube-like corner arrows,
// out to enter and in to exit) and a chevron that minimizes the panel to its header bar. Each has an
// aria-label and a small tooltip; the hit area is 44 x 44 px (the spec's touch-target minimum). Inline SVG in currentColor.
import './PanelIcons.css';

function Corners({ inward }: { inward: boolean }) {
  // Four corner brackets: pointing out (enter full screen) or in (exit).
  const d = inward
    ? 'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z'
    : 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z';
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

function Chevron({ down }: { down: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={down ? 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z' : 'M7.4 15.4 12 10.8l4.6 4.6L18 14l-6-6-6 6z'} fill="currentColor" />
    </svg>
  );
}

interface Props {
  className?: string;
  /** where the tooltip shows: above (bottom-right icon) or below (header icon) */
  tip?: 'above' | 'below';
}

export function MaximizeIcon({ max, onToggle, className = '', tip = 'above' }: Props & { max: boolean; onToggle: () => void }) {
  const text = max ? 'Exit full screen (f)' : 'Full screen (f)';
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label={max ? 'Exit full screen' : 'Full screen'} aria-pressed={max} onClick={onToggle}>
      <Corners inward={max} />
      <span className="panel-icon__tip" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}

export function MinimizeIcon({ min, onToggle, className = '', tip = 'below' }: Props & { min: boolean; onToggle: () => void }) {
  const text = min ? 'Show the code' : 'Minimize the code';
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label={text} aria-expanded={!min} onClick={onToggle}>
      <Chevron down={min} />
      <span className="panel-icon__tip" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}
