// Senior Interview Challenge, Module 2: Control flow and functions. Content only. Every snippet and every check
// runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'control-flow-functions', lesson });

export const CONTROL_FLOW_QUESTIONS: PyQuestion[] = [
  {
    id: 'm02-q01',
    module: 2,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['mutable default', 'arguments'],
    prompt: 'What does this code print, and what is the best fix for the surprise in the output?',
    code: `def add_item(item, bucket=[]):
    bucket.append(item)
    return bucket

a = add_item(1)
b = add_item(2)
print(a, b)`,
    codeOutput: '[1, 2] [1, 2]\n',
    options: [
      'It prints `[1] [2]`, because every call gets a fresh empty list. Nothing needs fixing.',
      'It prints `[1, 2] [1, 2]`, because the default list is created once and shared. Fix it with `bucket=None` and build the list inside the function.',
      'It prints `[1, 2] [2]`, because a is a copy taken at the first call. Fix it by returning a copy.',
      'It raises TypeError, because default arguments must be immutable. Fix it by using a tuple.',
    ],
    answer: 1,
    explain: [
      'Defaults are evaluated once, when `def` runs, not on each call, so both calls append to the same list.',
      'Right. The `[]` default is one object made at definition time; a and b are the same list. The idiom is `bucket=None` and `if bucket is None: bucket = []` inside.',
      'Nothing is copied: a and b name the same list object, so both print `[1, 2]`.',
      'Python allows any default, mutable or not. That is exactly why this bug is easy to write.',
    ],
    lesson: L(4),
    checks: [
      { code: 'def add_item(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n\nprint(add_item(1), add_item(2))', output: '[1] [2]\n', shows: 'the None idiom gives each call its own list' },
      { code: 'def add_item(item, bucket=[]):\n    bucket.append(item)\n    return bucket\n\nprint(add_item(1) is add_item(2))', output: 'True\n', shows: 'both calls return the same list object' },
    ],
  },
  {
    id: 'm02-q02',
    module: 2,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['closures', 'late binding', 'lambda'],
    prompt: 'A retry helper builds one callback per attempt in a loop. What does this print?',
    code: `funcs = []
for i in range(3):
    funcs.append(lambda: i * 10)
print([f() for f in funcs])`,
    codeOutput: '[20, 20, 20]\n',
    options: [
      '`[0, 10, 20]`: each lambda captures the value of i when it is made.',
      'NameError: i no longer exists after the loop.',
      '`[20, 20, 20]`: each lambda looks i up when it is called, and by then the loop has left i at 2.',
      '`[0, 0, 0]`: lambdas capture the first value of a loop variable.',
    ],
    answer: 2,
    explain: [
      'Closures capture the variable, not its value at that moment. This is late binding.',
      'A for loop does not delete its variable: i is still 2 after the loop.',
      'Right. All three lambdas share the one variable i and read it at call time. Bind the value now with a default (`lambda i=i: i * 10`) or `functools.partial`.',
      'Nothing captures the first value; every lambda reads the variable as it is when called.',
    ],
    lesson: L(5),
    checks: [
      { code: 'funcs = [lambda i=i: i * 10 for i in range(3)]\nprint([f() for f in funcs])', output: '[0, 10, 20]\n', shows: 'a default binds the value at creation' },
      { code: 'for i in range(3):\n    pass\nprint(i)', output: '2\n', shows: 'i still exists after the loop, holding 2' },
    ],
  },
  {
    id: 'm02-q03',
    module: 2,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['scope', 'UnboundLocalError', 'LEGB'],
    prompt: 'This function crashes with UnboundLocalError, although `total` is clearly defined at the top. Why?',
    code: `total = 0

def add(n):
    total += n
    return total

add(5)`,
    codeRaises: 'UnboundLocalError',
    options: [
      'Assigning to total anywhere in the function makes it local for the whole function, so `total += n` reads a local that has no value yet. Pass the value in and return it (or, sparingly, declare `global total`).',
      'Global variables cannot be read inside functions in Python 3.',
      '`+=` is not allowed on ints; write `total = total + n`.',
      'The function runs before line 1, so total does not exist yet.',
    ],
    answer: 0,
    explain: [
      'Right. Python decides scope when compiling the function: an assignment makes the name local everywhere in it. `total = total + n` fails the same way. Returning a value keeps the function easy to test.',
      'Reading a global is fine; the problem is that this function also assigns to it.',
      '`total = total + n` is the same assignment and raises the same error.',
      'The call is on the last line, after total = 0 has run.',
    ],
    lesson: L(5),
    checks: [
      { code: 'total = 0\n\ndef add(n):\n    total = total + n\n\nadd(5)', raises: 'UnboundLocalError', shows: 'the long form fails the same way' },
      { code: 'total = 0\n\ndef add(total, n):\n    return total + n\n\ntotal = add(total, 5)\nprint(total)', output: '5\n', shows: 'passing in and returning works' },
    ],
  },
  {
    id: 'm02-q04',
    module: 2,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['keyword-only arguments', 'API design'],
    prompt: 'A payments API has `def transfer(src, dst, amount, dry_run=False)`. A caller wrote `transfer(a, b, 100, True)` and nobody noticed it was a dry run. What is the best change to the signature?',
    code: `def transfer(src, dst, amount, *, dry_run=False):
    return 'simulated' if dry_run else 'sent'

print(transfer('a', 'b', 100, dry_run=True))`,
    codeOutput: 'simulated\n',
    options: [
      'Rename it to `dry_run_flag` so readers notice it.',
      'Use `**kwargs` and read `kwargs.get(\'dry_run\')`.',
      'Change the default to True so mistakes are always safe.',
      'Make it keyword-only with a bare `*`, so a call must say `dry_run=True` and a positional True is rejected.',
    ],
    answer: 3,
    explain: [
      'A longer name does not help when the caller passes it by position: the name never appears in the call.',
      '`**kwargs` hides the parameter from readers, editors and type checkers, and accepts typos silently.',
      'That changes behaviour for every existing caller and still allows unreadable positional calls.',
      'Right. Parameters after `*` can only be given by name, so `transfer(a, b, 100, True)` raises TypeError and every call site documents itself.',
    ],
    lesson: L(4),
    checks: [{ code: 'def transfer(src, dst, amount, *, dry_run=False):\n    return dry_run\n\ntransfer("a", "b", 100, True)', raises: 'TypeError', shows: 'a positional flag is rejected' }],
  },
  {
    id: 'm02-q05',
    module: 2,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['for else', 'break'],
    prompt: 'What does this search loop print?',
    code: `for n in [3, 5, 7]:
    if n % 2 == 0:
        print('even', n)
        break
else:
    print('no even number')`,
    codeOutput: 'no even number\n',
    options: [
      'Nothing: the else belongs to the if, and the if is never true.',
      '`no even number`: a loop\'s else runs when the loop ends without break.',
      '`no even number` three times, once per item.',
      'It is a SyntaxError: else cannot follow a for loop.',
    ],
    answer: 1,
    explain: [
      'The else is indented level with `for`, so it belongs to the loop, not to the if.',
      'Right. The loop runs to the end without hitting break, so its else block runs once. It is the idiom for "searched everything, found nothing".',
      'The else block of a loop runs at most once, after the loop.',
      'for / else and while / else are valid Python.',
    ],
    lesson: L(2),
    checks: [{ code: 'for n in [3, 4]:\n    if n % 2 == 0:\n        break\nelse:\n    print("no even")\nprint("found", n)', output: 'found 4\n', shows: 'with a break, the else is skipped' }],
  },
  {
    id: 'm02-q06',
    module: 2,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['recursion', 'RecursionError', 'iteration'],
    prompt: 'A comment thread is stored as nested replies and can be thousands of levels deep. A recursive `depth()` works in tests and crashes in production. What do you recommend?',
    code: `def depth(node):
    return 0 if node is None else 1 + depth(node[1])

node = None
for i in range(5000):
    node = (i, node)
depth(node)`,
    codeRaises: 'RecursionError',
    options: [
      'Rewrite it with an explicit loop (or a stack for trees). Python has a recursion limit and no tail-call optimisation, so depth must not depend on the input size.',
      'Raise the limit with `sys.setrecursionlimit(10**6)` and keep the recursion.',
      'Wrap the call in try / except RecursionError and return 0.',
      'Add `@functools.lru_cache` so repeated calls are cheap.',
    ],
    answer: 0,
    explain: [
      'Right. A loop uses constant stack space whatever the depth. Recursion is fine for shapes known to be shallow; for user-controlled depth, iterate.',
      'A huge limit can crash the interpreter with a real C stack overflow instead of a catchable error. It moves the cliff, it does not remove it.',
      'That hides the failure and returns a wrong answer for every deep thread.',
      'Caching does not reduce depth: the first call still needs one frame per level.',
    ],
    lesson: L(6),
    checks: [
      { code: 'node = None\nfor i in range(5000):\n    node = (i, node)\nn = 0\nwhile node is not None:\n    n += 1\n    node = node[1]\nprint(n)', output: '5000\n', shows: 'a loop handles any depth' },
    ],
  },
  {
    id: 'm02-q07',
    module: 2,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['*args', '**kwargs', 'keyword-only'],
    prompt: 'What does this call return?',
    code: `def f(a, b=2, *args, c=3, **kw):
    return a, b, args, c, kw

print(f(1, 4, 5, c=6, d=7))`,
    codeOutput: "(1, 4, (5,), 6, {'d': 7})\n",
    options: [
      "`(1, 2, (4, 5), 6, {'d': 7})`: b keeps its default once *args is present.",
      "`(1, 4, (5,), 3, {'c': 6, 'd': 7})`: c goes into kw because it follows *args.",
      'TypeError: a default parameter cannot come before *args.',
      "`(1, 4, (5,), 6, {'d': 7})`: positionals fill a and b, the rest go to args; c is keyword-only; unknown names go to kw.",
    ],
    answer: 3,
    explain: [
      'Positional arguments fill named parameters first, so 4 goes to b; only the extra 5 lands in args.',
      'c is a named keyword-only parameter, so `c=6` binds to it; only names with no parameter go to kw.',
      'Defaults before *args are allowed.',
      'Right. 1 and 4 fill a and b, 5 is extra so args is (5,), c=6 matches the keyword-only parameter, and d=7 has no parameter so it goes to kw.',
    ],
    lesson: L(4),
    checks: [{ code: 'def f(a, b=2, *args, c=3, **kw):\n    return a, b, args, c, kw\n\nprint(f(1))', output: '(1, 2, (), 3, {})\n', shows: 'the defaults when only a is given' }],
  },
  {
    id: 'm02-q08',
    module: 2,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['sorting', 'key', 'lambda'],
    prompt: 'A leaderboard must show the highest score first and, for equal scores, names A to Z. What is the cleanest correct sort?',
    code: `rows = [('cy', 90), ('ana', 95), ('bo', 90)]
board = sorted(rows, key=lambda r: (-r[1], r[0]))
print(board)`,
    codeOutput: "[('ana', 95), ('bo', 90), ('cy', 90)]\n",
    options: [
      '`sorted(rows, key=lambda r: r[1], reverse=True)`, which also puts names in order.',
      'Sort with a `cmp` function that compares scores, then names.',
      'One key that returns a tuple, `(-score, name)`: tuples compare item by item, so score decides first and the name breaks ties.',
      'Sort by name, then call `reverse()` on the result.',
    ],
    answer: 2,
    explain: [
      'Reversing also reverses the tie order, and sorting by score alone keeps equal scores in their input order (cy before bo), not A to Z.',
      'Python 3 has no `cmp=` parameter; you would need `functools.cmp_to_key`, which is slower and harder to read.',
      'Right. Negating the number sorts it descending while the name stays ascending, in one pass. (For non-numeric keys, sort twice using stability: by name, then by score with reverse=True.)',
      'Reversing name order gives Z to A and ignores scores.',
    ],
    lesson: L(3),
    checks: [
      { code: "rows = [('cy', 90), ('ana', 95), ('bo', 90)]\nprint(sorted(rows, key=lambda r: r[1], reverse=True))", output: "[('ana', 95), ('cy', 90), ('bo', 90)]\n", shows: 'reverse by score alone leaves cy before bo' },
      { code: "rows = [('cy', 90), ('ana', 95), ('bo', 90)]\nprint(sorted(sorted(rows), key=lambda r: r[1], reverse=True))", output: "[('ana', 95), ('bo', 90), ('cy', 90)]\n", shows: 'the two-pass stable sort gives the same result' },
    ],
  },
  {
    id: 'm02-q09',
    module: 2,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['while', 'float', 'termination'],
    prompt: 'A progress loop `while x != 1.0: x += 0.1` never finishes in production. The guard below stops it after 20 rounds to show what happens. What is the bug, and the robust fix?',
    code: `x = 0.0
steps = 0
while x != 1.0 and steps < 20:
    x += 0.1
    steps += 1
print(steps, x == 1.0)`,
    codeOutput: '20 False\n',
    options: [
      'Ten additions of 0.1 give 0.9999999999999999, never exactly 1.0, so `!=` stays true. Loop a fixed number of times (`for i in range(10)`) and compute x from i, or compare with `<`.',
      '`while` re-evaluates `1.0` each round, which is slow; store it in a variable.',
      'x is reset to 0.0 on every round because of the assignment at the top.',
      '`!=` cannot compare floats; use `is not`.',
    ],
    answer: 0,
    explain: [
      'Right. Exact equality on accumulated floats is unreliable. Counting with ints (`x = i / 10`) removes the drift; a `<` test at least stops.',
      'Constants cost nothing to re-read; speed is not the problem, termination is.',
      'The assignment `x = 0.0` runs once, before the loop.',
      '`is not` compares identity, which is even less meaningful for floats.',
    ],
    lesson: L(2),
    checks: [{ code: 'xs = [i / 10 for i in range(11)]\nprint(xs[-1] == 1.0, len(xs))', output: 'True 11\n', shows: 'computing from an int counter hits 1.0 exactly' }],
  },
  {
    id: 'm02-q10',
    module: 2,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['lambda', 'def', 'readability'],
    prompt: 'A reviewer asks you to replace a five-line callback written as a chain of lambdas with a `def`. Which argument is the strongest?',
    code: `handler = lambda event: event.get('id')

def handle(event):
    return event.get('id')

print(handler.__name__, handle.__name__)`,
    codeOutput: '<lambda> handle\n',
    options: [
      'Lambdas run slower than functions defined with def.',
      'A def has a real name, which shows up in tracebacks, logs and profiles, and it can hold statements, a docstring and type hints. A lambda is for one short expression passed inline.',
      'Lambdas cannot be passed as arguments to other functions.',
      'Lambdas are deprecated in Python 3.12.',
    ],
    answer: 1,
    explain: [
      'Both make the same kind of function object; there is no meaningful speed difference.',
      'Right. Every lambda is called `<lambda>`, so a traceback in a chain of them does not say which one failed. Anything beyond one expression reads better as a named function.',
      'Passing lambdas is their main use (for example `key=`).',
      'Lambdas are not deprecated.',
    ],
    lesson: L(3),
    checks: [{ code: 'f = lambda: 1\ndef g():\n    return 1\nprint(type(f) is type(g))', output: 'True\n', shows: 'both are the same kind of function object' }],
  },
];
