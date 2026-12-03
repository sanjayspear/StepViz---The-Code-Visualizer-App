// The Learn TypeScript content model. Lessons are data (src/learn/ts/lessons/), separate from the
// screens, so the words can be edited without touching code. In any text, `backticks` mark code.
// Every claim is checked by tests/learnts-content.spec.ts with the real TypeScript compiler, and
// runtime values with StepViz's own JavaScript tracer.

/** One box beside the code at a step (mockup 2: "T / string", "items / string[]"). */
export interface StepBox {
  /** the name shown (a variable, a type parameter, or "output") */
  name: string;
  value: string;
  /**
   * type:   the type the compiler gives `name` on the step's line (checked with the compiler);
   * value:  what `name` holds after the step's line runs (checked by running the code);
   * output: what the program has printed so far (checked by running the code);
   * note:   anything else (the test checks nothing; use sparingly, e.g. "T = number" at a call)
   */
  kind: 'type' | 'value' | 'output' | 'note';
  /** type boxes: the line the name is on, when it is not the step's line */
  at?: number;
}

export interface LessonStep {
  /** the line that is highlighted (1-based) */
  line: number;
  /** what happens, in plain English */
  text: string;
  boxes: StepBox[];
}

export interface Mistake {
  title: string;
  why: string;
  avoid: string;
  /** the TypeScript error code the Avoid code gives (checked), or omitted when it compiles but is still a bad idea */
  avoidError?: number;
  better: string;
  /** code the Avoid / Better snippets need (declarations), compiled with them but not shown */
  context?: string;
}

/** A block that is not TypeScript code: terminal commands or a tsconfig.json. */
export interface ExtraBlock {
  label: string;
  lang: 'shell' | 'json';
  code: string;
}

export interface Lesson {
  /** the short name on the lesson tabs ("Generic classes") */
  tab: string;
  /** the lesson's own heading */
  title: string;
  /** "In plain English" paragraphs */
  plain: string[];
  comparison: { title: string; text: string };
  /** extra blocks shown after the plain-English part */
  extra?: ExtraBlock[];
  /** the code to step through; it must compile with strict settings */
  code: string;
  steps: LessonStep[];
  mistakes: Mistake[];
  recap: string[];
}

export interface ModuleLessons {
  /** the module's slug (src/learn/ts/curriculum.ts) */
  slug: string;
  lessons: Lesson[];
  /** "Interviewers love this topic" text */
  interview: string;
}

// ---- Senior Interview Challenge questions --------------------------------------------------------

export type QuestionKind = 'code-reading' | 'trade-off' | 'debugging' | 'best-practice';
export type Difficulty = 'senior' | 'staff';

/**
 * A compiler check that proves (or rules out) an answer. `code` is compiled with the real compiler
 * (strict, plus `options`), with `Equal` / `Expect` available for type tests; it must give exactly
 * the TypeScript error codes in `errors` (none when left out).
 */
export interface QuestionCheck {
  code: string;
  errors?: number[];
  /** extra compiler options for this check, e.g. { noUncheckedIndexedAccess: true } */
  options?: Record<string, boolean | string>;
  /** what the check shows, for people reading the data */
  shows: string;
}

export interface Question {
  /** stable id, e.g. "m01-q03" */
  id: string;
  /** the module (1-12) whose topic it tests */
  module: number;
  difficulty: Difficulty;
  kind: QuestionKind;
  tags: string[];
  /** the question (`backticks` mark code) */
  prompt: string;
  /** an optional code snippet shown under the question */
  code?: string;
  /** the TypeScript error codes the snippet gives as shown (none when left out) */
  codeErrors?: number[];
  codeOptions?: Record<string, boolean | string>;
  options: [string, string, string, string];
  /** index of the right option (0 = A) */
  answer: 0 | 1 | 2 | 3;
  /** one explanation per option: why the right one is right, and why each other one is wrong */
  explain: [string, string, string, string];
  /** the lesson that teaches it */
  lesson: { slug: string; lesson: number };
  /** compiler checks behind the answer */
  checks: QuestionCheck[];
}
