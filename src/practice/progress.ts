// Practice progress, kept only in this browser (localStorage, stepviz.practice.v1): which questions
// are ticked (and the day), bookmarked and opened, and the last question opened with its language
// (owner, 2026-12-02). Never the student's code. Export / import of the same data: ./backup.ts.
import { useCallback, useEffect, useState } from 'react';
import type { CodeLanguage } from '../examples';

export const STORAGE_KEY = 'stepviz.practice.v1';

/** How many questions a day the "Today" line counts towards. Change it here. */
export const DAILY_GOAL = 3;

/** Languages a question page can be in (the ones a "last language" may be). */
export const PROGRESS_LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java', 'cpp', 'c'];

export interface Saved {
  version: 1;
  /** question id -> the local date it was ticked ("2026-11-26") */
  solved: Record<string, string>;
  /** question id -> true */
  bookmarks: Record<string, true>;
  /** question id -> true: opened at least once (with solved: "In progress") */
  opened: Record<string, true>;
  /** the last question opened, and the language it was last used in */
  last: { id: number; language: CodeLanguage } | null;
}

export const EMPTY: Saved = { version: 1, solved: {}, bookmarks: {}, opened: {}, last: null };

/** Today's date in the student's own time zone, so the daily count resets at their midnight. */
export function localDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const ids = (o: unknown): string[] => (o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o).filter((k) => /^\d+$/.test(k)) : []);

/** What was stored (older data had only `solved`); anything odd is left out. */
export function fromStored(parsed: unknown): Saved {
  const p = parsed as Partial<Record<keyof Saved, unknown>> | null;
  if (!p || p.version !== 1) return { ...EMPTY };
  const out: Saved = { version: 1, solved: {}, bookmarks: {}, opened: {}, last: null };
  const solved = p.solved as Record<string, unknown>;
  for (const id of ids(solved)) if (typeof solved[id] === 'string') out.solved[id] = solved[id] as string;
  const bookmarks = p.bookmarks as Record<string, unknown>;
  for (const id of ids(bookmarks)) if (bookmarks[id] === true) out.bookmarks[id] = true;
  const opened = p.opened as Record<string, unknown>;
  for (const id of ids(opened)) if (opened[id] === true) out.opened[id] = true;
  const last = p.last as { id?: unknown; language?: unknown } | null;
  if (last && Number.isInteger(last.id) && PROGRESS_LANGUAGES.includes(last.language as CodeLanguage)) {
    out.last = { id: last.id as number, language: last.language as CodeLanguage };
  }
  return out;
}

function load(): Saved {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return fromStored(JSON.parse(raw));
  } catch {
    // Storage blocked or broken: start empty (progress then lasts for this visit only).
  }
  return { ...EMPTY };
}

function save(data: Saved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage blocked (private browsing): progress still works for this visit.
  }
}

/** Milliseconds until the next local midnight (plus a second, to be safely past it). */
function untilMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return next.getTime() - now.getTime();
}

export interface Progress {
  isSolved: (id: number) => boolean;
  setSolved: (id: number, solved: boolean) => void;
  isBookmarked: (id: number) => boolean;
  setBookmarked: (id: number, on: boolean) => void;
  /** opened but not solved */
  inProgress: (id: number) => boolean;
  /** a question page was opened (or its language changed) */
  markOpened: (id: number, language: CodeLanguage) => void;
  last: Saved['last'];
  solvedCount: number;
  bookmarkCount: number;
  /** questions ticked today (local time) */
  solvedToday: number;
  /** everything, for the backup file */
  data: Saved;
  /** replace everything (after an import) */
  replaceAll: (data: Saved) => void;
}

export function usePracticeProgress(): Progress {
  const [data, setData] = useState<Saved>(load);
  const [today, setToday] = useState(localDate);

  // Another tab changed something: show it here too.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setData(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // The "Today" count starts again at local midnight, also while the page stays open.
  useEffect(() => {
    const t = window.setTimeout(() => setToday(localDate()), untilMidnight());
    return () => window.clearTimeout(t);
  }, [today]);

  const change = useCallback((fn: (next: Saved) => void) => {
    setData((prev) => {
      const next: Saved = { ...prev, solved: { ...prev.solved }, bookmarks: { ...prev.bookmarks }, opened: { ...prev.opened } };
      fn(next);
      save(next);
      return next;
    });
  }, []);

  const setSolved = useCallback(
    (id: number, solved: boolean) =>
      change((n) => {
        if (solved) n.solved[id] = localDate();
        else delete n.solved[id];
      }),
    [change],
  );
  const setBookmarked = useCallback(
    (id: number, on: boolean) =>
      change((n) => {
        if (on) n.bookmarks[id] = true;
        else delete n.bookmarks[id];
      }),
    [change],
  );
  const markOpened = useCallback(
    (id: number, language: CodeLanguage) =>
      setData((prev) => {
        if (prev.opened[id] && prev.last?.id === id && prev.last.language === language) return prev;
        const next: Saved = { ...prev, opened: { ...prev.opened, [id]: true }, last: { id, language } };
        save(next);
        return next;
      }),
    [],
  );
  const replaceAll = useCallback(
    (d: Saved) => {
      save(d);
      setData(d);
    },
    [],
  );

  const isSolved = useCallback((id: number) => String(id) in data.solved, [data]);
  const isBookmarked = useCallback((id: number) => String(id) in data.bookmarks, [data]);
  const inProgress = useCallback((id: number) => String(id) in data.opened && !(String(id) in data.solved), [data]);
  const days = Object.values(data.solved);
  return {
    isSolved,
    setSolved,
    isBookmarked,
    setBookmarked,
    inProgress,
    markOpened,
    last: data.last,
    solvedCount: days.length,
    bookmarkCount: Object.keys(data.bookmarks).length,
    solvedToday: days.filter((d) => d === today).length,
    data,
    replaceAll,
  };
}
