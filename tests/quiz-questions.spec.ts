// "Predict the next step": questions come from the real trace, so the right answer is always right.
import { test, expect } from '@playwright/test';
import { questionFor } from '../src/quiz/questions';
import type { Trace, TraceStep } from '../src/trace/types';

const step = (line: number, vars: Record<string, string>, extra: Partial<TraceStep> = {}, frames = 1): TraceStep => ({
  line,
  frames: [
    { name: 'Global', vars, status: frames === 1 ? 'running' : 'waiting' },
    ...(frames > 1 ? [{ name: 'f(1)', vars: { n: '1' }, status: 'running' as const }] : []),
  ],
  output: '',
  explain: { what: '', life: '' },
  ...extra,
});

const trace = (steps: TraceStep[]): Trace => ({ language: 'python', source: 'x\n'.repeat(9), steps });

test('a step that changes a variable asks for its new value, with the old value and nearby numbers as choices', () => {
  const t = trace([step(1, { total: '0', i: '?' }), step(2, { total: '0', i: '1' }), step(3, { total: '1', i: '1' }), step(2, { total: '1', i: '2' }), step(3, { total: '3', i: '2' })]);
  const q = questionFor(t, 1);
  expect(q).toEqual({ kind: 'value', name: 'total', answer: '1', choices: expect.arrayContaining(['0', '1', '3']) });
  if (q?.kind !== 'value') throw new Error('value question expected');
  expect(q.choices.length).toBeGreaterThanOrEqual(3);
  expect(q.choices.length).toBeLessThanOrEqual(4);
  expect(new Set(q.choices).size).toBe(q.choices.length);
  expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
  expect(q.choices).toEqual([...q.choices].sort((a, b) => Number(a) - Number(b))); // order gives nothing away
});

test('the names in the step\'s targets come first', () => {
  const t = trace([step(1, { a: '1', b: '2' }), step(2, { a: '2', b: '3' }, { kind: 'assign', detail: { targets: ['b', 'a'] } })]);
  expect(questionFor(t, 0)).toMatchObject({ kind: 'value', name: 'b', answer: '3' });
});

test('calls, returns, crashes, prints and unchanged steps ask which line runs next; the last step asks nothing', () => {
  const t = trace([
    step(1, { x: '1' }),
    step(5, { x: '1' }, { kind: 'call' }, 2), // a call: frames change
    step(6, { x: '1' }, {}, 2),
    step(2, { x: '1' }, { kind: 'print', output: '1\n' }),
    step(3, { x: '2' }, { kind: 'crash', error: { type: 'ValueError', message: 'x' } }),
  ]);
  expect(questionFor(t, 0)).toEqual({ kind: 'line', answer: 5 });
  expect(questionFor(t, 2)).toEqual({ kind: 'line', answer: 2 });
  expect(questionFor(t, 3)).toEqual({ kind: 'line', answer: 3 });
  expect(questionFor(t, 4)).toBeNull();
});

test('values that make poor buttons (long text, functions, ?) or too few choices fall back to the line', () => {
  const long = '[' + '1, '.repeat(20) + '1]';
  expect(questionFor(trace([step(1, { s: '[]' }), step(2, { s: long })]), 0)).toEqual({ kind: 'line', answer: 2 });
  expect(questionFor(trace([step(1, {}), step(2, { f: 'function' })]), 0)).toEqual({ kind: 'line', answer: 2 });
  // Text with nothing else to choose from: only one wrong choice exists, so ask for the line.
  expect(questionFor(trace([step(1, { s: "'a'" }), step(2, { s: "'b'" })]), 0)).toEqual({ kind: 'line', answer: 2 });
});
