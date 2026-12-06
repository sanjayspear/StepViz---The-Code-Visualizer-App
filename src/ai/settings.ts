// The student's AI choices, kept in this browser (stepviz.ai.v1): whether AI explanations are on, whether they
// said "Not now" to the setup card (then it never shows again by itself), and which model to use. Every read and
// write is in try/catch; with storage blocked the choices last for the visit.
import { useSyncExternalStore } from 'react';
import { AI_MODELS, DEFAULT_MODEL } from './config';

export const AI_SETTINGS_KEY = 'stepviz.ai.v1';

export interface AiSettings {
  /** AI explanations are on (the student connected Ollama); off by default */
  enabled: boolean;
  /** the student chose "Not now, use basic explanations" */
  dismissed: boolean;
  /** the Ollama model to use */
  model: string;
}

export const DEFAULT_AI_SETTINGS: AiSettings = { enabled: false, dismissed: false, model: DEFAULT_MODEL };

export function parseAiSettings(raw: string | null): AiSettings {
  try {
    const p: unknown = raw ? JSON.parse(raw) : null;
    if (typeof p !== 'object' || p === null) return { ...DEFAULT_AI_SETTINGS };
    const o = p as Record<string, unknown>;
    return {
      enabled: o.enabled === true,
      dismissed: o.dismissed === true,
      model: AI_MODELS.some((m) => m.id === o.model) ? (o.model as string) : DEFAULT_MODEL,
    };
  } catch {
    return { ...DEFAULT_AI_SETTINGS };
  }
}

let memory: string | null = null;
let current: AiSettings = load();
const listeners = new Set<() => void>();

function load(): AiSettings {
  try {
    return parseAiSettings(window.localStorage.getItem(AI_SETTINGS_KEY));
  } catch {
    return parseAiSettings(memory);
  }
}

export function getAiSettings(): AiSettings {
  return current;
}

export function setAiSettings(change: Partial<AiSettings>) {
  current = { ...current, ...change };
  const text = JSON.stringify(current);
  try {
    window.localStorage.setItem(AI_SETTINGS_KEY, text);
  } catch {
    memory = text;
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function useAiSettings(): AiSettings {
  return useSyncExternalStore(subscribe, getAiSettings);
}
