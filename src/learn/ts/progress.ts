// Learn TypeScript progress (owner, 2026-12-04), kept only in this browser: lessons seen, modules
// completed, and quiz / mock history (scores only). Every read and write is in try/catch: with
// storage blocked (private browsing) the course still works for the visit. Never any code.
import { useCallback, useEffect, useState } from 'react';

export const LEARN_KEY = 'stepviz.learnts.v1';

export interface QuizRecord {
  /** 'mock' or 'practice' (Senior Interview Challenge), or a module slug (module quiz) */
  kind: string;
  /** when it finished (ISO date and time) */
  at: string;
  score: number;
  total: number;
  /** module number -> [right, asked] */
  byModule: Record<string, [number, number]>;
  seconds?: number;
}

export interface LearnProgress {
  version: 1;
  /** "<slug>/<lesson number>" -> true */
  seen: Record<string, true>;
  /** module slug -> true */
  completed: Record<string, true>;
  history: QuizRecord[];
}

export const EMPTY_LEARN: LearnProgress = { version: 1, seen: {}, completed: {}, history: [] };
/** Only the most recent results are kept. */
export const MAX_HISTORY = 50;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Stored data, checked; anything odd is left out (never throws). */
export function parseLearn(raw: string | null): LearnProgress {
  if (!raw) return { ...EMPTY_LEARN, seen: {}, completed: {}, history: [] };
  try {
    const p: unknown = JSON.parse(raw);
    if (!isObj(p) || p.version !== 1) return { ...EMPTY_LEARN, seen: {}, completed: {}, history: [] };
    const out: LearnProgress = { version: 1, seen: {}, completed: {}, history: [] };
    if (isObj(p.seen)) for (const [k, v] of Object.entries(p.seen)) if (v === true && /^[a-z0-9-]+\/\d+$/.test(k)) out.seen[k] = true;
    if (isObj(p.completed)) for (const [k, v] of Object.entries(p.completed)) if (v === true && /^[a-z0-9-]+$/.test(k)) out.completed[k] = true;
    if (Array.isArray(p.history)) {
      for (const h of p.history.slice(-MAX_HISTORY)) {
        if (!isObj(h) || typeof h.kind !== 'string' || typeof h.at !== 'string' || typeof h.score !== 'number' || typeof h.total !== 'number' || !isObj(h.byModule)) continue;
        const byModule: Record<string, [number, number]> = {};
        for (const [m, v] of Object.entries(h.byModule)) if (Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number')) byModule[m] = [v[0], v[1]];
        out.history.push({ kind: h.kind, at: h.at, score: h.score, total: h.total, byModule, ...(typeof h.seconds === 'number' ? { seconds: h.seconds } : {}) });
      }
    }
    return out;
  } catch {
    return { ...EMPTY_LEARN, seen: {}, completed: {}, history: [] };
  }
}

export function loadLearn(): LearnProgress {
  try {
    return parseLearn(window.localStorage.getItem(LEARN_KEY));
  } catch {
    return parseLearn(null);
  }
}

export function saveLearn(data: LearnProgress) {
  try {
    window.localStorage.setItem(LEARN_KEY, JSON.stringify(data));
  } catch {
    // Storage blocked: progress lasts for this visit only.
  }
}

export function useLearnProgress() {
  const [data, setData] = useState<LearnProgress>(loadLearn);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LEARN_KEY) setData(loadLearn());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const change = useCallback((fn: (d: LearnProgress) => LearnProgress) => {
    setData((prev) => {
      const next = fn(prev);
      if (next !== prev) saveLearn(next);
      return next;
    });
  }, []);

  const markSeen = useCallback(
    (slug: string, lesson: number) => change((d) => (d.seen[`${slug}/${lesson}`] ? d : { ...d, seen: { ...d.seen, [`${slug}/${lesson}`]: true } })),
    [change],
  );
  const setCompleted = useCallback(
    (slug: string, done: boolean) =>
      change((d) => {
        if (!!d.completed[slug] === done) return d;
        const completed = { ...d.completed };
        if (done) completed[slug] = true;
        else delete completed[slug];
        return { ...d, completed };
      }),
    [change],
  );
  const addResult = useCallback((r: QuizRecord) => change((d) => ({ ...d, history: [...d.history, r].slice(-MAX_HISTORY) })), [change]);

  return {
    data,
    isCompleted: (slug: string) => !!data.completed[slug],
    completedCount: Object.keys(data.completed).length,
    markSeen,
    setCompleted,
    addResult,
  };
}
