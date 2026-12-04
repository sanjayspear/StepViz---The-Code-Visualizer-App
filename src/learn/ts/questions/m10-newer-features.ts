// Senior Interview Challenge, Module 10: Newer features. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'newer-features';
const ESNEXT = { lib: ['ESNext', 'DOM'] };

export const NEWER_FEATURES_QUESTIONS: Question[] = [
  {
    id: 'm10-q01',
    module: 10,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['decorators', 'experimentalDecorators', 'NestJS'],
    prompt: 'A NestJS service uses `constructor(@Inject(TOKEN) db)` and `emitDecoratorMetadata`. A teammate wants to drop `experimentalDecorators` "because TypeScript 5 has standard decorators". What happens?',
    options: [
      'Nothing changes: the two decorator systems are compatible.',
      'It improves performance with no other effect.',
      'Nest keeps working, but metadata is lost.',
      'It breaks the app: standard decorators have no parameter decorators and no emitDecoratorMetadata, which Nest\'s dependency injection relies on. Keep the flag until the framework moves.',
    ],
    answer: 3,
    explain: [
      'They take different arguments and run in a different order.',
      'This is a correctness change, not a performance one.',
      'Parameter decorators stop compiling entirely, so it does not even build.',
      'Right. Frameworks built on the old proposal (Nest, Angular, TypeORM) need the flag. Standard decorators are the choice for new code without such a framework.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'declare function Inject(token: string): ParameterDecorator;\nclass Service {\n  constructor(@Inject("db") db: object) {}\n}', options: { experimentalDecorators: true }, shows: 'with the flag, parameter decorators compile' },
      { code: 'declare function Inject(token: string): ParameterDecorator;\nclass Service {\n  constructor(@Inject("db") db: object) {}\n}', errors: [1206], shows: 'without it, they are an error' },
    ],
  },
  {
    id: 'm10-q02',
    module: 10,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['decorators', 'addInitializer'],
    prompt: 'A `@bound` method decorator must bind the method to each new instance. Which part of the standard decorator API runs code when an instance is created?',
    options: [
      '`context.addInitializer(fn)`: fn runs for each instance (with this set to it) during construction.',
      'The decorator\'s return value.',
      '`context.metadata`',
      '`context.access.get`',
    ],
    answer: 0,
    explain: [
      'Right. Method decorators run once per class; addInitializer registers per-instance work, such as `this[context.name] = this[context.name].bind(this)`.',
      'The return value replaces the method once, for all instances.',
      'metadata is a shared object for storing data about the class.',
      'access reads the member\'s value; it does not run at construction.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      {
        code: 'function bound<This extends object, Args extends unknown[], R>(\n  method: (this: This, ...args: Args) => R,\n  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,\n) {\n  context.addInitializer(function (this: This) {\n    const self = this as Record<PropertyKey, unknown>;\n    self[context.name] = method.bind(this);\n  });\n}\nclass Button {\n  label = "Save";\n  @bound\n  click() {\n    return this.label;\n  }\n}',
        shows: 'a typed bound decorator compiles',
      },
    ],
  },
  {
    id: 'm10-q03',
    module: 10,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['const type parameters'],
    prompt: 'What is the type of `r`?',
    code: `function routes<const T extends readonly string[]>(paths: T): T {
  return paths;
}
const r = routes(["/home", "/about"]);`,
    options: ['`string[]`', '`readonly ["/home", "/about"]`', '`("/home" | "/about")[]`', '`readonly string[]`'],
    answer: 1,
    explain: [
      'That is what a normal type parameter infers.',
      'Right. A const type parameter infers as if the caller had written as const: literal values, kept in order, as a readonly tuple.',
      'Order and length are kept, so it is a tuple, not an array of the union.',
      'The literals are kept, not widened to string.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'function routes<const T extends readonly string[]>(paths: T): T {\n  return paths;\n}\nconst r = routes(["/home", "/about"]);\ntype _ = Expect<Equal<typeof r, readonly ["/home", "/about"]>>;',
        shows: 'a readonly tuple of literals',
      },
    ],
  },
  {
    id: 'm10-q04',
    module: 10,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['using', 'resource management'],
    prompt: 'In what order are the two resources disposed when the block ends?',
    code: `function resource(name: string): Disposable {
  return { [Symbol.dispose]: () => console.log(name + " closed") };
}

function run() {
  using a = resource("a");
  using b = resource("b");
}`,
    codeOptions: ESNEXT,
    options: [
      '"a closed" then "b closed": in the order they were declared.',
      'In no fixed order.',
      '"b closed" then "a closed": in reverse order of declaration, like a stack, so b (which may depend on a) is closed first.',
      'Only b is closed; a must be closed by hand.',
    ],
    answer: 2,
    explain: [
      'Declaration order would close a while b might still use it.',
      'The order is defined by the proposal: last in, first out.',
      'Right. Explicit resource management disposes in reverse order, the same way nested try/finally blocks would.',
      'Every using declaration is disposed.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'function resource(name: string): Disposable {\n  return { [Symbol.dispose]: () => console.log(name + " closed") };\n}\nfunction run() {\n  using a = resource("a");\n  using b = resource("b");\n}',
        options: ESNEXT,
        shows: 'both declarations compile with the ESNext library',
      },
    ],
  },
  {
    id: 'm10-q05',
    module: 10,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['await using', 'AsyncDisposable'],
    prompt: 'Which value can NOT be used with `await using`?',
    code: `declare const asyncConn: AsyncDisposable;
declare const syncConn: Disposable;
declare const plain: { close(): void };
declare const nothing: null;`,
    codeOptions: ESNEXT,
    options: ['`asyncConn`', '`syncConn`', '`nothing`', '`plain`'],
    answer: 3,
    explain: [
      'An AsyncDisposable is exactly what await using is for.',
      'await using also accepts a synchronous Disposable.',
      'null and undefined are allowed and simply skipped.',
      'Right. A close() method is not part of the protocol; the object needs [Symbol.asyncDispose] or [Symbol.dispose]. Wrap it: `{ [Symbol.dispose]: () => plain.close() }`.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      {
        code: 'declare const asyncConn: AsyncDisposable;\ndeclare const syncConn: Disposable;\ndeclare const nothing: null;\nasync function f() {\n  await using a = asyncConn;\n  await using b = syncConn;\n  await using c = nothing;\n}',
        options: ESNEXT,
        shows: 'these three are accepted',
      },
      {
        code: 'declare const plain: { close(): void };\nasync function f() {\n  await using p = plain;\n}',
        options: ESNEXT,
        errors: [2851],
        shows: 'a plain object with close() is rejected',
      },
    ],
  },
  {
    id: 'm10-q06',
    module: 10,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['NoInfer', 'inference'],
    prompt: 'A state machine helper should reject an initial state that is not in the list. Without NoInfer, `machine(["idle", "running"], "stopped")` compiles. What does `NoInfer` change?',
    code: `declare function machine<S extends string>(states: S[], initial: NoInfer<S>): S;
machine(["idle", "running"], "stopped");`,
    codeErrors: [2345],
    options: [
      'It makes initial optional.',
      'S is inferred only from the states list; initial is checked against it instead of widening S to include "stopped".',
      'It turns S into string.',
      'It disables type checking for initial.',
    ],
    answer: 1,
    explain: [
      'NoInfer does not change optionality.',
      'Right. Without NoInfer both arguments are inference candidates, so S becomes "idle" | "running" | "stopped" and the mistake is accepted.',
      'S keeps the literal union from the list.',
      'It is the opposite: initial is now checked.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      { code: 'declare function machine<S extends string>(states: S[], initial: S): S;\nconst s = machine(["idle", "running"], "stopped");\ntype _ = Expect<Equal<typeof s, "idle" | "running" | "stopped">>;', shows: 'without NoInfer, the wrong value widens S' },
    ],
  },
  {
    id: 'm10-q07',
    module: 10,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['override', 'refactoring'],
    prompt: 'The base class renamed `render` to `draw`. What does the compiler say about the subclass?',
    code: `class Widget {
  draw(): string {
    return "";
  }
}
class Chart extends Widget {
  override render(): string {
    return "chart";
  }
}`,
    codeErrors: [4113],
    options: [
      'Nothing: render becomes a new method.',
      'It renames render to draw automatically.',
      'It reports a warning only with noImplicitOverride.',
      'It reports that render cannot have `override` because Widget has no render: the stale override is caught at the rename.',
    ],
    answer: 3,
    explain: [
      'Without the override keyword that would be true, and the bug would go unnoticed.',
      'The compiler never renames code.',
      'The override keyword is checked whether or not noImplicitOverride is on.',
      'Right. override turns "this replaces a base method" into a checked fact, so renames in the base class surface in every subclass.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      { code: 'class Widget {\n  draw(): string {\n    return "";\n  }\n}\nclass Chart extends Widget {\n  override draw(): string {\n    return "chart";\n  }\n}', shows: 'overriding the real method compiles' },
    ],
  },
  {
    id: 'm10-q08',
    module: 10,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['accessor', 'auto-accessors', 'decorators'],
    prompt: 'What does the `accessor` keyword declare?',
    code: `class Counter {
  accessor count = 0;
}
const c = new Counter();
c.count += 1;`,
    options: [
      'A readonly field.',
      'A static field.',
      'A getter and setter pair backed by a private storage slot; it is what accessor decorators (ClassAccessorDecoratorContext) attach to.',
      'A field that is excluded from JSON.stringify only.',
    ],
    answer: 2,
    explain: [
      'It can be written, as the last line shows.',
      'It belongs to each instance.',
      'Right. Auto-accessors (TypeScript 4.9, part of the decorators proposal) look like fields but are get/set pairs over hidden private storage, so decorators can intercept reads and writes.',
      'Being a getter, it is not an own data property, but that is a side effect, not its purpose.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      { code: 'class Counter {\n  accessor count = 0;\n}\nconst c = new Counter();\nc.count += 1;\ntype _ = Expect<Equal<typeof c.count, number>>;', shows: 'it is read and written like a field' },
    ],
  },
  {
    id: 'm10-q09',
    module: 10,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['lib', 'target', 'ES2023'],
    prompt: '`scores.toSorted()` is reported as not existing on `number[]`. What is the right fix?',
    code: `const scores = [3, 1, 2];
const sorted = scores.toSorted();`,
    codeOptions: { lib: ['ES2022'] },
    codeErrors: [2550],
    options: [
      'Add `"lib": ["ES2023"]` (or newer) to tsconfig, once the run time you target supports it (or a polyfill is added).',
      'Cast scores to any.',
      'Declare toSorted yourself on Array.',
      'Use `scores.sort()` everywhere; toSorted is not standard.',
    ],
    answer: 0,
    explain: [
      'Right. The `lib` setting decides which built-in APIs TypeScript knows about. It must match what the browsers or Node version you ship to actually provide.',
      'any hides the error and every other mistake on that value.',
      'A hand-written declaration can drift from the real API.',
      'toSorted is standard since ES2023; unlike sort, it does not change the original array.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [{ code: 'const scores = [3, 1, 2];\nconst sorted = scores.toSorted();\ntype _ = Expect<Equal<typeof sorted, number[]>>;', options: { lib: ['ES2023'] }, shows: 'with the ES2023 library it compiles' }],
  },
  {
    id: 'm10-q10',
    module: 10,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['Object.groupBy', 'ES2024', 'Partial'],
    prompt: 'Users are grouped by role with `Object.groupBy`. What is the type of `groups.admin`?',
    code: `type User = { name: string; role: "admin" | "member" };
declare const users: User[];
const groups = Object.groupBy(users, (u) => u.role);`,
    codeOptions: ESNEXT,
    options: ['`User[]`', '`User[] | undefined`', '`User`', '`Record<string, User[]>`'],
    answer: 1,
    explain: [
      'A role with no users has no key at all, so the type cannot promise an array.',
      'Right. groupBy returns `Partial<Record<K, T[]>>`: only roles that occur become keys. Handle the missing case (`groups.admin ?? []`).',
      'Each group is an array of users.',
      'That is the type of the whole result (roughly), not of one group.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'type User = { name: string; role: "admin" | "member" };\ndeclare const users: User[];\nconst groups = Object.groupBy(users, (u) => u.role);\ntype _ = Expect<Equal<typeof groups.admin, User[] | undefined>>;',
        options: ESNEXT,
        shows: 'each group may be missing',
      },
    ],
  },
];
