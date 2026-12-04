// Course progress status (owner, 2026-12-04): completion only from the student's own actions, counts only of
// the course's own modules with content, one primary button label in every state, and broken stored data
// falling back to "not started". Pure functions, no browser.
import { test, expect } from '@playwright/test';
import { courseStatus, EMPTY_LEARN, isModuleComplete, parseLearn, primaryLabel, type LearnProgress } from '../src/learn/framework/progress';
import { TS_META } from '../src/learn/ts/meta';
import { PY_META } from '../src/learn/py/meta';
import { LESSONS as TS_LESSONS } from '../src/learn/ts/lessons';
import { PY_LESSONS } from '../src/learn/py/lessons';
import type { CourseMeta } from '../src/learn/framework/types';

const progress = (p: Partial<LearnProgress>): LearnProgress => ({ ...EMPTY_LEARN, seen: {}, finished: {}, completed: {}, history: [], ...p });
const finishedAll = (slug: string, n = 6) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${slug}/${i + 1}`, true as const]));
const COURSES: [string, CourseMeta][] = [['TypeScript', TS_META], ['Python', PY_META]];

test('each course\'s lesson counts (main bundle) match its content', () => {
  expect(TS_META.lessonCounts).toEqual(Object.fromEntries(TS_LESSONS.map((m) => [m.slug, m.lessons.length])));
  expect(PY_META.lessonCounts).toEqual(Object.fromEntries(PY_LESSONS.map((m) => [m.slug, m.lessons.length])));
  expect(TS_META.progressKey).not.toBe(PY_META.progressKey);
});

for (const [name, meta] of COURSES) {
  test(`${name}: empty progress is not started, 0 of 12, "Start Module 1"`, () => {
    const s = courseStatus(meta, parseLearn(null));
    expect(s).toMatchObject({ state: 'not-started', done: 0, total: 12 });
    expect(primaryLabel(s)).toBe('Start Module 1');
  });

  test(`${name}: opening lessons and taking quizzes is not progress; finishing every lesson of one module is 1 of 12`, () => {
    const first = meta.modules[0];
    const opened = progress({ seen: finishedAll(first.slug), history: [{ kind: 'mock', at: 'x', score: 1, total: 5, byModule: {} }] });
    expect(courseStatus(meta, opened)).toMatchObject({ state: 'not-started', done: 0 });
    const oneLesson = progress({ finished: { [`${first.slug}/1`]: true } });
    expect(courseStatus(meta, oneLesson)).toMatchObject({ state: 'in-progress', done: 0 });
    expect(primaryLabel(courseStatus(meta, oneLesson))).toBe(`Continue: Module 1, ${first.title}`);
    const s = courseStatus(meta, progress({ finished: finishedAll(first.slug) }));
    expect(s).toMatchObject({ state: 'in-progress', done: 1, total: 12 });
    expect(primaryLabel(s)).toBe(`Continue: Module 2, ${meta.modules[1].title}`);
  });

  test(`${name}: completed only when every module is complete; then "Review course" opens Module 1`, () => {
    const all = Object.fromEntries(meta.modules.map((m) => [m.slug, true as const]));
    const s = courseStatus(meta, progress({ completed: all }));
    expect(s).toMatchObject({ state: 'completed', done: 12, total: 12 });
    expect(primaryLabel(s)).toBe('Review course');
    expect(s.next.slug).toBe(meta.modules[0].slug);
    const { [meta.modules[11].slug]: _last, ...elevenOnly } = all;
    expect(courseStatus(meta, progress({ completed: elevenOnly }))).toMatchObject({ state: 'in-progress', done: 11 });
  });
}

test('modules without content are not counted, show no start, and keep the course from "completed"', () => {
  const meta: CourseMeta = { ...PY_META, lessonCounts: { [PY_META.modules[0].slug]: 6, [PY_META.modules[1].slug]: 6 } };
  const empty = courseStatus(meta, parseLearn(null));
  expect(empty).toMatchObject({ state: 'not-started', done: 0, total: 2 });
  // A completion stored for a module without content does not count.
  const unwritten = PY_META.modules[5];
  expect(isModuleComplete(meta, progress({ completed: { [unwritten.slug]: true } }), unwritten)).toBe(false);
  // Both written modules done: in progress (not completed), and Continue points at no unwritten module.
  const s = courseStatus(meta, progress({ completed: { [PY_META.modules[0].slug]: true, [PY_META.modules[1].slug]: true } }));
  expect(s).toMatchObject({ state: 'in-progress', done: 2, total: 2 });
  expect(primaryLabel(s)).toBeTruthy();
});

test('one course\'s module names in the other\'s data are never counted (the old count added up every stored key)', () => {
  const tsSlugs = Object.fromEntries(TS_META.modules.map((m) => [m.slug, true as const]));
  expect(courseStatus(PY_META, progress({ completed: tsSlugs }))).toMatchObject({ state: 'not-started', done: 0 });
  const pySlugs = Object.fromEntries(PY_META.modules.map((m) => [m.slug, true as const]));
  expect(courseStatus(TS_META, progress({ completed: pySlugs }))).toMatchObject({ state: 'not-started', done: 0 });
});

test('a primary button label exists in every state (a missing one fails)', () => {
  for (const [, meta] of COURSES) {
    const states = [parseLearn(null), progress({ finished: { [`${meta.modules[0].slug}/1`]: true } }), progress({ completed: Object.fromEntries(meta.modules.map((m) => [m.slug, true as const])) })];
    expect(states.map((p) => courseStatus(meta, p).state)).toEqual(['not-started', 'in-progress', 'completed']);
    for (const p of states) expect(primaryLabel(courseStatus(meta, p)).length).toBeGreaterThan(5);
  }
});

test('corrupt stored values fall back to "not started" without throwing', () => {
  for (const raw of ['{ not json', 'null', '[]', '42', JSON.stringify({ version: 1, finished: 'all', completed: [1, 2] }), JSON.stringify({ version: 9, completed: { 'python-basics': true } })]) {
    const s = courseStatus(PY_META, parseLearn(raw));
    expect(s, raw).toMatchObject({ state: 'not-started', done: 0, total: 12 });
  }
  // Older data (no "finished") keeps its completed modules: no data loss.
  const old = parseLearn(JSON.stringify({ version: 1, seen: { 'foundations/1': true }, completed: { foundations: true }, history: [] }));
  expect(courseStatus(TS_META, old)).toMatchObject({ state: 'in-progress', done: 1 });
});
