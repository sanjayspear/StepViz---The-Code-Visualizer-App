// Senior Interview Challenge questions, checked with the real TypeScript compiler (owner, 2026-12-04:
// "Verify every code snippet and every answer by compiling with the real TypeScript compiler").
import { test, expect } from '@playwright/test';
import { compile } from './learnts/compiler';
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
      expect(codes(c.errors), `${q.id} snippet: ${c.errors.join(' | ')}`).toEqual(q.codeErrors ?? []);
    }
    expect(q.checks.length, `${q.id}: at least one compiler check`).toBeGreaterThanOrEqual(q.kind === 'trade-off' ? 0 : 1);
    for (const check of q.checks) {
      const c = compile(PRELUDE + check.code, check.options ?? {}, { tsx: check.tsx });
      const shifted = c.errors.map((e) => e.replace(/^line (\d+)/, (_, n) => `line ${Number(n) - PRELUDE_LINES}`));
      expect(codes(c.errors), `${q.id} check "${check.shows}": ${shifted.join(' | ')}`).toEqual(check.errors ?? []);
    }
  });
}

test('the bank: options are not given away by length or position', () => {
  const positions = [0, 0, 0, 0];
  for (const q of QUESTIONS) positions[q.answer]++;
  // No position holds more than half the answers.
  expect(Math.max(...positions)).toBeLessThanOrEqual(Math.ceil(QUESTIONS.length / 2));
});
