// The Senior Interview Challenge bank, by module.
import type { PyQuestion } from '../types';
import { PYTHON_BASICS_QUESTIONS } from './m01-python-basics';
import { CONTROL_FLOW_QUESTIONS } from './m02-control-flow-functions';
import { DATA_STRUCTURES_QUESTIONS } from './m03-data-structures';
import { STRINGS_FILES_ERRORS_QUESTIONS } from './m04-strings-files-errors';
import { OBJECT_ORIENTED_QUESTIONS } from './m05-object-oriented';
import { MODULES_STDLIB_QUESTIONS } from './m06-modules-stdlib';
import { ITERATORS_GENERATORS_DECORATORS_QUESTIONS } from './m07-iterators-generators-decorators';
import { TYPE_HINTS_MODERN_QUESTIONS } from './m08-type-hints-modern';
import { CONCURRENCY_ASYNC_QUESTIONS } from './m09-concurrency-async';
import { INTERNALS_PERFORMANCE_QUESTIONS } from './m10-internals-performance';
import { TESTING_QUALITY_QUESTIONS } from './m11-testing-quality';
import { REAL_PROJECTS_QUESTIONS } from './m12-real-projects';

export const PY_QUESTIONS: PyQuestion[] = [
  ...PYTHON_BASICS_QUESTIONS,
  ...CONTROL_FLOW_QUESTIONS,
  ...DATA_STRUCTURES_QUESTIONS,
  ...STRINGS_FILES_ERRORS_QUESTIONS,
  ...OBJECT_ORIENTED_QUESTIONS,
  ...MODULES_STDLIB_QUESTIONS,
  ...ITERATORS_GENERATORS_DECORATORS_QUESTIONS,
  ...TYPE_HINTS_MODERN_QUESTIONS,
  ...CONCURRENCY_ASYNC_QUESTIONS,
  ...INTERNALS_PERFORMANCE_QUESTIONS,
  ...TESTING_QUALITY_QUESTIONS,
  ...REAL_PROJECTS_QUESTIONS,
];
