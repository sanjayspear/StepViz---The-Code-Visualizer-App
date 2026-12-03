// Module 1: Foundations. Content only: edit the words freely. Code, types and values are checked
// by tests/learnts-content.spec.ts (the TypeScript compiler and StepViz's JavaScript tracer).
import type { ModuleLessons } from '../types';

export const FOUNDATIONS: ModuleLessons = {
  slug: 'foundations',
  interview:
    'Expect questions on `unknown` versus `any`, what `strict` turns on, and how inference decides a type. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Setup',
      title: 'What TypeScript adds, and how to set it up',
      plain: [
        'TypeScript is JavaScript with types. A type says what kind of value a box may hold: text, a number, a list of names. You write the types next to your code, and a checker reads them before the program ever runs.',
        'The checker is called the TypeScript compiler, `tsc`. It does two jobs. First it checks: if you pass a number where text is expected, it tells you, with the line number. Then it removes the types and gives back plain JavaScript, because browsers and Node run JavaScript, not TypeScript.',
        'That second job matters: types exist only while you write and check the code. When the program runs, they are gone. TypeScript cannot stop bad data that arrives at run time (for example from a server); it stops mistakes in your own code before you ship it.',
        'To start, install TypeScript in your project, create a settings file with `npx tsc --init`, and run `npx tsc` to check and convert your files.',
      ],
      comparison: {
        title: 'a spell checker',
        text: 'A spell checker underlines mistakes while you write, and the printed letter has no red lines. TypeScript is the same: it finds mistakes while you write, and the JavaScript that runs has no types left in it.',
      },
      extra: [
        {
          label: 'In a terminal, inside your project folder',
          lang: 'shell',
          code: 'npm install --save-dev typescript\nnpx tsc --init\nnpx tsc',
        },
      ],
      code: `function greet(name: string): string {
  return "Hello, " + name;
}

const message = greet("Sam");
console.log(message);`,
      steps: [
        {
          line: 1,
          text: '`name: string` says greet only accepts text. The `: string` after the brackets says it gives text back. These two notes are the types.',
          boxes: [
            { name: 'name', value: 'string', kind: 'type' },
            { name: 'greet', value: '(name: string) => string', kind: 'type' },
          ],
        },
        {
          line: 5,
          text: 'We call greet with "Sam", which is text, so the checker is happy. message gets the type string, because greet promised to return text.',
          boxes: [
            { name: 'message', value: 'string', kind: 'type' },
            { name: 'message', value: '"Hello, Sam"', kind: 'value' },
          ],
        },
        {
          line: 6,
          text: 'The program prints the message. By now the types are gone: the JavaScript that ran is the same code without `: string`.',
          boxes: [{ name: 'output', value: 'Hello, Sam', kind: 'output' }],
        },
      ],
      mistakes: [
        {
          title: 'Passing the wrong kind of value',
          why: 'greet expects text. A number is caught before the program runs, with the line number.',
          avoid: 'greet(42);',
          avoidError: 2345,
          better: 'greet("42");',
          context: 'declare function greet(name: string): string;',
        },
        {
          title: 'Expecting types to check data at run time',
          why: 'Types are removed before the code runs. Data from outside (a server, a form) can still be anything, whatever the type says.',
          avoid: 'const user = JSON.parse(text) as { name: string };',
          better: 'const raw: unknown = JSON.parse(text);\nconst name = typeof raw === "object" && raw !== null && "name" in raw ? raw.name : undefined;',
          context: 'declare const text: string;',
        },
      ],
      recap: [
        'TypeScript is JavaScript plus types; `tsc` checks the types, then removes them.',
        'Types catch mistakes in your code before it runs, with a line number.',
        'At run time the types are gone, so data from outside still needs checking.',
        'Start with `npm install --save-dev typescript` and `npx tsc --init`.',
      ],
    },
    {
      tab: 'tsconfig',
      title: 'tsconfig.json and strict mode',
      plain: [
        'tsconfig.json is the settings file for the compiler. It says which JavaScript version to produce, how modules work, and how strict the checking should be.',
        'The most important setting is `"strict": true`. It turns on a family of checks. Two you will meet every day: `strictNullChecks`, which means null and undefined are not allowed unless the type says so, and `noImplicitAny`, which means every value needs a type the compiler can work out (or one you write).',
        'Without strict mode a lot of mistakes slip through: a variable could be null without anyone noticing, and a parameter with no type quietly accepts anything. New projects should start with strict on; it is what `npx tsc --init` gives you.',
        'With strict on, TypeScript follows your checks. After `if (text === null) return 0;`, it knows text is not null on the lines below, so `text.length` is allowed there.',
      ],
      comparison: {
        title: 'a pre-flight checklist',
        text: 'A pilot can take off without the checklist, and most days nothing goes wrong. The checklist is there for the day something would. Strict mode is TypeScript\'s full checklist: turn it on before the first flight.',
      },
      extra: [
        {
          label: 'A small tsconfig.json',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "strict": true,
    "noEmit": true
  }
}`,
        },
      ],
      code: `function lengthOf(text: string | null): number {
  if (text === null) {
    return 0;
  }
  return text.length;
}

const a = lengthOf("hello");
const b = lengthOf(null);`,
      steps: [
        {
          line: 1,
          text: '`string | null` says text may be text or null. With strict on, you have to say so: a plain `string` would not allow null.',
          boxes: [{ name: 'text', value: 'string | null', kind: 'type' }],
        },
        {
          line: 8,
          text: 'We call lengthOf with "hello". Inside, text is not null, so the function returns its length.',
          boxes: [
            { name: 'a', value: 'number', kind: 'type' },
            { name: 'a', value: '5', kind: 'value' },
          ],
        },
        {
          line: 5,
          text: 'Here text has the type string, not `string | null`: the check on line 2 returned early for null, and TypeScript follows that. This is called narrowing.',
          boxes: [{ name: 'text', value: 'string', kind: 'type' }],
        },
        {
          line: 9,
          text: 'Now we pass null. The check on line 2 catches it and the function returns 0, so the program never reads `.length` of null.',
          boxes: [
            { name: 'b', value: 'number', kind: 'type' },
            { name: 'b', value: '0', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Leaving a parameter without a type',
          why: 'With strict (noImplicitAny) a parameter with no type is an error, because it would silently accept anything.',
          avoid: 'function size(text) {\n  return text.length;\n}',
          avoidError: 7006,
          better: 'function size(text: string) {\n  return text.length;\n}',
        },
        {
          title: 'Putting null in a box that does not allow it',
          why: 'With strictNullChecks, `number` means a real number. Say when a value may be missing.',
          avoid: 'let total: number = null;',
          avoidError: 2322,
          better: 'let total: number | null = null;',
        },
      ],
      recap: [
        'tsconfig.json holds the compiler settings.',
        '`"strict": true` turns on the important checks, including strictNullChecks and noImplicitAny.',
        'With strict on, null must be part of the type, and TypeScript narrows it away after a check.',
      ],
    },
    {
      tab: 'Basic types',
      title: 'The basic types',
      plain: [
        'Most values in a program are one of a few kinds. Text is `string`, any number (whole or not) is `number`, and yes / no is `boolean`.',
        'A list of things of one kind is an array: `string[]` is a list of text. A tuple is a list with a fixed length where each place has its own type: `[number, number]` is exactly two numbers, like x and y.',
        'An object type lists the names inside an object and the type of each: `{ title: string; pages: number }`.',
        'You write a type after a colon: `const pages: number = 42`. In the next lessons you will see that TypeScript can often work the type out by itself.',
      ],
      comparison: {
        title: 'labelled storage boxes',
        text: 'A box labelled "books" takes books; try to put in a shoe and someone stops you. A type is the label on a box, and TypeScript is the person checking what goes in.',
      },
      code: `const title: string = "Intro";
const pages: number = 42;
const published: boolean = true;
const tags: string[] = ["ts", "basics"];
const point: [number, number] = [3, 4];
const book: { title: string; pages: number } = { title, pages };`,
      steps: [
        {
          line: 1,
          text: 'A string holds text, written in quotes.',
          boxes: [
            { name: 'title', value: 'string', kind: 'type' },
            { name: 'title', value: '"Intro"', kind: 'value' },
          ],
        },
        {
          line: 2,
          text: 'A number holds any number: 42, -1 and 3.5 are all `number`.',
          boxes: [
            { name: 'pages', value: 'number', kind: 'type' },
            { name: 'pages', value: '42', kind: 'value' },
          ],
        },
        {
          line: 3,
          text: 'A boolean is true or false.',
          boxes: [
            { name: 'published', value: 'boolean', kind: 'type' },
            { name: 'published', value: 'true', kind: 'value' },
          ],
        },
        {
          line: 4,
          text: '`string[]` is a list of strings, of any length.',
          boxes: [
            { name: 'tags', value: 'string[]', kind: 'type' },
            { name: 'tags', value: '["ts", "basics"]', kind: 'value' },
          ],
        },
        {
          line: 5,
          text: '`[number, number]` is a tuple: exactly two numbers, in this order.',
          boxes: [
            { name: 'point', value: '[number, number]', kind: 'type' },
            { name: 'point', value: '[3, 4]', kind: 'value' },
          ],
        },
        {
          line: 6,
          text: 'An object type names each property and its type. `{ title, pages }` is short for `{ title: title, pages: pages }`.',
          boxes: [
            { name: 'book', value: '{ title: string; pages: number; }', kind: 'type' },
            { name: 'book', value: '{title: "Intro", pages: 42}', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Mixing kinds in a typed list',
          why: '`string[]` promises every item is text, so a number in it is an error.',
          avoid: 'const tags: string[] = ["ts", 3];',
          avoidError: 2322,
          better: 'const tags: string[] = ["ts", "3"];',
        },
        {
          title: 'Giving a tuple the wrong length',
          why: 'A tuple has a fixed length. `[number, number]` means two numbers, not three.',
          avoid: 'const point: [number, number] = [3, 4, 5];',
          avoidError: 2322,
          better: 'const point: [number, number, number] = [3, 4, 5];',
        },
      ],
      recap: [
        '`string`, `number` and `boolean` are the everyday types.',
        '`T[]` is a list of any length; `[A, B]` is a tuple with a fixed length.',
        'Object types list each property with its type.',
      ],
    },
    {
      tab: 'any, unknown, never',
      title: 'any, unknown, never and void',
      plain: [
        'Four special types describe "anything", "nothing" and "never". They look alike, and interviewers love to ask about them.',
        '`any` switches checking off for a value: you can do anything with it, and mistakes go unnoticed. `unknown` also accepts any value, but you must check what it is before you use it. Use `unknown` for data you have not checked yet, such as parsed JSON.',
        '`void` is the return type of a function that gives nothing useful back, such as one that only prints. `never` means "this can never happen": a function that always throws never returns at all.',
        'Checking an unknown value is called narrowing. After `typeof data === "object" && data !== null && "age" in data`, TypeScript knows data is an object with an age property.',
      ],
      comparison: {
        title: 'a sealed parcel',
        text: 'unknown is a sealed parcel: anything could be inside, so you open and check it before you use it. any is a parcel you use without opening, hoping it holds what you think. never is a parcel that can never arrive.',
      },
      code: `function parse(json: string): unknown {
  return JSON.parse(json);
}

const data = parse('{"age": 30}');
if (typeof data === "object" && data !== null && "age" in data) {
  console.log(data.age);
}

function log(message: string): void {
  console.log(message);
}

function fail(reason: string): never {
  throw new Error(reason);
}`,
      steps: [
        {
          line: 5,
          text: 'parse returns `unknown`: the text could hold any JSON value, so data could be anything.',
          boxes: [
            { name: 'data', value: 'unknown', kind: 'type' },
            { name: 'data', value: '{age: 30}', kind: 'value' },
          ],
        },
        {
          line: 7,
          text: 'The check on line 6 narrowed data: TypeScript now knows it is an object with an age property, so `data.age` is allowed. age itself is still unknown.',
          boxes: [
            { name: 'data', value: 'object & Record<"age", unknown>', kind: 'type' },
            { name: 'output', value: '30', kind: 'output' },
          ],
        },
        {
          line: 10,
          text: '`void`: log does its job (printing) and gives nothing back.',
          boxes: [{ name: 'log', value: '(message: string) => void', kind: 'type' }],
        },
        {
          line: 14,
          text: '`never`: fail always throws, so it never returns. Code after a call to fail cannot run.',
          boxes: [{ name: 'fail', value: '(reason: string) => never', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Using an unknown value without checking it',
          why: 'unknown means "not checked yet". The compiler stops you from using it until you narrow it.',
          avoid: 'const data: unknown = JSON.parse(text);\nconsole.log(data.age);',
          avoidError: 18046,
          better: 'const data: unknown = JSON.parse(text);\nif (typeof data === "object" && data !== null && "age" in data) {\n  console.log(data.age);\n}',
          context: 'declare const text: string;',
        },
        {
          title: 'Reaching for any',
          why: 'any compiles, but every mistake after it goes unnoticed: here a typo (agee) is not caught.',
          avoid: 'const data: any = JSON.parse(text);\nconsole.log(data.agee.toFixed());',
          better: 'const data: unknown = JSON.parse(text);',
          context: 'declare const text: string;',
        },
      ],
      recap: [
        '`any` turns checking off; avoid it.',
        '`unknown` accepts anything but must be narrowed before use: the safe choice for outside data.',
        '`void` means a function returns nothing useful; `never` means it never returns.',
      ],
    },
    {
      tab: 'Inference',
      title: 'Type inference',
      plain: [
        'You do not have to write every type. When a variable starts with a value, TypeScript works out (infers) its type from that value.',
        '`let count = 0` gives count the type `number`. `const label = "total"` gives label the type `"total"`: because a const can never change, TypeScript keeps the exact text as a literal type.',
        'Inference follows expressions too: the result of adding numbers is a number, and an object built from variables gets an object type from their types.',
        'A good habit: let TypeScript infer local variables, and write types where they act as a contract: function parameters, return types of exported functions, and public APIs.',
      ],
      comparison: {
        title: 'a smart label printer',
        text: 'Put a jar of jam under a smart label printer and it prints "jam" for you. You only write the label yourself when the jar is still empty, or when you want to promise what may go in later.',
      },
      code: `let count = 0;
const label = "total";
const prices = [10, 5];
const total = prices.reduce((sum, p) => sum + p, count);
const order = { label, total };`,
      steps: [
        {
          line: 1,
          text: '`let` can change later, so TypeScript infers the general type number.',
          boxes: [
            { name: 'count', value: 'number', kind: 'type' },
            { name: 'count', value: '0', kind: 'value' },
          ],
        },
        {
          line: 2,
          text: 'A `const` string never changes, so its type is the literal `"total"`: only that exact text.',
          boxes: [{ name: 'label', value: '"total"', kind: 'type' }],
        },
        {
          line: 3,
          text: 'A list of numbers is inferred as `number[]`.',
          boxes: [
            { name: 'prices', value: 'number[]', kind: 'type' },
            { name: 'prices', value: '[10, 5]', kind: 'value' },
          ],
        },
        {
          line: 4,
          text: 'reduce adds the prices, starting from count. Adding numbers gives a number, so total is a number.',
          boxes: [
            { name: 'total', value: 'number', kind: 'type' },
            { name: 'total', value: '15', kind: 'value' },
          ],
        },
        {
          line: 5,
          text: 'Inside an object, properties can be changed, so the label property widens to `string`.',
          boxes: [
            { name: 'order', value: '{ label: string; total: number; }', kind: 'type' },
            { name: 'order', value: '{label: "total", total: 15}', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'let widens a literal you meant to keep',
          why: '`let direction = "up"` infers string, because a let may change. A string is not "up" | "down".',
          avoid: 'let direction = "up";\nconst d: "up" | "down" = direction;',
          avoidError: 2322,
          better: 'const direction = "up";\nconst d: "up" | "down" = direction;',
        },
        {
          title: 'Writing types the compiler already knows',
          why: 'It compiles, but it is noise, and `: string` throws away the more precise literal type.',
          avoid: 'const label: string = "total";',
          better: 'const label = "total";',
        },
      ],
      recap: [
        'TypeScript infers a type from a starting value.',
        '`let` infers a general type; `const` keeps a literal type for strings, numbers and booleans.',
        'Object properties widen, because they can be changed.',
        'Write types on parameters and public APIs; let local variables be inferred.',
      ],
    },
    {
      tab: 'null and undefined',
      title: 'null, undefined and optional values',
      plain: [
        'A value can be missing. JavaScript has two ways to say so: `undefined` (never set) and `null` (set to "nothing" on purpose).',
        'With strict mode, TypeScript makes you handle a missing value before you use it. An optional property, written `email?: string`, has the type `string | undefined`.',
        'Two operators make this short. `?.` (optional chaining) stops and gives undefined when the value on its left is missing. `??` (nullish coalescing) gives a fallback, but only for null or undefined, not for 0 or an empty string.',
        'The `!` after a value (a non-null assertion) tells the compiler "trust me, it is there". It removes the check without adding one, so a missing value still crashes at run time. Prefer a real check.',
      ],
      comparison: {
        title: 'an optional field on a form',
        text: 'A form may leave "email" blank. Before you send a letter, you look whether there is an address, and if not you write "no email" in your notes. ?. is the look, ?? is the note.',
      },
      code: `interface User {
  name: string;
  email?: string;
}

const user: User = { name: "Ada" };
const domain = user.email?.split("@")[1];
const shown = domain ?? "no email";
console.log(shown);`,
      steps: [
        {
          line: 3,
          text: 'The `?` makes email optional: its type is `string | undefined`.',
          boxes: [{ name: 'email', value: 'string | undefined', kind: 'type' }],
        },
        {
          line: 6,
          text: 'Ada has no email. That is allowed, because email is optional.',
          boxes: [{ name: 'user', value: '{name: "Ada"}', kind: 'value' }],
        },
        {
          line: 7,
          text: '`?.` sees that email is missing and stops, so domain is undefined instead of a crash.',
          boxes: [
            { name: 'domain', value: 'string | undefined', kind: 'type' },
            { name: 'domain', value: 'undefined', kind: 'value' },
          ],
        },
        {
          line: 8,
          text: '`??` gives the fallback because domain is undefined. shown is always a string.',
          boxes: [
            { name: 'shown', value: 'string', kind: 'type' },
            { name: 'shown', value: '"no email"', kind: 'value' },
          ],
        },
        {
          line: 9,
          text: 'The program prints the fallback.',
          boxes: [{ name: 'output', value: 'no email', kind: 'output' }],
        },
      ],
      mistakes: [
        {
          title: 'Using an optional value as if it were there',
          why: 'email may be undefined, so reading `.length` straight away is an error.',
          avoid: 'const size = user.email.length;',
          avoidError: 18048,
          better: 'const size = user.email?.length ?? 0;',
          context: 'interface User { name: string; email?: string }\ndeclare const user: User;',
        },
        {
          title: 'Silencing the check with !',
          why: 'It compiles, but when email is missing the program still crashes at run time.',
          avoid: 'const size = user.email!.length;',
          better: 'const size = user.email === undefined ? 0 : user.email.length;',
          context: 'interface User { name: string; email?: string }\ndeclare const user: User;',
        },
      ],
      recap: [
        'With strict mode, a value that may be missing must say so in its type.',
        '`email?: string` is `string | undefined`.',
        '`?.` stops at a missing value; `??` gives a fallback for null or undefined only.',
        'Prefer a real check to the `!` assertion.',
      ],
    },
  ],
};
