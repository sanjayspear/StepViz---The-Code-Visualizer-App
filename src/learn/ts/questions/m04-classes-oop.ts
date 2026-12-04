// Senior Interview Challenge, Module 4: Classes and OOP. Content only; checked by
// tests/learnts-questions.spec.ts.
import type { Question } from '../types';

const L = 'classes-and-oop';

export const CLASSES_OOP_QUESTIONS: Question[] = [
  {
    id: 'm04-q01',
    module: 4,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['structural typing', 'private'],
    prompt: 'Two unrelated classes have exactly the same members. In which case does assigning a B to an A variable fail?',
    code: `class A { private id = 1 }
class B { private id = 1 }
const a: A = new B();`,
    codeErrors: [2322],
    options: [
      'Never: TypeScript is structural, so identical shapes are always compatible.',
      'Only when the classes are in different files.',
      'When they have a private or protected member: those make class types nominal, so A and B are incompatible even with the same shape.',
      'Only when strictPropertyInitialization is on.',
    ],
    answer: 2,
    explain: [
      'Structural typing holds for public members only.',
      'Files do not matter: compatibility depends on the members only.',
      'Right. A private member is tied to the class that declares it, so only that class (and its subclasses) can provide it. Classes with only public members stay structurally compatible.',
      'That flag is about field initialisation, not compatibility.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'class A { id = 1 }\nclass B { id = 1 }\nconst a: A = new B();', shows: 'public-only classes are structurally compatible' },
      { code: 'class A { private id = 1 }\nclass B { private id = 1 }\nconst a: A = new B();', errors: [2322], shows: 'a private member makes them nominal' },
    ],
  },
  {
    id: 'm04-q02',
    module: 4,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['#private', 'private', 'run time'],
    prompt: 'What does this print?',
    code: `class Session {
  private token = "t";
  #secret = "s";
}
console.log(JSON.stringify(new Session()));`,
    options: ['`{}`', '`{"token":"t","secret":"s"}`', '`{"token":"t"}`', '`{"#secret":"s"}`'],
    answer: 2,
    explain: [
      'TypeScript\'s private does not hide anything at run time.',
      '#secret is a real JavaScript private field; it is not an own property, so JSON.stringify never sees it.',
      'Right. `private` is a compile-time rule: token is an ordinary property at run time. `#secret` is private in JavaScript itself.',
      'Private fields are not properties and have no "#secret" key.',
    ],
    lesson: { slug: L, lesson: 3 },
    checks: [
      {
        code: 'class Session {\n  private token = "t";\n  #secret = "s";\n}\nconsole.log(JSON.stringify(new Session()));',
        output: '{"token":"t"}',
        shows: 'only the TypeScript-private field is serialised',
      },
    ],
  },
  {
    id: 'm04-q03',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['implements', 'contextual typing'],
    prompt: 'The class implements Greeter, yet `name` is reported as implicitly any. Why?',
    code: `interface Greeter {
  greet(name: string): string;
}
class FriendlyGreeter implements Greeter {
  greet(name) {
    return "Hi " + name;
  }
}`,
    codeErrors: [7006],
    options: [
      'implements only checks the finished class against the interface; it does not give the class\'s members their types, so parameters still need annotations.',
      'Methods in classes cannot have inferred types; use arrow functions.',
      'Greeter must be a type alias for implements to work.',
      'The method must be marked public.',
    ],
    answer: 0,
    explain: [
      'Right. A long-requested change ("implements should infer types") was never adopted. Annotate `greet(name: string)`; the implements clause then confirms it matches.',
      'Arrow-function fields would have the same problem.',
      'implements works with interfaces and object type aliases alike; neither types the members.',
      'Members are public by default; visibility does not affect inference.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'interface Greeter {\n  greet(name: string): string;\n}\nclass FriendlyGreeter implements Greeter {\n  greet(name: string) {\n    return "Hi " + name;\n  }\n}',
        shows: 'annotated, it compiles',
      },
    ],
  },
  {
    id: 'm04-q04',
    module: 4,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['abstract classes', 'interfaces'],
    prompt: 'Several report generators must all produce `render(): string`, and all share the same 40 lines of header and footer logic. Which design fits best?',
    options: [
      'An interface `Report { render(): string }` that each generator implements, copying the shared code.',
      'An abstract class with the shared header and footer methods and `abstract renderBody(): string`, which each generator extends.',
      'A type alias with an index signature for the parts.',
      'One class with a switch over a report kind.',
    ],
    answer: 1,
    explain: [
      'An interface carries no code, so the 40 shared lines would be duplicated.',
      'Right. When subclasses share behaviour, an abstract class (template method) holds it once and forces each subclass to fill in its part. Choose an interface when only the shape is shared.',
      'A type alias carries no behaviour either.',
      'A growing switch has to be edited for every new report; extension is safer than modification.',
    ],
    lesson: { slug: L, lesson: 6 },
    checks: [
      {
        code: 'abstract class Report {\n  abstract renderBody(): string;\n  render(): string {\n    return "Header\\n" + this.renderBody() + "\\nFooter";\n  }\n}\nclass Sales extends Report {\n  renderBody() {\n    return "Sales: 10";\n  }\n}\nconsole.log(new Sales().render());',
        output: 'Header\nSales: 10\nFooter',
        shows: 'the shared code lives once in the abstract class',
      },
    ],
  },
  {
    id: 'm04-q05',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['static', 'generics'],
    prompt: 'Why can a static member not use the class\'s type parameter?',
    code: `class Repository<T> {
  static cache: T[] = [];
}`,
    codeErrors: [2302],
    options: [
      'Static members must be readonly.',
      'T is not known until a method is called.',
      'Generic classes cannot have static members.',
      'Static members belong to the class itself, which is shared by every `Repository<User>` and `Repository<Order>`; there is no single T for them.',
    ],
    answer: 3,
    explain: [
      'Static members may be mutable.',
      'T is fixed per object, when it is constructed; the problem is that statics have no object.',
      'Generic classes can have statics, just not ones typed with T.',
      'Right. A static cache shared by all instances would mix users and orders. Give the static its own type parameter on a method, or keep the cache per instance.',
    ],
    lesson: { slug: L, lesson: 4 },
    checks: [
      { code: 'class Repository<T> {\n  cache: T[] = [];\n  static create<U>(): Repository<U> {\n    return new Repository<U>();\n  }\n}', shows: 'per-instance state and a generic static method compile' },
    ],
  },
  {
    id: 'm04-q06',
    module: 4,
    difficulty: 'senior',
    kind: 'code-reading',
    tags: ['polymorphic this', 'builders'],
    prompt: 'A fluent builder returns `this`. What is the type of `b`?',
    code: `class QueryBuilder {
  where(clause: string): this {
    return this;
  }
}
class UserQuery extends QueryBuilder {
  active(): this {
    return this;
  }
}
const b = new UserQuery().where("age > 18");`,
    options: ['`QueryBuilder`', '`this`', '`any`', '`UserQuery`'],
    answer: 3,
    explain: [
      'With a return type of QueryBuilder, the chain would lose `active()`; `this` avoids that.',
      '`this` is resolved to the type of the receiver at the call.',
      'Nothing here is any: every method has a declared return type.',
      'Right. The polymorphic `this` type means "the class of the object this was called on", so chains keep subclass methods: `new UserQuery().where(...).active()` compiles.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'class QueryBuilder {\n  where(clause: string): this {\n    return this;\n  }\n}\nclass UserQuery extends QueryBuilder {\n  active(): this {\n    return this;\n  }\n}\nconst b = new UserQuery().where("age > 18");\ntype _ = Expect<Equal<typeof b, UserQuery>>;\nb.active();',
        shows: 'the chain keeps the subclass type',
      },
    ],
  },
  {
    id: 'm04-q07',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['strictPropertyInitialization', 'constructors'],
    prompt: 'The constructor calls `init()`, which sets `port`, yet the compiler says port is not definitely assigned. Why, and what is the best fix?',
    code: `class Server {
  port: number;
  constructor() {
    this.init();
  }
  init() {
    this.port = 8080;
  }
}`,
    codeErrors: [2564],
    options: [
      'port must be public.',
      'Add `!`: `port!: number`; it is the standard fix.',
      'The check does not follow method calls. Assign port in the constructor (or initialise it where it is declared), so the guarantee is visible.',
      'Make init static.',
    ],
    answer: 2,
    explain: [
      'Visibility is unrelated.',
      '`!` silences the check; if init is later changed or overridden, port can be undefined with no warning.',
      'Right. strictPropertyInitialization only looks at the constructor body itself. Calling an overridable method from a constructor is also risky (a subclass\'s init could run before its own fields exist).',
      'A static method has no this to set.',
    ],
    lesson: { slug: L, lesson: 1 },
    checks: [
      { code: 'class Server {\n  port: number;\n  constructor() {\n    this.port = 8080;\n  }\n}', shows: 'assigned in the constructor, it compiles' },
    ],
  },
  {
    id: 'm04-q08',
    module: 4,
    difficulty: 'staff',
    kind: 'code-reading',
    tags: ['protected'],
    prompt: 'Why does `other.id` fail inside Derived, although id is protected and Derived extends Base?',
    code: `class Base {
  protected id = 1;
}
class Derived extends Base {
  same(other: Base): boolean {
    return other.id === this.id;
  }
}`,
    codeErrors: [2446],
    options: [
      'protected members are only reachable through `this`.',
      'A subclass may only access protected members through an instance of its own class (or a subclass of it), not through any Base: another subclass may treat id differently.',
      'protected is the same as private for fields.',
      'Comparisons of protected fields are not allowed.',
    ],
    answer: 1,
    explain: [
      'Another Derived instance would be fine, so it is not only this.',
      'Right. If `other` could be an unrelated subclass of Base, Derived would be reaching into that class\'s internals. Typing the parameter as Derived makes it compile.',
      'protected members are visible to subclasses; private ones are not.',
      'Comparisons are fine; the access is what fails.',
    ],
    lesson: { slug: L, lesson: 2 },
    checks: [
      { code: 'class Base {\n  protected id = 1;\n}\nclass Derived extends Base {\n  same(other: Derived): boolean {\n    return other.id === this.id;\n  }\n}', shows: 'through a Derived it compiles' },
    ],
  },
  {
    id: 'm04-q09',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['overriding', 'substitutability'],
    prompt: 'Why does this override not compile?',
    code: `class Parser {
  parse(input: string): number {
    return Number(input);
  }
}
class HexParser extends Parser {
  parse(input: number): number {
    return input;
  }
}`,
    codeErrors: [2416],
    options: [
      'Overrides must have exactly the same body length.',
      'Overrides need the override keyword.',
      'Overridden methods cannot change their return type.',
      'A subclass must be usable wherever a Parser is: callers will pass a string, which HexParser.parse no longer accepts.',
    ],
    answer: 3,
    explain: [
      'Bodies are never compared.',
      'override is optional unless noImplicitOverride is on, and it would not fix the type.',
      'A narrower return type is fine; the parameter is the problem here.',
      'Right. This is substitutability: an override may accept more (e.g. `string | number`) but not something else entirely.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'class Parser {\n  parse(input: string): number {\n    return Number(input);\n  }\n}\nclass HexParser extends Parser {\n  parse(input: string | number): number {\n    return typeof input === "number" ? input : parseInt(input, 16);\n  }\n}',
        shows: 'accepting more compiles',
      },
    ],
  },
  {
    id: 'm04-q10',
    module: 4,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['interfaces', 'run time', 'instanceof'],
    prompt: 'A function receives a `Shape` (an interface) and must handle circles specially. Why does `instanceof` fail here, and what should you use?',
    code: `interface Shape { area(): number }
interface Circle extends Shape { radius: number }

function describe(s: Shape) {
  if (s instanceof Circle) {
    return "circle";
  }
  return "shape";
}`,
    codeErrors: [2693],
    options: [
      'Interfaces do not exist at run time, so there is nothing to compare with; add a discriminant (kind) or write a type guard.',
      'instanceof only works with arrays.',
      'Circle must be exported.',
      'instanceof needs a type argument: `s instanceof Circle<Shape>`.',
    ],
    answer: 0,
    explain: [
      'Right. instanceof checks a constructor\'s prototype chain at run time. Interfaces are erased, so use a discriminant property (`kind: "circle"`), an `in` check, or a type guard.',
      'instanceof works with any class.',
      'Exporting does not make an interface exist at run time.',
      'There is no such syntax.',
    ],
    lesson: { slug: L, lesson: 5 },
    checks: [
      {
        code: 'interface Shape { area(): number }\ninterface Circle extends Shape { radius: number }\nfunction describe(s: Shape) {\n  if ("radius" in s) {\n    return "circle";\n  }\n  return "shape";\n}',
        shows: 'an in check works at run time',
      },
    ],
  },
];
