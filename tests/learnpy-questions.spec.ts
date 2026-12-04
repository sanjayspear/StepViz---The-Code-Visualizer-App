// Learn Python's Senior Interview Challenge bank: the rules every question follows, and real CPython 3.12+
// for every snippet and check (skipped locally without python3, required in CI).
import { test, expect } from '@playwright/test';
import { PY_QUESTIONS as QUESTIONS } from '../src/learn/py/questions';
import { PY_LESSONS } from '../src/learn/py/lessons';
import { MODULES } from '../src/learn/py/curriculum';
import { PY_META } from '../src/learn/py/meta';
import { createQuiz, drawModuleQuiz, rng } from '../src/learn/framework/quiz';
import { INTERVIEW } from '../src/learn/framework/interview';
import type { PyCheck, PyQuestion } from '../src/learn/py/types';
import { needPython, runPython, type PyJob, type PyResult } from './learnpy/python';

const KINDS = ['output-prediction', 'debugging', 'trade-off', 'performance', 'best-practice'];

test('every question: a known module, four different options, every option explained, "Right." on the answer, a real lesson', () => {
  expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  for (const q of QUESTIONS) {
    const m = MODULES.find((x) => x.n === q.module);
    expect(m, q.id).toBeTruthy();
    expect(q.id.startsWith(`m${String(q.module).padStart(2, '0')}-`), q.id).toBe(true);
    expect(KINDS, q.id).toContain(q.kind);
    expect(['senior', 'staff'], q.id).toContain(q.difficulty);
    expect(new Set(q.options).size, `${q.id}: four different options`).toBe(4);
    expect(q.explain.every((e) => e.trim().length > 20), `${q.id}: every option explained`).toBe(true);
    expect(q.explain[q.answer].startsWith('Right.'), `${q.id}: the right option's explanation starts with "Right."`).toBe(true);
    expect(q.explain.filter((e) => e.startsWith('Right.')), `${q.id}: only one "Right."`).toHaveLength(1);
    // the lesson it links to exists
    expect(q.lesson.slug, q.id).toBe(m!.slug);
    const lessons = PY_LESSONS.find((x) => x.slug === q.lesson.slug)?.lessons;
    expect(lessons && q.lesson.lesson >= 1 && q.lesson.lesson <= lessons.length, `${q.id}: lesson ${q.lesson.slug}/${q.lesson.lesson}`).toBe(true);
    for (const t of [q.prompt, ...q.options, ...q.explain]) expect(t.split('`').length % 2, `${q.id}: unpaired backtick in "${t}"`).toBe(1);
    // proven by real Python, except trade-offs (documented behaviour with no runnable fact)
    const proofs = q.checks.length + (q.codeOutput !== undefined || q.codeRaises ? 1 : 0);
    if (q.kind !== 'trade-off') expect(proofs, `${q.id}: needs a real-Python check`).toBeGreaterThan(0);
    for (const c of q.checks) expect(c.output !== undefined || c.raises !== undefined, `${q.id} check "${c.shows}" states a result`).toBe(true);
  }
});

test('the full bank: 120 questions, 10 per module, every kind, both levels, a full 60-question mock', () => {
  expect(QUESTIONS).toHaveLength(120);
  for (const m of MODULES) expect(QUESTIONS.filter((q) => q.module === m.n), `module ${m.n}`).toHaveLength(10);
  for (const kind of KINDS) expect(QUESTIONS.filter((q) => q.kind === kind).length, kind).toBeGreaterThanOrEqual(5);
  expect(QUESTIONS.filter((q) => q.difficulty === 'staff').length).toBeGreaterThan(20);
  expect(QUESTIONS.filter((q) => q.difficulty === 'senior').length).toBeGreaterThan(40);
  // every question links to a lesson, and every module's lessons are tested somewhere
  for (const m of PY_LESSONS) expect(QUESTIONS.some((q) => q.lesson.slug === m.slug), m.slug).toBe(true);
  const engine = createQuiz({ modules: PY_META.modules, sessionKey: PY_META.sessionKey });
  expect(engine.drawMock(QUESTIONS, rng(1))).toHaveLength(INTERVIEW.mockQuestions);
});

test('the bank: 10 questions per written module, answers spread over A-D', () => {
  const written = [...new Set(QUESTIONS.map((q) => q.module))];
  for (const n of written) expect(QUESTIONS.filter((q) => q.module === n), `module ${n}`).toHaveLength(10);
  const positions = [0, 0, 0, 0];
  for (const q of QUESTIONS) positions[q.answer]++;
  expect(Math.min(...positions), 'every letter is the answer sometimes').toBeGreaterThan(0);
  expect(Math.max(...positions)).toBeLessThanOrEqual(Math.ceil(QUESTIONS.length / 2));
});

test('the engine with the Python bank: a module quiz is 8 of that module; a mock takes up to 5 per module; Python\'s session key', () => {
  const quiz = drawModuleQuiz(QUESTIONS, 1, rng(3));
  expect(quiz).toHaveLength(INTERVIEW.moduleQuizQuestions);
  expect(quiz.every((id) => QUESTIONS.find((q) => q.id === id)!.module === 1)).toBe(true);
  const engine = createQuiz({ modules: PY_META.modules, sessionKey: PY_META.sessionKey });
  expect(engine.SESSION_KEY).toBe('stepviz.learnpy.session.v1');
  const mock = engine.drawMock(QUESTIONS, rng(1));
  expect(mock.length).toBe(Math.min(INTERVIEW.mockQuestions, [...new Set(QUESTIONS.map((q) => q.module))].length * INTERVIEW.perModuleInMock));
});

// ---- real Python -----------------------------------------------------------------------------------

function checkProblems(what: string, want: Pick<PyCheck, 'output' | 'raises'>, r: PyResult): string[] {
  const out: string[] = [];
  if (want.raises) {
    if (r.error?.type !== want.raises) out.push(`${what} should raise ${want.raises}, got ${r.error ? `${r.error.type}: ${r.error.message}` : 'no error'}`);
  } else if (r.error) out.push(`${what} raised ${r.error.type}: ${r.error.message}`);
  if (want.output !== undefined && r.output !== want.output) out.push(`${what} printed ${JSON.stringify(r.output)}, not ${JSON.stringify(want.output)}`);
  return out;
}

function jobsFor(q: PyQuestion): { what: string; job: PyJob; want: Pick<PyCheck, 'output' | 'raises'> }[] {
  const jobs: { what: string; job: PyJob; want: Pick<PyCheck, 'output' | 'raises'> }[] = [];
  if (q.code !== undefined) {
    const runs = q.codeOutput !== undefined || q.codeRaises !== undefined;
    jobs.push({
      what: 'the snippet',
      job: runs ? { mode: 'run', code: q.code, inputs: q.codeInputs ?? [] } : { mode: 'compile', code: q.code },
      want: { output: q.codeOutput, raises: q.codeRaises },
    });
  }
  for (const c of q.checks) jobs.push({ what: `check "${c.shows}"`, job: { mode: 'run', code: c.code, inputs: c.inputs ?? [] }, want: c });
  return jobs;
}

test('real Python: every snippet and every check prints or raises exactly what the question says', () => {
  needPython(test.skip);
  const all = QUESTIONS.flatMap((q) => jobsFor(q).map((j) => ({ id: q.id, ...j })));
  const results = runPython(all.map((j) => j.job));
  all.forEach((j, i) => expect.soft(checkProblems(j.what, j.want, results[i]), j.id).toEqual([]));
});

test('guard: a wrong stated output or exception is caught', () => {
  needPython(test.skip);
  const [a, b] = runPython([
    { mode: 'run', code: 'print(-7 // 2)' },
    { mode: 'run', code: "print('3' * 2)" },
  ]);
  expect(checkProblems('x', { output: '-3\n' }, a)).toEqual(['x printed "-4\\n", not "-3\\n"']);
  expect(checkProblems('y', { raises: 'TypeError' }, b)).toEqual(['y should raise TypeError, got no error']);
});
