// Module 3: Combining types. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const COMBINING_TYPES: ModuleLessons = {
  slug: 'combining-types',
  interview:
    'Expect questions on discriminated unions, exhaustive checks with `never`, and when a type predicate can lie. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Unions',
      title: 'Union types and typeof narrowing',
      plain: [
        'A union type says a value is one of several types: `string | number` is text or a number.',
        'With a union you may only do what is safe for every member. You cannot call `.toUpperCase()` on `string | number`, because numbers do not have it.',
        'Narrowing makes it specific. After `if (typeof id === "string")`, TypeScript knows id is a string inside the if, and a number in the else.',
        'Narrowing follows your code: returns, throws and else branches all count.',
      ],
      comparison: {
        title: 'a parcel that is a book or a mug',
        text: 'A parcel may hold a book or a mug. You do not try to read it until you have opened it and seen it is the book. typeof is opening the parcel.',
      },
      code: `function label(id: string | number): string {
  if (typeof id === "string") {
    return id.toUpperCase();
  }
  return "#" + id.toFixed(0);
}

const a = label("ab");
const b = label(7);`,
      steps: [
        {
          line: 1,
          text: 'id may be text or a number.',
          boxes: [{ name: 'id', value: 'string | number', kind: 'type' }],
        },
        {
          line: 3,
          text: 'Inside the if, typeof proved it is a string, so `.toUpperCase()` is allowed.',
          boxes: [{ name: 'id', value: 'string', kind: 'type' }],
        },
        {
          line: 5,
          text: 'The string case returned above, so here only number is left.',
          boxes: [{ name: 'id', value: 'number', kind: 'type' }],
        },
        {
          line: 8,
          text: 'Called with text: the first branch runs.',
          boxes: [{ name: 'a', value: '"AB"', kind: 'value' }],
        },
        {
          line: 9,
          text: 'Called with a number: the second branch runs.',
          boxes: [{ name: 'b', value: '"#7"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Using a member-only method on a union',
          why: 'toUpperCase exists on strings only; on `string | number` it is an error until you narrow.',
          avoid: 'function up(id: string | number) {\n  return id.toUpperCase();\n}',
          avoidError: 2339,
          better: 'function up(id: string | number) {\n  return typeof id === "string" ? id.toUpperCase() : String(id);\n}',
        },
        {
          title: 'Casting instead of checking',
          why: '`as string` compiles but checks nothing: a number still crashes at run time.',
          avoid: 'function up(id: string | number) {\n  return (id as string).toUpperCase();\n}',
          better: 'function up(id: string | number) {\n  return String(id).toUpperCase();\n}',
        },
      ],
      recap: [
        '`A | B` is a value of type A or B.',
        'Only operations valid for every member are allowed.',
        '`typeof` checks narrow the union inside each branch.',
      ],
    },
    {
      tab: 'Literals and as const',
      title: 'Literal types and as const',
      plain: [
        'A literal type is one exact value: `"up"`, `42` or `true`. A union of literals lists every allowed value: `"up" | "down"`.',
        'This catches typos. A function that takes `"left" | "right"` rejects `"rigth"` at compile time.',
        '`as const` keeps values exact: string literals stay literals, arrays become readonly tuples, and object properties become readonly with literal types.',
        'With `as const` you can derive a union from data, so the list and the type never drift apart: `type Size = (typeof SIZES)[number]`.',
      ],
      comparison: {
        title: 'a lift with buttons',
        text: 'A lift does not take free text: it has buttons for floors 1, 2 and 3 only. A union of literals is the button panel; as const is the panel printed straight from the building plan.',
      },
      code: `const SIZES = ["small", "medium", "large"] as const;
type Size = (typeof SIZES)[number];

function price(size: Size): number {
  return size === "large" ? 5 : 3;
}

const first = SIZES[0];
const cost = price("medium");`,
      steps: [
        {
          line: 1,
          text: 'as const keeps every string exact and makes the array a readonly tuple.',
          boxes: [{ name: 'SIZES', value: 'readonly ["small", "medium", "large"]', kind: 'type' }],
        },
        {
          line: 2,
          text: 'Indexing the tuple type with number gives the union of its items.',
          boxes: [{ name: 'Size', value: '"small" | "medium" | "large"', kind: 'type', expand: true }],
        },
        {
          line: 8,
          text: 'The first item is known exactly: the literal "small", not just string.',
          boxes: [
            { name: 'first', value: '"small"', kind: 'type' },
            { name: 'first', value: '"small"', kind: 'value' },
          ],
        },
        {
          line: 9,
          text: '"medium" is one of the allowed sizes; "huge" would be a compile error.',
          boxes: [{ name: 'cost', value: '3', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Passing a value outside the union',
          why: 'Only the listed sizes are allowed; a typo or an extra value is caught.',
          avoid: 'price("huge");',
          avoidError: 2345,
          better: 'price("large");',
          context: 'type Size = "small" | "medium" | "large";\ndeclare function price(size: Size): number;',
        },
        {
          title: 'Forgetting as const and losing the literals',
          why: 'Without as const the array is string[], so the derived type is just string.',
          avoid: 'const SIZES = ["small", "large"];\ntype Size = (typeof SIZES)[number];\nconst s: "small" | "large" = "small" as Size;',
          avoidError: 2322,
          better: 'const SIZES = ["small", "large"] as const;\ntype Size = (typeof SIZES)[number];\nconst s: "small" | "large" = "small" as Size;',
        },
      ],
      recap: [
        'Literal types are exact values; a union of them is a fixed set of choices.',
        '`as const` keeps literals and makes arrays and objects readonly.',
        '`(typeof list)[number]` turns a const array into a union.',
      ],
    },
    {
      tab: 'Intersections',
      title: 'Intersection types',
      plain: [
        'An intersection `A & B` is a value that is both A and B at once: it has every property of both.',
        'It is useful for adding to a type without changing it, for example `User & { token: string }` for a logged-in user.',
        'If two parts disagree about the same property (one says string, the other number), that property becomes never, and no real value can fit.',
        'Unions are "one of"; intersections are "all of". It is easy to mix them up, so read `|` as "or" and `&` as "and".',
      ],
      comparison: {
        title: 'a ticket and a wristband',
        text: 'To get into the concert you need a ticket and a wristband. An intersection is the person holding both: they have everything the ticket gives and everything the wristband gives.',
      },
      code: `type User = { id: number; name: string };
type WithToken = { token: string };
type Session = User & WithToken;

const s: Session = { id: 1, name: "Ada", token: "t-1" };
const greeting = "Hi " + s.name + ", token " + s.token;`,
      steps: [
        {
          line: 3,
          text: 'A Session must have every property of User and of WithToken.',
          boxes: [{ name: 'Session', value: 'User & WithToken', kind: 'type', expand: true }],
        },
        {
          line: 5,
          text: 'All three properties are present, so it fits. Leaving out token would be an error.',
          boxes: [{ name: 's', value: '{id: 1, name: "Ada", token: "t-1"}', kind: 'value' }],
        },
        {
          line: 6,
          text: 'Both name (from User) and token (from WithToken) can be used.',
          boxes: [{ name: 'greeting', value: '"Hi Ada, token t-1"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Leaving out part of an intersection',
          why: 'An intersection needs every property of every part.',
          avoid: 'const s: Session = { id: 1, name: "Ada" };',
          avoidError: 2322,
          better: 'const s: Session = { id: 1, name: "Ada", token: "t-1" };',
          context: 'type Session = { id: number; name: string } & { token: string };',
        },
        {
          title: 'Intersecting conflicting types',
          why: 'id cannot be a string and a number at once, so it becomes never and nothing fits.',
          avoid: 'type Bad = { id: string } & { id: number };\nconst b: Bad = { id: 1 };',
          avoidError: 2322,
          better: 'type Good = { id: string | number };\nconst g: Good = { id: 1 };',
        },
      ],
      recap: [
        '`A & B` has all the properties of A and of B.',
        'Use it to extend a type without editing it.',
        'Conflicting property types intersect to never.',
      ],
    },
    {
      tab: 'Narrowing',
      title: 'More ways to narrow',
      plain: [
        'typeof is one way to narrow. TypeScript understands several more checks.',
        '`"swim" in pet` narrows to the members that have a swim property. `x instanceof Date` narrows to Date. Comparing with `===` narrows to the values that can be equal.',
        'Truthiness checks narrow too: after `if (name)`, an `undefined` is ruled out (and so is the empty string, which is a common bug).',
        'All of these work in if, else, early returns, ternaries and switch statements.',
      ],
      comparison: {
        title: 'sorting the post',
        text: 'You sort letters by looking: "has a stamp from abroad?" goes to one pile, "is a parcel?" to another. Each question narrows what the next item could be.',
      },
      code: `type Fish = { swim: () => string };
type Bird = { fly: () => string };

function move(pet: Fish | Bird): string {
  if ("swim" in pet) {
    return pet.swim();
  }
  return pet.fly();
}

const nemo: Fish = { swim: () => "swims" };
const done = move(nemo);`,
      steps: [
        {
          line: 4,
          text: 'pet may be a Fish or a Bird.',
          boxes: [{ name: 'pet', value: 'Fish | Bird', kind: 'type' }],
        },
        {
          line: 6,
          text: 'Only Fish has swim, so after the `in` check pet is a Fish.',
          boxes: [{ name: 'pet', value: 'Fish', kind: 'type' }],
        },
        {
          line: 8,
          text: 'The Fish case returned, so here pet is a Bird.',
          boxes: [{ name: 'pet', value: 'Bird', kind: 'type' }],
        },
        {
          line: 12,
          text: 'nemo is a Fish, so the first branch runs.',
          boxes: [{ name: 'done', value: '"swims"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'A truthiness check that drops valid values',
          why: 'It compiles, but `if (count)` also skips 0, which is a real count.',
          avoid: 'function show(count: number | undefined) {\n  if (count) return "Count: " + count;\n  return "No count";\n}',
          better: 'function show(count: number | undefined) {\n  if (count !== undefined) return "Count: " + count;\n  return "No count";\n}',
        },
        {
          title: 'Calling a member method before narrowing',
          why: 'fly exists only on Bird; on `Fish | Bird` it is an error.',
          avoid: 'function move(pet: Fish | Bird) {\n  return pet.fly();\n}',
          avoidError: 2339,
          better: 'function move(pet: Fish | Bird) {\n  return "fly" in pet ? pet.fly() : pet.swim();\n}',
          context: 'type Fish = { swim: () => string };\ntype Bird = { fly: () => string };',
        },
      ],
      recap: [
        '`in`, `instanceof`, `===` and truthiness checks all narrow.',
        'Narrowing works through if / else, returns, ternaries and switch.',
        'Be careful: a truthiness check also removes 0 and the empty string.',
      ],
    },
    {
      tab: 'Discriminated unions',
      title: 'Discriminated unions',
      plain: [
        'A discriminated union is a union of object types that all share one property with a literal type, often called kind or type. That property tells them apart.',
        'Checking it (`if (shape.kind === "circle")` or a switch) narrows the whole object, so you get exactly that member\'s properties.',
        'Add a default branch that assigns the value to `never`. If someone adds a new member later, that line becomes a compile error, pointing at every switch that needs updating.',
        'This is the standard way to model states (loading, success, error), events and messages.',
      ],
      comparison: {
        title: 'labelled boxes in a warehouse',
        text: 'Every box in the warehouse has a label: "shoes", "books", "lamps". Read the label and you know exactly what is inside and how to unpack it. The kind property is the label.',
      },
      code: `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.round(Math.PI * shape.radius ** 2);
    case "square":
      return shape.side ** 2;
    default: {
      const unreachable: never = shape;
      return unreachable;
    }
  }
}

const a = area({ kind: "square", side: 3 });`,
      steps: [
        {
          line: 5,
          text: 'shape is one of the two members; kind tells which.',
          boxes: [{ name: 'shape', value: 'Shape', kind: 'type' }],
        },
        {
          line: 8,
          text: 'In the "circle" case, shape is narrowed to the circle member, so radius is there.',
          boxes: [{ name: 'shape', value: '{ kind: "circle"; radius: number; }', kind: 'type' }],
        },
        {
          line: 10,
          text: 'In the "square" case it is the square member, with side.',
          boxes: [{ name: 'shape', value: '{ kind: "square"; side: number; }', kind: 'type' }],
        },
        {
          line: 12,
          text: 'Every member is handled, so nothing is left: shape is never here. A new member would make this line an error.',
          boxes: [{ name: 'shape', value: 'never', kind: 'type' }],
        },
        {
          line: 18,
          text: 'A square with side 3: the second case returns 9.',
          boxes: [{ name: 'a', value: '9', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Forgetting a case',
          why: 'With the never check, a member without a case is a compile error instead of a silent bug.',
          avoid: 'function area(s: Shape): number {\n  switch (s.kind) {\n    case "circle": return 1;\n    default: {\n      const unreachable: never = s;\n      return unreachable;\n    }\n  }\n}',
          avoidError: 2322,
          better: 'function area(s: Shape): number {\n  switch (s.kind) {\n    case "circle": return 1;\n    case "square": return 2;\n    default: {\n      const unreachable: never = s;\n      return unreachable;\n    }\n  }\n}',
          context: 'type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };',
        },
        {
          title: 'Optional fields instead of a discriminant',
          why: 'It compiles, but `{ radius?: number; side?: number }` allows both or neither, and every use needs checks.',
          avoid: 'type Shape = { radius?: number; side?: number };\nconst s: Shape = {};',
          better: 'type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };\nconst s: Shape = { kind: "square", side: 2 };',
        },
      ],
      recap: [
        'Give each member a shared literal property (kind) to tell them apart.',
        'Checking kind narrows the whole object.',
        'A default branch assigning to never makes the switch exhaustive.',
      ],
    },
    {
      tab: 'Type predicates',
      title: 'Type predicates and assertion functions',
      plain: [
        'Sometimes a check is too complex for TypeScript to follow, so you put it in a function. A type predicate is a return type like `value is User`: when the function returns true, the caller\'s value is narrowed to User.',
        'TypeScript trusts the predicate without checking it, so the function body must really test what it claims. A wrong predicate is a lie the compiler believes.',
        'Since TypeScript 5.5, simple checks like `filter((x) => x !== null)` infer a predicate by themselves, so the result has no null in it.',
        'An assertion function, `asserts value is User`, throws when the check fails; after the call, the value is narrowed.',
      ],
      comparison: {
        title: 'a ticket inspector',
        text: 'A ticket inspector checks your ticket once at the door; after that, everyone inside is known to have a ticket. A type predicate is the inspector, and an assertion function is one who throws out anyone without a ticket.',
      },
      code: `type User = { name: string };

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" && value !== null &&
    "name" in value && typeof value.name === "string"
  );
}

const data: unknown = { name: "Ada" };
const name = isUser(data) ? data.name : "guest";

const ids = [1, null, 3].filter((x) => x !== null);`,
      steps: [
        {
          line: 3,
          text: '`value is User` is the predicate: a true result means the value is a User.',
          boxes: [{ name: 'isUser', value: '(value: unknown) => value is User', kind: 'type' }],
        },
        {
          line: 11,
          text: 'Where isUser returned true, data is a User, so data.name is allowed.',
          boxes: [
            { name: 'name', value: 'string', kind: 'type' },
            { name: 'name', value: '"Ada"', kind: 'value' },
          ],
        },
        {
          line: 13,
          text: 'filter with a null check: TypeScript 5.5 infers the predicate, so ids has no null in its type.',
          boxes: [
            { name: 'ids', value: 'number[]', kind: 'type' },
            { name: 'ids', value: '[1, 3]', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'A predicate that does not check what it claims',
          why: 'It compiles, and every caller now trusts a value that was never checked.',
          avoid: 'type User = { name: string };\nfunction isUser(value: unknown): value is User {\n  return typeof value === "object";\n}',
          better: 'type User = { name: string };\nfunction isUser(value: unknown): value is User {\n  return typeof value === "object" && value !== null && "name" in value && typeof value.name === "string";\n}',
        },
        {
          title: 'Using a checked value outside the check',
          why: 'The narrowing only holds where the predicate returned true.',
          avoid: 'if (isUser(data)) {}\nconsole.log(data.name);',
          avoidError: 18046,
          better: 'if (isUser(data)) {\n  console.log(data.name);\n}',
          context: 'type User = { name: string };\ndeclare function isUser(value: unknown): value is User;\ndeclare const data: unknown;',
        },
      ],
      recap: [
        '`value is T` narrows the caller\'s value when the function returns true.',
        'The compiler trusts the predicate; the body must really check.',
        '`asserts value is T` throws on failure and narrows after the call.',
      ],
    },
  ],
};
