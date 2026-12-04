// Module 2: Functions and objects. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const FUNCTIONS_OBJECTS: ModuleLessons = {
  slug: 'functions-and-objects',
  interview:
    'Expect questions on `interface` versus `type`, index signatures versus `Record`, and why `readonly` is shallow. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Signatures',
      title: 'Function signatures',
      plain: [
        'A function signature says what goes in and what comes out. Each parameter gets a type, and the return type comes after the brackets.',
        'TypeScript checks both sides. A caller cannot pass the wrong kind of value, and the function body cannot return the wrong kind of value.',
        'Arrow functions use the same notes. When TypeScript can see the body, it infers the return type for you; you still write the parameter types.',
        'The type of a function itself is written like an arrow: `(a: number, b: number) => number`. You will see this shape in editors and error messages.',
      ],
      comparison: {
        title: 'a vending machine',
        text: 'A vending machine takes coins and gives snacks. The slot only fits coins, and the tray only ever holds snacks. A signature is the slot and the tray, written on the front.',
      },
      code: `function add(a: number, b: number): number {
  return a + b;
}

const double = (n: number) => n * 2;
const total = add(2, 3);
const twice = double(total);`,
      steps: [
        {
          line: 1,
          text: 'add takes two numbers and promises to return a number.',
          boxes: [{ name: 'add', value: '(a: number, b: number) => number', kind: 'type' }],
        },
        {
          line: 5,
          text: 'An arrow function. Only the parameter has a type: TypeScript infers that `n * 2` is a number.',
          boxes: [{ name: 'double', value: '(n: number) => number', kind: 'type' }],
        },
        {
          line: 6,
          text: 'The call passes two numbers, so it is accepted, and total gets add\'s return type.',
          boxes: [
            { name: 'total', value: 'number', kind: 'type' },
            { name: 'total', value: '5', kind: 'value' },
          ],
        },
        {
          line: 7,
          text: 'double returns a number too, so twice is a number.',
          boxes: [
            { name: 'twice', value: 'number', kind: 'type' },
            { name: 'twice', value: '10', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Calling with too many arguments',
          why: 'add takes exactly two numbers. A third one is an error, not silently ignored as in plain JavaScript.',
          avoid: 'add(1, 2, 3);',
          avoidError: 2554,
          better: 'add(add(1, 2), 3);',
          context: 'declare function add(a: number, b: number): number;',
        },
        {
          title: 'Returning the wrong kind of value',
          why: 'The return type is a promise to every caller; returning text breaks it.',
          avoid: 'function label(n: number): string {\n  return n;\n}',
          avoidError: 2322,
          better: 'function label(n: number): string {\n  return String(n);\n}',
        },
      ],
      recap: [
        'Parameters and return values each get a type.',
        'TypeScript can infer a return type from the body; parameters need their types written.',
        'A function\'s own type looks like `(a: number) => number`.',
      ],
    },
    {
      tab: 'Optional and rest',
      title: 'Optional, default and rest parameters',
      plain: [
        'A parameter with `?` is optional: callers may leave it out, and inside the function it has the type `T | undefined`.',
        'A default value (`times = 2`) also makes a parameter optional, and inside the function it always has a value, so its type stays plain `number`.',
        'A rest parameter (`...nums: number[]`) collects any number of arguments into an array.',
        'Optional and default parameters must come after the required ones, so callers can leave out the end of the list.',
      ],
      comparison: {
        title: 'ordering a coffee',
        text: 'You must say which coffee you want. Milk is optional (the barista checks whether you asked), sugar has a default (one spoon unless you say otherwise), and toppings can be as many as you like.',
      },
      code: `function greet(name: string, title?: string): string {
  return title ? title + " " + name : name;
}

function repeat(text: string, times = 2): string {
  return text.repeat(times);
}

function sum(...nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}

const g = greet("Lovelace", "Dr.");
const r = repeat("ab");
const s = sum(1, 2, 3);`,
      steps: [
        {
          line: 2,
          text: 'title is optional, so inside the function it may be missing: its type is `string | undefined`. The check `title ?` handles both cases.',
          boxes: [{ name: 'title', value: 'string | undefined', kind: 'type' }],
        },
        {
          line: 5,
          text: 'times has a default, so callers may leave it out, but inside it is always a number.',
          boxes: [
            { name: 'repeat', value: '(text: string, times?: number) => string', kind: 'type' },
            { name: 'times', value: 'number', kind: 'type', at: 6 },
          ],
        },
        {
          line: 9,
          text: 'A rest parameter gathers every argument into an array of numbers.',
          boxes: [{ name: 'nums', value: 'number[]', kind: 'type' }],
        },
        {
          line: 13,
          text: 'Both arguments given: the title is used.',
          boxes: [{ name: 'g', value: '"Dr. Lovelace"', kind: 'value' }],
        },
        {
          line: 14,
          text: 'times left out, so the default 2 is used.',
          boxes: [{ name: 'r', value: '"abab"', kind: 'value' }],
        },
        {
          line: 15,
          text: 'Three numbers become nums = [1, 2, 3], and their sum is returned.',
          boxes: [
            { name: 's', value: 'number', kind: 'type' },
            { name: 's', value: '6', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'A required parameter after an optional one',
          why: 'Callers could never leave out the optional one, so TypeScript rejects the order.',
          avoid: 'function greet(title?: string, name: string) {}',
          avoidError: 1016,
          better: 'function greet(name: string, title?: string) {}',
        },
        {
          title: 'Using an optional parameter without a check',
          why: 'title may be undefined, so calling a method on it is an error.',
          avoid: 'function shout(title?: string) {\n  return title.toUpperCase();\n}',
          avoidError: 18048,
          better: 'function shout(title?: string) {\n  return title?.toUpperCase() ?? "";\n}',
        },
      ],
      recap: [
        '`name?: T` is optional and has the type `T | undefined` inside.',
        'A default value makes a parameter optional but always defined inside.',
        '`...items: T[]` collects the rest of the arguments into an array.',
      ],
    },
    {
      tab: 'Function types',
      title: 'Function types and callbacks',
      plain: [
        'Functions are values: you can store them in variables and pass them to other functions. A function passed in is called a callback.',
        'A function type alias gives that shape a name: `type Formatter = (n: number) => string`.',
        'When you pass an arrow function where a function type is expected, TypeScript fills in its parameter types for you. This is called contextual typing.',
        'Array methods like map use the same idea: the callback\'s parameter gets the array\'s element type.',
      ],
      comparison: {
        title: 'a job description',
        text: 'A job ad says "takes an order, returns a receipt". Anyone who fits the description can do the job, and you can swap one person for another. A function type is the job description.',
      },
      code: `type Formatter = (n: number) => string;

const euro: Formatter = (n) => n.toFixed(2) + " EUR";

function formatAll(values: number[], format: Formatter): string[] {
  return values.map(format);
}

const prices = formatAll([3, 4.5], euro);`,
      steps: [
        {
          line: 1,
          text: 'A name for a shape: any function that takes a number and returns a string.',
          boxes: [{ name: 'Formatter', value: 'Formatter', kind: 'type' }],
        },
        {
          line: 3,
          text: 'n has no type written, but because euro is a Formatter, TypeScript knows n is a number.',
          boxes: [{ name: 'n', value: 'number', kind: 'type' }],
        },
        {
          line: 5,
          text: 'formatAll takes the formatter as a parameter: a callback.',
          boxes: [{ name: 'format', value: 'Formatter', kind: 'type' }],
        },
        {
          line: 9,
          text: 'Each price goes through euro, and the strings come back as an array.',
          boxes: [
            { name: 'prices', value: 'string[]', kind: 'type' },
            { name: 'prices', value: '["3.00 EUR", "4.50 EUR"]', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Passing a callback of the wrong shape',
          why: 'formatAll needs a function that returns a string; one that returns a number does not fit.',
          avoid: 'formatAll([1, 2], (n) => n * 2);',
          avoidError: 2322,
          better: 'formatAll([1, 2], (n) => String(n * 2));',
          context: 'type Formatter = (n: number) => string;\ndeclare function formatAll(values: number[], format: Formatter): string[];',
        },
        {
          title: 'Typing callbacks as Function',
          why: '`Function` accepts any function and returns any, so the result is unchecked.',
          avoid: 'function run(cb: Function) {\n  return cb(1, 2, 3);\n}',
          better: 'function run(cb: (a: number) => string) {\n  return cb(1);\n}',
        },
      ],
      recap: [
        'Functions are values with types like `(n: number) => string`.',
        'A type alias can name a function shape.',
        'Arrow functions get their parameter types from where they are used.',
      ],
    },
    {
      tab: 'Object types',
      title: 'Object types: optional and readonly properties',
      plain: [
        'An object type lists each property and its type. A `?` makes a property optional; `readonly` means it cannot be changed after the object is made.',
        'TypeScript checks object literals strictly: a property the type does not know about is an error, because it is usually a typo.',
        '`readonly` is shallow: the property cannot point to a new value, but if it holds an array or object, that inner value can still change. Use `readonly string[]` when the list itself must not change.',
        'readonly exists only for the checker; at run time nothing is frozen. It stops mistakes in your own code.',
      ],
      comparison: {
        title: 'a printed ID card',
        text: 'The ID number on a card is printed: you cannot rewrite it. A nickname line may be left blank. And a card can say "allergies: see list" while the list itself still changes: that is how shallow readonly works.',
      },
      code: `type User = {
  readonly id: number;
  name: string;
  nickname?: string;
  readonly roles: readonly string[];
};

const ada: User = { id: 1, name: "Ada", roles: ["dev"] };
ada.name = "Ada L";
const shown = ada.nickname ?? ada.name;`,
      steps: [
        {
          line: 4,
          text: 'nickname is optional: its type includes undefined.',
          boxes: [{ name: 'nickname', value: 'string | undefined', kind: 'type' }],
        },
        {
          line: 8,
          text: 'An object of the User type. nickname is left out, which is allowed.',
          boxes: [{ name: 'ada', value: '{id: 1, name: "Ada", roles: ["dev"]}', kind: 'value' }],
        },
        {
          line: 9,
          text: 'name is not readonly, so it can change. Changing id here would be an error.',
          boxes: [{ name: 'ada', value: '{id: 1, name: "Ada L", roles: ["dev"]}', kind: 'value' }],
        },
        {
          line: 10,
          text: 'No nickname, so ?? falls back to the name.',
          boxes: [
            { name: 'shown', value: 'string', kind: 'type' },
            { name: 'shown', value: '"Ada L"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Changing a readonly property',
          why: 'id is readonly, so assigning to it is an error.',
          avoid: 'ada.id = 2;',
          avoidError: 2540,
          better: 'const copy: User = { ...ada, id: 2 };',
          context: 'type User = { readonly id: number; name: string };\ndeclare const ada: User;',
        },
        {
          title: 'Expecting readonly to protect a list',
          why: 'A readonly property can still hold a mutable array: push compiles. Make the array type readonly too.',
          avoid: 'type Team = { readonly members: string[] };\ndeclare const t: Team;\nt.members.push("Bo");',
          better: 'type Team = { readonly members: readonly string[] };\ndeclare const t: Team;\nconst grown = [...t.members, "Bo"];',
        },
      ],
      recap: [
        '`prop?: T` is optional; `readonly prop: T` cannot be reassigned.',
        'Object literals with unknown properties are rejected.',
        'readonly is shallow; use `readonly T[]` for lists that must not change.',
      ],
    },
    {
      tab: 'Index signatures',
      title: 'Index signatures and Record',
      plain: [
        'Sometimes you do not know the property names ahead of time, for example a word count where every word is a key. An index signature says "any key of this type maps to a value of that type": `{ [word: string]: number }`.',
        '`Record<string, number>` is a shorter way to write the same thing. With a union of known keys, `Record<"a" | "b", number>` requires exactly those keys.',
        'Reading a key that may not be there still gives the value type (number) unless you turn on `noUncheckedIndexedAccess`, so check missing keys yourself.',
        'For keys that are not strings, or when you add and remove keys often, a `Map` is usually a better tool.',
      ],
      comparison: {
        title: 'a dictionary',
        text: 'A dictionary does not list its words on the cover; it promises that every entry is a word with a meaning. An index signature is that promise: any word, always a meaning.',
      },
      code: `const counts: { [word: string]: number } = {};
for (const word of ["to", "be", "to"]) {
  counts[word] = (counts[word] ?? 0) + 1;
}

const scores: Record<string, number> = { ann: 3 };
const sizes: Record<"small" | "large", number> = { small: 1, large: 3 };`,
      steps: [
        {
          line: 1,
          text: 'Any string key, always a number value.',
          boxes: [{ name: 'counts', value: '{ [word: string]: number; }', kind: 'type' }],
        },
        {
          line: 3,
          text: 'Each word is counted. A word seen for the first time is missing, so `?? 0` starts it at zero.',
          boxes: [{ name: 'counts', value: '{to: 1}', kind: 'value' }],
        },
        {
          line: 6,
          text: 'Record says the same as the index signature, in fewer characters.',
          boxes: [{ name: 'scores', value: 'Record<string, number>', kind: 'type' }],
        },
        {
          line: 7,
          text: 'With a union of keys, Record requires exactly those keys: leaving out large would be an error.',
          boxes: [
            { name: 'sizes', value: 'Record<"small" | "large", number>', kind: 'type' },
            { name: 'sizes', value: '{small: 1, large: 3}', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Leaving out a key of a Record with known keys',
          why: 'Record over a union of keys needs every key.',
          avoid: 'const sizes: Record<"small" | "large", number> = { small: 1 };',
          avoidError: 2741,
          better: 'const sizes: Partial<Record<"small" | "large", number>> = { small: 1 };',
        },
        {
          title: 'Trusting that a key exists',
          why: 'counts["zebra"] is typed number even when the key is missing; the result is undefined at run time.',
          avoid: 'const n: number = counts["zebra"] + 1;',
          better: 'const n: number = (counts["zebra"] ?? 0) + 1;',
          context: 'declare const counts: Record<string, number>;',
        },
      ],
      recap: [
        '`{ [key: string]: V }` and `Record<string, V>` describe objects with any keys.',
        'Record over a union of keys requires every key.',
        'A missing key still reads as V unless noUncheckedIndexedAccess is on.',
      ],
    },
    {
      tab: 'interface vs type',
      title: 'interface or type?',
      plain: [
        'Both `interface` and `type` can describe the shape of an object, and for most object shapes either works.',
        'An interface can extend another interface, and two interfaces with the same name merge into one (declaration merging). Libraries use this so you can add fields to their types.',
        'A type alias can name anything: unions (`"a" | "b"`), tuples, functions and mapped types. It combines shapes with `&` (an intersection). It cannot be reopened later.',
        'A common team rule: use interface for object shapes that others may extend, and type for unions, functions and computed types. Pick one rule and keep it.',
      ],
      comparison: {
        title: 'a form and a stamp',
        text: 'An interface is like a paper form: someone can add a page later and it is still the same form. A type alias is like a stamp: once cut, it prints exactly that, but a stamp can show anything, not only forms.',
      },
      code: `interface Animal {
  name: string;
}
interface Dog extends Animal {
  barks: boolean;
}

type Id = number | string;
type Point = { x: number } & { y: number };

const rex: Dog = { name: "Rex", barks: true };
const key: Id = "user-7";
const p: Point = { x: 1, y: 2 };`,
      steps: [
        {
          line: 4,
          text: 'Dog extends Animal: it has name from Animal plus its own barks.',
          boxes: [{ name: 'Dog', value: 'Dog', kind: 'type' }],
        },
        {
          line: 8,
          text: 'A union can only be written with type: an Id is a number or a string.',
          boxes: [{ name: 'Id', value: 'Id', kind: 'type' }],
        },
        {
          line: 11,
          text: 'rex must have both name and barks.',
          boxes: [{ name: 'rex', value: '{name: "Rex", barks: true}', kind: 'value' }],
        },
        {
          line: 12,
          text: 'key may be text or a number.',
          boxes: [
            { name: 'key', value: 'Id', kind: 'type' },
            { name: 'key', value: '"user-7"', kind: 'value' },
          ],
        },
        {
          line: 13,
          text: '`&` joined two shapes, so a Point needs both x and y.',
          boxes: [{ name: 'p', value: '{x: 1, y: 2}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Declaring the same type alias twice',
          why: 'Type aliases cannot be reopened; a second one with the same name is an error. Interfaces merge instead.',
          avoid: 'type Config = { a: number };\ntype Config = { b: number };',
          avoidError: 2300,
          better: 'interface Config { a: number }\ninterface Config { b: number }\nconst c: Config = { a: 1, b: 2 };',
        },
        {
          title: 'Trying to write a union with interface',
          why: 'An interface describes one object shape; unions need a type alias.',
          avoid: 'interface Id = number | string;',
          avoidError: 1005,
          better: 'type Id = number | string;',
        },
      ],
      recap: [
        'interface and type both describe object shapes.',
        'Interfaces extend and merge; type aliases name anything, including unions and tuples.',
        'Agree on one rule as a team, such as interface for shapes and type for the rest.',
      ],
    },
  ],
};
