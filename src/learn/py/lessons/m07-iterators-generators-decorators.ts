// Module 7: Iterators, generators, decorators (docs/new-mockups/py-3-lesson-decorators.png). Content only: edit
// the words freely. Each lesson's code really runs in StepViz's Python tracer (`npm run learnpy`) and with real
// CPython (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const ITERATORS_GENERATORS_DECORATORS: PyModuleLessons = {
  slug: 'iterators-generators-decorators',
  interview:
    'Expect questions on closures, `functools.wraps`, decorators with arguments, generator laziness and exhaustion, and late binding. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Iterators',
      title: 'The iterator protocol: how for loops really work',
      plain: [
        'A `for` loop works on anything iterable. It calls `iter(thing)` once to get an iterator, then `next(iterator)` again and again; when the iterator raises StopIteration, the loop ends.',
        'An iterable can be walked many times (a list makes a new iterator each time). An iterator is the walk itself: it remembers where it is and can be used up only once.',
        'Your own class becomes iterable with `__iter__`; an iterator also has `__next__`. In practice a generator (next lesson) writes both for you.',
        'Files, `zip`, `map`, `enumerate` and `dict.items()` all hand out values one at a time this way.',
      ],
      comparison: {
        title: 'a bookmark in a book',
        text: 'The book (iterable) can be read by many people. Your bookmark (iterator) remembers your page; `next` turns one page. When you reach the end the bookmark is spent; to read again you start a new one.',
      },
      code: `letters = ['a', 'b']
it = iter(letters)
first = next(it)
second = next(it)
done = next(it, 'end')
for ch in letters:
    print(ch, end=' ')
print(first, second, done)`,
      output: 'a b a b end\n',
      lineNotes: {
        2: '`iter` asks the list for an iterator: a new walk over it, starting at the beginning.',
        3: '`next` hands out the first item and moves the iterator on.',
        5: 'The iterator is used up. `next` with a default gives back `\'end\'` instead of raising StopIteration.',
        6: 'The `for` loop makes its own fresh iterator from the list, so it starts at `\'a\'` again.',
        7: '`end=\' \'` makes print end with a space instead of a new line, so the letters stay on one line.',
      },
      mistakes: [
        {
          title: 'Walking an iterator twice',
          why: 'An iterator (here from `map`) is used up after one pass, so the second pass sees nothing. Keep a list if you need it twice.',
          context: "nums = map(int, ['1', '2'])",
          avoid: 'print(sum(nums), list(nums))',
          avoidOutput: '3 []\n',
          better: 'nums = list(nums)\nprint(sum(nums), nums)',
          betterOutput: '3 [1, 2]\n',
        },
        {
          title: 'Using zip on lists of different lengths',
          why: '`zip` stops at the shortest input and drops the rest without a word. `strict=True` (Python 3.10+) raises instead.',
          context: "names = ['a', 'b', 'c']\nages = [1, 2]",
          avoid: 'print(list(zip(names, ages)))',
          avoidOutput: "[('a', 1), ('b', 2)]\n",
          better: 'try:\n    list(zip(names, ages, strict=True))\nexcept ValueError:\n    print("lengths differ")',
          betterOutput: 'lengths differ\n',
        },
      ],
      recap: [
        '`for` calls `iter()` once and `next()` until StopIteration.',
        'Iterables can be walked again; iterators are used up once.',
        '`next(it, default)` avoids StopIteration.',
        '`zip(..., strict=True)` catches length mismatches.',
      ],
    },
    {
      tab: 'Generators',
      title: 'Generators and yield',
      plain: [
        'A function with `yield` in it is a generator function. Calling it runs nothing yet: it gives back a generator, an iterator that runs the body only when asked for the next value.',
        'Each `yield` hands out one value and pauses the function, keeping its local variables. The next `next()` resumes right after the `yield`.',
        'That laziness means a generator can describe a huge or endless sequence while using almost no memory. `(x * x for x in nums)` is a generator expression: a comprehension that makes values on demand.',
        '`yield from other` hands out every value of another iterable, for example to split a generator into parts.',
      ],
      comparison: {
        title: 'a bakery baking to order',
        text: 'A list is a bakery that bakes all the day\'s bread at dawn. A generator bakes one loaf each time a customer asks, pausing the oven in between: nothing is wasted, and it never runs out of shelf space.',
      },
      code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

gen = countdown(2)
a = next(gen)
b = next(gen)
rest = list(gen)
print(a, b, rest)`,
      output: '2 1 []\n',
      lineNotes: {
        6: 'Calling countdown runs none of its body yet: it only makes the generator.',
        3: '`yield` hands out n and pauses the function right here, keeping n.',
        4: 'The next `next()` resumes after the yield: n goes down by one and the loop checks again.',
      },
      notes: {
        3: '`next(gen)` starts the generator\'s body for the first time, with n = 2.',
        6: 'The yielded 2 comes out of `next` and is stored in a. The generator is paused, not finished.',
        7: 'The second `next` resumes the paused generator right after its yield.',
        10: '`yield` hands out 1 and pauses again.',
        12: '`list(gen)` asks for every remaining value, so the generator resumes once more.',
        14: '`n > 0` is now false, so the loop ends and the body finishes: the generator is used up without giving another value.',
        15: 'rest is an empty list: there were no values left.',
      },
      mistakes: [
        {
          title: 'Expecting a generator\'s code to run when called',
          why: 'Calling a generator function runs nothing until something asks for a value. Here the print never happens.',
          avoid: "def setup():\n    print('ready')\n    yield\n\nsetup()",
          avoidOutput: '',
          better: "def setup():\n    print('ready')\n    yield\n\nnext(setup())",
          betterOutput: 'ready\n',
        },
        {
          title: 'A list where a generator would do',
          why: 'A list comprehension builds every value in memory first; a generator expression feeds them one at a time, which is all `sum` needs.',
          avoid: 'total = sum([n * n for n in range(4)])\nprint(total)',
          avoidOutput: '14\n',
          better: 'total = sum(n * n for n in range(4))\nprint(total)',
          betterOutput: '14\n',
        },
      ],
      recap: [
        'A function with `yield` makes a generator; calling it runs nothing.',
        '`yield` hands out a value and pauses; `next` resumes.',
        'Generators are lazy: values are made on demand, and used once.',
        'Generator expressions `(... for ...)` feed functions like `sum`.',
      ],
    },
    {
      tab: 'Closures',
      title: 'Closures: functions that remember',
      plain: [
        'A function defined inside another can use the outer function\'s variables. When the inner function is returned, it keeps those variables alive: together they are a closure.',
        'Each call to the outer function makes a new set of variables, so each returned function has its own memory.',
        'Closures look a variable up when they run, not when they are made (late binding). In a loop, all closures share the loop variable and see its last value.',
        'Closures are what make decorators possible: the wrapper remembers the function it wraps.',
      ],
      comparison: {
        title: 'a backpack packed at home',
        text: 'When the inner function leaves home (is returned), it takes a backpack with the variables it uses. Each trip gets its own backpack, packed by its own call of the outer function.',
      },
      code: `def make_multiplier(factor):
    def multiply(x):
        return x * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5), double.__closure__[0].cell_contents)`,
      output: '10 15 2\n',
      lineNotes: {
        4: 'make_multiplier returns the inner function; factor stays alive inside it, even after this call ends.',
        7: 'A second call makes a second, separate closure with factor = 3.',
        3: 'multiply finds factor in the closure it carries: 2 for double.',
      },
      mistakes: [
        {
          title: 'Closures made in a loop',
          why: 'All three functions look up `i` when called, after the loop ended, so all see 2. Pass the value in as a default to bind it now.',
          avoid: 'adders = []\nfor i in range(3):\n    adders.append(lambda x: x + i)',
          after: 'print([f(10) for f in adders])',
          avoidOutput: '[12, 12, 12]\n',
          better: 'adders = []\nfor i in range(3):\n    adders.append(lambda x, i=i: x + i)',
          betterOutput: '[10, 11, 12]\n',
        },
        {
          title: 'Changing a captured variable without nonlocal',
          why: 'Assigning to `count` inside the inner function makes it a new local, so reading it first fails. `nonlocal` uses the outer one.',
          avoid: 'def counter():\n    count = 0\n    def inc():\n        count += 1\n        return count\n    return inc\n\ncounter()()',
          avoidRaises: 'UnboundLocalError',
          better: 'def counter():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc\n\nc = counter()\nc()\nprint(c())',
          betterOutput: '2\n',
        },
      ],
      recap: [
        'An inner function that uses outer variables is a closure.',
        'Each outer call makes a separate closure.',
        'Closures look values up when they run (late binding).',
        'Use `nonlocal` to change a captured variable.',
      ],
    },
    {
      tab: 'Decorators',
      title: 'Decorators: wrapping a function',
      plain: [
        'A decorator is a function that takes another function and returns a new one. Writing `@log_calls` above a function is a shortcut for `add = log_calls(add)`. From then on, calling `add` runs the wrapper.',
        'The wrapper is a closure: it remembers the original function as `fn` and can run code before and after calling it. It takes `*args, **kwargs` so it works for any signature.',
        'Decorators add behaviour without touching the function\'s code: logging, timing, caching, permission checks, retries, registering routes in a web framework.',
        'Put `@functools.wraps(fn)` on the wrapper so the result keeps the original name and docstring.',
      ],
      comparison: {
        title: 'gift wrapping',
        text: 'The gift inside does not change. The wrapper adds a ribbon and a note on the way in and out. Anyone who opens the box still gets the same gift.',
      },
      code: `def log_calls(fn):
    def wrapper(*args):
        print('calling', fn.__name__)
        return fn(*args)
    return wrapper

@log_calls
def add(a, b):
    return a + b

add(2, 3)`,
      output: 'calling add\n',
      lineNotes: {
        3: 'Calling `add(2, 3)` actually calls `wrapper(2, 3)`. It prints `calling add` first.',
        4: 'Then `return fn(*args)` runs the original add and passes its result, 5, back to the caller.',
      },
      notes: {
        2: 'Python reaches the decorated function. The decorator line is noted first; it is applied once the function exists.',
        3: 'The function add is made from the def below the decorator.',
        4: 'Now `@log_calls` is applied: Python calls log_calls with the new add as fn.',
        6: 'log_calls gives back wrapper, a closure that remembers fn, the original add.',
        8: 'The name add now points at the wrapper, not at the original function.',
        9: 'Calling add(2, 3) really calls wrapper: args is (2, 3), and fn is the original add it remembers.',
        14: 'The call is finished: add(2, 3) gave back 5, the original function\'s answer, with a line printed on the way.',
      },
      mistakes: [
        {
          title: 'Forgetting functools.wraps',
          why: 'Without it, the decorated function loses its name and docstring, which confuses logs and debuggers.',
          context: 'import functools',
          avoid: 'def deco(fn):\n    def wrapper(*args):\n        return fn(*args)\n    return wrapper\n\n@deco\ndef add(a, b):\n    return a + b\n\nprint(add.__name__)',
          avoidOutput: 'wrapper\n',
          better: 'def deco(fn):\n    @functools.wraps(fn)\n    def wrapper(*args):\n        return fn(*args)\n    return wrapper\n\n@deco\ndef add(a, b):\n    return a + b\n\nprint(add.__name__)',
          betterOutput: 'add\n',
        },
        {
          title: 'Dropping the return value',
          why: 'If the wrapper forgets to return, every decorated function quietly returns None.',
          avoid: 'def deco(fn):\n    def wrapper(*args):\n        fn(*args)  # result lost\n    return wrapper\n\n@deco\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))',
          avoidOutput: 'None\n',
          better: 'def deco(fn):\n    def wrapper(*args):\n        return fn(*args)\n    return wrapper\n\n@deco\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))',
          betterOutput: '5\n',
        },
      ],
      recap: [
        '`@deco` above `def f` means `f = deco(f)`.',
        'The wrapper is a closure around the original function.',
        'Take `*args, **kwargs` and return the original\'s result.',
        'Use `functools.wraps` to keep the name and docstring.',
      ],
    },
    {
      tab: 'With arguments',
      title: 'Decorators with arguments, and stacking',
      plain: [
        '`@retry(times=3)` has brackets, so `retry(times=3)` runs first and must give back the real decorator. That means three levels: the factory takes the settings, the decorator takes the function, the wrapper takes the call\'s arguments.',
        'Decorators stack from the bottom up: with `@a` above `@b` above `def f`, Python builds `f = a(b(f))`. When called, a\'s wrapper runs first, on the outside.',
        'Decorators run once, when the function is defined (usually at import time), not on each call. Code in the wrapper runs on each call.',
      ],
      comparison: {
        title: 'a parcel service with options',
        text: 'First you pick the options at the counter ("wrap it three times"): that gives you a packing instruction (the decorator). Then the parcel goes through it. Stacked decorators are layers of wrapping: the last one put on is the first one opened.',
      },
      code: `import functools

def repeat(times):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args):
            return [fn(*args) for _ in range(times)]
        return wrapper
    return decorator

@repeat(times=2)
def greet(name):
    return f'hi {name}'

print(greet('Bo'), greet.__name__)`,
      output: "['hi Bo', 'hi Bo'] greet\n",
      lineNotes: {
        11: '`repeat(times=2)` runs first and gives back `decorator`; then decorator(greet) gives back the wrapper.',
        7: 'The wrapper remembers both times (from repeat) and fn (from decorator), and calls fn twice.',
      },
      mistakes: [
        {
          title: 'Using a decorator factory without brackets',
          why: '`@repeat` without `(...)` passes the function in as `times`, so the "decorator" Python gets back is the inner function, not a wrapper.',
          context: 'def repeat(times=2):\n    def decorator(fn):\n        def wrapper(*args):\n            return [fn(*args) for _ in range(times)]\n        return wrapper\n    return decorator',
          avoid: '@repeat\ndef hi():\n    return "hi"\n\nprint(hi())',
          avoidRaises: 'TypeError',
          better: '@repeat()\ndef hi():\n    return "hi"\n\nprint(hi())',
          betterOutput: "['hi', 'hi']\n",
        },
        {
          title: 'Stacking decorators in the wrong order',
          why: 'The decorator nearest the function wraps it first. Here the check must run before the cache, or a cached answer is handed out without checking.',
          context: 'calls = []\ndef check(fn):\n    def w(x):\n        calls.append("check")\n        return fn(x)\n    return w\ndef cache(fn):\n    seen = {}\n    def w(x):\n        if x not in seen:\n            seen[x] = fn(x)\n        return seen[x]\n    return w',
          avoid: '@cache\n@check\ndef f(x):\n    return x\n\nf(1); f(1)\nprint(calls)',
          avoidOutput: "['check']\n",
          better: '@check\n@cache\ndef f(x):\n    return x\n\nf(1); f(1)\nprint(calls)',
          betterOutput: "['check', 'check']\n",
        },
      ],
      recap: [
        'A decorator with arguments is a factory returning a decorator.',
        'Three levels: settings, function, call.',
        '`@a @b def f` means `f = a(b(f))`.',
        'Decorators run at definition; wrappers run at each call.',
      ],
    },
    {
      tab: 'contextlib',
      title: 'Context managers and contextlib',
      plain: [
        '`with` works with any context manager: an object with `__enter__` (run at the start) and `__exit__` (run at the end, even after an error).',
        '`@contextlib.contextmanager` turns a generator into one: code before `yield` is the set-up, the yielded value is what `as` receives, code after `yield` is the clean-up.',
        'Put the `yield` in a `try` / `finally`, so the clean-up runs even when the block raises.',
        '`contextlib.suppress(KeyError)` ignores one kind of error for a block; `ExitStack` manages a changing number of context managers.',
      ],
      comparison: {
        title: 'a hotel room key card',
        text: 'Checking in switches the lights and air on (`__enter__`). However you leave, calmly or in a hurry, taking the card out switches everything off (`__exit__`).',
      },
      code: `from contextlib import contextmanager, suppress

@contextmanager
def tag(name):
    print(f'<{name}>')
    try:
        yield name.upper()
    finally:
        print(f'</{name}>')

with tag('b') as t:
    print(t)
with suppress(KeyError):
    {}['missing']
print('done')`,
      output: '<b>\nB\n</b>\ndone\n',
      notes: {
        2: 'Python reaches a decorated function; the decorator is applied once the function exists.',
        4: '`@contextmanager` turns tag, a generator function, into a function that makes context managers.',
        6: 'The `with` statement calls tag(\'b\'), and the generator body starts.',
        9: 'The generator paused at its yield, and `as t` received the yielded `\'B\'`. The block below now runs.',
        11: 'The `with` block is finished, so the generator resumes after its yield.',
        13: 'The clean-up has run; the program carries on after the `with` block.',
        14: '`suppress(KeyError)` starts a `with` block that will swallow a KeyError.',
        16: 'The KeyError was swallowed, so the block ends quietly and nothing stops.',
      },
      lineNotes: {
        5: 'Entering the `with` runs the generator up to its `yield`: this is the set-up.',
        7: 'The yielded value is what `as t` receives.',
        9: 'Leaving the `with` block resumes the generator after its yield, so the finally part runs: the clean-up.',
        14: 'The KeyError raised here is swallowed by `suppress(KeyError)`, and the program carries on.',
      },
      mistakes: [
        {
          title: 'Clean-up after yield without try/finally',
          why: 'If the `with` block raises, the code after a bare `yield` never runs. Put it in `finally`.',
          context: 'from contextlib import contextmanager\nlog = []',
          avoid: '@contextmanager\ndef opened():\n    log.append("open")\n    yield\n    log.append("close")\n\ntry:\n    with opened():\n        raise ValueError\nexcept ValueError:\n    pass\nprint(log)',
          avoidOutput: "['open']\n",
          better: '@contextmanager\ndef opened():\n    log.append("open")\n    try:\n        yield\n    finally:\n        log.append("close")\n\ntry:\n    with opened():\n        raise ValueError\nexcept ValueError:\n    pass\nprint(log)',
          betterOutput: "['open', 'close']\n",
        },
        {
          title: 'try / except: pass for an expected error',
          why: 'A bare `except: pass` hides every error. `suppress` names the one you expect, in one line.',
          context: 'from contextlib import suppress\ncache = {}',
          avoid: "try:\n    del cache['k']\nexcept:\n    pass\nprint('ok')",
          avoidOutput: 'ok\n',
          better: "with suppress(KeyError):\n    del cache['k']\nprint('ok')",
          betterOutput: 'ok\n',
        },
      ],
      recap: [
        '`with` calls `__enter__` and always calls `__exit__`.',
        '`@contextmanager`: set-up, `yield`, clean-up.',
        'Wrap the `yield` in try / finally.',
        '`suppress` ignores one named error; `ExitStack` for many managers.',
      ],
    },
  ],
};
