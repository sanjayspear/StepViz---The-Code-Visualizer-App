// Senior Interview Challenge, Module 7: Iterators, generators, decorators. Content only. Every snippet and every
// check runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'iterators-generators-decorators', lesson });

export const ITERATORS_GENERATORS_DECORATORS_QUESTIONS: PyQuestion[] = [
  {
    id: 'm07-q01',
    module: 7,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['generators', 'exhaustion'],
    prompt: 'A report computes a total and an average from the same generator. What does this print?',
    code: `squares = (x * x for x in range(3))
print(sum(squares), sum(squares))`,
    codeOutput: '5 0\n',
    options: [
      '`5 5`: a generator can be summed as often as you like.',
      '`5 0`: the first sum uses the generator up, so the second sees no values.',
      'TypeError: generators cannot be passed to sum twice.',
      '`0 5`: generators run backwards.',
    ],
    answer: 1,
    explain: [
      'A generator produces each value once; there is no rewind.',
      'Right. Generators are iterators: exhausted after one pass, silently. Use a list when you need the values twice, or a function that makes a fresh generator each time.',
      'Summing an empty generator is allowed; it gives 0.',
      'Values come out in order, once.',
    ],
    lesson: L(2),
    checks: [{ code: 'squares = [x * x for x in range(3)]\nprint(sum(squares), sum(squares))', output: '5 5\n', shows: 'a list can be walked again' }],
  },
  {
    id: 'm07-q02',
    module: 7,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['decorators', 'import time', 'registries'],
    prompt: 'A tiny web framework registers routes with a decorator. What does this print (note: `home` is never called)?',
    code: `routes = {}

def route(path):
    def decorator(fn):
        routes[path] = fn.__name__
        return fn
    return decorator

@route('/home')
def home():
    return 'hi'

print(routes)`,
    codeOutput: "{'/home': 'home'}\n",
    options: [
      "`{'/home': 'home'}`: decorators run when the function is defined, so registration happens at import time.",
      '`{}`: the decorator runs on the first call to home.',
      "`{'/home': 'hi'}`: the decorator stores the result of calling home.",
      'TypeError: route must be applied without arguments.',
    ],
    answer: 0,
    explain: [
      'Right. `@route(\'/home\')` runs `route(...)` and then `decorator(home)` as the def is executed. That is how Flask and FastAPI collect routes.',
      'The decorator itself runs at definition; only a wrapper (if it returned one) would run at call time.',
      'fn is never called here; its name is stored.',
      'route is a decorator factory: it is meant to be called with arguments.',
    ],
    lesson: L(4),
    checks: [{ code: 'calls = []\ndef deco(fn):\n    calls.append("decorated")\n    return fn\n@deco\ndef f():\n    pass\nprint(calls)', output: "['decorated']\n", shows: 'decorating happens at def time' }],
  },
  {
    id: 'm07-q03',
    module: 7,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['yield from', 'generator return'],
    prompt: 'What does this print?',
    code: `def inner():
    yield 1
    return 'done'

def outer():
    result = yield from inner()
    yield result

print(list(outer()))`,
    codeOutput: "[1, 'done']\n",
    options: [
      '`[1]`: a generator\'s return value is thrown away.',
      "`[1, 'done', None]`: yield from adds a None at the end.",
      'SyntaxError: a generator cannot return a value.',
      "`[1, 'done']`: yield from passes inner's values through, and evaluates to inner's return value.",
    ],
    answer: 3,
    explain: [
      'The return value travels in StopIteration, and `yield from` catches it for you.',
      'No extra value is produced.',
      '`return value` in a generator is allowed (since Python 3.3).',
      'Right. `yield from` delegates to the sub-generator and gives back what it returned, which outer then yields.',
    ],
    lesson: L(2),
    checks: [{ code: "def g():\n    yield 1\n    return 'done'\nit = g()\nnext(it)\ntry:\n    next(it)\nexcept StopIteration as e:\n    print(e.value)", output: 'done\n', shows: 'the return value rides on StopIteration' }],
  },
  {
    id: 'm07-q04',
    module: 7,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['iterator protocol', '__iter__'],
    prompt: 'A custom collection works the first time it is looped over and is empty after that. Why?',
    code: `class Countdown:
    def __init__(self, n):
        self.n = n
    def __iter__(self):
        return self
    def __next__(self):
        if self.n == 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1

c = Countdown(2)
print(list(c), list(c))`,
    codeOutput: '[2, 1] []\n',
    options: [
      'list() consumes the object\'s memory, so it can only be called once.',
      'StopIteration is raised too early because n counts down.',
      '`__iter__` returns self, so the object is its own iterator and is used up after one pass. Make `__iter__` a generator (`for i in range(self.n, 0, -1): yield i`) so each loop gets a fresh iterator.',
      '`__next__` must be named `next` in Python 3.',
    ],
    answer: 2,
    explain: [
      'list() only iterates; the state that runs out is self.n.',
      'The first pass gives the right values; the second has nothing left because n is 0.',
      'Right. A collection (iterable) should hand out a new iterator per loop; an iterator is one walk. Writing `__iter__` as a generator does that.',
      'Python 3 uses `__next__`.',
    ],
    lesson: L(1),
    checks: [{ code: 'class Countdown:\n    def __init__(self, n):\n        self.n = n\n    def __iter__(self):\n        for i in range(self.n, 0, -1):\n            yield i\nc = Countdown(2)\nprint(list(c), list(c))', output: '[2, 1] [2, 1]\n', shows: 'a generator __iter__ can be looped again' }],
  },
  {
    id: 'm07-q05',
    module: 7,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['decorators', 'stacking order'],
    prompt: 'What does this print?',
    code: `def bold(fn):
    return lambda: '<b>' + fn() + '</b>'

def italic(fn):
    return lambda: '<i>' + fn() + '</i>'

@bold
@italic
def hi():
    return 'hi'

print(hi())`,
    codeOutput: '<b><i>hi</i></b>\n',
    options: [
      '`<i><b>hi</b></i>`: the top decorator is applied first.',
      '`<b><i>hi</i></b>`: decorators apply bottom-up, `hi = bold(italic(hi))`, so bold is the outer layer.',
      '`<b>hi</b>`: only the top decorator is used.',
      '`hi`: lambdas returned by decorators are ignored.',
    ],
    answer: 1,
    explain: [
      'The decorator nearest the def wraps first; the top one wraps the result.',
      'Right. Stacking reads bottom to top when building, and outside in when calling. Order matters for things like caching before or after a permission check.',
      'Both decorators apply.',
      'The returned lambdas replace the function.',
    ],
    lesson: L(5),
    checks: [{ code: "def bold(fn):\n    return lambda: '<b>' + fn() + '</b>'\ndef italic(fn):\n    return lambda: '<i>' + fn() + '</i>'\ndef hi():\n    return 'hi'\nprint(bold(italic(hi))())", output: '<b><i>hi</i></b>\n', shows: 'the same as calling them by hand' }],
  },
  {
    id: 'm07-q06',
    module: 7,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['context managers', '__exit__', 'suppressed errors'],
    prompt: 'Errors inside a `with Transaction():` block vanish without a trace. The minimal version is below. What is the bug?',
    code: `class Quiet:
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        return True

with Quiet():
    raise ValueError('lost')
print('after')`,
    codeOutput: 'after\n',
    options: [
      '`__exit__` returns True, which tells Python the exception was handled, so it is suppressed. Return None (or False) unless you really mean to swallow it.',
      '`__enter__` should return None.',
      'The with statement only propagates exceptions raised in `__enter__`.',
      'ValueError is caught by print.',
    ],
    answer: 0,
    explain: [
      'Right. A truthy return from `__exit__` suppresses the exception. Clean-up code should return nothing so errors propagate; suppress only specific types on purpose (`contextlib.suppress`).',
      'What `__enter__` returns only sets the `as` target.',
      'Exceptions from the block go through `__exit__`, which decides.',
      'print runs after the block; the error was already suppressed.',
    ],
    lesson: L(6),
    checks: [{ code: "class Clean:\n    def __enter__(self):\n        return self\n    def __exit__(self, *exc):\n        print('cleaned')\ntry:\n    with Clean():\n        raise ValueError('kept')\nexcept ValueError as e:\n    print(e)", output: 'cleaned\nkept\n', shows: 'returning None cleans up and lets the error through' }],
  },
  {
    id: 'm07-q07',
    module: 7,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['generators', 'pipelines', 'laziness'],
    prompt: 'A data pipeline chains two generators. In what order do the prints appear?',
    code: `def read():
    for x in [1, 2]:
        print('read', x)
        yield x

def double(xs):
    for x in xs:
        print('double', x)
        yield x * 2

for y in double(read()):
    print('got', y)`,
    codeOutput: 'read 1\ndouble 1\ngot 2\nread 2\ndouble 2\ngot 4\n',
    options: [
      'read 1, read 2, double 1, double 2, got 2, got 4: each stage finishes before the next starts.',
      'got 2, got 4 only: generator prints are suppressed.',
      'double 1, read 1, got 2, ...: the outer generator runs first.',
      'read 1, double 1, got 2, read 2, double 2, got 4: each value travels through the whole pipeline before the next is read.',
    ],
    answer: 3,
    explain: [
      'That is what lists would do. Generators are lazy: nothing is read until the loop asks.',
      'Prints inside generators run when the generator resumes.',
      'double cannot print a value before read has produced it.',
      'Right. The for loop pulls one value from double, which pulls one from read. Memory stays constant however long the input is.',
    ],
    lesson: L(2),
    checks: [{ code: 'def read():\n    for x in [1, 2]:\n        print("read", x)\n        yield x\nitems = list(read())\nprint(items)', output: 'read 1\nread 2\n[1, 2]\n', shows: 'list() pulls everything first' }],
  },
  {
    id: 'm07-q08',
    module: 7,
    difficulty: 'senior',
    kind: 'performance',
    tags: ['generator expressions', 'memory'],
    prompt: 'A job sums the squares of 100 million numbers with `sum([n * n for n in range(N)])` and is killed for memory. What is the fix?',
    code: `import sys
N = 100_000
as_list = [n * n for n in range(N)]
as_gen = (n * n for n in range(N))
print(sys.getsizeof(as_gen) < sys.getsizeof(as_list), sum(as_gen) == sum(as_list))`,
    codeOutput: 'True True\n',
    options: [
      'Use `numpy.sum` on the list.',
      'Call `gc.collect()` after building the list.',
      'Drop the brackets: `sum(n * n for n in range(N))` feeds values one at a time, so memory stays small whatever N is.',
      'Use a set comprehension, which stores less.',
    ],
    answer: 2,
    explain: [
      'The list still has to be built in memory first.',
      'The list is in use while summing; nothing is garbage.',
      'Right. A generator expression is a small object that makes each value on demand; the list holds all N results at once.',
      'A set stores just as many items, plus hashing overhead (and drops duplicates).',
    ],
    lesson: L(2),
    checks: [],
  },
  {
    id: 'm07-q09',
    module: 7,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['functools.wraps', 'introspection', 'signature'],
    prompt: 'FastAPI and pytest read a function\'s signature. After you add a timing decorator, they see `(*args, **kwargs)`. What fixes it?',
    code: `import functools, inspect

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

@timed
def greet(name: str, excited: bool = False): ...

print(greet.__name__, inspect.signature(greet))`,
    codeOutput: 'greet (name: str, excited: bool = False)\n',
    options: [
      'Copy the parameters into the wrapper by hand for each function.',
      '`@functools.wraps(fn)` on the wrapper: it copies the name and docstring and sets `__wrapped__`, which `inspect.signature` follows to the original.',
      'Use a class-based decorator; classes keep signatures automatically.',
      'Signatures cannot survive decoration; turn the decorator off in those tools.',
    ],
    answer: 1,
    explain: [
      'That defeats the point of a reusable decorator.',
      'Right. wraps makes the wrapper look like the original to introspection, logs and debuggers.',
      'A class instance has the signature of its `__call__`, which is just as generic.',
      'With wraps, signature introspection works through the decorator.',
    ],
    lesson: L(4),
    checks: [{ code: 'import inspect\ndef timed(fn):\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper\n@timed\ndef greet(name): ...\nprint(inspect.signature(greet))', output: '(*args, **kwargs)\n', shows: 'without wraps, the original signature is lost' }],
  },
  {
    id: 'm07-q10',
    module: 7,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['ExitStack', 'context managers'],
    prompt: 'A merge tool must open a variable number of files, all of which must be closed even if opening the fifth one fails. What do you use?',
    code: `from contextlib import ExitStack

with ExitStack() as stack:
    for name in ['a', 'b', 'c']:
        stack.callback(print, 'close', name)
    print('working')`,
    codeOutput: 'working\nclose c\nclose b\nclose a\n',
    options: [
      '`contextlib.ExitStack`: each `enter_context(open(...))` is registered, and on leaving (normally or by an error) everything registered so far is closed, in reverse order.',
      'Nested `with` statements, one per file.',
      'A list of open files and a `for f in files: f.close()` after the work.',
      'Rely on the garbage collector to close them.',
    ],
    answer: 0,
    explain: [
      'Right. ExitStack is a with statement whose contents are decided at run time. Clean-up runs in reverse order of entry, like nested withs.',
      'You cannot nest a number of with statements you only know at run time.',
      'If an error happens before the closing loop, the files stay open.',
      'Closing time is then unpredictable, and on other Python implementations very late.',
    ],
    lesson: L(6),
    checks: [{ code: "from contextlib import ExitStack\ntry:\n    with ExitStack() as stack:\n        stack.callback(print, 'close a')\n        raise OSError('fifth file')\nexcept OSError:\n    print('error handled')", output: 'close a\nerror handled\n', shows: 'registered clean-up runs even when a later step fails' }],
  },
];
