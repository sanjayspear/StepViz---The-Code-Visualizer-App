// The state of a Run (src/runner/execute.ts) for one place in the app: idle, running (with Stop),
// waiting for typed input, or finished with its outcome. A new run or leaving the page stops the old one.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CodeLanguage } from '../examples';
import { startRun, type RunOutcome, type Running } from '../runner/execute';

export type RunView =
  | { state: 'running'; language: CodeLanguage }
  | { state: 'needs-input'; language: CodeLanguage }
  | { state: 'done'; language: CodeLanguage; outcome: RunOutcome };

export interface RunToken {
  cancelled: boolean;
}

export function useRun() {
  const [view, setView] = useState<RunView | null>(null);
  const running = useRef<Running | null>(null);
  const token = useRef<RunToken | null>(null);

  /** A run is starting (checks may come first): shows "Running…" and the Stop button. */
  const begin = useCallback((language: CodeLanguage): RunToken => {
    running.current?.stop();
    running.current = null;
    if (token.current) token.current.cancelled = true;
    const t: RunToken = { cancelled: false };
    token.current = t;
    setView({ state: 'running', language });
    return t;
  }, []);

  /** Run the program now (after begin). */
  const start = useCallback((t: RunToken, source: string, language: CodeLanguage, inputs: string[] = []) => {
    if (t.cancelled) return;
    const r = startRun(source, language, inputs);
    running.current = r;
    r.done.then(
      (outcome) => {
        if (running.current !== r) return;
        running.current = null;
        setView({ state: 'done', language, outcome });
      },
      () => {
        if (running.current !== r) return;
        running.current = null;
        setView({ state: 'done', language, outcome: { status: 'runtime-error', output: '', error: { line: null, type: '', message: 'The program could not start. Please reload the page and try again.' } } });
      },
    );
  }, []);

  /** Show an outcome without running (a syntax error found by the check before the run). */
  const show = useCallback((t: RunToken, language: CodeLanguage, outcome: RunOutcome) => {
    if (!t.cancelled) setView({ state: 'done', language, outcome });
  }, []);

  const needsInput = useCallback((t: RunToken, language: CodeLanguage) => {
    if (!t.cancelled) setView({ state: 'needs-input', language });
  }, []);

  const stop = useCallback(() => {
    if (token.current) token.current.cancelled = true;
    const r = running.current;
    running.current = null;
    r?.stop();
    setView((v) => (v ? { state: 'done', language: v.language, outcome: { status: 'stopped', output: '' } } : v));
  }, []);

  const clear = useCallback(() => {
    if (token.current) token.current.cancelled = true;
    running.current?.stop();
    running.current = null;
    setView(null);
  }, []);

  useEffect(
    () => () => {
      if (token.current) token.current.cancelled = true;
      running.current?.stop();
    },
    [],
  );

  return { view, isRunning: view?.state === 'running', begin, start, show, needsInput, stop, clear };
}

export type RunControls = ReturnType<typeof useRun>;
