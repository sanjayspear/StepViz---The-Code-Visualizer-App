// Main-thread side of the TypeScript worker (src/runner/ts.worker.ts). One worker for the visit: it
// is started the first time TypeScript is used. It only checks and converts code; the program then
// runs in the JavaScript worker, like JavaScript.
import type { CheckResult, SyntaxErrorInfo, TsFromWorker, TsToWorker } from './protocol';
import { checkJavaScript } from './jsRunner';

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, { resolve: (r: TsCompileReply) => void; reject: (e: Error) => void }>();

export type TsCompileReply = { ok: true; js: string } | { ok: false; error: SyntaxErrorInfo };

function start(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./ts.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (event: MessageEvent<TsFromWorker>) => {
    const msg = event.data;
    if (msg.type === 'compile-result') {
      waiting.get(msg.id)?.resolve(msg.result);
      waiting.delete(msg.id);
    } else {
      for (const w of waiting.values()) w.reject(new Error(msg.message));
      waiting.clear();
    }
  };
  worker.onerror = (e) => {
    for (const w of waiting.values()) w.reject(new Error(e.message || 'The TypeScript worker failed.'));
    waiting.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

/** Type-check a TypeScript program; the JavaScript to run (same lines and columns), or the first problem. */
export function compileTypeScript(source: string): Promise<TsCompileReply> {
  const w = start();
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    w.postMessage({ type: 'compile', id, source } satisfies TsToWorker);
  });
}

/** Practice: type-check the answer (a type mistake is shown like a syntax error), then run its tests as JavaScript. */
export async function checkTypeScript(source: string, spec: string): Promise<CheckResult> {
  const compiled = await compileTypeScript(source);
  if (!compiled.ok) return { status: 'syntax-error', results: [], error: compiled.error };
  return checkJavaScript(compiled.js, spec);
}
