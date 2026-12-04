// Learn TypeScript content, checked with the real TypeScript compiler (no unverified claims), and
// the progress storage (owner, 2026-12-04).
import { test, expect } from '@playwright/test';
import { compile, typeOf, callParams, callInfo } from './learnts/compiler';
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
    finished: {},
    completed: { foundations: true },
    history: [{ kind: 'mock', at: '2026-12-04T10:00:00Z', score: 47, total: 60, byModule: { 7: [2, 5] }, seconds: 4260 }],
  });
  const many = { version: 1, seen: {}, completed: {}, history: Array.from({ length: 80 }, (_, i) => ({ kind: 'practice', at: String(i), score: i, total: 80, byModule: {} })) };
  const kept = parseLearn(JSON.stringify(many)).history;
  expect(kept).toHaveLength(MAX_HISTORY);
  expect(kept.at(-1)!.score).toBe(79);
});

// ---- lessons -------------------------------------------------------------------------------------

import ts from 'typescript';
import { blankSourceFile } from 'ts-blank-space';
import { runJs } from '../src/runner/js/runtime';
import { LESSONS } from '../src/learn/ts/lessons';
import type { Lesson } from '../src/learn/ts/types';

/** Run a lesson's code with StepViz's own JavaScript tracer (types blanked, lines kept). */
function trace(code: string) {
  const sf = ts.createSourceFile('lesson.ts', code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const r = runJs(blankSourceFile(sf), { maxSteps: 2000, maxSeconds: 5 }, code);
  expect(r.status, r.error?.message).toBe('ok');
  return r.steps;
}

/**
 * The state when a line has finished the first time it runs (the visualiser shows the state after
 * each line). A line that calls a function is first recorded as the call starts (kind "call", the
 * callee's frame already open); the step after the call returns is the finished line.
 */
function after(steps: ReturnType<typeof trace>, line: number) {
  // Callbacks on the same line (map, reduce, filter) run in deeper frames: the line itself finishes
  // in the outermost frame that runs it.
  const here = steps.filter((x) => x.line === line);
  const depth = Math.min(...here.map((x) => x.frames.length));
  const s = here.find((x) => x.kind !== 'call' && x.frames.length === depth);
  if (!s) throw new Error(`line ${line} never finishes`);
  return s;
}

const inline = (text: string) => (text.split("`").length - 1) % 2;

function checkLesson(slug: string, i: number, lesson: Lesson, soft = true) {
  // soft: report every mismatch in a module at once; hard (the guard test): stop at the first.
  const check = soft ? expect.soft : expect;
  const where = `${slug} lesson ${i + 1} (${lesson.tab})`;
  const opts = lesson.options ?? {};
  const as = { tsx: lesson.tsx };
  const c = compile(lesson.code, opts, as);
  expect(c.errors, `${where}: the step-through code must compile`).toEqual([]);
  const lines = lesson.code.split('\n').length;
  const runs = lesson.runs !== false;
  const steps = runs ? trace(lesson.code) : [];
  if (!runs) {
    const runtimeBoxes = lesson.steps.flatMap((st) => st.boxes).filter((b) => b.kind === 'value' || b.kind === 'output');
    expect(runtimeBoxes, `${where}: code that does not run in the tracer has no value / output boxes`).toEqual([]);
  }
  expect(lesson.steps.length, where).toBeGreaterThanOrEqual(3);
  for (const step of lesson.steps) {
    expect(step.line, where).toBeGreaterThanOrEqual(1);
    expect(step.line, where).toBeLessThanOrEqual(lines);
    for (const box of step.boxes) {
      const what = `${where}, line ${step.line}, ${box.kind} box ${box.name}`;
      if (box.kind === 'type') check(typeOf(c, box.name, box.at ?? step.line, box.expand, box.shape), what).toBe(box.value);
      if (box.kind === 'type-arg') check(callInfo(c, box.at ?? step.line).typeArgs[box.name], what).toBe(box.value);
      if (box.kind === 'param') check(callInfo(c, box.at ?? step.line).params[box.name], what).toBe(box.value);
      expect(box.kind, `${what}: note boxes are not checked; use a checked kind`).not.toBe('note');
      expect(box.value.includes('…'), `${what}: a value cut short by the tracer; use a shorter example`).toBe(false);
      if (box.kind === 'value') {
        const frames = after(steps, step.line).frames;
        const shown = [...frames].reverse().find((f) => box.name in f.vars)?.vars[box.name];
        check(shown, what).toBe(box.value);
      }
      if (box.kind === 'output') check(after(steps, step.line).output.trimEnd(), what).toBe(box.value);
    }
  }
  for (const m of lesson.mistakes) {
    const ctx = m.context ? `${m.context}\n` : '';
    const mOpts = { ...opts, ...(m.options ?? {}) };
    const avoid = compile(ctx + m.avoid, mOpts, as).errors;
    if (m.avoidError) check(avoid.some((e) => e.includes(`TS${m.avoidError} `)), `${where}: "${m.title}" Avoid should fail with TS${m.avoidError}, got ${JSON.stringify(avoid)}`).toBe(true);
    else check(avoid, `${where}: "${m.title}" Avoid compiles (it is a bad idea, not an error)`).toEqual([]);
    check(compile(ctx + m.better, mOpts, as).errors, `${where}: "${m.title}" Better must compile`).toEqual([]);
  }
  for (const block of lesson.extra ?? []) {
    if (block.lang === 'ts' || block.lang === 'dts') {
      expect(compile(block.code, opts, { dts: block.lang === 'dts' }).errors, `${where}: "${block.label}" compiles`).toEqual([]);
      continue;
    }
    if (block.lang !== 'json') continue;
    const parsed = ts.parseConfigFileTextToJson('tsconfig.json', block.code);
    expect(parsed.error, `${where}: "${block.label}" is valid JSON`).toBeUndefined();
    if (!('compilerOptions' in parsed.config)) continue;
    // Options only: an empty file system (no scan of the disk for input files).
    const noFiles: ts.ParseConfigHost = { useCaseSensitiveFileNames: true, readDirectory: () => [], fileExists: () => false, readFile: () => undefined };
    const config = ts.parseJsonConfigFileContent(parsed.config, noFiles, '/project');
    expect(config.errors.filter((e) => e.code !== 18003).map((e) => e.messageText), `${where}: tsconfig options are real`).toEqual([]);
  }
  // Text: every `code` mark is closed; required parts are there.
  for (const t of [...lesson.plain, lesson.comparison.text, ...lesson.steps.map((s) => s.text), ...lesson.recap]) expect(inline(t), `${where}: unclosed backtick in "${t}"`).toBe(0);
  expect(lesson.plain.length, where).toBeGreaterThanOrEqual(2);
  expect(lesson.mistakes.length, where).toBeGreaterThanOrEqual(1);
  expect(lesson.recap.length, where).toBeGreaterThanOrEqual(2);
}

for (const mod of LESSONS) {
  test(`lessons of ${mod.slug}: code compiles, every type is the compiler's, every value and output is the tracer's`, () => {
    expect(moduleBySlug(mod.slug), mod.slug).toBeTruthy();
    expect(mod.lessons.length).toBeGreaterThanOrEqual(5);
    mod.lessons.forEach((lesson, i) => checkLesson(mod.slug, i, lesson));
  });
}

test('the lesson check catches wrong claims (a wrong type, a wrong value, a wrong error code)', () => {
  const base = LESSONS[0].lessons[2];
  const wrongType = structuredClone(base);
  wrongType.steps[0].boxes[0] = { name: 'title', value: 'number', kind: 'type' };
  expect(() => checkLesson('test', 0, wrongType, false)).toThrow();
  const wrongValue = structuredClone(base);
  wrongValue.steps[1].boxes[1] = { name: 'pages', value: '41', kind: 'value' };
  expect(() => checkLesson('test', 0, wrongValue, false)).toThrow();
  const wrongError = structuredClone(base);
  wrongError.mistakes[0].avoidError = 2345;
  expect(() => checkLesson('test', 0, wrongError, false)).toThrow();
});
