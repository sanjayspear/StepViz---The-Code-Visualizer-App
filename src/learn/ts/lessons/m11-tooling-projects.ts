// Module 11: Tooling and projects. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const TOOLING: ModuleLessons = {
  slug: 'tooling-and-projects',
  interview:
    'Expect questions on what `strict` does not include, type-checking versus transpiling, `isolatedModules`, project references and migrating JavaScript. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Strict flags',
      title: 'The strict flags, and the ones beyond strict',
      plain: [
        '`"strict": true` turns on a family of checks: strictNullChecks, noImplicitAny, strictFunctionTypes, strictBindCallApply, strictPropertyInitialization, useUnknownInCatchVariables, alwaysStrict and noImplicitThis. New TypeScript versions may add more to the family.',
        'Some valuable checks are not part of strict: noUncheckedIndexedAccess (index reads may be undefined), exactOptionalPropertyTypes, noImplicitOverride, noFallthroughCasesInSwitch and noImplicitReturns.',
        'Turn on strict for every new project. Add the extra flags where they catch real bugs for your team; noUncheckedIndexedAccess is the one most teams find worth it.',
        'Flags only change checking, never the JavaScript output, so they are safe to try: turn one on and read the errors.',
      ],
      comparison: {
        title: 'safety settings on a power tool',
        text: 'strict is the standard guard that ships with the saw. The extra flags are optional attachments: not every job needs them, but for some cuts they prevent the injury nobody expected.',
      },
      extra: [
        {
          label: 'tsconfig.json: strict plus the extras many teams add',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true
  }
}`,
        },
      ],
      options: { noUncheckedIndexedAccess: true, noFallthroughCasesInSwitch: true },
      code: `const scores: Record<string, number> = { ann: 3 };
const bob = scores["bob"];
const safe = bob ?? 0;

const list = [10, 20];
const third = list[2];`,
      steps: [
        {
          line: 2,
          text: 'With noUncheckedIndexedAccess, reading a key gives `number | undefined`: the key may be missing.',
          boxes: [{ name: 'bob', value: 'number | undefined', kind: 'type' }],
        },
        {
          line: 3,
          text: 'So the missing case must be handled.',
          boxes: [
            { name: 'safe', value: 'number', kind: 'type' },
            { name: 'safe', value: '0', kind: 'value' },
          ],
        },
        {
          line: 6,
          text: 'Arrays too: index 2 does not exist here, and the type says so.',
          boxes: [
            { name: 'third', value: 'number | undefined', kind: 'type' },
            { name: 'third', value: 'undefined', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'A switch case that falls through',
          why: 'With noFallthroughCasesInSwitch, a case that runs into the next one by accident is an error.',
          avoid: 'function f(n: number) {\n  switch (n) {\n    case 1:\n      console.log("one");\n    case 2:\n      return "two";\n  }\n  return "";\n}',
          avoidError: 7029,
          better: 'function f(n: number) {\n  switch (n) {\n    case 1:\n      console.log("one");\n      return "one";\n    case 2:\n      return "two";\n  }\n  return "";\n}',
        },
        {
          title: 'Using an index read without a check',
          why: 'With noUncheckedIndexedAccess, the value may be undefined.',
          avoid: 'const list = [10, 20];\nconst x: number = list[0];',
          avoidError: 2322,
          better: 'const list = [10, 20];\nconst x: number = list[0] ?? 0;',
        },
      ],
      recap: [
        'strict is a family of checks; turn it on.',
        'noUncheckedIndexedAccess, exactOptionalPropertyTypes and friends are extra.',
        'Flags change checking, never the output.',
      ],
    },
    {
      tab: 'tsc vs esbuild',
      title: 'Type-checking versus transpiling',
      plain: [
        'Turning TypeScript into JavaScript is two jobs: checking the types and removing them. tsc does both. esbuild, SWC and Babel only remove types, one file at a time, which is why they are 10 to 100 times faster.',
        'So most modern setups split the work: a fast transpiler (Vite uses esbuild) for running and bundling, and `tsc --noEmit` to check types in the editor and in CI.',
        'Because those tools see one file at a time, they cannot know whether an imported name is a type. `isolatedModules` makes tsc warn about code that a one-file tool would get wrong, such as re-exporting a type without `export type`.',
        'If you never run `tsc --noEmit` in CI, type errors can ship: the fast tools will happily build code that does not type-check.',
      ],
      comparison: {
        title: 'a proofreader and a printer',
        text: 'The printer (esbuild) prints fast and never reads the words. The proofreader (tsc) reads every word but is slow. You need both: print quickly, and have the proofreader sign off before it goes out.',
      },
      extra: [
        {
          label: 'package.json scripts: fast build, separate type check',
          lang: 'json',
          code: `{
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "typecheck": "tsc --noEmit"
  }
}`,
        },
      ],
      options: { isolatedModules: true },
      runs: false,
      code: `import { Router } from "express";
import type { Request, Response } from "express";

export type { Request, Response };
export const router = Router();`,
      steps: [
        {
          line: 2,
          text: 'A type-only import: a one-file tool can drop it safely without looking at express.',
          boxes: [],
        },
        {
          line: 4,
          text: 'Re-exporting types needs `export type`, so a one-file tool knows to drop it too. isolatedModules enforces this.',
          boxes: [],
        },
        {
          line: 5,
          text: 'A value export stays in the JavaScript.',
          boxes: [{ name: 'router', value: 'Router', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Re-exporting a type as if it were a value',
          why: 'With isolatedModules, a one-file tool cannot tell Request is only a type, so it must be marked.',
          avoid: 'import { Request } from "express";\nexport { Request };',
          avoidError: 1205,
          better: 'import type { Request } from "express";\nexport type { Request };',
        },
        {
          title: 'Trusting the bundler to catch type errors',
          why: 'It builds, but esbuild never checks types: this wrong assignment ships. Run tsc --noEmit as well.',
          avoid: 'const count = "3" as unknown as number;\nconst next: number = count + 1;',
          better: 'const count = Number("3");\nconst next: number = count + 1;',
        },
      ],
      recap: [
        'tsc checks and emits; esbuild, SWC and Babel only remove types.',
        'Run `tsc --noEmit` in CI alongside a fast build.',
        'isolatedModules flags code one-file tools would get wrong.',
      ],
    },
    {
      tab: 'Erasable syntax',
      title: 'isolatedModules and erasable syntax',
      plain: [
        'Most TypeScript can be turned into JavaScript by deleting the types. A few features need new code generated: enums, namespaces with values, and constructor parameter properties.',
        'Node can now run TypeScript files directly by stripping types (Node 22.6+ with type stripping, on by default in Node 23.6+), and tools like ts-blank-space do the same. They cannot generate code, so those features fail there.',
        '`"erasableSyntaxOnly": true` (TypeScript 5.8) makes tsc report them, so your code stays runnable by type-stripping tools. Use a union of literals or an `as const` object instead of an enum, and write fields out instead of parameter properties.',
        'StepViz itself runs TypeScript this way, which is why the lessons write class fields out in full.',
      ],
      comparison: {
        title: 'removing stickers',
        text: 'Most of TypeScript is stickers on JavaScript: peel them off and the JavaScript is underneath. An enum is not a sticker but a new part bolted on; you cannot peel it off. erasableSyntaxOnly allows stickers only.',
      },
      options: { erasableSyntaxOnly: true },
      code: `const Direction = { Up: "UP", Down: "DOWN" } as const;
type Direction = (typeof Direction)[keyof typeof Direction];

class Point {
  x: number;
  constructor(x: number) {
    this.x = x;
  }
}

const d: Direction = Direction.Up;
const p = new Point(3);`,
      steps: [
        {
          line: 1,
          text: 'An as const object gives named values like an enum, and it is plain JavaScript.',
          boxes: [{ name: 'Direction', value: '{ readonly Up: "UP"; readonly Down: "DOWN"; }', kind: 'type' }],
        },
        {
          line: 2,
          text: 'The union of its values works as the enum type.',
          boxes: [{ name: 'Direction', value: '"UP" | "DOWN"', kind: 'type', expand: true }],
        },
        {
          line: 11,
          text: 'Used like an enum member.',
          boxes: [{ name: 'd', value: '"UP"', kind: 'value' }],
        },
        {
          line: 12,
          text: 'The field is written out, so no code needs generating.',
          boxes: [{ name: 'p', value: 'Point {x: 3}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'An enum under erasableSyntaxOnly',
          why: 'An enum needs generated code, so type-stripping tools cannot run it.',
          avoid: 'enum Direction {\n  Up,\n  Down,\n}',
          avoidError: 1294,
          better: 'const Direction = { Up: 0, Down: 1 } as const;',
        },
        {
          title: 'A parameter property under erasableSyntaxOnly',
          why: '`constructor(private x: number)` also generates an assignment.',
          avoid: 'class Point {\n  constructor(private x: number) {}\n}',
          avoidError: 1294,
          better: 'class Point {\n  private x: number;\n  constructor(x: number) {\n    this.x = x;\n  }\n}',
        },
      ],
      recap: [
        'Enums, value namespaces and parameter properties need generated code.',
        'erasableSyntaxOnly reports them, so type-stripping tools can run your code.',
        'Use as const objects and written-out fields instead.',
      ],
    },
    {
      tab: 'Project references',
      title: 'Project references for big codebases',
      plain: [
        'In a big repository, checking everything every time is slow. Project references split it into smaller projects (for example shared, server and web), each with its own tsconfig.json.',
        'A referenced project sets `"composite": true` and is built to declaration files. Projects that depend on it read those .d.ts files instead of re-checking its source.',
        '`tsc -b` (build mode) builds projects in dependency order and skips the ones that have not changed, so incremental builds get much faster.',
        'It also enforces boundaries: the web project cannot import server code unless it references the server project. With `isolatedDeclarations`, each file\'s .d.ts can even be written without checking the others, which speeds builds up further.',
      ],
      comparison: {
        title: 'departments in a company',
        text: 'Instead of one giant team re-reading every document, each department signs off its own work and publishes a summary. Others read the summaries. tsc -b only asks a department again when its work changed.',
      },
      extra: [
        {
          label: 'shared/tsconfig.json: a project others can reference',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "composite": true,
    "declaration": true,
    "outDir": "dist",
    "strict": true
  },
  "include": ["src"]
}`,
        },
        {
          label: 'web/tsconfig.json: uses the shared project',
          lang: 'json',
          code: `{
  "compilerOptions": { "strict": true, "outDir": "dist" },
  "references": [{ "path": "../shared" }]
}`,
        },
        {
          label: 'Build everything in order, skipping what has not changed',
          lang: 'shell',
          code: 'npx tsc -b web',
        },
      ],
      runs: false,
      code: `export interface ApiUser {
  id: string;
  name: string;
}

export function displayName(user: ApiUser): string {
  return user.name || user.id;
}`,
      steps: [
        {
          line: 1,
          text: 'A shared type, written once in the shared project and used by server and web.',
          boxes: [{ name: 'ApiUser', value: 'ApiUser', kind: 'type' }],
        },
        {
          line: 6,
          text: 'With composite and declaration on, tsc -b writes a .d.ts for this file; web reads that instead of the source.',
          boxes: [{ name: 'displayName', value: '(user: ApiUser) => string', kind: 'type' }],
        },
        {
          line: 7,
          text: 'The body is checked once, in the shared project. Other projects only see the signature in the .d.ts.',
          boxes: [{ name: 'user', value: 'ApiUser', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Exports without explicit types under isolatedDeclarations',
          why: 'With isolatedDeclarations (TypeScript 5.5), each file\'s .d.ts must be writable without checking other files, so exported functions need written return types. Tools can then build declaration files in parallel.',
          avoid: 'export function displayName(id: string) {\n  return id.toUpperCase();\n}',
          avoidError: 9007,
          better: 'export function displayName(id: string): string {\n  return id.toUpperCase();\n}',
          options: { declaration: true, isolatedDeclarations: true },
        },
      ],
      recap: [
        'Project references split a repository into smaller tsconfig projects.',
        '`composite` projects publish .d.ts files for the others.',
        '`tsc -b` builds in order and skips unchanged projects.',
      ],
    },
    {
      tab: 'ESLint',
      title: 'Linting with typescript-eslint',
      plain: [
        'The compiler checks types; a linter checks habits. typescript-eslint brings ESLint to TypeScript and can use type information for deeper rules.',
        'Valuable typed rules: `no-floating-promises` (a promise nobody awaits or handles), `no-misused-promises` (an async function where a void callback is expected), `no-explicit-any` and `no-unnecessary-type-assertion`.',
        'A floating promise compiles fine, but its errors vanish and its work may not finish in time. The compiler cannot know you forgot to await; the linter can.',
        'Start from the recommended-type-checked config and turn rules off on purpose, with a comment saying why.',
      ],
      comparison: {
        title: 'a grammar checker',
        text: 'The spell checker (tsc) finds words that do not exist. The grammar checker (the linter) finds sentences that are correct but probably not what you meant, like a promise you made and never kept.',
      },
      extra: [
        {
          label: 'eslint.config.js (flat config)',
          lang: 'shell',
          code: `import tseslint from "typescript-eslint";

export default tseslint.config(
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
);`,
        },
      ],
      runs: false,
      code: `async function save(data: string): Promise<void> {
  if (data === "") throw new Error("empty");
}

async function onSubmit(text: string): Promise<void> {
  await save(text);
}

const pending = save("draft");`,
      steps: [
        {
          line: 1,
          text: 'save returns a Promise; its error arrives through it.',
          boxes: [{ name: 'save', value: '(data: string) => Promise<void>', kind: 'type' }],
        },
        {
          line: 6,
          text: 'Awaited: an error from save reaches onSubmit\'s caller.',
          boxes: [{ name: 'onSubmit', value: '(text: string) => Promise<void>', kind: 'type', at: 5 }],
        },
        {
          line: 9,
          text: 'Kept in a variable, the promise can still be awaited or handled later. Calling save("draft") alone on a line would compile too, but no-floating-promises would flag it.',
          boxes: [{ name: 'pending', value: 'Promise<void>', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'A floating promise',
          why: 'It compiles: the compiler cannot know you forgot await. The rejection is lost; no-floating-promises reports it.',
          avoid: 'async function save(): Promise<void> {}\nfunction onClick() {\n  save();\n}',
          better: 'async function save(): Promise<void> {}\nasync function onClick() {\n  await save();\n}',
        },
        {
          title: 'An async function where void is expected',
          why: 'It compiles, but forEach ignores the promises, so the loop does not wait and errors vanish. no-misused-promises reports it.',
          avoid: 'async function save(id: number): Promise<void> {}\n[1, 2].forEach(async (id) => {\n  await save(id);\n});',
          better: 'async function save(id: number): Promise<void> {}\nasync function saveAll() {\n  await Promise.all([1, 2].map((id) => save(id)));\n}',
        },
      ],
      recap: [
        'The compiler checks types; typescript-eslint checks risky habits.',
        'no-floating-promises and no-misused-promises catch async bugs tsc cannot.',
        'Use the recommended-type-checked config.',
      ],
    },
    {
      tab: 'Migrating from JS',
      title: '@ts-expect-error and migrating from JavaScript',
      plain: [
        'You do not have to convert a JavaScript codebase in one go. With `allowJs`, TypeScript files and JavaScript files live side by side; with `checkJs`, the JavaScript is checked too, using JSDoc comments for types.',
        'Convert file by file, starting with the leaves (files that import nothing of yours) and shared utilities. Keep strict on for converted files from day one.',
        'When you must keep a known error for now, write `// @ts-expect-error` with a reason on the line above. Unlike `@ts-ignore`, it becomes an error itself once the problem is fixed, so the comment cannot outlive its reason.',
        'Track the remaining `@ts-expect-error` and `any` count, and bring it down release by release.',
      ],
      comparison: {
        title: 'renovating a house room by room',
        text: 'You do not move out to renovate: you redo one room at a time while living in the rest. @ts-expect-error is the "wet paint" sign: it must come down when the paint is dry, or someone asks why it is still there.',
      },
      extra: [
        {
          label: 'tsconfig.json during a migration',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false,
    "strict": true,
    "noEmit": true
  },
  "include": ["src"]
}`,
        },
      ],
      code: `function parsePort(text: string): number {
  return Number(text);
}

// @ts-expect-error: legacy callers still pass numbers; fix in ticket WEB-142
const fromLegacy = parsePort(8080);
const port = parsePort("3000");`,
      steps: [
        {
          line: 5,
          text: 'The next line has a known type error. @ts-expect-error hides it on purpose, with a reason.',
          boxes: [],
        },
        {
          line: 6,
          text: 'The call still runs as JavaScript.',
          boxes: [{ name: 'fromLegacy', value: '8080', kind: 'value' }],
        },
        {
          line: 7,
          text: 'Converted callers pass text, as the signature asks.',
          boxes: [
            { name: 'port', value: 'number', kind: 'type' },
            { name: 'port', value: '3000', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'An @ts-expect-error with nothing to expect',
          why: 'Once the error is fixed, the directive itself becomes an error, so stale comments cannot pile up.',
          avoid: 'function parsePort(text: string) {\n  return Number(text);\n}\n// @ts-expect-error\nconst p = parsePort("3000");',
          avoidError: 2578,
          better: 'function parsePort(text: string) {\n  return Number(text);\n}\nconst p = parsePort("3000");',
        },
        {
          title: 'Using @ts-ignore',
          why: 'It compiles, and it stays silent forever, even after the problem is fixed or a new one appears on that line.',
          avoid: 'function parsePort(text: string) {\n  return Number(text);\n}\n// @ts-ignore\nconst p = parsePort(8080);',
          better: 'function parsePort(text: string) {\n  return Number(text);\n}\n// @ts-expect-error: legacy callers pass numbers; remove after WEB-142\nconst p = parsePort(8080);',
        },
      ],
      recap: [
        'allowJs lets JavaScript and TypeScript live side by side; checkJs checks the JavaScript.',
        'Convert file by file, leaves first, with strict on.',
        'Prefer `@ts-expect-error` with a reason over `@ts-ignore`.',
      ],
    },
  ],
};
