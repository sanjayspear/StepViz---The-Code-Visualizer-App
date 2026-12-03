// Learn TypeScript (owner, 2026-12-04): the 4 stages and 12 modules. Content only (no UI): edit the
// words here without touching code. Lessons live in ./lessons, interview questions in ./questions.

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
  /** used in addresses: #/learn/typescript/m/generics */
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

export const STAGES: Stage[] = [
  { id: 1, name: 'Foundations', blurb: 'Types, functions and objects. Zero experience needed.' },
  { id: 2, name: 'Core', blurb: 'The skills used in every real codebase.' },
  { id: 3, name: 'Advanced', blurb: 'Type-level programming and language depth.' },
  { id: 4, name: 'Professional', blurb: 'Ship it: tooling and real projects.' },
];

export const MODULES: Module[] = [
  {
    n: 1,
    slug: 'foundations',
    title: 'Foundations',
    summary: 'Setup, tsconfig, basic types, inference',
    tagline: 'What TypeScript adds to JavaScript, and the types you will use every day.',
    stage: 1,
    topics: ['setup', 'tsconfig', 'basic types', 'any, unknown, never, void', 'inference', 'null and undefined'],
  },
  {
    n: 2,
    slug: 'functions-and-objects',
    title: 'Functions and objects',
    summary: 'Signatures, interfaces, type vs interface',
    tagline: 'Describe what goes into a function, what comes out, and the shape of your objects.',
    stage: 1,
    topics: ['function signatures', 'optional and readonly', 'index signatures', 'interface vs type'],
  },
  {
    n: 3,
    slug: 'combining-types',
    title: 'Combining types',
    summary: 'Unions, narrowing, discriminated unions',
    tagline: 'Build new types from old ones, and let TypeScript follow your checks.',
    stage: 2,
    topics: ['unions', 'intersections', 'literal types', 'as const', 'narrowing', 'discriminated unions', 'type predicates'],
  },
  {
    n: 4,
    slug: 'classes-and-oop',
    title: 'Classes and OOP',
    summary: 'Modifiers, abstract classes, implements',
    tagline: 'Classes with checked fields, visibility and contracts.',
    stage: 2,
    topics: ['access modifiers', '#private', 'static', 'extends and implements', 'abstract classes'],
  },
  {
    n: 5,
    slug: 'generics',
    title: 'Generics',
    summary: 'Constraints, keyof, generic classes',
    tagline: 'Write one function that works for many types, without giving up type safety.',
    stage: 2,
    topics: ['generic functions', 'generic classes', 'constraints', 'keyof', 'typeof', 'indexed access types'],
  },
  {
    n: 6,
    slug: 'utility-types',
    title: 'Utility types',
    summary: 'Partial, Pick, Omit, Record, ReturnType',
    tagline: 'The built-in tools that turn one type into another.',
    stage: 2,
    topics: ['Partial', 'Required', 'Readonly', 'Pick', 'Omit', 'Record', 'Exclude', 'Extract', 'NonNullable', 'ReturnType', 'Parameters', 'Awaited', 'InstanceType'],
  },
  {
    n: 7,
    slug: 'advanced-type-system',
    title: 'Advanced type system',
    summary: 'Conditional, mapped, template literal',
    tagline: 'Types that compute other types.',
    stage: 3,
    topics: ['conditional types', 'infer', 'distributive conditional types', 'mapped types', 'key remapping', 'template literal types', 'satisfies', 'branded types', 'variance', 'recursive types'],
  },
  {
    n: 8,
    slug: 'modules-and-declarations',
    title: 'Modules and declarations',
    summary: 'd.ts, augmentation, resolution',
    tagline: 'How TypeScript finds code and types across files and packages.',
    stage: 3,
    topics: ['ESM vs CommonJS', 'import type', '.d.ts files', '@types', 'declaration merging', 'module and global augmentation', 'module resolution', 'path aliases'],
  },
  {
    n: 9,
    slug: 'async-errors-validation',
    title: 'Async, errors, validation',
    summary: 'Promises, unknown in catch, Zod',
    tagline: 'Typing promises, handling errors safely, and checking data at the edges.',
    stage: 3,
    topics: ['Promise typing', 'unknown in catch', 'runtime validation with Zod'],
  },
  {
    n: 10,
    slug: 'newer-features',
    title: 'Newer features',
    summary: 'Decorators, const params, using',
    tagline: 'Recent additions to TypeScript and when to reach for them.',
    stage: 3,
    topics: ['decorators', 'const type parameters', 'using declarations', 'NoInfer'],
  },
  {
    n: 11,
    slug: 'tooling-and-projects',
    title: 'Tooling and projects',
    summary: 'tsc vs esbuild, project references, ESLint',
    tagline: 'Compilers, settings and checks for teams and big codebases.',
    stage: 4,
    topics: ['strict flags', 'tsc vs Babel, esbuild and SWC', 'isolatedModules', 'project references', 'ESLint', '@ts-expect-error', 'migrating from JavaScript'],
  },
  {
    n: 12,
    slug: 'in-real-projects',
    title: 'In real projects',
    summary: 'React, Node, testing, API typing',
    tagline: 'TypeScript in React, Node and Express, tests and API code.',
    stage: 4,
    topics: ['React', 'Node and Express', 'testing with Jest and Playwright', 'API typing', 'type-checking performance'],
  },
];

export const moduleBySlug = (slug: string) => MODULES.find((m) => m.slug === slug);
export const moduleByNumber = (n: number) => MODULES.find((m) => m.n === n);
export const stageOf = (m: Module) => STAGES.find((s) => s.id === m.stage)!;

/** The Senior Interview Challenge's fixed design (landing page panel and the quiz engine). */
export const INTERVIEW = {
  mockQuestions: 60,
  mockMinutes: 90,
  perModuleInMock: 5,
  readyPercent: 80,
  moduleQuizQuestions: 8,
} as const;
