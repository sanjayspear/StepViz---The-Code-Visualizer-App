// Module 10: Newer features. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const NEWER_FEATURES: ModuleLessons = {
  slug: 'newer-features',
  interview:
    'Expect questions on standard decorators versus experimentalDecorators, const type parameters, `using`, and `NoInfer`. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Decorators',
      title: 'Decorators (the standard kind)',
      plain: [
        'A decorator is a function that wraps a class or one of its members, written with `@`: `@logged` above a method. It runs once when the class is defined and can replace the method with a new one.',
        'TypeScript 5.0 supports the standard ECMAScript decorators. They need no compiler flag. Each decorator receives the original value and a context object that says what it decorates (`ClassMethodDecoratorContext`).',
        'Typical uses: logging, timing, caching, and binding methods.',
        'The code a decorator adds runs at run time, so StepViz shows its types here rather than stepping through it.',
      ],
      comparison: {
        title: 'a gift wrapper',
        text: 'A gift wrapper takes the present and hands back a wrapped one. Same present inside, something extra around it. A decorator wraps a method the same way: same work, plus logging or timing around it.',
      },
      runs: false,
      code: `function logged<This, Args extends unknown[], R>(
  method: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  return function (this: This, ...args: Args): R {
    console.log("calling " + String(context.name));
    return method.call(this, ...args);
  };
}

class Cart {
  items: number[] = [];

  @logged
  add(price: number): number {
    this.items.push(price);
    return this.items.length;
  }
}`,
      steps: [
        {
          line: 1,
          text: 'A typed method decorator: it receives the method and its context, and returns a replacement with the same signature.',
          boxes: [{ name: 'context', value: 'ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>', kind: 'type', at: 3 }],
        },
        {
          line: 6,
          text: 'context.name is the decorated member\'s name ("add").',
          boxes: [{ name: 'name', value: 'string | symbol', kind: 'type' }],
        },
        {
          line: 14,
          text: '@logged wraps add when the class is defined; every call now logs first.',
          boxes: [{ name: 'add', value: '(price: number) => number', kind: 'type', at: 15 }],
        },
      ],
      mistakes: [
        {
          title: 'A decorator that does not fit the member',
          why: 'This decorator returns a string, not a replacement method, so it is rejected.',
          avoid: 'function bad(method: unknown, context: ClassMethodDecoratorContext) {\n  return "oops";\n}\nclass A {\n  @bad\n  run() {}\n}',
          avoidError: 1270,
          better: 'function good(method: (this: A) => void, context: ClassMethodDecoratorContext) {\n  return method;\n}\nclass A {\n  @good\n  run() {}\n}',
        },
        {
          title: 'Mixing in old-style decorator signatures',
          why: 'Old (experimentalDecorators) decorators take (target, key, descriptor). With standard decorators that signature does not fit.',
          avoid: 'function old(target: object, key: string, d: PropertyDescriptor) {}\nclass A {\n  @old\n  run() {}\n}',
          avoidError: 1241,
          better: 'function modern(method: (this: A) => void, context: ClassMethodDecoratorContext) {}\nclass A {\n  @modern\n  run() {}\n}',
        },
      ],
      recap: [
        'Decorators wrap classes and members with `@name`.',
        'TypeScript 5 supports standard decorators with no flag.',
        'Type them with the context types, e.g. ClassMethodDecoratorContext.',
      ],
    },
    {
      tab: 'Old vs new decorators',
      title: 'experimentalDecorators and the standard',
      plain: [
        'Before TypeScript 5.0, decorators came from an older draft and needed `"experimentalDecorators": true`. Angular, NestJS and TypeORM were built on that version, often with `emitDecoratorMetadata` for dependency injection.',
        'The two kinds are not compatible: different arguments, different order of evaluation. The flag decides which one the compiler uses for the whole project.',
        'For a new project with no such framework, use standard decorators (no flag). For an existing Angular or NestJS app, keep the flag until the framework moves.',
        'Parameter decorators (`@Inject()` on a constructor parameter) exist only in the old version.',
      ],
      comparison: {
        title: 'two plug standards again',
        text: 'Old and new decorators are like 110 V and 230 V appliances: both work, but not on the same circuit. The experimentalDecorators flag decides which circuit the whole house uses.',
      },
      extra: [
        {
          label: 'tsconfig.json for an older Angular or NestJS project',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "strict": true
  }
}`,
        },
      ],
      options: { experimentalDecorators: true },
      runs: false,
      code: `function logged(target: object, key: string, descriptor: PropertyDescriptor): void {
  const original = descriptor.value as (...args: unknown[]) => unknown;
  descriptor.value = function (this: unknown, ...args: unknown[]) {
    console.log("calling " + key);
    return original.apply(this, args);
  };
}

class Cart {
  @logged
  add(price: number): number {
    return price;
  }
}`,
      steps: [
        {
          line: 1,
          text: 'The old signature: the prototype, the member name and its property descriptor.',
          boxes: [{ name: 'descriptor', value: 'PropertyDescriptor', kind: 'type' }],
        },
        {
          line: 3,
          text: 'It replaces the method by changing the descriptor, instead of returning a new function.',
          boxes: [{ name: 'original', value: '(...args: unknown[]) => unknown', kind: 'type', at: 2 }],
        },
        {
          line: 10,
          text: 'With experimentalDecorators on, @logged uses this old form.',
          boxes: [{ name: 'key', value: 'string', kind: 'type', at: 4 }],
        },
      ],
      mistakes: [
        {
          title: 'A parameter decorator without the flag',
          why: 'Parameter decorators are only in the old version; with standard decorators they are an error.',
          avoid: 'function inject(target: object, key: string | undefined, index: number) {}\nclass Service {\n  constructor(@inject db: object) {}\n}',
          avoidError: 1206,
          better: 'function inject(target: object, key: string | undefined, index: number) {}\nclass Service {\n  db: object;\n  constructor(db: object) {\n    this.db = db;\n  }\n}',
          options: { experimentalDecorators: false },
        },
        {
          title: 'A standard decorator in an experimentalDecorators project',
          why: 'With the flag on, the compiler expects the old (target, key, descriptor) form.',
          avoid: 'function modern(method: (this: A) => void, context: ClassMethodDecoratorContext) {}\nclass A {\n  @modern\n  run() {}\n}',
          avoidError: 1241,
          better: 'function old(target: object, key: string, d: PropertyDescriptor) {}\nclass A {\n  @old\n  run() {}\n}',
        },
      ],
      recap: [
        'experimentalDecorators selects the old, framework-era decorators.',
        'Old and standard decorators are not compatible.',
        'New projects: standard decorators; Angular / NestJS: keep the flag.',
      ],
    },
    {
      tab: 'const type parameters',
      title: 'const type parameters',
      plain: [
        'Normally, generic inference widens literals: passing `["a", "b"]` infers `string[]`. Callers had to write `as const` to keep the exact values.',
        'TypeScript 5.0 lets the function ask for that itself: `function routes<const T>(names: T)`. Now `routes(["home", "about"])` infers `readonly ["home", "about"]`, with no as const at the call.',
        'It is ideal for functions that build configuration, routes or event names from a list.',
        'It only affects literals written at the call: a variable declared earlier was already widened. A readonly array constraint (`const T extends readonly string[]`) accepts both readonly and mutable lists.',
      ],
      comparison: {
        title: 'a fussy librarian',
        text: 'Usually the librarian files your book under "fiction". A const type parameter is a librarian who files it under its exact title, without you having to ask every time.',
      },
      code: `function plain<T extends readonly string[]>(names: T): T {
  return names;
}

function exact<const T extends readonly string[]>(names: T): T {
  return names;
}

const loose = plain(["home", "about"]);
const precise = exact(["home", "about"]);
const firstRoute = precise[0];`,
      steps: [
        {
          line: 9,
          text: 'A normal type parameter widens the strings.',
          boxes: [
            { name: 'T', value: 'string[]', kind: 'type-arg' },
            { name: 'loose', value: 'string[]', kind: 'type' },
          ],
        },
        {
          line: 10,
          text: 'A const type parameter keeps the exact values and their order.',
          boxes: [
            { name: 'T', value: 'readonly ["home", "about"]', kind: 'type-arg' },
            { name: 'precise', value: 'readonly ["home", "about"]', kind: 'type' },
          ],
        },
        {
          line: 11,
          text: 'So the first item is known exactly.',
          boxes: [
            { name: 'firstRoute', value: '"home"', kind: 'type' },
            { name: 'firstRoute', value: '"home"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Expecting const to work on a variable',
          why: 'const keeps literals written at the call. A variable was already widened to string[] when it was declared.',
          avoid: 'function exact<const T extends readonly string[]>(names: T): T {\n  return names;\n}\nconst names = ["home", "about"];\nconst first: "home" = exact(names)[0];',
          avoidError: 2322,
          better: 'function exact<const T extends readonly string[]>(names: T): T {\n  return names;\n}\nconst first: "home" = exact(["home", "about"])[0];',
        },
        {
          title: 'Making every caller write as const',
          why: 'It compiles, but every call site carries noise the function could ask for itself.',
          avoid: 'function routes<T extends readonly string[]>(names: T) {\n  return names;\n}\nconst r = routes(["home"] as const);',
          better: 'function routes<const T extends readonly string[]>(names: T) {\n  return names;\n}\nconst r = routes(["home"]);',
        },
      ],
      recap: [
        '`<const T>` infers literals and readonly tuples without as const.',
        'It works on literals written at the call, not on earlier variables.',
        'Great for route lists, config and event names.',
      ],
    },
    {
      tab: 'using',
      title: 'using and explicit resource management',
      plain: [
        'Some objects must be cleaned up: files closed, locks released, connections returned. Forgetting is easy, especially when an error is thrown halfway.',
        '`using conn = openConnection()` (TypeScript 5.2) cleans up automatically when the block ends, however it ends: it calls the object\'s `[Symbol.dispose]()` method.',
        '`await using` does the same for async cleanup with `[Symbol.asyncDispose]()`.',
        'It needs the newer library types (`"lib": ["ESNext"]` or `esnext.disposable`) and a run time that supports it or a polyfill for Symbol.dispose.',
      ],
      comparison: {
        title: 'a library book with a due date',
        text: 'using is a library that collects the book from you when you leave the building, whether you leave through the front door or the fire exit. You can never walk off with it by accident.',
      },
      extra: [
        {
          label: 'tsconfig.json: the library types for using',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "ESNext.Disposable", "DOM"]
  }
}`,
        },
      ],
      options: { lib: ['ESNext', 'DOM'] },
      runs: false,
      code: `class Connection implements Disposable {
  open = true;
  [Symbol.dispose](): void {
    this.open = false;
    console.log("connection closed");
  }
}

function query(): string {
  using conn = new Connection();
  if (!conn.open) {
    throw new Error("closed");
  }
  return "rows";
}`,
      steps: [
        {
          line: 1,
          text: 'Implementing Disposable means having a [Symbol.dispose] method.',
          boxes: [{ name: 'Connection', value: 'Connection', kind: 'type' }],
        },
        {
          line: 10,
          text: 'using declares conn and schedules its cleanup for the end of the block.',
          boxes: [{ name: 'conn', value: 'Connection', kind: 'type' }],
        },
        {
          line: 14,
          text: 'Whether the function returns here or throws above, [Symbol.dispose]() runs and the connection closes.',
          boxes: [{ name: 'query', value: '() => string', kind: 'type', at: 9 }],
        },
      ],
      mistakes: [
        {
          title: 'using with an object that cannot be disposed',
          why: 'using needs a [Symbol.dispose] method (or null / undefined).',
          avoid: 'function f() {\n  using conn = { open: true };\n}',
          avoidError: 2850,
          better: 'function f() {\n  using conn = { open: true, [Symbol.dispose]() {} };\n}',
        },
        {
          title: 'Cleaning up by hand without finally',
          why: 'It compiles, but if anything throws before close(), the connection leaks.',
          avoid: 'function f() {\n  const conn = { close() {} };\n  JSON.parse("x");\n  conn.close();\n}',
          better: 'function f() {\n  using conn = { [Symbol.dispose]() {} };\n  JSON.parse("x");\n}',
        },
      ],
      recap: [
        '`using` runs `[Symbol.dispose]()` when the block ends, on every path.',
        '`await using` does the same for async cleanup.',
        'It needs ESNext library types and run-time support.',
      ],
    },
    {
      tab: 'NoInfer',
      title: 'NoInfer',
      plain: [
        'When a type parameter appears in several places, TypeScript infers it from all of them. Sometimes one place should only be checked, not used for inference.',
        'Example: `pick(options, fallback)`. You want the options to decide T, and the fallback to be checked against them. Without help, a wrong fallback just widens T to include it.',
        '`NoInfer<T>` (TypeScript 5.4) marks a spot as "do not infer from here": `function pick<T extends string>(options: T[], fallback: NoInfer<T>)`.',
        'Now a fallback that is not one of the options is an error, as it should be.',
      ],
      comparison: {
        title: 'a vote and a check',
        text: 'The committee votes on the menu (the options decide T). The chef then checks your order against the menu. NoInfer stops your order from counting as a vote.',
      },
      code: `function pick<T extends string>(options: T[], fallback: NoInfer<T>): T {
  return options[0] ?? fallback;
}

function pickLoose<T extends string>(options: T[], fallback: T): T {
  return options[0] ?? fallback;
}

const size = pick(["sm", "lg"], "sm");
const loose = pickLoose(["sm", "lg"], "xl");`,
      steps: [
        {
          line: 9,
          text: 'T comes only from the options; the fallback is checked against them.',
          boxes: [
            { name: 'T', value: '"sm" | "lg"', kind: 'type-arg' },
            { name: 'size', value: '"sm" | "lg"', kind: 'type' },
          ],
        },
        {
          line: 10,
          text: 'Without NoInfer, the wrong fallback "xl" quietly joins T instead of being rejected.',
          boxes: [
            { name: 'T', value: '"sm" | "lg" | "xl"', kind: 'type-arg' },
            { name: 'loose', value: '"sm" | "lg" | "xl"', kind: 'type' },
          ],
        },
        {
          line: 9,
          text: 'At run time NoInfer is gone: it only guides inference.',
          boxes: [{ name: 'size', value: '"sm"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'A fallback that is not an option',
          why: 'With NoInfer, "xl" is checked against the options and rejected.',
          avoid: 'const s = pick(["sm", "lg"], "xl");',
          avoidError: 2345,
          better: 'const s = pick(["sm", "lg"], "lg");',
          context: 'declare function pick<T extends string>(options: T[], fallback: NoInfer<T>): T;',
        },
        {
          title: 'Relying on the old trick',
          why: 'It compiles, but `T & {}` was a workaround that is harder to read; NoInfer says what it means.',
          avoid: 'declare function pick<T extends string>(options: T[], fallback: T & {}): T;',
          better: 'declare function pick<T extends string>(options: T[], fallback: NoInfer<T>): T;',
        },
      ],
      recap: [
        '`NoInfer<T>` stops a position from influencing inference.',
        'Use it for defaults and fallbacks that should be checked, not counted.',
        'Available since TypeScript 5.4.',
      ],
    },
    {
      tab: 'override',
      title: 'override and noImplicitOverride',
      plain: [
        'When a subclass replaces a method from its base class, writing `override` says so on purpose: `override describe()`. If the base method is renamed or removed later, the compiler reports that nothing is being overridden.',
        'With `"noImplicitOverride": true`, every replacing method must say override. That catches the opposite bug: replacing a base method by accident because you picked the same name.',
        'It is a small feature that pays off in big class hierarchies and in code that extends framework classes.',
        'Like the others in this module, it is checked at compile time and leaves no trace in the JavaScript.',
      ],
      comparison: {
        title: 'replacing a part in a machine',
        text: 'override is the label "this part replaces the original". If the original part is discontinued, the label no longer matches anything and the mechanic notices. noImplicitOverride means no part may be swapped without that label.',
      },
      options: { noImplicitOverride: true },
      code: `class Shape {
  describe(): string {
    return "a shape";
  }
}

class Circle extends Shape {
  override describe(): string {
    return "a circle";
  }
}

const text = new Circle().describe();`,
      steps: [
        {
          line: 2,
          text: 'The base method.',
          boxes: [{ name: 'describe', value: '() => string', kind: 'type' }],
        },
        {
          line: 8,
          text: '`override` states that Circle replaces it on purpose.',
          boxes: [{ name: 'describe', value: '() => string', kind: 'type' }],
        },
        {
          line: 13,
          text: 'The Circle version runs.',
          boxes: [{ name: 'text', value: '"a circle"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'override on a method the base does not have',
          why: 'The base has describe, not describes: nothing is overridden, so it is an error.',
          avoid: 'class Shape {\n  describe() {\n    return "";\n  }\n}\nclass Circle extends Shape {\n  override describes() {\n    return "";\n  }\n}',
          avoidError: 4117,
          better: 'class Shape {\n  describe() {\n    return "";\n  }\n}\nclass Circle extends Shape {\n  override describe() {\n    return "";\n  }\n}',
        },
        {
          title: 'Replacing a method without saying so',
          why: 'With noImplicitOverride, a replacing method must be marked override.',
          avoid: 'class Shape {\n  describe() {\n    return "";\n  }\n}\nclass Circle extends Shape {\n  describe() {\n    return "c";\n  }\n}',
          avoidError: 4114,
          better: 'class Shape {\n  describe() {\n    return "";\n  }\n}\nclass Circle extends Shape {\n  override describe() {\n    return "c";\n  }\n}',
        },
      ],
      recap: [
        '`override` marks a method that replaces a base method.',
        'It reports when the base method no longer exists.',
        'noImplicitOverride requires it on every replacement.',
      ],
    },
  ],
};
