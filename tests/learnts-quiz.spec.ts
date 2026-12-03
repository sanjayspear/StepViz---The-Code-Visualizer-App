// The Learn TypeScript quiz engine (owner, 2026-12-04): drawing, scoring, levels, study-next, weak-topic
// retakes, timing and the stored session.
import { test, expect } from '@playwright/test';
import type { Question } from '../src/learn/ts/types';
import {
  check, choose, drawMock, drawModuleQuiz, finish, level, mockMinutes, newSession, parseSession, pointsToTarget, rng, score,
  secondsLeft, studyNext, toRecord, toggleFlag, unanswered, verdict, weakTopicIds,
} from '../src/learn/ts/quiz';

/** A made-up bank: 10 questions in each of the 12 modules; the answer is option (n % 4). */
const BANK: Question[] = Array.from({ length: 120 }, (_, i) => ({
  id: `q${i}`,
  module: Math.floor(i / 10) + 1,
  difficulty: 'senior',
  kind: 'code-reading',
  tags: [],
  prompt: `Q${i}`,
  options: ['a', 'b', 'c', 'd'],
  answer: (i % 4) as 0 | 1 | 2 | 3,
  explain: ['x', 'x', 'x', 'x'],
  lesson: { slug: 'foundations', lesson: 1 },
  checks: [],
}));
const right = (id: string) => BANK.find((q) => q.id === id)!.answer;

test('mock: 60 questions, 5 from every module, no repeats, repeatable with a seed, mixed order', () => {
  const ids = drawMock(BANK, rng(42));
  expect(ids).toHaveLength(60);
  expect(new Set(ids).size).toBe(60);
  for (let m = 1; m <= 12; m++) expect(ids.filter((id) => BANK.find((q) => q.id === id)!.module === m)).toHaveLength(5);
  expect(drawMock(BANK, rng(42))).toEqual(ids);
  expect(drawMock(BANK, rng(7))).not.toEqual(ids);
  // Not grouped by module.
  const firstFive = ids.slice(0, 5).map((id) => BANK.find((q) => q.id === id)!.module);
  expect(new Set(firstFive).size).toBeGreaterThan(1);
  // A smaller bank gives what it has.
  expect(drawMock(BANK.slice(0, 10), rng(1))).toHaveLength(5);
});

test('module quiz: 8 questions of that module', () => {
  const ids = drawModuleQuiz(BANK, 5, rng(3));
  expect(ids).toHaveLength(8);
  expect(ids.every((id) => BANK.find((q) => q.id === id)!.module === 5)).toBe(true);
});

test('time: 90 minutes for 60 questions, in proportion for fewer; the clock runs down to 0', () => {
  expect(mockMinutes(60)).toBe(90);
  expect(mockMinutes(10)).toBe(15);
  expect(mockMinutes(1)).toBe(2);
  const s = newSession('mock', drawMock(BANK, rng(1)), 1_000_000);
  expect(secondsLeft(s, 1_000_000)).toBe(90 * 60);
  expect(secondsLeft(s, 1_000_000 + 60_000)).toBe(89 * 60);
  expect(secondsLeft(s, 1_000_000 + 999 * 60_000)).toBe(0);
  expect(secondsLeft(newSession('practice', ['q1'], 0), 5)).toBeNull();
});

test('answering, checking, flagging: a checked answer is locked; mock answers are never checked', () => {
  let s = newSession('practice', ['q0', 'q1', 'q2'], 0);
  s = choose(s, 'q0', 2);
  s = choose(s, 'q0', 0);
  expect(s.answers.q0).toBe(0);
  s = check(s, 'q0');
  s = choose(s, 'q0', 3);
  expect(s.answers.q0).toBe(0); // locked once checked
  expect(check(s, 'q1').checked.q1).toBeUndefined(); // nothing chosen yet
  s = toggleFlag(s, 'q2');
  expect(s.flagged).toEqual({ q2: true });
  expect(toggleFlag(s, 'q2').flagged).toEqual({});
  expect(unanswered(s)).toBe(2);
  let m = newSession('mock', ['q0'], 0);
  m = check(choose(m, 'q0', 1), 'q0');
  expect(m.checked).toEqual({});
  m = finish(m, 10);
  expect(choose(m, 'q0', 2).answers.q0).toBe(1); // finished: locked
});

test('scoring: right / total, by module, missed (wrong or unanswered) in order', () => {
  const ids = ['q0', 'q1', 'q10', 'q11', 'q12'];
  let s = newSession('mock', ids, 0);
  s = choose(s, 'q0', right('q0'));
  s = choose(s, 'q1', (right('q1') + 1) % 4);
  s = choose(s, 'q10', right('q10'));
  s = choose(s, 'q11', right('q11'));
  // q12 unanswered
  const sc = score(s, BANK);
  expect(sc).toEqual({ right: 3, total: 5, percent: 60, byModule: { 1: [1, 2], 2: [2, 3] }, missed: ['q1', 'q12'] });
});

test('levels, the 80% target, study-next and the verdict', () => {
  expect(level(4, 5)).toBe('strong');
  expect(level(3, 5)).toBe('review');
  expect(level(2, 5)).toBe('weak');
  expect(level(0, 0)).toBe('weak');
  // The mockup's example: 47 of 60, two points under 48 (80%).
  const sc = { right: 47, total: 60, percent: 78, missed: [], byModule: { 1: [5, 5], 5: [3, 5], 7: [2, 5], 9: [3, 5], 10: [3, 5], 2: [5, 5] } as Record<number, [number, number]> };
  expect(pointsToTarget(sc)).toBe(1);
  expect(studyNext(sc).map((x) => x.module)).toEqual([7, 5, 9]);
  expect(verdict(sc).title).toBe('Almost senior-ready');
  expect(verdict(sc).text).toBe('You are 1 point under the 80% target. Advanced type system is the main gap. Fix that module and you clear the bar.');
  expect(verdict({ ...sc, right: 48, percent: 80 }).title).toBe('Senior-ready');
  expect(verdict({ ...sc, right: 30, percent: 50 }).title).toBe('Not senior-ready yet');
});

test('retake weak topics: every bank question of the modules that need review or are weak', () => {
  const sc = { right: 0, total: 0, percent: 0, missed: [], byModule: { 1: [5, 5], 3: [3, 5], 7: [1, 5] } as Record<number, [number, number]> };
  const ids = weakTopicIds(sc, BANK);
  expect(ids).toHaveLength(20);
  expect(new Set(ids.map((id) => BANK.find((q) => q.id === id)!.module))).toEqual(new Set([3, 7]));
});

test('a finished test becomes a history record (scores only)', () => {
  let s = newSession('module', ['q0', 'q1'], Date.UTC(2026, 11, 4, 10), 'foundations');
  s = finish(choose(s, 'q0', right('q0')), Date.UTC(2026, 11, 4, 10, 3));
  expect(toRecord(s, score(s, BANK))).toEqual({ kind: 'foundations', at: '2026-12-04T10:03:00.000Z', score: 1, total: 2, byModule: { 1: [1, 2] }, seconds: 180 });
});

test('the stored session survives a reload and ignores broken or unknown data', () => {
  let s = newSession('mock', ['q0', 'q1'], 5);
  s = toggleFlag(choose(s, 'q1', 3), 'q0');
  expect(parseSession(JSON.stringify(s), BANK)).toEqual(s);
  expect(parseSession(null, BANK)).toBeNull();
  expect(parseSession('not json', BANK)).toBeNull();
  expect(parseSession(JSON.stringify({ ...s, version: 2 }), BANK)).toBeNull();
  expect(parseSession(JSON.stringify({ ...s, ids: ['gone'] }), BANK)).toBeNull();
  const odd = parseSession(JSON.stringify({ ...s, ids: ['q0', 'gone', 'q1'], answers: { q0: 9, q1: 2, gone: 1 }, current: 99 }), BANK)!;
  expect(odd.ids).toEqual(['q0', 'q1']);
  expect(odd.answers).toEqual({ q1: 2 });
  expect(odd.current).toBe(1);
});
