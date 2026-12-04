// Real CPython for Learn Python's checks (owner, 2026-12-04: "verify every snippet and every answer by
// running real Python"). Uses python3 (3.12 or later). Without it the checks are skipped locally with a
// clear message; in CI (the CI environment variable is set) a missing python3 fails the run.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

export type PyJob =
  | { mode: 'compile'; code: string }
  | { mode: 'run'; code: string; inputs?: string[] }
  | { mode: 'probe'; code: string; line: number; names: string[] };

export interface PyResult {
  ok: boolean;
  output: string;
  error: { type: string; message: string; line?: number } | null;
  values?: Record<string, string | null> | null;
  outputAtLine?: string | null;
}

const MIN = [3, 12];

function find(): { cmd: string; version: string } | null {
  for (const cmd of [process.env.LEARNPY_PYTHON, 'python3'].filter(Boolean) as string[]) {
    const r = spawnSync(cmd, ['-c', 'import sys; print(*sys.version_info[:3])'], { encoding: 'utf8' });
    if (r.status !== 0) continue;
    const [maj, min] = r.stdout.trim().split(' ').map(Number);
    if (maj > MIN[0] || (maj === MIN[0] && min >= MIN[1])) return { cmd, version: r.stdout.trim().replace(/ /g, '.') };
  }
  return null;
}

export const PYTHON = find();

export const NO_PYTHON =
  'python3 (3.12 or later) was not found, so the real-Python checks of Learn Python are skipped here. They are required in CI.';

/** Call at the top of a test that needs real Python: skips locally without it, fails in CI. */
export function needPython(skip: (condition: boolean, reason: string) => void) {
  if (PYTHON) return;
  if (process.env.CI) throw new Error(NO_PYTHON.replace('are skipped here', 'cannot run'));
  skip(true, NO_PYTHON);
}

/** Runs the jobs with real Python (one process for all of them). */
export function runPython(jobs: PyJob[]): PyResult[] {
  if (!PYTHON) throw new Error(NO_PYTHON);
  const r = spawnSync(PYTHON.cmd, [join(import.meta.dirname, 'check.py')], {
    input: JSON.stringify(jobs),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    // the same fixed set / dict-of-text order as StepViz's Python
    env: { ...process.env, PYTHONHASHSEED: '0', PYTHONIOENCODING: 'utf-8' },
    timeout: 120_000,
  });
  if (r.status !== 0) throw new Error(`python3 failed: ${r.stderr}`);
  return (JSON.parse(r.stdout) as { results: PyResult[] }).results;
}
