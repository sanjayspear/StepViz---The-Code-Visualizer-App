// Learn TypeScript's entry in the course list (main bundle: the hub and routes need it, not the content).
import type { CourseMeta } from '../framework/types';
import { MODULES, STAGES } from './curriculum';
import { LEARN_KEY } from './progress';

export const TS_META: CourseMeta = {
  id: 'typescript',
  name: 'TypeScript',
  label: 'Learn TypeScript',
  home: '#/learn/typescript',
  codeLang: 'typescript',
  progressKey: LEARN_KEY,
  sessionKey: 'stepviz.learnts.session.v1',
  stages: STAGES,
  modules: MODULES,
  // every module has 6 lessons (checked against the content in tests/learn-progress.spec.ts)
  lessonCounts: Object.fromEntries(MODULES.map((m) => [m.slug, 6])),
  hub: {
    text: 'Types, generics and the advanced type system, explained step by step. Twelve modules, then a senior interview test.',
    code: `function first<T>(a: T[]) {
  return a[0];
}`,
    chips: ['12 modules', 'Generics', 'Utility types', 'Conditional types'],
  },
};
