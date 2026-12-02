// Practice in TypeScript: every starter and every reference solution passes TypeScript's strict check
// (the same compiler as the app's TypeScript worker), and every test set passes against its solution,
// run through the app's JavaScript harness on the type-blanked code (what the app does).
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import data from '../src/practice/questions.json' with { type: 'json' };
import { JS_TOPICS, TS_TOPICS } from '../src/practice/content';
import type { PracticeContent } from '../src/practice/content/types';
import { checkJs, type JsForbid } from '../src/practice/jsHarness';
import { compileTs, type TsLibFiles } from '../src/runner/ts/compile';
import { TS_SOLUTIONS_BY_TOPIC } from './practice/ts';

const dir = join(import.meta.dirname, '../node_modules/typescript/lib');
const LIBS: TsLibFiles = {};
for (const f of readdirSync(dir)) if (/^lib\.(es5|es20\d\d|decorators)[\w.]*\.d\.ts$/.test(f) && !f.includes('.full.')) LIBS[f] = readFileSync(join(dir, f), 'utf8');

function check(source: string, c: PracticeContent) {
  const compiled = compileTs(source, LIBS);
  if (!compiled.ok) return { status: 'type-error' as const, message: compiled.error.message };
  return checkJs(compiled.js, { tests: c.tests, forbid: c.forbid as JsForbid | undefined }, { maxSeconds: 5 });
}

for (const [topic, items] of Object.entries(TS_TOPICS)) {
  const solutions = TS_SOLUTIONS_BY_TOPIC[topic];
  const js = new Map(JS_TOPICS[topic].map((c) => [c.id, c]));
  test(`TypeScript ${topic}: content for every question; tests, hints and rules are the JavaScript ones`, () => {
    expect(items.map((c) => c.id)).toEqual(data.questions.filter((q) => q.topic === topic).map((q) => q.id));
    for (const c of items) {
      const j = js.get(c.id)!;
      expect(c.tests, `Q${c.id}`).toEqual(j.tests);
      expect(c.forbid, `Q${c.id}`).toEqual(j.forbid);
      expect(c.example, `Q${c.id}`).toBe(j.example);
      expect(c.hint, `Q${c.id}`).not.toMatch(/\bJavaScript\b/);
      expect(c.starter, `Q${c.id}: the starter calls the function once, so it can be visualised`).toMatch(/\nconsole\.log\(/);
    }
  });

  for (const c of items) {
    test(`TypeScript ${topic} Q${c.id}: starter and solution pass the strict type check; the solution passes all ${c.tests.length} tests; the starter runs but does not pass`, () => {
      expect(solutions?.[c.id], `Q${c.id}: a reference solution exists`).toBeTruthy();
      const ref = check(solutions[c.id], c);
      expect(ref.status, JSON.stringify(ref)).toBe('ok');
      if ('results' in ref) for (const r of ref.results) expect(r.passed, `${r.call}: expected ${r.expected}, got ${r.got} ${r.problem ?? ''} ${r.errorType ?? ''} ${r.message ?? ''}`).toBe(true);
      const start = check(c.starter, c);
      expect(start.status, JSON.stringify(start)).toBe('ok');
      if ('results' in start) expect(start.results.some((r) => !r.passed)).toBe(true);
    });
  }
}
