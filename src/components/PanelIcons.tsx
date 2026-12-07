// Icon-only controls for a code panel (owner, 2026-12-02): full screen (YouTube-like corner arrows,
// out to enter and in to exit) and a chevron that minimizes the panel to its header bar. Each has an
// aria-label and a small tooltip; the hit area is 44 x 44 px (the spec's touch-target minimum). Inline SVG in currentColor.
import './PanelIcons.css';
import { useCodeTheme } from '../hooks/useCodeTheme';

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

function Sun() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.2" fill="currentColor" />
      <path
        d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Moon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8z" fill="currentColor" />
    </svg>
  );
}

/**
 * Light / dark code areas (owner, 2026-12-02): a sun while the code is dark (switches to light), a
 * moon while it is light. One choice for every code area (src/hooks/useCodeTheme.ts).
 */
export function CodeThemeIcon({ className = '', tip = 'above' }: Props) {
  const [theme, toggle] = useCodeTheme();
  const text = theme === 'dark' ? 'Switch editor to light theme' : 'Switch editor to dark theme';
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label={text} data-testid="code-theme" onClick={toggle}>
      {theme === 'dark' ? <Sun /> : <Moon />}
      <span className="panel-icon__tip" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}

function CopyGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="8.5" y="8.5" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M15.5 5.5V5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ResetGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M4 3.5v4.5h4.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Copy the editor's code (owner, 2026-12-07). After a copy the icon is a check and the tooltip says
 * "Copied ✓" for 2 seconds; if the browser blocks the clipboard, the parent selects the code instead
 * and the tooltip says how to copy it.
 */
export function CopyCodeIcon({ state, onCopy, className = '', tip = 'above' }: Props & { state: 'idle' | 'copied' | 'failed'; onCopy: () => void }) {
  const text = state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Code selected: press Ctrl+C (Cmd+C) to copy' : 'Copy code';
  return (
    <button
      type="button"
      className={`panel-icon panel-icon--tip-${tip}${state !== 'idle' ? ' panel-icon--tip-show' : ''} ${className}`}
      aria-label="Copy code"
      data-testid="copy-code"
      onClick={onCopy}
    >
      {state === 'copied' ? <CheckGlyph /> : <CopyGlyph />}
      <span className="panel-icon__tip" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}

/** Put the starter code back (owner, 2026-12-07); the editor then offers Undo for a few seconds. */
export function ResetCodeIcon({ onReset, className = '', tip = 'above' }: Props & { onReset: () => void }) {
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label="Reset code" data-testid="reset-code" onClick={onReset}>
      <ResetGlyph />
      <span className="panel-icon__tip" aria-hidden="true">
        Reset code
      </span>
    </button>
  );
}

function FolderGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

function FloppyGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 3.5h11l3.5 3.5v11.5a2 2 0 0 1-2 2h-12.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
      <path d="M8 3.5v4.5h7V3.5M7.5 20.5v-6h9v6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

/** Open a code file from this device (owner, 2026-12-07). */
export function OpenFileIcon({ onOpen, className = '', tip = 'above' }: Props & { onOpen: () => void }) {
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label="Open a file" data-testid="open-file" onClick={onOpen}>
      <FolderGlyph />
      <span className="panel-icon__tip" aria-hidden="true">
        Open a file
      </span>
    </button>
  );
}

/** Save the code to a file the student picks (owner, 2026-12-07). */
export function SaveFileIcon({ onSave, className = '', tip = 'above' }: Props & { onSave: () => void }) {
  return (
    <button type="button" className={`panel-icon panel-icon--tip-${tip} ${className}`} aria-label="Save to a file" data-testid="save-file" onClick={onSave}>
      <FloppyGlyph />
      <span className="panel-icon__tip" aria-hidden="true">
        Save to a file (Ctrl+S)
      </span>
    </button>
  );
}
