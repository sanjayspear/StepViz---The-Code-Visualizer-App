// Module 5: Generics. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const GENERICS: ModuleLessons = {
  slug: 'generics',
  interview:
    'Expect questions on constraints, `keyof`, and when a generic is overkill. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Why generics',
      title: 'Why generics',
      plain: [
        'Say you want a function that returns the first item of a list. Typed with `number[]`, it only works for numbers. Typed with `any[]`, it works for everything but gives back `any`, and the checking stops.',
        'A generic is a placeholder for a type, written `<T>`. You do not decide the type when you write the function. The caller decides it, and TypeScript remembers that choice for the return value too.',
        'So `first([1, 2, 3])` returns a number, and `first(["a", "b"])` returns a string, from one function, with full checking.',
        'Usually you never write the type yourself: TypeScript infers T from the arguments.',
      ],
      comparison: {
        title: 'a lunchbox',
        text: 'A lunchbox does not care what you pack. But once you pack rice, you know you will open it and find rice, never noodles. T is the label that remembers what went in.',
      },
      code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);
const s = first(["a", "b"]);`,
      steps: [
        {
          line: 1,
          text: 'T is a placeholder. The function promises: give me a list of some T, and you get a T back (or undefined for an empty list).',
          boxes: [{ name: 'first', value: '<T>(items: T[]) => T | undefined', kind: 'type' }],
        },
        {
          line: 5,
          text: 'The argument is number[], so TypeScript sets T = number for this call.',
          boxes: [
            { name: 'T', value: 'number', kind: 'type-arg' },
            { name: 'items', value: 'number[]', kind: 'param' },
            { name: 'n', value: 'number | undefined', kind: 'type' },
          ],
        },
        {
          line: 6,
          text: 'The argument is string[], so TypeScript sets T = string for this call. The earlier call used number. Same function, two safe results.',
          boxes: [
            { name: 'T', value: 'string', kind: 'type-arg' },
            { name: 'items', value: 'string[]', kind: 'param' },
            { name: 's', value: 'string | undefined', kind: 'type' },
          ],
        },
        {
          line: 6,
          text: 'At run time, generics are gone: the same JavaScript runs for both calls.',
          boxes: [
            { name: 'n', value: '1', kind: 'value' },
            { name: 's', value: '"a"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Reaching for any',
          why: 'any gives up checking, so the caller gets the wrong type back without a warning.',
          avoid: 'function first(items: any[]): any {\n  return items[0];\n}\nconst n: string = first([1, 2]);',
          better: 'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst n = first([1, 2]);',
        },
        {
          title: 'Forgetting that the list may be empty',
          why: 'Returning plain T hides the empty-list case; with `T | undefined` the caller must handle it.',
          avoid: 'function first<T>(items: T[]): T {\n  return items[0];\n}\nconst len = first<string>([]).length;',
          better: 'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst len = first<string>([])?.length ?? 0;',
        },
      ],
      recap: [
        'A generic `<T>` is a type chosen by the caller.',
        'TypeScript usually infers T from the arguments.',
        'Generics keep the link between what goes in and what comes out.',
      ],
    },
    {
      tab: 'Generic functions',
      title: 'Generic functions with more than one type',
      plain: [
        'A function can have several type parameters. `pair<A, B>(a: A, b: B): [A, B]` keeps both types.',
        'Type parameters can also connect a callback to a list: `map<T, U>(items: T[], fn: (item: T) => U): U[]`. T is what goes in, U is what the callback makes.',
        'You can write the types yourself, `pair<string, number>("x", 1)`, but it is rarely needed: inference is usually right, and explicit types are noise.',
        'A good rule: a type parameter should appear at least twice (for example in a parameter and the return type). If it appears once, a plain type is simpler.',
      ],
      comparison: {
        title: 'a translation service',
        text: 'Send in a letter in any language (T); get it back in another (U). The service promises: whatever you send, you get one translation per letter, in the language you asked for.',
      },
      code: `function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}

function mapAll<T, U>(items: T[], fn: (item: T) => U): U[] {
  return items.map(fn);
}

const p = pair("age", 30);
const lengths = mapAll(["hi", "hello"], (w) => w.length);`,
      steps: [
        {
          line: 9,
          text: 'A is inferred from "age" and B from 30. The result keeps both, in order.',
          boxes: [
            { name: 'A', value: 'string', kind: 'type-arg' },
            { name: 'B', value: 'number', kind: 'type-arg' },
            { name: 'p', value: '[string, number]', kind: 'type' },
          ],
        },
        {
          line: 10,
          text: 'T is string (the list); U is number, because the callback returns a length.',
          boxes: [
            { name: 'T', value: 'string', kind: 'type-arg' },
            { name: 'U', value: 'number', kind: 'type-arg' },
            { name: 'lengths', value: 'number[]', kind: 'type' },
          ],
        },
        {
          line: 10,
          text: 'w has no written type, but it is a string because T is string.',
          boxes: [
            { name: 'w', value: 'string', kind: 'type' },
            { name: 'lengths', value: '[2, 5]', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Writing type arguments inference would find',
          why: 'It compiles, but it is noise and has to be kept in sync by hand.',
          avoid: 'const p = pair<string, number>("age", 30);',
          better: 'const p = pair("age", 30);',
          context: 'declare function pair<A, B>(a: A, b: B): [A, B];',
        },
        {
          title: 'A type parameter used only once',
          why: 'It compiles, but `T` adds nothing: the parameter could just be `unknown`.',
          avoid: 'function log<T>(value: T): void {\n  console.log(value);\n}',
          better: 'function log(value: unknown): void {\n  console.log(value);\n}',
        },
      ],
      recap: [
        'Functions may have several type parameters.',
        'They link inputs, callbacks and outputs.',
        'Let inference find them; use a type parameter only when it connects two places.',
      ],
    },
    {
      tab: 'Constraints',
      title: 'Constraints with extends',
      plain: [
        'Inside a generic function, T could be anything, so you may only do what works for every type. Reading `x.length` is an error: numbers have no length.',
        'A constraint narrows what T may be: `<T extends { length: number }>` means "any type that has a numeric length". Now `.length` is allowed, and callers must pass something with a length.',
        'The constraint limits callers, but T still keeps the exact type they passed. A string in gives a string out, not just "something with a length".',
        'Constraints can use other type parameters too, as in the next lesson: `K extends keyof T`.',
      ],
      comparison: {
        title: 'a ride with a height rule',
        text: '"You must be this tall to ride." The ride does not care who you are, only that you meet the rule. Everyone who rides still keeps their own name. A constraint is the height rule.',
      },
      code: `function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

const word = longest("apple", "fig");
const list = longest([1, 2], [3]);`,
      steps: [
        {
          line: 2,
          text: 'Because of the constraint, T is known to have length, so a.length is allowed.',
          boxes: [{ name: 'a', value: 'T', kind: 'type' }],
        },
        {
          line: 5,
          text: 'Strings have a length, so they are allowed, and T stays string: the result is a string, not "something with a length".',
          boxes: [
            { name: 'T', value: '"apple" | "fig"', kind: 'type-arg' },
            { name: 'word', value: '"apple" | "fig"', kind: 'type' },
            { name: 'word', value: '"apple"', kind: 'value' },
          ],
        },
        {
          line: 6,
          text: 'Arrays have a length too.',
          boxes: [
            { name: 'list', value: 'number[]', kind: 'type' },
            { name: 'list', value: '[1, 2]', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'No constraint when you need one',
          why: 'If you read .length on T, you must say T has a length.',
          avoid: 'function len<T>(x: T) {\n  return x.length;\n}',
          avoidError: 2339,
          better: 'function len<T extends { length: number }>(x: T) {\n  return x.length;\n}',
        },
        {
          title: 'Passing something that breaks the constraint',
          why: 'A number has no length, so it is rejected at the call.',
          avoid: 'longest(10, 20);',
          avoidError: 2345,
          better: 'longest("10", "20");',
          context: 'declare function longest<T extends { length: number }>(a: T, b: T): T;',
        },
      ],
      recap: [
        '`T extends Shape` limits T to types that fit Shape.',
        'Inside, you may use what the constraint promises.',
        'T still keeps the caller\'s exact type.',
      ],
    },
    {
      tab: 'keyof',
      title: 'keyof and indexed access types',
      plain: [
        '`keyof T` is the union of T\'s property names. For `{ name: string; age: number }` it is `"name" | "age"`.',
        'An indexed access type, `T["age"]`, is the type of one property: here `number`.',
        'Together they type a safe property getter: `get<T, K extends keyof T>(obj: T, key: K): T[K]`. Only real keys are accepted, and the result has that key\'s exact type.',
        'This pattern is everywhere in libraries: sorting by a field, picking columns, event maps.',
      ],
      comparison: {
        title: 'a locker room',
        text: 'keyof is the list of locker numbers. An indexed access type is what is inside one locker. The getter only opens lockers that exist, and you know what you will find inside.',
      },
      code: `type User = { name: string; age: number };

function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const ada: User = { name: "Ada", age: 36 };
const age = get(ada, "age");
const name = get(ada, "name");`,
      steps: [
        {
          line: 3,
          text: 'K must be one of T\'s keys, and the result is the type stored under that key.',
          boxes: [{ name: 'get', value: '<T, K extends keyof T>(obj: T, key: K) => T[K]', kind: 'type' }],
        },
        {
          line: 8,
          text: 'K is the literal "age", so the result type is User["age"]: number.',
          boxes: [
            { name: 'K', value: '"age"', kind: 'type-arg' },
            { name: 'age', value: 'number', kind: 'type' },
            { name: 'age', value: '36', kind: 'value' },
          ],
        },
        {
          line: 9,
          text: 'The same function with "name" gives a string.',
          boxes: [
            { name: 'name', value: 'string', kind: 'type' },
            { name: 'name', value: '"Ada"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Asking for a key that does not exist',
          why: '"email" is not a key of User, so it is rejected at compile time.',
          avoid: 'get(ada, "email");',
          avoidError: 2345,
          better: 'get(ada, "name");',
          context: 'type User = { name: string; age: number };\ndeclare function get<T, K extends keyof T>(obj: T, key: K): T[K];\ndeclare const ada: User;',
        },
        {
          title: 'Typing the key as string',
          why: 'With `key: string` the compiler cannot know which property is meant, so indexing is an error.',
          avoid: 'function get<T>(obj: T, key: string) {\n  return obj[key];\n}',
          avoidError: 7053,
          better: 'function get<T, K extends keyof T>(obj: T, key: K) {\n  return obj[key];\n}',
        },
      ],
      recap: [
        '`keyof T` is the union of T\'s keys.',
        '`T[K]` is the type of the property K.',
        '`K extends keyof T` makes getters and setters type-safe.',
      ],
    },
    {
      tab: 'Generic classes',
      title: 'Generic classes',
      plain: [
        'Classes can be generic too: `class Box<T>`. Each object fixes T when it is made, from the constructor arguments or written out: `new Box<number>()`.',
        'Every method then uses that same T. A `Box<string>` only accepts and returns strings.',
        'Collections are the classic use: a typed stack, queue or cache. The built-in Map and Set are generic classes: `Map<string, number>`.',
        'Static members cannot use T, because they belong to the class, not to one object with a chosen T.',
      ],
      comparison: {
        title: 'labelled storage jars',
        text: 'A set of jars is all made the same way, but each gets a label when you first fill it: "flour", "sugar". From then on that jar only takes flour. Each object of a generic class is a labelled jar.',
      },
      code: `class Stack<T> {
  items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }
}

const nums = new Stack<number>();
nums.push(1);
nums.push(2);
const top = nums.pop();`,
      steps: [
        {
          line: 13,
          text: 'This stack is made with T = number.',
          boxes: [
            { name: 'T', value: 'number', kind: 'type-arg' },
            { name: 'nums', value: 'Stack<number>', kind: 'type' },
          ],
        },
        {
          line: 15,
          text: 'push only accepts numbers on this stack.',
          boxes: [
            { name: 'item', value: 'number', kind: 'param' },
            { name: 'nums', value: 'Stack {items: [1, 2]}', kind: 'value' },
          ],
        },
        {
          line: 16,
          text: 'pop gives back the last number, or undefined when empty.',
          boxes: [
            { name: 'top', value: 'number | undefined', kind: 'type' },
            { name: 'top', value: '2', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Putting the wrong type in a typed collection',
          why: 'nums is a Stack<number>; text is rejected.',
          avoid: 'nums.push("3");',
          avoidError: 2345,
          better: 'nums.push(3);',
          context: 'declare class Stack<T> {\n  push(item: T): void;\n}\ndeclare const nums: Stack<number>;',
        },
        {
          title: 'Using T in a static member',
          why: 'Static members belong to the class, where no T has been chosen.',
          avoid: 'class Stack<T> {\n  static empty: T[] = [];\n}',
          avoidError: 2302,
          better: 'class Stack<T> {\n  static empty<U>(): U[] {\n    return [];\n  }\n}',
        },
      ],
      recap: [
        '`class Name<T>` fixes T for each object.',
        'Every method of that object uses the same T.',
        'Static members cannot use the class\'s T.',
      ],
    },
    {
      tab: 'Recap',
      title: 'typeof, and generics together',
      plain: [
        'In a type position, `typeof value` gives the type of a value you already have. It saves you writing a type twice: `type Config = typeof defaults`.',
        'Combined with keyof, `keyof typeof defaults` is the union of the object\'s keys, kept in sync with the data automatically.',
        'This module\'s tools fit together: generics let the caller choose a type, constraints limit the choice, keyof and indexed access read keys and their types, and typeof turns values into types.',
        'When to stop: if a function only works for one type, a generic just makes it harder to read. Generics earn their place when they connect inputs and outputs.',
      ],
      comparison: {
        title: 'tracing a key',
        text: 'Instead of describing a key in words, you trace around the real one. typeof traces the type of a real value, so the description can never be wrong.',
      },
      code: `const defaults = { theme: "dark", fontSize: 14 };
type Settings = typeof defaults;
type SettingName = keyof typeof defaults;

function read<K extends SettingName>(key: K): Settings[K] {
  return defaults[key];
}

const size = read("fontSize");`,
      steps: [
        {
          line: 2,
          text: 'typeof copies the type of the defaults object, so the two can never disagree.',
          boxes: [{ name: 'Settings', value: '{ theme: string; fontSize: number; }', kind: 'type', expand: true }],
        },
        {
          line: 3,
          text: 'keyof typeof gives the union of its keys.',
          boxes: [{ name: 'SettingName', value: '"theme" | "fontSize"', kind: 'type', expand: true }],
        },
        {
          line: 9,
          text: 'K is "fontSize", so the result is Settings["fontSize"]: number.',
          boxes: [
            { name: 'K', value: '"fontSize"', kind: 'type-arg' },
            { name: 'size', value: 'number', kind: 'type' },
            { name: 'size', value: '14', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Using typeof on a type',
          why: 'In a type position, typeof takes a value; Settings is already a type.',
          avoid: 'type Settings = { theme: string };\ntype Copy = typeof Settings;',
          avoidError: 2693,
          better: 'type Settings = { theme: string };\ntype Copy = Settings;',
        },
        {
          title: 'A generic that connects nothing',
          why: 'It compiles, but T is used once; a plain parameter type is clearer.',
          avoid: 'function size<T extends string>(text: T): number {\n  return text.length;\n}',
          better: 'function size(text: string): number {\n  return text.length;\n}',
        },
      ],
      recap: [
        '`typeof value` in a type position gives that value\'s type.',
        '`keyof typeof obj` is the union of an object\'s keys.',
        'Use generics to connect types, not by habit.',
      ],
    },
  ],
};
