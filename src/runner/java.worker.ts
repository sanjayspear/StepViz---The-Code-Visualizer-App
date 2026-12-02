/// <reference lib="webworker" />
// Runs one Java program and is then terminated (a fresh worker per run).
// tree-sitter is loaded from our own site and the program is parsed; then the
// worker is locked down (no network, eval or Function constructors) before the
// interpreter carries out the program. The program itself is never compiled or
// run as code: the interpreter reads its syntax tree.
import { createParser } from './treeSitter';
import { checkJava, javaReadsInput, runJava, runJavaQuiet } from './java/interpreter';
import { lockDown } from './lockdown';
import type { ExecResult, TreeFromWorker, TreeToWorker } from './protocol';
import { checkJavaAnswer } from '../practice/javaHarness';

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = async (event: MessageEvent<TreeToWorker>) => {
  const msg = event.data;
  const parser = await createParser(msg.files);
  if (msg.type === 'check') {
    const result = checkJavaAnswer(parser, msg.source, JSON.parse(msg.spec), { maxSeconds: msg.maxSeconds, beforeRun: lockDown });
    self.postMessage({ type: 'check-result', result } satisfies TreeFromWorker);
    return;
  }
  const tree = parser.parse(msg.source);
  if (!tree) throw new Error('Java could not be read.');
  if (msg.type === 'analyze') {
    const problem = checkJava(tree);
    const result = problem
      ? { ok: false as const, error: { line: problem.line, message: problem.message } }
      : { ok: true as const, readsInput: javaReadsInput(tree) };
    self.postMessage({ type: 'analyze-result', result } satisfies TreeFromWorker);
  } else if (msg.type === 'run') {
    const result = runJava(tree, { maxSteps: msg.maxSteps, maxSeconds: msg.maxSeconds, input: msg.input, beforeRun: lockDown });
    self.postMessage({ type: 'run-result', result } satisfies TreeFromWorker);
  } else if (msg.type === 'exec') {
    // Run: untraced (the time limit only), output only.
    const r = runJavaQuiet(tree, { maxSeconds: msg.maxSeconds, input: msg.input, beforeRun: lockDown });
    const result: ExecResult =
      r.status === 'compile-error' ? { status: 'syntax-error', output: '', error: { line: r.error!.line, message: r.error!.message } }
      : { status: r.status, output: r.output, ...(r.error ? { error: r.error } : {}) };
    self.postMessage({ type: 'exec-result', result } satisfies TreeFromWorker);
  }
};
