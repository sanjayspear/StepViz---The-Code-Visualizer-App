// The written modules' lessons, by module. A module not listed here is still being written.
import type { PyModuleLessons } from '../types';
import { PYTHON_BASICS } from './m01-python-basics';
import { CONTROL_FLOW } from './m02-control-flow-functions';
import { DATA_STRUCTURES } from './m03-data-structures';
import { STRINGS_FILES_ERRORS } from './m04-strings-files-errors';
import { OBJECT_ORIENTED } from './m05-object-oriented';
import { MODULES_STDLIB } from './m06-modules-stdlib';
import { ITERATORS_GENERATORS_DECORATORS } from './m07-iterators-generators-decorators';
import { TYPE_HINTS_MODERN } from './m08-type-hints-modern';
import { CONCURRENCY_ASYNC } from './m09-concurrency-async';
import { INTERNALS_PERFORMANCE } from './m10-internals-performance';
import { TESTING_QUALITY } from './m11-testing-quality';
import { REAL_PROJECTS } from './m12-real-projects';

export const PY_LESSONS: PyModuleLessons[] = [PYTHON_BASICS, CONTROL_FLOW, DATA_STRUCTURES, STRINGS_FILES_ERRORS, OBJECT_ORIENTED, MODULES_STDLIB, ITERATORS_GENERATORS_DECORATORS, TYPE_HINTS_MODERN, CONCURRENCY_ASYNC, INTERNALS_PERFORMANCE, TESTING_QUALITY, REAL_PROJECTS];
