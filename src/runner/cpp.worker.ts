/// <reference lib="webworker" />
// Runs one C++ or C program and is then terminated (a fresh worker per run).
// tree-sitter is loaded from our own site and the program is parsed; then the
// worker is locked down (no network, eval or Function constructors) before the
// interpreter carries out the program. The program itself is never compiled or
// run as code: the interpreter reads its syntax tree.
import { createParser } from './treeSitter';
import { checkCpp, cppReadsInput, runCpp, runCppQuiet } from './cpp/interpreter';
import { lockDown } from './lockdown';
import type { ExecResult, TreeFromWorker, TreeToWorker } from './protocol';
import { checkCppAnswer } from '../practice/cppHarness';

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = async (event: MessageEvent<TreeToWorker>) => {
  const msg = event.data;
  const parser = await createParser(msg.files);
  if (msg.type === 'check') {
    const result = checkCppAnswer(parser, msg.source, JSON.parse(msg.spec), { maxSeconds: msg.maxSeconds, dialect: msg.dialect ?? 'cpp', beforeRun: lockDown });
    self.postMessage({ type: 'check-result', result } satisfies TreeFromWorker);
    return;
  }
  const tree = parser.parse(msg.source);
  if (!tree) throw new Error('C++ could not be read.');
  if (msg.type === 'analyze') {
    const problem = checkCpp(tree, msg.dialect ?? 'cpp');
    const result = problem
      ? { ok: false as const, error: { line: problem.line, message: problem.message } }
      : { ok: true as const, readsInput: cppReadsInput(tree) };
    self.postMessage({ type: 'analyze-result', result } satisfies TreeFromWorker);
  } else if (msg.type === 'run') {
    const result = runCpp(tree, {
      maxSteps: msg.maxSteps,
      maxSeconds: msg.maxSeconds,
      input: msg.input,
      dialect: msg.dialect ?? 'cpp',
      beforeRun: lockDown,
    });
    self.postMessage({ type: 'run-result', result } satisfies TreeFromWorker);
  } else if (msg.type === 'exec') {
    // Run: untraced (the time limit only), output only.
    const r = runCppQuiet(tree, { maxSeconds: msg.maxSeconds, input: msg.input, dialect: msg.dialect ?? 'cpp', beforeRun: lockDown });
    const result: ExecResult =
      r.status === 'compile-error' ? { status: 'syntax-error', output: '', error: { line: r.error!.line, message: r.error!.message } }
      : { status: r.status, output: r.output, ...(r.error ? { error: r.error } : {}) };
    self.postMessage({ type: 'exec-result', result } satisfies TreeFromWorker);
  }
};
