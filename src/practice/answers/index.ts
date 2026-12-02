// Worked answers by question: the hand-written explanations (../answers/<topic>.ts) with the code of
// each language (hand-written in the explanation, or generated from the reference solutions in
// ./code/<topic>.ts) and its key-line comments.
import type { CodeLanguage } from '../../examples';
import { contentFor } from '../content';
import { answerProgram } from './program';
import { TS_CODE } from './code/typescript';
import type { AnswerCode, WorkedAnswer } from './types';
import { BASICS_MATH_ANSWERS } from './basics-math';
import { CODE as BASICS_MATH_CODE } from './code/basics-math';
import { SORTING_GREEDY_INTERVALS_ANSWERS } from './sorting-greedy-intervals';
import { CODE as SORTING_GREEDY_INTERVALS_CODE } from './code/sorting-greedy-intervals';
import { DYNAMIC_PROGRAMMING_ANSWERS } from './dynamic-programming';
import { CODE as DYNAMIC_PROGRAMMING_CODE } from './code/dynamic-programming';
import { GRAPHS_ANSWERS } from './graphs';
import { CODE as GRAPHS_CODE } from './code/graphs';
import { TREES_BST_ANSWERS } from './trees-bst';
import { CODE as TREES_BST_CODE } from './code/trees-bst';
import { LINKED_LISTS_ANSWERS } from './linked-lists';
import { CODE as LINKED_LISTS_CODE } from './code/linked-lists';
import { RECURSION_BACKTRACKING_ANSWERS } from './recursion-backtracking';
import { CODE as RECURSION_BACKTRACKING_CODE } from './code/recursion-backtracking';
import { BINARY_SEARCH_ANSWERS } from './binary-search';
import { CODE as BINARY_SEARCH_CODE } from './code/binary-search';
import { STACKS_QUEUES_ANSWERS } from './stacks-queues';
import { CODE as STACKS_QUEUES_CODE } from './code/stacks-queues';
import { SLIDING_WINDOW_ANSWERS } from './sliding-window';
import { CODE as SLIDING_WINDOW_CODE } from './code/sliding-window';
import { TWO_POINTERS_ANSWERS } from './two-pointers';
import { CODE as TWO_POINTERS_CODE } from './code/two-pointers';
import { HASH_MAPS_SETS_ANSWERS } from './hash-maps-sets';
import { CODE as HASH_MAPS_SETS_CODE } from './code/hash-maps-sets';
import { ARRAYS_MATRICES_ANSWERS } from './arrays-matrices';
import { CODE as ARRAYS_MATRICES_CODE } from './code/arrays-matrices';
import { STRINGS_ANSWERS } from './strings';
import { CODE as STRINGS_CODE } from './code/strings';
import { splitLongComments } from './comments';

export const ANSWERS: WorkedAnswer[] = [...BASICS_MATH_ANSWERS, ...TREES_BST_ANSWERS, ...GRAPHS_ANSWERS, ...DYNAMIC_PROGRAMMING_ANSWERS, ...SORTING_GREEDY_INTERVALS_ANSWERS, ...LINKED_LISTS_ANSWERS, ...RECURSION_BACKTRACKING_ANSWERS, ...BINARY_SEARCH_ANSWERS, ...STACKS_QUEUES_ANSWERS, ...SLIDING_WINDOW_ANSWERS, ...TWO_POINTERS_ANSWERS, ...HASH_MAPS_SETS_ANSWERS, ...ARRAYS_MATRICES_ANSWERS, ...STRINGS_ANSWERS];
const BY_ID = new Map(ANSWERS.map((a) => [a.id, a]));
const CODE: Record<number, AnswerCode> = { ...BASICS_MATH_CODE, ...TREES_BST_CODE, ...GRAPHS_CODE, ...DYNAMIC_PROGRAMMING_CODE, ...SORTING_GREEDY_INTERVALS_CODE, ...LINKED_LISTS_CODE, ...RECURSION_BACKTRACKING_CODE, ...BINARY_SEARCH_CODE, ...STACKS_QUEUES_CODE, ...SLIDING_WINDOW_CODE, ...TWO_POINTERS_CODE, ...HASH_MAPS_SETS_CODE, ...ARRAYS_MATRICES_CODE, ...STRINGS_CODE };

export function answerFor(id: number): WorkedAnswer | undefined {
  return BY_ID.get(id);
}

/** The answer's note for one language; TypeScript reads the JavaScript note (same code, with types). */
export function noteFor(a: WorkedAnswer, language: CodeLanguage): string | undefined {
  return a.notes?.[language] ?? (language === 'typescript' ? a.notes?.javascript?.replace(/\bJavaScript\b/g, 'TypeScript') : undefined);
}

/** A comment at the end of a line, in the language's own way. */
function withComment(line: string, say: string, language: CodeLanguage): string {
  return language === 'python' ? `${line}  # ${say}` : `${line} // ${say}`;
}

/** The answer's code in one language with its key-line comments (null when it has none). */
export function answerSource(a: WorkedAnswer, language: CodeLanguage): { code: string; includes?: string[]; missed: string[] } | null {
  if (a.languages && !a.languages.includes(language)) return null;
  const own = a.code?.[language];
  const generated = CODE[a.id];
  // TypeScript: the typed reference solution (code/typescript.ts); it is the JavaScript answer with types.
  const code = own ?? (language === 'typescript' ? TS_CODE[a.id] : generated?.code[language]);
  if (!code) return null;
  const lines = code.split('\n');
  const missed: string[] = [];
  for (const k of a.keyLines ?? []) {
    // A comment for JavaScript is for TypeScript too: the same code, with types.
    if (k.langs && !k.langs.includes(language) && !(language === 'typescript' && k.langs.includes('javascript'))) continue;
    const re = new RegExp(k.match);
    const comment = language === 'python' ? /#/ : /\/\//;
    const i = lines.findIndex((l) => re.test(l) && !comment.test(l.replace(/"[^"]*"|'[^']*'/g, '')));
    if (i < 0) missed.push(k.match);
    else lines[i] = withComment(lines[i], k.say, language);
  }
  return { code: lines.join('\n'), includes: a.includes?.[language] ?? generated?.includes?.[language], missed };
}

/** The worked answer's whole program in one language, or null when that language has none yet. */
export function answerCode(id: number, language: CodeLanguage, opts: { splitComments?: boolean } = {}): string | null {
  const a = BY_ID.get(id);
  const content = contentFor(id, language);
  if (!a || !content) return null;
  const source = answerSource(a, language);
  // Comments over about 70 characters go on lines of their own (only comments move; the code is the same).
  if (!source) return null;
  const program = answerProgram(content.starter, language, source.code, source.includes);
  return opts.splitComments === false ? program : splitLongComments(program, language);
}
