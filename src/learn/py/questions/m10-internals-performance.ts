// Senior Interview Challenge, Module 10: Internals and performance. Content only. Every snippet and every check
// runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts. No answer depends on exact sizes, reference
// counts or timings, which change between versions and machines.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'internals-performance', lesson });

export const INTERNALS_PERFORMANCE_QUESTIONS: PyQuestion[] = [
  {
    id: 'm10-q01',
    module: 10,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['identity', 'equality', 'NaN', 'containers'],
    prompt: 'A data-quality check looks for missing values. What does this print?',
    code: `nan = float('nan')
values = [nan]
print(nan == nan, nan in values, float('nan') in values)`,
    codeOutput: 'False True False\n',
    options: [
      '`False False False`: NaN is never equal to anything, so `in` never finds it.',
      '`False True False`: NaN is not equal to itself, but `in` checks identity first, so the same NaN object is found; a different NaN is not.',
      '`True True True`: Python treats NaN as a normal value.',
      '`False True True`: `in` compares by value.',
    ],
    answer: 1,
    explain: [
      'Containers test `x is item or x == item`, so the identical object matches.',
      'Right. Identity is tried before equality in list membership, dict keys and `list.count`. Use `math.isnan` to test for NaN.',
      'IEEE 754 says NaN != NaN, and Python follows it.',
      'The second NaN is a different object and not equal, so it is not found.',
    ],
    lesson: L(1),
    checks: [{ code: "import math\nvalues = [1.0, float('nan')]\nprint(sum(math.isnan(v) for v in values))", output: '1\n', shows: 'math.isnan is the reliable test' }],
  },
  {
    id: 'm10-q02',
    module: 10,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['weakref', 'caches', 'memory'],
    prompt: 'An image cache keeps every decoded image alive long after the pages using them are gone. What cache keeps entries only while something else uses them?',
    code: `import gc, weakref

class Image:
    pass

cache = weakref.WeakValueDictionary()
img = Image()
cache['logo'] = img
print(len(cache))
del img
gc.collect()
print(len(cache))`,
    codeOutput: '1\n0\n',
    options: [
      'A normal dict, cleared by hand every hour.',
      'A list of images with `del` on old ones.',
      '`functools.lru_cache` with no maxsize.',
      '`weakref.WeakValueDictionary`: it refers to values weakly, so an entry disappears once nothing else holds the image.',
    ],
    answer: 3,
    explain: [
      'Timed clearing drops images still in use and keeps unused ones until the timer.',
      'Deleting from the list does not help if the list is the thing keeping them alive.',
      'An unbounded lru_cache holds strong references for ever.',
      'Right. Weak references do not keep objects alive. When the last real user goes, the entry vanishes on its own.',
    ],
    lesson: L(2),
    checks: [{ code: 'import gc\nclass Image:\n    pass\ncache = {}\nimg = Image()\ncache["logo"] = img\ndel img\ngc.collect()\nprint(len(cache))', output: '1\n', shows: 'a normal dict keeps the image alive' }],
  },
  {
    id: 'm10-q03',
    module: 10,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['descriptors', 'property', 'attribute lookup'],
    prompt: 'Someone writes straight into an object\'s `__dict__` to "override" a property. What does this print?',
    code: `class C:
    @property
    def x(self):
        return 'property'

c = C()
c.__dict__['x'] = 'instance'
print(c.x)`,
    codeOutput: 'property\n',
    options: [
      '`property`: a property is a data descriptor (it has `__set__`), and data descriptors on the class win over the instance\'s `__dict__`.',
      '`instance`: the instance dict is always checked first.',
      'AttributeError: the property has no setter.',
      'TypeError: `__dict__` cannot be changed directly.',
    ],
    answer: 0,
    explain: [
      'Right. Lookup order: data descriptors on the type, then the instance dict, then non-data descriptors and plain class attributes. Methods and `cached_property` are non-data descriptors, which is why an instance value can shadow them.',
      'Only non-data descriptors lose to the instance dict.',
      'Nothing assigned through the property; the dict was written directly.',
      'Writing to `__dict__` is allowed.',
    ],
    lesson: L(3),
    checks: [{ code: "import functools\nclass C:\n    @functools.cached_property\n    def y(self):\n        return 'computed'\nc = C()\nc.__dict__['y'] = 'instance'\nprint(c.y)", output: 'instance\n', shows: 'a non-data descriptor loses to the instance dict' }],
  },
  {
    id: 'm10-q04',
    module: 10,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['bound methods', 'descriptors', 'identity'],
    prompt: 'A callback registry stores `obj.method` and later tries to remove it with `is`. What does this print?',
    code: `class Button:
    def click(self):
        pass

b = Button()
print(b.click is b.click, b.click == b.click)`,
    codeOutput: 'False True\n',
    options: [
      '`True True`: a method is stored once on the object.',
      '`False False`: methods cannot be compared.',
      '`False True`: each attribute access creates a new bound method object (functions are descriptors), but bound methods compare equal when they wrap the same function and object.',
      '`True False`: they are the same object with different hashes.',
    ],
    answer: 2,
    explain: [
      'Methods live on the class; `b.click` builds a bound method on every access.',
      'Bound methods define equality: same function, same object.',
      'Right. Compare callbacks with `==`, not `is`. Storing bound methods also keeps the object alive; `weakref.WeakMethod` avoids that.',
      'Two separate objects, which are equal.',
    ],
    lesson: L(3),
    checks: [{ code: 'class B:\n    def click(self):\n        pass\nb = B()\nm = b.click\nprint(m.__self__ is b, m.__func__ is B.click)', output: 'True True\n', shows: 'a bound method wraps the function and the object' }],
  },
  {
    id: 'm10-q05',
    module: 10,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['__slots__', 'weakref'],
    prompt: 'After adding `__slots__` to a class to save memory, an observer library that keeps weak references to it starts failing. Why?',
    code: `import weakref

class Point:
    __slots__ = ('x', 'y')

weakref.ref(Point())`,
    codeRaises: 'TypeError',
    options: [
      'Slotted objects are immutable, so they cannot be referenced.',
      'With `__slots__`, objects have no `__weakref__` slot unless you list it, so they cannot be weakly referenced. Add `\'__weakref__\'` to `__slots__`.',
      'weakref works only on functions.',
      'The object must be stored in a variable first.',
    ],
    answer: 1,
    explain: [
      'Slotted objects can be changed; only new attribute names are refused.',
      'Right. `__slots__` removes both `__dict__` and `__weakref__` unless you ask for them. Listing `__weakref__` costs one pointer per object.',
      'Most objects support weak references; slotted ones need the slot.',
      'The error is about the class, not about how the object is held.',
    ],
    lesson: L(4),
    checks: [{ code: "import weakref\nclass Point:\n    __slots__ = ('x', 'y', '__weakref__')\np = Point()\nprint(weakref.ref(p)() is p)", output: 'True\n', shows: 'with the __weakref__ slot it works' }],
  },
  {
    id: 'm10-q06',
    module: 10,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['profiling', 'cProfile', 'optimisation'],
    prompt: 'An endpoint takes 2 seconds and three engineers each want to optimise a different function they suspect. What do you do first?',
    options: [
      'Rewrite the slowest-looking function in C.',
      'Add caching everywhere, since it cannot hurt.',
      'Let each engineer optimise their function and compare afterwards.',
      'Profile a realistic request (cProfile, or a sampling profiler such as py-spy in production), sort by cumulative time to see which call tree costs most, then by own time to find the hot function. Fix the top entry and measure again.',
    ],
    answer: 3,
    explain: [
      'Rewriting before measuring often speeds up the wrong thing, at a high cost.',
      'Caches add memory, staleness bugs and invalidation work.',
      'Without a measurement, at best one of the three changes matters.',
      'Right. Measure, change one thing, measure again. Most time usually hides in one place nobody suspected (a query in a loop, repeated parsing).',
    ],
    lesson: L(5),
    checks: [],
  },
  {
    id: 'm10-q07',
    module: 10,
    difficulty: 'senior',
    kind: 'performance',
    tags: ['bisect', 'sorted data', 'complexity'],
    prompt: 'For 100,000 incoming prices you must find which price band each falls into, from a sorted list of band edges. A linear scan per price is too slow. What do you use?',
    code: `import bisect

edges = [10, 50, 100, 500]
bands = ['tiny', 'small', 'medium', 'large', 'huge']
prices = [5, 75, 500, 9000]
print([bands[bisect.bisect_right(edges, p)] for p in prices])`,
    codeOutput: "['tiny', 'medium', 'huge', 'huge']\n",
    options: [
      '`bisect` on the sorted edges: a binary search, O(log n) per price instead of O(n).',
      'Sort the prices first, then scan.',
      'A dict from every possible price to its band.',
      'Convert edges to a set for faster `in` checks.',
    ],
    answer: 0,
    explain: [
      'Right. bisect_right gives the number of edges <= price, which is the band index. Sorted data plus binary search is the classic fix for range lookups.',
      'Sorting the prices does not change the cost of each scan, and loses their order.',
      'Prices are continuous; a dict of every value is unbounded.',
      'A set tests exact membership, not "which range".',
    ],
    lesson: L(6),
    checks: [{ code: 'import bisect\nprint(bisect.bisect_right([10, 50], 50), bisect.bisect_left([10, 50], 50))', output: '2 1\n', shows: 'an edge value goes to the upper band with bisect_right' }],
  },
  {
    id: 'm10-q08',
    module: 10,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['__slots__', 'dataclasses', 'memory'],
    prompt: 'A simulation creates 20 million small Particle objects and runs out of memory. What is the simplest effective change?',
    code: `from dataclasses import dataclass

@dataclass(slots=True)
class Particle:
    x: float
    y: float

p = Particle(1.0, 2.0)
print(hasattr(p, '__dict__'))`,
    codeOutput: 'False\n',
    options: [
      'Call `gc.collect()` every thousand particles.',
      'Store the particles in a tuple instead of a list.',
      'Use `del` on each particle after creating it.',
      '`@dataclass(slots=True)` (or `__slots__`): each object stores its fields in fixed places instead of a per-object dict, which saves a lot of memory per instance. For numeric bulk data, NumPy arrays go further.',
    ],
    answer: 3,
    explain: [
      'The particles are in use, so there is nothing to collect.',
      'The container is not the cost; each object\'s own `__dict__` is.',
      'Deleting objects you still need is not an option.',
      'Right. Without a `__dict__`, each instance is much smaller, and a typo in an attribute name raises instead of silently adding a field.',
    ],
    lesson: L(4),
    checks: [{ code: 'from dataclasses import dataclass\n@dataclass\nclass Particle:\n    x: float\nprint(hasattr(Particle(1.0), "__dict__"))', output: 'True\n', shows: 'a plain dataclass has a __dict__ per object' }],
  },
  {
    id: 'm10-q09',
    module: 10,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['del', 'references', 'names'],
    prompt: 'A cleanup step runs `del data` to free a big list that another module also holds. What does this print?',
    code: `data = [1, 2]
shared = data
del data
print(shared)`,
    codeOutput: '[1, 2]\n',
    options: [
      'NameError: the list was deleted.',
      '`[]`: del empties the list.',
      '`[1, 2]`: `del` removes the name only; the list lives on while another reference (shared) exists.',
      '`None`: del sets every reference to None.',
    ],
    answer: 2,
    explain: [
      'Only the name data is gone; shared still works.',
      'del does not touch the object itself.',
      'Right. An object is freed when its last reference goes. To actually release memory, every holder has to let go (or use `data.clear()` if emptying it for everyone is intended).',
      'Other references are untouched.',
    ],
    lesson: L(2),
    checks: [{ code: 'data = [1, 2]\nshared = data\ndata.clear()\nprint(shared)', output: '[]\n', shows: 'clear() empties the object for every holder' }],
  },
  {
    id: 'm10-q10',
    module: 10,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['gc', 'freeze', 'latency'],
    prompt: 'A latency-sensitive service sees occasional pauses from the cycle collector while it holds a large, long-lived object graph loaded at start-up. What is a reasonable approach?',
    options: [
      'Call `gc.disable()` for good and never think about it again.',
      'After loading the long-lived data, call `gc.freeze()` (and tune `gc.set_threshold` if needed), so the collector stops re-scanning those objects; keep the collector running for new garbage, and confirm with measurements.',
      'Call `gc.collect()` on every request.',
      'Rewrite the service in another language.',
    ],
    answer: 1,
    explain: [
      'With the collector off, every reference cycle leaks memory until restart.',
      'Right. gc.freeze moves existing objects out of the collector\'s view (it also helps memory sharing after fork). Reference counting still frees most objects immediately.',
      'A full collection per request makes latency worse.',
      'A big rewrite for a tunable runtime setting is out of proportion.',
    ],
    lesson: L(2),
    checks: [],
  },
];
