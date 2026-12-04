// Senior Interview Challenge, Module 12: In real projects. Content only; checked by
// tests/learnts-questions.spec.ts against the real React, Express, Jest and Playwright types.
import type { Question } from '../types';

const L = 'in-real-projects';
const JEST = { types: ['jest'] };

export const REAL_PROJECTS_QUESTIONS: Question[] = [
  {
    id: 'm12-q01',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['React', 'children', 'ReactNode'],
    prompt: 'A Card component rejects plain text as its children. What is the right type for `children`?',
    code: `import type { JSX } from "react";

function Card({ children }: { children: JSX.Element }) {
  return <div className="card">{children}</div>;
}
const c = <Card>Hello</Card>;`,
    tsx: true,
    codeErrors: [2747],
    options: [
      '`string`',
      '`React.ReactNode`: it covers text, numbers, elements, arrays, fragments, null and undefined.',
      '`JSX.Element[]`',
      '`any`',
    ],
    answer: 1,
    explain: [
      'Then elements would be rejected instead.',
      'Right. JSX.Element is only a single element. ReactNode is the type of anything React can render, which is what children usually is.',
      'An array is still not text.',
      'any removes the check for everything passed in.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'import type { ReactNode } from "react";\nfunction Card({ children }: { children: ReactNode }) {\n  return <div className="card">{children}</div>;\n}\nconst a = <Card>Hello</Card>;\nconst b = <Card><b>Hi</b></Card>;',
        tsx: true,
        shows: 'ReactNode accepts text and elements',
      },
    ],
  },
  {
    id: 'm12-q02',
    module: 12,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['React', 'useState', 'inference'],
    prompt: 'What is the type of `items`, and why does adding to it fail?',
    code: `import { useState } from "react";

function List() {
  const [items, setItems] = useState([]);
  setItems([...items, "milk"]);
}`,
    tsx: true,
    codeErrors: [2322, 2322],
    options: [
      '`string[]`: inferred from the later call.',
      '`any[]`',
      '`never[]`: an empty array gives nothing to infer from, so nothing can be added. Write `useState<string[]>([])`.',
      '`unknown[]`',
    ],
    answer: 2,
    explain: [
      'State types are inferred from the initial value only.',
      'Under strict mode the empty literal here is inferred as never[], not any[].',
      'Right. Give useState a type argument whenever the initial value does not show what will be stored later.',
      'unknown[] would accept "milk"; never[] does not.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'import { useState } from "react";\nfunction List() {\n  const [items, setItems] = useState<string[]>([]);\n  setItems([...items, "milk"]);\n}',
        tsx: true,
        shows: 'with a type argument it compiles',
      },
    ],
  },
  {
    id: 'm12-q03',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['React', 'events'],
    prompt: 'A change handler written for inputs is reused on a textarea, and the compiler rejects it. Why?',
    code: `import type { ChangeEvent } from "react";

function onChange(e: ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value);
}
const box = <textarea onChange={onChange} />;`,
    tsx: true,
    codeErrors: [2322],
    options: [
      'Textareas do not fire change events.',
      'onChange must be an arrow function.',
      'value does not exist on textareas.',
      'The handler promises its target is an input element; a textarea\'s event has a different target type. Type it for both: `ChangeEvent<HTMLInputElement | HTMLTextAreaElement>`.',
    ],
    answer: 3,
    explain: [
      'They do; React types it as ChangeEvent<HTMLTextAreaElement>.',
      'Function declarations work as handlers.',
      'Textareas have value too.',
      'Right. Event types carry the element type, so input-only APIs (like `e.target.checked`) are only available where they exist.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'import type { ChangeEvent } from "react";\nfunction onChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {\n  console.log(e.target.value);\n}\nconst a = <textarea onChange={onChange} />;\nconst b = <input onChange={onChange} />;',
        tsx: true,
        shows: 'a handler for both elements works on both',
      },
    ],
  },
  {
    id: 'm12-q04',
    module: 12,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Express', 'route parameters'],
    prompt: 'With current Express types, what is the type of `req.params.id` here?',
    code: `import express from "express";

const app = express();
app.get("/users/:id", (req, res) => {
  const id = req.params.id;
  res.send(id);
});`,
    options: [
      '`any`',
      '`string | undefined`',
      '`number`',
      '`string`: the parameter names are read from the route string, and every URL parameter arrives as text.',
    ],
    answer: 3,
    explain: [
      'The types infer params from the path pattern.',
      'A matched route always has the :id segment.',
      'URL parameters are always strings; convert them yourself.',
      'Right. Express\'s types use template literal types to turn "/users/:id" into `{ id: string }`, so a misspelled parameter name is an error.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'import express from "express";\nconst app = express();\napp.get("/users/:id", (req, res) => {\n  const id = req.params.id;\n  type _ = Expect<Equal<typeof id, string>>;\n  res.send(id);\n});',
        shows: 'params come from the route string',
      },
      {
        code: 'import express from "express";\nconst app = express();\napp.get("/users/:id", (req, res) => {\n  res.send(req.params.userId);\n});',
        errors: [2339],
        shows: 'a misspelled parameter is an error',
      },
    ],
  },
  {
    id: 'm12-q05',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['Express', 'query strings', 'validation'],
    prompt: 'Why is `req.query.page.toUpperCase()` rejected, and what is the robust way to read it?',
    code: `import type { Request } from "express";

function page(req: Request): string {
  return req.query.page.toUpperCase();
}`,
    codeErrors: [18048, 2339],
    options: [
      'A query value may be missing, a string, an array (?page=1&page=2) or a nested object, so it must be checked; parse req.query with a schema, for example `z.coerce.number().int().min(1)`.',
      'query is always undefined in Express.',
      'toUpperCase is not a string method.',
      'Express removes query strings by default.',
    ],
    answer: 0,
    explain: [
      'Right. The query parser can produce several shapes from user input. A schema turns that into one checked value (and a 400 when it is wrong).',
      'query is an object parsed from the URL.',
      'It is a string method, but the value may not be a string.',
      'Query strings are parsed into req.query.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'import type { Request } from "express";\nimport { z } from "zod";\nconst Query = z.object({ page: z.coerce.number().int().min(1) });\nfunction page(req: Request): number {\n  return Query.parse(req.query).page;\n}',
        shows: 'a schema gives one checked value',
      },
    ],
  },
  {
    id: 'm12-q06',
    module: 12,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Jest', 'mocks', 'jest.mocked'],
    prompt: 'After `jest.mock("./api")`, how do you get a typed handle on the mocked `fetchUser` so `mockResolvedValue` is allowed and checked?',
    code: `declare function fetchUser(id: number): Promise<{ name: string }>;
fetchUser.mockResolvedValue({ name: "Ada" });`,
    codeOptions: JEST,
    codeErrors: [2339],
    options: [
      'Cast it: `(fetchUser as any).mockResolvedValue(...)`.',
      '`jest.mocked(fetchUser).mockResolvedValue({ name: "Ada" })`: it types the function as a Jest mock with the real signature.',
      'Import fetchUser from "jest".',
      'Mocks cannot be typed.',
    ],
    answer: 1,
    explain: [
      'any removes the check that the fake value matches the real return type.',
      'Right. jest.mocked wraps the type (not the value) so mock methods exist and their arguments follow the original function\'s types.',
      'jest does not export your functions.',
      'They can, with jest.mocked or jest.fn<...>().',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      { code: 'declare function fetchUser(id: number): Promise<{ name: string }>;\njest.mocked(fetchUser).mockResolvedValue({ name: "Ada" });', options: JEST, shows: 'jest.mocked gives a typed mock' },
      { code: 'declare function fetchUser(id: number): Promise<{ name: string }>;\njest.mocked(fetchUser).mockResolvedValue({ nmae: "Ada" });', options: JEST, errors: [2353], shows: 'and checks the fake value' },
    ],
  },
  {
    id: 'm12-q07',
    module: 12,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['Playwright', 'fixtures'],
    prompt: 'Many tests need a logged-in page object. How do you give them a typed `todoPage` fixture?',
    options: [
      'A global variable set in beforeAll.',
      '`test.extend<{ todoPage: TodoPage }>({ todoPage: async ({ page }, use) => { ...; await use(new TodoPage(page)); } })`, then use the returned test.',
      'A helper called at the start of every test.',
      'Put the object on `page` with a cast.',
    ],
    answer: 1,
    explain: [
      'Globals leak between parallel tests and are untyped.',
      'Right. test.extend declares the fixture\'s type, sets it up and tears it down per test, and every test that asks for todoPage gets it typed.',
      'It works, but setup and teardown are repeated and easy to forget.',
      'Casts hide what the page really has.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'import { test as base, expect, type Page } from "@playwright/test";\nclass TodoPage {\n  constructor(readonly page: Page) {}\n  async add(text: string) {\n    await this.page.getByLabel("Todo").fill(text);\n  }\n}\nconst test = base.extend<{ todoPage: TodoPage }>({\n  todoPage: async ({ page }, use) => {\n    await page.goto("/");\n    await use(new TodoPage(page));\n  },\n});\ntest("adds", async ({ todoPage }) => {\n  await todoPage.add("Milk");\n  await expect(todoPage.page.getByRole("listitem")).toHaveText(["Milk"]);\n});',
        shows: 'a typed fixture',
      },
    ],
  },
  {
    id: 'm12-q08',
    module: 12,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['API contracts', 'OpenAPI', 'monorepo'],
    prompt: 'Your React client and Node API live in different repositories and are released separately. How should the API types be shared?',
    options: [
      'Copy the types into both repositories and keep them in sync by hand.',
      'Type client responses as any and rely on tests.',
      'Use the same TypeScript file through a git submodule.',
      'Describe the API once (OpenAPI, or a schema package), generate or publish the types from it, and validate at run time where the data enters.',
    ],
    answer: 3,
    explain: [
      'Hand-copied types drift; nothing reports when they disagree.',
      'any gives up all checking at the most error-prone boundary.',
      'Separate releases still mean the running client and server may use different versions; a shared file does not prevent that.',
      'Right. A single source of truth with generated types catches breaking changes at build time, and validation catches what types cannot: a server running a different version.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [],
  },
  {
    id: 'm12-q09',
    module: 12,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['performance', 'template literal types', 'unions'],
    prompt: 'A teammate types five-digit codes like this. What does the compiler do?',
    code: `type D = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Code = \`\${D}\${D}\${D}\${D}\${D}\`;`,
    codeErrors: [2590],
    options: [
      'It builds a 100,000-member union, slowly but correctly.',
      'It reports that the union is too complex to represent: template literal unions are capped, and huge unions slow every check. Use `${number}` or a branded string checked at run time.',
      'It silently widens Code to string.',
      'It crashes the editor.',
    ],
    answer: 1,
    explain: [
      'The compiler refuses unions this large.',
      'Right. Cross products of unions grow fast. For "five digits", a pattern type such as `${number}` plus a run-time check (or a brand) is the scalable choice.',
      'It reports an error instead of widening.',
      'It reports a normal compile error.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [{ code: 'type Code = `${number}`;\nconst c: Code = "12345";', shows: 'a pattern type is cheap' }],
  },
  {
    id: 'm12-q10',
    module: 12,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['performance', 'interfaces', 'return types'],
    prompt: 'Type-checking a large monorepo takes minutes. Which change is known to reduce checking time (and is recommended by the TypeScript team)?',
    options: [
      'Replace interfaces with intersections of type aliases.',
      'Remove all return type annotations so the compiler infers them.',
      'Prefer interfaces that extend each other over long `&` chains, and annotate return types of exported functions, so types are cached and not re-inferred across files.',
      'Turn off strict.',
    ],
    answer: 2,
    explain: [
      'It is the other way round: intersections are re-computed, interfaces are cached by name.',
      'Inferred return types of exported functions must be computed (and printed into .d.ts files) wherever they are used.',
      'Right. The TypeScript performance guide lists both. Measure first with `--extendedDiagnostics` or `--generateTrace`.',
      'Strict checks are cheap compared with complex types, and turning them off hides bugs.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'interface Base { id: string }\ninterface Timestamps { createdAt: Date }\ninterface User extends Base, Timestamps {\n  name: string;\n}\nexport function makeUser(name: string): User {\n  return { id: "1", createdAt: new Date(0), name };\n}', shows: 'interfaces that extend, with an explicit return type' },
    ],
  },
];
