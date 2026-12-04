// Module 4: Classes and OOP. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const CLASSES_OOP: ModuleLessons = {
  slug: 'classes-and-oop',
  interview:
    'Expect questions on `private` versus `#private`, abstract classes versus interfaces, and structural typing of classes. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Classes',
      title: 'Classes with typed fields',
      plain: [
        'A class is a plan for making objects. In TypeScript you declare each field with its type at the top of the class.',
        'With strict mode, every field must get a value: either right where it is declared or in the constructor. This is strictPropertyInitialization, and it stops "undefined is not a function" surprises.',
        'Methods are typed like functions. Inside them, `this` is the object, with the class\'s fields and methods.',
        'You may see `constructor(private name: string)` in other code: a shorthand that declares and sets a field in one go. It needs code generated for it, so newer setups (erasable syntax) prefer writing the field out.',
      ],
      comparison: {
        title: 'a cookie cutter',
        text: 'A class is the cookie cutter; each object is a cookie. The cutter decides the shape, and every cookie it makes has that shape, with its own icing.',
      },
      code: `class Counter {
  count = 0;
  label: string;

  constructor(label: string) {
    this.label = label;
  }

  increment(): number {
    this.count += 1;
    return this.count;
  }
}

const clicks = new Counter("clicks");
const now = clicks.increment();`,
      steps: [
        {
          line: 2,
          text: 'count starts at 0 right where it is declared, so its type is inferred as number.',
          boxes: [{ name: 'count', value: 'number', kind: 'type' }],
        },
        {
          line: 6,
          text: 'label has no starting value, so the constructor must set it; strict mode checks that.',
          boxes: [{ name: 'label', value: 'string', kind: 'type', at: 3 }],
        },
        {
          line: 15,
          text: 'new runs the constructor and gives back a Counter object.',
          boxes: [
            { name: 'clicks', value: 'Counter', kind: 'type' },
            { name: 'clicks', value: 'Counter {count: 0, label: "clicks"}', kind: 'value' },
          ],
        },
        {
          line: 16,
          text: 'increment changes this.count on the clicks object and returns the new count.',
          boxes: [
            { name: 'now', value: 'number', kind: 'type' },
            { name: 'now', value: '1', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'A field that never gets a value',
          why: 'With strict mode, a field with no value and no assignment in the constructor is an error.',
          avoid: 'class User {\n  name: string;\n}',
          avoidError: 2564,
          better: 'class User {\n  name: string;\n  constructor(name: string) {\n    this.name = name;\n  }\n}',
        },
        {
          title: 'Silencing the check with !',
          why: '`name!: string` compiles, but nothing sets it, so it is undefined at run time.',
          avoid: 'class User {\n  name!: string;\n}\nconst len = new User().name.length;',
          better: 'class User {\n  name = "";\n}\nconst len = new User().name.length;',
        },
      ],
      recap: [
        'Declare fields with types; give each a value or set it in the constructor.',
        'Methods are typed like functions; `this` is the object.',
        'Parameter properties are a shorthand that needs generated code.',
      ],
    },
    {
      tab: 'Access modifiers',
      title: 'public, private and protected',
      plain: [
        'Access modifiers say who may use a member. `public` (the default) means anyone. `private` means only code inside the class. `protected` means the class and classes that extend it.',
        'They let you hide details: callers use the methods you choose to offer, and you can change the inside later without breaking them.',
        'These modifiers exist only for the checker. At run time a private field is an ordinary property; JavaScript code (or `obj["secret"]`) can still read it.',
        'For privacy that holds at run time too, use JavaScript\'s own `#private` fields (next lesson).',
      ],
      comparison: {
        title: 'a shop counter',
        text: 'Customers stand at the counter (public). The stock room is staff only (private). The family who own the shop may go in too (protected). It is a rule everyone follows, not a lock on the door.',
      },
      code: `class Account {
  private balance = 0;
  protected owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  deposit(amount: number): number {
    this.balance += amount;
    return this.balance;
  }
}

const acc = new Account("Ada");
const after = acc.deposit(50);`,
      steps: [
        {
          line: 2,
          text: 'balance is private: only Account\'s own methods may touch it.',
          boxes: [{ name: 'balance', value: 'number', kind: 'type' }],
        },
        {
          line: 10,
          text: 'deposit is inside the class, so it may change balance.',
          boxes: [{ name: 'amount', value: 'number', kind: 'type' }],
        },
        {
          line: 16,
          text: 'Callers use the public method. `acc.balance` here would be a compile error.',
          boxes: [
            { name: 'after', value: '50', kind: 'value' },
            { name: 'acc', value: 'Account {balance: 50, owner: "Ada"}', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Reading a private field from outside',
          why: 'private members are only for the class itself.',
          avoid: 'const b = acc.balance;',
          avoidError: 2341,
          better: 'const b = acc.getBalance();',
          context: 'declare class Account {\n  private balance: number;\n  getBalance(): number;\n}\ndeclare const acc: Account;',
        },
        {
          title: 'Thinking private hides data at run time',
          why: 'It compiles: bracket access skips the check, and the value is right there at run time.',
          avoid: 'const b = acc["balance"];',
          better: 'class SafeAccount {\n  #balance = 0;\n  getBalance() {\n    return this.#balance;\n  }\n}',
          context: 'declare class Account {\n  private balance: number;\n}\ndeclare const acc: Account;',
        },
      ],
      recap: [
        'public: anyone; private: the class only; protected: the class and subclasses.',
        'They are checked at compile time and gone at run time.',
        'Use them to keep the inside of a class free to change.',
      ],
    },
    {
      tab: '#private',
      title: '#private fields',
      plain: [
        'JavaScript has its own private fields, written with `#`: `#balance`. They are truly private: no code outside the class can read them, not even with brackets or by listing the object\'s keys.',
        'TypeScript understands them and checks their types like any field.',
        'Use `#private` when the privacy must hold at run time, for example in a library that others use from plain JavaScript. TypeScript\'s `private` is enough when everyone uses TypeScript and you only need the compile-time rule.',
        'A small difference: `#` fields are not seen by `JSON.stringify` and cannot be reached by subclasses.',
      ],
      comparison: {
        title: 'a safe',
        text: '`private` is a "staff only" sign; `#private` is a locked safe. The sign works if people follow it; the safe works even if they do not.',
      },
      code: `class Wallet {
  #coins = 0;

  add(n: number): number {
    this.#coins += n;
    return this.#coins;
  }
}

const w = new Wallet();
const total = w.add(3);
const keys = Object.keys(w);`,
      steps: [
        {
          line: 2,
          text: 'A JavaScript private field: only Wallet\'s own code can reach it.',
          boxes: [{ name: 'w', value: 'Wallet', kind: 'type', at: 10 }],
        },
        {
          line: 11,
          text: 'add changes the private field from inside the class.',
          boxes: [{ name: 'total', value: '3', kind: 'value' }],
        },
        {
          line: 12,
          text: 'The field is invisible from outside: listing the object\'s keys finds nothing.',
          boxes: [
            { name: 'keys', value: 'string[]', kind: 'type' },
            { name: 'keys', value: '[]', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Reading a # field from outside',
          why: 'It is a compile error and would be a syntax error in JavaScript too.',
          avoid: 'class Wallet {\n  #coins = 0;\n}\nconst c = new Wallet().#coins;',
          avoidError: 18013,
          better: 'class Wallet {\n  #coins = 0;\n  get coins() {\n    return this.#coins;\n  }\n}\nconst c = new Wallet().coins;',
        },
        {
          title: 'Expecting a subclass to reach a # field',
          why: '# fields belong to the class that declares them only; a subclass cannot use them.',
          avoid: 'class A {\n  #x = 1;\n}\nclass B extends A {\n  read() {\n    return this.#x;\n  }\n}',
          avoidError: 18013,
          better: 'class A {\n  protected x = 1;\n}\nclass B extends A {\n  read() {\n    return this.x;\n  }\n}',
        },
      ],
      recap: [
        '`#name` fields are private at run time too.',
        'TypeScript checks their types like other fields.',
        'Prefer them when privacy must hold in plain JavaScript.',
      ],
    },
    {
      tab: 'static and readonly',
      title: 'static members and readonly fields',
      plain: [
        'A `static` member belongs to the class itself, not to each object. You use it as `Temperature.freezing`, without new.',
        'Static members suit constants and helper functions that do not need an object, such as factory methods like `Temperature.fromFahrenheit(212)`.',
        'A `readonly` field can be set in its declaration or the constructor, and never again. It documents that the value is fixed once the object exists.',
        'Combining them, `static readonly`, gives you a named constant that lives on the class.',
      ],
      comparison: {
        title: 'a school and its pupils',
        text: 'Each pupil has their own name (a normal field). The school\'s address belongs to the school, shared by everyone (static). A pupil\'s date of birth is set once and never changes (readonly).',
      },
      code: `class Temperature {
  static readonly freezing = 0;
  readonly celsius: number;

  constructor(celsius: number) {
    this.celsius = celsius;
  }

  static fromFahrenheit(f: number): Temperature {
    return new Temperature(Math.round(((f - 32) * 5) / 9));
  }
}

const boiling = Temperature.fromFahrenheit(212);
const cold = boiling.celsius > Temperature.freezing;`,
      steps: [
        {
          line: 2,
          text: 'A constant on the class: `Temperature.freezing`, the same for everyone. static readonly keeps the literal type 0.',
          boxes: [{ name: 'freezing', value: '0', kind: 'type' }],
        },
        {
          line: 14,
          text: 'A static factory: called on the class, it makes an object.',
          boxes: [
            { name: 'boiling', value: 'Temperature', kind: 'type' },
            { name: 'boiling', value: 'Temperature {celsius: 100}', kind: 'value' },
          ],
        },
        {
          line: 15,
          text: 'celsius is read from the object, freezing from the class.',
          boxes: [
            { name: 'cold', value: 'boolean', kind: 'type' },
            { name: 'cold', value: 'true', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Changing a readonly field later',
          why: 'readonly fields can only be set while the object is being made.',
          avoid: 'boiling.celsius = 90;',
          avoidError: 2540,
          better: 'const cooler = new Temperature(90);',
          context: 'declare class Temperature {\n  readonly celsius: number;\n  constructor(celsius: number);\n}\ndeclare const boiling: Temperature;',
        },
        {
          title: 'Reading a static member from an object',
          why: 'static members live on the class, not on each object.',
          avoid: 'const f = boiling.freezing;',
          avoidError: 2576,
          better: 'const f = Temperature.freezing;',
          context: 'declare class Temperature {\n  static readonly freezing: 0;\n}\ndeclare const boiling: Temperature;',
        },
      ],
      recap: [
        '`static` members belong to the class: `ClassName.member`.',
        '`readonly` fields are set once, while the object is made.',
        '`static readonly` is a class-level constant.',
      ],
    },
    {
      tab: 'extends and implements',
      title: 'extends and implements',
      plain: [
        '`extends` makes a class from another class: it inherits the fields and methods and can override them. The subclass calls `super(...)` in its constructor first.',
        '`implements` promises that a class has the shape of an interface. It inherits nothing; it only checks.',
        'A class can extend one class but implement many interfaces.',
        'TypeScript types are structural: any object with the right shape fits an interface, whether or not its class says implements. implements is a check you ask for, so mistakes show up in the class itself.',
      ],
      comparison: {
        title: 'a family recipe and a health certificate',
        text: 'extends is a family recipe passed down: you get it all and can change the spices. implements is a health certificate: an inspector checks your kitchen meets the rules, but gives you nothing.',
      },
      code: `interface Speaker {
  speak(): string;
}

class Animal {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}

class Dog extends Animal implements Speaker {
  speak(): string {
    return this.name + " says woof";
  }
}

const rex = new Dog("Rex");
const line = rex.speak();
const asSpeaker: Speaker = rex;`,
      steps: [
        {
          line: 12,
          text: 'Dog gets name from Animal and promises the Speaker shape.',
          boxes: [{ name: 'Dog', value: 'Dog', kind: 'type' }],
        },
        {
          line: 18,
          text: 'Dog has no constructor of its own, so Animal\'s runs: name is set.',
          boxes: [{ name: 'rex', value: 'Dog {name: "Rex"}', kind: 'value' }],
        },
        {
          line: 19,
          text: 'speak uses the inherited name.',
          boxes: [{ name: 'line', value: '"Rex says woof"', kind: 'value' }],
        },
        {
          line: 20,
          text: 'A Dog fits wherever a Speaker is needed.',
          boxes: [{ name: 'asSpeaker', value: 'Speaker', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'implements without the method',
          why: 'implements checks the class: a missing method is an error right there.',
          avoid: 'interface Speaker {\n  speak(): string;\n}\nclass Cat implements Speaker {}',
          avoidError: 2420,
          better: 'interface Speaker {\n  speak(): string;\n}\nclass Cat implements Speaker {\n  speak() {\n    return "meow";\n  }\n}',
        },
        {
          title: 'Using this before super()',
          why: 'A subclass must call super(...) before it touches this.',
          avoid: 'class Animal {\n  constructor(public name: string) {}\n}\nclass Dog extends Animal {\n  barks: boolean;\n  constructor() {\n    this.barks = true;\n    super("Rex");\n  }\n}',
          avoidError: 17009,
          better: 'class Animal {\n  constructor(public name: string) {}\n}\nclass Dog extends Animal {\n  barks: boolean;\n  constructor() {\n    super("Rex");\n    this.barks = true;\n  }\n}',
        },
      ],
      recap: [
        '`extends` inherits from one class; call `super(...)` first.',
        '`implements` checks a class against interfaces and inherits nothing.',
        'Types are structural: any object with the right shape fits.',
      ],
    },
    {
      tab: 'abstract',
      title: 'Abstract classes',
      plain: [
        'An abstract class is a base class you cannot make objects from directly. It exists to be extended.',
        'It can have finished methods that every subclass shares, and abstract methods with no body that every subclass must write.',
        'Compared with an interface, an abstract class can carry real code and fields; an interface is only a shape. Use an abstract class when subclasses share behaviour, and an interface when they only share a shape.',
        'Abstract is a compile-time idea: in the JavaScript output it is an ordinary class.',
      ],
      comparison: {
        title: 'a form with blanks',
        text: 'A form with printed questions and empty boxes is not a finished document. Each person who fills in the blanks makes a real one. An abstract class is the form; subclasses fill in the blanks.',
      },
      code: `abstract class Shape {
  abstract area(): number;

  describe(): string {
    return "Area: " + this.area();
  }
}

class Square extends Shape {
  side: number;
  constructor(side: number) {
    super();
    this.side = side;
  }
  area(): number {
    return this.side * this.side;
  }
}

const sq = new Square(3);
const text = sq.describe();`,
      steps: [
        {
          line: 2,
          text: 'An abstract method: no body here; every subclass must write it.',
          boxes: [{ name: 'area', value: '() => number', kind: 'type' }],
        },
        {
          line: 4,
          text: 'A finished method shared by all subclasses. It can call area, whatever the subclass does there.',
          boxes: [{ name: 'describe', value: '() => string', kind: 'type' }],
        },
        {
          line: 20,
          text: 'Square fills in area, so it can be made with new.',
          boxes: [{ name: 'sq', value: 'Square {side: 3}', kind: 'value' }],
        },
        {
          line: 21,
          text: 'describe comes from Shape and calls Square\'s area.',
          boxes: [{ name: 'text', value: '"Area: 9"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'new on an abstract class',
          why: 'An abstract class has blanks to fill in, so it cannot be made directly.',
          avoid: 'abstract class Shape {\n  abstract area(): number;\n}\nconst s = new Shape();',
          avoidError: 2511,
          better: 'abstract class Shape {\n  abstract area(): number;\n}\nclass Dot extends Shape {\n  area() {\n    return 0;\n  }\n}\nconst s = new Dot();',
        },
        {
          title: 'A subclass that skips an abstract method',
          why: 'Every abstract method must be written by a non-abstract subclass.',
          avoid: 'abstract class Shape {\n  abstract area(): number;\n}\nclass Dot extends Shape {}',
          avoidError: 2515,
          better: 'abstract class Shape {\n  abstract area(): number;\n}\nclass Dot extends Shape {\n  area() {\n    return 0;\n  }\n}',
        },
      ],
      recap: [
        'Abstract classes cannot be made with new; they are extended.',
        'They mix shared code with abstract methods subclasses must write.',
        'Choose an abstract class for shared behaviour, an interface for a shared shape.',
      ],
    },
  ],
};
