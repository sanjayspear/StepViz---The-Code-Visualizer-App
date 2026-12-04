// Senior Interview Challenge, Module 9: Async, errors, validation. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'async-errors-validation';

export const ASYNC_ERRORS_QUESTIONS: Question[] = [
  {
    id: 'm09-q01',
    module: 9,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['runtime validation', 'zod', 'type assertions'],
    prompt: 'A payment service sometimes returns a user without `address`. This code compiles, ships, then crashes in production. Which fix is best while keeping one source of truth for the `User` type?',
    code: `type User = { name: string; address: { city: string } };

async function city() {
  const res = await fetch("/api/user");
  const user = (await res.json()) as User;
  console.log(user.address.city);
}`,
    options: [
      'Turn on strictNullChecks. The compiler will then reject the assertion.',
      'Replace the assertion with a hand-written type guard at every call site.',
      'Define a runtime schema (for example with Zod), parse the response at the boundary, and derive User from that schema.',
      'Change the return type to Promise<any> so the problem becomes visible.',
    ],
    answer: 2,
    explain: [
      'res.json() returns any, and an assertion from any is always accepted, with or without strictNullChecks.',
      'Guards at every call site duplicate the shape in many places and drift from the type.',
      'Right. One schema gives both the run-time check and the type (`z.infer`). A bad response fails where it arrives, with a clear error, instead of deep inside the app.',
      'any hides even more; nothing becomes visible.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      {
        code: 'type User = { name: string; address: { city: string } };\nasync function city() {\n  const res = await fetch("/api/user");\n  const user = (await res.json()) as User;\n  console.log(user.address.city);\n}',
        options: { strictNullChecks: true },
        shows: 'the assertion compiles even with strictNullChecks',
      },
      {
        code: 'import { z } from "zod";\nconst User = z.object({ name: z.string(), address: z.object({ city: z.string() }) });\ntype User = z.infer<typeof User>;\nasync function city(): Promise<string> {\n  const res = await fetch("/api/user");\n  const user: User = User.parse(await res.json());\n  return user.address.city;\n}',
        shows: 'the schema gives the check and the type',
      },
    ],
  },
  {
    id: 'm09-q02',
    module: 9,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Promise.all', 'tuples'],
    prompt: 'What are the types of `user` and `count`?',
    code: `declare function loadUser(): Promise<{ name: string }>;
declare function loadCount(): Promise<number>;

async function dashboard() {
  const [user, count] = await Promise.all([loadUser(), loadCount()]);
}`,
    options: [
      '`{ name: string } | number` for both.',
      '`any` for both.',
      '`Promise<{ name: string }>` and `Promise<number>`.',
      '`{ name: string }` and `number`: Promise.all is typed to return a tuple, position by position.',
    ],
    answer: 3,
    explain: [
      'That would be the case for a plain array type; the array literal is inferred as a tuple.',
      'Promise.all has precise types.',
      'await unwraps the promises.',
      'Right. Promise.all\'s signature maps over the tuple of inputs and awaits each one, so destructuring keeps each type.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'declare function loadUser(): Promise<{ name: string }>;\ndeclare function loadCount(): Promise<number>;\nasync function dashboard() {\n  const [user, count] = await Promise.all([loadUser(), loadCount()]);\n  type _1 = Expect<Equal<typeof user, { name: string }>>;\n  type _2 = Expect<Equal<typeof count, number>>;\n}',
        shows: 'each position keeps its type',
      },
    ],
  },
  {
    id: 'm09-q03',
    module: 9,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['async', 'forEach', 'floating promises'],
    prompt: '"Saved all" is logged before the saves finish, and a failed save is never reported. Why, and what is the fix?',
    code: `declare function save(id: number): Promise<void>;

async function saveAll(ids: number[]) {
  ids.forEach(async (id) => {
    await save(id);
  });
  console.log("Saved all");
}`,
    options: [
      'forEach ignores what its callback returns, so the promises float: nothing waits for them and their rejections are lost. Use `await Promise.all(ids.map((id) => save(id)))` (or a for...of loop with await).',
      'save must return a value.',
      'The callback needs a return type of Promise<void>.',
      'console.log runs first because it is synchronous; move it into the callback.',
    ],
    answer: 0,
    explain: [
      'Right. The compiler accepts it (a void callback may return a promise), which is why typescript-eslint\'s no-misused-promises and no-floating-promises exist. Promise.all waits for all of them and rejects if one fails.',
      'Promise<void> is fine; nothing is awaited at all.',
      'The type is already inferred; annotating it changes nothing.',
      'It would log once per id, still without waiting for the others.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'declare function save(id: number): Promise<void>;\nasync function saveAll(ids: number[]) {\n  ids.forEach(async (id) => {\n    await save(id);\n  });\n}',
        shows: 'the compiler accepts the floating promises',
      },
      {
        code: 'declare function save(id: number): Promise<void>;\nasync function saveAll(ids: number[]) {\n  await Promise.all(ids.map((id) => save(id)));\n  console.log("Saved all");\n}',
        shows: 'the fixed version',
      },
    ],
  },
  {
    id: 'm09-q04',
    module: 9,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['unknown in catch', 'throw'],
    prompt: 'What does this print?',
    code: `function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : "Unknown: " + String(err);
}

try {
  throw "disk full";
} catch (err) {
  console.log(messageOf(err));
}`,
    options: ['`disk full`', '`Unknown: disk full`', '`undefined`', 'It does not compile: only Errors can be thrown.'],
    answer: 1,
    explain: [
      'A thrown string is not an Error, so it has no message.',
      'Right. JavaScript can throw anything. That is exactly why the catch variable is unknown and why a helper must handle non-Error values.',
      'String(err) gives the thrown text.',
      'TypeScript allows throwing any value.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'function messageOf(err: unknown): string {\n  return err instanceof Error ? err.message : "Unknown: " + String(err);\n}\ntry {\n  throw "disk full";\n} catch (err) {\n  console.log(messageOf(err));\n}',
        output: 'Unknown: disk full',
        shows: 'a thrown string is not an Error',
      },
    ],
  },
  {
    id: 'm09-q05',
    module: 9,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['unknown in catch', 'Promise.catch'],
    prompt: 'With `strict` on (so `useUnknownInCatchVariables`), what is the type of `err` in the `.catch` callback?',
    code: `declare function load(): Promise<number>;

load().catch((err) => {
  console.log(err.message);
});`,
    options: [
      '`unknown`, like in a catch block.',
      '`Error`',
      '`any`: the flag only changes try/catch variables; Promise.prototype.catch\'s callback parameter is typed any in the library.',
      '`never`',
    ],
    answer: 2,
    explain: [
      'That is only true for `catch (err)` clauses.',
      'Nothing guarantees an Error.',
      'Right. err.message compiles here without any check. Annotate it yourself (`(err: unknown) => ...`), and typescript-eslint\'s use-unknown-in-catch-callback-variable rule can enforce that.',
      'A rejection reason can be anything, so it is not never.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      { code: 'declare function load(): Promise<number>;\nload().catch((err) => {\n  type _ = Expect<Equal<typeof err, any>>;\n});', shows: 'the callback parameter is any' },
      { code: 'declare function load(): Promise<number>;\nload().catch((err: unknown) => {\n  console.log(err.message);\n});', errors: [18046], shows: 'annotated as unknown, it must be checked' },
    ],
  },
  {
    id: 'm09-q06',
    module: 9,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['Result types', 'error handling', 'API design'],
    prompt: 'A domain function can fail in three expected ways (not found, no permission, invalid input). How should those failures be expressed so callers handle each one?',
    options: [
      'Throw strings and document them in a comment.',
      'Return null for every failure.',
      'Return a Result whose error side is a discriminated union (`{ kind: "not-found" } | { kind: "forbidden" } | { kind: "invalid"; field: string }`), so the compiler can check that every kind is handled.',
      'Throw `new Error()` with the kind in the message.',
    ],
    answer: 2,
    explain: [
      'Throws are invisible in the type, and strings carry no structure.',
      'null loses why it failed.',
      'Right. Expected failures become data in the return type, and a switch on kind with a never check makes handling exhaustive. Keep throwing for bugs.',
      'Callers would have to parse messages; nothing is checked.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'type Failure = { kind: "not-found" } | { kind: "forbidden" } | { kind: "invalid"; field: string };\ntype Result<T> = { ok: true; value: T } | { ok: false; error: Failure };\nfunction status(r: Result<string>): number {\n  if (r.ok) return 200;\n  switch (r.error.kind) {\n    case "not-found": return 404;\n    case "forbidden": return 403;\n    case "invalid": return 400;\n    default: {\n      const unreachable: never = r.error;\n      return unreachable;\n    }\n  }\n}',
        shows: 'every failure kind is handled, and checked',
      },
    ],
  },
  {
    id: 'm09-q07',
    module: 9,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['zod', 'safeParse', 'request validation'],
    prompt: 'An API handler must answer invalid bodies with a 400 and the validation messages, without try/catch noise. Which Zod call fits?',
    options: [
      '`Schema.parse(body)` inside try/catch.',
      '`Schema.safeParse(body)`, then branch on `success` and use `error.issues` for the 400 response.',
      '`body as z.infer<typeof Schema>`.',
      '`Schema.shape`',
    ],
    answer: 1,
    explain: [
      'It works, but expected failures become exceptions; the catch also swallows unrelated errors.',
      'Right. safeParse returns a discriminated union, so success narrows to data and failure to error, all checked by the compiler.',
      'An assertion performs no validation.',
      'shape describes the schema; it does not validate anything.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'import { z } from "zod";\nconst Body = z.object({ age: z.number() });\nfunction handle(body: unknown): { status: number; message: string } {\n  const r = Body.safeParse(body);\n  if (!r.success) return { status: 400, message: r.error.issues.map((i) => i.message).join(", ") };\n  return { status: 200, message: String(r.data.age) };\n}',
        shows: 'safeParse narrows on success',
      },
    ],
  },
  {
    id: 'm09-q08',
    module: 9,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['zod', 'transforms', 'z.infer', 'z.input'],
    prompt: 'A form field arrives as text and is turned into a number. What is `z.infer<typeof Age>`?',
    code: `import { z } from "zod";
const Age = z.string().transform((s) => Number(s));`,
    options: ['`string`', '`number`', '`string | number`', '`unknown`'],
    answer: 1,
    explain: [
      'string is the input type: `z.input<typeof Age>`.',
      'Right. z.infer (the same as z.output) is the type after transforms. Use z.input for what the form sends and z.infer for what your code receives after parsing.',
      'The two sides are separate types, not a union.',
      'The transform\'s return type is known.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'import { z } from "zod";\nconst Age = z.string().transform((s) => Number(s));\ntype _1 = Expect<Equal<z.infer<typeof Age>, number>>;\ntype _2 = Expect<Equal<z.input<typeof Age>, string>>;',
        shows: 'infer is the output, input is the input',
      },
    ],
  },
  {
    id: 'm09-q09',
    module: 9,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Promise.race', 'never', 'timeouts'],
    prompt: 'A request races a timeout that always rejects. What is the type of `user`?',
    code: `declare function fetchUser(): Promise<{ name: string }>;
function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

async function load() {
  const user = await Promise.race([fetchUser(), timeout(1000)]);
}`,
    options: ['`{ name: string } | never`, shown as is', '`unknown`', '`{ name: string }`', '`Promise<{ name: string }>`'],
    answer: 2,
    explain: [
      'never disappears from unions: `X | never` is just X.',
      'The types are known, so nothing becomes unknown.',
      'Right. Typing the timeout as Promise<never> says it never resolves with a value, so it adds nothing to the result type.',
      'await unwraps the race\'s promise.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'declare function fetchUser(): Promise<{ name: string }>;\ndeclare function timeout(ms: number): Promise<never>;\nasync function load() {\n  const user = await Promise.race([fetchUser(), timeout(1000)]);\n  type _ = Expect<Equal<typeof user, { name: string }>>;\n}',
        shows: 'never adds nothing to the result',
      },
    ],
  },
  {
    id: 'm09-q10',
    module: 9,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['async', 'try/catch', 'return await'],
    prompt: 'When `fetchData` rejects, the catch block below never runs and the error escapes. Why?',
    code: `declare function fetchData(): Promise<string>;

async function safeFetch(): Promise<string> {
  try {
    return fetchData();
  } catch {
    return "fallback";
  }
}`,
    options: [
      'catch without a variable does not catch anything.',
      'The return type should be Promise<string | undefined>.',
      'Async functions cannot use try/catch.',
      'The promise is returned, not awaited, so it rejects after the function has left the try block. Write `return await fetchData();`.',
    ],
    answer: 3,
    explain: [
      'An optional catch binding catches like any other catch.',
      'The type is fine; this is about timing.',
      'They can, and await makes rejections throw inside them.',
      'Right. Inside try, `return await` makes the rejection happen inside the try. The compiler accepts both forms, so this needs the habit (or the typescript-eslint rule return-await).',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'declare function fetchData(): Promise<string>;\nasync function safeFetch(): Promise<string> {\n  try {\n    return await fetchData();\n  } catch {\n    return "fallback";\n  }\n}',
        shows: 'return await keeps the rejection in the try',
      },
    ],
  },
];
