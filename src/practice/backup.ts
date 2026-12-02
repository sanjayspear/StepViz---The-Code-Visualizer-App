// Back up Practice progress (owner, 2026-12-02): a JSON file the student saves and loads back, all in
// the browser (no network). It holds ticks (with their day), bookmarks, opened questions, the last
// question and its language, and a version number; never any code. Importing checks everything
// (version, known question ids, the exact shape of each value, a size limit) before changing anything.
import { TOTAL } from './data';
import { EMPTY, PROGRESS_LANGUAGES, localDate, type Saved } from './progress';
import type { CodeLanguage } from '../examples';

export const BACKUP_VERSION = 1;
/** Bigger than any real backup (320 questions of everything is about 20 kB). */
export const MAX_BACKUP_BYTES = 100_000;

export interface BackupFile {
  app: 'StepViz';
  kind: 'practice-progress';
  version: typeof BACKUP_VERSION;
  exported: string;
  solved: Record<string, string>;
  bookmarks: Record<string, true>;
  opened: Record<string, true>;
  lastQuestion: number | null;
  lastLanguage: CodeLanguage | null;
}

export const backupFileName = (d = new Date()) => `stepviz-progress-${localDate(d)}.json`;

export function toBackup(data: Saved, d = new Date()): BackupFile {
  return {
    app: 'StepViz',
    kind: 'practice-progress',
    version: BACKUP_VERSION,
    exported: localDate(d),
    solved: { ...data.solved },
    bookmarks: { ...data.bookmarks },
    opened: { ...data.opened },
    lastQuestion: data.last?.id ?? null,
    lastLanguage: data.last?.language ?? null,
  };
}

export const NOT_A_BACKUP = 'This file is not a StepViz progress backup, or it is damaged. Nothing was changed.';
export const TOO_BIG = 'This file is too big to be a StepViz progress backup. Nothing was changed.';
export const NEWER = 'This backup was made by a newer StepViz. Nothing was changed.';

export type ParsedBackup = { ok: true; data: Saved } | { ok: false; message: string };

const KEYS = ['app', 'kind', 'version', 'exported', 'solved', 'bookmarks', 'opened', 'lastQuestion', 'lastLanguage'];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const knownId = (k: string) => /^[1-9]\d{0,3}$/.test(k) && Number(k) <= TOTAL;
const isDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Check a backup file's text; give back the progress in it, or a friendly message. */
export function parseBackup(text: string): ParsedBackup {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return { ok: false, message: TOO_BIG };
  let f: unknown;
  try {
    f = JSON.parse(text);
  } catch {
    return { ok: false, message: NOT_A_BACKUP };
  }
  if (!isObject(f) || f.app !== 'StepViz' || f.kind !== 'practice-progress') return { ok: false, message: NOT_A_BACKUP };
  if (typeof f.version === 'number' && f.version > BACKUP_VERSION) return { ok: false, message: NEWER };
  if (f.version !== BACKUP_VERSION || Object.keys(f).some((k) => !KEYS.includes(k))) return { ok: false, message: NOT_A_BACKUP };
  if (f.exported !== undefined && !isDay(f.exported)) return { ok: false, message: NOT_A_BACKUP };

  const out: Saved = { ...EMPTY, solved: {}, bookmarks: {}, opened: {} };
  const { solved, bookmarks, opened, lastQuestion, lastLanguage } = f;
  if (!isObject(solved) || !isObject(bookmarks) || !isObject(opened)) return { ok: false, message: NOT_A_BACKUP };
  for (const [k, v] of Object.entries(solved)) {
    if (!knownId(k) || !isDay(v)) return { ok: false, message: NOT_A_BACKUP };
    out.solved[k] = v as string;
  }
  for (const [map, into] of [
    [bookmarks, out.bookmarks],
    [opened, out.opened],
  ] as const) {
    for (const [k, v] of Object.entries(map)) {
      if (!knownId(k) || v !== true) return { ok: false, message: NOT_A_BACKUP };
      into[k] = true;
    }
  }
  if (lastQuestion !== null && !(typeof lastQuestion === 'number' && knownId(String(lastQuestion)))) return { ok: false, message: NOT_A_BACKUP };
  if (lastLanguage !== null && !PROGRESS_LANGUAGES.includes(lastLanguage as CodeLanguage)) return { ok: false, message: NOT_A_BACKUP };
  if ((lastQuestion === null) !== (lastLanguage === null)) return { ok: false, message: NOT_A_BACKUP };
  out.last = lastQuestion === null ? null : { id: lastQuestion as number, language: lastLanguage as CodeLanguage };
  return { ok: true, data: out };
}

/** Both together: everything ticked, bookmarked or opened in either (a tick keeps this device's day). */
export function mergeProgress(current: Saved, incoming: Saved): Saved {
  return {
    version: 1,
    solved: { ...incoming.solved, ...current.solved },
    bookmarks: { ...incoming.bookmarks, ...current.bookmarks },
    opened: { ...incoming.opened, ...current.opened },
    last: current.last ?? incoming.last,
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "12 solved, 3 bookmarks" */
export function backupSummary(data: Saved): string {
  return `${Object.keys(data.solved).length} solved, ${plural(Object.keys(data.bookmarks).length, 'bookmark', 'bookmarks')}`;
}
