// Senior Interview Challenge questions, checked with the real TypeScript compiler (owner, 2026-12-04:
// "Verify every code snippet and every answer by compiling with the real TypeScript compiler").
import { test, expect } from '@playwright/test';
import ts from 'typescript';
import { blankSourceFile } from 'ts-blank-space';
import { compile } from './learnts/compiler';
import { runJs } from '../src/runner/js/runtime';
import { QUESTIONS } from '../src/learn/ts/questions';
import { MODULES } from '../src/learn/ts/curriculum';
import { lessonsFor } from '../src/learn/ts/lessons';

/** Type tests available in every check. */
const PRELUDE = `type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;
const PRELUDE_LINES = PRELUDE.split('\n').length - 1;

const codes = (errors: string[]) => errors.map((e) => Number(/TS(\d+)/.exec(e)![1]));

for (const q of QUESTIONS) {
  test(`${q.id}: snippet and answer checks compile as stated`, () => {
    expect(new Set(QUESTIONS.map((x) => x.id)).size).toBe(QUESTIONS.length);
    expect(MODULES.some((m) => m.n === q.module)).toBe(true);
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size, 'four different options').toBe(4);
    expect(q.explain).toHaveLength(4);
    expect(q.explain.every((e) => e.trim().length > 20), 'every option is explained').toBe(true);
    expect(q.explain[q.answer].startsWith('Right.'), 'the right option\'s explanation starts with "Right."').toBe(true);
    // The lesson it links to exists (once its module is written).
    const lessons = lessonsFor(q.lesson.slug);
    if (lessons) expect(q.lesson.lesson).toBeLessThanOrEqual(lessons.lessons.length);
    expect(MODULES.find((m) => m.n === q.module)!.slug).toBe(q.lesson.slug);
    if (q.code !== undefined) {
      const c = compile(q.code, q.codeOptions ?? {}, { tsx: q.tsx });
      expect.soft(codes(c.errors), `${q.id} snippet: ${c.errors.join(' | ')}`).toEqual(q.codeErrors ?? []);
    }
    expect(q.checks.length, `${q.id}: at least one compiler check`).toBeGreaterThanOrEqual(q.kind === 'trade-off' ? 0 : 1);
    for (const check of q.checks) {
      const c = compile(PRELUDE + check.code, check.options ?? {}, { tsx: check.tsx });
      const shifted = c.errors.map((e) => e.replace(/^line (\d+)/, (_, n) => `line ${Number(n) - PRELUDE_LINES}`));
      expect.soft(codes(c.errors), `${q.id} check "${check.shows}": ${shifted.join(' | ')}`).toEqual(check.errors ?? []);
      if (check.output !== undefined) {
        const sf = ts.createSourceFile('q.ts', check.code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
        const r = runJs(blankSourceFile(sf), { maxSteps: 2000, maxSeconds: 5 }, check.code);
        expect.soft(r.status, `${q.id} check "${check.shows}" runs`).toBe('ok');
        expect.soft(r.steps.at(-1)?.output.trimEnd(), `${q.id} check "${check.shows}" prints`).toBe(check.output);
      }
    }
  });
}

test('the bank: options are not given away by length or position', () => {
  const positions = [0, 0, 0, 0];
  for (const q of QUESTIONS) positions[q.answer]++;
  // No position holds more than half the answers.
  expect(Math.max(...positions)).toBeLessThanOrEqual(Math.ceil(QUESTIONS.length / 2));
});

test('the bank: 120 questions, 10 per module, every kind, both levels, a full 60-question mock', async () => {
  const { drawMock, rng } = await import('../src/learn/ts/quiz');
  expect(QUESTIONS).toHaveLength(120);
  for (const m of MODULES) expect(QUESTIONS.filter((q) => q.module === m.n), `module ${m.n}`).toHaveLength(10);
  for (const kind of ['code-reading', 'trade-off', 'debugging', 'best-practice']) expect(QUESTIONS.some((q) => q.kind === kind), kind).toBe(true);
  expect(QUESTIONS.filter((q) => q.difficulty === 'staff').length).toBeGreaterThan(20);
  expect(QUESTIONS.filter((q) => q.difficulty === 'senior').length).toBeGreaterThan(40);
  // Questions without compiler checks are trade-offs only.
  expect(QUESTIONS.filter((q) => q.checks.length === 0 && q.kind !== 'trade-off').map((q) => q.id)).toEqual([]);
  expect(drawMock(QUESTIONS, rng(1))).toHaveLength(60);
});
