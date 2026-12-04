// Senior Interview Challenge, Module 8: Modules and declarations. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'modules-and-declarations';

export const MODULES_DECLARATIONS_QUESTIONS: Question[] = [
  {
    id: 'm08-q01',
    module: 8,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['import type', 'verbatimModuleSyntax', 'bundlers'],
    prompt: 'A library imports `Request` from express only for types. Built with esbuild, the output crashes: "Request is not exported". What is the right fix?',
    code: `import { Request } from "express";

export function path(req: Request): string {
  return req.path;
}`,
    codeOptions: { verbatimModuleSyntax: true },
    codeErrors: [1484],
    options: [
      'Switch the build from esbuild to Babel.',
      'Import it as a type (`import type { Request }`), so tools that compile one file at a time remove it; turn on verbatimModuleSyntax so the compiler enforces it.',
      'Re-export Request from the library\'s index.',
      'Turn off isolatedModules.',
    ],
    answer: 1,
    explain: [
      'Babel also compiles one file at a time and has the same problem.',
      'Right. A one-file compiler cannot tell that Request is only a type, so it keeps the import, and the run-time module has no such export. Marking it `type` makes the intent explicit for every tool.',
      'Re-exporting has the same problem in the other direction.',
      'That only hides the warning from tsc; esbuild still cannot tell types from values.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'import type { Request } from "express";\nexport function path(req: Request): string {\n  return req.path;\n}', options: { verbatimModuleSyntax: true }, shows: 'a type-only import compiles' },
    ],
  },
  {
    id: 'm08-q02',
    module: 8,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['global augmentation', 'modules'],
    prompt: 'globals.d.ts added `interface Window { appVersion: string }` and it worked, until someone added an `import` to that file. Now `window.appVersion` is an error. Why?',
    options: [
      'Imports are not allowed in .d.ts files.',
      'Window was renamed in the DOM types.',
      'A file with an import or export is a module, so its declarations are local to it. Wrap the interface in `declare global { ... }`.',
      'The interface must be exported.',
    ],
    answer: 2,
    explain: [
      'Declaration files can import types.',
      'Window is unchanged in the DOM types; the file changed kind.',
      'Right. Top-level declarations in a script are global; in a module they are scoped to the module. `declare global` reaches the global scope from inside a module.',
      'Exporting would make it a module export, still not the global Window.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'export {};\ninterface Window { appVersion: string }\nconst v = window.appVersion;', errors: [2339], shows: 'in a module, the interface is local' },
      { code: 'export {};\ndeclare global {\n  interface Window { appVersion: string }\n}\nconst v = window.appVersion;', shows: 'declare global merges with the real Window' },
    ],
  },
  {
    id: 'm08-q03',
    module: 8,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['declaration merging', 'functions'],
    prompt: 'Does this type-check, and what is the type of `greet.version`?',
    code: `function greet(name: string) {
  return "Hi " + name;
}
greet.version = "1.2";

const v = greet.version;`,
    options: [
      'Yes: TypeScript recognises property assignments on a function declaration and adds them to its type; v is string.',
      'No: functions cannot have properties.',
      'Yes, but v is any.',
      'Only inside a namespace with the same name.',
    ],
    answer: 0,
    explain: [
      'Right. Since TypeScript 3.1, assignments like `greet.version = ...` in the same scope extend the function\'s type ("expando" properties). A namespace merge was the older way.',
      'JavaScript functions are objects and can have properties.',
      'The value\'s type is inferred from the assignment.',
      'A namespace also works, but it is not needed.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'function greet(name: string) {\n  return "Hi " + name;\n}\ngreet.version = "1.2";\nconst v = greet.version;\ntype _ = Expect<Equal<typeof v, string>>;', shows: 'the property is part of the function type' },
    ],
  },
  {
    id: 'm08-q04',
    module: 8,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['@types', 'types option', 'test globals'],
    prompt: 'In test files, `describe` and `it` are "Cannot find name". @types/jest is installed and the tsconfig has `"types": []`. What is the fix?',
    code: `describe("sum", () => {
  it("adds", () => {});
});`,
    codeErrors: [2593, 2593],
    options: [
      'Import describe from "@types/jest".',
      'Reinstall @types/jest.',
      'Rename the files to .test.js.',
      'An explicit `types` list limits which global @types packages are loaded; add "jest" to it, ideally in a separate tsconfig for tests.',
    ],
    answer: 3,
    explain: [
      '@types packages are not imported directly; their globals are loaded by the compiler.',
      'It is installed; it is just not loaded.',
      'That would stop type-checking the tests, not fix them.',
      'Right. Without `types`, every @types package is loaded automatically; with a list, only those. A test tsconfig with `"types": ["jest"]` keeps test globals out of app code.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [{ code: 'describe("sum", () => {\n  it("adds", () => {});\n});', options: { types: ['jest'] }, shows: 'with jest in types it compiles' }],
  },
  {
    id: 'm08-q05',
    module: 8,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['module resolution', 'package exports'],
    prompt: 'A package exposes `pkg/server` only through the "exports" field of its package.json. Your project uses `"moduleResolution": "node"` (node10) and the import does not type-check. What is the right fix?',
    options: [
      'Import the file by its full path inside node_modules.',
      'Add a `paths` entry for every subpath.',
      'Write a .d.ts that re-declares the module.',
      'Switch to a resolution mode that reads "exports": `node16` / `nodenext` for Node, or `bundler` for Vite and webpack.',
    ],
    answer: 3,
    explain: [
      'Deep imports bypass the package\'s public API and break when its internals move; "exports" may even forbid them at run time.',
      'paths would point the checker somewhere the run time may not look.',
      'Hand-written declarations drift from the real package.',
      'Right. node10 resolution predates "exports" and ignores it. The modern modes follow the same rules as Node or the bundler, so what type-checks also resolves at run time.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [],
  },
  {
    id: 'm08-q06',
    module: 8,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['path aliases', 'run time'],
    prompt: '`tsc` builds fine with a `"@app/*"` path alias, but `node dist/server.js` fails: "Cannot find module @app/db". Why, and what is the sound fix?',
    options: [
      '`paths` only teaches the type checker; tsc does not rewrite import paths. Give the run time the same mapping (package.json "imports" such as "#db", a bundler alias, or a path-rewriting build step).',
      'The alias must start with ~ instead of @.',
      'baseUrl is missing.',
      'Node needs --experimental-specifier-resolution.',
    ],
    answer: 0,
    explain: [
      'Right. tsc emits imports exactly as written. Node\'s own subpath imports ("#db" in package.json "imports") are understood by both Node and TypeScript\'s node16/nodenext resolution, so there is one source of truth.',
      'The prefix character does not matter to either tool.',
      'baseUrl is no longer required for paths, and still would not change emitted imports.',
      'That flag was removed and never handled aliases.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [],
  },
  {
    id: 'm08-q07',
    module: 8,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['declaration merging', 'overloads'],
    prompt: 'Two declarations of `Doc` merge. What is `R`?',
    code: `interface Doc { create(x: string): string }
interface Doc { create(x: number): number }
type R = ReturnType<Doc["create"]>;`,
    options: ['`number`', '`string | number`', '`string`', '`never`'],
    answer: 0,
    explain: [
      'Right. The merged Doc has both overloads, here in declaration order: `(x: string): string` then `(x: number): number`. ReturnType (like every conditional type) reads only the last overload, so R is number, and one merge can quietly change what such utilities report.',
      'ReturnType does not combine overloads into a union.',
      'That is the first overload; conditional types read the last one.',
      'An overloaded method is a valid function type, so ReturnType gives a real result.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'interface Doc { create(x: string): string }\ninterface Doc { create(x: number): number }\ntype R = ReturnType<Doc["create"]>;\ntype _ = Expect<Equal<R, number>>;', shows: 'ReturnType reads the last overload' },
      { code: 'interface Doc { create(x: string): string }\ninterface Doc { create(x: number): number }\ndeclare const d: Doc;\nconst a = d.create("x");\nconst b = d.create(1);\ntype _1 = Expect<Equal<typeof a, string>>;\ntype _2 = Expect<Equal<typeof b, number>>;', shows: 'both overloads are callable' },
    ],
  },
  {
    id: 'm08-q08',
    module: 8,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['module augmentation', 'express'],
    prompt: 'You add `user` to Request with `declare module "express"`, yet inside an app.get handler `req.user` is still an error. Why?',
    code: `import express from "express";

declare module "express" {
  interface Request {
    user?: { id: string };
  }
}

const app = express();
app.get("/me", (req, res) => {
  res.json(req.user);
});`,
    codeErrors: [2339],
    options: [
      'Augmentations only apply to classes.',
      'The augmentation must be in a .d.ts file.',
      'user must be required.',
      'Handlers are typed with the Request of express-serve-static-core; express\'s own Request only extends it. Augment `declare module "express-serve-static-core"` instead.',
    ],
    answer: 3,
    explain: [
      'Interfaces are exactly what augmentation targets.',
      'Augmentations work in .ts files that are modules.',
      'Optional or not, the property is added to the wrong interface.',
      'Right. Augmenting express.Request changes the sub-interface, not the base type the router uses for req. Augment the interface that the handlers actually reference.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'import express from "express";\ndeclare module "express-serve-static-core" {\n  interface Request {\n    user?: { id: string };\n  }\n}\nconst app = express();\napp.get("/me", (req, res) => {\n  res.json(req.user);\n});',
        shows: 'augmenting the core module reaches the handlers',
      },
    ],
  },
  {
    id: 'm08-q09',
    module: 8,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['import type', 'circular imports'],
    prompt: 'order.ts and customer.ts import each other, only to use each other\'s types, and the app crashes at start-up with "Cannot access before initialization". What is the cleanest fix?',
    options: [
      'Merge both files into one.',
      'Use `import type` in both: type-only imports are erased, so there is no run-time import cycle at all.',
      'Move the imports to the bottom of each file.',
      'Wrap the imports in a setTimeout.',
    ],
    answer: 1,
    explain: [
      'It works but throws away the module boundary for a problem that only exists at run time.',
      'Right. Types do not need to be loaded at run time. Marking those imports as type-only removes the cycle from the JavaScript while keeping full type checking.',
      'Imports are hoisted; moving them changes nothing.',
      'Imports cannot be delayed like that.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [{ code: 'import type { Request } from "express";\ntype Order = { req: Request };\nexport type { Order };', options: { verbatimModuleSyntax: true }, shows: 'type-only imports and exports compile' }],
  },
  {
    id: 'm08-q10',
    module: 8,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['.d.ts', 'declarations'],
    prompt: 'A hand-written .d.ts says `parse(text: string): number`, but the JavaScript returns null for bad input, and callers crash. What should change?',
    options: [
      'Nothing: the declaration file is the contract, so the JavaScript is wrong.',
      'Make the declaration `any` so nothing breaks.',
      'Fix the declaration to `number | null`, and add type tests (for example with expect-type or tsd) so the declarations are checked against the real behaviour in CI.',
      'Add `!` at every call site.',
    ],
    answer: 2,
    explain: [
      'Declarations describe code; they cannot change what it does.',
      'any hides the null from every caller.',
      'Right. The compiler trusts declarations completely. Making them honest forces callers to handle null, and type tests stop them from drifting again.',
      'Non-null assertions are exactly what causes the crash.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      { code: 'declare function parse(text: string): number | null;\nconst n = parse("x");\nconst doubled = n * 2;', errors: [18047], shows: 'an honest declaration makes callers handle null' },
    ],
  },
];
