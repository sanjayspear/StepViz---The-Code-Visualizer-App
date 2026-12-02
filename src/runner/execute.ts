// Run (owner, 2026-12-02): run a program for its output only, with no step-by-step trace. It uses the
// same locked-down workers as the visualiser (Pyodide for Python, the JavaScript worker for JavaScript
// and TypeScript, the Java and C++ / C interpreters), each with an untraced "exec" mode built on the
// code Practice already uses to run tests: the 5-second limit applies, the 2,000-step cap does not
// (nothing is recorded). Stop ends it at once by terminating its worker. Nothing is stored or sent.
import type { CodeLanguage } from '../examples';
import type { ExecResult, JsFromWorker, JsToWorker, TreeFromWorker, TreeToWorker } from './protocol';
import { MAX_SECONDS, pythonRunner } from './pythonRunner';
import { compileTypeScript } from './tsRunner';

/** What a run ended with: the program's result, or stopped by the student. */
export type RunOutcome = ExecResult | { status: 'stopped'; output: '' };

export interface Running {
  done: Promise<RunOutcome>;
  stop: () => void;
}

/** Extra time before the watchdog ends a worker that does not answer (+ loading tree-sitter). */
const GRACE_MS = 1500;
const TREE_LOAD_MS = 5000;

const TIMEOUT: ExecResult = { status: 'timeout', output: '' };
const STOPPED: RunOutcome = { status: 'stopped', output: '' };

/** One message to a fresh worker, which is terminated when it answers, times out or is stopped. */
function inFreshWorker(make: () => Worker, msg: JsToWorker | TreeToWorker, timeoutMs: number): Running {
  const worker = make();
  let settle: (r: RunOutcome) => void = () => {};
  const done = new Promise<RunOutcome>((resolve, reject) => {
    const timer = window.setTimeout(() => finish(TIMEOUT), timeoutMs);
    const finish = (r: RunOutcome) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(r);
    };
    settle = finish;
    worker.onmessage = (event: MessageEvent<JsFromWorker | TreeFromWorker>) => {
      if (event.data.type === 'exec-result') finish(event.data.result);
    };
    worker.onerror = (e) => {
      window.clearTimeout(timer);
      worker.terminate();
      reject(new Error(e.message || 'The worker failed.'));
    };
    worker.postMessage(msg);
  });
  return { done, stop: () => settle(STOPPED) };
}

const jsWorker = () => new Worker(new URL('./js.worker.ts', import.meta.url), { type: 'module' });
const javaWorker = () => new Worker(new URL('./java.worker.ts', import.meta.url), { type: 'module' });
const cppWorker = () => new Worker(new URL('./cpp.worker.ts', import.meta.url), { type: 'module' });
const treeFiles = (grammar: string) => ({
  engine: new URL('tree-sitter/web-tree-sitter.wasm', document.baseURI).href,
  grammar: new URL(`tree-sitter/${grammar}`, document.baseURI).href,
});

/** Start running a program; `inputs` are the lines typed for it (input() / Scanner / cin / scanf). */
export function startRun(source: string, language: CodeLanguage, inputs: string[] = []): Running {
  if (language === 'javascript') return inFreshWorker(jsWorker, { type: 'exec', source, maxSeconds: MAX_SECONDS }, MAX_SECONDS * 1000 + GRACE_MS);
  if (language === 'java') {
    const msg: TreeToWorker = { type: 'exec', source, maxSeconds: MAX_SECONDS, files: treeFiles('tree-sitter-java.wasm'), input: inputs.join('\n') };
    return inFreshWorker(javaWorker, msg, MAX_SECONDS * 1000 + GRACE_MS + TREE_LOAD_MS);
  }
  if (language === 'cpp' || language === 'c') {
    const grammar = language === 'c' ? 'tree-sitter-c.wasm' : 'tree-sitter-cpp.wasm';
    const msg: TreeToWorker = { type: 'exec', source, maxSeconds: MAX_SECONDS, files: treeFiles(grammar), input: inputs.join('\n'), dialect: language };
    return inFreshWorker(cppWorker, msg, MAX_SECONDS * 1000 + GRACE_MS + TREE_LOAD_MS);
  }
  if (language === 'typescript') {
    // Types first (a type mistake shows like a syntax error), then the JavaScript it turns into.
    let inner: Running | null = null;
    let stopped = false;
    let stopOuter: (r: RunOutcome) => void = () => {};
    const done = new Promise<RunOutcome>((resolve, reject) => {
      stopOuter = resolve;
      compileTypeScript(source).then((compiled) => {
        if (stopped) return;
        if (!compiled.ok) return resolve({ status: 'syntax-error', output: '', error: { line: compiled.error.line, message: compiled.error.message } });
        inner = startRun(compiled.js, 'javascript');
        inner.done.then(resolve, reject);
      }, reject);
    });
    return {
      done,
      stop: () => {
        stopped = true;
        inner?.stop();
        stopOuter(STOPPED);
      },
    };
  }
  // Python: the one Pyodide worker (kept loaded); Stop ends it and a fresh one loads in the background.
  return pythonRunner.exec(source, inputs);
}
