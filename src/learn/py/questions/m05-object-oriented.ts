// Senior Interview Challenge, Module 5: Object-oriented Python. Content only. Every snippet and every check runs
// with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'object-oriented', lesson });

export const OBJECT_ORIENTED_QUESTIONS: PyQuestion[] = [
  {
    id: 'm05-q01',
    module: 5,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['MRO', 'super', 'multiple inheritance'],
    prompt: 'Every class calls `super().__init__()`. What does `Both()` print?',
    code: `class Base:
    def __init__(self):
        print('Base')

class Left(Base):
    def __init__(self):
        print('Left')
        super().__init__()

class Right(Base):
    def __init__(self):
        print('Right')
        super().__init__()

class Both(Left, Right):
    def __init__(self):
        print('Both')
        super().__init__()

Both()`,
    codeOutput: 'Both\nLeft\nRight\nBase\n',
    options: [
      '`Both`, `Left`, `Base`, `Right`, `Base`: each parent runs its own chain.',
      '`Both`, `Left`, `Right`, `Base`: super() follows Both\'s MRO, so Left\'s super() is Right, and Base runs once.',
      '`Both`, `Left`, `Base`: super() in Left always means Base.',
      'TypeError: two parents cannot share a base class.',
    ],
    answer: 1,
    explain: [
      'That would happen with explicit `Base.__init__(self)` calls; cooperative super() visits each class once.',
      'Right. Both.__mro__ is Both, Left, Right, Base, object. super() means "the next class in the MRO of the actual object", so Left hands over to Right.',
      'super() is not "my parent": inside a Both object, Left\'s next class is Right.',
      'Diamonds are allowed; C3 linearisation orders them.',
    ],
    lesson: L(3),
    checks: [{ code: 'class Base: pass\nclass Left(Base): pass\nclass Right(Base): pass\nclass Both(Left, Right): pass\nprint([c.__name__ for c in Both.__mro__])', output: "['Both', 'Left', 'Right', 'Base', 'object']\n", shows: 'the MRO behind the order' }],
  },
  {
    id: 'm05-q02',
    module: 5,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['__eq__', '__hash__', 'sets'],
    prompt: 'After adding `__eq__` to a value class, code that builds a set of these objects starts failing. Why?',
    code: `class Money:
    def __init__(self, cents):
        self.cents = cents
    def __eq__(self, other):
        return self.cents == other.cents

print({Money(100)})`,
    codeRaises: 'TypeError',
    options: [
      'Sets need `__lt__` to keep items in order.',
      'Objects with `__init__` arguments cannot go into sets.',
      '`__eq__` must return NotImplemented, not a bool.',
      'Defining `__eq__` sets `__hash__` to None, making the class unhashable. Define `__hash__` from the same fields (and keep them immutable), or use `@dataclass(frozen=True)`.',
    ],
    answer: 3,
    explain: [
      'Sets are hash tables; they never order their items.',
      'Any hashable object can be a set member.',
      'Returning a bool is fine; NotImplemented is for types you cannot compare.',
      'Right. Python removes the inherited identity hash because equal objects must hash equally. A frozen dataclass writes both methods consistently.',
    ],
    lesson: L(2),
    checks: [
      { code: 'from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Money:\n    cents: int\nprint(len({Money(100), Money(100)}))', output: '1\n', shows: 'a frozen dataclass is hashable and dedupes' },
      { code: 'class Money:\n    def __eq__(self, o):\n        return True\nprint(Money.__hash__)', output: 'None\n', shows: '__hash__ is set to None' },
    ],
  },
  {
    id: 'm05-q03',
    module: 5,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['class attributes', 'instance attributes', 'shadowing'],
    prompt: 'What does this print?',
    code: `class Counter:
    count = 0
    def inc(self):
        self.count += 1

a, b = Counter(), Counter()
a.inc()
a.inc()
print(a.count, b.count, Counter.count)`,
    codeOutput: '2 0 0\n',
    options: [
      '`2 0 0`: `self.count += 1` reads the class value, then writes a new instance attribute on a, shadowing the class one.',
      '`2 2 2`: count is shared by every instance.',
      '`2 0 2`: the class attribute counts every increment.',
      'AttributeError: count is not set in `__init__`.',
    ],
    answer: 0,
    explain: [
      'Right. Reading falls back to the class; writing through self always creates or updates the instance attribute. Only a mutable class attribute changed in place (like a list) is shared.',
      'The int on the class is never changed; a gets its own count.',
      'Counter.count is never assigned, so it stays 0.',
      'Reading self.count finds the class attribute, so no error.',
    ],
    lesson: L(1),
    checks: [{ code: 'class C:\n    count = 0\n    def inc(self):\n        self.count += 1\na = C()\na.inc()\nprint("count" in vars(a), vars(C)["count"])', output: 'True 0\n', shows: 'a now has its own count; the class still has 0' }],
  },
  {
    id: 'm05-q04',
    module: 5,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['property', 'read-only', 'encapsulation'],
    prompt: 'An Order exposes `total`, computed from its items. Callers sometimes assign to it by mistake. What is the best design?',
    code: `class Order:
    def __init__(self, items):
        self._items = items

    @property
    def total(self):
        return sum(self._items)

o = Order([2, 3])
try:
    o.total = 100
except AttributeError:
    print('read-only', o.total)`,
    codeOutput: 'read-only 5\n',
    options: [
      'Store total in `__init__` and update it on every change by hand.',
      'Name it `_total` so callers know not to touch it.',
      'A property with no setter: reading works like an attribute, assignment raises AttributeError, and the value is always computed from the items.',
      'Add a `get_total()` method and remove the attribute.',
    ],
    answer: 2,
    explain: [
      'A stored total goes stale the moment someone forgets to update it, and can still be assigned.',
      'An underscore is a convention only; nothing stops assignment.',
      'Right. The property keeps the attribute syntax callers use, cannot drift from the items, and refuses assignment.',
      'A getter method works but changes every caller; a property needs no change.',
    ],
    lesson: L(4),
    checks: [{ code: 'class Order:\n    def __init__(self, items):\n        self._items = items\n    @property\n    def total(self):\n        return sum(self._items)\no = Order([2, 3])\no._items.append(5)\nprint(o.total)', output: '10\n', shows: 'the property follows the items' }],
  },
  {
    id: 'm05-q05',
    module: 5,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['dataclass', 'order', 'field'],
    prompt: 'A release tool picks the newest version with `max()` over `@dataclass(order=True)` objects, but it returns the 1.10 beta instead of 2.0. Why?',
    code: `from dataclasses import dataclass

@dataclass(order=True)
class Version:
    label: str
    major: int
    minor: int

vs = [Version('beta', 1, 10), Version('alpha', 2, 0)]
print(max(vs).label)`,
    codeOutput: 'beta\n',
    options: [
      'order=True compares objects by their id, so the result is random.',
      '`order=True` compares fields as a tuple in declaration order, so label decides first (\'beta\' > \'alpha\'). Put major and minor first, or mark label `field(compare=False)`.',
      'max() ignores `__lt__` and uses `__eq__`.',
      'Dataclasses sort ints as text, so 10 beats 2.',
    ],
    answer: 1,
    explain: [
      'The generated comparisons use the fields, deterministically.',
      'Right. The generated `__lt__` compares (label, major, minor). Field order is part of the ordering contract.',
      'max uses the ordering comparisons the dataclass generated.',
      'ints compare as numbers; the label decided before the numbers were looked at.',
    ],
    lesson: L(5),
    checks: [{ code: "from dataclasses import dataclass, field\n@dataclass(order=True)\nclass Version:\n    label: str = field(compare=False)\n    major: int = 0\n    minor: int = 0\nprint(max([Version('beta', 1, 10), Version('alpha', 2, 0)]).label)", output: 'alpha\n', shows: 'excluding label from comparison picks 2.0' }],
  },
  {
    id: 'm05-q06',
    module: 5,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['__repr__', '__str__', 'containers'],
    prompt: 'What does this print?',
    code: `class P:
    def __str__(self):
        return 'pretty'
    def __repr__(self):
        return 'P()'

print(P(), [P()], f'{P()!r}')`,
    codeOutput: 'pretty [P()] P()\n',
    options: [
      '`pretty [P()] P()`: print uses `__str__`, but a list shows its items with `__repr__`, and `!r` asks for repr.',
      '`pretty [pretty] pretty`: `__str__` is used everywhere once defined.',
      '`P() [P()] P()`: `__repr__` wins whenever both exist.',
      '`pretty [P()] pretty`: `!r` is ignored in f-strings.',
    ],
    answer: 0,
    explain: [
      'Right. `str(obj)` falls back to `__repr__` if there is no `__str__`, but containers always use repr for their items. Give every class a useful `__repr__` first.',
      'Containers format their items with repr, not str.',
      'print calls str(), which uses `__str__` when defined.',
      '`!r` in an f-string calls repr(), so the third value prints as `P()`.',
    ],
    lesson: L(2),
    checks: [{ code: 'class Q:\n    def __repr__(self):\n        return "Q()"\nprint(Q(), str(Q()))', output: 'Q() Q()\n', shows: 'without __str__, str falls back to __repr__' }],
  },
  {
    id: 'm05-q07',
    module: 5,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['classmethod', 'staticmethod', 'alternative constructors'],
    prompt: 'Which kind of method should an alternative constructor such as `from_json` be, and why?',
    code: `class Shape:
    @classmethod
    def unit(cls):
        return cls()

    @staticmethod
    def make():
        return Shape()

class Square(Shape):
    pass

print(type(Square.unit()).__name__, type(Square.make()).__name__)`,
    codeOutput: 'Square Shape\n',
    options: [
      'A staticmethod, because constructors do not need self.',
      'A plain function at module level, because classes should not build themselves.',
      'An instance method, called on a dummy object.',
      'A classmethod: it receives the class it was called on, so `Square.from_json(...)` builds a Square, not the base class.',
    ],
    answer: 3,
    explain: [
      'A staticmethod hard-codes the class it names, so subclasses get the wrong type.',
      'Module functions work, but lose the subclass-aware behaviour and grouping.',
      'Needing an object to make an object defeats the purpose.',
      'Right. `cls` is the class used in the call, so alternative constructors (dict.fromkeys, datetime.fromtimestamp) work for subclasses too.',
    ],
    lesson: L(3),
    checks: [{ code: 'class A:\n    @classmethod\n    def make(cls):\n        return cls.__name__\nclass B(A):\n    pass\nprint(B.make())', output: 'B\n', shows: 'cls is the class used in the call' }],
  },
  {
    id: 'm05-q08',
    module: 5,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['inheritance', 'composition', 'UserDict', 'built-ins'],
    prompt: 'A case-insensitive dict subclasses `dict` and overrides `__setitem__`. Some keys stay upper-case. What happened, and what would you do?',
    code: `class Lower(dict):
    def __setitem__(self, key, value):
        super().__setitem__(key.lower(), value)

d = Lower()
d['A'] = 1
d.update({'B': 2})
print(d)`,
    codeOutput: "{'a': 1, 'B': 2}\n",
    options: [
      'update() is broken in CPython; report a bug.',
      'Keys are lowered lazily, on the first read.',
      'dict\'s C methods (update, the constructor, setdefault) do not call an overridden `__setitem__`. Subclass `collections.UserDict` (or wrap a dict by composition), whose methods go through `__setitem__`.',
      'Override `__getitem__` too, and update will start working.',
    ],
    answer: 2,
    explain: [
      'It is documented behaviour: built-in methods call each other directly in C.',
      'Nothing lowers keys later; B was stored as given.',
      'Right. Inheriting from built-ins gives you their fast C paths, which skip your overrides. UserDict (or composition) routes everything through the methods you define.',
      'update still bypasses `__setitem__`, whatever else you override.',
    ],
    lesson: L(6),
    checks: [{ code: "from collections import UserDict\nclass Lower(UserDict):\n    def __setitem__(self, key, value):\n        super().__setitem__(key.lower(), value)\nd = Lower()\nd['A'] = 1\nd.update({'B': 2})\nprint(dict(d))", output: "{'a': 1, 'b': 2}\n", shows: 'UserDict routes update through __setitem__' }],
  },
  {
    id: 'm05-q09',
    module: 5,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['__getattr__', 'attribute lookup'],
    prompt: 'A config object gives defaults for unknown settings. What does this print?',
    code: `class Config:
    def __init__(self):
        self.debug = False

    def __getattr__(self, name):
        return f'default:{name}'

c = Config()
print(c.debug, c.port)`,
    codeOutput: 'False default:port\n',
    options: [
      '`default:debug default:port`: `__getattr__` runs for every attribute.',
      '`False default:port`: `__getattr__` is called only when normal lookup fails, so real attributes are untouched.',
      '`False` then AttributeError for port.',
      'RecursionError, because `__getattr__` reads self.',
    ],
    answer: 1,
    explain: [
      'That describes `__getattribute__`, which intercepts every lookup.',
      'Right. `__getattr__` is the fallback after the instance, the class and its bases have been searched. That makes it safe for defaults and proxies.',
      'The fallback supplies port, so there is no AttributeError.',
      'This `__getattr__` does not read any attribute of self.',
    ],
    lesson: L(2),
    checks: [{ code: 'class C:\n    x = 1\n    def __getattribute__(self, name):\n        return "always"\nprint(C().x)', output: 'always\n', shows: '__getattribute__, by contrast, intercepts everything' }],
  },
  {
    id: 'm05-q10',
    module: 5,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['MRO', 'C3', 'TypeError'],
    prompt: 'Defining this class fails at import time. Why?',
    code: `class A:
    pass

class B(A):
    pass

class C(A, B):
    pass`,
    codeRaises: 'TypeError',
    options: [
      'No consistent method resolution order exists: listing A before B contradicts B being a subclass of A. List the more specific base first (`class C(B, A)`), or just `class C(B)`.',
      'A class may not inherit from the same class twice.',
      'Empty classes cannot be used as bases.',
      'Multiple inheritance is not allowed when a base has a base.',
    ],
    answer: 0,
    explain: [
      'Right. C3 linearisation requires every class to come before its own bases. A before B and B before A cannot both hold, so Python refuses to build the class.',
      'C inherits from A and B, which are different classes; the problem is their order.',
      'Empty classes are fine bases.',
      'Diamonds and deeper trees are allowed when an order exists.',
    ],
    lesson: L(3),
    checks: [{ code: 'class A: pass\nclass B(A): pass\nclass C(B, A): pass\nprint([k.__name__ for k in C.__mro__])', output: "['C', 'B', 'A', 'object']\n", shows: 'the specific base first works' }],
  },
];
