// Senior Interview Challenge, Module 5: Generics. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'generics';

export const GENERICS_QUESTIONS: Question[] = [
  {
    id: 'm05-q01',
    module: 5,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['inference', 'constraints'],
    prompt: 'Both arguments have a length, so why does this call fail?',
    code: `function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
longest("ab", [1, 2, 3]);`,
    codeErrors: [2345],
    options: [
      'Strings do not satisfy `{ length: number }`.',
      'Both parameters share one T. Inference picks T from the first argument (the literal "ab"), and an array is not assignable to it.',
      'Generic functions cannot take literals.',
      'The constraint must be written with an interface.',
    ],
    answer: 1,
    explain: [
      'Strings have a numeric length; "ab" alone is accepted.',
      'Right. One type parameter means "the same type twice". There is no common type that is both a string and an array, so the second argument fails. Use two type parameters if mixed kinds are intended.',
      'Literals are fine as arguments.',
      'Constraints can be any type.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'function longest<A extends { length: number }, B extends { length: number }>(a: A, b: B): A | B {\n  return a.length >= b.length ? a : b;\n}\nlongest("ab", [1, 2, 3]);',
        shows: 'two type parameters allow mixed kinds',
      },
    ],
  },
  {
    id: 'm05-q02',
    module: 5,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['type arguments', 'partial inference'],
    prompt: 'You want to fix the response type and let the second type parameter be inferred. Why does this call fail?',
    code: `function request<Res, Body>(url: string, body: Body): Promise<Res> {
  return fetch(url, { method: "POST", body: JSON.stringify(body) }).then((r) => r.json());
}
request<{ ok: boolean }>("/save", { name: "Ada" });`,
    codeErrors: [2558],
    options: [
      'TypeScript has no partial type-argument inference: give all type arguments or none. A default (`Body = unknown`) or splitting the function is the usual fix.',
      'Type arguments must come after the value arguments.',
      'Promise<Res> needs a constraint on Res.',
      'fetch cannot be used inside a generic function.',
    ],
    answer: 0,
    explain: [
      'Right. When you write type arguments, TypeScript stops inferring the rest. With a default, `request<{ ok: boolean }>(...)` compiles (Body then uses its default), or curry it: `request<Res>()(url, body)`.',
      'Type arguments always go between the name and the brackets.',
      'Unconstrained type parameters are fine.',
      'fetch works anywhere; the error is about the call.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'function request<Res, Body = unknown>(url: string, body: Body): Promise<Res> {\n  return fetch(url, { method: "POST", body: JSON.stringify(body) }).then((r) => r.json());\n}\nrequest<{ ok: boolean }>("/save", { name: "Ada" });',
        shows: 'a default lets the call give only the first type argument',
      },
    ],
  },
  {
    id: 'm05-q03',
    module: 5,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['keyof', 'index signatures'],
    prompt: 'What is `Key`?',
    code: `type Dict = { [key: string]: boolean };
type Key = keyof Dict;`,
    options: ['`string`', '`never`', '`string | number`', '`"key"`'],
    answer: 2,
    explain: [
      'It looks like string, but JavaScript converts number keys to strings, so obj[1] is also valid on a string index signature.',
      'An index signature has keys, just not literal ones.',
      'Right. keyof a string index signature is `string | number`, because numeric keys are allowed too. Use `Extract<keyof Dict, string>` (or `keyof Dict & string`) when you need strings only.',
      '"key" is only the parameter\'s name in the signature.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [{ code: 'type Dict = { [key: string]: boolean };\ntype Key = keyof Dict;\ntype _ = Expect<Equal<Key, string | number>>;', shows: 'keyof a string index signature' }],
  },
  {
    id: 'm05-q04',
    module: 5,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['constraints', 'assignability'],
    prompt: 'The returned object has an id, which is all the constraint asks for. Why is it rejected?',
    code: `function withId<T extends { id: number }>(obj: T): T {
  return { id: obj.id };
}`,
    codeErrors: [2322],
    options: [
      'Object literals cannot be returned from generic functions.',
      'id must be readonly.',
      'The constraint should be `T super { id: number }`.',
      'T may be a bigger type (a User with name and email); `{ id }` fits the constraint but is not that T. Return obj itself, or change the return type.',
    ],
    answer: 3,
    explain: [
      'Literals are fine when they match the return type.',
      'readonly would not make `{ id }` a T.',
      'TypeScript has no super constraints.',
      'Right. "T extends X" means T is some subtype of X chosen by the caller. A caller passing a User expects a User back, with all its fields.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      { code: 'function withId<T extends { id: number }>(obj: T): T {\n  return obj;\n}', shows: 'returning the caller\'s object compiles' },
      { code: 'function withId<T extends { id: number }>(obj: T): { id: number } {\n  return { id: obj.id };\n}', shows: 'or promise only what you return' },
    ],
  },
  {
    id: 'm05-q05',
    module: 5,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['generics', 'unknown', 'API design'],
    prompt: 'Which signature is best for a logging helper that accepts anything and returns nothing?',
    options: [
      '`function log<T>(value: T): void`',
      '`function log(value: any): void`',
      '`function log(value: unknown): void`',
      '`function log<T extends object>(value: T): void`',
    ],
    answer: 2,
    explain: [
      'T appears only once, so it connects nothing; it is noise, and lint rules (no-unnecessary-type-parameters) flag it.',
      'any switches off checking inside the function.',
      'Right. unknown accepts every value and keeps the body safe. Use a type parameter only when it links two places, such as a parameter and the return type.',
      'That rejects strings and numbers for no reason.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'function log(value: unknown): void {\n  console.log(value);\n}\nlog(1);\nlog("a");\nlog(null);', shows: 'unknown accepts every value' },
      { code: 'function log<T extends object>(value: T): void {}\nlog("a");', errors: [2345], shows: 'an object constraint rejects strings' },
    ],
  },
  {
    id: 'm05-q06',
    module: 5,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['indexed access types'],
    prompt: 'What is `T`?',
    code: `type User = { id: number; name: string; active: boolean };
type T = User["id" | "name"];`,
    options: ['`number | string`', '`{ id: number; name: string }`', '`"id" | "name"`', '`never`'],
    answer: 0,
    explain: [
      'Right. Indexing with a union gives the union of the property types. Pick<User, "id" | "name"> would give the object.',
      'That is Pick, not indexed access.',
      'Those are the keys used to index, not the result.',
      'Both keys exist, so the result is not empty.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [{ code: 'type User = { id: number; name: string; active: boolean };\ntype T = User["id" | "name"];\ntype _ = Expect<Equal<T, number | string>>;', shows: 'indexing with a union' }],
  },
  {
    id: 'm05-q07',
    module: 5,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['generic classes', 'any', 'inference'],
    prompt: 'A cache is created with `new Map()` and later reads go wrong without any compile error. What is the type of `cache`?',
    code: `const cache = new Map();
cache.set("u1", { name: "Ada" });
const n: number = cache.get("u1");`,
    options: ['`Map<string, { name: string }>`', '`Map<unknown, unknown>`', '`Map<never, never>`', '`Map<any, any>`'],
    answer: 3,
    explain: [
      'Later calls to set do not change a variable\'s type.',
      'The type parameters fall back to their defaults, which for Map are any.',
      'never would make set impossible.',
      'Right. With no type arguments and nothing to infer from, Map\'s parameters become any, so every read is unchecked (the last line compiles). Write `new Map<string, User>()`.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'const cache = new Map();\ntype _ = Expect<Equal<typeof cache, Map<any, any>>>;\nconst n: number = cache.get("u1");', shows: 'an untyped Map is Map<any, any>' },
      { code: 'const cache = new Map<string, { name: string }>();\nconst n: number = cache.get("u1");', errors: [2322], shows: 'a typed Map catches the wrong read' },
    ],
  },
  {
    id: 'm05-q08',
    module: 5,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['keyof', 'constraints'],
    prompt: 'The key comes from a variable. Why does the call fail, and what is the right fix?',
    code: `function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { id: 1, name: "Ada" };
const field: string = "name";
get(user, field);`,
    codeErrors: [2345],
    options: [
      'Type the variable as a key of the object (`const field: keyof typeof user = "name"`), so only real keys can be passed.',
      'Use `field as any`.',
      'Change K to `extends string`.',
      'Make user a const assertion.',
    ],
    answer: 0,
    explain: [
      'Right. `string` could be any text, including keys user does not have. Typing the variable with keyof keeps the check and still allows choosing the key at run time.',
      'any removes the protection the generic signature gives.',
      'Then obj[key] is no longer known to be valid, and the result loses its type.',
      'as const on user does not change the type of field.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'function get<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\nconst user = { id: 1, name: "Ada" };\nconst field: keyof typeof user = "name";\nconst v = get(user, field);\ntype _ = Expect<Equal<typeof v, string>>;',
        shows: 'a keyof-typed variable is accepted',
      },
    ],
  },
  {
    id: 'm05-q09',
    module: 5,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['intersections', 'generics'],
    prompt: 'What is the type of `m.x`?',
    code: `function merge<A extends object, B extends object>(a: A, b: B): A & B {
  return { ...a, ...b };
}
const m = merge({ x: 1 }, { x: "one" });`,
    options: ['`string`', '`number`', '`string | number`', '`never`'],
    answer: 3,
    explain: [
      'At run time the spread keeps the second x ("one"), but the declared type says A & B.',
      'The first x is a number, but B says string.',
      'An intersection does not make a union of the property types.',
      'Right. A & B makes x `number & string`, which is never: the declared type disagrees with what the spread really does. A more honest return type is `Omit<A, keyof B> & B`.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      {
        code: 'function merge<A extends object, B extends object>(a: A, b: B): A & B {\n  return { ...a, ...b };\n}\nconst m = merge({ x: 1 }, { x: "one" });\ntype _ = Expect<Equal<typeof m.x, never>>;',
        shows: 'x is never',
      },
    ],
  },
  {
    id: 'm05-q10',
    module: 5,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['generics', 'unions', 'overloads'],
    prompt: '`normalize` accepts a string or a number and returns the same kind it was given. Which signature keeps that relationship for callers?',
    options: [
      '`function normalize(x: string | number): string | number`',
      '`function normalize<T extends string | number>(x: T): T`',
      '`function normalize(x: any): any`',
      '`function normalize(x: unknown): unknown`',
    ],
    answer: 1,
    explain: [
      'A union in and a union out loses the link: a caller passing a string gets `string | number` back.',
      'Right. A constrained type parameter connects input and output: `normalize("a")` returns the type of what was passed. (Overloads can do it too, with more code.)',
      'any loses every check.',
      'unknown out forces every caller to narrow again.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'declare function normalize<T extends string | number>(x: T): T;\nconst s = normalize("a" as string);\ntype _ = Expect<Equal<typeof s, string>>;',
        shows: 'the generic keeps the kind',
      },
      {
        code: 'declare function normalize(x: string | number): string | number;\nconst s = normalize("a" as string);\ntype _ = Expect<Equal<typeof s, string | number>>;',
        shows: 'the union loses it',
      },
    ],
  },
];
