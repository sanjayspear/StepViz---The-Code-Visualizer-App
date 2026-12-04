// The course framework (owner, 2026-12-04: "share, do not copy"). Every course (TypeScript, Python)
// is described by a CourseMeta (small, in the main bundle: names, modules, the hub card) and its
// content (lessons, questions, landing copy: its own download). The shared screens in
// src/screens/Learn read only these shapes. A course's own types (e.g. src/learn/ts/types.ts) extend
// them with what its checks need.

export type CourseId = 'typescript' | 'python';
export type StageId = 1 | 2 | 3 | 4;

export interface Stage {
  id: StageId;
  name: string;
  /** one line under the stage label on the landing page */
  blurb: string;
}

export interface Module {
  /** 1 to 12 */
  n: number;
  /** used in addresses: #/learn/<course>/m/<slug> */
  slug: string;
  title: string;
  /** the topics in a few words (landing page cards) */
  summary: string;
  /** one sentence under the module title on its lesson pages */
  tagline: string;
  stage: StageId;
  /** what the module covers (from the owner's brief) */
  topics: string[];
}

export interface CourseMeta {
  id: CourseId;
  /** "TypeScript" */
  name: string;
  /** "Learn TypeScript" (breadcrumbs, sidebar, links back) */
  label: string;
  /** "#/learn/typescript" */
  home: string;
  /** the highlighter used for the course's code */
  codeLang: 'typescript' | 'python';
  /** localStorage keys: progress and the test in progress */
  progressKey: string;
  sessionKey: string;
  stages: Stage[];
  modules: Module[];
  /**
   * Lessons written per module slug (main bundle, so the hub can count without downloading the course;
   * a test checks it against the content). A module missing here, or 0, has no content yet: it shows
   * "Coming soon" and does not count in "N of M modules complete".
   */
  lessonCounts: Record<string, number>;
  /** the course's card on the Learn hub (py-1-hub.png) */
  hub: {
    text: string;
    code: string;
    /** a highlighted line in the card's code (1-based), if any */
    activeLine?: number;
    chips: string[];
  };
}

// ---- content ------------------------------------------------------------------------------------------

/** One box beside the code at a step: a name, its value, and what kind of value it is. */
export interface BaseBox {
  name: string;
  value: string;
  kind: string;
}

export interface BaseStep {
  /** the highlighted line (1-based) */
  line: number;
  /** what happens, in plain English (`backticks` mark code) */
  text: string;
  boxes: BaseBox[];
}

export interface BaseMistake {
  title: string;
  why: string;
  avoid: string;
  better: string;
}

export interface BaseLesson {
  tab: string;
  title: string;
  plain: string[];
  comparison: { title: string; text: string };
  extra?: { label: string; lang: string; code: string }[];
  code: string;
  steps: BaseStep[];
  mistakes: BaseMistake[];
  recap: string[];
}

export interface BaseModuleLessons {
  slug: string;
  lessons: BaseLesson[];
  /** "Interviewers love this topic" text */
  interview: string;
}

export interface BaseQuestion {
  id: string;
  module: number;
  difficulty: string;
  kind: string;
  tags: string[];
  prompt: string;
  code?: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: [string, string, string, string];
  lesson: { slug: string; lesson: number };
}

/** A text with code parts, e.g. the landing card's "Why:" line. */
export type RichPart = { text: string } | { code: string };

export interface LandingCopy {
  kicker: string;
  title: string;
  intro: string;
  start: string;
  interview: string;
  pathTitle: string;
  pathIntro: string;
  challenge: { kicker: string; title: string; text: string; mock: string; sample: string; note: string };
}

/** The landing page's still picture of one lesson step. */
export interface LandingPreview {
  title: string;
  code: string;
  line: number;
  boxes: { name: string; value: string; kind: string; wide?: boolean }[];
  why: RichPart[];
}

/** What a course gives the framework (src/learn/<course>/LearnXxCourse.ts). */
export interface CourseContent {
  meta: CourseMeta;
  landing: LandingCopy;
  preview: LandingPreview;
  lessons: BaseModuleLessons[];
  questions: BaseQuestion[];
  /** the small word after a box's name ("T · type at this call"), by box kind */
  boxKindLabel: Record<string, string>;
  /** the Senior Interview Challenge start page's first paragraph (the target is added after it) */
  challengeIntro: string;
}
