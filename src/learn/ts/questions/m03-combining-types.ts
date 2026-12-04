// Senior Interview Challenge, Module 3: Combining types. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'combining-types';

export const COMBINING_TYPES_QUESTIONS: Question[] = [
  {
    id: 'm03-q01',
    module: 3,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['narrowing', 'truthiness'],
    prompt: 'Users report that an empty search box shows "no query" instead of searching for everything. The code compiles under strict. What is the bug?',
    code: `function describe(query: string | undefined): string {
  if (query) {
    return "Searching for: " + query;
  }
  return "no query";
}`,
    options: [
      'query should be typed `string | null`.',
      'The truthiness check also treats the empty string as missing; check `query !== undefined` instead.',
      'TypeScript narrows query to never in the second branch.',
      'The return type should be `string | undefined`.',
    ],
    answer: 1,
    explain: [
      'null versus undefined is not the issue; the check is.',
      'Right. `if (query)` is false for "" as well as undefined. TypeScript models this: after the check fails, query is still `string | undefined`, because "" may be there. Compare with undefined explicitly when the empty string is valid.',
      'The second branch still allows a string (the empty one), so it is not never.',
      'The function always returns a string; changing the return type would not fix the logic.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'function f(query: string | undefined) {\n  if (query) {\n    return;\n  }\n  const left = query;\n  type _ = Expect<Equal<typeof left, string | undefined>>;\n}',
        shows: 'after a failed truthiness check the empty string is still possible',
      },
      {
        code: 'function f(query: string | undefined) {\n  if (query !== undefined) {\n    return;\n  }\n  const left = query;\n  type _ = Expect<Equal<typeof left, undefined>>;\n}',
        shows: 'an explicit check leaves only undefined',
      },
    ],
  },
  {
    id: 'm03-q02',
    module: 3,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['discriminated unions', 'API design'],
    prompt: 'After `if (res.ok)`, why is `res.data` still `string | undefined` here, and how should the type be written instead?',
    code: `type Res = { ok: boolean; data?: string; error?: string };

function show(res: Res): string {
  if (res.ok) {
    return res.data ?? "";
  }
  return res.error ?? "";
}`,
    options: [
      'Because data is optional; mark it required.',
      'Because `res.ok` is a boolean, not a literal, nothing links ok to data. Model two members: `{ ok: true; data: string } | { ok: false; error: string }`.',
      'Because narrowing does not work on properties, only on variables.',
      'Because strictNullChecks is on; turn it off for API types.',
    ],
    answer: 1,
    explain: [
      'Making data required forces failures to invent data; the two states need different shapes.',
      'Right. A discriminant must be a literal type. With `ok: true` and `ok: false` on separate members, checking ok narrows the whole object, so data is a string on success and error exists on failure.',
      'Property checks do narrow, when the property is a literal discriminant.',
      'That would hide the problem everywhere, not model it.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'type Res = { ok: boolean; data?: string };\nfunction f(res: Res) {\n  if (res.ok) {\n    const d = res.data;\n    type _ = Expect<Equal<typeof d, string | undefined>>;\n  }\n}',
        shows: 'a boolean flag does not narrow',
      },
      {
        code: 'type Res = { ok: true; data: string } | { ok: false; error: string };\nfunction f(res: Res) {\n  if (res.ok) {\n    const d = res.data;\n    type _ = Expect<Equal<typeof d, string>>;\n  }\n}',
        shows: 'a literal discriminant narrows the whole object',
      },
    ],
  },
  {
    id: 'm03-q03',
    module: 3,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['intersections', 'never'],
    prompt: 'What is the type `Both`?',
    code: `type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; side: number };
type Both = Circle & Square;`,
    options: [
      '`{ kind: "circle" | "square"; radius: number; side: number }`',
      '`Circle | Square`',
      '`never`',
      '`{ radius: number; side: number }`',
    ],
    answer: 2,
    explain: [
      'kind would need to be "circle" and "square" at once, which no value can be.',
      'That is the union; & is an intersection.',
      'Right. The discriminant properties conflict ("circle" & "square" is never), and TypeScript reduces an intersection of objects with conflicting literal discriminants to never.',
      'kind does not simply disappear; the conflict makes the whole type empty.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'type Circle = { kind: "circle"; radius: number };\ntype Square = { kind: "square"; side: number };\ntype Both = Circle & Square;\ntype _ = Expect<Equal<Both, never>>;',
        shows: 'conflicting discriminants intersect to never',
      },
    ],
  },
  {
    id: 'm03-q04',
    module: 3,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['as const', 'keyof typeof', 'indexed access'],
    prompt: 'What is `Level`?',
    code: `const ROLES = { admin: 1, user: 2 } as const;
type Role = keyof typeof ROLES;
type Level = (typeof ROLES)[Role];`,
    options: ['`number`', '`"admin" | "user"`', '`readonly [1, 2]`', '`1 | 2`'],
    answer: 3,
    explain: [
      'Without as const the values would widen to number; with it they stay literal.',
      'That is Role, the keys.',
      'ROLES is an object, not a tuple.',
      'Right. as const keeps the values as literals, and indexing the object type with all its keys gives the union of its value types.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'const ROLES = { admin: 1, user: 2 } as const;\ntype Role = keyof typeof ROLES;\ntype Level = (typeof ROLES)[Role];\ntype _ = Expect<Equal<Level, 1 | 2>>;', shows: 'the values stay literal' },
      { code: 'const ROLES = { admin: 1, user: 2 };\ntype Level = (typeof ROLES)[keyof typeof ROLES];\ntype _ = Expect<Equal<Level, number>>;', shows: 'without as const they widen' },
    ],
  },
  {
    id: 'm03-q05',
    module: 3,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['type predicates', 'soundness'],
    prompt: 'A code review finds this predicate. What does the compiler do with it?',
    code: `function isString(x: unknown): x is string {
  return typeof x === "number";
}

declare const v: unknown;
if (isString(v)) {
  v.toUpperCase();
}`,
    options: [
      'It reports an error: the body does not prove `x is string`.',
      'It trusts the predicate: everything compiles, and the call crashes at run time when v is a number.',
      'It narrows v to number, following the body.',
      'It narrows v to `string & number`.',
    ],
    answer: 1,
    explain: [
      'TypeScript does not check that a predicate\'s body matches its claim.',
      'Right. A user-written type predicate is an unchecked promise. Keep predicates tiny and tested, prefer inferred predicates (TypeScript 5.5+) or a schema validator where possible.',
      'The compiler follows the declared predicate, not the body.',
      'The narrowed type is just string, from the declaration.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      {
        code: 'function isString(x: unknown): x is string {\n  return typeof x === "number";\n}\ndeclare const v: unknown;\nif (isString(v)) {\n  const s = v;\n  type _ = Expect<Equal<typeof s, string>>;\n  s.toUpperCase();\n}',
        shows: 'the false predicate compiles and narrows to string',
      },
    ],
  },
  {
    id: 'm03-q06',
    module: 3,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['in narrowing'],
    prompt: 'Which check narrows `pet` to Cat?',
    code: `type Cat = { meow(): void; name?: string };
type Dog = { bark(): void; name?: string };
declare const pet: Cat | Dog;`,
    options: ['`"meow" in pet`', '`"name" in pet`', '`pet.meow !== undefined`', '`typeof pet === "object"`'],
    answer: 0,
    explain: [
      'Right. Only Cat declares meow, so the in check narrows to Cat.',
      'Both members have name, so `"name" in pet` narrows to nothing useful.',
      'Reading meow on `Cat | Dog` is itself an error: Dog has no meow property.',
      'Both are objects; typeof cannot tell them apart.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'type Cat = { meow(): void; name?: string };\ntype Dog = { bark(): void; name?: string };\ndeclare const pet: Cat | Dog;\nif ("meow" in pet) {\n  const c = pet;\n  type _ = Expect<Equal<typeof c, Cat>>;\n}',
        shows: '"meow" in pet narrows to Cat',
      },
      {
        code: 'type Cat = { meow(): void; name?: string };\ntype Dog = { bark(): void; name?: string };\ndeclare const pet: Cat | Dog;\nif (pet.meow !== undefined) {}',
        errors: [2339],
        shows: 'reading meow on the union is an error',
      },
    ],
  },
  {
    id: 'm03-q07',
    module: 3,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['literal widening', 'return types'],
    prompt: '`move` accepts `"up" | "down"`. Why does `move(getDir())` fail, and what is the clean fix?',
    code: `declare function move(dir: "up" | "down"): void;

function getDir() {
  return "up";
}
move(getDir());`,
    codeErrors: [2345],
    options: [
      'getDir must be async.',
      'move should accept string.',
      'Call it as `move(getDir() as "up")` everywhere.',
      'Inferred return types widen literals: getDir returns string. Annotate it: `function getDir(): "up" | "down"`.',
    ],
    answer: 3,
    explain: [
      'Async would return a Promise, which is further from what move needs.',
      'Widening move gives up the check that protects every caller.',
      'An assertion at each call site hides the problem and would accept wrong values.',
      'Right. A function\'s inferred return type widens "up" to string. A declared return type keeps the literal union and checks the body too.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'function getDir() {\n  return "up";\n}\ntype _ = Expect<Equal<ReturnType<typeof getDir>, string>>;', shows: 'the inferred return type is string' },
      { code: 'declare function move(dir: "up" | "down"): void;\nfunction getDir(): "up" | "down" {\n  return "up";\n}\nmove(getDir());', shows: 'an annotated return type fixes it' },
    ],
  },
  {
    id: 'm03-q08',
    module: 3,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['narrowing', 'closures', 'TypeScript 5.4'],
    prompt: 'With TypeScript 5.4 or newer, does this compile, and what would break it?',
    code: `declare function getUser(): { name: string } | null;

function greetLater() {
  let user = getUser();
  if (user) {
    setTimeout(() => console.log(user.name));
  }
}`,
    options: [
      'No: narrowing never reaches into callbacks.',
      'Yes, but only because setTimeout is synchronous.',
      'Yes: since 5.4, narrowing is kept in closures created after the last assignment. Assigning user again later in the function would make it an error.',
      'Yes, because user is a const.',
    ],
    answer: 2,
    explain: [
      'That was true before 5.4 for let variables; 5.4 changed it.',
      'setTimeout runs the callback later; that is exactly why the compiler is careful.',
      'Right. TypeScript 5.4 preserves narrowing inside closures when the variable is not assigned after the closure is created. A later `user = null` means the callback could see null, so the narrowing is dropped.',
      'user is declared with let.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'declare function getUser(): { name: string } | null;\nfunction greetLater() {\n  let user = getUser();\n  if (user) {\n    setTimeout(() => console.log(user.name));\n  }\n}',
        shows: 'narrowing is kept when there is no later assignment',
      },
      {
        code: 'declare function getUser(): { name: string } | null;\nfunction greetLater() {\n  let user = getUser();\n  if (user) {\n    setTimeout(() => console.log(user.name));\n  }\n  user = null;\n}',
        errors: [18047],
        shows: 'a later assignment drops it',
      },
    ],
  },
  {
    id: 'm03-q09',
    module: 3,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['unions of functions'],
    prompt: 'Why can this union of functions not be called with a string?',
    code: `type Handler = ((x: string) => void) | ((x: number) => void);
declare const h: Handler;
h("a");`,
    codeErrors: [2345],
    options: [
      'Calling a union of functions needs an argument every member accepts: here `string & number`, which is never.',
      'Unions of functions cannot be called at all.',
      'h is narrowed to the number handler because it is declared second.',
      'The call needs a type argument.',
    ],
    answer: 0,
    explain: [
      'Right. You do not know which function h is, so the argument must suit all of them; the parameter types intersect. Narrow h first, or type it as one function that accepts `string | number`.',
      'They can be called when the parameter types overlap.',
      'Order in a union does not matter.',
      'The functions are not generic.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      { code: 'type Handler = ((x: string) => void) | ((x: number) => void);\ntype P = Parameters<Handler>;\ndeclare const h: Handler;\nh(undefined as never);', shows: 'only never is accepted' },
      { code: 'type Handler = (x: string | number) => void;\ndeclare const h: Handler;\nh("a");\nh(1);', shows: 'one function over the union works' },
    ],
  },
  {
    id: 'm03-q10',
    module: 3,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['filter', 'type predicates', 'TypeScript 5.5'],
    prompt: 'In TypeScript 5.5+, what is the type of `ids`?',
    code: `const ids = [1, null, 3].filter(Boolean);`,
    options: ['`number[]`', '`(number | null)[]`', '`boolean[]`', '`never[]`'],
    answer: 1,
    explain: [
      'That is what `filter((x) => x !== null)` gives; Boolean is not treated as a type predicate.',
      'Right. 5.5 infers predicates from simple checks like `x !== null`, but `Boolean` (and `x => !!x`, which also drops 0) gives no predicate, so null stays in the type.',
      'filter keeps the elements; it does not map them to booleans.',
      'Elements are kept, so the type is not empty.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'const ids = [1, null, 3].filter(Boolean);\ntype _ = Expect<Equal<typeof ids, (number | null)[]>>;', shows: 'filter(Boolean) keeps null in the type' },
      { code: 'const ids = [1, null, 3].filter((x) => x !== null);\ntype _ = Expect<Equal<typeof ids, number[]>>;', shows: 'an explicit null check is inferred as a predicate' },
    ],
  },
];
