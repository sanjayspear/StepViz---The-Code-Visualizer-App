// Module 8: Type hints and modern Python. Content only: edit the words freely. Runnable lessons are recorded
// with StepViz's Python tracer (`npm run learnpy`); the mypy lesson is written by hand. All code runs with real
// CPython 3.12+ (tests/learnpy-content.spec.ts). The syntax `def f[T]` and `type X = ...` needs Python 3.12.
import type { PyModuleLessons } from '../types';

export const TYPE_HINTS_MODERN: PyModuleLessons = {
  slug: 'type-hints-modern',
  interview:
    'Expect questions on what type hints do (and do not do) at run time, `Protocol` versus ABCs, generics, `TypedDict`, and `match` patterns. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Type hints',
      title: 'Type hints: what they are and are not',
      plain: [
        'Type hints say what a function expects and returns: `def total(prices: list[float]) -> float:`. They make code easier to read and let editors and checkers such as mypy or pyright find mistakes before the code runs.',
        'Python itself does not enforce them. At run time a wrong type goes straight through; only a checker (or your own validation) catches it.',
        '`X | None` means "an X or None" (older code writes `Optional[X]`). Built-in collections take their item types directly: `list[int]`, `dict[str, float]`, `tuple[int, ...]`.',
        'Hints are for the parts other code sees: function signatures, class fields, module-level values. Local variables usually do not need them; the checker works them out.',
      ],
      comparison: {
        title: 'labels on moving boxes',
        text: 'A box marked "kitchen" tells everyone where it goes, and a careful helper (the checker) will notice a lamp packed in it. But the label does not stop anyone putting the lamp in: the box itself does not check.',
      },
      code: `def average(values: list[float]) -> float | None:
    if not values:
        return None
    return sum(values) / len(values)

good = average([2.0, 4.0])
empty = average([])
odd = average((1, 2))
print(good, empty, odd)`,
      output: '3.0 None 1.5\n',
      lineNotes: {
        1: 'The hints say: a list of floats in, a float or None out. Defining the function checks none of that.',
        8: 'A tuple of ints is not a list of floats, yet it runs: Python does not enforce hints. A checker such as mypy would flag this line.',
      },
      mistakes: [
        {
          title: 'Trusting hints to validate input',
          why: 'Hints are not checked at run time, so text gets through a `int` parameter. Validate data that comes from outside.',
          avoid: 'def double(n: int) -> int:\n    return n * 2\n\nprint(double("4"))',
          avoidOutput: '44\n',
          better: 'def double(n: int) -> int:\n    if not isinstance(n, int):\n        raise TypeError("n must be an int")\n    return n * 2\n\ntry:\n    double("4")\nexcept TypeError as e:\n    print(e)',
          betterOutput: 'n must be an int\n',
        },
        {
          title: 'Hinting a parameter as X but defaulting to None',
          why: '`name: str = None` claims name is always text, but it can be None. Say `str | None`, so checkers make callers handle it.',
          avoid: 'def greet(name: str = None) -> str:\n    return "hi " + (name or "you")\n\nprint(greet.__annotations__["name"])',
          avoidOutput: "<class 'str'>\n",
          better: 'def greet(name: str | None = None) -> str:\n    return "hi " + (name or "you")\n\nprint(greet.__annotations__["name"])',
          betterOutput: 'str | None\n',
        },
      ],
      recap: [
        'Hints document types for readers and checkers.',
        'Python does not enforce them at run time.',
        '`X | None`, `list[int]`, `dict[str, float]`.',
        'Hint the public surface; validate outside data.',
      ],
    },
    {
      tab: 'Generics',
      title: 'Generics, TypeVar and the 3.12 syntax',
      plain: [
        'A generic function works for many types while keeping them connected: "give me a list of T, I give back a T". In Python 3.12+ you write `def first[T](items: list[T]) -> T:`.',
        'Older code declares the type variable first: `T = TypeVar(\'T\')`. Both mean the same to a checker.',
        'A bound limits T: `def biggest[T: float](xs: list[T]) -> T` accepts only number-like types.',
        '`type Pair[T] = tuple[T, T]` (3.12+) defines a type alias. Like every hint, generics are checked by tools, not when the code runs.',
      ],
      comparison: {
        title: 'a lunchbox',
        text: 'A lunchbox does not care what you pack, but whatever goes in is what comes out: pack rice, you get rice. T is "whatever you packed", connecting the input and the output.',
      },
      code: `def first[T](items: list[T]) -> T | None:
    return items[0] if items else None

type Pair[T] = tuple[T, T]

def swap[T](pair: Pair[T]) -> Pair[T]:
    return pair[1], pair[0]

print(first([3, 4]), first(['x']), swap((1, 2)), Pair.__value__)`,
      output: "3 x (2, 1) tuple[T, T]\n",
      lineNotes: {
        1: '`[T]` declares a type variable for this function (Python 3.12+ syntax). Nothing about T is checked when it runs.',
        4: '`type Pair[T] = ...` makes a generic type alias.',
      },
      mistakes: [
        {
          title: 'Using Any where a type variable belongs',
          why: '`Any` disconnects the input from the output, so checkers lose the type. A type variable keeps it: first([1]) is an int. Here the result type is shown as the hint text.',
          context: 'from typing import Any',
          avoid: 'def first(items: list[Any]) -> Any:\n    return items[0]\n\nprint(first.__annotations__["return"])',
          avoidOutput: 'typing.Any\n',
          better: 'def first[T](items: list[T]) -> T:\n    return items[0]\n\nprint(first.__annotations__["return"].__name__)',
          betterOutput: 'T\n',
        },
        {
          title: 'Thinking list[int] checks the items',
          why: '`isinstance(x, list[int])` is not allowed: item types exist only for checkers. Check the items yourself if you must.',
          avoid: 'print(isinstance([1], list[int]))',
          avoidRaises: 'TypeError',
          better: 'xs = [1, 2]\nprint(isinstance(xs, list) and all(isinstance(x, int) for x in xs))',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'Generics connect input and output types.',
        'Python 3.12+: `def f[T](...)` and `type Alias[T] = ...`.',
        'Older code: `T = TypeVar(\'T\')`.',
        'Item types like `list[int]` are not checked at run time.',
      ],
    },
    {
      tab: 'Protocol',
      title: 'Protocol: duck typing a checker understands',
      plain: [
        'Python has always used duck typing: if an object has a `read()` method, you can read from it, whatever its class.',
        '`typing.Protocol` writes that idea down: `class Readable(Protocol): def read(self) -> str: ...`. Any class with a matching `read` counts as Readable for the checker, without inheriting from anything.',
        'That is the difference from an ABC: an ABC needs classes to inherit from it; a Protocol matches by shape (structural typing). It suits code that accepts other people\'s objects.',
        '`@runtime_checkable` lets `isinstance` test a Protocol, but it only checks that the methods exist, not their signatures.',
      ],
      comparison: {
        title: 'a plug socket',
        text: 'The socket does not ask which company made your lamp, only whether the plug fits. A Protocol is the socket\'s shape: anything with the right pins works.',
      },
      code: `from typing import Protocol, runtime_checkable

@runtime_checkable
class Speaker(Protocol):
    def speak(self) -> str: ...

class Duck:
    def speak(self) -> str:
        return 'quack'

class Rock:
    pass

def chorus(things: list[Speaker]) -> list[str]:
    return [t.speak() for t in things]

print(chorus([Duck()]), isinstance(Duck(), Speaker), isinstance(Rock(), Speaker))`,
      output: "['quack'] True False\n",
      lineNotes: {
        7: 'Duck does not inherit from Speaker; it simply has a matching speak method.',
        17: 'With `@runtime_checkable`, isinstance checks that the method exists: Duck has speak, Rock does not.',
      },
      mistakes: [
        {
          title: 'Trusting isinstance with a Protocol',
          why: 'A runtime check only looks for the method names. A class whose `speak` takes different arguments still passes, and fails when called.',
          context: 'from typing import Protocol, runtime_checkable\n@runtime_checkable\nclass Speaker(Protocol):\n    def speak(self) -> str: ...\nclass Odd:\n    def speak(self, loud):\n        return "!"',
          avoid: 'print(isinstance(Odd(), Speaker))\nOdd().speak()',
          avoidRaises: 'TypeError',
          better: 'print(isinstance(Odd(), Speaker), Odd().speak(loud=True))',
          betterOutput: 'True !\n',
        },
        {
          title: 'Forcing inheritance for a simple shape',
          why: 'Requiring callers to inherit from your ABC rejects objects from other libraries that already fit. A Protocol accepts anything with the right methods.',
          context: 'from abc import ABC, abstractmethod\nfrom typing import Protocol, runtime_checkable\nclass Theirs:\n    def speak(self):\n        return "hi"',
          avoid: 'class Speaker(ABC):\n    @abstractmethod\n    def speak(self): ...\n\nprint(isinstance(Theirs(), Speaker))',
          avoidOutput: 'False\n',
          better: '@runtime_checkable\nclass Speaker(Protocol):\n    def speak(self): ...\n\nprint(isinstance(Theirs(), Speaker))',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'A Protocol describes a shape; matching classes need not inherit.',
        'ABCs need inheritance; Protocols match structurally.',
        '`@runtime_checkable` isinstance checks only method names.',
      ],
    },
    {
      tab: 'TypedDict',
      title: 'TypedDict, Literal and Final',
      plain: [
        '`TypedDict` describes a dict with known keys and value types, such as JSON from an API: `class User(TypedDict): name: str; age: int`. At run time it is a plain dict.',
        '`NotRequired[...]` marks keys that may be missing. Checkers then flag a misspelt key or a wrong value type.',
        '`Literal[\'asc\', \'desc\']` allows only those exact values; `Final` marks a name that must not be reassigned.',
        'For data you build yourself, a dataclass is usually better; TypedDict is for dict-shaped data you receive or send.',
      ],
      comparison: {
        title: 'a customs form',
        text: 'A customs form has fixed boxes: name, country, value. A TypedDict is the form\'s layout for your checker: it spots a missing box or a word where a number belongs. The paper itself is still just paper (a dict).',
      },
      code: `from typing import Literal, NotRequired, TypedDict

class User(TypedDict):
    name: str
    age: int
    email: NotRequired[str]

def sort_users(users: list[User], order: Literal['asc', 'desc']) -> list[str]:
    ranked = sorted(users, key=lambda u: u['age'], reverse=order == 'desc')
    return [u['name'] for u in ranked]

people: list[User] = [{'name': 'Ana', 'age': 31}, {'name': 'Bo', 'age': 25}]
print(sort_users(people, 'asc'), type(people[0]).__name__)`,
      output: "['Bo', 'Ana'] dict\n",
      lineNotes: {
        12: 'These are ordinary dicts; the User hint only tells a checker which keys and value types to expect.',
      },
      mistakes: [
        {
          title: 'Expecting TypedDict to check at run time',
          why: 'A TypedDict is a plain dict when the program runs, so a wrong value type goes through. Validate external data (for example with pydantic) at the edge.',
          context: 'from typing import TypedDict\nclass User(TypedDict):\n    age: int',
          avoid: 'u = User(age="old")\nprint(u)',
          avoidOutput: "{'age': 'old'}\n",
          better: 'raw = {"age": "old"}\ntry:\n    u = User(age=int(raw["age"]))\nexcept ValueError:\n    print("age must be a number")',
          betterOutput: 'age must be a number\n',
        },
        {
          title: 'Plain str where only a few values are allowed',
          why: 'With `order: str`, a typo such as "dsc" is accepted and silently sorts the wrong way. `Literal` lets checkers catch it, and a run-time check catches it too.',
          context: 'from typing import Literal, get_args\nOrder = Literal["asc", "desc"]',
          avoid: 'order = "dsc"\nprint(order == "desc")',
          avoidOutput: 'False\n',
          better: 'order = "dsc"\nprint(order in get_args(Order))',
          betterOutput: 'False\n',
        },
      ],
      recap: [
        '`TypedDict` types dict-shaped data; it is a plain dict at run time.',
        '`NotRequired` marks optional keys.',
        '`Literal` allows only listed values; `Final` forbids reassignment.',
        'Prefer dataclasses for your own data.',
      ],
    },
    {
      tab: 'match',
      title: 'Structural pattern matching with match',
      plain: [
        '`match value:` compares a value against patterns, top to bottom; the first `case` that fits runs. It is not just a switch: patterns can take apart lists, dicts and objects.',
        '`case [x, y]:` matches a sequence of two items and binds them; `case {\'type\': \'click\', \'x\': x}:` matches a dict with those keys (extra keys are fine); `case Point(x=0):` matches an object.',
        '`case _:` matches anything (the default). `|` combines alternatives and `if` adds a guard.',
        'A bare name in a pattern captures the value; it never compares against a variable of that name. Compare constants with dotted names (`Color.RED`) or a guard.',
      ],
      comparison: {
        title: 'a mail-sorting machine',
        text: 'Each letter slides past a row of slots shaped for postcards, small parcels, large parcels. It drops into the first slot it fits, and the machine reads the address off it as it goes.',
      },
      code: `def describe(event):
    match event:
        case {'type': 'click', 'x': x, 'y': y}:
            return f'click at {x},{y}'
        case {'type': 'key', 'key': 'q' | 'Q'}:
            return 'quit'
        case [first, *rest] if rest:
            return f'{first} and {len(rest)} more'
        case _:
            return 'unknown'

print(describe({'type': 'click', 'x': 1, 'y': 2}), describe({'type': 'key', 'key': 'Q'}), describe(['a', 'b', 'c']), describe(42))`,
      output: 'click at 1,2 quit a and 2 more unknown\n',
      lineNotes: {
        3: 'A mapping pattern: the dict must have these keys; x and y are bound to their values.',
      },
      mistakes: [
        {
          title: 'Matching against a variable by name',
          why: 'A bare name in a case captures whatever is there; it does not compare. So `case expected:` always matches. Use a guard or a dotted name.',
          context: 'expected = 200\nstatus = 404',
          avoid: 'match status:\n    case expected:\n        print("ok")',
          avoidOutput: 'ok\n',
          better: 'match status:\n    case s if s == expected:\n        print("ok")\n    case _:\n        print("not ok")',
          betterOutput: 'not ok\n',
        },
        {
          title: 'Matching text as a sequence',
          why: 'Sequence patterns do not match str (or bytes), so `case [first, *_]` never fits a string. Match the text itself, or slice it.',
          context: 'word = "hey"',
          avoid: 'match word:\n    case [first, *_]:\n        print(first)\n    case _:\n        print("no match")',
          avoidOutput: 'no match\n',
          better: 'match word[0]:\n    case "h":\n        print("starts with h")',
          betterOutput: 'starts with h\n',
        },
      ],
      recap: [
        '`match` tries cases top to bottom; the first fit runs.',
        'Patterns can take apart sequences, dicts and objects.',
        '`_` is the default; `|` and `if` refine cases.',
        'Bare names capture; they never compare.',
      ],
    },
    {
      tab: 'mypy',
      title: 'Checking types with mypy',
      plain: [
        'mypy (or pyright) reads your code and its hints and reports type mistakes without running anything. Install it in the project (`python -m pip install mypy`) and run `mypy src`.',
        'Turn on strict mode for new code: it requires hints on every function and refuses implicit `Any`. In an old code base, start with the defaults and tighten module by module.',
        'Settings live in pyproject.toml under `[tool.mypy]`. Run the checker in CI and in pre-commit (Module 11), so mistakes are caught before review.',
        'This lesson\'s steps are written by hand: mypy is a separate tool, not something StepViz runs. The code below is real Python that runs; mypy would report the line marked.',
      ],
      comparison: {
        title: 'a proofreader',
        text: 'A proofreader reads the whole manuscript before printing and marks every sentence that does not agree with itself. mypy reads the whole program before it runs and marks every call that does not match its hints.',
      },
      extra: [
        { label: 'In a terminal', lang: 'shell', code: 'python -m pip install mypy\nmypy --strict src' },
        { label: 'pyproject.toml', lang: 'toml', code: '[tool.mypy]\npython_version = "3.12"\nstrict = true' },
      ],
      code: `def parse_port(text: str) -> int:
    return int(text)

port = parse_port('8080')
retries: int = parse_port('3')
label: str = port  # mypy: incompatible types
print(port, retries, label)`,
      output: '8080 3 8080\n',
      runs: false,
      steps: [
        { line: 1, text: 'The hints promise: text in, an int out. mypy uses them to check every call.', boxes: [] },
        { line: 4, text: 'parse_port gets text and gives back an int, so mypy is happy, and port is an int.', boxes: [{ name: 'port', value: '8080', kind: 'value' }] },
        { line: 6, text: 'mypy reports: Incompatible types in assignment (expression has type "int", variable has type "str"). Python runs it anyway.', boxes: [{ name: 'label', value: '8080', kind: 'value' }] },
        { line: 7, text: 'It prints, because hints are not checked at run time. Only the checker catches line 6.', boxes: [{ name: 'output', value: '8080 3 8080', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Silencing the checker with Any or cast',
          why: '`cast` tells the checker to believe you without checking, so a wrong value slips through to run time. Convert or check instead.',
          context: 'from typing import cast',
          avoid: 'value = cast(int, "5")\nprint(value + 1)',
          avoidRaises: 'TypeError',
          better: 'value = int("5")\nprint(value + 1)',
          betterOutput: '6\n',
        },
        {
          title: 'A function without hints in strict code',
          why: 'Without hints, a checker treats the parameters as `Any` and checks nothing inside. Hint the signature so wrong calls are caught.',
          avoid: 'def area(w, h):\n    return w * h\n\nprint(area("ab", 2))',
          avoidOutput: 'abab\n',
          better: 'def area(w: float, h: float) -> float:\n    return w * h\n\nprint(area(3, 2))',
          betterOutput: '6\n',
        },
      ],
      recap: [
        'mypy and pyright check hints without running the code.',
        'Use `--strict` for new code; tighten old code gradually.',
        'Configure in pyproject.toml; run in CI and pre-commit.',
        'Avoid `cast` and `Any` to silence it.',
      ],
    },
  ],
};
