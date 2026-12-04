// Learn Python's entry in the course list (main bundle: the hub and routes need it, not the content).
import type { CourseMeta } from '../framework/types';
import { MODULES, STAGES } from './curriculum';

export const PY_META: CourseMeta = {
  id: 'python',
  name: 'Python',
  label: 'Learn Python',
  home: '#/learn/python',
  codeLang: 'python',
  progressKey: 'stepviz.learnpy.v1',
  sessionKey: 'stepviz.learnpy.session.v1',
  stages: STAGES,
  modules: MODULES,
  // every module has 6 lessons (checked against the content in tests/learn-progress.spec.ts)
  lessonCounts: Object.fromEntries(MODULES.map((m) => [m.slug, 6])),
  hub: {
    text: 'From your first line to generators, async and internals. Lessons run your code for real, one step at a time.',
    code: `def log_calls(fn):
    def wrapper(*args):
        print('calling', fn.__name__)
        return fn(*args)
    return wrapper`,
    activeLine: 3,
    chips: ['12 modules', 'Decorators', 'asyncio', 'Runs in StepViz'],
  },
};
