/// <reference lib="webworker" />
// TypeScript worker: the real TypeScript compiler checks the program's types and ts-blank-space turns
// it into JavaScript with every line and column kept (src/runner/ts/compile.ts). It never runs the
// program: the JavaScript goes on to the locked-down JavaScript worker. Kept for the visit, because
// the compiler is big; loaded only when TypeScript is picked.
import { compileTs, type TsLibFiles } from './ts/compile';
import type { TsFromWorker, TsToWorker } from './protocol';
import { lockDown } from './lockdown';

declare const self: DedicatedWorkerGlobalScope;

// The ES2023 library (no DOM, no "full" files), bundled from the typescript package.
const raw = import.meta.glob('/node_modules/typescript/lib/lib.{es5,es20*,decorators*}.d.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const LIBS: TsLibFiles = {};
for (const [path, text] of Object.entries(raw)) {
  const name = path.split('/').pop()!;
  if (!name.includes('.full.')) LIBS[name] = text;
}
// Nothing here needs the network: take it away, as in the other workers.
lockDown();

self.onmessage = (event: MessageEvent<TsToWorker>) => {
  const msg = event.data;
  if (msg.type !== 'compile') return;
  try {
    self.postMessage({ type: 'compile-result', id: msg.id, result: compileTs(msg.source, LIBS) } satisfies TsFromWorker);
  } catch (e) {
    self.postMessage({ type: 'init-error', message: e instanceof Error ? e.message : String(e) } satisfies TsFromWorker);
  }
};
