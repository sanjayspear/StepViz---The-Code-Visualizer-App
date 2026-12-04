// Senior Interview Challenge, Module 2: Functions and objects. Content only; every snippet and check
// is compiled by tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'functions-and-objects';

export const FUNCTIONS_OBJECTS_QUESTIONS: Question[] = [
  {
    id: 'm02-q01',
    module: 2,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['excess property checks', 'object literals'],
    prompt: 'Line 3 compiles but line 4 does not, although both objects have the same properties. Why?',
    code: `type Point = { x: number; y: number };
const extra = { x: 1, y: 2, z: 3 };
const a: Point = extra;
const b: Point = { x: 1, y: 2, z: 3 };`,
    codeErrors: [2353],
    options: [
      'Excess property checks apply only to fresh object literals; a variable is checked structurally, where extra properties are allowed.',
      'extra is inferred as any, so line 3 is not checked.',
      'Line 3 is an error too, but only the first error per file is reported.',
      'z is ignored on line 3 because extra is a const.',
    ],
    answer: 0,
    explain: [
      'Right. A fresh literal with an unknown property is probably a typo, so TypeScript flags it. A value from a variable is checked by shape only, and having more properties than needed is fine.',
      'extra is inferred as { x: number; y: number; z: number }, not any.',
      'The compiler reports every error; line 3 has none.',
      'const changes nothing here; it is the freshness of the literal that matters.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      { code: 'type Point = { x: number; y: number };\nconst extra = { x: 1, y: 2, z: 3 };\nconst a: Point = extra;', shows: 'a non-fresh object with extra properties is accepted' },
      { code: 'type Point = { x: number; y: number };\nconst b: Point = { x: 1, y: 2, z: 3 };', errors: [2353], shows: 'a fresh literal with an extra property is rejected' },
    ],
  },
  {
    id: 'm02-q02',
    module: 2,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['readonly', 'arrays'],
    prompt: 'A teammate marked `hosts` readonly to stop code from changing the list, yet `addHost` still mutates it. What is the right fix?',
    code: `type Config = { readonly hosts: string[] };

function addHost(config: Config, host: string): void {
  config.hosts.push(host);
}`,
    options: [
      'Use `Object.freeze` inside addHost.',
      'Make the parameter `Readonly<Config>`.',
      'Type the list itself as `readonly string[]`: readonly on the property is shallow and only stops reassigning hosts.',
      'Make hosts a private field.',
    ],
    answer: 2,
    explain: [
      'freezing at run time inside the function that wants to mutate is backwards; the type should forbid the mutation everywhere.',
      'Readonly<Config> is the same as the existing readonly property: still shallow.',
      'Right. `readonly hosts` stops `config.hosts = [...]`, but the array is still mutable. `readonly string[]` (ReadonlyArray) removes push, splice and the other mutating methods.',
      'private is for class members and would not stop the array from changing either.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      { code: 'type Config = { readonly hosts: string[] };\ndeclare const c: Readonly<Config>;\nc.hosts.push("x");', shows: 'readonly on the property (or Readonly<>) still allows push' },
      { code: 'type Config = { readonly hosts: readonly string[] };\ndeclare const c: Config;\nc.hosts.push("x");', errors: [2339], shows: 'a readonly array has no push' },
    ],
  },
  {
    id: 'm02-q03',
    module: 2,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['interface vs type', 'declaration merging', 'library design'],
    prompt: 'Your design-system package exports a `Theme` shape. Apps must be able to add their own tokens to it (for example `brandColor`) and have them type-check everywhere. How should you export Theme?',
    options: [
      'As a type alias, so it cannot be changed by accident.',
      'As an interface, so apps can add fields through declaration merging (module augmentation).',
      'As a class, so apps can extend it.',
      'As `Record<string, string>`, so any token is accepted.',
    ],
    answer: 1,
    explain: [
      'A type alias cannot be reopened, so apps could not add tokens.',
      'Right. Interfaces with the same name merge. Apps write `declare module "your-package" { interface Theme { brandColor: string } }` and every use of Theme sees the new token. This is how styled-components and MUI themes work.',
      'A subclass is a new type; code typed with Theme would not see the added fields.',
      'A Record accepts typos and loses autocomplete for every token.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'interface Theme { primary: string }\ninterface Theme { brandColor: string }\nconst t: Theme = { primary: "#000", brandColor: "#f00" };', shows: 'interfaces merge' },
      { code: 'type Theme = { primary: string };\ntype Theme = { brandColor: string };', errors: [2300, 2300], shows: 'type aliases cannot be reopened' },
    ],
  },
  {
    id: 'm02-q04',
    module: 2,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['index signatures'],
    prompt: 'This interface for HTTP headers does not compile. What is wrong, and what is a sound fix?',
    code: `interface Headers {
  [name: string]: string;
  contentLength: number;
}`,
    codeErrors: [2411],
    options: [
      'Index signatures must come after named properties.',
      'contentLength must be optional.',
      'Interfaces cannot have index signatures; use a type alias.',
      'Every named property must fit the index signature\'s type. Widen it (`string | number`) or keep the known headers separate from a `Record<string, string>` of the rest.',
    ],
    answer: 3,
    explain: [
      'Order does not matter in an interface.',
      'An optional number still does not fit a string index signature.',
      'Interfaces can have index signatures.',
      'Right. With `[name: string]: string`, every property, named or not, must be a string. Either the index type covers contentLength, or the shape is split so the dynamic part has its own Record.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'interface Headers {\n  [name: string]: string | number;\n  contentLength: number;\n}', shows: 'a wider index type covers the named property' },
      { code: 'interface Headers {\n  contentLength: number;\n  extra: Record<string, string>;\n}\nconst h: Headers = { contentLength: 10, extra: { accept: "json" } };', shows: 'or keep the dynamic part separate' },
    ],
  },
  {
    id: 'm02-q05',
    module: 2,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['strictFunctionTypes', 'method syntax', 'variance'],
    prompt: 'With `strict` on, the first assignment compiles and the second fails. Why?',
    code: `interface A { onEvent(e: string | number): void }
interface B { onEvent: (e: string | number) => void }

const a: A = { onEvent: (e: string) => {} };
const b: B = { onEvent: (e: string) => {} };`,
    codeErrors: [2322],
    options: [
      'Interfaces A and B are not equivalent: A allows any number of parameters.',
      'Object literals are only checked for function properties.',
      'Parameters of methods (method syntax) are checked bivariantly even under strictFunctionTypes; function-typed properties are checked contravariantly.',
      'The arrow function in a is inferred as any.',
    ],
    answer: 2,
    explain: [
      'Both declare one parameter of type string | number.',
      'Both are object literals; the difference is how the member is declared.',
      'Right. strictFunctionTypes deliberately exempts method syntax (for compatibility with arrays and the DOM). Declaring callbacks as properties (`onEvent: (e) => void`) gets the stricter, safer check: a handler that only accepts strings cannot be used where numbers may arrive.',
      'The parameter is annotated as string; nothing is any.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      { code: 'interface A { onEvent(e: string | number): void }\nconst a: A = { onEvent: (e: string) => {} };', shows: 'method syntax is checked bivariantly' },
      { code: 'interface B { onEvent: (e: string | number) => void }\nconst b: B = { onEvent: (e: string) => {} };', errors: [2322], shows: 'a function property is checked contravariantly' },
    ],
  },
  {
    id: 'm02-q06',
    module: 2,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['optional parameters', 'undefined'],
    prompt: 'What is the difference between these two functions for callers?',
    code: `function f(limit?: number) {}
function g(limit: number | undefined) {}`,
    options: [
      'f can be called with no argument; g must always be passed something, even if it is undefined.',
      'None: `?` is shorthand for `| undefined`.',
      'g can be called with no argument; f cannot.',
      'f rejects an explicit undefined argument.',
    ],
    answer: 0,
    explain: [
      'Right. An optional parameter may be left out. A required parameter whose type includes undefined must still be passed, which is useful when you want callers to make an explicit choice.',
      'Inside the function both are number | undefined, but for callers they differ.',
      'It is the other way round.',
      'f(undefined) is allowed for an optional parameter.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'function f(limit?: number) {}\nf();\nf(undefined);', shows: 'f may be called with nothing or undefined' },
      { code: 'function g(limit: number | undefined) {}\ng();', errors: [2554], shows: 'g needs an argument' },
      { code: 'function g(limit: number | undefined) {}\ng(undefined);', shows: 'an explicit undefined is fine' },
    ],
  },
  {
    id: 'm02-q07',
    module: 2,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['overloads'],
    prompt: 'The overloads cover strings and numbers, yet the last call fails with "No overload matches this call". Why?',
    code: `function parse(x: string): number;
function parse(x: number): string;
function parse(x: string | number) {
  return typeof x === "string" ? Number(x) : String(x);
}

declare const input: string | number;
parse(input);`,
    codeErrors: [2769],
    options: [
      'The implementation has no return type.',
      'Overloads only work with literal arguments.',
      'declare makes input unusable at run time.',
      'Callers only see the overload signatures, tried one at a time; neither accepts `string | number`. The implementation signature is not callable from outside.',
    ],
    answer: 3,
    explain: [
      'The implementation\'s return type is inferred; that is not the problem.',
      'Variables work with overloads as long as one signature fits.',
      'declare only tells the compiler the value exists; this is a type error.',
      'Right. Add an overload for the union (`(x: string | number): string | number`) or replace the overloads with a conditional or generic signature.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'function parse(x: string): number;\nfunction parse(x: number): string;\nfunction parse(x: string | number): string | number;\nfunction parse(x: string | number) {\n  return typeof x === "string" ? Number(x) : String(x);\n}\ndeclare const input: string | number;\nparse(input);',
        shows: 'an overload for the union makes the call compile',
      },
    ],
  },
  {
    id: 'm02-q08',
    module: 2,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['callbacks', 'parameter count'],
    prompt: 'Which of these callbacks does the compiler reject?',
    code: `declare function onSave(cb: (id: number, at: Date) => void): void;`,
    options: [
      '`onSave(() => {})`',
      '`onSave((id) => {})`',
      '`onSave((id: number, at: Date, user: string) => {})`',
      '`onSave((id: number) => {})`',
    ],
    answer: 2,
    explain: [
      'A callback may ignore parameters it does not need; fewer parameters are fine.',
      'Same: ignoring at is allowed, and id is inferred as number.',
      'Right. onSave will only ever pass two arguments, so a callback that needs a third (user) could never receive it.',
      'Annotating id with the right type is fine.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      { code: 'declare function onSave(cb: (id: number, at: Date) => void): void;\nonSave(() => {});\nonSave((id) => {});\nonSave((id: number) => {});', shows: 'fewer parameters are accepted' },
      { code: 'declare function onSave(cb: (id: number, at: Date) => void): void;\nonSave((id: number, at: Date, user: string) => {});', errors: [2345], shows: 'a required extra parameter is rejected' },
    ],
  },
  {
    id: 'm02-q09',
    module: 2,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['Record', 'Map', 'index signatures'],
    prompt: 'You are building an in-memory cache keyed by strings that come from users (they could be `"constructor"` or `"__proto__"`). Which structure is best?',
    options: [
      'A plain object typed `Record<string, number>`; the type guarantees every read is a number.',
      'A `Map<string, number>`: keys are only what you set, `get` returns `number | undefined`, and prototype names are ordinary keys.',
      'An object created with `{}` and an index signature `{ [k: string]: number }`.',
      'An array of `[key, value]` tuples.',
    ],
    answer: 1,
    explain: [
      'The type says number, but `cache["constructor"]` on a plain object is the inherited Object function at run time; the type is wrong for exactly these keys.',
      'Right. Map has no inherited keys, its get is honestly typed with undefined, and it is designed for dynamic keys added and removed at run time.',
      'Same problem as A: an index signature on a plain object does not remove the prototype.',
      'Lookups would be O(n), and nothing prevents duplicate keys.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'const cache: Record<string, number> = {};\nconst n = cache["constructor"];\ntype _ = Expect<Equal<typeof n, number>>;', shows: 'the Record type claims number even for an inherited name' },
      { code: 'const cache = new Map<string, number>();\nconst n = cache.get("constructor");\ntype _ = Expect<Equal<typeof n, number | undefined>>;', shows: 'Map.get is honest about missing keys' },
    ],
  },
  {
    id: 'm02-q10',
    module: 2,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['readonly arrays', 'function parameters'],
    prompt: 'A utility `sum(nums: number[])` is called with a list from a frozen config typed `readonly number[]`, and the call fails. The function never changes the list. What is the best fix?',
    code: `function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}
declare const ports: readonly number[];
sum(ports);`,
    codeErrors: [2345],
    options: [
      'Type the parameter as `readonly number[]`: it accepts both mutable and readonly arrays, and documents that sum does not change them.',
      'Call `sum([...ports])` at every call site.',
      'Cast: `sum(ports as number[])`.',
      'Remove readonly from the config.',
    ],
    answer: 0,
    explain: [
      'Right. A mutable array can be passed where a readonly one is expected, but not the other way round. Functions that only read should ask for `readonly T[]`.',
      'It works, but every caller pays for a copy to work around a too-strict signature.',
      'The cast hides the problem and allows a future version of sum to mutate frozen data.',
      'That weakens the guarantee the config was designed to give.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'function sum(nums: readonly number[]): number {\n  return nums.reduce((a, b) => a + b, 0);\n}\ndeclare const ports: readonly number[];\ndeclare const mutable: number[];\nsum(ports);\nsum(mutable);',
        shows: 'a readonly parameter accepts both',
      },
    ],
  },
];
