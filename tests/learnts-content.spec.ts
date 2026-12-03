// Learn TypeScript content, checked with the real TypeScript compiler (no unverified claims), and
// the progress storage (owner, 2026-12-04).
import { test, expect } from '@playwright/test';
import { compile, typeOf, callParams } from './learnts/compiler';
import { LANDING_PREVIEW } from '../src/learn/ts/landing';
import { MODULES, STAGES, moduleBySlug } from '../src/learn/ts/curriculum';
import { parseLearnHash, lessonHref } from '../src/learn/ts/route';
import { EMPTY_LEARN, MAX_HISTORY, parseLearn } from '../src/learn/ts/progress';

test('the compiler helper reports errors with their line and code', () => {
  expect(compile('const x: number = "hi";').errors).toEqual(['line 1: TS2322 Type \'string\' is not assignable to type \'number\'.']);
  expect(compile('const ok: number = 1;').errors).toEqual([]);
});

test('landing step card: the code compiles, and every box shows what the compiler works out', () => {
  const c = compile(LANDING_PREVIEW.code);
  expect(c.errors).toEqual([]);
  const box = (name: string) => LANDING_PREVIEW.boxes.find((b) => b.name === name)!.value;
  // n's type is what the card says.
  expect(typeOf(c, 'n', LANDING_PREVIEW.line)).toBe(box('n'));
  // At the call on the running line, items is T[] instantiated: number[] means T is number.
  expect(callParams(c, LANDING_PREVIEW.line)).toEqual([`${box('T')}[]`]);
  // items holds the array passed in.
  expect(LANDING_PREVIEW.code.split('\n')[LANDING_PREVIEW.line - 1]).toContain(`first(${box('items')})`);
  // The Why text names the same types.
  const why = LANDING_PREVIEW.why.map((p) => ('code' in p ? p.code : p.text)).join('');
  expect(why).toContain(`${box('T')}[]`);
  expect(why).toContain(`T becomes ${box('T')}`);
});

test('curriculum: 12 modules in 4 stages as the brief lists them, unique slugs, every route parses', () => {
  expect(MODULES.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  expect(STAGES.map((s) => MODULES.filter((m) => m.stage === s.id).length)).toEqual([2, 4, 4, 2]);
  expect(new Set(MODULES.map((m) => m.slug)).size).toBe(12);
  for (const m of MODULES) {
    expect(parseLearnHash(lessonHref(m.slug))).toEqual({ screen: 'lesson', slug: m.slug, lesson: 1 });
    expect(parseLearnHash(lessonHref(m.slug, 3))).toEqual({ screen: 'lesson', slug: m.slug, lesson: 3 });
    expect(moduleBySlug(m.slug)).toBe(m);
  }
  expect(parseLearnHash('#/learn/typescript')).toEqual({ screen: 'landing' });
  expect(parseLearnHash('#/learn/typescript/m/nope')).toEqual({ screen: 'landing' });
  expect(parseLearnHash('#/learn/typescript/interview/results')).toEqual({ screen: 'interview-results' });
  expect(parseLearnHash('#/practice')).toBeNull();
});

test('progress storage: reads what it wrote, and survives missing, broken or odd data', () => {
  expect(parseLearn(null)).toEqual(EMPTY_LEARN);
  expect(parseLearn('{ not json')).toEqual(EMPTY_LEARN);
  expect(parseLearn(JSON.stringify({ version: 2, seen: { 'generics/1': true } }))).toEqual(EMPTY_LEARN);
  const good = {
    version: 1,
    seen: { 'generics/1': true, 'BAD KEY': true, 'foundations/2': 'yes' },
    completed: { foundations: true, generics: false },
    history: [
      { kind: 'mock', at: '2026-12-04T10:00:00Z', score: 47, total: 60, byModule: { 7: [2, 5], 5: [3, 'x'] }, seconds: 4260 },
      { kind: 'broken' },
    ],
  };
  expect(parseLearn(JSON.stringify(good))).toEqual({
    version: 1,
    seen: { 'generics/1': true },
    completed: { foundations: true },
    history: [{ kind: 'mock', at: '2026-12-04T10:00:00Z', score: 47, total: 60, byModule: { 7: [2, 5] }, seconds: 4260 }],
  });
  const many = { version: 1, seen: {}, completed: {}, history: Array.from({ length: 80 }, (_, i) => ({ kind: 'practice', at: String(i), score: i, total: 80, byModule: {} })) };
  const kept = parseLearn(JSON.stringify(many)).history;
  expect(kept).toHaveLength(MAX_HISTORY);
  expect(kept.at(-1)!.score).toBe(79);
});
