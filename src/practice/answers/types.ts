// Worked answers (Practice P3): a hand-written, beginner-friendly answer to one question.
// The explanation is the same in every language; the code is written per language. Kept apart
// from the questions and the tests; every answer is checked in tests/practice-answers.spec.ts.
import type { CodeLanguage } from '../../examples';

export interface WorkedAnswer {
  id: number;
  /** The way to think about it, in plain words, ending with a real-life comparison ("Like ..."). */
  idea: string;
  /** The plan in 3 to 6 short steps, before any code. */
  steps: string[];
  /**
   * The answer's functions in each language, with a comment on each key line (the line-by-line
   * explanation). They take the place of the starter's functions of the same name, so the program
   * keeps the starter's main() and helpers (see program.ts).
   */
  code?: Partial<Record<CodeLanguage, string>>;
  /** #include lines (C, C++) or imports the answer needs beyond the starter's. */
  includes?: Partial<Record<CodeLanguage, string[]>>;
  /**
   * The line-by-line explanation for code taken from the reference solutions: a comment put at the
   * end of the first line matching `match` (a regular expression) in each language's code.
   * `langs` limits it to some languages (the others' code looks different there).
   */
  keyLines?: { match: string; say: string; langs?: CodeLanguage[] }[];
  /** The traps the tests check: an empty list, a negative number, 0... */
  traps: string[];
  /** How fast it is, in words: "O(d), where d is the number of digits: one step per digit." */
  speed: string;
  /** Why this answer can't be shown step by step (instead of the Visualize this answer button). */
  noVisualize?: string;
  /**
   * The languages this answer is written for (all of the question's languages when left out).
   * The owner asked for Trees & BST, Graphs, Dynamic programming and Sorting in Python, JavaScript
   * and Java only (2026-12-02); C++ and C show no worked answer there.
   */
  languages?: CodeLanguage[];
  /** Something that only applies to one language ("C has no built-in map, so ..."). */
  notes?: Partial<Record<CodeLanguage, string>>;
}

/** The code of one worked answer in each language (generated from the reference solutions). */
export interface AnswerCode {
  code: Partial<Record<CodeLanguage, string>>;
  includes?: Partial<Record<CodeLanguage, string[]>>;
}
