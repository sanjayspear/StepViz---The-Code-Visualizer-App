// Messages between the main thread and the Python worker.

export interface SyntaxErrorInfo {
  line: number;
  /** Friendly text, e.g. "Line 3: A colon (:) is missing at the end of this line." */
  message: string;
}

export type AnalyzeResult = { ok: true; inputCalls: number } | { ok: false; error: SyntaxErrorInfo };

/** A step as recorded by tracer.py (before explanations are added). */
export interface RawStep {
  line: number;
  frames: {
    name: string;
    vars: Record<string, string>;
    status: 'running' | 'waiting' | 'returning' | 'error';
    returns?: string;
  }[];
  output: string;
  error?: { type: string; message: string };
  list?: { values: string[]; compare?: number[]; swap?: [number, number] };
  kind?: import('../trace/types').StepKind;
  detail?: import('../trace/types').StepDetail;
}

export interface RawRunResult {
  status: 'ok' | 'cap' | 'runtime-error' | 'syntax-error';
  steps: RawStep[];
  listView?: import('../trace/types').ListView;
  error: null | { line: number | null; type?: string; message: string };
}

/** Run (owner, 2026-12-02): a program run untraced for its output only (the time limit, no step cap). */
export interface ExecResult {
  status: 'ok' | 'syntax-error' | 'runtime-error' | 'timeout' | 'too-deep';
  /** everything printed (input() prompts and typed lines too, like a terminal) */
  output: string;
  error?: { line: number | null; type?: string; message: string };
}

export type ToWorker =
  | { type: 'init'; indexURL: string }
  | { type: 'analyze'; id: number; source: string }
  | { type: 'run'; id: number; source: string; inputs: string[]; maxSteps: number; maxSeconds: number }
  /** Practice: run a Python answer against its tests (src/practice/harness.py), untraced. */
  | { type: 'check'; id: number; source: string; spec: string; maxSeconds: number }
  | { type: 'exec'; id: number; source: string; inputs: string[]; maxSeconds: number };

export type FromWorker =
  | { type: 'ready' }
  | { type: 'init-error'; message: string }
  | { type: 'analyze-result'; id: number; result: AnalyzeResult }
  | { type: 'run-result'; id: number; result: RawRunResult }
  | { type: 'check-result'; id: number; result: CheckResult }
  | { type: 'exec-result'; id: number; result: ExecResult };

/** Practice test results from src/practice/harness.py. */
export interface CheckTestResult {
  call: string;
  passed: boolean;
  expected: string;
  got: string;
  /** missing: no such function or class; error: it crashed; timeout: too slow; skipped: no time left; shared: a "copy" reused the input's nodes */
  problem?: 'missing' | 'error' | 'timeout' | 'skipped' | 'shared';
  /** the function or class that is missing */
  missing?: string;
  /** expected and got are whole phrases ("should change argument 1 to [1, 2]", "Argument 1 became [2, 1].") */
  phrased?: boolean;
  errorType?: string;
  message?: string;
  line?: number | null;
}
export interface CheckResult {
  /** ok: the tests ran; the others stopped before them */
  status: 'ok' | 'syntax-error' | 'forbidden' | 'error' | 'timeout';
  results: CheckTestResult[];
  error?: SyntaxErrorInfo;
  /** forbidden: the word used, its line, and why */
  word?: string;
  why?: string;
  line?: number | null;
  errorType?: string;
  message?: string;
}

// JavaScript worker (one fresh worker per message).
export type JsToWorker =
  | { type: 'analyze'; source: string }
  /** textSource: TypeScript's own text (same positions), for the code quoted in explanations. */
  | { type: 'run'; source: string; maxSteps: number; maxSeconds: number; textSource?: string }
  /** Practice: run a JavaScript answer against its tests (src/practice/jsHarness.ts), untraced. */
  | { type: 'check'; source: string; spec: string; maxSeconds: number }
  | { type: 'exec'; source: string; maxSeconds: number };

// TypeScript worker (kept for the visit: the compiler is big): type-check, then blank the types.
export type TsToWorker = { type: 'compile'; id: number; source: string };
export type TsFromWorker =
  | { type: 'compile-result'; id: number; result: { ok: true; js: string } | { ok: false; error: SyntaxErrorInfo } }
  | { type: 'init-error'; message: string };

export type JsFromWorker =
  | { type: 'analyze-result'; result: { ok: true } | { ok: false; error: SyntaxErrorInfo } }
  | { type: 'run-result'; result: RawRunResult }
  | { type: 'check-result'; result: CheckResult }
  | { type: 'exec-result'; result: ExecResult };

// Java (and later C++/C) worker: tree-sitter files come from our own site.
export type TreeToWorker = (Exclude<JsToWorker, { type: 'check' }> | { type: 'check'; source: string; spec: string; maxSeconds: number }) & {
  files: { engine: string; grammar: string };
  input?: string;
  /** C++ worker: 'c' runs the program as C */
  dialect?: 'cpp' | 'c';
};
export type TreeFromWorker =
  | { type: 'analyze-result'; result: { ok: true; readsInput: boolean } | { ok: false; error: SyntaxErrorInfo } }
  | { type: 'run-result'; result: RawRunResult }
  | { type: 'check-result'; result: CheckResult }
  | { type: 'exec-result'; result: ExecResult };
