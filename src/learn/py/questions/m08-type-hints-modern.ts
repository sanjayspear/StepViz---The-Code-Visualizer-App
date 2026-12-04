// Senior Interview Challenge, Module 8: Type hints and modern Python. Content only. Every snippet and every check
// runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'type-hints-modern', lesson });

export const TYPE_HINTS_MODERN_QUESTIONS: PyQuestion[] = [
  {
    id: 'm08-q01',
    module: 8,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['dataclasses', 'validation', 'type hints'],
    prompt: 'An API handler builds a dataclass from request JSON, trusting its type hints. What actually happens with bad input, and what would you do?',
    code: `from dataclasses import dataclass

@dataclass
class Signup:
    email: str
    age: int

s = Signup(email='a@x.com', age='ten')
print(s.age, type(s.age).__name__)`,
    codeOutput: 'ten str\n',
    options: [
      'The dataclass raises TypeError for the wrong type.',
      'Nothing checks the hints at run time, so the text slips in. Validate at the edge: a `__post_init__` check, or a validation library such as pydantic.',
      'Python converts "ten" to 10 using the hint.',
      'Hints are checked only in debug mode (`python -X dev`).',
    ],
    answer: 1,
    explain: [
      'Dataclasses use the hints to generate code, not to check values.',
      'Right. Type hints are for tools and readers. Data from outside needs run-time validation; inside the program, a type checker covers the rest.',
      'No conversion happens; the value is stored as given.',
      'Development mode adds warnings, not type checks.',
    ],
    lesson: L(1),
    checks: [{ code: "from dataclasses import dataclass\n@dataclass\nclass Signup:\n    age: int\n    def __post_init__(self):\n        if not isinstance(self.age, int):\n            raise TypeError('age must be an int')\ntry:\n    Signup(age='ten')\nexcept TypeError as e:\n    print(e)", output: 'age must be an int\n', shows: '__post_init__ can validate' }],
  },
  {
    id: 'm08-q02',
    module: 8,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['Protocol', 'ABC', 'structural typing'],
    prompt: 'Your function accepts "anything with a `.read()` method", including objects from third-party libraries you cannot change. Protocol or ABC?',
    code: `from abc import ABC, abstractmethod
from typing import Protocol, runtime_checkable

class TheirStream:
    def read(self):
        return 'data'

class ReaderABC(ABC):
    @abstractmethod
    def read(self): ...

@runtime_checkable
class Reader(Protocol):
    def read(self): ...

print(isinstance(TheirStream(), ReaderABC), isinstance(TheirStream(), Reader))`,
    codeOutput: 'False True\n',
    options: [
      'An ABC, because it is checked at run time and Protocols are not.',
      'Neither: use `Any` for third-party objects.',
      'An ABC, and ask the library authors to inherit from it.',
      'A Protocol: it matches by shape (structural typing), so existing classes qualify without inheriting from anything. An ABC requires inheritance (or registration).',
    ],
    answer: 3,
    explain: [
      'Protocols can be checked too, with `@runtime_checkable` (method names only), and checkers verify them fully.',
      'Any turns off checking for every use of the object.',
      'You cannot change third-party classes, and you should not need to.',
      'Right. Protocols formalise duck typing. ABCs suit your own hierarchies, where you want shared code and enforced subclassing.',
    ],
    lesson: L(3),
    checks: [{ code: 'from abc import ABC, abstractmethod\nclass ReaderABC(ABC):\n    @abstractmethod\n    def read(self): ...\nclass TheirStream:\n    def read(self):\n        return "data"\nReaderABC.register(TheirStream)\nprint(isinstance(TheirStream(), ReaderABC))', output: 'True\n', shows: 'an ABC needs explicit registration' }],
  },
  {
    id: 'm08-q03',
    module: 8,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['match', 'capture patterns', 'constants'],
    prompt: 'This handler will not even compile. Why, and how should constants be matched?',
    code: `NOT_FOUND = 404

def describe(status):
    match status:
        case NOT_FOUND:
            return 'missing'
        case _:
            return 'other'`,
    codeRaises: 'SyntaxError',
    options: [
      'A bare name in a case is a capture pattern that matches anything (it would bind status to a new NOT_FOUND), so the `case _` below can never run and Python refuses it. Match dotted constants (`HTTPStatus.NOT_FOUND`), literals, or use a guard.',
      'match does not support ints.',
      'Constants must be written in lower case inside match.',
      '`case _` must come first.',
    ],
    answer: 0,
    explain: [
      'Right. Only dotted names are compared as values; a plain name always captures. Python spots the unreachable case and raises SyntaxError at compile time.',
      'Int literals match fine: `case 404:`.',
      'Case does not matter; plain names capture whatever their spelling.',
      '`case _` matches everything, so it must come last.',
    ],
    lesson: L(5),
    checks: [{ code: "from http import HTTPStatus\ndef describe(status):\n    match status:\n        case HTTPStatus.NOT_FOUND:\n            return 'missing'\n        case _:\n            return 'other'\nprint(describe(404), describe(200))", output: 'missing other\n', shows: 'a dotted constant is compared, not captured' }],
  },
  {
    id: 'm08-q04',
    module: 8,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['match', 'mapping patterns'],
    prompt: 'What does this event router return?',
    code: `def route(event):
    match event:
        case {'type': 'click'}:
            return 'click handler'
        case {'type': 'click', 'x': x}:
            return f'click at {x}'
        case _:
            return 'ignored'

print(route({'type': 'click', 'x': 5}))`,
    codeOutput: 'click handler\n',
    options: [
      '`click at 5`: the more specific pattern wins.',
      '`ignored`: the dict has an extra key, so the first pattern does not match.',
      '`click handler`: mapping patterns ignore extra keys, and cases are tried top to bottom, so the first one matches.',
      'SyntaxError: two cases cannot both match clicks.',
    ],
    answer: 2,
    explain: [
      'match has no notion of "more specific"; order decides.',
      'A mapping pattern only requires the keys it lists.',
      'Right. Put the more specific mapping first. Extra keys are allowed in mapping patterns (unlike class or sequence patterns, which are exact).',
      'Overlapping cases are allowed; only unreachable capture-alls are rejected.',
    ],
    lesson: L(5),
    checks: [{ code: "match {'type': 'click', 'x': 5}:\n    case {'type': 'click', 'x': x}:\n        print('click at', x)", output: 'click at 5\n', shows: 'the specific pattern matches when it comes first' }],
  },
  {
    id: 'm08-q05',
    module: 8,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['TypedDict', 'runtime'],
    prompt: 'What does this print?',
    code: `from typing import TypedDict

class User(TypedDict):
    name: str
    age: int

u = User(name='ana')
print(u, type(u).__name__)`,
    codeOutput: "{'name': 'ana'} dict\n",
    options: [
      'TypeError: age is required.',
      "`{'name': 'ana'} dict`: a TypedDict is a plain dict at run time; missing keys are only a type checker's concern.",
      "`User(name='ana', age=None)`: missing keys default to None.",
      "`{'name': 'ana', 'age': 0}`: ints default to 0.",
    ],
    answer: 1,
    explain: [
      'Nothing is checked at run time; mypy or pyright would flag the missing key.',
      'Right. TypedDict describes dict shapes for checkers; calling it just builds a dict.',
      'No defaults are filled in.',
      'No defaults are filled in.',
    ],
    lesson: L(4),
    checks: [{ code: "from typing import TypedDict\nclass User(TypedDict):\n    name: str\nprint(User(name='a') == {'name': 'a'})", output: 'True\n', shows: 'it equals an ordinary dict' }],
  },
  {
    id: 'm08-q06',
    module: 8,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['match', 'class patterns', 'dataclasses'],
    prompt: 'What does this print?',
    code: `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def where(p):
    match p:
        case Point(0, 0):
            return 'origin'
        case Point(x, 0):
            return f'on the x axis at {x}'
        case _:
            return 'elsewhere'

print(where(Point(3, 0)), '|', where(Point(0, 0)))`,
    codeOutput: 'on the x axis at 3 | origin\n',
    options: [
      'TypeError: class patterns need keyword arguments.',
      '`elsewhere | elsewhere`: positional patterns compare whole objects.',
      '`on the x axis at 3 | on the x axis at 0`: the second case always wins.',
      '`on the x axis at 3 | origin`: dataclasses set `__match_args__`, so positional patterns match x then y.',
    ],
    answer: 3,
    explain: [
      'Positional class patterns work when the class defines `__match_args__`, which dataclasses do.',
      'Each position is matched against the attribute named in `__match_args__`.',
      'Cases are tried in order; Point(0, 0) matches the first.',
      'Right. `__match_args__ = (\'x\', \'y\')` maps positions to attributes. Literals compare; names capture.',
    ],
    lesson: L(5),
    checks: [{ code: 'from dataclasses import dataclass\n@dataclass\nclass Point:\n    x: int\n    y: int\nprint(Point.__match_args__)', output: "('x', 'y')\n", shows: 'dataclasses define __match_args__' }],
  },
  {
    id: 'm08-q07',
    module: 8,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['StrEnum', 'Literal', 'statuses'],
    prompt: 'Order statuses are plain strings and a typo ("shipd") shipped to production. What is the best modern fix?',
    code: `from enum import StrEnum

class Status(StrEnum):
    PAID = 'paid'
    SHIPPED = 'shipped'

print(Status('shipped') is Status.SHIPPED, Status.PAID == 'paid')
try:
    Status('shipd')
except ValueError:
    print('typo caught')`,
    codeOutput: 'True True\ntypo caught\n',
    options: [
      'Module-level constants such as `SHIPPED = \'shipped\'`.',
      'A comment listing the allowed values.',
      'A `StrEnum` (Python 3.11+): a fixed set of named values that still compare equal to their text (for JSON and databases), and an unknown value raises ValueError.',
      'Upper-case all statuses before comparing.',
    ],
    answer: 2,
    explain: [
      'Constants help, but nothing stops a caller passing any other string.',
      'Comments are not checked by anything.',
      'Right. Members are checked by type checkers and at the boundary (`Status(raw)`), and work as strings where needed. `Literal[...]` is the lighter, checker-only alternative.',
      'Case does not fix spelling mistakes.',
    ],
    lesson: L(4),
    checks: [{ code: "import json\nfrom enum import StrEnum\nclass Status(StrEnum):\n    PAID = 'paid'\nprint(json.dumps({'status': Status.PAID}))", output: '{"status": "paid"}\n', shows: 'members serialise as their text' }],
  },
  {
    id: 'm08-q08',
    module: 8,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['cast', 'type checking', 'runtime'],
    prompt: 'mypy is happy, yet this line crashes in production. Why?',
    code: `from typing import cast

raw = '5'
count = cast(int, raw)
print(count + 1)`,
    codeRaises: 'TypeError',
    options: [
      '`cast` only tells the type checker to trust you; at run time it returns the value unchanged, so text reaches `+ 1`. Convert (`int(raw)`) or validate instead.',
      '`cast` converts lazily, on first use.',
      'mypy was misconfigured; cast would have failed the check.',
      'cast works only on classes, not on built-in types.',
    ],
    answer: 0,
    explain: [
      'Right. cast is a no-op at run time by design. Each cast is a spot where checking is switched off; prefer real conversion or narrowing (`isinstance`).',
      'It never converts anything, now or later.',
      'cast is accepted by mypy precisely because it is an assertion you make.',
      'cast accepts any type, built-in or not.',
    ],
    lesson: L(6),
    checks: [{ code: "from typing import cast\nraw = '5'\nprint(cast(int, raw) is raw)", output: 'True\n', shows: 'cast returns the same object' }],
  },
  {
    id: 'm08-q09',
    module: 8,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['Final', 'runtime'],
    prompt: 'A constant is marked `Final`. What happens when this runs?',
    code: `from typing import Final

MAX_RETRIES: Final = 3
MAX_RETRIES = 4
print(MAX_RETRIES)`,
    codeOutput: '4\n',
    options: [
      'It raises TypeError at the second assignment.',
      'It prints `4`: Final is checked by type checkers, not by Python; mypy reports the reassignment.',
      'It prints `3`: the Final value is kept.',
      'SyntaxError: a Final name cannot appear twice.',
    ],
    answer: 1,
    explain: [
      'Nothing enforces Final at run time.',
      'Right. Like other hints, Final is a promise for tools. Run mypy (or pyright) in CI to make it stick.',
      'The second assignment takes effect.',
      'The parser accepts it; only the checker objects.',
    ],
    lesson: L(4),
    checks: [{ code: 'from typing import Final\nclass Limits:\n    MAX: Final = 1\nLimits.MAX = 2\nprint(Limits.MAX)', output: '2\n', shows: 'Final is not enforced on class attributes either' }],
  },
  {
    id: 'm08-q10',
    module: 8,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['mypy', 'adoption', 'legacy code'],
    prompt: 'You introduce type checking to a 300,000-line untyped code base. What rollout is most likely to succeed?',
    options: [
      'Turn on `--strict` for the whole code base and fix every error before merging anything.',
      'Add `# type: ignore` to every file so CI passes, then remove them later.',
      'Skip checking and rely on hints as documentation only.',
      'Run the checker in CI with lenient defaults everywhere, require strict settings (per module, in pyproject.toml) for new and touched modules, and tighten module by module, starting with the most-used core.',
    ],
    answer: 3,
    explain: [
      'Thousands of errors at once block all other work and teach people to silence the tool.',
      'Blanket ignores hide new errors too, so the check means nothing.',
      'Unchecked hints drift from the code and lose their value.',
      'Right. Gradual typing is designed for this: per-module overrides let strictness ratchet up without a freeze. Typing the core first gives the most inference everywhere else.',
    ],
    lesson: L(6),
    checks: [],
  },
];
