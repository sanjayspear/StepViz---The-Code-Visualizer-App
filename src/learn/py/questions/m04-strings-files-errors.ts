// Senior Interview Challenge, Module 4: Strings, files and errors. Content only. Every snippet and every check
// runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts (file snippets in an empty temporary folder).
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'strings-files-errors', lesson });

export const STRINGS_FILES_ERRORS_QUESTIONS: PyQuestion[] = [
  {
    id: 'm04-q01',
    module: 4,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['finally', 'return', 'swallowed exceptions'],
    prompt: 'A save routine "never fails" in the logs, even when the disk is full. What is going on?',
    code: `def save():
    try:
        raise OSError('disk full')
    finally:
        return 'saved'

print(save())`,
    codeOutput: 'saved\n',
    options: [
      'OSError is not an Exception subclass, so it is ignored.',
      'The finally block runs only when no error happened.',
      'A `return` inside `finally` replaces the exception in flight, so the error is silently discarded. Never return (or break) from finally; return after the try statement instead.',
      'print catches exceptions raised by its arguments.',
    ],
    answer: 2,
    explain: [
      'OSError is an ordinary Exception subclass.',
      'finally always runs, error or not; here it runs while the OSError is propagating.',
      'Right. Leaving a finally block with return, break or continue cancels the pending exception. Recent Pythons warn about it (PEP 765); linters flag it too.',
      'print never sees an exception; save() returned normally.',
    ],
    lesson: L(4),
    checks: [
      { code: "def save():\n    try:\n        raise OSError('disk full')\n    finally:\n        pass\n    return 'saved'\n\nsave()", raises: 'OSError', shows: 'without return in finally, the error propagates' },
    ],
  },
  {
    id: 'm04-q02',
    module: 4,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['try', 'finally', 'return order'],
    prompt: 'What does this print, in order?',
    code: `def f():
    try:
        print('try')
        return 'from try'
    finally:
        print('finally')

print(f())`,
    codeOutput: 'try\nfinally\nfrom try\n',
    options: [
      '`try`, `finally`, `from try`: the return value is computed, finally runs, then the function returns it.',
      '`try`, `from try`: return leaves before finally.',
      '`try`, `from try`, `finally`: finally runs after the caller prints.',
      '`finally`, `try`, `from try`: finally runs first.',
    ],
    answer: 0,
    explain: [
      'Right. `return` evaluates its value, then finally runs before control leaves the function, and only then does the caller receive the value.',
      'finally always runs on the way out, including after return.',
      'finally runs before the function hands back its value.',
      'The try block runs first; finally runs on the way out.',
    ],
    lesson: L(4),
    checks: [{ code: "def f():\n    x = 'a'\n    try:\n        return x\n    finally:\n        x = 'b'\n\nprint(f())", output: 'a\n', shows: 'the value is captured before finally runs' }],
  },
  {
    id: 'm04-q03',
    module: 4,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['exception chaining', 'raise from'],
    prompt: 'A repository layer catches a database error and raises `NotFound`. On-call engineers complain the traceback hides the real cause. What is the best practice?',
    code: `class NotFound(Exception):
    pass

def load(user_id):
    try:
        return {}[user_id]
    except KeyError as e:
        raise NotFound(f'user {user_id}') from e

try:
    load(7)
except NotFound as err:
    print(err, type(err.__cause__).__name__)`,
    codeOutput: 'user 7 KeyError\n',
    options: [
      'Re-raise the original KeyError and drop NotFound.',
      'Put the original message into the new one with an f-string.',
      'Log the KeyError and raise NotFound from None.',
      'Raise the domain error with `from e`: callers handle NotFound, and the traceback keeps the original as its cause.',
    ],
    answer: 3,
    explain: [
      'Callers should not need to know about the storage layer\'s exceptions.',
      'Text keeps the message but loses the type and the original traceback.',
      '`from None` deliberately hides the cause, which is the complaint.',
      'Right. `raise X from e` sets `__cause__`, and the traceback shows both, joined by "The above exception was the direct cause of...".',
    ],
    lesson: L(5),
    checks: [{ code: "try:\n    try:\n        {}['k']\n    except KeyError:\n        raise ValueError('x') from None\nexcept ValueError as e:\n    print(e.__cause__, e.__suppress_context__)", output: 'None True\n', shows: 'from None hides the cause' }],
  },
  {
    id: 'm04-q04',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['float formatting', 'rounding', 'money'],
    prompt: 'An invoice shows £2.67 for a price of 2.675 that should round up to £2.68. Why, and what is the fix?',
    code: `price = 2.675
print(f'{price:.2f}')`,
    codeOutput: '2.67\n',
    options: [
      'f-strings always round down; use `round(price, 2)`.',
      '2.675 is stored in binary as slightly less than 2.675, so it rounds down. Use `Decimal(\'2.675\').quantize(Decimal(\'0.01\'), rounding=ROUND_HALF_UP)` for money.',
      'The format should be `.3f` and then cut the last digit.',
      'Python uses banker\'s rounding in f-strings; switch it off with `locale`.',
    ],
    answer: 1,
    explain: [
      'f-strings round to nearest; `round(2.675, 2)` gives 2.67 for the same binary reason.',
      'Right. The float closest to 2.675 is 2.67499999...; no formatting choice fixes that. Decimal built from the text is exact, and you choose the rounding rule.',
      'Cutting digits rounds down by design.',
      'This is not about ties at all: the stored value is below the half.',
    ],
    lesson: L(1),
    checks: [
      { code: "from decimal import Decimal, ROUND_HALF_UP\nprint(Decimal('2.675').quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))", output: '2.68\n', shows: 'Decimal rounds the exact value half up' },
      { code: 'from decimal import Decimal\nprint(Decimal(2.675) < Decimal("2.675"))', output: 'True\n', shows: 'the float is slightly below 2.675' },
    ],
  },
  {
    id: 'm04-q05',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['encoding', 'files', 'UnicodeDecodeError'],
    prompt: 'A report reader works on every laptop but fails on one server with UnicodeDecodeError. The code below plays the server\'s setting. What is the root cause and fix?',
    code: `with open('names.txt', 'w', encoding='utf-8') as f:
    f.write('café\\n')
with open('names.txt', encoding='ascii') as f:
    f.read()`,
    codeRaises: 'UnicodeDecodeError',
    options: [
      'Without `encoding=`, open uses the machine\'s default encoding, which differs between systems. Always pass `encoding=\'utf-8\'` when reading and writing text.',
      'The file is corrupted; re-download it.',
      'Open it in binary mode and ignore the bytes above 127.',
      'é cannot be stored in a text file; store names in a database.',
    ],
    answer: 0,
    explain: [
      'Right. The default comes from the locale (here forced to ASCII). Stating the encoding makes the program behave the same everywhere. PEP 686 plans to make UTF-8 the default (Python 3.15), but code should not rely on a default.',
      'The bytes are valid UTF-8; they are just read with the wrong encoding.',
      'Dropping bytes silently corrupts names.',
      'UTF-8 stores every character.',
    ],
    lesson: L(2),
    checks: [{ code: "with open('n.txt', 'w', encoding='utf-8') as f:\n    f.write('café')\nwith open('n.txt', encoding='utf-8') as f:\n    print(f.read())", output: 'café\n', shows: 'the same encoding both ways works' }],
  },
  {
    id: 'm04-q06',
    module: 4,
    difficulty: 'senior',
    kind: 'performance',
    tags: ['files', 'memory', 'iteration'],
    prompt: 'A log analyser does `lines = f.read().splitlines()` on 20 GB files and runs out of memory. What is the fix?',
    code: `with open('log.txt', 'w', encoding='utf-8') as f:
    f.write('ok\\nERROR a\\nok\\nERROR b\\n')
with open('log.txt', encoding='utf-8') as f:
    errors = sum(1 for line in f if line.startswith('ERROR'))
print(errors)`,
    codeOutput: '2\n',
    options: [
      'Call `f.read(20_000_000_000)` with an explicit size.',
      'Use `f.readlines()` instead, which is lazier.',
      'Iterate over the file object: it yields one line at a time, so memory stays constant whatever the file size.',
      'Open the file in append mode to avoid loading it.',
    ],
    answer: 2,
    explain: [
      'Reading the whole file is exactly the problem, whatever size you pass.',
      'readlines builds a list of every line: the same memory problem.',
      'Right. A file object is an iterator of lines with a small buffer. A generator expression like the one above counts without storing anything.',
      'Append mode is for writing; it cannot read.',
    ],
    lesson: L(2),
    checks: [{ code: "with open('a.txt', 'w', encoding='utf-8') as f:\n    f.write('x\\ny\\n')\nwith open('a.txt', encoding='utf-8') as f:\n    print(next(f), end='')\n    print(next(f), end='')", output: 'x\ny\n', shows: 'a file gives one line per next()' }],
  },
  {
    id: 'm04-q07',
    module: 4,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['pathlib', 'path traversal', 'security'],
    prompt: 'An upload handler saves files with `Path(\'uploads\') / filename`. A user sends the filename `/etc/passwd`. What happens, and how do you defend against it?',
    code: `from pathlib import PurePosixPath
print(PurePosixPath('uploads') / '/etc/passwd')`,
    codeOutput: '/etc/passwd\n',
    options: [
      'pathlib strips the leading slash, so it saves `uploads/etc/passwd`. Nothing to fix.',
      'It raises ValueError for absolute parts.',
      'Joining with `+` instead of `/` would be safe.',
      'Joining an absolute part discards everything before it, so the path escapes the folder. Use only the base name (`Path(filename).name`) and check `target.resolve().is_relative_to(base.resolve())`.',
    ],
    answer: 3,
    explain: [
      'The leading slash makes it absolute, and an absolute part replaces the left side.',
      'No error: the join silently returns the absolute path.',
      'String joining can be tricked too (`../`), and handles separators worse.',
      'Right. Both `/abs` parts and `../` segments can escape. Taking `.name` and checking the resolved target stays inside the base defeats both.',
    ],
    lesson: L(3),
    checks: [
      { code: "from pathlib import PurePosixPath\nprint(PurePosixPath('../../etc/passwd').name)", output: 'passwd\n', shows: '.name drops the directory parts' },
      { code: "from pathlib import Path\nbase = Path('uploads').resolve()\ntarget = (base / '../secret').resolve()\nprint(target.is_relative_to(base))", output: 'False\n', shows: 'the resolved check catches ../' },
    ],
  },
  {
    id: 'm04-q08',
    module: 4,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['logging', 'basicConfig'],
    prompt: 'A library calls `logging.basicConfig()` when imported. Your app then calls `basicConfig(level=logging.DEBUG, ...)` but debug messages never appear. Why?',
    code: `import io, logging
first, second = io.StringIO(), io.StringIO()
logging.basicConfig(stream=first, level=logging.WARNING)
logging.basicConfig(stream=second, level=logging.DEBUG)
logging.debug('hello')
print(repr(second.getvalue()))`,
    codeOutput: "''\n",
    options: [
      'DEBUG is disabled in production builds of Python.',
      '`basicConfig` does nothing if the root logger already has handlers, so the second call is ignored. Configure logging once in the application (or pass `force=True`); libraries should never call basicConfig.',
      'The second call must use `logging.DEBUG2`.',
      'Messages logged with `logging.debug` go to stderr only.',
    ],
    answer: 1,
    explain: [
      'There is no such build switch; the level comes from configuration.',
      'Right. basicConfig is a one-time convenience. Libraries should only create loggers (`getLogger(__name__)`) and leave configuration to the application.',
      'There is no DEBUG2 level.',
      'They go wherever the root handler points; here it points at first, set by the first call.',
    ],
    lesson: L(6),
    checks: [{ code: 'import io, logging\nbuf = io.StringIO()\nlogging.basicConfig(stream=io.StringIO())\nlogging.basicConfig(stream=buf, level=logging.DEBUG, format="%(message)s", force=True)\nlogging.debug("hello")\nprint(repr(buf.getvalue()))', output: "'hello\\n'\n", shows: 'force=True replaces the earlier configuration' }],
  },
  {
    id: 'm04-q09',
    module: 4,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['custom exceptions', 'hierarchy'],
    prompt: 'A payments SDK raises several specific errors. What hierarchy lets callers handle all SDK errors, or just one kind?',
    code: `class PaymentError(Exception):
    pass

class CardDeclined(PaymentError):
    pass

class NetworkTimeout(PaymentError):
    pass

for err in (CardDeclined('no funds'), NetworkTimeout('slow')):
    try:
        raise err
    except PaymentError as e:
        print(type(e).__name__)`,
    codeOutput: 'CardDeclined\nNetworkTimeout\n',
    options: [
      'Raise plain Exception with different messages and let callers parse the text.',
      'Raise ValueError for everything, since all errors are bad values.',
      'Give each error a numeric code attribute and one class.',
      'One base class (PaymentError) with a subclass per case: `except PaymentError` catches them all, `except CardDeclined` just one.',
    ],
    answer: 3,
    explain: [
      'Parsing messages is fragile and breaks when wording changes.',
      'Callers then cannot tell your errors from unrelated ValueErrors.',
      'Codes force every caller into if / elif chains instead of except clauses.',
      'Right. A base class per library is the standard pattern (requests, SQLAlchemy). Subclasses can also inherit from built-ins when it fits, such as TimeoutError.',
    ],
    lesson: L(5),
    checks: [{ code: 'class PaymentError(Exception):\n    pass\nclass CardDeclined(PaymentError):\n    pass\nprint(issubclass(CardDeclined, PaymentError), issubclass(CardDeclined, ValueError))', output: 'True False\n', shows: 'the subclass belongs to the SDK family only' }],
  },
  {
    id: 'm04-q10',
    module: 4,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['except', 'variable lifetime'],
    prompt: 'What happens on the last line?',
    code: `try:
    1 / 0
except ZeroDivisionError as e:
    pass
print(e)`,
    codeRaises: 'NameError',
    options: [
      'It prints `division by zero`.',
      'It prints `None`, because the exception was handled.',
      'NameError: the name bound by `except ... as e` is deleted at the end of the except block.',
      'It raises the ZeroDivisionError again.',
    ],
    answer: 2,
    explain: [
      'The name no longer exists after the block.',
      'e is not set to None; it is removed.',
      'Right. Python deletes e to break the reference cycle exception → traceback → frame. Copy it to another name inside the block if you need it later.',
      'The error was handled; nothing re-raises it.',
    ],
    lesson: L(4),
    checks: [{ code: 'try:\n    1 / 0\nexcept ZeroDivisionError as e:\n    saved = e\nprint(saved)', output: 'division by zero\n', shows: 'keep it under another name' }],
  },
];
