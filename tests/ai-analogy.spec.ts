// Analogies for AI explanations (src/ai/analogy.ts): only when a step matches a known pattern, else none.
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { stepFactsOf } from '../src/ai/facts';
import { ANALOGY, patternOf } from '../src/ai/analogy';
import type { Trace } from '../src/trace/types';
import * as P from './ai/programs';

const js = (source: string): Trace => {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  return { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })), ...(r.listView ? { listView: r.listView } : {}) } as Trace;
};
const patterns = (t: Trace) => t.steps.map((_, i) => patternOf(t, i, stepFactsOf(t, i)));

test('two pointers, a condition, a swap (reverseString)', () => {
  const p = patterns(js(P.REVERSE_STRING));
  expect(p[5]).toBe('two-pointer'); // step 6: while (left < right)
  expect(p[6]).toBe('condition'); // step 7: the if
  expect([p[8], p[9], p[10]]).toEqual(['swap', 'swap', 'swap']);
  expect(p[0]).toBeNull(); // defining the function: no analogy
  expect(p[2]).toBeNull(); // const arr = s.split(''): no pattern
  expect(ANALOGY['two-pointer']).toBe('Like two people walking toward each other from both ends of a hallway until they meet.');
});

test('an accumulator and a counter loop', () => {
  const t = js(P.SUM_EVENS);
  const p = patterns(t);
  const addAt = t.steps.findIndex((s) => s.line === 4);
  expect(p[addAt]).toBe('accumulator'); // total += i
  const loopAt = t.steps.findIndex((s) => s.kind === 'loop-start');
  expect(p[loopAt]).toBe('counter-loop'); // for (let i = 1; i <= 6; i++)
  expect(p[0]).toBeNull(); // let total = 0
});

test('recursion: calls and returns of a function already running', () => {
  const t = js(P.FACTORIAL);
  const p = patterns(t);
  const calls = t.steps.map((s, i) => (s.kind === 'call' ? p[i] : 'x')).filter((x) => x !== 'x');
  expect(calls).toEqual([null, 'recursion', 'recursion']); // the first call is not recursion yet
});

test('a counter that goes up by 1 is not an accumulator; a flag search has no forced analogy', () => {
  const t = js(P.VOWELS);
  const p = patterns(t);
  expect(p[t.steps.findIndex((s) => s.line === 5)]).toBeNull(); // count++
  const f = js(P.FLAG_SEARCH);
  const pf = patterns(f);
  expect(pf[f.steps.findIndex((s) => s.kind === 'loop-start')]).toBeNull(); // while (!found && k < ...): not two pointers
  expect(pf[f.steps.findIndex((s) => s.line === 6)]).toBeNull(); // found = true
});
