// A small minimap (owner, 2026-12-02): a narrow overview of the whole program on the right edge of
// a code area that scrolls, with a shaded box for the part in view. Click or drag on it to scroll.
// Drawn on a canvas, no library. Shown only when the code is longer than the area, the area is wide
// enough, and not on phones. Decorative for screen readers: keyboard users scroll as usual.
import { useEffect, useRef, useState } from 'react';
import { PHONE_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import type { Token } from './highlight';
import { useCodeTheme } from '../hooks/useCodeTheme';

export const MINIMAP_WIDTH = 72;
/** The code area must be at least this wide (px) for the minimap to show. */
export const MINIMAP_MIN_AREA = 560;
const LINE_H = 3; // px per line at most; fewer when the program is long
const CHAR_W = 1; // px per character
const PAD = 6;

interface Props {
  /** The element that scrolls (CodeMirror's .cm-scroller). */
  scroller: HTMLElement | null;
  /** The whole code area (for its width; the minimap sits inside it). */
  area: HTMLElement | null;
  lines: Token[][];
  /** A line to mark (1-based), e.g. the cursor's line. */
  markLine?: number;
  /** Tells the parent whether the minimap shows (to make room for it). */
  onShowChange?: (show: boolean) => void;
}

const COLOR_VARS: Record<string, string> = {
  '': '--color-code-text',
  'tok-keyword': '--tok-keyword',
  'tok-string': '--tok-string',
  'tok-number': '--tok-number',
  'tok-comment': '--tok-comment',
  'tok-function': '--tok-function',
  'tok-type': '--tok-type',
  'tok-operator': '--tok-operator',
  'tok-punctuation': '--tok-punctuation',
  'tok-property': '--tok-property',
};

export function Minimap({ scroller, area, lines, markLine, onShowChange }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phone = useMediaQuery(PHONE_QUERY);
  const [box, setBox] = useState({ long: false, wide: false, height: 0 });
  const [, setScrollTick] = useState(0);
  // Redraw in the other colors when the code areas switch between light and dark.
  useCodeTheme();
  const show = !phone && box.long && box.wide;

  // Long and wide enough? Watch the scroller's size and content.
  useEffect(() => {
    if (!scroller) return;
    const measure = () => {
      setBox({ long: scroller.scrollHeight > scroller.clientHeight + 1, wide: (area ?? scroller).clientWidth >= MINIMAP_MIN_AREA, height: scroller.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(scroller);
    if (area) ro.observe(area);
    if (scroller.firstElementChild) ro.observe(scroller.firstElementChild);
    const onScroll = () => setScrollTick((n) => n + 1);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [scroller, area, lines]);

  useEffect(() => onShowChange?.(show), [show, onShowChange]);

  const lineH = lines.length ? Math.max(1, Math.min(LINE_H, (box.height - 2 * PAD) / lines.length)) : LINE_H;

  // Draw: the lines in their colors, the running / cursor line, and the box for the part in view.
  useEffect(() => {
    const c = canvas.current;
    if (!c || !show || !scroller) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = MINIMAP_WIDTH * dpr;
    c.height = box.height * dpr;
    const g = c.getContext('2d');
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, MINIMAP_WIDTH, box.height);
    // Read the colors from the minimap itself: inside a light code area they are the light ones.
    const css = getComputedStyle(c);
    const color = (cls: string) => css.getPropertyValue(COLOR_VARS[cls] ?? '--color-code-text').trim() || '#e8e8f4';
    if (markLine) {
      g.fillStyle = css.getPropertyValue('--color-active-line').trim() || '#34347a';
      g.fillRect(0, PAD + (markLine - 1) * lineH, MINIMAP_WIDTH, Math.max(lineH, 2));
    }
    lines.forEach((tokens, i) => {
      let x = PAD;
      for (const tok of tokens) {
        const w = tok.text.length * CHAR_W;
        if (tok.text.trim() !== '' && x < MINIMAP_WIDTH - PAD) {
          g.globalAlpha = 0.85;
          g.fillStyle = color(tok.cls);
          g.fillRect(x, PAD + i * lineH, Math.min(w, MINIMAP_WIDTH - PAD - x), Math.max(1, lineH - 1));
        }
        x += w;
      }
    });
    g.globalAlpha = 1;
    // The part in view, mapped onto the drawn lines.
    const mapH = lines.length * lineH;
    const top = PAD + (scroller.scrollTop / scroller.scrollHeight) * mapH;
    const h = Math.max(8, (scroller.clientHeight / scroller.scrollHeight) * mapH);
    g.fillStyle = css.getPropertyValue('--code-view-fill').trim() || 'rgba(255, 255, 255, 0.12)';
    g.fillRect(0, top, MINIMAP_WIDTH, h);
    g.strokeStyle = css.getPropertyValue('--code-view-stroke').trim() || 'rgba(255, 255, 255, 0.35)';
    g.strokeRect(0.5, top + 0.5, MINIMAP_WIDTH - 1, h - 1);
  });

  if (!show) return null;

  /** Scroll so that the clicked point of the map is in the middle of the view. */
  const scrollTo = (clientY: number) => {
    if (!scroller || !canvas.current) return;
    const y = clientY - canvas.current.getBoundingClientRect().top - PAD;
    const mapH = Math.max(1, lines.length * lineH);
    scroller.scrollTop = (y / mapH) * scroller.scrollHeight - scroller.clientHeight / 2;
  };

  return (
    <canvas
      ref={canvas}
      className="minimap"
      data-testid="minimap"
      aria-hidden="true"
      style={{ width: MINIMAP_WIDTH, height: box.height }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        scrollTo(e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) scrollTo(e.clientY);
      }}
    />
  );
}
