// A course's progress, kept only in this browser under the course's own key: lessons finished, modules
// marked complete, and quiz / mock history (scores only). Every read and write is in try/catch: with
// storage blocked (private browsing) progress is kept in memory, so the course still works for the visit.
// Never any code.
//
// Owner, 2026-12-04: completion is only ever set by the student's own actions. A lesson is finished when
// they press "Mark lesson as finished"; a module is complete when every lesson of it is finished, or when
// they press "Mark module complete". Opening a lesson marks nothing (it used to: opening every lesson of a
// module completed it, which is how a Python course got "12 of 12" from browsing the tabs). Every status
// can be undone, and a whole course can be reset.
import { useCallback, useEffect, useState } from 'react';
import type { CourseMeta, Module } from './types';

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
  /** "<slug>/<lesson number>" -> true: lessons opened (kept from older versions; not a status) */
  seen: Record<string, true>;
  /** "<slug>/<lesson number>" -> true: lessons the student marked as finished */
  finished: Record<string, true>;
  /** module slug -> true: modules the student marked complete */
  completed: Record<string, true>;
  history: QuizRecord[];
}

export const EMPTY_LEARN: LearnProgress = { version: 1, seen: {}, finished: {}, completed: {}, history: [] };
/** Only the most recent results are kept. */
export const MAX_HISTORY = 50;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const empty = (): LearnProgress => ({ version: 1, seen: {}, finished: {}, completed: {}, history: [] });
const LESSON_KEY = /^[a-z0-9-]+\/\d+$/;

/** Stored data, checked; anything odd is left out (never throws). */
export function parseLearn(raw: string | null): LearnProgress {
  if (!raw) return empty();
  try {
    const p: unknown = JSON.parse(raw);
    if (!isObj(p) || p.version !== 1) return empty();
    const out = empty();
    if (isObj(p.seen)) for (const [k, v] of Object.entries(p.seen)) if (v === true && LESSON_KEY.test(k)) out.seen[k] = true;
    if (isObj(p.finished)) for (const [k, v] of Object.entries(p.finished)) if (v === true && LESSON_KEY.test(k)) out.finished[k] = true;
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
    return empty();
  }
}

/** Progress per key when storage is blocked: kept for the visit. */
const memory = new Map<string, string>();
/** Tells every view of a course on this page that its progress changed (other tabs get a storage event). */
const CHANGED = 'stepviz-learn-progress';

export function loadLearn(key: string): LearnProgress {
  try {
    return parseLearn(window.localStorage.getItem(key));
  } catch {
    return parseLearn(memory.get(key) ?? null);
  }
}

export function saveLearn(key: string, data: LearnProgress) {
  const text = JSON.stringify(data);
  try {
    window.localStorage.setItem(key, text);
  } catch {
    // Storage blocked: progress lasts for this visit only.
    memory.set(key, text);
  }
  try {
    window.dispatchEvent(new CustomEvent(CHANGED, { detail: key }));
  } catch {
    // no window (tests in Node)
  }
}

// ---- status, worked out from the data and the course (pure) ----------------------------------------

/** Lessons written for a module (0: not written yet, "Coming soon"). */
export const lessonsIn = (meta: CourseMeta, m: Module) => meta.lessonCounts[m.slug] ?? 0;
export const hasContent = (meta: CourseMeta, m: Module) => lessonsIn(meta, m) > 0;
export const isLessonFinished = (p: LearnProgress, slug: string, lesson: number) => !!p.finished[`${slug}/${lesson}`];

/** A module with content is complete when the student marked it, or finished every one of its lessons. */
export function isModuleComplete(meta: CourseMeta, p: LearnProgress, m: Module): boolean {
  const n = lessonsIn(meta, m);
  if (n === 0) return false;
  if (p.completed[m.slug]) return true;
  for (let i = 1; i <= n; i++) if (!p.finished[`${m.slug}/${i}`]) return false;
  return true;
}

export type CourseState = 'not-started' | 'in-progress' | 'completed';

export interface CourseStatus {
  state: CourseState;
  /** complete modules (only modules with content count) */
  done: number;
  /** modules with content */
  total: number;
  /** the module the primary button opens: the first unfinished one (Module 1 when completed) */
  next: Module;
}

/**
 * The course card's status. Started means the student finished a lesson or completed a module (opening a
 * lesson or taking a quiz does not). Completed only when every module has content and all are complete.
 */
export function courseStatus(meta: CourseMeta, p: LearnProgress): CourseStatus {
  const written = meta.modules.filter((m) => hasContent(meta, m));
  const complete = written.filter((m) => isModuleComplete(meta, p, m));
  const allWritten = written.length === meta.modules.length;
  const started = complete.length > 0 || written.some((m) => Object.keys(p.finished).some((k) => k.startsWith(`${m.slug}/`)));
  const state: CourseState = allWritten && written.length > 0 && complete.length === written.length ? 'completed' : started ? 'in-progress' : 'not-started';
  const next = state === 'completed' ? meta.modules[0] : (written.find((m) => !isModuleComplete(meta, p, m)) ?? meta.modules[0]);
  return { state, done: complete.length, total: written.length, next };
}

export const STATE_WORD: Record<CourseState, string> = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed' };

/** The card's one primary module button. */
export function primaryLabel(s: CourseStatus): string {
  if (s.state === 'completed') return 'Review course';
  if (s.state === 'not-started') return `Start Module ${s.next.n}`;
  return `Continue: Module ${s.next.n}, ${s.next.title}`;
}

// ---- the hook -------------------------------------------------------------------------------------------

export function useCourseProgress(meta: CourseMeta) {
  const key = meta.progressKey;
  const [data, setData] = useState<LearnProgress>(() => loadLearn(key));

  useEffect(() => {
    setData(loadLearn(key));
    const reload = () => setData(loadLearn(key));
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) reload();
    };
    const onChanged = (e: Event) => {
      if ((e as CustomEvent<string>).detail === key) reload();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGED, onChanged);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(CHANGED, onChanged);
    };
  }, [key]);

  /** Read, change and save the stored data (fresh, so two views on one page never overwrite each other). */
  const change = useCallback(
    (fn: (d: LearnProgress) => LearnProgress) => {
      const prev = loadLearn(key);
      const next = fn(prev);
      if (next !== prev) saveLearn(key, next);
      setData(next);
    },
    [key],
  );

  const lessonKey = (slug: string, lesson: number) => `${slug}/${lesson}`;
  const setLessonFinished = useCallback(
    (slug: string, lesson: number, done: boolean) =>
      change((d) => {
        const finished = { ...d.finished };
        if (done) finished[lessonKey(slug, lesson)] = true;
        else delete finished[lessonKey(slug, lesson)];
        // Unfinishing a lesson of a module marked complete takes the mark off too: it is no longer complete.
        const completed = { ...d.completed };
        if (!done) delete completed[slug];
        return { ...d, finished, completed };
      }),
    [change],
  );
  /** Mark a module complete, or not complete (which also unfinishes its lessons, so the count goes down). */
  const setModuleComplete = useCallback(
    (slug: string, done: boolean) =>
      change((d) => {
        const completed = { ...d.completed };
        const finished = { ...d.finished };
        if (done) completed[slug] = true;
        else {
          delete completed[slug];
          for (const k of Object.keys(finished)) if (k.startsWith(`${slug}/`)) delete finished[k];
        }
        return { ...d, completed, finished };
      }),
    [change],
  );
  const addResult = useCallback((r: QuizRecord) => change((d) => ({ ...d, history: [...d.history, r].slice(-MAX_HISTORY) })), [change]);
  const clearResults = useCallback(() => change((d) => ({ ...d, history: [] })), [change]);
  /** Reset the course: lessons and modules; quiz and interview results too unless kept. */
  const reset = useCallback((keepHistory: boolean) => change((d) => ({ ...empty(), history: keepHistory ? d.history : [] })), [change]);

  return {
    data,
    status: courseStatus(meta, data),
    isCompleted: (slug: string) => {
      const m = meta.modules.find((x) => x.slug === slug);
      return !!m && isModuleComplete(meta, data, m);
    },
    isLessonFinished: (slug: string, lesson: number) => isLessonFinished(data, slug, lesson),
    setLessonFinished,
    setModuleComplete,
    addResult,
    clearResults,
    reset,
  };
}

export type CourseProgress = ReturnType<typeof useCourseProgress>;
