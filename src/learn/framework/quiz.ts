// The quiz engine of every course (owner, 2026-12-04): drawing questions, a test in progress, scoring,
// topic levels, study-next and weak-topic retakes. Pure functions (no React, no storage except
// loadSession / saveSession, which are wrapped in try/catch). The parts that need a course's modules or
// storage key come from createQuiz(meta); tested in tests/learnts-quiz.spec.ts (TypeScript's binding).
import { INTERVIEW } from './interview';
import type { Module } from './types';
import type { QuizRecord } from './progress';

/** What the engine needs of a question. */
export interface QuizQuestion {
  id: string;
  module: number;
  answer: number;
}
type Question = QuizQuestion;

/**
 * mock:     timed, explanations hidden until the end (Senior Interview Challenge)
 * practice: untimed, explanation after each answer
 * module:   a module's quiz (8 questions, explanation after each answer)
 * sample:   one question to try
 * retake:   the weak topics of a finished test (explanation after each answer)
 */
export type QuizMode = 'mock' | 'practice' | 'module' | 'sample' | 'retake';

export interface Session {
  version: 1;
  mode: QuizMode;
  /** module quizzes: the module's slug */
  module?: string;
  ids: string[];
  /** question id -> chosen option (0-3) */
  answers: Record<string, number>;
  /** question id -> its answer was checked (the explanation is showing) */
  checked: Record<string, true>;
  flagged: Record<string, true>;
  /** index of the question on screen */
  current: number;
  startedAt: number;
  /** timed tests: when time runs out (ms since 1970) */
  endsAt?: number;
  finishedAt?: number;
}

export const explainsAsYouGo = (mode: QuizMode) => mode !== 'mock';

/** A small seeded random generator (mulberry32), so draws can be repeated in tests. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A module's quiz: up to 8 of its questions. */
export function drawModuleQuiz(bank: readonly Question[], module: number, random: () => number, count: number = INTERVIEW.moduleQuizQuestions): string[] {
  return shuffle(bank.filter((q) => q.module === module), random)
    .slice(0, count)
    .map((q) => q.id);
}

/** The mock's time: 90 minutes for 60 questions, in proportion for fewer (at least 2 minutes). */
export function mockMinutes(count: number): number {
  return Math.max(2, Math.round((INTERVIEW.mockMinutes * count) / INTERVIEW.mockQuestions));
}

export function newSession(mode: QuizMode, ids: string[], now: number, module?: string): Session {
  return {
    version: 1,
    mode,
    ...(module ? { module } : {}),
    ids,
    answers: {},
    checked: {},
    flagged: {},
    current: 0,
    startedAt: now,
    ...(mode === 'mock' ? { endsAt: now + mockMinutes(ids.length) * 60_000 } : {}),
  };
}

/** Choose an option; a checked answer (its explanation showing) can no longer change. */
export function choose(s: Session, id: string, option: number): Session {
  if (s.finishedAt || s.checked[id]) return s;
  return { ...s, answers: { ...s.answers, [id]: option } };
}

export function check(s: Session, id: string): Session {
  if (!explainsAsYouGo(s.mode) || s.answers[id] === undefined) return s;
  return { ...s, checked: { ...s.checked, [id]: true } };
}

export function toggleFlag(s: Session, id: string): Session {
  const flagged = { ...s.flagged };
  if (flagged[id]) delete flagged[id];
  else flagged[id] = true;
  return { ...s, flagged };
}

export const goTo = (s: Session, index: number): Session => ({ ...s, current: Math.max(0, Math.min(index, s.ids.length - 1)) });

export const finish = (s: Session, now: number): Session => (s.finishedAt ? s : { ...s, finishedAt: now });

export const unanswered = (s: Session) => s.ids.filter((id) => s.answers[id] === undefined).length;

/** Seconds left in a timed test (0 when time is up), or null when untimed. */
export const secondsLeft = (s: Session, now: number) => (s.endsAt === undefined ? null : Math.max(0, Math.ceil((s.endsAt - now) / 1000)));

// ---- scoring -----------------------------------------------------------------------------------

export type Level = 'strong' | 'review' | 'weak';
export const LEVEL_WORD: Record<Level, string> = { strong: 'Strong', review: 'Review', weak: 'Weak' };

/** 80% or more is strong; 50% or more needs review; below that is weak. */
export function level(right: number, asked: number): Level {
  const p = asked === 0 ? 0 : right / asked;
  return p >= INTERVIEW.readyPercent / 100 ? 'strong' : p >= 0.5 ? 'review' : 'weak';
}

export interface Score {
  right: number;
  total: number;
  percent: number;
  /** module number -> [right, asked] */
  byModule: Record<number, [number, number]>;
  /** wrong or unanswered, in test order */
  missed: string[];
}

export function score(s: Session, bank: readonly Question[]): Score {
  const byModule: Record<number, [number, number]> = {};
  const missed: string[] = [];
  let right = 0;
  for (const id of s.ids) {
    const q = bank.find((x) => x.id === id);
    if (!q) continue;
    const ok = s.answers[id] === q.answer;
    const cell = (byModule[q.module] ??= [0, 0]);
    cell[1]++;
    if (ok) {
      cell[0]++;
      right++;
    } else missed.push(id);
  }
  const total = Object.values(byModule).reduce((n, [, a]) => n + a, 0);
  return { right, total, percent: total === 0 ? 0 : Math.round((right / total) * 100), byModule, missed };
}

/** How many more right answers reach the 80% target (0 when reached). */
export const pointsToTarget = (sc: Score) => Math.max(0, Math.ceil((INTERVIEW.readyPercent / 100) * sc.total) - sc.right);

/** The weakest modules (below the target), weakest first; at most 3. */
export function studyNext(sc: Score, max = 3): { module: number; right: number; asked: number }[] {
  return Object.entries(sc.byModule)
    .map(([m, [right, asked]]) => ({ module: Number(m), right, asked }))
    .filter((x) => level(x.right, x.asked) !== 'strong')
    .sort((a, b) => a.right / a.asked - b.right / b.asked || a.module - b.module)
    .slice(0, max);
}

/** Retake weak topics: every bank question of the modules that need review or are weak. */
export function weakTopicIds(sc: Score, bank: readonly Question[]): string[] {
  const weak = new Set(Object.entries(sc.byModule).filter(([, [r, a]]) => level(r, a) !== 'strong').map(([m]) => Number(m)));
  return bank.filter((q) => weak.has(q.module)).map((q) => q.id);
}

export function toRecord(s: Session, sc: Score): QuizRecord {
  return {
    kind: s.mode === 'module' ? s.module! : s.mode,
    at: new Date(s.finishedAt ?? s.startedAt).toISOString(),
    score: sc.right,
    total: sc.total,
    byModule: Object.fromEntries(Object.entries(sc.byModule).map(([m, v]) => [m, [...v] as [number, number]])),
    seconds: Math.round(((s.finishedAt ?? s.startedAt) - s.startedAt) / 1000),
  };
}

// ---- the test in progress, kept in this browser ------------------------------------------------------

const MODES: QuizMode[] = ['mock', 'practice', 'module', 'sample', 'retake'];
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A stored session, checked against the bank; null when there is none or it is damaged. */
export function parseSession(raw: string | null, bank: readonly Question[]): Session | null {
  if (!raw) return null;
  try {
    const p: unknown = JSON.parse(raw);
    if (!isObj(p) || p.version !== 1 || !MODES.includes(p.mode as QuizMode) || !Array.isArray(p.ids) || typeof p.startedAt !== 'number') return null;
    const known = new Set(bank.map((q) => q.id));
    const ids = p.ids.filter((id): id is string => typeof id === 'string' && known.has(id));
    if (ids.length === 0) return null;
    const pick = <T>(o: unknown, ok: (v: unknown) => v is T): Record<string, T> => {
      const out: Record<string, T> = {};
      if (isObj(o)) for (const [k, v] of Object.entries(o)) if (ids.includes(k) && ok(v)) out[k] = v;
      return out;
    };
    const isOption = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 3;
    const isTrue = (v: unknown): v is true => v === true;
    return {
      version: 1,
      mode: p.mode as QuizMode,
      ...(typeof p.module === 'string' ? { module: p.module } : {}),
      ids,
      answers: pick(p.answers, isOption),
      checked: pick(p.checked, isTrue),
      flagged: pick(p.flagged, isTrue),
      current: Number.isInteger(p.current) ? Math.max(0, Math.min(p.current as number, ids.length - 1)) : 0,
      startedAt: p.startedAt,
      ...(typeof p.endsAt === 'number' ? { endsAt: p.endsAt } : {}),
      ...(typeof p.finishedAt === 'number' ? { finishedAt: p.finishedAt } : {}),
    };
  } catch {
    return null;
  }
}

// ---- the parts made for one course ------------------------------------------------------------------

/** The test in progress per session key when storage is blocked (private browsing): kept for the visit. */
const sessionMemory = new Map<string, string>();

/** Forget a course's test in progress (reset progress without keeping results). */
export function clearSession(sessionKey: string) {
  sessionMemory.delete(sessionKey);
  try {
    window.localStorage.removeItem(sessionKey);
  } catch {
    // Storage blocked: the memory copy is gone already.
  }
}

export function createQuiz({ modules, sessionKey }: { modules: readonly Module[]; sessionKey: string }) {
  const title = (n: number) => modules.find((m) => m.n === n)!.title;
  return {
    SESSION_KEY: sessionKey,

    /** The timed mock: up to 5 questions from every module (60 when the bank is complete), mixed. */
    drawMock<Q extends Question>(bank: readonly Q[], random: () => number, perModule: number = INTERVIEW.perModuleInMock): string[] {
      const picked: Q[] = [];
      for (const m of modules) picked.push(...shuffle(bank.filter((q) => q.module === m.n), random).slice(0, perModule));
      return shuffle(picked, random).map((q) => q.id);
    },

    verdict(sc: Score): { title: string; text: string } {
      const need = pointsToTarget(sc);
      const study = studyNext(sc)[0];
      const gap = study ? ` ${title(study.module)} is the main gap.` : '';
      if (need === 0) return { title: 'Senior-ready', text: `You reached the ${INTERVIEW.readyPercent}% target.${study ? ` To get stronger still, review ${title(study.module)}.` : ''}` };
      const points = `${need} ${need === 1 ? 'point' : 'points'}`;
      if (sc.percent >= 70) return { title: 'Almost senior-ready', text: `You are ${points} under the ${INTERVIEW.readyPercent}% target.${gap} Fix that module and you clear the bar.` };
      return { title: 'Not senior-ready yet', text: `You are ${points} under the ${INTERVIEW.readyPercent}% target.${gap} Work through the modules below, then try again.` };
    },

    loadSession(bank: readonly Question[]): Session | null {
      try {
        return parseSession(window.localStorage.getItem(sessionKey), bank);
      } catch {
        return parseSession(sessionMemory.get(sessionKey) ?? null, bank);
      }
    },

    saveSession(s: Session | null) {
      try {
        if (s) window.localStorage.setItem(sessionKey, JSON.stringify(s));
        else window.localStorage.removeItem(sessionKey);
      } catch {
        // Storage blocked: the test is kept in memory, so it still works until the page is closed.
        if (s) sessionMemory.set(sessionKey, JSON.stringify(s));
        else sessionMemory.delete(sessionKey);
      }
    },
  };
}

export type QuizEngine = ReturnType<typeof createQuiz>;
