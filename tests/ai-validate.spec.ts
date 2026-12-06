// The AI explanation validator (src/ai/validate.ts) on the reported case and on made-up bad answers.
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { stepFactsOf } from '../src/ai/facts';
import { sentencesIn, validateExplanation } from '../src/ai/validate';
import type { Trace } from '../src/trace/types';
import { REVERSE_STRING, BINARY_SEARCH } from './ai/programs';

const js = (source: string): Trace => {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  return { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })), ...(r.listView ? { listView: r.listView } : {}) } as Trace;
};
const trace = js(REVERSE_STRING);
const step6 = stepFactsOf(trace, 5);
const step7 = stepFactsOf(trace, 6);
const reasons = (text: string, f = step6) => {
  const v = validateExplanation(text, f);
  return v.ok ? [] : v.reasons;
};

test('a good teacher-style explanation of step 6 and step 7 passes', () => {
  expect(reasons('The loop asks whether left is less than right ("<" means "is less than"). left is 0 and right is 6, so 0 < 6 is true. The loop starts, and line 8 runs next.')).toEqual([]);
  expect(
    reasons(
      'arr[left] is "a", the first item of arr. The regex test checks whether "a" is a letter, and it is, so the test is true. The ! in front flips true to false, so the if is false and the else-if on line 9 is checked next.',
      step7,
    ),
  ).toEqual([]);
});

test('the reported explanation fails: it names no real values', () => {
  expect(reasons('The first character of the string is before the last character, so the loop keeps going.')).toContain('it names fewer than 2 real values or variables from the facts');
});

test('invented numbers and quoted values fail', () => {
  expect(reasons('left is 0 and right is 7, so the loop starts.')).toContain('the number 7 is not in the facts');
  expect(reasons('arr[left] is "z", so the test is true and ! makes it false. Line 9 runs next.', step7)).toContain('the value "z" is not in the facts');
});

test('a true / false that contradicts the facts fails', () => {
  expect(reasons('left is 0 and right is 6, so the condition is false.')).toContain('it says the condition is false, but it is true');
  expect(reasons('left is 0 and right is 6, so the loop ends here.')).toContain('it says the loop ends, but it keeps going');
  expect(reasons('arr[left] is "a", and /[a-zA-Z]/.test(arr[left]) is false, so line 9 runs next.', step7)).toEqual(expect.arrayContaining([expect.stringMatching(/test\(arr\[left\]\) is false, but the facts say true/)]));
  // a loop left with break: its condition is still true, and saying so is right
  const t = js(BINARY_SEARCH);
  const exit = stepFactsOf(t, t.steps.findIndex((s) => s.kind === 'loop-end'));
  expect(reasons('low is 2 and high is 3, so the loop condition is still true, but a break statement left the loop. at is 2 now.', exit)).toEqual([]);
});

test('length and form: 1 to 4 sentences, no code blocks, no invented code names', () => {
  const long = 'left is 0. right is 6. 0 < 6 is true. The loop starts. Line 8 runs next.';
  expect(sentencesIn(long)).toHaveLength(5);
  expect(reasons(long)).toContain('it has 5 sentences (1 to 4 allowed)');
  expect(reasons('left is 0 and right is 6:\n```js\nwhile (left < right)\n```')).toContain('it has a code block');
  expect(reasons('left is 0 and right is 6, so `middle` is next.')).toContain('"middle" is not in the facts');
  expect(sentencesIn('It is 2.5 now. Then e.g. this.')).toHaveLength(2);
});
