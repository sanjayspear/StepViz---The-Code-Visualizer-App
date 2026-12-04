// Module 6: Modules and the standard library. Content only: edit the words freely. Runnable lessons are
// recorded with StepViz's Python tracer (`npm run learnpy`); the packaging lesson is written by hand. All code
// runs with real CPython (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const MODULES_STDLIB: PyModuleLessons = {
  slug: 'modules-stdlib',
  interview:
    'Expect questions on import side effects and caching, `if __name__ == \'__main__\'`, circular imports, `lru_cache` pitfalls, and choosing the right collection. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Imports',
      title: 'Modules, imports and __name__',
      plain: [
        'Every `.py` file is a module. `import shop` runs shop.py from top to bottom the first time, then keeps the module in `sys.modules`; later imports reuse it without running it again.',
        '`from shop import price` copies the name `price` into your file. `import shop` keeps one name, `shop`, and you write `shop.price`.',
        'When a file is run directly, its `__name__` is `\'__main__\'`; when it is imported, `__name__` is the module\'s name. `if __name__ == \'__main__\':` holds code that should run only when the file is the program.',
        'Because importing runs the whole file, keep top-level code to definitions. Work at import time (connecting to a database, reading files) slows every import and surprises tests.',
      ],
      comparison: {
        title: 'a toolbox borrowed once',
        text: 'The first time you need the neighbour\'s toolbox you walk over and get it (the module runs). After that it sits in your hall (`sys.modules`), and every later "can I borrow it?" is answered at once.',
      },
      code: `import math
import sys
from math import sqrt

def hypot(a, b):
    return sqrt(a * a + b * b)

if __name__ == '__main__':
    print(hypot(3, 4), math.pi > 3, 'math' in sys.modules)`,
      output: '5.0 True True\n',
      lineNotes: {
        3: '`from math import sqrt` puts the name sqrt in this file; math was already loaded, so nothing runs again.',
        8: 'This file is being run as the program, so `__name__` is `\'__main__\'` and the block runs. Imported from elsewhere, it would be skipped.',
      },
      mistakes: [
        {
          title: 'Star imports',
          why: '`from module import *` pours every name into your file, can silently replace yours, and hides where a name came from.',
          avoid: 'pi = "my pie"\nfrom math import *\nprint(pi)',
          avoidOutput: '3.141592653589793\n',
          better: 'import math\npi = "my pie"\nprint(pi, math.pi > 3)',
          betterOutput: 'my pie True\n',
        },
        {
          title: 'Naming your file after a module you use',
          why: 'A file called random.py or json.py in your project is found before the standard library\'s, so `import random` imports your file. The test below plays that out with a fake module.',
          context: 'import sys, types\nsys.modules["json"] = types.ModuleType("json")  # your own json.py, found first',
          avoid: 'import json\nprint(hasattr(json, "dumps"))',
          avoidOutput: 'False\n',
          better: 'del sys.modules["json"]\nimport importlib\njson = importlib.import_module("json")\nprint(hasattr(json, "dumps"))',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'A module runs once, on first import, and is cached in `sys.modules`.',
        '`import x` keeps one name; `from x import y` copies a name.',
        '`if __name__ == \'__main__\':` holds the "run as a program" part.',
        'Keep import-time work to definitions; avoid star imports.',
      ],
    },
    {
      tab: 'pip and pyproject',
      title: 'Installing packages and pyproject.toml',
      plain: [
        '`pip` installs packages from PyPI into the active environment. Always run it as `python -m pip`, so it is the pip of the Python you mean, inside your virtual environment.',
        'A project lists what it needs in `pyproject.toml`: its name and version, the Python versions it supports, and its dependencies with version ranges.',
        'For applications, pin exact versions for repeatable installs: a lock file (`pip freeze > requirements.txt`, or a tool such as uv or Poetry). Libraries keep ranges, so they fit into other projects.',
        '`pip install -e .` installs your own project in editable mode: code changes take effect without reinstalling.',
      ],
      comparison: {
        title: 'a recipe\'s ingredient list',
        text: '`pyproject.toml` is the ingredient list with acceptable brands ("any flour from version 2"). The lock file is the receipt from the shop: exactly what you bought, so the next cook gets the same cake.',
      },
      extra: [
        {
          label: 'In a terminal, with the virtual environment active',
          lang: 'shell',
          code: 'python -m pip install "requests>=2.31"\npython -m pip install -e .\npython -m pip freeze > requirements.txt',
        },
        {
          label: 'pyproject.toml',
          lang: 'toml',
          code: `[project]
name = "shop"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["requests>=2.31,<3"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"`,
        },
      ],
      code: `import tomllib

text = '''
[project]
name = "shop"
requires-python = ">=3.12"
dependencies = ["requests>=2.31,<3"]
'''
project = tomllib.loads(text)['project']
print(project['name'], project['dependencies'])`,
      output: "shop ['requests>=2.31,<3']\n",
      lineNotes: {
        9: '`tomllib` (standard library since 3.11) reads TOML, the format of pyproject.toml, into dicts and lists.',
      },
      mistakes: [
        {
          title: 'Version ranges with no upper bound for an app',
          why: 'An application that says only "requests>=2" can install a future major version with breaking changes. Pin or cap it; the comparison below shows a 3.0 slipping through.',
          context: 'def ok(version, low, high=None):\n    v = tuple(map(int, version.split(".")))\n    return v >= low and (high is None or v < high)',
          avoid: 'print(ok("3.0", (2, 31)))',
          avoidOutput: 'True\n',
          better: 'print(ok("3.0", (2, 31), (3, 0)))',
          betterOutput: 'False\n',
        },
        {
          title: 'Comparing versions as text',
          why: 'Text compares letter by letter, so "2.10" sorts before "2.9". Compare versions as numbers (or with `packaging.version`).',
          avoid: 'print("2.10" > "2.9")',
          avoidOutput: 'False\n',
          better: 'print(tuple(map(int, "2.10".split("."))) > tuple(map(int, "2.9".split("."))))',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'Use `python -m pip` inside a virtual environment.',
        '`pyproject.toml` declares the project and its dependencies.',
        'Apps pin exact versions in a lock file; libraries keep ranges.',
        '`pip install -e .` for working on your own package.',
      ],
    },
    {
      tab: 'collections',
      title: 'collections: Counter, defaultdict, deque, namedtuple',
      plain: [
        '`Counter` counts things: `Counter(words).most_common(2)` gives the two most frequent.',
        '`defaultdict(list)` makes a missing key\'s value for you the first time you use it, so grouping needs no "if key not in d" checks.',
        '`deque` is a list built for both ends: `append` / `appendleft` and `pop` / `popleft` are all fast. With `maxlen` it keeps only the newest items.',
        '`namedtuple` gives a tuple named fields (`p.x`); for anything bigger, a dataclass is usually clearer.',
      ],
      comparison: {
        title: 'the right container in the kitchen',
        text: 'You could keep everything in one big box, but a tally sheet (Counter), labelled jars that appear when you need a new label (defaultdict) and a plate rack open at both ends (deque) make each job quicker.',
      },
      code: `from collections import Counter, defaultdict, deque

words = ['tea', 'cake', 'tea', 'jam', 'tea']
top = Counter(words).most_common(1)
by_letter = defaultdict(list)
for w in words[:3]:
    by_letter[w[0]].append(w)
recent = deque([1, 2, 3], maxlen=3)
recent.append(4)
print(top, dict(by_letter), list(recent))`,
      output: "[('tea', 3)] {'t': ['tea', 'tea'], 'c': ['cake']} [2, 3, 4]\n",
      lineNotes: {
        4: '`most_common(1)` gives the single most frequent word with its count.',
        7: 'A missing key gets a new empty list automatically, then the word is appended to the list for its first letter.',
        9: 'The deque holds at most 3 items, so adding 4 pushes 1 out at the other end.',
      },
      notes: {
        8: '`\'cake\'` starts with c, a new key, so by_letter makes an empty list for c and appends `\'cake\'`. (The box is too long to show it.)',
        10: '`\'tea\'` starts with t, already a key, so it is appended to the existing list for t.',
      },
      mistakes: [
        {
          title: 'Counting by hand',
          why: 'Manual counting needs a check for new keys on every item. `Counter` does it in one call and adds `most_common`.',
          context: "words = ['a', 'b', 'a']",
          avoid: 'counts = {}\nfor w in words:\n    counts[w] += 1',
          avoidRaises: 'KeyError',
          better: 'from collections import Counter\ncounts = Counter(words)\nprint(counts["a"], counts["z"])',
          betterOutput: '2 0\n',
        },
        {
          title: 'Reading a defaultdict to check for a key',
          why: 'Even reading `d[key]` on a defaultdict adds the key. Use `key in d` to check.',
          context: 'from collections import defaultdict\nd = defaultdict(list)',
          avoid: 'if d["x"]:\n    pass',
          after: 'print(len(d))',
          avoidOutput: '1\n',
          better: 'if "x" in d:\n    pass',
          betterOutput: '0\n',
        },
      ],
      recap: [
        '`Counter` counts; `most_common(n)` ranks.',
        '`defaultdict(list)` groups without key checks; reading adds keys.',
        '`deque` is fast at both ends; `maxlen` keeps the newest.',
        '`namedtuple` for small records; dataclasses for bigger ones.',
      ],
    },
    {
      tab: 'itertools',
      title: 'itertools: lazy building blocks',
      plain: [
        '`itertools` combines iterables without building lists: `chain` joins them, `islice` takes a slice of anything, `groupby` groups neighbours with the same key.',
        '`groupby` only groups items that are next to each other, so sort by the same key first.',
        '`product`, `permutations` and `combinations` produce every pairing or ordering, one at a time.',
        'They are lazy: values are made only when something asks for them, so they work on huge or endless sources (Module 7 explains how).',
      ],
      comparison: {
        title: 'a model railway kit',
        text: 'itertools is a box of track pieces: a joiner (chain), a switch that lets only a few carriages through (islice), a sorter into sidings (groupby). Snap them together and the train only moves when you pull it.',
      },
      code: `from itertools import chain, groupby, islice, combinations

both = list(chain([1, 2], [3]))
first_two = list(islice('abcdef', 2))
words = sorted(['ant', 'bee', 'ape'], key=lambda w: w[0])
groups = {k: list(g) for k, g in groupby(words, key=lambda w: w[0])}
pairs = list(combinations('xyz', 2))
print(both, first_two, groups, len(pairs))`,
      output: "[1, 2, 3] ['a', 'b'] {'a': ['ant', 'ape'], 'b': ['bee']} 3\n",
      lineNotes: {
        5: 'groupby only groups neighbours, so the words are sorted by their first letter first.',
        7: 'Every pair of two from x, y, z without repeats: xy, xz and yz.',
      },
      mistakes: [
        {
          title: 'groupby on unsorted data',
          why: '`groupby` starts a new group whenever the key changes, so unsorted data gives the same key twice.',
          context: "from itertools import groupby\nwords = ['ant', 'bee', 'ape']",
          avoid: 'print([k for k, _ in groupby(words, key=lambda w: w[0])])',
          avoidOutput: "['a', 'b', 'a']\n",
          better: 'words.sort(key=lambda w: w[0])\nprint([k for k, _ in groupby(words, key=lambda w: w[0])])',
          betterOutput: "['a', 'b']\n",
        },
        {
          title: 'Using a group after moving on',
          why: 'Each group shares the underlying iterator; once `groupby` moves to the next group, the old one is empty. Turn it into a list straight away.',
          context: "from itertools import groupby\ndata = 'aabb'",
          avoid: 'groups = [g for _, g in groupby(data)]\nprint([list(g) for g in groups])',
          avoidOutput: '[[], []]\n',
          better: 'groups = [list(g) for _, g in groupby(data)]\nprint(groups)',
          betterOutput: "[['a', 'a'], ['b', 'b']]\n",
        },
      ],
      recap: [
        '`chain`, `islice`, `groupby`, `combinations` and friends are lazy.',
        'Sort before `groupby`.',
        'Use each group at once (or make it a list).',
      ],
    },
    {
      tab: 'functools',
      title: 'functools: lru_cache, partial, reduce, wraps',
      plain: [
        '`@lru_cache` remembers a function\'s results by its arguments, so a repeated call returns at once. The arguments must be hashable; `cache_info()` shows hits and misses.',
        'It suits pure functions: same input, same output, no side effects. On a method it also keeps `self` alive in the cache.',
        '`partial(func, x)` makes a new function with some arguments already filled in. `reduce` folds a list into one value (often `sum`, `max` or a loop reads better).',
        '`wraps` keeps a function\'s name and docstring when you wrap it in a decorator (Module 7).',
      ],
      comparison: {
        title: 'a times-table on the wall',
        text: 'Working out 7 × 8 again and again is slow; writing answers on a chart the first time and reading them afterwards is instant. That chart is the cache, and it only works because 7 × 8 never changes.',
      },
      code: `from functools import lru_cache, partial

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(fib(6), fib.cache_info().hits, square(7))`,
      output: '8 4 49\n',
      lineNotes: {
        10: '`partial` fills in exp=2, giving a new one-argument function.',
      },
      mistakes: [
        {
          title: 'Caching a function with a list argument',
          why: 'The cache keys are the arguments, which must be hashable. Pass a tuple instead of a list.',
          context: 'from functools import lru_cache\n@lru_cache\ndef total(xs):\n    return sum(xs)',
          avoid: 'total([1, 2])',
          avoidRaises: 'TypeError',
          better: 'print(total((1, 2)))',
          betterOutput: '3\n',
        },
        {
          title: 'Caching a function whose result changes',
          why: 'The cache returns the first answer for ever, even when the data behind it changed. Cache only pure functions.',
          context: 'from functools import lru_cache\nprices = {"tea": 2}',
          avoid: '@lru_cache\ndef price(item):\n    return prices[item]\n\nprice("tea")\nprices["tea"] = 3\nprint(price("tea"))',
          avoidOutput: '2\n',
          better: 'def price(item):\n    return prices[item]\n\nprice("tea")\nprices["tea"] = 3\nprint(price("tea"))',
          betterOutput: '3\n',
        },
      ],
      recap: [
        '`lru_cache` remembers results of pure functions with hashable arguments.',
        '`partial` pre-fills arguments.',
        '`reduce` folds; built-ins often read better.',
        '`wraps` keeps names when decorating.',
      ],
    },
    {
      tab: 'json, datetime, re',
      title: 'json, datetime and re',
      plain: [
        '`json.dumps` turns dicts, lists, text, numbers, True / False and None into JSON text; `json.loads` turns it back. Tuples become lists, and dict keys become text.',
        '`datetime` holds a date and time; subtracting two gives a `timedelta`. Use timezone-aware times (`datetime.now(timezone.utc)`) for anything stored or compared across machines.',
        '`re` finds patterns in text: `re.findall(r\'\\d+\', text)` gives every run of digits. Write patterns as raw strings (`r\'...\'`) so backslashes reach `re` unchanged.',
        'Prefer plain string methods (`startswith`, `split`) when they do the job; a regular expression is for real patterns.',
      ],
      comparison: {
        title: 'a translator, a calendar and a sieve',
        text: 'json translates your objects into a language other programs read; datetime is the calendar that knows months have different lengths; re is a sieve that lets through only the bits of text with the right shape.',
      },
      code: `import json, re
from datetime import datetime, timedelta, timezone

order = {'id': 7, 'items': ('tea', 'jam'), 'paid': True}
text = json.dumps(order)
back = json.loads(text)
start = datetime(2024, 2, 28, tzinfo=timezone.utc)
due = start + timedelta(days=2)
codes = re.findall(r'[A-Z]{2}\\d{3}', 'ok AB123, no ab999, CD456')
print(text, back['items'], due.date(), codes)`,
      output: '{"id": 7, "items": ["tea", "jam"], "paid": true} [\'tea\', \'jam\'] 2024-03-01 [\'AB123\', \'CD456\']\n',
      lineNotes: {
        5: 'The tuple becomes a JSON list and True becomes `true`.',
        6: 'Reading it back gives a list, not the tuple we started with.',
        8: '2024 is a leap year, so two days after 28 February is 1 March.',
        9: 'The pattern means two capital letters then three digits; `ab999` does not match.',
      },
      mistakes: [
        {
          title: 'Comparing naive and aware datetimes',
          why: 'A datetime without a timezone cannot be compared with one that has one: Python raises TypeError rather than guess.',
          context: 'from datetime import datetime, timezone',
          avoid: 'print(datetime(2024, 1, 1) < datetime(2024, 1, 2, tzinfo=timezone.utc))',
          avoidRaises: 'TypeError',
          better: 'print(datetime(2024, 1, 1, tzinfo=timezone.utc) < datetime(2024, 1, 2, tzinfo=timezone.utc))',
          betterOutput: 'True\n',
        },
        {
          title: 'A pattern without a raw string',
          why: 'In a normal string `\\b` is a backspace character, not the word boundary `re` expects, so the pattern quietly matches nothing.',
          context: 'import re',
          avoid: 'print(re.findall("\\bcat\\b", "a cat sat"))',
          avoidOutput: '[]\n',
          better: 'print(re.findall(r"\\bcat\\b", "a cat sat"))',
          betterOutput: "['cat']\n",
        },
      ],
      recap: [
        '`json.dumps` / `loads`; tuples come back as lists.',
        'Use timezone-aware datetimes; differences are timedeltas.',
        'Write regex patterns as raw strings.',
        'Use string methods when a pattern is overkill.',
      ],
    },
  ],
};
