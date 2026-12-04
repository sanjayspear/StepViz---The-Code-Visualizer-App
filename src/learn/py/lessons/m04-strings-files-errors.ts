// Module 4: Strings, files and errors. Content only: edit the words freely. Runnable lessons are recorded with
// StepViz's Python tracer (`npm run learnpy`); file lessons cannot run in the browser (no files there), so
// their steps are written by hand and real CPython runs their code in an empty temporary folder
// (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const STRINGS_FILES_ERRORS: PyModuleLessons = {
  slug: 'strings-files-errors',
  interview:
    'Expect questions on `try` / `except` / `else` / `finally` order, exception chaining with `from`, catching too broadly, context managers and text encodings. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'f-strings',
      title: 'Formatting text with f-strings',
      plain: [
        'An f-string puts values into text: `f\'{name} is {age}\'`. Any expression can go inside the braces.',
        'After a colon comes a format: `{price:.2f}` shows two decimals, `{n:,}` adds thousands separators, `{name:>8}` right-aligns in 8 characters, `{ratio:.0%}` shows a percentage.',
        '`{value=}` prints the expression and its value, `value=42`: handy for quick debugging.',
        '`!r` shows the value\'s repr, with quotes for text: useful to spot stray spaces.',
      ],
      comparison: {
        title: 'a form letter',
        text: 'A form letter has gaps for the name and the amount; an f-string is the letter with the gaps filled in, and the format after the colon says how to write the amount (two decimals, a comma for thousands).',
      },
      code: `name = 'Ana'
price = 1234.5
ratio = 0.256
line = f'{name:>5}|{price:,.2f}|{ratio:.0%}'
debug = f'{price=}'
print(line)
print(debug, f'{name!r}')`,
      output: "  Ana|1,234.50|26%\nprice=1234.5 'Ana'\n",
      lineNotes: {
        4: '`>5` right-aligns Ana in 5 characters, `,.2f` adds a thousands comma and 2 decimals, `.0%` multiplies by 100 and adds a percent sign.',
        5: '`{price=}` writes the expression, an equals sign and the value: handy when debugging.',
      },
      mistakes: [
        {
          title: 'Rounding money with an f-string and using the text',
          why: 'Formatting only changes how a number is shown; it does not round the value you keep. Round (or use Decimal) before you calculate.',
          context: 'total = 0.1 + 0.2',
          avoid: "shown = f'{total:.2f}'\nprint(shown, total == 0.3)",
          avoidOutput: '0.30 False\n',
          better: 'from decimal import Decimal\ntotal = Decimal("0.1") + Decimal("0.2")\nprint(f"{total:.2f}", total == Decimal("0.3"))',
          betterOutput: '0.30 True\n',
        },
        {
          title: 'Building log messages with % or +',
          why: 'Old `%` formatting and `+` chains are harder to read and break on non-text values. f-strings read left to right.',
          context: "user = 'ana'\ncount = 3",
          avoid: "print('user ' + user + ' has ' + count + ' items')",
          avoidRaises: 'TypeError',
          better: "print(f'user {user} has {count} items')",
          betterOutput: 'user ana has 3 items\n',
        },
      ],
      recap: [
        'f-strings put any expression into text: `f\'{x}\'`.',
        'Formats after a colon: `.2f`, `,`, `>8`, `.0%`.',
        '`{x=}` for debugging; `!r` to see quotes and spaces.',
        'Formatting shows a value; it does not change it.',
      ],
    },
    {
      tab: 'Files',
      title: 'Reading and writing files with with',
      plain: [
        '`open(path, \'w\', encoding=\'utf-8\')` opens a file for writing (it empties the file first); `\'a\'` appends; `\'r\'` (the default) reads.',
        'Always say the encoding. Without it Python uses the system\'s default, which differs between machines, and accented letters can come out wrong.',
        '`with open(...) as f:` closes the file when the block ends, even if an error happens inside. This is a context manager.',
        'Looping over a file gives one line at a time, each ending in `\\n`; `.strip()` removes it. That works for files far bigger than memory.',
        'StepViz cannot open files in the browser, so these steps were written by hand; the tests run this code with real Python in an empty folder.',
      ],
      comparison: {
        title: 'a library book',
        text: '`with` is borrowing with an automatic return: however you leave the reading room, even in a hurry, the book goes back on the shelf. Forgetting to close a file is keeping the book for ever.',
      },
      code: `with open('notes.txt', 'w', encoding='utf-8') as f:
    f.write('first\\n')
    f.write('café\\n')

with open('notes.txt', encoding='utf-8') as f:
    lines = [line.strip() for line in f]

print(lines, f.closed)`,
      output: "['first', 'café'] True\n",
      runs: false,
      steps: [
        { line: 1, text: '`open` with `\'w\'` creates notes.txt (or empties it) and the `with` gives the open file the name f.', boxes: [] },
        { line: 2, text: '`write` adds text exactly as given: it does not add a new line, so we end each line with `\\n` ourselves.', boxes: [] },
        { line: 3, text: 'é is written as UTF-8 because we asked for that encoding. The block ends here, so the file is closed and saved.', boxes: [] },
        { line: 5, text: 'Opened again for reading, with the same encoding, so é comes back as é.', boxes: [] },
        { line: 6, text: 'Looping over f gives one line at a time; `strip()` removes the `\\n` at the end of each.', boxes: [{ name: 'lines', value: "['first', 'café']", kind: 'value' }] },
        { line: 8, text: 'Outside the `with` block the file is already closed: `f.closed` is True.', boxes: [{ name: 'output', value: "['first', 'café'] True", kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Opening without with',
          why: 'If anything fails before `close()`, the file stays open, and written text may never reach the disk. `with` closes it in every case.',
          avoid: "f = open('a.txt', 'w', encoding='utf-8')\nf.write('hi')\nprint(f.closed)",
          avoidOutput: 'False\n',
          better: "with open('a.txt', 'w', encoding='utf-8') as f:\n    f.write('hi')\nprint(f.closed)",
          betterOutput: 'True\n',
        },
        {
          title: 'Opening for writing when you meant to add',
          why: '`\'w\'` empties the file first. Use `\'a\'` to add to the end.',
          context: "with open('log.txt', 'w', encoding='utf-8') as f:\n    f.write('one\\n')",
          avoid: "with open('log.txt', 'w', encoding='utf-8') as f:\n    f.write('two\\n')",
          after: "print(open('log.txt', encoding='utf-8').read().split())",
          avoidOutput: "['two']\n",
          better: "with open('log.txt', 'a', encoding='utf-8') as f:\n    f.write('two\\n')",
          betterOutput: "['one', 'two']\n",
        },
      ],
      recap: [
        'Open files with `with`, so they always close.',
        'Always pass `encoding=\'utf-8\'`.',
        '`\'w\'` empties, `\'a\'` appends, `\'r\'` reads.',
        'Loop over a file for one line at a time.',
      ],
    },
    {
      tab: 'pathlib',
      title: 'Paths with pathlib',
      plain: [
        '`pathlib.Path` treats a path as an object, not a string. `/` joins parts: `Path(\'data\') / \'2024\' / \'report.csv\'` works on every system.',
        'A path knows its parts: `.name` (report.csv), `.stem` (report), `.suffix` (.csv), `.parent` (data/2024).',
        '`mkdir(parents=True, exist_ok=True)` makes folders; `write_text` and `read_text` read or write a whole small file in one call; `glob(\'*.csv\')` finds files.',
        'Like the files lesson, this one runs with real Python in an empty folder in the tests; StepViz cannot touch files in the browser.',
      ],
      comparison: {
        title: 'a postal address',
        text: 'An address is not just a line of text: it has a country, a city and a street, and the post office knows how to combine them. A Path knows its folder, name and extension the same way.',
      },
      code: `from pathlib import Path

folder = Path('data') / '2024'
folder.mkdir(parents=True, exist_ok=True)
report = folder / 'report.csv'
report.write_text('a,b\\n', encoding='utf-8')
print(report.name, report.stem, report.suffix)
print([p.name for p in folder.glob('*.csv')])`,
      output: "report.csv report .csv\n['report.csv']\n",
      runs: false,
      steps: [
        { line: 3, text: '`/` joins path parts with the right separator for the system: data/2024, or data\\2024 on Windows.', boxes: [] },
        { line: 4, text: '`parents=True` also makes data if it is missing; `exist_ok=True` means no error if the folder is already there.', boxes: [] },
        { line: 6, text: '`write_text` opens, writes and closes the file in one call.', boxes: [] },
        { line: 7, text: 'The path knows its parts: the name, the name without its suffix, and the suffix.', boxes: [{ name: 'output', value: 'report.csv report .csv', kind: 'output' }] },
        { line: 8, text: '`glob(\'*.csv\')` finds every file in the folder ending in .csv.', boxes: [{ name: 'output', value: "['report.csv']", kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Joining paths with + and slashes',
          why: 'String joins break on doubled or missing separators. `/` on Path objects always gets it right.',
          context: "folder = 'data/'",
          avoid: "print(folder + '/' + 'a.csv')",
          avoidOutput: 'data//a.csv\n',
          better: "from pathlib import Path\nprint(Path(folder) / 'a.csv')",
          betterOutput: 'data/a.csv\n',
        },
        {
          title: 'Cutting the extension off by hand',
          why: '`name.split(\'.\')[0]` breaks on names with several dots. `Path.stem` and `.suffix` know where the extension starts.',
          context: "from pathlib import Path\nname = 'archive.v2.zip'",
          avoid: "print(name.split('.')[0])",
          avoidOutput: 'archive\n',
          better: 'print(Path(name).stem)',
          betterOutput: 'archive.v2\n',
        },
      ],
      recap: [
        'Use `Path` and `/` to build paths.',
        '`.name`, `.stem`, `.suffix`, `.parent` give the parts.',
        '`mkdir(parents=True, exist_ok=True)`, `read_text`, `write_text`, `glob`.',
      ],
    },
    {
      tab: 'Exceptions',
      title: 'try, except, else and finally',
      plain: [
        'An exception stops the normal flow and travels up through the calls until an `except` that matches its type catches it. If nothing does, the program stops with a traceback.',
        '`try:` holds the code that may fail. `except ValueError as e:` handles one kind of error. `else:` runs only if nothing failed. `finally:` always runs, error or not, and is the place to clean up.',
        'Catch the narrowest type you can handle. `except Exception:` also hides your own bugs, such as a misspelt name.',
        'Keep the `try` block small, so you know which line the except is for.',
      ],
      comparison: {
        title: 'a safety net under a trapeze',
        text: 'The act goes on above the net (`try`). If someone falls, the net catches them (`except`). If nobody falls, the bow happens (`else`). And the lights go down at the end either way (`finally`).',
      },
      code: `def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        return None
    else:
        return age
    finally:
        print('checked', repr(text))

print(parse_age('42'), parse_age('forty'))`,
      output: "checked '42'\nchecked 'forty'\n42 None\n",
      notes: {
        3: 'For `\'42\'`, int() works: no exception, so the except part is skipped.',
        4: 'Nothing failed, so the else part runs: `return age`.',
        5: '`finally` runs on the way out of the function, even after a return: it prints before the caller gets the value.',
        7: '`int(\'forty\')` raises ValueError, so Python jumps to the matching except part.',
        8: 'The except part handles it by returning None.',
        9: '`finally` runs again on the way out, then the function hands back None.',
      },
      mistakes: [
        {
          title: 'Catching everything',
          why: 'A bare `except:` (or `except Exception:`) also swallows bugs such as a misspelt name, so they show up as a quiet wrong answer.',
          context: "def total(xs):\n    return sum(xs) / lenght(xs)  # typo",
          avoid: 'try:\n    print(total([1, 2]))\nexcept Exception:\n    print(0)',
          avoidOutput: '0\n',
          better: 'try:\n    print(total([1, 2]))\nexcept ZeroDivisionError:\n    print(0)\nexcept NameError as e:\n    print("bug:", e)',
          betterOutput: "bug: name 'lenght' is not defined\n",
        },
        {
          title: 'A try block that is too big',
          why: 'With many lines in the `try`, an `except KeyError` may catch an error from a line you did not mean. Keep only the risky line inside, and put the rest in `else`.',
          context: "config = {'port': '80'}",
          avoid: "try:\n    port = int(config['port'])\n    host = config['host']\nexcept KeyError:\n    port = 8000\nprint(port)",
          avoidOutput: '8000\n',
          better: "try:\n    raw = config['port']\nexcept KeyError:\n    raw = '8000'\nport = int(raw)\nhost = config.get('host', 'localhost')\nprint(port)",
          betterOutput: '80\n',
        },
      ],
      recap: [
        '`try` / `except` catches errors of a given type.',
        '`else` runs when nothing failed; `finally` always runs.',
        'Catch the narrowest type; never swallow everything.',
        'Keep `try` blocks small.',
      ],
    },
    {
      tab: 'Your own exceptions',
      title: 'Raising, custom exceptions and chaining',
      plain: [
        '`raise ValueError(\'message\')` signals a problem the caller should handle. Raise early, with a clear message, rather than returning a special value such as -1.',
        'Your own exception is a class: `class PaymentError(Exception): pass`. Callers can then catch exactly your errors, and a base class can group related ones.',
        'When you catch one error and raise another, write `raise NewError(...) from e`. The original is kept as `__cause__`, so the traceback shows both: what went wrong, and why.',
        '`raise` on its own inside an `except` re-raises the same error, unchanged.',
      ],
      comparison: {
        title: 'a complaint passed up the line',
        text: 'A shop assistant cannot fix a refund, so they write it up for the manager and staple the customer\'s original note to it (`from e`). The manager sees both, not just "refund problem".',
      },
      code: `class PaymentError(Exception):
    pass

def charge(amount_text):
    try:
        amount = float(amount_text)
    except ValueError as e:
        raise PaymentError('bad amount') from e
    return amount

try:
    charge('ten')
except PaymentError as err:
    print(err, '<-', type(err.__cause__).__name__)`,
      output: 'bad amount <- ValueError\n',
      notes: {
        1: '`class PaymentError(Exception)` makes a new kind of error, based on Exception. `pass` means it needs nothing more.',
        4: '`float(\'ten\')` raises ValueError. The except part catches it as e and raises our own PaymentError `from e`.',
        5: 'The PaymentError leaves charge and is caught by the caller\'s except part. Its cause is the ValueError.',
        6: 'The caller catches PaymentError and can still see the ValueError behind it, in `__cause__`.',
      },
      mistakes: [
        {
          title: 'Losing the original error',
          why: 'Raising a new error without `from` inside an except leaves `__cause__` empty: the original is only kept as an indirect "during handling" context. `from e` records it as the cause.',
          context: 'class AppError(Exception):\n    pass',
          avoid: "try:\n    try:\n        int('x')\n    except ValueError:\n        raise AppError('failed')\nexcept AppError as err:\n    print(err.__cause__)",
          avoidOutput: 'None\n',
          better: "try:\n    try:\n        int('x')\n    except ValueError as e:\n        raise AppError('failed') from e\nexcept AppError as err:\n    print(type(err.__cause__).__name__)",
          betterOutput: 'ValueError\n',
        },
        {
          title: 'Returning a special value instead of raising',
          why: 'A caller that forgets to check for -1 carries on with a wrong number. An exception cannot be ignored by accident.',
          avoid: "def find(xs, x):\n    return xs.index(x) if x in xs else -1\n\nprint(['a', 'b'][find(['a', 'b'], 'z')])",
          avoidOutput: 'b\n',
          better: "def find(xs, x):\n    return xs.index(x)\n\ntry:\n    print(find(['a', 'b'], 'z'))\nexcept ValueError:\n    print('not found')",
          betterOutput: 'not found\n',
        },
      ],
      recap: [
        '`raise SomeError(\'message\')` signals a problem.',
        'Custom exceptions are classes based on `Exception`.',
        '`raise New(...) from e` keeps the cause.',
        'A bare `raise` in an except re-raises the same error.',
      ],
    },
    {
      tab: 'Logging',
      title: 'Logging instead of print',
      plain: [
        'The `logging` module writes messages with a level: DEBUG, INFO, WARNING, ERROR, CRITICAL. A setting decides which levels are shown, so you can keep debug messages in the code and switch them on when needed.',
        'Each module gets its own logger: `logger = logging.getLogger(__name__)`. Configure output once, at the program\'s start, with `logging.basicConfig(...)`.',
        'Pass values as arguments, `logger.info(\'user %s logged in\', name)`: the text is only built if the message is shown. `logger.exception(...)` inside an except also writes the traceback.',
        'This lesson is written by hand because logging output goes to its own stream; the tests run it with real Python.',
      ],
      comparison: {
        title: 'a ship\'s log',
        text: 'Every event goes in the log with its time and importance. The captain can read only the storms (WARNING and up), or every detail when something went wrong. print is shouting on deck: heard once, then gone.',
      },
      code: `import logging, sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format='%(levelname)s %(name)s: %(message)s')
logger = logging.getLogger('shop')

logger.debug('cart contents: %s', ['pear'])
logger.info('order %s placed', 42)
logger.warning('stock low: %d left', 2)`,
      output: 'INFO shop: order 42 placed\nWARNING shop: stock low: 2 left\n',
      runs: false,
      steps: [
        { line: 3, text: '`basicConfig` sets up logging once: messages go to standard output, INFO and above are shown, in the given format.', boxes: [] },
        { line: 5, text: 'A named logger. In a real module you would write `getLogger(__name__)`.', boxes: [] },
        { line: 7, text: 'DEBUG is below INFO, so this message is dropped, and its text is never even built.', boxes: [] },
        { line: 8, text: 'INFO is shown. `%s` is filled in with 42 only now that the message is being written.', boxes: [{ name: 'output', value: 'INFO shop: order 42 placed', kind: 'output' }] },
        { line: 9, text: 'WARNING is above INFO, so it is shown too.', boxes: [{ name: 'output', value: 'WARNING shop: stock low: 2 left', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Building the message before logging it',
          why: 'An f-string is built even when the level is switched off, which costs time in hot code. Pass the values as arguments.',
          context: "import logging, sys\nlogging.basicConfig(stream=sys.stdout, level=logging.INFO, format='%(message)s')\nlog = logging.getLogger('x')\nclass Big:\n    def __str__(self):\n        print('expensive!')\n        return 'big'",
          avoid: "log.debug(f'data: {Big()}')",
          avoidOutput: 'expensive!\n',
          better: "log.debug('data: %s', Big())",
          betterOutput: '',
        },
        {
          title: 'Logging an error without its traceback',
          why: '`logger.error(e)` keeps only the message. `logger.exception(...)` inside the except adds the traceback, which says where it happened.',
          context: "import io, logging\nbuf = io.StringIO()\nlogging.basicConfig(stream=buf, format='%(message)s')\nlog = logging.getLogger('y')",
          avoid: "try:\n    1 / 0\nexcept ZeroDivisionError as e:\n    log.error(e)",
          after: "print('Traceback' in buf.getvalue())",
          avoidOutput: 'False\n',
          better: "try:\n    1 / 0\nexcept ZeroDivisionError:\n    log.exception('payment failed')",
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'Use `logging`, with levels, instead of print.',
        'One logger per module: `logging.getLogger(__name__)`.',
        'Configure once at the start with `basicConfig`.',
        'Pass values as arguments; use `logger.exception` in except blocks.',
      ],
    },
  ],
};
