// Light or dark code areas (owner, 2026-12-02). One choice for every code area in the app: it lives on
// <html data-code-theme="light"> (set before the first paint by public/code-theme.js) and in
// localStorage (stepviz.codeTheme, a layout choice only). The CSS gives the light colors to .code-area
// elements only, so the page around the code never changes. Dark, today's look, is the default.
import { useCallback, useSyncExternalStore } from 'react';

export type CodeTheme = 'dark' | 'light';

const KEY = 'stepviz.codeTheme';
const listeners = new Set<() => void>();

function current(): CodeTheme {
  return document.documentElement.getAttribute('data-code-theme') === 'light' ? 'light' : 'dark';
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function setCodeTheme(theme: CodeTheme) {
  if (theme === 'light') document.documentElement.setAttribute('data-code-theme', 'light');
  else document.documentElement.removeAttribute('data-code-theme');
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    // Not saved; the choice still applies for this visit.
  }
  listeners.forEach((fn) => fn());
}

export function useCodeTheme() {
  const theme = useSyncExternalStore(subscribe, current, () => 'dark' as CodeTheme);
  const toggle = useCallback(() => setCodeTheme(current() === 'light' ? 'dark' : 'light'), []);
  return [theme, toggle] as const;
}
