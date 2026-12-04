// Module 10: Internals and performance. Content only: edit the words freely. Runnable lessons are recorded with
// StepViz's Python tracer (`npm run learnpy`); the profiling lesson is written by hand (its timings differ on
// every run). Everything runs with real CPython (tests/learnpy-content.spec.ts). Nothing here depends on exact
// reference counts or memory sizes, which change between Python versions.
import type { PyModuleLessons } from '../types';

export const INTERNALS_PERFORMANCE: PyModuleLessons = {
  slug: 'internals-performance',
  interview:
    'Expect questions on reference counting and cycles, `__slots__`, descriptors and how properties work, `is` versus `==`, and finding the real bottleneck before optimising. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Objects',
      title: 'Everything is an object: identity, type, value',
      plain: [
        'Every value in Python is an object with three things: an identity (`id(x)`, fixed for its lifetime), a type (`type(x)`), and a value.',
        '`is` compares identity (the same object); `==` compares value (as the type defines it). Two equal lists are usually two different objects.',
        'Names are references. Passing an object to a function, putting it in a list or assigning it to another name adds a reference, never a copy.',
        'Small ints and some strings may be shared by CPython to save memory, but that is an implementation detail: never rely on `is` for numbers or text.',
      ],
      comparison: {
        title: 'identical twins',
        text: 'Identical twins are equal in looks (`==`) but are two people (`is` is False). Calling one by a nickname does not create a third person: it is another name for the same one.',
      },
      code: `a = [1, 2]
b = [1, 2]
c = a
same_value = a == b
same_object = a is b
c.append(3)
print(same_value, same_object, a is c, a, type(a).__name__)`,
      output: 'True False True [1, 2, 3] list\n',
      lineNotes: {
        5: 'a and b hold equal values but are two separate lists, so `is` is False.',
        6: 'c is another name for a\'s list, so appending through c changes a too.',
      },
      mistakes: [
        {
          title: 'Using is to compare values',
          why: '`is` asks "same object?". Two equal strings built at run time are usually different objects. Compare values with `==`.',
          context: 'name = "".join(["a", "b", "c"])',
          avoid: 'print(name is "abc")',
          avoidOutput: 'False\n',
          better: 'print(name == "abc")',
          betterOutput: 'True\n',
        },
        {
          title: 'Thinking a function gets a copy',
          why: 'The function receives a reference to the same object, so changes inside are seen outside.',
          context: 'def add_tax(prices):\n    prices.append(0.2)\n    return prices',
          avoid: 'mine = [1.0]\nadd_tax(mine)\nprint(mine)',
          avoidOutput: '[1.0, 0.2]\n',
          better: 'mine = [1.0]\nadd_tax(list(mine))\nprint(mine)',
          betterOutput: '[1.0]\n',
        },
      ],
      recap: [
        'Every object has an identity, a type and a value.',
        '`is` is identity; `==` is value.',
        'Assignment and calls pass references, not copies.',
        'Do not rely on shared small ints or strings.',
      ],
    },
    {
      tab: 'Memory and GC',
      title: 'Reference counting, cycles and the garbage collector',
      plain: [
        'CPython frees an object as soon as nothing refers to it any more: each object counts its references, and when the count drops to zero it is freed at once.',
        'Objects that refer to each other in a loop (a cycle) never reach zero on their own. A separate cycle collector (the `gc` module) finds and frees them from time to time.',
        'A `weakref` refers to an object without keeping it alive, which is useful for caches and observers.',
        'Memory "leaks" in Python are usually references you forgot about: a growing global list, a cache with no limit, or a long-lived object holding on to big data.',
      ],
      comparison: {
        title: 'balloons on strings',
        text: 'An object is a balloon; each reference is a hand holding its string. When the last hand lets go, it floats away (freed). Two balloons tied to each other but held by nobody float off together only when the cleaner (gc) notices them.',
      },
      code: `import gc, weakref

class Node:
    def __init__(self, name):
        self.name = name
        self.other = None

a = Node('a')
b = Node('b')
a.other, b.other = b, a
watch = weakref.ref(a)
del a, b
alive_before = watch() is not None
gc.collect()
print(alive_before, watch() is None)`,
      output: 'True True\n',
      lineNotes: {
        10: 'a and b now refer to each other: a cycle.',
        11: 'A weak reference watches a without keeping it alive.',
        12: 'The names are gone, but each node is still referenced by the other, so neither is freed yet.',
        14: 'The cycle collector finds the two nodes nobody else refers to and frees them.',
      },
      mistakes: [
        {
          title: 'A cache that only grows',
          why: 'A plain dict used as a cache keeps every entry for ever. Give it a limit (`lru_cache(maxsize=...)`) so old entries are dropped.',
          context: 'from functools import lru_cache',
          avoid: 'cache = {}\ndef square(n):\n    if n not in cache:\n        cache[n] = n * n\n    return cache[n]\n\nfor i in range(1000):\n    square(i)\nprint(len(cache))',
          avoidOutput: '1000\n',
          better: '@lru_cache(maxsize=128)\ndef square(n):\n    return n * n\n\nfor i in range(1000):\n    square(i)\nprint(square.cache_info().currsize)',
          betterOutput: '128\n',
        },
        {
          title: 'Using __del__ for clean-up',
          why: 'When `__del__` runs depends on references and the garbage collector, so it may run late or not when you expect. Use `with` for anything that must be closed.',
          context: 'log = []\nclass Res:\n    def __del__(self):\n        log.append("closed")\n    def __enter__(self):\n        return self\n    def __exit__(self, *exc):\n        log.append("closed")',
          avoid: 'r = Res()\nkeep = [r]\ndel r\nprint(log)',
          avoidOutput: '[]\n',
          better: 'with Res():\n    pass\nprint(log[:1])',
          betterOutput: "['closed']\n",
        },
      ],
      recap: [
        'CPython frees objects when their reference count reaches zero.',
        'Cycles are freed by the `gc` cycle collector.',
        '`weakref` refers without keeping alive.',
        'Leaks are forgotten references: bound your caches.',
      ],
    },
    {
      tab: 'Descriptors',
      title: 'Descriptors: how properties and methods work',
      plain: [
        'A descriptor is an object, stored on a class, that has `__get__` (and maybe `__set__`). When you read `obj.attr` and the class has a descriptor called attr, Python calls its `__get__` instead of returning it.',
        '`property`, `staticmethod`, `classmethod` and plain functions are all descriptors. A function\'s `__get__` is what turns `obj.method` into a bound method with `self` filled in.',
        'A descriptor with `__set__` (a data descriptor) wins over the instance\'s own `__dict__`; one without it loses to it. That is why a property can stop assignment.',
        '`__set_name__` tells the descriptor which attribute name it was given, so one class can validate many fields.',
      ],
      comparison: {
        title: 'a receptionist in front of an office',
        text: 'You ask for "the manager" (`obj.attr`), but the receptionist (descriptor) answers first: they may fetch them, check your badge, or turn you away. Properties and methods are such receptionists.',
      },
      code: `class Positive:
    def __set_name__(self, owner, name):
        self.name = '_' + name

    def __get__(self, obj, objtype=None):
        return getattr(obj, self.name)

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError('must be positive')
        setattr(obj, self.name, value)

class Item:
    price = Positive()

    def __init__(self, price):
        self.price = price

pen = Item(3)
try:
    pen.price = -1
except ValueError as e:
    print(pen.price, e)`,
      output: '3 must be positive\n',
      lineNotes: {
        3: '`__set_name__` runs when the Item class is made: it learns it is called price and keeps the value in _price.',
        17: 'Assigning `self.price` calls Positive.__set__, because price on the class is a data descriptor.',
      },
      mistakes: [
        {
          title: 'Storing the value on the descriptor itself',
          why: 'There is one descriptor object per class, shared by every instance. Storing the value on `self` (the descriptor) makes all objects share one price.',
          avoid: 'class Field:\n    def __get__(self, obj, t=None):\n        return self.value\n    def __set__(self, obj, v):\n        self.value = v\nclass Item:\n    price = Field()\n\na, b = Item(), Item()\na.price, b.price = 1, 2\nprint(a.price)',
          avoidOutput: '2\n',
          better: 'class Field:\n    def __set_name__(self, owner, name):\n        self.name = "_" + name\n    def __get__(self, obj, t=None):\n        return getattr(obj, self.name)\n    def __set__(self, obj, v):\n        setattr(obj, self.name, v)\nclass Item:\n    price = Field()\n\na, b = Item(), Item()\na.price, b.price = 1, 2\nprint(a.price)',
          betterOutput: '1\n',
        },
        {
          title: 'Not handling access on the class',
          why: 'Reading `Item.price` calls `__get__` with obj None. Return the descriptor itself in that case, as property does.',
          context: 'class Field:\n    def __set_name__(self, owner, name):\n        self.name = "_" + name',
          avoid: 'class F(Field):\n    def __get__(self, obj, t=None):\n        return getattr(obj, self.name)\nclass Item:\n    price = F()\n\nItem.price',
          avoidRaises: 'AttributeError',
          better: 'class F(Field):\n    def __get__(self, obj, t=None):\n        if obj is None:\n            return self\n        return getattr(obj, self.name)\nclass Item:\n    price = F()\n\nprint(type(Item.price).__name__)',
          betterOutput: 'F\n',
        },
      ],
      recap: [
        'A descriptor on a class intercepts attribute access via `__get__` / `__set__`.',
        'Functions, properties, staticmethod and classmethod are descriptors.',
        'Data descriptors (with `__set__`) beat the instance dict.',
        'Store per-object values on the object, not the descriptor.',
      ],
    },
    {
      tab: '__slots__',
      title: '__slots__: fixed attributes, less memory',
      plain: [
        'Normally each object keeps its attributes in its own `__dict__`, a full dict. `__slots__ = (\'x\', \'y\')` replaces it with fixed places for just those names.',
        'That saves memory when you make millions of small objects, and attribute access is a little faster.',
        'The cost: you cannot add attributes that are not listed (a typo raises AttributeError instead of making a new attribute), and each class in a hierarchy needs its own `__slots__` for the saving to hold.',
        'Dataclasses can do it for you: `@dataclass(slots=True)`.',
      ],
      comparison: {
        title: 'a pill organiser',
        text: 'A bag (`__dict__`) holds anything but takes room and needs rummaging. A pill organiser has one labelled slot per day: compact and quick, but there is nowhere to put a sandwich.',
      },
      code: `class Plain:
    def __init__(self, x):
        self.x = x

class Slotted:
    __slots__ = ('x',)

    def __init__(self, x):
        self.x = x

p = Plain(1)
s = Slotted(1)
p.colour = 'red'
try:
    s.colour = 'red'
except AttributeError:
    print(hasattr(p, '__dict__'), hasattr(s, '__dict__'), 'no colour slot')`,
      output: 'True False no colour slot\n',
      lineNotes: {
        13: 'A normal object accepts any new attribute in its `__dict__`.',
        15: 'A slotted object has only the place for x, so a new attribute raises AttributeError.',
      },
      mistakes: [
        {
          title: 'A typo that silently adds an attribute',
          why: 'Without slots, `self.vaule = 2` makes a new attribute and the real one keeps its old value. Slots turn the typo into an error.',
          avoid: 'class C:\n    def __init__(self):\n        self.value = 1\n\nc = C()\nc.vaule = 2\nprint(c.value)',
          avoidOutput: '1\n',
          better: 'class C:\n    __slots__ = ("value",)\n    def __init__(self):\n        self.value = 1\n\nc = C()\ntry:\n    c.vaule = 2\nexcept AttributeError:\n    print("typo caught")',
          betterOutput: 'typo caught\n',
        },
        {
          title: 'A subclass that forgets __slots__',
          why: 'If a subclass does not declare `__slots__`, its objects get a `__dict__` again and the memory saving is gone.',
          context: 'class Base:\n    __slots__ = ("x",)',
          avoid: 'class Child(Base):\n    pass\n\nprint(hasattr(Child(), "__dict__"))',
          avoidOutput: 'True\n',
          better: 'class Child(Base):\n    __slots__ = ()\n\nprint(hasattr(Child(), "__dict__"))',
          betterOutput: 'False\n',
        },
      ],
      recap: [
        '`__slots__` swaps the per-object dict for fixed places.',
        'Less memory and a typo becomes an error.',
        'No new attributes; every subclass needs its own `__slots__`.',
        '`@dataclass(slots=True)` does it for you.',
      ],
    },
    {
      tab: 'Profiling',
      title: 'Measuring before optimising: timeit and cProfile',
      plain: [
        'Guessing where a program is slow is usually wrong. Measure first: `timeit` times a small piece of code many times; `cProfile` shows which functions take the time in a whole program.',
        'Run `python -m cProfile -s cumulative app.py`, or profile one call in code and sort the report by cumulative time. Look at the top few functions; that is where speed-ups pay.',
        '`time.perf_counter()` is the clock for measuring elapsed time; `time.time()` can jump when the system clock changes.',
        'Timings differ on every run and machine, so this lesson is written by hand; the tests only check that the code runs.',
      ],
      comparison: {
        title: 'a traffic survey',
        text: 'Before widening a road, a town counts the cars at every junction. Often the jam is not where people complain, but at one roundabout nobody mentioned. Profiling is that count.',
      },
      extra: [{ label: 'In a terminal', lang: 'shell', code: 'python -m timeit "sum(range(1000))"\npython -m cProfile -s cumulative app.py' }],
      code: `import cProfile, pstats, io, timeit

def slow_sum(n):
    return sum([i * i for i in range(n)])

seconds = timeit.timeit(lambda: slow_sum(1000), number=100)
profiler = cProfile.Profile()
profiler.runcall(slow_sum, 10_000)
report = io.StringIO()
pstats.Stats(profiler, stream=report).sort_stats('cumulative').print_stats(3)
print(seconds > 0, 'slow_sum' in report.getvalue())`,
      output: 'True True\n',
      runs: false,
      steps: [
        { line: 6, text: '`timeit` runs the call 100 times and gives the total seconds: a fair measure of a small piece of code.', boxes: [] },
        { line: 8, text: 'cProfile records every function call made while running slow_sum.', boxes: [] },
        { line: 10, text: 'The report, sorted by cumulative time, shows the top 3 functions; slow_sum is among them.', boxes: [] },
        { line: 11, text: 'The numbers differ on every machine; what matters is which function is at the top.', boxes: [{ name: 'output', value: 'True True', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Timing with time.time() once',
          why: 'One run is noisy and `time.time()` follows the wall clock. Repeat with `timeit` (or use `perf_counter`).',
          context: 'import time, timeit',
          avoid: 't = time.time()\nsum(range(100))\nprint(time.time() - t >= 0)',
          avoidOutput: 'True\n',
          better: 'runs = timeit.repeat("sum(range(100))", number=1000, repeat=3)\nprint(len(runs), min(runs) > 0)',
          betterOutput: '3 True\n',
        },
        {
          title: 'Optimising the wrong line',
          why: 'Speeding up code that takes 1% of the time saves at most 1%. Profile first and work on the top entry.',
          context: 'import cProfile, pstats, io\ndef tiny():\n    return 1\ndef heavy():\n    return sum(i for i in range(20000))\ndef app():\n    tiny()\n    heavy()',
          avoid: 'print("guessing: tiny")',
          avoidOutput: 'guessing: tiny\n',
          better: 'p = cProfile.Profile()\np.runcall(app)\ns = pstats.Stats(p)\ntop = max((v[3], k[2]) for k, v in s.stats.items() if k[2] in ("tiny", "heavy"))\nprint("measured:", top[1])',
          betterOutput: 'measured: heavy\n',
        },
      ],
      recap: [
        'Measure before optimising.',
        '`timeit` for small pieces; `cProfile` for whole programs.',
        'Use `time.perf_counter()` for elapsed time.',
        'Work on the top of the profile.',
      ],
    },
    {
      tab: 'Faster code',
      title: 'Faster code: the right data structure and built-ins',
      plain: [
        'The biggest speed-ups come from doing less work, not from clever tricks. Checking `x in a_list` looks at every item; `x in a_set` goes straight to it. Over many lookups that is the difference between seconds and milliseconds.',
        'Built-ins (`sum`, `min`, `sorted`, `str.join`, `collections.Counter`) run in C and beat hand-written loops.',
        'Avoid repeated work inside loops: build a set or dict once before the loop, not on every round.',
        'Only after the algorithm is right, consider tools that change how code runs: NumPy for numbers, caching, or moving work to C extensions.',
      ],
      comparison: {
        title: 'finding a book',
        text: 'Walking every shelf to find a book (a list) works for a small room. A library uses a catalogue (a set or dict) that tells you the exact shelf: the bigger the library, the more it matters.',
      },
      code: `allowed = ['ana', 'bo', 'cy', 'di']
allowed_set = set(allowed)
visitors = ['bo', 'zed', 'di', 'bo']
let_in = [v for v in visitors if v in allowed_set]
counts = {}
for v in let_in:
    counts[v] = counts.get(v, 0) + 1
print(let_in, counts, max(counts, key=counts.get))`,
      output: "['bo', 'di', 'bo'] {'bo': 2, 'di': 1} bo\n",
      lineNotes: {
        2: 'The set is built once, before any lookups.',
      },
      notes: {
        4: 'The comprehension starts: it will take each visitor in turn and keep the ones found in allowed_set.',
        5: 'The comprehension moves on to the next visitor. Each `in allowed_set` is one direct lookup, however long the list of allowed names gets.',
        6: 'The comprehension moves on to the next visitor and looks it up in the set.',
        7: 'The comprehension looks up the last visitor.',
        8: 'Done: let_in holds the visitors who were allowed. \'zed\' was left out.',
      },
      mistakes: [
        {
          title: 'Membership tests on a list in a loop',
          why: 'Each `in` on a list scans it, so n lookups on n items take n × n steps. Build a set once. The check counts the comparisons each version makes.',
          context: 'class Counted:\n    checks = 0\n    def __init__(self, v):\n        self.v = v\n    def __eq__(self, o):\n        Counted.checks += 1\n        return self.v == o.v\n    def __hash__(self):\n        return hash(self.v)\nitems = [Counted(i) for i in range(100)]\nwanted = [Counted(99)] * 10',
          avoid: 'hits = sum(w in items for w in wanted)\nprint(hits, Counted.checks)',
          avoidOutput: '10 1000\n',
          better: 'lookup = set(items)\nhits = sum(w in lookup for w in wanted)\nprint(hits, Counted.checks)',
          betterOutput: '10 10\n',
        },
        {
          title: 'Building strings with + in a loop',
          why: 'Each `+` makes a new string, copying everything so far. `\'\'.join(parts)` builds it once.',
          context: 'parts = [str(i) for i in range(5)]',
          avoid: "out = ''\nfor p in parts:\n    out = out + p + ','\nprint(out)",
          avoidOutput: '0,1,2,3,4,\n',
          better: "out = ','.join(parts) + ','\nprint(out)",
          betterOutput: '0,1,2,3,4,\n',
        },
      ],
      recap: [
        'Pick the right data structure: sets and dicts for lookups.',
        'Built-ins run in C; prefer them to manual loops.',
        'Hoist repeated work out of loops.',
        'Fix the algorithm before reaching for exotic tools.',
      ],
    },
  ],
};
