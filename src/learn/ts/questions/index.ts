// The Senior Interview Challenge question bank (about 10 per module; written module by module).
import type { Question } from '../types';
import { FOUNDATIONS_QUESTIONS } from './m01-foundations';
import { FUNCTIONS_OBJECTS_QUESTIONS } from './m02-functions-objects';
import { COMBINING_TYPES_QUESTIONS } from './m03-combining-types';
import { CLASSES_OOP_QUESTIONS } from './m04-classes-oop';
import { GENERICS_QUESTIONS } from './m05-generics';
import { UTILITY_TYPES_QUESTIONS } from './m06-utility-types';
import { ADVANCED_TYPES_QUESTIONS } from './m07-advanced-types';
import { MODULES_DECLARATIONS_QUESTIONS } from './m08-modules-declarations';
import { ASYNC_ERRORS_QUESTIONS } from './m09-async-errors-validation';
import { NEWER_FEATURES_QUESTIONS } from './m10-newer-features';
import { TOOLING_QUESTIONS } from './m11-tooling-projects';
import { REAL_PROJECTS_QUESTIONS } from './m12-real-projects';

export const QUESTIONS: Question[] = [...FOUNDATIONS_QUESTIONS, ...FUNCTIONS_OBJECTS_QUESTIONS, ...COMBINING_TYPES_QUESTIONS, ...CLASSES_OOP_QUESTIONS, ...GENERICS_QUESTIONS, ...UTILITY_TYPES_QUESTIONS, ...ADVANCED_TYPES_QUESTIONS, ...MODULES_DECLARATIONS_QUESTIONS, ...ASYNC_ERRORS_QUESTIONS, ...NEWER_FEATURES_QUESTIONS, ...TOOLING_QUESTIONS, ...REAL_PROJECTS_QUESTIONS];

export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);
export const QUESTION_COUNT = QUESTIONS.length;
