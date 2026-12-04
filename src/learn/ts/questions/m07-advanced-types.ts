// Senior Interview Challenge, Module 7: Advanced type system. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'advanced-type-system';

export const ADVANCED_TYPES_QUESTIONS: Question[] = [
  {
    id: 'm07-q01',
    module: 7,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['conditional types', 'distributive'],
    prompt: 'Which result does a distributive conditional type give for a union input?',
    code: `type ToArray<T> = T extends unknown ? T[] : never;
type R = ToArray<string | number>;`,
    options: ['`(string | number)[]`', '`string[] | number[]`', '`never`', '`unknown[]`'],
    answer: 1,
    explain: [
      'That needs the non-distributive form `[T] extends [unknown] ? T[] : never`.',
      'Right. Conditional types apply to each union member separately when T is a naked type parameter, then the results are joined.',
      'Every member matches `unknown`, so nothing becomes never.',
      'T itself, not unknown, ends up in the array type.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'type ToArray<T> = T extends unknown ? T[] : never;\ntype R = ToArray<string | number>;\ntype _ = Expect<Equal<R, string[] | number[]>>;', shows: 'distribution gives a union of arrays' },
    ],
  },
  {
    id: 'm07-q02',
    module: 7,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['never', 'distributive conditional types'],
    prompt: 'Why is `A` not `true`, and how do you fix IsNever?',
    code: `type IsNever<T> = T extends never ? true : false;
type A = IsNever<never>;`,
    options: [
      'never is not assignable to never.',
      'Because of a bug; use `T extends undefined` instead.',
      'IsNever<never> is false; write `T extends never ? false : true`.',
      'T is a naked type parameter, so the conditional distributes over never, an empty union, and gives never. Wrap both sides: `[T] extends [never] ? true : false`.',
    ],
    answer: 3,
    explain: [
      'never is assignable to everything, including never.',
      'undefined is a different type; that would not detect never.',
      'A is neither true nor false here; it is never.',
      'Right. Distributing over zero members produces zero results: never. The tuple wrapper turns off distribution, so the check sees never as a whole.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'type IsNever<T> = T extends never ? true : false;\ntype A = IsNever<never>;\ntype _ = Expect<Equal<A, never>>;', shows: 'the naked form gives never' },
      { code: 'type IsNever<T> = [T] extends [never] ? true : false;\ntype A = IsNever<never>;\ntype B = IsNever<string>;\ntype _1 = Expect<Equal<A, true>>;\ntype _2 = Expect<Equal<B, false>>;', shows: 'the wrapped form works' },
    ],
  },
  {
    id: 'm07-q03',
    module: 7,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['infer', 'template literal types'],
    prompt: 'A router types its parameters from the path. What is `P`?',
    code: `type Param<Path> = Path extends \`/users/:\${infer Id}\` ? Id : never;
type P = Param<"/users/:userId">;`,
    options: ['`string`', '`"/users/:userId"`', '`"userId"`', '`never`'],
    answer: 2,
    explain: [
      'infer captures the exact matched text, not just string.',
      'The prefix is matched and removed.',
      'Right. The template pattern matches the literal and infer captures the rest after "/users/:". Routers such as Express\'s types use this to give typed req.params.',
      'The path matches the pattern, so the true branch is taken.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [{ code: 'type Param<Path> = Path extends `/users/:${infer Id}` ? Id : never;\ntype P = Param<"/users/:userId">;\ntype _ = Expect<Equal<P, "userId">>;', shows: 'infer captures the parameter name' }],
  },
  {
    id: 'm07-q04',
    module: 7,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['mapped types', 'modifiers'],
    prompt: 'What does `Copy<Source>` look like?',
    code: `type Source = { readonly id: number; label?: string };
type Copy<T> = { [K in keyof T]: T[K] };
type C = Copy<Source>;`,
    options: [
      '`{ id: number; label: string | undefined }`',
      '`{ readonly id: number; label?: string }`: a mapped type over keyof T keeps readonly and optional modifiers.',
      '`{ id: number; label: string }`',
      '`Source & {}`',
    ],
    answer: 1,
    explain: [
      'Modifiers are not dropped by a homomorphic mapped type; `-readonly` and `-?` would drop them.',
      'Right. A homomorphic mapped type (`[K in keyof T]`) copies each property\'s modifiers. That is why Partial and Readonly can be written so simply.',
      'The optional modifier is kept, so label stays optional.',
      'It is a new object type, not an intersection.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'type Source = { readonly id: number; label?: string };\ntype Copy<T> = { [K in keyof T]: T[K] };\ntype C = Copy<Source>;\ntype _ = Expect<Equal<C, { readonly id: number; label?: string }>>;',
        shows: 'modifiers are kept',
      },
    ],
  },
  {
    id: 'm07-q05',
    module: 7,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['key remapping', 'mapped types'],
    prompt: 'What is `D`?',
    code: `type DataOnly<T> = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };
type User = { name: string; age: number; save(): void };
type D = DataOnly<User>;`,
    options: ['`{ save(): void }`', '`{ name: string; age: number; save: never }`', '`never`', '`{ name: string; age: number }`'],
    answer: 3,
    explain: [
      'It is the other way round: functions are the ones removed.',
      'Remapping a key to never removes the key; it does not keep it with type never.',
      'The other keys survive, so the result is not never.',
      'Right. `as never` filters keys out during mapping, here every method.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'type DataOnly<T> = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };\ntype User = { name: string; age: number; save(): void };\ntype D = DataOnly<User>;\ntype _ = Expect<Equal<D, { name: string; age: number }>>;',
        shows: 'methods are filtered out',
      },
    ],
  },
  {
    id: 'm07-q06',
    module: 7,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['satisfies', 'literal types'],
    prompt: 'What does the satisfies operator preserve here: what is the type of `theme.mode`?',
    code: `type Mode = "dark" | "light";
const theme = { mode: "dark" } satisfies Record<string, Mode>;`,
    options: ['The inferred literal type: `"dark"`', 'The declared type: `Mode`', '`string`', '`Record<string, Mode>`'],
    answer: 0,
    explain: [
      'Right. satisfies validates the value against the type but keeps the precise inferred type, guided by the context (so the literal is not widened to string).',
      'That is what an annotation (`const theme: Record<string, Mode>`) gives.',
      'The contextual type Mode keeps the literal from widening.',
      'That would again be the annotation\'s type for the whole object.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'type Mode = "dark" | "light";\nconst theme = { mode: "dark" } satisfies Record<string, Mode>;\ntype _ = Expect<Equal<typeof theme.mode, "dark">>;', shows: 'satisfies keeps the literal' },
      { code: 'type Mode = "dark" | "light";\nconst theme: Record<string, Mode> = { mode: "dark" };\ntype _ = Expect<Equal<typeof theme.mode, Mode>>;', shows: 'an annotation widens it' },
    ],
  },
  {
    id: 'm07-q07',
    module: 7,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['branded types'],
    prompt: 'Two `USD` amounts are added. What is the type of `total`, and what does that mean for the design?',
    code: `type USD = number & { readonly __brand: "USD" };
declare const a: USD;
declare const b: USD;
const total = a + b;`,
    options: [
      '`USD`: brands survive arithmetic.',
      '`never`: branded numbers cannot be added.',
      '`number`: arithmetic produces a plain number, so results must be re-branded through the one checked constructor.',
      '`USD | number`',
    ],
    answer: 2,
    explain: [
      'The brand is a type-level tag; operators return plain numbers.',
      'They can be added; the brand is just lost.',
      'Right. The + operator returns number, so the result is no longer a USD. Wrap money operations in functions (`addUsd(a, b): USD`) so every USD in the program still comes from code that guarantees it.',
      'The result is exactly number.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'type USD = number & { readonly __brand: "USD" };\ndeclare const a: USD;\ndeclare const b: USD;\nconst total = a + b;\ntype _ = Expect<Equal<typeof total, number>>;', shows: 'the sum is a plain number' },
      { code: 'type USD = number & { readonly __brand: "USD" };\ndeclare const a: USD;\nconst next: USD = a + 1;', errors: [2322], shows: 'so it is not a USD any more' },
    ],
  },
  {
    id: 'm07-q08',
    module: 7,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['variance annotations'],
    prompt: 'What happens with this variance annotation?',
    code: `interface Box<out T> {
  get: () => T;
  set: (value: T) => void;
}`,
    codeErrors: [2636],
    options: [
      'Nothing: variance annotations are only documentation.',
      'The compiler reports an error: T appears as a parameter (an input), which contradicts `out` (output only). Use `in out T` or remove the setter.',
      'It turns off strictFunctionTypes for Box.',
      'It makes Box<T> invariant.',
    ],
    answer: 1,
    explain: [
      'TypeScript checks variance annotations against how the type parameter is used.',
      'Right. A Box you can write into is not safely covariant: a Box<Dog> used as a Box<Animal> could be given a Cat. The annotation states the intent and the compiler holds you to it. (Written with method syntax, `set(value: T): void`, the parameter is checked bivariantly and no error appears, one more reason to prefer function properties.)',
      'Annotations do not change compiler flags.',
      'That is what `in out T` declares; `out` claims covariance.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'interface Box<in out T> {\n  get: () => T;\n  set: (value: T) => void;\n}', shows: 'in out (invariant) matches the usage' },
      { code: 'interface ReadBox<out T> {\n  get: () => T;\n}', shows: 'out fits a read-only box' },
      { code: 'interface MethodBox<out T> {\n  get(): T;\n  set(value: T): void;\n}', shows: 'with method syntax the parameter is bivariant, so no error' },
    ],
  },
  {
    id: 'm07-q09',
    module: 7,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['recursive types', 'mapped types'],
    prompt: 'A naive DeepReadonly is applied to a type with a method. What happens to the method?',
    code: `type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };
type Counter = { value: number; increment(): void };
type R = DeepReadonly<Counter>;
declare const c: R;
c.increment();`,
    codeErrors: [2349],
    options: [
      'Nothing: methods are left as they are.',
      'It becomes readonly but stays callable.',
      'The method is removed from R.',
      'Mapping over the function type keeps its (zero) properties but not its call signature, so `increment` is no longer callable. Stop the recursion at functions: `T[K] extends Function ? T[K] : DeepReadonly<T[K]>`.',
    ],
    answer: 3,
    explain: [
      'The mapped type is applied to every property, functions included.',
      'readonly would be fine, but the call signature is lost.',
      'The key is still there; its type changed.',
      'Right. A mapped type over a function type maps properties, and call signatures are not properties. Real-world DeepReadonly helpers special-case functions (and often arrays and maps).',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      {
        code: 'type DeepReadonly<T> = { readonly [K in keyof T]: T[K] extends Function ? T[K] : DeepReadonly<T[K]> };\ntype Counter = { value: number; increment(): void };\ndeclare const c: DeepReadonly<Counter>;\nc.increment();',
        shows: 'stopping at functions keeps the method callable',
      },
    ],
  },
  {
    id: 'm07-q10',
    module: 7,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['conditional types', 'narrowing'],
    prompt: 'The run-time check matches the conditional return type exactly. Why is the return still an error?',
    code: `function label<T extends string | number>(x: T): T extends string ? "text" : "num" {
  return typeof x === "string" ? "text" : "num";
}`,
    codeErrors: [2322, 2322],
    options: [
      'Narrowing x does not narrow the type parameter T, so the conditional return type stays unresolved inside the body. Use overloads (or an assertion in one well-tested place).',
      'Conditional types cannot be return types.',
      'The ternary should be an if statement.',
      'T must be constrained to string only.',
    ],
    answer: 0,
    explain: [
      'Right. typeof narrows the value x, but T could still be any subtype (even a union), so the compiler cannot pick a branch of the conditional. Overloads express the same contract and check cleanly.',
      'They can; calling the function gives precise results.',
      'An if statement has the same problem.',
      'Then numbers could not be passed at all.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'function label(x: string): "text";\nfunction label(x: number): "num";\nfunction label(x: string | number): "text" | "num" {\n  return typeof x === "string" ? "text" : "num";\n}\nconst t = label("a");\ntype _ = Expect<Equal<typeof t, "text">>;',
        shows: 'overloads express it and check',
      },
    ],
  },
];
