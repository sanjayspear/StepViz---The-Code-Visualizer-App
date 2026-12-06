// The "Install Ollama" popup on startup (owner, 2026-12-06): desktop only, every app load, until the student ticks
// "Do not show again" and closes it. Not shown when Ollama already answers with at least one model installed.
// The choice is stored as stepviz.ollamaPrompt.dismissed = "1"; with storage blocked it lasts for the session.
import { useSyncExternalStore } from 'react';
import { checkOllama } from './setup';
import { getAiSettings } from './settings';

export const PROMPT_KEY = 'stepviz.ollamaPrompt.dismissed';
/** Browser automation (the test suite) sees the popup only when a test sets window[PROMPT_TEST_FLAG] = true. */
export const PROMPT_TEST_FLAG = '__stepvizOllamaPromptTest';
export const PROMPT_CHECK_MS = 2_000;

let sessionDismissed = false;

export function isPromptDismissed(): boolean {
  try {
    if (window.localStorage.getItem(PROMPT_KEY) === '1') return true;
  } catch {
    /* storage blocked: the session flag below */
  }
  try {
    if (window.sessionStorage.getItem(PROMPT_KEY) === '1') return true;
  } catch {
    /* also blocked */
  }
  return sessionDismissed;
}

/** "Do not show again": stored for good, or for this session when storage is blocked. */
export function dismissPrompt() {
  sessionDismissed = true;
  try {
    window.localStorage.setItem(PROMPT_KEY, '1');
    return;
  } catch {
    /* fall back below */
  }
  try {
    window.sessionStorage.setItem(PROMPT_KEY, '1');
  } catch {
    /* memory only */
  }
}

/** AI settings: "Show the install popup on startup" turned back on. */
export function undismissPrompt() {
  sessionDismissed = false;
  try {
    window.localStorage.removeItem(PROMPT_KEY);
  } catch {
    /* nothing stored */
  }
  try {
    window.sessionStorage.removeItem(PROMPT_KEY);
  } catch {
    /* nothing stored */
  }
  notify();
}

/** A desktop or laptop: at least 900 px wide with a fine pointer (mouse or trackpad). */
export function isDesktop(): boolean {
  return window.matchMedia('(min-width: 900px)').matches && window.matchMedia('(pointer: fine)').matches;
}

function automationOptedOut(): boolean {
  return navigator.webdriver && (window as unknown as Record<string, unknown>)[PROMPT_TEST_FLAG] !== true;
}

/** Ollama answers within 2 seconds with at least one model installed. */
export async function ollamaReady(): Promise<boolean> {
  const r = await checkOllama(getAiSettings().model, undefined, PROMPT_CHECK_MS);
  return (r.kind === 'connected' || r.kind === 'no-model') && r.models.length > 0;
}

/** Should this page load offer the popup? (Checks Ollama last, only when everything else says yes.) */
export async function shouldOfferPrompt(): Promise<boolean> {
  if (automationOptedOut() || !isDesktop() || isPromptDismissed()) return false;
  return !(await ollamaReady());
}

// ---- opening it from elsewhere (AI settings) ----
let openRequests = 0;
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((fn) => fn());
}
export function openOllamaPrompt() {
  openRequests++;
  notify();
}
export function useOpenRequests(): number {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => openRequests,
  );
}
export function usePromptDismissed(): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    isPromptDismissed,
  );
}
export const notifyPromptChange = notify;
