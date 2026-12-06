// The facts of each step (src/ai/facts.ts), on programs with loops, recursion, sorting, text, objects and a
// while loop with a flag, plus Python. The tests check facts (types, values, results, lines), not wording.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { loadPyodide, type PyodideAPI } from 'pyodide';
import { runJs } from '../src/runner/js/runtime';
import { stepFactsOf, operatorsIn, swapLines } from '../src/ai/facts';
import type { Trace } from '../src/trace/types';
import * as P from './ai/programs';

const js = (source: string): Trace => {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  expect(r.status).toBe('ok');
  return { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })), ...(r.listView ? { listView: r.listView } : {}) } as Trace;
};
const facts = (t: Trace) => t.steps.map((_, i) => stepFactsOf(t, i));

test('two-pointer loop (reverseString): the loop check with real values, then the if with each part and what runs next', () => {
  const f = facts(js(P.REVERSE_STRING));
  const s6 = f[5];
  expect(s6).toMatchObject({ step: 6, stepType: 'loop-enter', line: 6, loop: { result: true, round: 1, withValues: 'left (0) < right (6) -> true' } });
  expect(s6.condition?.parts).toEqual([
    { expr: 'left', value: '0' },
    { expr: 'right', value: '6' },
    { expr: 'left < right', value: 'true' },
  ]);
  expect(s6.array).toMatchObject({ name: 'arr', indexes: [{ name: 'left', index: 0 }, { name: 'right', index: 6 }] });
  expect(s6.next?.line).toBe(8);
  const s7 = f[6];
  expect(s7).toMatchObject({ step: 7, stepType: 'condition', line: 8, condition: { result: false } });
  expect(s7.condition?.parts?.map((p) => [p.expr, p.value])).toEqual([
    ['arr', '["a", "@", "b", "#", "c", "$", "d"]'],
    ['left', '0'],
    ['arr[left]', '"a"'],
    ['/[a-zA-Z]/.test(arr[left])', 'true'],
    ['!/[a-zA-Z]/.test(arr[left])', 'false'],
  ]);
  expect(s7.operators.map((o) => o.op)).toEqual(['!', '++']);
  expect(s7.next).toMatchObject({ line: 9 });
  expect(s7.next?.why).toMatch(/else/);
  // the temp-variable swap: three steps of type swap; the array before and after
  expect([f[8], f[9], f[10]].map((x) => x.stepType)).toEqual(['swap', 'swap', 'swap']);
  expect(f[9].changes).toEqual([{ name: 'arr', before: '["a", "@", "b", "#", "c", "$", "d"]', after: '["d", "@", "b", "#", "c", "$", "d"]' }]);
  // left++ is an increment; the loop's second check is round 2
  expect(f[11]).toMatchObject({ stepType: 'increment', changes: [{ name: 'left', before: '0', after: '1' }] });
  const round2 = f.find((x) => x.stepType === 'loop-check')!;
  expect(round2.loop).toMatchObject({ round: 2, withValues: 'left (1) < right (5) -> true' });
  // the end: the condition false, a return with its value, then the print
  const exit = f.find((x) => x.stepType === 'loop-exit')!;
  expect(exit.loop).toMatchObject({ result: false, endedBy: 'condition' });
  expect(f.find((x) => x.stepType === 'return')?.returns).toBe('returns "d@c#b$a"');
  expect(f.at(-1)).toMatchObject({ stepType: 'print', printed: 'd@c#b$a' });
});

test('counter loop with an accumulator: the % condition parts, total += i before and after', () => {
  const f = facts(js(P.SUM_EVENS));
  const enter = f.find((x) => x.stepType === 'loop-enter')!;
  expect(enter.loop).toMatchObject({ result: true, round: 1, withValues: 'i (1) <= 6 -> true' });
  const firstIf = f.find((x) => x.stepType === 'condition')!;
  expect(firstIf.condition).toMatchObject({ result: false, parts: [{ expr: 'i', value: '1' }, { expr: 'i % 2', value: '1' }, { expr: 'i % 2 === 0', value: 'false' }] });
  expect(firstIf.operators.map((o) => o.op)).toEqual(['%', '===']);
  const add = f.find((x) => x.changes.some((c) => c.name === 'total' && c.before !== undefined))!;
  expect(add.changes).toEqual([{ name: 'total', before: '0', after: '2' }]);
  expect(add.operators[0]).toEqual({ op: '+=', meaning: 'add the right side to the variable' });
  expect(f.filter((x) => x.stepType === 'loop-check').map((x) => x.loop?.round)).toEqual([2, 3, 4, 5, 6]);
  // at the exit, i (declared with let in the loop header) is gone from the frame: its value is not guessed
  expect(f.find((x) => x.stepType === 'loop-exit')?.loop).toMatchObject({ withValues: 'i <= 6 -> false', endedBy: 'condition' });
});

test('recursion: calls with the new frame, returns with their values', () => {
  const f = facts(js(P.FACTORIAL));
  const calls = f.filter((x) => x.stepType === 'call');
  expect(calls.map((x) => x.call)).toEqual(['fact(3)', 'fact(2)', 'fact(1)']);
  expect(calls[1].changes).toEqual([{ name: 'n', after: '2' }]);
  const base = f.find((x) => x.stepType === 'condition' && x.condition?.result)!;
  expect(base.condition?.parts?.at(-1)).toEqual({ expr: 'n <= 1', value: 'true' });
  expect(f.filter((x) => x.stepType === 'return').map((x) => x.returns)).toEqual(['returns 1', 'returns 2', 'returns 6']);
});

test('sorting (nested loops): index variables pointing into the list, compare parts, swaps', () => {
  const f = facts(js(P.BUBBLE));
  const cmp = f.find((x) => x.stepType === 'condition')!;
  expect(cmp.array?.indexes).toEqual(expect.arrayContaining([{ name: 'j', index: 0 }]));
  expect(cmp.condition?.parts?.filter((p) => /^nums\[[^\]]+\]$/.test(p.expr))).toEqual([
    { expr: 'nums[j]', value: '3' },
    { expr: 'nums[j + 1]', value: '1' },
  ]);
  expect(cmp.condition?.result).toBe(true);
  expect(f.filter((x) => x.stepType === 'swap').length).toBeGreaterThanOrEqual(3);
  const inner = f.find((x) => x.stepType === 'loop-enter' && x.line === 3)!;
  expect(inner.loop?.withValues).toBe('j (0) < nums.length (3) - 1 - i (0) -> true');
});

test('text: a for...of loop over letters and an || condition that stops at the first true part', () => {
  const f = facts(js(P.VOWELS));
  const conds = f.filter((x) => x.stepType === 'condition');
  const onA = conds.find((x) => x.condition?.parts?.[0].value === '"a"')!;
  expect(onA.condition?.parts?.map((p) => p.expr)).toEqual(['ch', 'ch === "a"', 'ch === "a" || ch === "e"', 'ch === "a" || ch === "e" || ch === "o"']);
  const onB = conds.find((x) => x.condition?.parts?.[0].value === '"b"')!;
  expect(onB.condition?.result).toBe(false);
  expect(onB.condition?.parts).toHaveLength(6);
  expect(onB.operators.map((o) => o.op)).toEqual(['===', '||']);
  expect(f.find((x) => x.stepType === 'increment')?.changes).toEqual([{ name: 'count', before: '0', after: '1' }]);
});

test('objects: a constructor, a method call, a field changing', () => {
  const f = facts(js(P.ACCOUNT));
  const calls = f.filter((x) => x.stepType === 'call').map((x) => x.call);
  expect(calls).toEqual(['new Account("Ana")', 'acct.deposit(50)']);
  const dep = f.find((x) => x.line === 7)!;
  expect(dep.changes).toEqual([{ name: 'this', before: 'Account {owner: "Ana", balance: 0}', after: 'Account {owner: "Ana", balance: 50}' }]);
  expect(f.find((x) => x.stepType === 'print')?.printed).toBe('50');
});

test('a while loop with a flag: ! and && parts, short-circuit when the flag is set', () => {
  const f = facts(js(P.FLAG_SEARCH));
  const loops = f.filter((x) => x.loop);
  expect(loops[0].loop?.withValues).toBe('!found (false) && k (0) < items.length (3) -> true');
  expect(loops[0].condition?.parts?.map((p) => [p.expr, p.value])).toEqual([
    ['found', 'false'],
    ['!found', 'true'],
    ['k', '0'],
    ['items', '[4, 9, 7]'],
    ['items.length', '3'],
    ['k < items.length', 'true'],
    ['!found && k < items.length', 'true'],
  ]);
  const exit = loops.at(-1)!;
  expect(exit).toMatchObject({ stepType: 'loop-exit', loop: { result: false, endedBy: 'condition' } });
  // && stopped at !found: k < items.length was never checked
  expect(exit.condition?.parts?.map((p) => p.expr)).toEqual(['found', '!found', '!found && k < items.length']);
});

test('binary search: a loop left with break keeps a true condition and says so', () => {
  const f = facts(js(P.BINARY_SEARCH));
  const exit = f.find((x) => x.stepType === 'loop-exit')!;
  expect(exit.loop).toMatchObject({ endedBy: 'break', withValues: 'low (2) <= high (3) -> true' });
  expect(exit.next?.why).toMatch(/break/);
  expect(f.find((x) => x.stepType === 'loop-enter')?.array?.indexes.map((i) => i.name)).toEqual(['low', 'high']);
});

test('operators and swaps are found the same way in other languages', () => {
  expect(operatorsIn('if n % 2 == 0 and not done:', 'python').map((o) => o.op)).toEqual(['%', '==', 'and', 'not']);
  expect(operatorsIn('while (i < n && a[i] != 0) {', 'java').map((o) => o.op)).toEqual(['<', '&&', '!=']);
  expect(operatorsIn('if (s.equals("a=b")) {', 'java')).toEqual([]);
  expect([...swapLines('int t = a[i];\na[i] = a[j];\na[j] = t;')]).toEqual([1, 2, 3]);
  expect([...swapLines('a, b = b, a')]).toEqual([1]);
  expect([...swapLines('[arr[i], arr[j]] = [arr[j], arr[i]];')]).toEqual([1]);
  expect([...swapLines('a = b\nb = c\nc = d')]).toEqual([]);
});

test('Python: the tracer records each part of a condition during the real run', async () => {
  const indexURL = dirname(createRequire(import.meta.url).resolve('pyodide/pyodide.mjs')) + '/';
  const py: PyodideAPI = await loadPyodide({ indexURL, env: { PYTHONHASHSEED: '0' } });
  py.runPython(readFileSync(join(import.meta.dirname, '../src/runner/tracer.py'), 'utf8'));
  py.runPython('lock_down()');
  const run = py.globals.get('run');
  const source = 'word = "a1"\ni = 0\nwhile i < len(word) and word[i].isalpha():\n    i += 1\nprint(i)';
  const r = JSON.parse(run(source, '[]'));
  const trace = { language: 'python', source, steps: r.steps.map((s: object) => ({ ...s, explain: { what: '', life: '' } })) } as Trace;
  const f = facts(trace);
  const enter = f.find((x) => x.stepType === 'loop-enter')!;
  expect(enter.condition?.parts).toEqual([
    { expr: 'i', value: '0' },
    { expr: 'word', value: "'a1'" },
    { expr: 'len(word)', value: '2' },
    { expr: 'i < len(word)', value: 'True' },
    { expr: 'word[i]', value: "'a'" },
    { expr: 'word[i].isalpha()', value: 'True' },
    { expr: 'i < len(word) and word[i].isalpha()', value: 'True' },
  ]);
  const exit = f.find((x) => x.stepType === 'loop-exit')!;
  expect(exit.condition?.parts?.at(-1)).toEqual({ expr: 'i < len(word) and word[i].isalpha()', value: 'False' });
  // a condition that calls the program's own function gets no parts (it could have side effects)
  const r2 = JSON.parse(run('def ok(x):\n    return x > 0\nif ok(1):\n    print(1)', '[]'));
  expect(r2.steps.some((s: { parts?: unknown }) => s.parts)).toBe(false);
});
