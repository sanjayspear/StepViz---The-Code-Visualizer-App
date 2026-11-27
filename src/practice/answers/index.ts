// Worked answers by question (added topic by topic, easy questions first).
import type { CodeLanguage } from '../../examples';
import { contentFor } from '../content';
import { BASICS_MATH_ANSWERS } from './basics-math';
import { answerProgram } from './program';
import type { WorkedAnswer } from './types';

export const ANSWERS: WorkedAnswer[] = [...BASICS_MATH_ANSWERS];
const BY_ID = new Map(ANSWERS.map((a) => [a.id, a]));

export function answerFor(id: number): WorkedAnswer | undefined {
  return BY_ID.get(id);
}

/** The worked answer's whole program in one language, or null when that language has none yet. */
export function answerCode(id: number, language: CodeLanguage): string | null {
  const a = BY_ID.get(id);
  const content = contentFor(id, language);
  const code = a?.code[language];
  if (!a || !content || !code) return null;
  return answerProgram(content.starter, language, code, a.includes?.[language]);
}
