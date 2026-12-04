// Learn Python's content checks (owner, 2026-12-04: "verify every snippet and every answer by running real
// Python"). Two engines:
//  - StepViz's own Python tracer (src/runner/tracer.py in Pyodide, exactly what the visualiser runs)
//    records each runnable lesson's steps into src/learn/py/lessons/traces.json. `npm run learnpy`
//    rewrites it; here a stale file fails.
//  - Real CPython 3.12+ (tests/learnpy/python.ts) runs every lesson, mistake and the landing card and
//    must agree with what the course says. Skipped locally without python3; required in CI.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide, type PyodideAPI } from 'pyodide';
import { PY_LESSONS } from '../src/learn/py/lessons';
import { PY_LANDING_PREVIEW, PY_PREVIEW_PROGRAM } from '../src/learn/py/landing';
import { stepsFromRun, traceKey } from '../src/learn/py/steps';
import type { PyLesson, PyMistake, RecordedStep, RecordedTraces } from '../src/learn/py/types';
import { needPython, runPython, type PyJob, type PyResult } from './learnpy/python';

// In order, in one worker: the first test writes traces.json in `npm run learnpy`.
test.describe.configure({ mode: 'default' });

const TRACES_FILE = join(import.meta.dirname, '../src/learn/py/lessons/traces.json');
const WRITE = !!process.env.LEARNPY_WRITE;
/** A lesson is short enough to step through by hand. */
const MAX_STEPS = 40;

let py: PyodideAPI;
let traceRun: (source: string, inputs: string) => string;

test.beforeAll(async () => {
  py = await loadPyodide();
  py.runPython(readFileSync(join(import.meta.dirname, '../src/runner/tracer.py'), 'utf8'));
  py.runPython('lock_down()');
  traceRun = py.globals.get('run');
});

const lessons = () => PY_LESSONS.flatMap((m) => m.lessons.map((l, i) => ({ key: traceKey(m.slug, i + 1), lesson: l })));
const runnable = () => lessons().filter((x) => x.lesson.runs !== false);

function record(l: PyLesson) {
  const r = JSON.parse(traceRun(l.code, JSON.stringify(l.inputs ?? [])));
  const steps: RecordedStep[] = r.steps.map((s: RecordedStep) => ({
    line: s.line,
    ...(s.kind ? { kind: s.kind } : {}),
    ...(s.detail ? { detail: s.detail } : {}),
    frames: s.frames,
    output: s.output,
    ...(s.error ? { error: s.error } : {}),
  }));
  return { status: r.status as string, steps };
}

test('recorded runs are up to date (npm run learnpy rewrites them)', () => {
  const fresh: RecordedTraces = {};
  for (const { key, lesson } of runnable()) {
    const r = record(lesson);
    expect.soft(r.status, `${key}: StepViz's tracer must finish the program`).toBe('ok');
    fresh[key] = { code: lesson.code, inputs: lesson.inputs ?? [], steps: r.steps };
  }
  const json = JSON.stringify(fresh, null, 1) + '\n';
  if (WRITE) writeFileSync(TRACES_FILE, json);
  const saved = readFileSync(TRACES_FILE, 'utf8');
  expect(saved === json, 'src/learn/py/lessons/traces.json is out of date: run `npm run learnpy`').toBe(true);
});

test('each runnable lesson: no crash, the stated output, a short run, notes on real steps', () => {
  const saved = JSON.parse(readFileSync(TRACES_FILE, 'utf8')) as RecordedTraces;
  for (const { key, lesson } of runnable()) {
    const rec = saved[key];
    expect(rec, `${key} has a recorded run`).toBeTruthy();
    const last = rec.steps[rec.steps.length - 1];
    expect.soft(last.error, `${key} must not crash`).toBeUndefined();
    expect.soft(last.output, `${key}: the output StepViz shows`).toBe(lesson.output);
    expect.soft(rec.steps.length, `${key}: steps`).toBeLessThanOrEqual(MAX_STEPS);
    for (const n of Object.keys(lesson.notes ?? {}).map(Number)) {
      expect.soft(n >= 1 && n <= rec.steps.length, `${key}: note for step ${n} of ${rec.steps.length}`).toBe(true);
    }
    // every step has words (the explainer covers what notes leave out)
    for (const [i, s] of stepsFromRun(lesson.code, rec.steps, lesson.notes).entries()) expect.soft(s.text.trim(), `${key} step ${i + 1} text`).not.toBe('');
  }
});

test('lessons that do not run in StepViz have hand-written steps on real lines', () => {
  for (const { key, lesson } of lessons().filter((x) => x.lesson.runs === false)) {
    const lines = lesson.code.split('\n').length;
    expect(lesson.steps?.length, `${key} steps`).toBeGreaterThan(0);
    for (const s of lesson.steps!) expect.soft(s.line >= 1 && s.line <= lines, `${key} line ${s.line}`).toBe(true);
  }
});

test('the content model: tabs, words, recap, two or more mistakes, every mistake checked', () => {
  for (const m of PY_LESSONS) {
    expect(m.lessons.length, m.slug).toBeGreaterThanOrEqual(5);
    expect(m.interview).toMatch(/8 questions/);
    for (const l of m.lessons) {
      expect.soft(l.plain.length, l.tab).toBeGreaterThan(0);
      expect.soft(l.recap.length, l.tab).toBeGreaterThan(0);
      expect.soft(l.mistakes.length, l.tab).toBeGreaterThanOrEqual(2);
      for (const mk of l.mistakes) {
        expect.soft(mk.avoidRaises !== undefined || mk.avoidOutput !== undefined, `${l.tab} / ${mk.title}: the Avoid code needs a checked result`).toBe(true);
        expect.soft(mk.betterOutput, `${l.tab} / ${mk.title}: the Better code needs a checked output`).toBeDefined();
      }
      // `backtick` code marks come in pairs
      for (const t of [...l.plain, l.comparison.text, ...l.recap, ...l.mistakes.map((x) => x.why), ...Object.values(l.notes ?? {})]) {
        expect.soft(t.split('`').length % 2, `${l.tab}: unpaired backtick in "${t}"`).toBe(1);
      }
    }
  }
});

// ---- real Python -----------------------------------------------------------------------------------

const program = (mk: PyMistake, code: string) => [mk.context, code, mk.after].filter(Boolean).join('\n');

/** What is wrong with one mistake, given real Python's results for its Avoid and Better programs. */
function mistakeProblems(mk: PyMistake, avoid: PyResult, better: PyResult): string[] {
  const out: string[] = [];
  if (mk.avoidRaises) {
    if (avoid.error?.type !== mk.avoidRaises) out.push(`Avoid should raise ${mk.avoidRaises}, got ${avoid.error ? avoid.error.type : 'no error'}`);
  } else if (avoid.error) out.push(`Avoid raised ${avoid.error.type}: ${avoid.error.message}`);
  if (mk.avoidOutput !== undefined && avoid.output !== mk.avoidOutput) out.push(`Avoid printed ${JSON.stringify(avoid.output)}, not ${JSON.stringify(mk.avoidOutput)}`);
  if (better.error) out.push(`Better raised ${better.error.type}: ${better.error.message}`);
  if (mk.betterOutput !== undefined && better.output !== mk.betterOutput) out.push(`Better printed ${JSON.stringify(better.output)}, not ${JSON.stringify(mk.betterOutput)}`);
  return out;
}

test('real Python: every lesson prints what the course says, as StepViz does', () => {
  needPython(test.skip);
  const all = lessons();
  const jobs: PyJob[] = all.map(({ lesson }) => ({ mode: 'run', code: lesson.code, inputs: lesson.inputs ?? [] }));
  const extras = all.flatMap(({ key, lesson }) => (lesson.extra ?? []).filter((b) => b.lang === 'python').map((b) => ({ key, code: b.code })));
  const results = runPython([...jobs, ...extras.map((e): PyJob => ({ mode: 'compile', code: e.code }))]);
  all.forEach(({ key, lesson }, i) => {
    const r = results[i];
    if (lesson.runs === false && lesson.output === '') return;
    expect.soft(r.error, `${key} raised`).toBeNull();
    expect.soft(r.output, `${key}: real Python's output`).toBe(lesson.output);
  });
  extras.forEach((e, i) => expect.soft(results[jobs.length + i].error, `${e.key}: Python block`).toBeNull());
});

test('real Python: every mistake does what its card says', () => {
  needPython(test.skip);
  const all = lessons().flatMap(({ key, lesson }) => lesson.mistakes.map((mk) => ({ key, mk })));
  const results = runPython(all.flatMap(({ mk }): PyJob[] => [{ mode: 'run', code: program(mk, mk.avoid) }, { mode: 'run', code: program(mk, mk.better) }]));
  all.forEach(({ key, mk }, i) => {
    expect.soft(mistakeProblems(mk, results[2 * i], results[2 * i + 1]), `${key} / ${mk.title}`).toEqual([]);
  });
});

test('real Python: the landing card shows the values at its running line', () => {
  needPython(test.skip);
  const p = PY_LANDING_PREVIEW;
  expect(PY_PREVIEW_PROGRAM.startsWith(p.code + '\n'), 'the card shows the start of the program').toBe(true);
  const names = p.boxes.filter((b) => b.name !== 'output').map((b) => b.name);
  const [r] = runPython([{ mode: 'probe', code: PY_PREVIEW_PROGRAM, line: p.line, names }]);
  expect(r.error).toBeNull();
  for (const b of p.boxes) {
    if (b.name === 'output') expect(r.outputAtLine?.replace(/\n$/, '')).toBe(b.value);
    else expect(r.values?.[b.name], b.name).toBe(b.value);
  }
});

test('guard: the checks catch a wrong output, a wrong error and a Better that fails', () => {
  needPython(test.skip);
  const wrong: PyMistake = { title: 't', why: '', avoid: 'print(1 + 1)', avoidOutput: '3\n', better: 'print(x)', betterOutput: '1\n' };
  const raises: PyMistake = { title: 't', why: '', avoid: 'x = 1', avoidRaises: 'TypeError', better: 'print(2)', betterOutput: '2\n' };
  const [a, b, c, d] = runPython([wrong.avoid, wrong.better, raises.avoid, raises.better].map((code): PyJob => ({ mode: 'run', code })));
  expect(mistakeProblems(wrong, a, b)).toEqual(['Avoid printed "2\\n", not "3\\n"', 'Better raised NameError: name \'x\' is not defined', 'Better printed "", not "1\\n"']);
  expect(mistakeProblems(raises, c, d)).toEqual(['Avoid should raise TypeError, got no error']);
  const [lesson] = runPython([{ mode: 'run', code: "print('a', 'b', sep='-')" }]);
  expect(lesson.output).not.toBe('a b\n');
});
