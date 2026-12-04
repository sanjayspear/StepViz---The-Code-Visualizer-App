// Senior Interview Challenge, Module 3: Data structures. Content only. Every snippet and every check runs with
// real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'data-structures', lesson });

export const DATA_STRUCTURES_QUESTIONS: PyQuestion[] = [
  {
    id: 'm03-q01',
    module: 3,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['aliasing', 'list multiplication', 'grids'],
    prompt: 'A game board is created and one cell is set. What does this print?',
    code: `grid = [[0] * 2] * 2
grid[0][0] = 1
print(grid)`,
    codeOutput: '[[1, 0], [1, 0]]\n',
    options: [
      '`[[1, 0], [1, 0]]`: the outer `* 2` repeats a reference to the same inner list, so both rows are one list.',
      '`[[1, 0], [0, 0]]`: each row is a separate copy.',
      '`[[1, 1], [0, 0]]`: `* 2` repeats the value 1 across the row.',
      'TypeError: lists of lists cannot be multiplied.',
    ],
    answer: 0,
    explain: [
      'Right. `[row] * 2` holds the same row object twice. Build rows independently: `[[0] * 2 for _ in range(2)]`.',
      'No copies are made by `*`; that is the surprise.',
      'Only `grid[0][0]` was assigned; the other item of the row stays 0.',
      'Multiplying a list repeats its items, whatever they are.',
    ],
    lesson: L(5),
    checks: [
      { code: 'grid = [[0] * 2 for _ in range(2)]\ngrid[0][0] = 1\nprint(grid)', output: '[[1, 0], [0, 0]]\n', shows: 'a comprehension makes separate rows' },
      { code: 'grid = [[0] * 2] * 2\nprint(grid[0] is grid[1])', output: 'True\n', shows: 'both rows are the same list' },
    ],
  },
  {
    id: 'm03-q02',
    module: 3,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['shallow copy', 'dict', 'configuration'],
    prompt: 'Each request copies the default config and adds its own tags, but after a few requests the defaults contain everyone\'s tags. What is wrong?',
    code: `defaults = {'tags': []}
cfg = defaults.copy()
cfg['tags'].append('beta')
print(defaults)`,
    codeOutput: "{'tags': ['beta']}\n",
    options: [
      '`dict.copy()` copies nothing; it returns the same dict.',
      'append is buffered and writes to every dict made from the same literal.',
      'The defaults dict must be frozen with `MappingProxyType`; that would make the copy deep.',
      '`dict.copy()` is shallow: the new dict holds the same list object. Use `copy.deepcopy(defaults)`, or build fresh values per request.',
    ],
    answer: 3,
    explain: [
      'It does make a new dict: adding a key to cfg would not touch defaults. Only the nested list is shared.',
      'There is no buffering; both dicts point at one list.',
      'A read-only view stops assignment to defaults\' keys but does nothing about the shared nested list.',
      'Right. A shallow copy copies the outer container only. deepcopy, or a factory function that returns new lists, gives each request its own data.',
    ],
    lesson: L(6),
    checks: [
      { code: "import copy\ndefaults = {'tags': []}\ncfg = copy.deepcopy(defaults)\ncfg['tags'].append('beta')\nprint(defaults)", output: "{'tags': []}\n", shows: 'deepcopy keeps defaults clean' },
      { code: "defaults = {'tags': []}\ncfg = defaults.copy()\nprint(cfg is defaults, cfg['tags'] is defaults['tags'])", output: 'False True\n', shows: 'a new dict, the same list inside' },
    ],
  },
  {
    id: 'm03-q03',
    module: 3,
    difficulty: 'senior',
    kind: 'performance',
    tags: ['set', 'membership', 'complexity'],
    prompt: 'Deduplicating 1 million email addresses with `if e not in seen: seen.append(e)` takes hours. What is the fix, and why?',
    code: `emails = ['a@x', 'b@x', 'a@x', 'c@x']
seen = set()
unique = []
for e in emails:
    if e not in seen:
        seen.add(e)
        unique.append(e)
print(unique)`,
    codeOutput: "['a@x', 'b@x', 'c@x']\n",
    options: [
      'Sort the list first, so `in` can stop early.',
      'Use a tuple instead of a list for seen: tuples are faster.',
      'Keep seen in a set: `in` on a set is a hash lookup (constant time on average), while on a list it scans every item, making the loop quadratic.',
      'Call `gc.disable()` during the loop.',
    ],
    answer: 2,
    explain: [
      '`in` on a list does not know it is sorted; it still scans. Sorting also loses the original order.',
      'Membership in a tuple is the same linear scan.',
      'Right. n lookups in a growing list is about n²/2 comparisons; with a set it is about n. Keeping a separate list (or `dict.fromkeys`) preserves first-seen order.',
      'Garbage collection is not the cost here; the comparisons are.',
    ],
    lesson: L(4),
    checks: [{ code: "emails = ['a@x', 'b@x', 'a@x', 'c@x']\nprint(list(dict.fromkeys(emails)))", output: "['a@x', 'b@x', 'c@x']\n", shows: 'dict.fromkeys also dedupes in order' }],
  },
  {
    id: 'm03-q04',
    module: 3,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['hashing', 'equality', 'dict keys'],
    prompt: 'What does this dict contain?',
    code: `d = {1: 'int', True: 'bool', 1.0: 'float'}
print(d)`,
    codeOutput: "{1: 'float'}\n",
    options: [
      "`{1: 'int', True: 'bool', 1.0: 'float'}`: three different types are three keys.",
      "`{1: 'float'}`: 1, True and 1.0 are equal and hash the same, so they are one key; the first key object stays and the last value wins.",
      "`{True: 'float'}`: the last key replaces the first one.",
      'TypeError: bool and float keys cannot be mixed.',
    ],
    answer: 1,
    explain: [
      'Dict keys are matched by hash and equality, not type: `1 == True == 1.0`.',
      'Right. Equal values must hash equally, so these collide into one entry. On an update the stored key keeps its first form (1) and the value is replaced each time.',
      'Assigning to an existing key replaces the value, not the key object.',
      'Any hashable values can be keys together.',
    ],
    lesson: L(3),
    checks: [{ code: 'print(1 == True == 1.0, hash(1) == hash(True) == hash(1.0))', output: 'True True\n', shows: 'equal values with equal hashes' }],
  },
  {
    id: 'm03-q05',
    module: 3,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['tuple', 'augmented assignment', 'mutability'],
    prompt: 'What does this print?',
    code: `t = ([1],)
try:
    t[0] += [2]
except TypeError:
    print('error', t)`,
    codeOutput: 'error ([1, 2],)\n',
    options: [
      '`error ([1],)`: the TypeError stops the change before it happens.',
      'Nothing: the list inside can change, so there is no error.',
      '`([1, 2],)` with no error message: tuples allow changes to their items.',
      '`error ([1, 2],)`: `+=` first extends the list in place, then the assignment back into the tuple fails.',
    ],
    answer: 3,
    explain: [
      'The list is extended before the assignment is attempted, so the change happens and then the error.',
      'The final step, `t[0] = ...`, assigns to a tuple item, which raises TypeError.',
      'The error is raised, so the except prints.',
      'Right. `t[0] += [2]` is `t[0] = t[0].__iadd__([2])`: the in-place extend succeeds, then storing into the tuple fails. Prefer `t[0].extend([2])`, which does not assign.',
    ],
    lesson: L(2),
    checks: [{ code: 't = ([1],)\nt[0].extend([2])\nprint(t)', output: '([1, 2],)\n', shows: 'extend changes the list without assigning to the tuple' }],
  },
  {
    id: 'm03-q06',
    module: 3,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['sorting', 'stability', 'key'],
    prompt: 'You must order employees by department, and within each department keep the existing order (by hire date). What is the right approach?',
    code: `staff = [('ana', 'ops'), ('bo', 'dev'), ('cy', 'ops'), ('di', 'dev')]
print(sorted(staff, key=lambda s: s[1]))`,
    codeOutput: "[('bo', 'dev'), ('di', 'dev'), ('ana', 'ops'), ('cy', 'ops')]\n",
    options: [
      'Sort by department only: Python\'s sort is stable, so people within one department keep their current order.',
      'Sort by department, then shuffle each group back with a second loop.',
      'Use `sort(key=..., stable=True)`; stability is off by default.',
      'Use a dict of lists, because sort cannot keep any order.',
    ],
    answer: 0,
    explain: [
      'Right. Python guarantees a stable sort: equal keys keep their relative order. bo stays before di, ana before cy.',
      'No second pass is needed; stability already keeps the order.',
      'There is no `stable` parameter: every Python sort is stable.',
      'Grouping into a dict works but is unnecessary; the stable sort does it in one call.',
    ],
    lesson: L(1),
    checks: [{ code: "staff = [('ana', 'ops'), ('bo', 'dev')]\ntry:\n    sorted(staff, key=lambda s: s[1], stable=True)\nexcept TypeError:\n    print('no stable parameter')", output: 'no stable parameter\n', shows: 'sorted has no stable argument' }],
  },
  {
    id: 'm03-q07',
    module: 3,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['hash', 'mutable keys', 'dict'],
    prompt: 'A cache keyed by a small object starts missing entries after the object is updated. What happened?',
    code: `class Key:
    def __init__(self, v):
        self.v = v
    def __eq__(self, other):
        return self.v == other.v
    def __hash__(self):
        return hash(self.v)

k = Key(1)
cache = {k: 'found'}
k.v = 2
print(Key(2) in cache, Key(1) in cache)`,
    codeOutput: 'False False\n',
    options: [
      'dicts copy their keys, so the change to k is invisible to the cache.',
      'The entry was deleted when k changed.',
      'The key was stored under the hash of 1. Now its hash is 2 (wrong bucket) and it no longer equals Key(1), so neither lookup finds it. Keys must not change while in a dict: make them immutable (a frozen dataclass).',
      '`in` compares identity for objects, so only k itself can find the entry.',
    ],
    answer: 2,
    explain: [
      'The dict holds the same object; that is why changing it breaks the lookup.',
      'The entry is still in the dict (`len(cache)` is 1); it just cannot be found.',
      'Right. A dict finds a key by its hash, then checks equality. Changing a key\'s hash after insertion strands the entry. Immutable keys (tuples, frozen dataclasses) prevent this.',
      'Lookups use `__hash__` and `__eq__`, which this class defines.',
    ],
    lesson: L(3),
    checks: [
      { code: 'class Key:\n    def __init__(self, v):\n        self.v = v\n    def __eq__(self, o):\n        return self.v == o.v\n    def __hash__(self):\n        return hash(self.v)\n\nk = Key(1)\ncache = {k: 1}\nk.v = 2\nprint(len(cache), k in cache)', output: '1 False\n', shows: 'the entry is there but even k itself is not found' },
      { code: 'from dataclasses import dataclass, FrozenInstanceError\n@dataclass(frozen=True)\nclass Key:\n    v: int\nk = Key(1)\ntry:\n    k.v = 2\nexcept FrozenInstanceError:\n    print("frozen")', output: 'frozen\n', shows: 'a frozen dataclass cannot change' },
    ],
  },
  {
    id: 'm03-q08',
    module: 3,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['slice assignment', 'aliasing'],
    prompt: 'Two parts of a program share a list. What does this print?',
    code: `a = [1, 2, 3]
b = a
a[:] = [7]
c = a
a = [9]
print(b, c)`,
    codeOutput: '[7] [7]\n',
    options: [
      '`[1, 2, 3] [9]`: slice assignment makes a copy, and c follows a.',
      '`[7] [7]`: `a[:] = ...` replaces the contents of the shared list in place; `a = [9]` only moves the name a.',
      '`[7] [9]`: c is updated when a changes.',
      '`[9] [9]`: all three names point at the same list.',
    ],
    answer: 1,
    explain: [
      'Slice assignment changes the existing list; it makes no copy.',
      'Right. The first change happens inside the list b and a share. The last line rebinds a to a new list; b and c still name the old one, which holds [7].',
      'Names do not follow each other: c keeps pointing at the list it was given.',
      'After `a = [9]`, a names a different list from b and c.',
    ],
    lesson: L(6),
    checks: [{ code: 'a = [1, 2]\nb = a\na = [7]\nprint(b)', output: '[1, 2]\n', shows: 'plain assignment does not change the shared list' }],
  },
  {
    id: 'm03-q09',
    module: 3,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['heapq', 'priority queue', 'complexity'],
    prompt: 'A scheduler repeatedly takes the job with the smallest deadline from a pool of a million jobs, while new jobs keep arriving. Which structure fits best?',
    code: `import heapq
jobs = []
for deadline, name in [(5, 'e'), (1, 'a'), (3, 'c')]:
    heapq.heappush(jobs, (deadline, name))
print([heapq.heappop(jobs)[1] for _ in range(3)])`,
    codeOutput: "['a', 'c', 'e']\n",
    options: [
      'A list, sorted again after every insert.',
      'A deque, popping from the left.',
      'A dict from deadline to job, with `min(d)` to find the next.',
      'A heap (`heapq`): push and pop-smallest are both O(log n), without re-sorting the whole pool.',
    ],
    answer: 3,
    explain: [
      'Re-sorting after every insert costs O(n log n) per job; with a million jobs that dominates.',
      'A deque keeps insertion order, not deadline order.',
      '`min` over the keys scans all n keys every time (O(n)), and equal deadlines overwrite each other.',
      'Right. heapq keeps the smallest item at index 0 with O(log n) updates. Tuples like (deadline, counter, job) break ties without comparing jobs.',
    ],
    lesson: L(1),
    checks: [{ code: 'import heapq\nh = [5, 1, 3]\nheapq.heapify(h)\nprint(h[0])', output: '1\n', shows: 'the smallest item sits at index 0' }],
  },
  {
    id: 'm03-q10',
    module: 3,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['comprehension scope', 'variables'],
    prompt: 'What does this print?',
    code: `x = 'outer'
squares = [x * 2 for x in range(3)]
print(x, squares)`,
    codeOutput: "outer [0, 2, 4]\n",
    options: [
      '`outer [0, 2, 4]`: a comprehension\'s loop variable stays inside the comprehension and does not overwrite the outer x.',
      "`2 [0, 2, 4]`: the loop variable leaks out, as it does from a for loop.",
      "`outer ['outerouter', ...]`: x inside the comprehension is the outer text.",
      'NameError: x is defined twice.',
    ],
    answer: 0,
    explain: [
      'Right. In Python 3 comprehensions have their own scope for the loop variable, unlike a plain `for` loop, whose variable stays in the enclosing scope.',
      'That was Python 2 behaviour for list comprehensions. A plain for loop would leak; a comprehension does not.',
      'Inside the comprehension, x is the loop variable from range(3).',
      'Reusing a name is allowed; the comprehension\'s x is separate.',
    ],
    lesson: L(5),
    checks: [{ code: "x = 'outer'\nfor x in range(3):\n    pass\nprint(x)", output: '2\n', shows: 'a plain for loop does overwrite x' }],
  },
];
