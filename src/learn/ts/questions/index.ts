// The Senior Interview Challenge question bank (about 10 per module; written module by module).
import type { Question } from '../types';
import { FOUNDATIONS_QUESTIONS } from './m01-foundations';

export const QUESTIONS: Question[] = [...FOUNDATIONS_QUESTIONS];

export const questionById = (id: string) => QUESTIONS.find((q) => q.id === id);
export const QUESTION_COUNT = QUESTIONS.length;
