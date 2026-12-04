// Senior Interview Challenge, Module 6: Modules and the standard library. Content only. Every snippet and every
// check runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts. Snippets about importing write their
// own module files into the empty temporary folder each check runs in.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'modules-stdlib', lesson });

export const MODULES_STDLIB_QUESTIONS: PyQuestion[] = [
  {
    id: 'm06-q01',
    module: 6,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['imports', 'sys.modules', 'side effects'],
    prompt: 'The snippet writes a small module file, then imports it twice. What does it print?',
    code: `import importlib, os, sys
sys.path.insert(0, os.getcwd())
with open('shop_settings.py', 'w', encoding='utf-8') as f:
    f.write("print('loading settings')\\nDEBUG = True\\n")
importlib.invalidate_caches()

import shop_settings
import shop_settings
print(shop_settings.DEBUG)`,
    codeOutput: 'loading settings\nTrue\n',
    options: [
      '`loading settings` twice, then `True`: each import runs the file.',
      '`True` only: modules never run their top-level code.',
      '`loading settings` once, then `True`: the first import runs the module and caches it in `sys.modules`; the second reuses it.',
      'ImportError: a module cannot be imported twice.',
    ],
    answer: 2,
    explain: [
      'Imports are cached; the file runs only on the first import in a process.',
      'Top-level code does run, once, on first import.',
      'Right. That cache is why import-time side effects (connecting, reading files) happen once and at an unpredictable moment, and why modules make poor places for heavy work.',
      'Repeated imports are normal and cheap.',
    ],
    lesson: L(1),
    checks: [{ code: 'import sys, json\nimport json as again\nprint(again is sys.modules["json"])', output: 'True\n', shows: 'every import returns the cached module object' }],
  },
  {
    id: 'm06-q02',
    module: 6,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['circular imports', 'ImportError'],
    prompt: 'Two modules import from each other, and the app now fails to start with ImportError ("partially initialized module"). The snippet recreates it. What is the cause and the usual fix?',
    code: `import importlib, os, sys
sys.path.insert(0, os.getcwd())
with open('orders_a.py', 'w', encoding='utf-8') as f:
    f.write('import orders_b\\nVALUE = 1\\n')
with open('orders_b.py', 'w', encoding='utf-8') as f:
    f.write('from orders_a import VALUE\\n')
importlib.invalidate_caches()
import orders_a`,
    codeRaises: 'ImportError',
    options: [
      'orders_a imports orders_b before VALUE exists; orders_b then asks for VALUE from the half-run orders_a. Move the shared name into a third module (or import inside the function that needs it).',
      'Python does not allow two files in one folder to import each other at all.',
      'The files need an `__init__.py` next to them.',
      'VALUE must be declared with `global` in orders_a.',
    ],
    answer: 0,
    explain: [
      'Right. Module code runs top to bottom; a cycle exposes a module before its names exist. Breaking the cycle (a common third module) is the robust fix; a local import is the quick one.',
      'Cycles are allowed when no name is needed before it exists (`import orders_a` and using `orders_a.VALUE` later works).',
      'Plain modules on sys.path need no package file.',
      '`global` has no effect at module level.',
    ],
    lesson: L(1),
    checks: [
      { code: "import importlib, os, sys\nsys.path.insert(0, os.getcwd())\nwith open('cyc_a.py', 'w', encoding='utf-8') as f:\n    f.write('import cyc_b\\nVALUE = 1\\n')\nwith open('cyc_b.py', 'w', encoding='utf-8') as f:\n    f.write('import cyc_a\\ndef get():\\n    return cyc_a.VALUE\\n')\nimportlib.invalidate_caches()\nimport cyc_a, cyc_b\nprint(cyc_b.get())", output: '1\n', shows: 'reading the name later, through the module, works' },
    ],
  },
  {
    id: 'm06-q03',
    module: 6,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['lru_cache', 'methods', 'memory'],
    prompt: 'A team puts `@lru_cache(maxsize=None)` on an instance method of a short-lived Report class. Memory keeps growing. Why, and what would you do instead?',
    code: `import functools, gc, weakref

class Report:
    @functools.lru_cache(maxsize=None)
    def total(self):
        return 42

r = Report()
r.total()
alive = weakref.ref(r)
del r
gc.collect()
print(alive() is not None)`,
    codeOutput: 'True\n',
    options: [
      'lru_cache leaks only when maxsize is set; None is safe.',
      'The garbage collector is disabled while a cache exists.',
      'Report needs `__slots__` so the cache can free it.',
      'The cache lives on the class and its keys include `self`, so every Report ever used stays alive. Cache per instance (`functools.cached_property`, or a dict on self), or give the cache a small maxsize.',
    ],
    answer: 3,
    explain: [
      'An unbounded cache is the worst case: nothing is ever evicted.',
      'gc runs normally; the cache holds strong references, so the object is not garbage.',
      'Slots change attribute storage, not who refers to the object.',
      'Right. The function-level cache outlives every instance and holds them as keys. cached_property stores the value on the instance, so it dies with it.',
    ],
    lesson: L(5),
    checks: [{ code: 'import functools, gc, weakref\nclass Report:\n    @functools.cached_property\n    def total(self):\n        return 42\nr = Report()\nr.total\nalive = weakref.ref(r)\ndel r\ngc.collect()\nprint(alive() is None)', output: 'True\n', shows: 'cached_property lets the instance go' }],
  },
  {
    id: 'm06-q04',
    module: 6,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['Counter', 'collections'],
    prompt: 'Stock counts are subtracted with Counter. What does this print?',
    code: `from collections import Counter
stock = Counter(apples=3, pears=1)
sold = Counter(apples=1, pears=2)
print(stock - sold)`,
    codeOutput: "Counter({'apples': 2})\n",
    options: [
      "`Counter({'apples': 2})`: `-` keeps only positive counts, so pears (-1) disappears.",
      "`Counter({'apples': 2, 'pears': -1})`: subtraction keeps negatives.",
      "`Counter({'apples': 2, 'pears': 0})`: counts stop at zero.",
      'TypeError: Counters cannot be subtracted.',
    ],
    answer: 0,
    explain: [
      'Right. Counter arithmetic drops zero and negative results. If you need negatives (an oversold item), use `stock.subtract(sold)`, which keeps them.',
      'That is what `.subtract()` does, not the `-` operator.',
      'Zero and negative counts are both removed by `-`.',
      'Counters support +, -, & and |.',
    ],
    lesson: L(3),
    checks: [{ code: 'from collections import Counter\nstock = Counter(apples=3, pears=1)\nstock.subtract(Counter(apples=1, pears=2))\nprint(stock)', output: "Counter({'apples': 2, 'pears': -1})\n", shows: 'subtract() keeps negatives' }],
  },
  {
    id: 'm06-q05',
    module: 6,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['itertools', 'batched', 'streams'],
    prompt: 'You must send rows from a large generator to an API in groups of 3 (the last group may be shorter). What is the best tool in Python 3.12+?',
    code: `from itertools import batched

rows = (n for n in range(7))
print(list(batched(rows, 3)))`,
    codeOutput: '[(0, 1, 2), (3, 4, 5), (6,)]\n',
    options: [
      'Convert to a list and slice with `rows[i:i + 3]` in a loop.',
      '`zip(rows, rows, rows)`, which groups by three.',
      '`itertools.batched(rows, 3)` (3.12+): it works on any iterable, lazily, and keeps the short last batch.',
      '`itertools.groupby(rows, key=lambda n: n // 3)`.',
    ],
    answer: 2,
    explain: [
      'Slicing needs the whole stream in memory first.',
      'zip on one iterator does group by three, but drops the short last group silently.',
      'Right. batched yields tuples of up to n items as they are consumed. Before 3.12 the recipe was `zip(*[iter(rows)] * 3)`, which loses the tail.',
      'groupby works only for counted sequences and is harder to read.',
    ],
    lesson: L(4),
    checks: [{ code: 'rows = iter(range(7))\nprint(list(zip(rows, rows, rows)))', output: '[(0, 1, 2), (3, 4, 5)]\n', shows: 'the zip trick drops the short last group' }],
  },
  {
    id: 'm06-q06',
    module: 6,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['json', 'round trip', 'types'],
    prompt: 'A cache stores dicts as JSON and reads them back. What comes back?',
    code: `import json
data = {1: (2, 3), 'ok': None}
print(json.loads(json.dumps(data)))`,
    codeOutput: "{'1': [2, 3], 'ok': None}\n",
    options: [
      "`{1: (2, 3), 'ok': None}`: JSON round-trips Python types.",
      "`{'1': [2, 3], 'ok': None}`: JSON object keys are always text, and arrays come back as lists.",
      "`{'1': [2, 3], 'ok': 'null'}`: None becomes the text null.",
      'TypeError: int keys cannot be dumped.',
    ],
    answer: 1,
    explain: [
      'JSON has no int keys and no tuples, so the types change on the way.',
      'Right. dumps turns the int key 1 into "1" and the tuple into an array; loads gives a str key and a list. Code reading the cache with `data[1]` gets KeyError.',
      'None becomes JSON null and comes back as None.',
      'dumps converts int keys to strings silently.',
    ],
    lesson: L(6),
    checks: [{ code: 'import json\nprint(json.dumps({1: True}))', output: '{"1": true}\n', shows: 'the int key becomes a string on the way out' }],
  },
  {
    id: 'm06-q07',
    module: 6,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['datetime', 'time zones', 'UTC'],
    prompt: 'A code base stamps events with `datetime.utcnow()`, which Python 3.12 deprecates. What should replace it, and why?',
    code: `from datetime import datetime, timezone
stamp = datetime.now(timezone.utc)
print(stamp.tzinfo is not None, stamp.utcoffset())`,
    codeOutput: 'True 0:00:00\n',
    options: [
      '`datetime.now()`, because local time is what users see.',
      '`time.time()`, since floats are simpler.',
      'Keep utcnow() and silence the warning.',
      '`datetime.now(timezone.utc)`: an aware datetime that says it is UTC. utcnow() returns a naive value that other code may read as local time.',
    ],
    answer: 3,
    explain: [
      'Local time depends on the machine and jumps at daylight saving changes; store UTC and convert for display.',
      'Floats lose the meaning and are easy to mix up with milliseconds.',
      'The deprecation is there because naive "UTC" values cause real bugs.',
      'Right. Aware datetimes compare and convert correctly. A naive UTC value has no zone, so `.astimezone()` treats it as local time.',
    ],
    lesson: L(6),
    checks: [{ code: 'from datetime import datetime, timezone\ntry:\n    datetime(2024, 1, 1) < datetime(2024, 1, 1, tzinfo=timezone.utc)\nexcept TypeError:\n    print("naive and aware do not mix")', output: 'naive and aware do not mix\n', shows: 'mixing naive and aware values fails' }],
  },
  {
    id: 'm06-q08',
    module: 6,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['re', 'greedy', 'non-greedy'],
    prompt: 'A quick HTML tag extractor uses this pattern. What does it return?',
    code: `import re
print(re.findall(r'<.+>', '<b>hi</b><i>!</i>'))`,
    codeOutput: "['<b>hi</b><i>!</i>']\n",
    options: [
      "`['<b>hi</b><i>!</i>']`: `.+` is greedy and runs to the last `>`. Use `<.+?>` (or a real HTML parser).",
      "`['<b>', '</b>', '<i>', '</i>']`: one match per tag.",
      "`['<b>', '<i>']`: findall skips closing tags.",
      '`[]`: `<` must be escaped in a pattern.',
    ],
    answer: 0,
    explain: [
      'Right. Greedy quantifiers take as much as they can and back off only as needed. `+?` takes as little as possible.',
      'That is the non-greedy result.',
      'findall returns every non-overlapping match of the pattern.',
      '`<` and `>` are ordinary characters in a regex.',
    ],
    lesson: L(6),
    checks: [{ code: "import re\nprint(re.findall(r'<.+?>', '<b>hi</b><i>!</i>'))", output: "['<b>', '</b>', '<i>', '</i>']\n", shows: 'the non-greedy pattern matches each tag' }],
  },
  {
    id: 'm06-q09',
    module: 6,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['__main__', 'import side effects', 'testing'],
    prompt: 'Importing a script into a test runs its whole job (here, a print). What is the fix?',
    code: `import importlib, os, sys
sys.path.insert(0, os.getcwd())
with open('nightly_job.py', 'w', encoding='utf-8') as f:
    f.write("def main():\\n    print('sending emails')\\n\\nmain()\\n")
importlib.invalidate_caches()
import nightly_job`,
    codeOutput: 'sending emails\n',
    options: [
      'Rename the file so the test cannot import it.',
      'Guard the call: `if __name__ == \'__main__\': main()`. Running the file still calls main; importing it only defines the function.',
      'Wrap the import in try / except.',
      'Delete `sys.modules[\'nightly_job\']` before importing.',
    ],
    answer: 1,
    explain: [
      'Then nothing can import or test it.',
      'Right. `__name__` is `\'__main__\'` only when the file is run as the program; when imported it is the module\'s name.',
      'Nothing raises; the problem is the job running.',
      'That forces the module to run again, which is the opposite.',
    ],
    lesson: L(1),
    checks: [{ code: "import importlib, os, sys\nsys.path.insert(0, os.getcwd())\nwith open('nightly_safe.py', 'w', encoding='utf-8') as f:\n    f.write(\"def main():\\n    print('sending emails')\\n\\nif __name__ == '__main__':\\n    main()\\n\")\nimportlib.invalidate_caches()\nimport nightly_safe\nprint('imported quietly')", output: 'imported quietly\n', shows: 'with the guard, importing runs nothing' }],
  },
  {
    id: 'm06-q10',
    module: 6,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['dependencies', 'pinning', 'libraries'],
    prompt: 'You maintain both an internal web service and a small open-source library. How should each declare its dependencies?',
    options: [
      'Pin exact versions in both, so nothing ever changes.',
      'Use ranges in both, so both pick up fixes automatically.',
      'The library declares compatible ranges in pyproject.toml (so it can live next to other packages); the service also pins an exact, hashed lock file for repeatable deploys.',
      'Neither should declare dependencies; document them in the README.',
    ],
    answer: 2,
    explain: [
      'Exact pins in a library clash with every other package that needs a slightly different version, making it uninstallable alongside them.',
      'Unpinned services can deploy a different, untested set of versions on each build.',
      'Right. Libraries state what they support; applications lock what they ship. Tools such as uv, pip-tools or Poetry produce the lock file from the ranges.',
      'Undeclared dependencies break installs and tooling.',
    ],
    lesson: L(2),
    checks: [],
  },
];
