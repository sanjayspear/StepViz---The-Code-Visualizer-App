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

test('claims are checked: what is compared, and the values variables have now (regressions from the real model)', () => {
  // llama3.2:3b's answer for step 6 (2026-12-06): it compared the characters, and predicted left
  const real = 'The loop starts. It checks whether the first character "a" is less than the last character "d". Since "a" is indeed less than "d", the loop body runs. The loop will now move one character to the right, so left is 1.';
  const r = reasons(real);
  expect(r).toEqual(expect.arrayContaining([expect.stringMatching(/compares a with d, but the code compares left with right/), 'it says left is 1, but left is 0 at this step']));
  // comparing what the code compares passes, by name or by value
  expect(reasons('left is 0 and right is 6, so left is less than right: true, and the loop starts.')).toEqual([]);
  expect(reasons('left is 0 and right is 6, and 0 < 6 is true, so the loop starts.')).toEqual([]);
  expect(reasons('left is 0 and right is 6, and 6 > 0 is true, so the loop starts.')).toEqual([]);
  // a value claim about the current step must match; "left < right is true" is not a claim that right is true
  expect(reasons('left is 0, right is 6, so left < right is true and the loop starts.')).toEqual([]);
  expect(reasons('The loop checks whether left (0) is less than right (6). left < right is true. The loop body runs, which means the loop will execute line 8.')).toEqual([]);
  expect(reasons('arr[left] is "a", the test is true, so !/[a-zA-Z]/.test(arr[left]) is false. The else part on line 9 runs next.', step7)).toEqual([]);
  expect(reasons('left is 0 and right = 5, so the loop starts.')).toContain('it says right is 5, but right is 6 at this step');
  expect(reasons('arr[left] is "d", so the test is true. The ! flips it to false.', step7)).toContain('it says arr[left] is "d", but arr[left] is "a" at this step');
});

test('more regressions from the real model: a reply cut off mid-sentence, an action that does not happen on this step', () => {
  expect(reasons('The test checks if the character at position left is a letter. The test is true because arr[left] is', step7)).toContain('it stops in the middle of a sentence');
  expect(reasons('The loop starts. left points at "a" and right at "d", so the answer is true. The loop body runs, and line 8 removes the first character "a" from the string.')).toContain(
    'it describes a change, but nothing changes on this step',
  );
});

test('a condition or loop step must say whether it is true or false', () => {
  expect(reasons('The loop starts. left points at "a" and right at "d", and the loop body runs.')).toContain('it does not say whether the condition is true or false');
});

test('regressions: a name with the item it points at, compared as characters; a passive change', () => {
  const real = 'The loop starts. Since left ("a") is less than right ("d"), the condition is true. The loop body runs, and the first character of the string is moved to the end of the array.';
  const r = reasons(real);
  expect(r).toEqual(expect.arrayContaining([expect.stringMatching(/compares a with d/), 'it describes a change, but nothing changes on this step']));
  // the same shape with the real compared values passes
  expect(reasons('Since left (0) is less than right (6), the condition is true and the loop body on line 8 runs next.')).toEqual([]);
});

test('a condition with ! must give the flipped answer, not only the inner test', () => {
  const real = 'The test checks if arr[left] contains any letters. Since arr[left] is "a", which is a letter, the test is true. The loop continues, so line 9 runs, and left stays 0.';
  expect(reasons(real, step7)).toContain('it never says the condition is false');
});

test('the direction of a ! flip is checked', () => {
  expect(reasons('arr[left] is "a", so the test is true. The ! means "not", so it flips false to true. The condition is false, so line 9 runs next.', step7)).toContain(
    'it says the ! flips false to true, but it flips true to false',
  );
  expect(reasons('arr[left] is "a", so the test is true. The ! flips true to false, so the condition is false and line 9 runs next.', step7)).toEqual([]);
});

test('regression: an invented action ("takes ... and puts it") on a step where nothing changes', () => {
  expect(reasons('The loop starts. left points at "a" and right at "d", so the answer is true. The loop body runs, and line 8 takes the first character "a" from the string and puts it into the array.')).toContain(
    'it describes a change, but nothing changes on this step',
  );
});

test('a variable called a at the end of a sentence is not a cut-off reply', async () => {
  const { runJs } = await import('../src/runner/js/runtime');
  const src = 'let a = 2;\nconsole.log(a);';
  const r = runJs(src, { maxSteps: 2000, maxSeconds: 5 });
  const t = { language: 'javascript' as const, source: src, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })) };
  expect(validateExplanation('We put 2 into a new box called a.', stepFactsOf(t, 0))).toEqual({ ok: true });
});
