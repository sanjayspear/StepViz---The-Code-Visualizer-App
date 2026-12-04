// Module 7: Advanced type system. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const ADVANCED_TYPES: ModuleLessons = {
  slug: 'advanced-type-system',
  interview:
    'Expect questions on distributive conditional types, `infer`, `satisfies` versus annotations, and branded types. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Conditional types',
      title: 'Conditional types and infer',
      plain: [
        'A conditional type chooses between two types, like a ternary for types: `T extends string ? "text" : "other"`. If T fits string, the result is "text"; otherwise "other".',
        'Inside the condition, `infer` captures part of a type in a new name. `T extends Promise<infer V> ? V : T` pulls out what a promise holds.',
        'This is how built-in utilities work: ReturnType is `T extends (...args: any) => infer R ? R : any`.',
        'Conditional types are resolved when T is known. Inside a generic function, where T is still open, the result stays unresolved.',
      ],
      comparison: {
        title: 'a parcel sorting machine',
        text: 'The machine asks one question: "Is this a letter?" Yes goes to one chute, no to the other. infer is the machine opening the envelope and reading the name inside, so it can sort by it.',
      },
      code: `type Kind<T> = T extends string ? "text" : "other";
type Unwrap<T> = T extends Promise<infer V> ? V : T;
type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => any ? A : never;

type A = Kind<"hi">;
type B = Kind<42>;
type C = Unwrap<Promise<number>>;
type D = FirstArg<(id: string, n: number) => void>;

const label: Kind<"x"> = "text";`,
      steps: [
        {
          line: 5,
          text: '"hi" fits string, so the first branch is chosen.',
          boxes: [{ name: 'A', value: '"text"', kind: 'type', expand: true }],
        },
        {
          line: 6,
          text: '42 does not fit string: the other branch.',
          boxes: [{ name: 'B', value: '"other"', kind: 'type', expand: true }],
        },
        {
          line: 7,
          text: 'infer V captured what the promise holds.',
          boxes: [{ name: 'C', value: 'number', kind: 'type', expand: true }],
        },
        {
          line: 8,
          text: 'infer A captured the type of the first parameter.',
          boxes: [{ name: 'D', value: 'string', kind: 'type', expand: true }],
        },
        {
          line: 10,
          text: 'Conditional types are only types: at run time this is an ordinary string.',
          boxes: [{ name: 'label', value: '"text"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Using infer outside a condition',
          why: 'infer only works in the extends part of a conditional type.',
          avoid: 'type Bad<T> = infer V;',
          avoidError: 1338,
          better: 'type Good<T> = T extends Array<infer V> ? V : never;',
        },
        {
          title: 'Rewriting a built-in',
          why: 'It compiles, but ReturnType, Parameters and Awaited already do this; prefer them.',
          avoid: 'type Ret<F> = F extends (...a: any[]) => infer R ? R : never;\ntype R1 = Ret<() => number>;',
          better: 'type R1 = ReturnType<() => number>;',
        },
      ],
      recap: [
        '`T extends U ? X : Y` picks a type by a condition.',
        '`infer` names part of a type inside the condition.',
        'Many built-in utilities are conditional types.',
      ],
    },
    {
      tab: 'Distributive',
      title: 'Distributive conditional types',
      plain: [
        'When a conditional type checks a bare type parameter (`T extends ...`) and you pass a union, it runs once for each member and joins the results. This is called distribution.',
        'So `ToArray<string | number>` with `T extends any ? T[] : never` is `string[] | number[]`, not `(string | number)[]`.',
        'Distribution is why Exclude works: each member is kept or dropped on its own.',
        'To stop it, wrap both sides in brackets: `[T] extends [any] ? T[] : never` treats the union as one whole.',
      ],
      comparison: {
        title: 'stamping letters one by one',
        text: 'Give a franking machine a stack of letters and it stamps each one separately. Put the stack in one big envelope first and it stamps just the envelope. Brackets are the big envelope.',
      },
      code: `type ToArray<T> = T extends any ? T[] : never;
type ToArrayWhole<T> = [T] extends [any] ? T[] : never;

type Each = ToArray<string | number>;
type Whole = ToArrayWhole<string | number>;

const mixed: Whole = ["a", 1];`,
      steps: [
        {
          line: 4,
          text: 'Distributed: each member becomes its own array type.',
          boxes: [{ name: 'Each', value: 'string[] | number[]', kind: 'type', expand: true }],
        },
        {
          line: 5,
          text: 'Wrapped in brackets: the union is handled as one, giving one array that may mix both.',
          boxes: [{ name: 'Whole', value: '(string | number)[]', kind: 'type', expand: true }],
        },
        {
          line: 7,
          text: 'A Whole may mix strings and numbers; an Each may not.',
          boxes: [{ name: 'mixed', value: '["a", 1]', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Expecting one array from a distributive type',
          why: 'Each is string[] or number[], so a mixed array does not fit.',
          avoid: 'type ToArray<T> = T extends any ? T[] : never;\nconst m: ToArray<string | number> = ["a", 1];',
          avoidError: 2322,
          better: 'type ToArray<T> = [T] extends [any] ? T[] : never;\nconst m: ToArray<string | number> = ["a", 1];',
        },
        {
          title: 'Surprised by never',
          why: 'It compiles, but a distributive type over never gives never (an empty union has no members to run on).',
          avoid: 'type IsString<T> = T extends string ? true : false;\ntype N = IsString<never>;\nconst n: N = true as never;',
          better: 'type IsString<T> = [T] extends [string] ? true : false;\ntype N = IsString<never>;\nconst n: N = true;',
        },
      ],
      recap: [
        'A conditional on a bare type parameter distributes over unions.',
        'Distribution is what makes Exclude and Extract work.',
        'Wrap both sides in `[ ]` to treat a union as one.',
      ],
    },
    {
      tab: 'Mapped types',
      title: 'Mapped types and key remapping',
      plain: [
        'A mapped type builds a new object type by going over keys: `{ [K in keyof T]: T[K] }` copies T. Change the right side and you change every property at once.',
        'Modifiers can be added or removed: `readonly`, `?`, and with a minus, `-readonly` and `-?`. That is how Partial, Readonly and Required are written.',
        'Key remapping with `as` renames keys while mapping. Combined with a template literal type (next lesson), it turns name into getName for every key.',
        'Remapping to never drops a key, which is how you filter properties by their type.',
      ],
      comparison: {
        title: 'a photocopier with settings',
        text: 'A photocopier copies every page of a document, but you can set it to enlarge, add a watermark, or skip blank pages. A mapped type copies every property and applies your settings to each.',
      },
      code: `type User = { name: string; age: number };

type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<K & string>}\`]: () => T[K];
};
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };

type UserGetters = Getters<User>;
type Names = OnlyStrings<User>;

const getters: UserGetters = { getName: () => "Ada", getAge: () => 36 };
const age = getters.getAge();`,
      steps: [
        {
          line: 9,
          text: 'Each key was renamed to a getter, and each value became a function returning the old type.',
          boxes: [{ name: 'UserGetters', value: '{ getName: () => string; getAge: () => number; }', kind: 'type', shape: true }],
        },
        {
          line: 10,
          text: 'Keys whose type is not string were remapped to never, so they were dropped.',
          boxes: [{ name: 'Names', value: '{ name: string; }', kind: 'type', shape: true }],
        },
        {
          line: 13,
          text: 'The getters object must have exactly the generated names.',
          boxes: [
            { name: 'age', value: 'number', kind: 'type' },
            { name: 'age', value: '36', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Using keyof without in',
          why: 'A mapped type needs `[K in keyof T]`; `[K: keyof T]` is an index signature, which cannot take a union of literals.',
          avoid: 'type Copy<T> = { [K: keyof T]: string };',
          avoidError: 1337,
          better: 'type Copy<T> = { [K in keyof T]: string };',
        },
        {
          title: 'Capitalize on a key that may be a symbol',
          why: 'keyof can include number and symbol keys; template literals need strings, so narrow with `K & string`.',
          avoid: 'type Getters<T> = { [K in keyof T as `get${Capitalize<K>}`]: () => T[K] };',
          avoidError: 2344,
          better: 'type Getters<T> = { [K in keyof T as `get${Capitalize<K & string>}`]: () => T[K] };',
        },
      ],
      recap: [
        '`{ [K in keyof T]: ... }` maps over every property.',
        'Add or remove `readonly` and `?` with `+` and `-`.',
        '`as` renames keys; remapping to never drops them.',
      ],
    },
    {
      tab: 'Template literals',
      title: 'Template literal types',
      plain: [
        'Template literal types build string types the way template strings build strings: the template `on${Capitalize<Event>}` turns "click" into "onClick".',
        'With a union inside, you get every combination: `${Size}-${Color}` with two sizes and two colors has four members.',
        'Built-in helpers change case: Uppercase, Lowercase, Capitalize and Uncapitalize.',
        'They can also match strings: with `${infer Name}Changed` in a conditional type, "sizeChanged" gives "size".',
      ],
      comparison: {
        title: 'a name-badge printer',
        text: 'The printer has a template: "Hello, my name is ___". Feed it a list of names and it prints one badge for each. A template literal type prints every string the template can make.',
      },
      code: `type Event = "click" | "focus";
type Handler = \`on\${Capitalize<Event>}\`;
type Size = "sm" | "lg";
type Color = "red" | "blue";
type ClassName = \`\${Size}-\${Color}\`;
type Base<T> = T extends \`\${infer Name}Changed\` ? Name : never;

type Prop = Base<"sizeChanged">;
const cls: ClassName = "lg-blue";`,
      steps: [
        {
          line: 2,
          text: 'Each event becomes a handler name.',
          boxes: [{ name: 'Handler', value: '"onClick" | "onFocus"', kind: 'type', expand: true }],
        },
        {
          line: 5,
          text: 'Two sizes times two colors: four class names.',
          boxes: [{ name: 'ClassName', value: '"sm-red" | "sm-blue" | "lg-red" | "lg-blue"', kind: 'type', expand: true }],
        },
        {
          line: 8,
          text: 'infer matched the part before "Changed".',
          boxes: [{ name: 'Prop', value: '"size"', kind: 'type', expand: true }],
        },
        {
          line: 9,
          text: 'Only the listed combinations are valid strings.',
          boxes: [{ name: 'cls', value: '"lg-blue"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'A string outside the template',
          why: '"md-red" is not one of the combinations, so it is rejected (the compiler even suggests the closest one).',
          avoid: 'const cls: ClassName = "md-red";',
          avoidError: 2820,
          better: 'const cls: ClassName = "sm-red";',
          context: 'type ClassName = `${"sm" | "lg"}-${"red" | "blue"}`;',
        },
        {
          title: 'Exploding unions',
          why: 'It compiles, but every union multiplies the size: three unions of 20 make 8,000 members and slow the compiler.',
          avoid: 'type D = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";\ntype Code = `${D}${D}${D}`;',
          better: 'type Code = `${number}`;',
        },
      ],
      recap: [
        'Template literal types build string types from unions.',
        'Capitalize, Uppercase and friends change case.',
        '`infer` inside a template matches parts of a string type.',
      ],
    },
    {
      tab: 'satisfies and brands',
      title: 'satisfies and branded types',
      plain: [
        '`satisfies` checks that a value fits a type without changing the value\'s own, more precise type. An annotation (`const x: T`) replaces the inferred type with T; satisfies keeps it.',
        'So a config object can be checked against `Record<string, Color>` and still remember that `primary` is a string and `accent` is a tuple.',
        'A branded type adds an invisible tag to a primitive: `type UserId = string & { readonly __brand: "UserId" }`. A plain string or an OrderId no longer fits where a UserId is expected.',
        'Brands are only types; you create them through one checked function, so every UserId in the program has passed that check.',
      ],
      comparison: {
        title: 'a passport stamp',
        text: 'satisfies is a border officer who checks your passport and hands it back unchanged. A brand is the entry stamp: two passports may look alike, but only the stamped one gets you through.',
      },
      code: `type Color = string | [number, number, number];

const palette = {
  primary: "#4338ca",
  accent: [255, 216, 77],
} satisfies Record<string, Color>;

type UserId = string & { readonly __brand: "UserId" };
function toUserId(raw: string): UserId {
  return raw as UserId;
}

const upper = palette.primary.toUpperCase();
const id = toUserId("u-1");`,
      steps: [
        {
          line: 3,
          text: 'satisfies checked every value is a Color, but palette keeps its precise type: primary is a string, accent a tuple.',
          boxes: [{ name: 'palette', value: '{ primary: string; accent: [number, number, number]; }', kind: 'type' }],
        },
        {
          line: 13,
          text: 'Because primary is known to be a string, string methods are allowed. With `: Record<string, Color>` it would be `Color`, and this line would be an error.',
          boxes: [{ name: 'upper', value: '"#4338CA"', kind: 'value' }],
        },
        {
          line: 14,
          text: 'Only toUserId makes a UserId: a plain string will not do where one is needed.',
          boxes: [
            { name: 'id', value: 'UserId', kind: 'type' },
            { name: 'id', value: '"u-1"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Annotating when you wanted satisfies',
          why: 'The annotation widens primary to Color, so string methods are an error.',
          avoid: 'const palette: Record<string, Color> = { primary: "#4338ca" };\npalette.primary.toUpperCase();',
          avoidError: 2339,
          better: 'const palette = { primary: "#4338ca" } satisfies Record<string, Color>;\npalette.primary.toUpperCase();',
          context: 'type Color = string | [number, number, number];',
        },
        {
          title: 'Passing a plain string where a brand is needed',
          why: 'Without going through toUserId, a string is not a UserId.',
          avoid: 'loadUser("u-1");',
          avoidError: 2345,
          better: 'loadUser(toUserId("u-1"));',
          context: 'type UserId = string & { readonly __brand: "UserId" };\ndeclare function toUserId(raw: string): UserId;\ndeclare function loadUser(id: UserId): void;',
        },
      ],
      recap: [
        '`satisfies` checks a value against a type and keeps the precise inferred type.',
        'An annotation replaces the inferred type.',
        'Branded types stop mixing up values with the same primitive type.',
      ],
    },
    {
      tab: 'Variance and recursion',
      title: 'Variance and recursive types',
      plain: [
        'Variance answers: if a Dog is an Animal, is a list of Dogs a list of Animals? For things you only read from (outputs), yes: that is covariance. For things you only write to (inputs), it is the other way round: contravariance.',
        'With strictFunctionTypes (part of strict), a function that handles only Dogs cannot be used where any Animal may be passed in. A function that handles any Animal can be used for Dogs.',
        'TypeScript 4.7 added `in` and `out` markers on type parameters to state this explicitly: `interface Producer<out T>`.',
        'A recursive type refers to itself, which is how you describe trees and JSON: `type Json = string | number | boolean | null | Json[] | { [key: string]: Json }`.',
      ],
      comparison: {
        title: 'vets and pet shops',
        text: 'A shop that sells dogs can stand in for "a shop that sells animals": what comes out is always an animal. But a vet who only treats dogs cannot stand in for "a vet for any animal": a cat may walk in. Outputs and inputs vary in opposite directions.',
      },
      code: `type Animal = { name: string };
type Dog = Animal & { barks: true };

type Handler<T> = (item: T) => void;
const handleAnimal: Handler<Animal> = (a) => console.log(a.name);
const handleDog: Handler<Dog> = handleAnimal;

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
const config: Json = { app: "web", ports: [80, 443] };

handleDog({ name: "Rex", barks: true });`,
      steps: [
        {
          line: 6,
          text: 'A handler for any Animal can safely take a Dog, so it is a valid Handler<Dog>. The other way round would be an error.',
          boxes: [{ name: 'handleDog', value: 'Handler<Dog>', kind: 'type' }],
        },
        {
          line: 8,
          text: 'Json refers to itself: arrays of Json and objects of Json.',
          boxes: [{ name: 'Json', value: 'string | number | boolean | Json[] | { [key: string]: Json; } | null', kind: 'type', expand: true }],
        },
        {
          line: 9,
          text: 'Nested objects and arrays fit, at any depth.',
          boxes: [{ name: 'config', value: '{app: "web", ports: [80, 443]}', kind: 'value' }],
        },
        {
          line: 11,
          text: 'The Dog handler is the Animal handler, so it prints the name.',
          boxes: [{ name: 'output', value: 'Rex', kind: 'output' }],
        },
      ],
      mistakes: [
        {
          title: 'Using a narrow handler where a wide one is needed',
          why: 'A Dog-only handler would crash on a Cat, so strictFunctionTypes rejects it.',
          avoid: 'const handleAnimal: Handler<Animal> = handleDog;',
          avoidError: 2322,
          better: 'const handleAnimal: Handler<Animal> = (a) => console.log(a.name);',
          context: 'type Animal = { name: string };\ntype Dog = Animal & { barks: true };\ntype Handler<T> = (item: T) => void;\ndeclare const handleDog: Handler<Dog>;',
        },
        {
          title: 'A value that does not fit the recursive type',
          why: 'A function is not JSON, at any depth.',
          avoid: 'const config: Json = { onLoad: () => 1 };',
          avoidError: 2322,
          better: 'const config: Json = { onLoad: "init" };',
          context: 'type Json = string | number | boolean | null | Json[] | { [key: string]: Json };',
        },
      ],
      recap: [
        'Outputs are covariant; inputs are contravariant.',
        'strictFunctionTypes checks function parameters that way.',
        'Recursive types describe trees and JSON.',
      ],
    },
  ],
};
