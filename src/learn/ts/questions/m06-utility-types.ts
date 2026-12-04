// Senior Interview Challenge, Module 6: Utility types. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'utility-types';

export const UTILITY_TYPES_QUESTIONS: Question[] = [
  {
    id: 'm06-q01',
    module: 6,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['Omit', 'unions', 'distributive'],
    prompt: 'You remove `id` from a discriminated union with Omit. What is `NoId`?',
    code: `type Shape =
  | { kind: "circle"; radius: number; id: string }
  | { kind: "square"; side: number; id: string };
type NoId = Omit<Shape, "id">;`,
    options: [
      '`{ kind: "circle"; radius: number } | { kind: "square"; side: number }`',
      '`{ kind: "circle" | "square" }`: Omit is not distributive, so it works on the keys common to all members and radius and side are lost.',
      '`never`',
      '`Shape`',
    ],
    answer: 1,
    explain: [
      'That is what a distributive Omit gives: `T extends unknown ? Omit<T, K> : never`.',
      'Right. keyof a union is only the shared keys (kind, id). Omit picks from those, so the members collapse into one object and the discriminated union is gone. Use a distributive helper for unions.',
      'kind is still there, so it is not empty.',
      'id is removed; the type changes.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'type Shape =\n  | { kind: "circle"; radius: number; id: string }\n  | { kind: "square"; side: number; id: string };\ntype NoId = Omit<Shape, "id">;\ntype _ = Expect<Equal<keyof NoId, "kind">>;',
        shows: 'only kind is left',
      },
      {
        code: 'type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;\ntype Shape =\n  | { kind: "circle"; radius: number; id: string }\n  | { kind: "square"; side: number; id: string };\ntype NoId = DistributiveOmit<Shape, "id">;\nconst c: NoId = { kind: "circle", radius: 1 };',
        shows: 'a distributive Omit keeps the union',
      },
    ],
  },
  {
    id: 'm06-q02',
    module: 6,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['Partial', 'nested objects'],
    prompt: 'A settings update sends only the new theme colour, and the compiler rejects it. Why?',
    code: `type Settings = { theme: { color: string; font: string }; lang: string };
declare function update(patch: Partial<Settings>): void;
update({ theme: { color: "red" } });`,
    codeErrors: [2741],
    options: [
      'Partial does not work on nested types at all.',
      'theme must be listed first.',
      'Partial is shallow: theme itself is optional, but if you pass it, it must be a complete `{ color; font }`. Use a deep partial type or a separate patch type for nested objects.',
      'Partial makes every property `undefined`, not optional.',
    ],
    answer: 2,
    explain: [
      'It works on the top level of nested types.',
      'Property order never matters.',
      'Right. Partial<Settings> is `{ theme?: { color: string; font: string }; lang?: string }`. The inner object keeps its required properties.',
      'Partial adds `?`; the values keep their types.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };\ntype Settings = { theme: { color: string; font: string }; lang: string };\ndeclare function update(patch: DeepPartial<Settings>): void;\nupdate({ theme: { color: "red" } });',
        shows: 'a deep partial accepts it',
      },
    ],
  },
  {
    id: 'm06-q03',
    module: 6,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['Pick', 'Omit'],
    prompt: 'You derive a public profile type and want a misspelled key to be a compile error. Which utility gives that?',
    options: ['Omit', 'Exclude', 'Partial', 'Pick'],
    answer: 3,
    explain: [
      'Omit\'s keys are `PropertyKey`, so `Omit<User, "pasword">` silently removes nothing.',
      'Exclude works on unions, not object keys.',
      'Partial takes no keys.',
      'Right. Pick constrains its keys to `keyof T`, so a typo is reported. Prefer listing what you show (Pick) over listing what you hide (Omit) for public types.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'type User = { name: string; password: string };\ntype P = Pick<User, "nmae">;', errors: [2344], shows: 'Pick rejects a typo' },
      { code: 'type User = { name: string; password: string };\ntype P = Omit<User, "pasword">;\ntype _ = Expect<Equal<keyof P, "name" | "password">>;', shows: 'Omit with a typo removes nothing' },
    ],
  },
  {
    id: 'm06-q04',
    module: 6,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['ReturnType', 'overloads'],
    prompt: 'What is `R`?',
    code: `function format(x: string): string;
function format(x: number): number;
function format(x: string | number) {
  return x;
}
type R = ReturnType<typeof format>;`,
    options: ['`string | number`', '`string`', '`number`', '`never`'],
    answer: 2,
    explain: [
      'Utility types do not combine overloads into a union.',
      'That is the first overload\'s return type.',
      'Right. Conditional types like ReturnType and Parameters infer from the last overload only. With overloads, extract the type you need explicitly instead.',
      'An overload set is a valid function type.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'function format(x: string): string;\nfunction format(x: number): number;\nfunction format(x: string | number) {\n  return x;\n}\ntype R = ReturnType<typeof format>;\ntype _ = Expect<Equal<R, number>>;',
        shows: 'the last overload wins',
      },
    ],
  },
  {
    id: 'm06-q05',
    module: 6,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Awaited', 'ReturnType', 'async'],
    prompt: 'You need the type of the user an async loader resolves to. Which type is it?',
    code: `async function loadUser(id: number) {
  return { id, name: "Ada" };
}`,
    options: [
      '`ReturnType<typeof loadUser>`',
      '`Awaited<ReturnType<typeof loadUser>>`',
      '`Parameters<typeof loadUser>[0]`',
      '`typeof loadUser`',
    ],
    answer: 1,
    explain: [
      'That is the Promise, not the user.',
      'Right. ReturnType gives `Promise<{ id: number; name: string }>`; Awaited unwraps it (recursively, also through nested promises and thenables).',
      'That is the id parameter\'s type.',
      'That is the function\'s own type.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'async function loadUser(id: number) {\n  return { id, name: "Ada" };\n}\ntype U = Awaited<ReturnType<typeof loadUser>>;\ntype _ = Expect<Equal<U, { id: number; name: string }>>;',
        shows: 'Awaited unwraps the promise',
      },
    ],
  },
  {
    id: 'm06-q06',
    module: 6,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Exclude', 'Extract', 'object unions'],
    prompt: 'What is `Squares`?',
    code: `type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };
type Squares = Exclude<Shape, { kind: "circle" }>;`,
    options: ['`never`', '`Shape`', '`{ kind: "square"; side: number }`', '`{ radius: number }`'],
    answer: 2,
    explain: [
      'Only the circle member is removed.',
      'The circle member fits `{ kind: "circle" }`, so it is removed.',
      'Right. Exclude removes every union member assignable to the second type; the circle member is, the square is not. Extract<Shape, { kind: "circle" }> would keep only the circle.',
      'Exclude keeps or removes whole members; it does not edit them.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };\ntype Squares = Exclude<Shape, { kind: "circle" }>;\ntype _ = Expect<Equal<Squares, { kind: "square"; side: number }>>;',
        shows: 'Exclude removes matching members',
      },
    ],
  },
  {
    id: 'm06-q07',
    module: 6,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Readonly', 'Object.freeze', 'run time'],
    prompt: 'What does this do?',
    code: `const settings = Object.freeze({ name: "app", limits: { max: 1 } });
settings.limits.max = 2;
console.log(settings.limits.max);`,
    options: [
      'It does not compile: settings is frozen.',
      'It compiles and prints 1: the assignment is ignored.',
      'It compiles and throws at run time.',
      'It compiles and prints 2: Object.freeze returns `Readonly<T>`, which is shallow, and freezing at run time is shallow too.',
    ],
    answer: 3,
    explain: [
      'Only top-level properties are readonly; `settings.name = "x"` would be the error.',
      'The inner object is not frozen, so the assignment works.',
      'Nothing throws: the inner object is an ordinary object.',
      'Right. Both the type (Readonly) and the run-time behaviour of Object.freeze stop at the first level. Deep immutability needs a deep-readonly type and a deep freeze.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'const settings = Object.freeze({ name: "app", limits: { max: 1 } });\nsettings.limits.max = 2;\nconsole.log(settings.limits.max);',
        output: '2',
        shows: 'freeze is shallow, in types and at run time',
      },
      { code: 'const settings = Object.freeze({ name: "app" });\nsettings.name = "x";', errors: [2540], shows: 'the top level is readonly' },
    ],
  },
  {
    id: 'm06-q08',
    module: 6,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['InstanceType', 'abstract classes', 'constructor types'],
    prompt: 'A factory takes a class and makes an object. Why can the abstract Base not be passed?',
    code: `abstract class Base { abstract run(): void }
function make<T>(cls: new () => T): T {
  return new cls();
}
make(Base);`,
    codeErrors: [2345],
    options: [
      'make must be async.',
      '`new () => T` promises the class can be constructed, and an abstract class cannot; only concrete subclasses fit.',
      'Classes cannot be passed as values.',
      'T cannot be inferred from a class.',
    ],
    answer: 1,
    explain: [
      'Async is unrelated to constructors.',
      'Right. An abstract class has the type `abstract new () => Base`, which is not assignable to a constructible type. Pass a concrete subclass, or accept `abstract new () => T` only where you do not call new.',
      'Classes are values (constructor functions).',
      'T is inferred from the instance type of the class passed.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      {
        code: 'abstract class Base { abstract run(): void }\nclass Job extends Base { run() {} }\nfunction make<T>(cls: new () => T): T {\n  return new cls();\n}\nconst j = make(Job);\ntype _ = Expect<Equal<typeof j, Job>>;',
        shows: 'a concrete subclass fits',
      },
    ],
  },
  {
    id: 'm06-q09',
    module: 6,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['Extract', 'template literal types'],
    prompt: 'What is `UserEvents`?',
    code: `type Events = "user:login" | "user:logout" | "cart:add";
type UserEvents = Extract<Events, \`user:\${string}\`>;`,
    options: ['`"user:login" | "user:logout"`', '`string`', '`never`', '`Events`'],
    answer: 0,
    explain: [
      'Right. Each member is kept if it matches the template literal pattern; "cart:add" does not.',
      'Extract only keeps existing members; it does not widen them.',
      'Two members match the pattern, so the result is not empty.',
      '"cart:add" is removed.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'type Events = "user:login" | "user:logout" | "cart:add";\ntype UserEvents = Extract<Events, `user:${string}`>;\ntype _ = Expect<Equal<UserEvents, "user:login" | "user:logout">>;',
        shows: 'Extract by a pattern',
      },
    ],
  },
  {
    id: 'm06-q10',
    module: 6,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['Parameters', 'ReturnType', 'higher-order functions'],
    prompt: 'You write `withRetry(fn)`, which returns a function with exactly the same parameters and result as fn. Which signature keeps both for callers?',
    options: [
      '`function withRetry(fn: Function): Function`',
      '`function withRetry(fn: (...args: any[]) => any): (...args: any[]) => any`',
      '`function withRetry<A extends unknown[], R>(fn: (...args: A) => Promise<R>): (...args: A) => Promise<R>`',
      '`function withRetry<F>(fn: F): F`',
    ],
    answer: 2,
    explain: [
      'Function loses every parameter and return type.',
      'any in and any out loses the types too.',
      'Right. Capturing the parameter tuple (A) and the result (R) as type parameters keeps the exact signature, and the body can still call fn because its shape is known.',
      'An unconstrained F cannot even be called inside withRetry.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'function withRetry<A extends unknown[], R>(fn: (...args: A) => Promise<R>): (...args: A) => Promise<R> {\n  return async (...args) => {\n    try {\n      return await fn(...args);\n    } catch {\n      return fn(...args);\n    }\n  };\n}\ndeclare function load(id: number, full: boolean): Promise<string>;\nconst safeLoad = withRetry(load);\ntype _ = Expect<Equal<Parameters<typeof safeLoad>, [id: number, full: boolean]>>;',
        shows: 'parameters and result are kept',
      },
      { code: 'function withRetry<F>(fn: F): F {\n  fn();\n  return fn;\n}', errors: [2349], shows: 'an unconstrained F cannot be called' },
    ],
  },
];
