// The course framework (owner, 2026-12-04: "share, do not copy"): one set of routes, storage and quiz
// engine for every course; the TypeScript bindings still give what they gave before.
import { test, expect } from '@playwright/test';
import { COURSE_METAS, parseLearnAddress } from '../src/learn/courses';
import { courseRoutes } from '../src/learn/framework/route';
import { createQuiz, newSession, score } from '../src/learn/framework/quiz';
import { MODULES as PY_MODULES, STAGES as PY_STAGES } from '../src/learn/py/curriculum';
import { parseLearnHash } from '../src/learn/ts/route';
import { SESSION_KEY } from '../src/learn/ts/quiz';
import { LEARN_KEY } from '../src/learn/ts/progress';

test('addresses: #/learn is the hub; each course mirrors the same screens; anything else is not Learn', () => {
  expect(parseLearnAddress('#/learn')).toEqual({ hub: true });
  expect(parseLearnAddress('#/learn/')).toEqual({ hub: true });
  expect(parseLearnAddress('#/learn/cobol')).toEqual({ hub: true });
  expect(parseLearnAddress('#/practice')).toBeNull();
  expect(parseLearnAddress('#/')).toBeNull();
  for (const course of ['typescript', 'python'] as const) {
    const meta = COURSE_METAS.find((c) => c.id === course)!;
    const r = courseRoutes(meta.home);
    const m = meta.modules[4];
    expect(parseLearnAddress(meta.home)).toEqual({ course, route: { screen: 'landing' } });
    expect(parseLearnAddress(r.lessonHref(m.slug, 3))).toEqual({ course, route: { screen: 'lesson', slug: m.slug, lesson: 3 } });
    expect(parseLearnAddress(r.quizHref(m.slug))).toEqual({ course, route: { screen: 'quiz', slug: m.slug } });
    expect(parseLearnAddress(r.INTERVIEW_HREF)).toEqual({ course, route: { screen: 'interview' } });
    expect(parseLearnAddress(r.RUN_HREF)).toEqual({ course, route: { screen: 'interview-run' } });
    expect(parseLearnAddress(r.RESULTS_HREF)).toEqual({ course, route: { screen: 'interview-results' } });
    expect(parseLearnAddress(r.newTestHref('mock'))).toEqual({ course, route: { screen: 'interview-new', mode: 'mock' } });
    // A module of the other course is not a module here.
    expect(parseLearnAddress(`${meta.home}/m/nope`)).toEqual({ course, route: { screen: 'landing' } });
  }
  expect(parseLearnAddress('#/learn/python/m/generics')).toEqual({ course: 'python', route: { screen: 'landing' } });
  // The TypeScript binding still answers only for TypeScript.
  expect(parseLearnHash('#/learn/python')).toBeNull();
  expect(parseLearnHash('#/learn')).toBeNull();
});

test('courses: each has its own storage keys, 4 stages and 12 modules with unique slugs', () => {
  const keys = COURSE_METAS.flatMap((c) => [c.progressKey, c.sessionKey]);
  expect(new Set(keys).size).toBe(keys.length);
  expect(COURSE_METAS.find((c) => c.id === 'typescript')!.progressKey).toBe(LEARN_KEY);
  expect(COURSE_METAS.find((c) => c.id === 'typescript')!.sessionKey).toBe(SESSION_KEY);
  expect(COURSE_METAS.find((c) => c.id === 'python')!.progressKey).toBe('stepviz.learnpy.v1');
  for (const c of COURSE_METAS) {
    expect(c.stages.map((s) => s.id)).toEqual([1, 2, 3, 4]);
    expect(c.modules.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(c.modules.map((m) => m.slug)).size).toBe(12);
    for (const m of c.modules) expect(m.slug).toMatch(/^[a-z0-9-]+$/);
    expect(c.hub.chips.length).toBeGreaterThan(0);
  }
  // Python: the brief's curriculum, named as on the mockup.
  expect(PY_STAGES.map((s) => s.name)).toEqual(['Foundations', 'Core', 'Advanced', 'Professional']);
  expect(PY_MODULES.map((m) => `${m.stage} ${m.title}`)).toEqual([
    '1 Python basics',
    '1 Control flow and functions',
    '2 Data structures',
    '2 Strings, files and errors',
    '2 Object-oriented Python',
    '2 Modules and the standard library',
    '3 Iterators, generators, decorators',
    '3 Type hints and modern Python',
    '3 Concurrency and async',
    '3 Internals and performance',
    '4 Testing and quality',
    '4 Real projects',
  ]);
});

test('quiz engine made for a course: mock draws from its modules, verdict names its modules', () => {
  const quiz = createQuiz({ modules: PY_MODULES, sessionKey: 'k' });
  const bank = PY_MODULES.flatMap((m) => Array.from({ length: 10 }, (_, i) => ({ id: `${m.n}-${i}`, module: m.n, answer: 0 })));
  let seed = 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ids = quiz.drawMock(bank, random);
  expect(ids).toHaveLength(60);
  for (const m of PY_MODULES) expect(ids.filter((id) => id.startsWith(`${m.n}-`))).toHaveLength(5);
  const s = newSession('practice', ids, 0);
  const sc = score({ ...s, answers: Object.fromEntries(ids.filter((id) => !id.startsWith('9-')).map((id) => [id, 0])) }, bank);
  expect(sc.right).toBe(55);
  expect(quiz.verdict(sc).text).toContain('Concurrency and async');
});
