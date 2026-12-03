// Senior Interview Challenge, Module 1: Foundations. Content only. Every snippet and every compiler
// check below is compiled by tests/learnts-questions.spec.ts with the real TypeScript compiler.
import type { Question } from '../types';

export const FOUNDATIONS_QUESTIONS: Question[] = [
  {
    id: 'm01-q01',
    module: 1,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['inference', 'widening'],
    prompt: 'A config object is passed to `setMode`, which accepts `"fast" | "safe"`. The call does not compile. Why?',
    code: `declare function setMode(m: "fast" | "safe"): void;

const config = { retries: 3, mode: "fast" };
setMode(config.mode);`,
    codeErrors: [2345],
    options: [
      'config.mode is inferred as `"fast"`, but setMode needs the whole union.',
      'Object properties are mutable, so config.mode widens to `string`, which is not assignable to the union.',
      '`retries` makes the object type incompatible with setMode.',
      'config is inferred as `any` because it is not annotated.',
    ],
    answer: 1,
    explain: [
      'A literal `"fast"` would be assignable to `"fast" | "safe"`. The property is not a literal at all: it widened to string.',
      'Right. A property of a mutable object can be reassigned, so TypeScript widens `"fast"` to `string`. Fixes: `as const` on the object, `satisfies` with a typed shape, or an annotated config type.',
      'setMode receives only config.mode; the other properties play no part.',
      'Object literals are inferred precisely ({ retries: number; mode: string }), never as any.',
    ],
    lesson: { slug: 'foundations', lesson: 5 },
    checks: [
      { code: 'const config = { retries: 3, mode: "fast" };\ntype _ = Expect<Equal<typeof config.mode, string>>;', shows: 'the property widens to string' },
      {
        code: 'declare function setMode(m: "fast" | "safe"): void;\nconst config = { retries: 3, mode: "fast" } as const;\nsetMode(config.mode);',
        shows: 'as const keeps the literal, so the call compiles',
      },
    ],
  },
  {
    id: 'm01-q02',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['any', 'unknown', 'JSON'],
    prompt: 'In production `totalOf` returns the text `"12"` instead of the number 12, and a later `+` concatenates. The code compiles under `strict`. What is the root cause, and the best fix?',
    code: `interface Order { id: string; total: number }

function totalOf(json: string): number {
  const order: Order = JSON.parse(json);
  return order.total;
}`,
    options: [
      'noImplicitAny is off; turning it on makes the compiler reject this.',
      'JSON.parse returns `any`, which is assignable to Order without a check. Parse into `unknown` and validate at the boundary before treating it as an Order.',
      'Add `as Order` to the JSON.parse call so the compiler checks the shape.',
      'Mark `total` as readonly so it cannot hold a string.',
    ],
    answer: 1,
    explain: [
      'noImplicitAny is already part of strict, and it only reports implicit any. JSON.parse returns any explicitly, so nothing is reported.',
      'Right. any switches checking off at the boundary. With unknown, every use must be narrowed or validated first (a schema library or a type guard), so wrong data is caught where it enters.',
      'An assertion checks nothing at run time and is already what the annotation does: the compiler trusts it.',
      'readonly stops reassignment in your code; it does not check data that arrives at run time.',
    ],
    lesson: { slug: 'foundations', lesson: 4 },
    checks: [
      {
        code: 'interface Order { id: string; total: number }\nconst order: Order = JSON.parse("{}");\nconst n: number = order.total;',
        shows: 'any from JSON.parse flows into Order with no error, even under strict',
      },
      { code: 'const order: unknown = JSON.parse("{}");\nconsole.log(order.total);', errors: [18046], shows: 'unknown forces a check before use' },
    ],
  },
  {
    id: 'm01-q03',
    module: 1,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['never', 'exhaustiveness'],
    prompt: 'A teammate adds `"triangle"` to `Shape` and changes nothing else. What happens?',
    code: `function assertNever(x: never): never {
  throw new Error("Unexpected: " + x);
}

type Shape = "circle" | "square";

function area(s: Shape): number {
  switch (s) {
    case "circle": return 1;
    case "square": return 2;
    default: return assertNever(s);
  }
}`,
    options: [
      'A compile error on the `assertNever(s)` line: s is `"triangle"` there, which is not assignable to never.',
      'It compiles; calling area("triangle") throws at run time.',
      'It compiles, and area("triangle") returns undefined.',
      'A compile error on the `type Shape` line.',
    ],
    answer: 0,
    explain: [
      'Right. In the default branch s is narrowed to whatever cases are left. With a new member, that is "triangle", and passing it where never is expected is an error: the compiler points at the switch you forgot to update.',
      'The point of assertNever is that this never reaches run time: the missing case is a compile error.',
      'area returns number, and every path returns or throws; there is no silent undefined.',
      'Adding a union member is always fine; the error appears where the union is used incompletely.',
    ],
    lesson: { slug: 'foundations', lesson: 4 },
    checks: [
      {
        code: 'function assertNever(x: never): never { throw new Error("Unexpected: " + x); }\ntype Shape = "circle" | "square" | "triangle";\nfunction area(s: Shape): number {\n  switch (s) {\n    case "circle": return 1;\n    case "square": return 2;\n    default: return assertNever(s);\n  }\n}',
        errors: [2345],
        shows: 'the new member is a compile error at assertNever(s)',
      },
    ],
  },
  {
    id: 'm01-q04',
    module: 1,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['unknown', 'API design'],
    prompt: 'You maintain a shared logging library. `log(payload)` must accept any value a caller has, including null, and the library inspects it safely. Which parameter type is best?',
    options: ['`any`', '`unknown`', '`object`', '`{}`'],
    answer: 1,
    explain: [
      'any accepts everything, but inside the library it switches off checking, so unsafe property access compiles.',
      'Right. unknown accepts every value, null and undefined included, and forces the library to narrow before using it.',
      'object rejects primitives: log(1) and log("x") would not compile.',
      '{} accepts primitives and objects but rejects null and undefined under strictNullChecks.',
    ],
    lesson: { slug: 'foundations', lesson: 4 },
    checks: [
      { code: 'function log(payload: unknown) {}\nlog(null); log(undefined); log(1); log("x"); log({ a: 1 });', shows: 'unknown accepts every value' },
      { code: 'function log(payload: unknown) { payload.toString(); }', errors: [18046], shows: 'unknown must be narrowed inside' },
      { code: 'function log(payload: object) {}\nlog(1);', errors: [2345], shows: 'object rejects primitives' },
      { code: 'function log(payload: {}) {}\nlog(null);', errors: [2345], shows: '{} rejects null' },
    ],
  },
  {
    id: 'm01-q05',
    module: 1,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['void', 'function types'],
    prompt: '`forEach` expects a callback that returns `void`, but `ids.push(n)` returns a number. What does the compiler do?',
    code: `const ids: number[] = [];
[1, 2, 3].forEach((n) => ids.push(n));`,
    options: [
      'It compiles: a function type returning void accepts functions that return a value, and the value is ignored.',
      'Error TS2322: number is not assignable to void.',
      'It compiles only because noImplicitReturns is off.',
      'It compiles only if the callback is annotated as `(n: number) => number`.',
    ],
    answer: 0,
    explain: [
      'Right. A void return in a function type means "the caller ignores the result", so a callback may return something. A function declared with `: void` itself may not return a value.',
      'That error appears for a function declared with `: void` that returns a value, not for a callback passed where void is expected.',
      'noImplicitReturns is about missing returns on some paths; it is not involved.',
      'No annotation is needed; the inferred callback is accepted as is.',
    ],
    lesson: { slug: 'foundations', lesson: 4 },
    checks: [
      { code: 'const ids: number[] = [];\n[1, 2, 3].forEach((n) => ids.push(n));', shows: 'the callback is accepted' },
      { code: 'function f(): void {\n  return 1;\n}', errors: [2322], shows: 'a declared void function cannot return a value' },
    ],
  },
  {
    id: 'm01-q06',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['strictNullChecks', 'non-null assertion', 'DOM'],
    prompt: 'This crashes on pages without a `#total` element: "Cannot set properties of null". What is the best fix?',
    code: `declare const sum: number;
const el = document.querySelector("#total")!;
el.textContent = String(sum);`,
    options: [
      'Keep the `!`; it is the standard way to tell TypeScript the element exists.',
      'Replace `!` with `as HTMLElement`.',
      'Remove the `!` and handle null explicitly (return early, or throw an error that names the missing element).',
      'Turn off strictNullChecks for this file.',
    ],
    answer: 2,
    explain: [
      'The `!` only silences the compiler; it is exactly why the crash was not caught.',
      'An assertion is the same promise with another spelling: no check happens at run time.',
      'Right. Without the `!`, the compiler reports that el is possibly null and makes you decide what a missing element means.',
      'That hides every null bug in the file, not just this one.',
    ],
    lesson: { slug: 'foundations', lesson: 6 },
    checks: [
      { code: 'declare const sum: number;\nconst el = document.querySelector("#total");\nel.textContent = String(sum);', errors: [18047], shows: 'without ! the compiler reports the missing null check' },
      {
        code: 'declare const sum: number;\nconst el = document.querySelector("#total");\nif (!el) throw new Error("Missing #total element");\nel.textContent = String(sum);',
        shows: 'an explicit check compiles',
      },
    ],
  },
  {
    id: 'm01-q07',
    module: 1,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['tsconfig', 'noUncheckedIndexedAccess'],
    prompt: 'With `"strict": true` this compiles, then crashes because there is no score for bob. Which setting makes the compiler catch it?',
    code: `const scores: Record<string, number> = { ann: 3 };
const bob = scores["bob"];
console.log(bob.toFixed(1));`,
    options: ['strictNullChecks', 'noImplicitAny', 'exactOptionalPropertyTypes', 'noUncheckedIndexedAccess'],
    answer: 3,
    explain: [
      'strictNullChecks is already on with strict; an index into a Record is still typed as number.',
      'noImplicitAny is on with strict and there is no implicit any here.',
      'exactOptionalPropertyTypes is about `prop?:` versus `prop: T | undefined`, not index reads.',
      'Right. noUncheckedIndexedAccess is not part of strict. It adds undefined to index reads, so bob is `number | undefined` and `.toFixed` needs a check.',
    ],
    lesson: { slug: 'foundations', lesson: 2 },
    checks: [
      { code: 'const scores: Record<string, number> = { ann: 3 };\nconst bob = scores["bob"];\ntype _ = Expect<Equal<typeof bob, number>>;\nconsole.log(bob.toFixed(1));', shows: 'strict alone types bob as number' },
      {
        code: 'const scores: Record<string, number> = { ann: 3 };\nconst bob = scores["bob"];\nconsole.log(bob.toFixed(1));',
        options: { noUncheckedIndexedAccess: true },
        errors: [18048],
        shows: 'noUncheckedIndexedAccess reports it',
      },
    ],
  },
  {
    id: 'm01-q08',
    module: 1,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['inference', 'as const', 'literal types'],
    prompt: 'What is `Role`?',
    code: `const roles = ["admin", "user"];
type Role = (typeof roles)[number];`,
    options: ['`"admin" | "user"`', '`string`', '`readonly ["admin", "user"]`', '`never`'],
    answer: 1,
    explain: [
      'That is what you get with `as const`: without it the array is a mutable string[].',
      'Right. A mutable array literal is inferred as string[], so its element type is string. Write `const roles = ["admin", "user"] as const;` to keep the literals.',
      'That is typeof roles with as const, not its element type.',
      'Indexing an array type with number gives its element type, never nothing.',
    ],
    lesson: { slug: 'foundations', lesson: 5 },
    checks: [
      { code: 'const roles = ["admin", "user"];\ntype Role = (typeof roles)[number];\ntype _ = Expect<Equal<Role, string>>;', shows: 'Role is string' },
      { code: 'const roles = ["admin", "user"] as const;\ntype Role = (typeof roles)[number];\ntype _ = Expect<Equal<Role, "admin" | "user">>;', shows: 'with as const it is the union' },
    ],
  },
  {
    id: 'm01-q09',
    module: 1,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['inference', 'return types', 'API design'],
    prompt: 'A teammate added a branch that returns `"free"` to an exported function in a shared package; its inferred return type quietly changed from `number` to `"free" | 10`. Consumers in other packages broke far from the change. What practice would have stopped it at the source?',
    options: [
      'Annotate return types on exported functions, so a change in what the body returns is a compile error inside the function.',
      'Always let return types be inferred; inference is more precise.',
      'Return `any` from public functions so consumers are never broken.',
      'Cast the result with `as number` at every call site.',
    ],
    answer: 0,
    explain: [
      'Right. An explicit return type is a contract. The new string branch fails right where it was written, and the package\'s API cannot change by accident.',
      'Inference is fine for local code; for a public API it lets the contract drift with the implementation, which is what happened.',
      'any removes the checks consumers rely on; breakage moves to run time.',
      'Casts hide the change and are wrong as soon as a string comes back.',
    ],
    lesson: { slug: 'foundations', lesson: 5 },
    checks: [
      { code: 'export function price(code: string): number {\n  if (code === "") return "free";\n  return 10;\n}', errors: [2322], shows: 'with a declared return type, the bad branch fails in the function' },
      {
        code: 'export function price(code: string) {\n  if (code === "") return "free";\n  return 10;\n}\ntype _ = Expect<Equal<ReturnType<typeof price>, "free" | 10>>;',
        shows: 'inferred, the return type silently becomes a union',
      },
      {
        code: 'export function price(code: string) {\n  return 10;\n}\ntype _ = Expect<Equal<ReturnType<typeof price>, number>>;',
        shows: 'before the new branch, the inferred return type was number',
      },
    ],
  },
  {
    id: 'm01-q10',
    module: 1,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['tsconfig', 'exactOptionalPropertyTypes', 'optional properties'],
    prompt: 'Your PATCH API treats a missing `theme` as "leave unchanged" and `theme: undefined` as a bug. The code below compiles under `strict`. Which setting makes the compiler enforce that `theme?:` means "may be absent", not "may be undefined"?',
    code: `interface Settings { theme?: "dark" | "light" }
const patch: Settings = { theme: undefined };`,
    options: ['strictNullChecks', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'strictPropertyInitialization'],
    answer: 2,
    explain: [
      'strictNullChecks is on with strict, and it still lets an optional property hold undefined.',
      'That setting adds undefined to index reads; it does not change optional properties.',
      'Right. With exactOptionalPropertyTypes, `theme?: T` means the key may be missing; to allow an explicit undefined you must write `theme?: T | undefined`. It is not part of strict, because it is stricter than most code needs.',
      'strictPropertyInitialization checks class fields are set in the constructor.',
    ],
    lesson: { slug: 'foundations', lesson: 6 },
    checks: [
      {
        code: 'interface Settings { theme?: "dark" | "light" }\nconst patch: Settings = { theme: undefined };',
        options: { exactOptionalPropertyTypes: true },
        errors: [2375],
        shows: 'exactOptionalPropertyTypes rejects an explicit undefined',
      },
      {
        code: 'interface Settings { theme?: "dark" | "light" }\nconst patch: Settings = {};',
        options: { exactOptionalPropertyTypes: true },
        shows: 'a missing key is still fine',
      },
    ],
  },
];
