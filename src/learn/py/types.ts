// The Learn Python content model. Lessons are data (src/learn/py/lessons/), separate from the screens.
// In any text, `backticks` mark code. The course targets Python 3.12 or later.
//
// A runnable lesson has no hand-written steps: its code really runs in StepViz's Python tracer
// (src/runner/tracer.py, the file the visualiser runs) and the steps come from that run
// (src/learn/py/lessons/traces.json, written by `npm run learnpy`; a test fails when it is out of date).
// The author writes only the words for chosen steps (`notes`); the other steps use StepViz's rule-based
// explainer, like the visualiser. Every snippet also runs (or compiles) with real CPython in
// tests/learnpy-content.spec.ts.
import type { BaseMistake, BaseStep } from '../framework/types';

/** A Python mistake: Avoid / Better, checked with real Python. */
export interface PyMistake extends BaseMistake {
  /**
   * Code run before the Avoid / Better code (not shown), e.g. the names it uses. Without any of the
   * checks below, both snippets only have to compile.
   */
  context?: string;
  /** code run after the Avoid / Better code (not shown), e.g. a print that shows the difference */
  after?: string;
  /** the exception the Avoid code raises (with context and after), e.g. "TypeError" */
  avoidRaises?: string;
  /** what the Avoid code prints (with context and after) */
  avoidOutput?: string;
  /** what the Better code prints (with context and after); the Better code must never raise */
  betterOutput?: string;
  /**
   * Only in lessons that do not run (third-party packages such as pytest or FastAPI, which the checks
   * cannot install): both snippets are compiled by real Python, not run.
   */
  compileOnly?: true;
}

export interface PyExtra {
  label: string;
  /** shell: commands (not run); python: compiled with real Python; toml / text: shown as is */
  lang: 'shell' | 'python' | 'toml' | 'text';
  code: string;
}

export interface PyLesson {
  tab: string;
  title: string;
  plain: string[];
  comparison: { title: string; text: string };
  extra?: PyExtra[];
  /** the code to step through */
  code: string;
  /** what input() calls receive, one line each */
  inputs?: string[];
  /** what the program prints in the end (checked against StepViz's run and real Python) */
  output: string;
  /**
   * false: StepViz's tracer cannot run this code (threads, asyncio timing, files, packages): `steps`
   * are written by hand and the code is only compiled (or run, with `output`) by real Python.
   */
  runs?: false;
  /** runs: false only: the hand-written steps */
  steps?: BaseStep[];
  /** the words for chosen steps (1-based step number -> text); other steps use the explainer */
  notes?: Record<number, string>;
  /** the words for the first step on a line (line number -> text), when `notes` has none for that step */
  lineNotes?: Record<number, string>;
  mistakes: PyMistake[];
  recap: string[];
}

export interface PyModuleLessons {
  slug: string;
  lessons: PyLesson[];
  /** "Interviewers love this topic" text */
  interview: string;
}

/** One step of a lesson's recorded run (the tracer's step, without its explanation). */
export interface RecordedStep {
  line: number;
  kind?: string;
  detail?: Record<string, unknown>;
  frames: { name: string; vars: Record<string, string>; status: string; returns?: string }[];
  output: string;
  error?: { type: string; message: string };
}

/** traces.json: "<slug>/<lesson number>" -> the run it was recorded from. */
export type RecordedTraces = Record<string, { code: string; inputs: string[]; steps: RecordedStep[] }>;

// ---- Senior Interview Challenge questions --------------------------------------------------------

export type PyQuestionKind = 'output-prediction' | 'debugging' | 'trade-off' | 'performance' | 'best-practice';
export type PyDifficulty = 'senior' | 'staff';

/** Real Python proves (or rules out) an answer: `code` runs with CPython 3.12+ and must print `output` or raise `raises`. */
export interface PyCheck {
  code: string;
  inputs?: string[];
  /** exactly what it prints */
  output?: string;
  /** the exception it raises */
  raises?: string;
  /** what the check shows, for people reading the data */
  shows: string;
}

export interface PyQuestion {
  /** stable id, e.g. "m01-q03" */
  id: string;
  /** the module (1-12) whose topic it tests */
  module: number;
  difficulty: PyDifficulty;
  kind: PyQuestionKind;
  tags: string[];
  /** the question (`backticks` mark code) */
  prompt: string;
  /** an optional snippet shown under the question; it must compile, and runs when codeOutput / codeRaises is given */
  code?: string;
  /** what input() calls in the snippet receive */
  codeInputs?: string[];
  /** what the snippet prints as shown (checked) */
  codeOutput?: string;
  /** the exception the snippet raises as shown (checked) */
  codeRaises?: string;
  options: [string, string, string, string];
  /** index of the right option (0 = A) */
  answer: 0 | 1 | 2 | 3;
  /** one explanation per option; the right one starts "Right." */
  explain: [string, string, string, string];
  /** the lesson that teaches it */
  lesson: { slug: string; lesson: number };
  /** real-Python checks behind the answer (the snippet's stated output counts as one) */
  checks: PyCheck[];
}
