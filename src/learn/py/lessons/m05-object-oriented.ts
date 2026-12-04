// Module 5: Object-oriented Python. Content only: edit the words freely. Each lesson's code really runs in
// StepViz's Python tracer (`npm run learnpy`) and with real CPython (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const OBJECT_ORIENTED: PyModuleLessons = {
  slug: 'object-oriented',
  interview:
    'Expect questions on the MRO and `super()`, `__eq__` with `__hash__`, class versus instance attributes, properties, dataclasses and when to use composition. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Classes',
      title: 'Classes, objects, self and attributes',
      plain: [
        'A class is a blueprint; each object made from it (an instance) has its own data. `Dog(\'Rex\')` calls the class, which runs `__init__` to fill in the new object.',
        '`self` is the object a method is working on. `rex.bark()` is the same as `Dog.bark(rex)`: Python passes the object in for you.',
        'Attributes set on `self` belong to that one object. Attributes written in the class body are shared by every object of the class.',
        'Shared class attributes are fine for constants. A mutable one, such as a list, is shared by all objects, which is rarely what you want.',
      ],
      comparison: {
        title: 'a cookie cutter',
        text: 'The cutter (class) is not a cookie. Each cookie it cuts (object) is separate: icing one leaves the others plain. The shape every cookie shares is like a class attribute.',
      },
      code: `class Dog:
    species = 'dog'

    def __init__(self, name):
        self.name = name
        self.tricks = []

    def learn(self, trick):
        self.tricks.append(trick)

rex = Dog('Rex')
rex.learn('sit')
fido = Dog('Fido')
print(rex.name, rex.tricks, fido.tricks, fido.species)`,
      output: "Rex ['sit'] [] dog\n",
      lineNotes: {
        5: '`self` is the new object; `self.name = name` stores the name on this object only.',
        6: 'Each Dog gets its own new list in `__init__`, so tricks are never shared.',
        9: 'Appending to `self.tricks` changes only rex\'s list.',
      },
      mistakes: [
        {
          title: 'A mutable class attribute',
          why: 'A list written in the class body is shared by every object, so one object\'s change shows up in all of them. Make it in `__init__`.',
          avoid: 'class Dog:\n    tricks = []\n    def learn(self, t):\n        self.tricks.append(t)',
          after: "a, b = Dog(), Dog()\na.learn('sit')\nprint(b.tricks)",
          avoidOutput: "['sit']\n",
          better: 'class Dog:\n    def __init__(self):\n        self.tricks = []\n    def learn(self, t):\n        self.tricks.append(t)',
          betterOutput: '[]\n',
        },
        {
          title: 'Forgetting self',
          why: 'Python passes the object as the first argument. A method without `self` receives one argument too many.',
          avoid: 'class Dog:\n    def bark():\n        return "woof"\n\nDog().bark()',
          avoidRaises: 'TypeError',
          better: 'class Dog:\n    def bark(self):\n        return "woof"\n\nprint(Dog().bark())',
          betterOutput: 'woof\n',
        },
      ],
      recap: [
        'A class is a blueprint; `__init__` fills in each new object.',
        '`self` is the object the method works on.',
        'Instance attributes live on `self`; class attributes are shared.',
        'Never use a mutable class attribute for per-object data.',
      ],
    },
    {
      tab: 'Dunder methods',
      title: 'Special methods: __repr__, __eq__, __hash__, __len__',
      plain: [
        'Methods with double underscores ("dunder" methods) let your objects work with Python\'s own syntax: `__repr__` for how it prints, `__eq__` for `==`, `__len__` for `len()`, `__add__` for `+`.',
        '`__repr__` should show what the object is, ideally as code that would make it again: `Money(5, \'EUR\')`. It is what the debugger, the console and lists show.',
        'If you define `__eq__`, Python sets `__hash__` to None, so objects can no longer go in a set or be dict keys. Define `__hash__` from the same fields, but only if the object never changes.',
        'Return `NotImplemented` from `__eq__` or `__add__` when the other value is a type you do not handle; Python then tries the other side.',
      ],
      comparison: {
        title: 'a universal plug',
        text: 'Dunder methods are the standard plug shapes. Give your object the right plug (`__len__`) and it fits Python\'s sockets (`len()`), like any built-in type.',
      },
      code: `class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

    def __repr__(self):
        return f'Money({self.amount}, {self.currency!r})'

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)

    def __hash__(self):
        return hash((self.amount, self.currency))

a = Money(5, 'EUR')
print(a, a == Money(5, 'EUR'), len({a, Money(5, 'EUR')}))`,
      output: "Money(5, 'EUR') True 1\n",
      lineNotes: {
        7: '`__repr__` decides how the object prints: here as code that would make it again.',
        12: 'Two Money objects are equal when their amount and currency are equal, even though they are different objects.',
        15: '`__hash__` uses the same fields as `__eq__`, so equal objects land on the same spot in a set.',
      },
      mistakes: [
        {
          title: 'Defining __eq__ and expecting sets to work',
          why: 'Defining `__eq__` alone sets `__hash__` to None, so the objects cannot go in a set or be dict keys.',
          avoid: 'class P:\n    def __init__(self, x):\n        self.x = x\n    def __eq__(self, o):\n        return self.x == o.x\n\nprint({P(1)})',
          avoidRaises: 'TypeError',
          better: 'class P:\n    def __init__(self, x):\n        self.x = x\n    def __eq__(self, o):\n        return self.x == o.x\n    def __hash__(self):\n        return hash(self.x)\n\nprint(len({P(1), P(1)}))',
          betterOutput: '1\n',
        },
        {
          title: 'Returning False for an unknown type',
          why: 'Returning False from `__eq__` stops Python asking the other object. `NotImplemented` lets the other side answer.',
          context: 'class Any:\n    def __eq__(self, o):\n        return True',
          avoid: 'class P:\n    def __eq__(self, o):\n        if not isinstance(o, P):\n            return False\n        return True\n\nprint(P() == Any())',
          avoidOutput: 'False\n',
          better: 'class P:\n    def __eq__(self, o):\n        if not isinstance(o, P):\n            return NotImplemented\n        return True\n\nprint(P() == Any())',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'Dunder methods connect your objects to Python syntax.',
        'Give every class a helpful `__repr__`.',
        '`__eq__` without `__hash__` makes objects unhashable.',
        'Return `NotImplemented` for types you do not handle.',
      ],
    },
    {
      tab: 'Inheritance',
      title: 'Inheritance, super() and the MRO',
      plain: [
        '`class Dog(Animal):` makes Dog a kind of Animal: it gets Animal\'s methods and can replace (override) some of them.',
        '`super().method()` calls the next class\'s version of the method, for example to run the parent\'s `__init__` before adding your own fields.',
        'With several parents, Python orders all the classes in a line called the method resolution order (MRO): `Dog.__mro__`. Lookups go along that line; `super()` means "the next one in the MRO", not "my parent".',
        'That is why, in a diamond (two classes sharing a base), each class\'s method still runs once when every class calls `super()`.',
      ],
      comparison: {
        title: 'asking up a chain of managers',
        text: 'When you have a question you ask your own team lead first; only if they cannot answer does it go further up. The MRO is that fixed list of whom to ask, in order, so nobody is asked twice.',
      },
      code: `class Base:
    def hello(self):
        return ['Base']

class Left(Base):
    def hello(self):
        return ['Left'] + super().hello()

class Right(Base):
    def hello(self):
        return ['Right'] + super().hello()

class Both(Left, Right):
    pass

names = [c.__name__ for c in Both.__mro__]
print(names)
print(Both().hello())`,
      output: "['Both', 'Left', 'Right', 'Base', 'object']\n['Left', 'Right', 'Base']\n",
      lineNotes: {
        16: 'The MRO lists Both, then Left, then Right, then Base, then object: every class once.',
        7: 'Both has no hello of its own, so Python takes Left\'s, the next class in the MRO. Inside it, `super()` means the next class after Left in Both\'s MRO: Right, not Base.',
      },
      mistakes: [
        {
          title: 'Forgetting super().__init__()',
          why: 'If a child defines `__init__` without calling the parent\'s, the parent\'s fields are never set.',
          context: 'class Animal:\n    def __init__(self, name):\n        self.name = name',
          avoid: 'class Dog(Animal):\n    def __init__(self, name, breed):\n        self.breed = breed\n\nprint(Dog("Rex", "lab").name)',
          avoidRaises: 'AttributeError',
          better: 'class Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)\n        self.breed = breed\n\nprint(Dog("Rex", "lab").name)',
          betterOutput: 'Rex\n',
        },
        {
          title: 'Calling the parent by name in a diamond',
          why: '`Base.hello(self)` skips the MRO, so in a diamond some classes run twice and others not at all. `super()` follows the MRO.',
          context: 'class Base:\n    def hi(self):\n        print("Base")',
          avoid: 'class L(Base):\n    def hi(self):\n        print("L")\n        Base.hi(self)\nclass R(Base):\n    def hi(self):\n        print("R")\n        Base.hi(self)\nclass B(L, R):\n    def hi(self):\n        L.hi(self)\n        R.hi(self)\n\nB().hi()',
          avoidOutput: 'L\nBase\nR\nBase\n',
          better: 'class L(Base):\n    def hi(self):\n        print("L")\n        super().hi()\nclass R(Base):\n    def hi(self):\n        print("R")\n        super().hi()\nclass B(L, R):\n    pass\n\nB().hi()',
          betterOutput: 'L\nR\nBase\n',
        },
      ],
      recap: [
        'A child class gets the parent\'s methods and may override them.',
        '`super()` calls the next class in the MRO.',
        '`Cls.__mro__` shows the lookup order; each class appears once.',
        'Always call `super().__init__()` in a child\'s `__init__`.',
      ],
    },
    {
      tab: 'Properties',
      title: 'Properties: attributes with rules',
      plain: [
        'A property looks like a plain attribute to the caller (`account.balance`), but runs a method behind the scenes.',
        '`@property` makes a getter; `@balance.setter` runs when someone assigns, so you can check the value first. A property with no setter is read-only.',
        'Start with plain attributes. Because a property is used the same way, you can switch later without changing any caller: no need for `get_x()` and `set_x()` methods.',
        'By convention a leading underscore (`self._balance`) marks the stored value as internal.',
      ],
      comparison: {
        title: 'a bank teller',
        text: 'You ask for your balance and get a number, as if reading it off the wall. Behind the counter the teller checks the books. And they refuse a withdrawal that would go below zero: that is the setter.',
      },
      code: `class Account:
    def __init__(self, balance):
        self.balance = balance

    @property
    def balance(self):
        return self._balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError('balance cannot be negative')
        self._balance = value

acct = Account(10)
acct.balance = 25
try:
    acct.balance = -5
except ValueError as e:
    print(acct.balance, e)`,
      output: '25 balance cannot be negative\n',
      lineNotes: {
        3: 'Even inside `__init__`, `self.balance = ...` goes through the setter, so the check runs for new accounts too.',
        11: 'The setter checks the new value before storing it in `self._balance`. (StepViz hides names that start with an underscore, so the object shows as `Account {}`.)',
        16: 'Assigning to the property calls the setter with value = 25. It passes the check and is stored in `acct._balance`.',
      },
      mistakes: [
        {
          title: 'A property that stores into itself',
          why: 'Assigning `self.balance` inside the balance setter calls the setter again, for ever. Store into a different name, such as `self._balance`.',
          avoid: 'class A:\n    @property\n    def balance(self):\n        return self.balance\n\nA().balance',
          avoidRaises: 'RecursionError',
          better: 'class A:\n    def __init__(self):\n        self._balance = 0\n    @property\n    def balance(self):\n        return self._balance\n\nprint(A().balance)',
          betterOutput: '0\n',
        },
        {
          title: 'Getters and setters by hand',
          why: 'Java-style `get_x()` methods make every caller change when you add a rule. A property keeps `obj.x` working.',
          avoid: 'class T:\n    def __init__(self):\n        self._c = 20\n    def get_celsius(self):\n        return self._c\n\nprint(T().get_celsius())',
          avoidOutput: '20\n',
          better: 'class T:\n    def __init__(self):\n        self._c = 20\n    @property\n    def celsius(self):\n        return self._c\n\nprint(T().celsius)',
          betterOutput: '20\n',
        },
      ],
      recap: [
        '`@property` runs a method when an attribute is read.',
        'A setter can check values; no setter means read-only.',
        'Start with plain attributes; switch to a property when you need a rule.',
        'Store the value under another name, such as `_balance`.',
      ],
    },
    {
      tab: 'Dataclasses',
      title: 'Dataclasses for data-holding classes',
      plain: [
        '`@dataclass` writes `__init__`, `__repr__` and `__eq__` for you from the fields you list with type hints.',
        '`field(default_factory=list)` gives each object its own new list; a plain `= []` default is refused, to stop the shared-list mistake.',
        '`frozen=True` makes objects read-only (and hashable, so they can go in sets). `order=True` adds `<` and friends, comparing fields in order.',
        '`slots=True` (Python 3.10+) uses `__slots__`, so objects take less memory (Module 10).',
      ],
      comparison: {
        title: 'a pre-printed form',
        text: 'Instead of drawing boxes and labels on blank paper every time, you get a printed form: you only fill in the fields. A dataclass prints the form (init, repr, comparisons) for you.',
      },
      code: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class Point:
    x: int
    y: int

@dataclass
class Route:
    name: str
    stops: list[Point] = field(default_factory=list)

r = Route('home')
r.stops.append(Point(1, 2))
print(r, Point(1, 2) == Point(1, 2))`,
      output: "Route(name='home', stops=[Point(x=1, y=2)]) True\n",
      notes: {
        2: 'The decorator line runs first: `dataclass(frozen=True)` gives back the decorator to apply to the class below.',
        3: 'The class body runs: it lists the fields x and y with their types.',
        4: 'The decorator reads the fields and writes `__init__`, `__repr__` and `__eq__`; frozen=True also makes the fields read-only and adds `__hash__`.',
        5: 'Point is now a finished dataclass.',
        8: 'The same for Route: its `stops` field gets a `default_factory`, so each Route makes its own list.',
        10: 'The dataclass wrote `__init__`, so `Route(\'home\')` sets name, and stops gets its own new list from `default_factory`.',
        11: '`Point(1, 2)` is made with its written `__init__` and appended to this route\'s own list.',
        12: 'The written `__repr__` shows every field, and `__eq__` compares field by field, so two separate Point(1, 2) objects are equal.',
      },
      mistakes: [
        {
          title: 'A list default in a dataclass',
          why: 'A plain `= []` would be shared by every object, so dataclasses refuse it with ValueError. Use `field(default_factory=list)`.',
          context: 'from dataclasses import dataclass, field',
          avoid: '@dataclass\nclass Cart:\n    items: list = []',
          avoidRaises: 'ValueError',
          better: '@dataclass\nclass Cart:\n    items: list = field(default_factory=list)\n\nprint(Cart())',
          betterOutput: 'Cart(items=[])\n',
        },
        {
          title: 'Changing a value object',
          why: 'A point or an amount should not change after it is made; `frozen=True` enforces that and makes it hashable.',
          context: 'from dataclasses import dataclass, FrozenInstanceError',
          avoid: '@dataclass\nclass Point:\n    x: int\n\np = Point(1)\np.x = 5\nprint(p)',
          avoidOutput: 'Point(x=5)\n',
          better: '@dataclass(frozen=True)\nclass Point:\n    x: int\n\np = Point(1)\ntry:\n    p.x = 5\nexcept FrozenInstanceError:\n    print("read-only", p)',
          betterOutput: 'read-only Point(x=1)\n',
        },
      ],
      recap: [
        '`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the fields.',
        'Use `field(default_factory=list)` for mutable defaults.',
        '`frozen=True` for read-only, hashable values.',
        '`order=True` adds comparisons; `slots=True` saves memory.',
      ],
    },
    {
      tab: 'ABCs and composition',
      title: 'Abstract base classes and composition',
      plain: [
        'An abstract base class (from `abc`) says which methods every subclass must have. A method marked `@abstractmethod` must be written by the subclass; until it is, the class cannot be used to make objects.',
        'That catches a missing method when the object is made, not later when the method is finally called.',
        'Composition means an object holds other objects and hands work to them ("has a") instead of inheriting from them ("is a"). A Car has an Engine; it is not an Engine.',
        'Prefer composition when you only want to reuse behaviour: it is easier to swap parts (a fake engine in a test) and avoids deep class trees.',
      ],
      comparison: {
        title: 'a job description and a team',
        text: 'An abstract base class is a job description: nobody can be hired until they can do every listed task. Composition is a team: a manager does not become a designer, they have a designer on the team.',
      },
      code: `from abc import ABC, abstractmethod

class Notifier(ABC):
    @abstractmethod
    def send(self, text): ...

class EmailNotifier(Notifier):
    def send(self, text):
        return f'email: {text}'

class Shop:
    def __init__(self, notifier):
        self.notifier = notifier

    def order(self, item):
        return self.notifier.send(f'{item} ordered')

shop = Shop(EmailNotifier())
print(shop.order('pear'))`,
      output: 'email: pear ordered\n',
      lineNotes: {
        18: 'The shop is given a notifier: it has one, rather than being one. A test could pass in a fake notifier instead.',
        16: 'Shop hands the work to whatever notifier it holds: composition.',
      },
      mistakes: [
        {
          title: 'A subclass that forgets an abstract method',
          why: 'The ABC refuses to make an object of a class with an abstract method still missing, so the gap shows up at once.',
          context: 'from abc import ABC, abstractmethod\nclass Notifier(ABC):\n    @abstractmethod\n    def send(self, text): ...',
          avoid: 'class Sms(Notifier):\n    def sned(self, text):\n        return text\n\nSms()',
          avoidRaises: 'TypeError',
          better: 'class Sms(Notifier):\n    def send(self, text):\n        return text\n\nprint(Sms().send("hi"))',
          betterOutput: 'hi\n',
        },
        {
          title: 'Inheriting just to reuse code',
          why: 'A Stack that inherits from list also gets `insert`, `sort` and every other list method, so callers can break its rules. Holding a list keeps the surface small.',
          avoid: 'class Stack(list):\n    def push(self, x):\n        self.append(x)\n\ns = Stack()\ns.push(1)\ns.insert(0, 99)\nprint(s)',
          avoidOutput: '[99, 1]\n',
          better: 'class Stack:\n    def __init__(self):\n        self._items = []\n    def push(self, x):\n        self._items.append(x)\n\ns = Stack()\ns.push(1)\nprint(hasattr(s, "insert"))',
          betterOutput: 'False\n',
        },
      ],
      recap: [
        'ABCs list the methods every subclass must write.',
        'A missing abstract method is caught when the object is made.',
        'Composition: hold objects and hand work to them.',
        'Prefer composition for reuse; inherit for a true "is a".',
      ],
    },
  ],
};
