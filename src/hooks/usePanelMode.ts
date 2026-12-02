// Maximize / minimize for a screen's code panel (owner, 2026-12-02): 'max' fills the content area,
// 'min' leaves just the panel's header bar. F toggles full screen when the student is not typing
// (so it never clashes with the editor or a text field); Esc always exits it. Remembered per screen
// in localStorage as a layout preference only (never any code).
import { useCallback, useEffect, useState } from 'react';

export type PanelMode = 'normal' | 'max' | 'min';
export type PanelScreen = 'home' | 'step' | 'practice';

const key = (screen: PanelScreen) => `stepviz.panel.${screen}`;

function read(screen: PanelScreen): PanelMode {
  try {
    const v = window.localStorage.getItem(key(screen));
    return v === 'max' || v === 'min' ? v : 'normal';
  } catch {
    return 'normal';
  }
}

/** Typing somewhere (the editor, a text field, a select): F is a letter there, not a shortcut. */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * The panel's mode for one screen. overlay: full screen covers the page (Home, Practice), so the page
 * behind it does not scroll meanwhile.
 */
export function usePanelMode(screen: PanelScreen, opts: { overlay?: boolean } = {}) {
  const [mode, setModeState] = useState<PanelMode>(() => read(screen));
  const setMode = useCallback(
    (next: PanelMode) => {
      setModeState(next);
      try {
        window.localStorage.setItem(key(screen), next);
      } catch {
        // Not saved; it still applies for this visit.
      }
    },
    [screen],
  );
  const toggleMax = useCallback(() => setMode(mode === 'max' ? 'normal' : 'max'), [mode, setMode]);
  const toggleMin = useCallback(() => setMode(mode === 'min' ? 'normal' : 'min'), [mode, setMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode === 'max') {
        setMode('normal');
        return;
      }
      if ((e.key === 'f' || e.key === 'F') && !e.altKey && !e.ctrlKey && !e.metaKey && !isTyping(e.target)) {
        e.preventDefault();
        toggleMax();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, setMode, toggleMax]);

  // Full screen over the page: the page behind stays still.
  useEffect(() => {
    if (!opts.overlay || mode !== 'max') return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [opts.overlay, mode]);

  return { mode, setMode, toggleMax, toggleMin };
}
