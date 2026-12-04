// The written modules' lessons, by module slug. A module not listed here is still being written.
import type { ModuleLessons } from '../types';
import { FOUNDATIONS } from './m01-foundations';
import { FUNCTIONS_OBJECTS } from './m02-functions-objects';
import { COMBINING_TYPES } from './m03-combining-types';
import { CLASSES_OOP } from './m04-classes-oop';
import { GENERICS } from './m05-generics';
import { UTILITY_TYPES } from './m06-utility-types';
import { ADVANCED_TYPES } from './m07-advanced-types';
import { MODULES_DECLARATIONS } from './m08-modules-declarations';
import { ASYNC_ERRORS } from './m09-async-errors-validation';
import { NEWER_FEATURES } from './m10-newer-features';
import { TOOLING } from './m11-tooling-projects';
import { REAL_PROJECTS } from './m12-real-projects';

export const LESSONS: ModuleLessons[] = [FOUNDATIONS, FUNCTIONS_OBJECTS, COMBINING_TYPES, CLASSES_OOP, GENERICS, UTILITY_TYPES, ADVANCED_TYPES, MODULES_DECLARATIONS, ASYNC_ERRORS, NEWER_FEATURES, TOOLING, REAL_PROJECTS];

export const lessonsFor = (slug: string): ModuleLessons | undefined => LESSONS.find((m) => m.slug === slug);

/** How many lessons are written (the landing page's stat). */
export const LESSON_COUNT = LESSONS.reduce((n, m) => n + m.lessons.length, 0);
