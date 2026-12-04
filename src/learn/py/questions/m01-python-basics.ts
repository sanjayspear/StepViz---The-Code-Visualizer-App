// Senior Interview Challenge, Module 1: Python basics. Content only. Every snippet and every check below
// runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts. No answer depends on the Python version.
import type { PyQuestion } from '../types';

export const PYTHON_BASICS_QUESTIONS: PyQuestion[] = [
  {
    id: 'm01-q01',
    module: 1,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['names', 'objects', 'rebinding'],
    prompt: 'A teammate says `b = a` makes `b` a live view of `a`. What does this print, and why?',
    code: `a = [1, 2]
b = a
a = a + [3]
print(a, b)`,
    codeOutput: '[1, 2, 3] [1, 2]\n',
    options: [
      '`[1, 2, 3] [1, 2, 3]`, because `b` and `a` name the same list.',
      '`[1, 2, 3] [1, 2]`, because `a + [3]` builds a new list and only the name `a` moves to it.',
      '`[1, 2] [1, 2]`, because lists are copied when assigned.',
      'It raises TypeError, because a list cannot be added to a list.',
    ],
    answer: 1,
    explain: [
      'They did name the same list, until line 3. `+` does not change that list; it makes a new one, and `=` points only `a` at it.',
      'Right. `b = a` gives one list two names. `a + [3]` creates a new list and `a = ...` rebinds only `a`; `b` still names the original. With `a += [3]` the list itself would change and both names would show `[1, 2, 3]`.',
      'Assignment never copies in Python. Line 3 prints `[1, 2, 3]` for `a` because `a` now names a new list.',
      '`+` between two lists is defined: it concatenates them into a new list.',
    ],
    lesson: { slug: 'python-basics', lesson: 2 },
    checks: [
      { code: 'a = [1, 2]\nb = a\na += [3]\nprint(a, b)', output: '[1, 2, 3] [1, 2, 3]\n', shows: 'with +=, the shared list itself changes' },
      { code: 'a = [1, 2]\nb = a\na = a + [3]\nprint(a is b)', output: 'False\n', shows: 'after a = a + [3], the names point at different lists' },
    ],
  },
  {
    id: 'm01-q02',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['truthiness', 'defaults', 'None'],
    prompt: 'A client passes `timeout=0` to mean "fail immediately", but every request still waits 30 seconds. What is the bug, and the best fix?',
    code: `def connect(timeout=None):
    timeout = timeout or 30
    return timeout

print(connect(0))`,
    codeOutput: '30\n',
    options: [
      '0 is not a valid timeout, so Python replaces it with the default.',
      'The default should be `timeout=30` in the signature; that alone keeps 0.',
      '`or` treats 0 as missing because 0 is falsy. Test for the "not given" case: `if timeout is None: timeout = 30`.',
      '`or` returns a bool, so the result is True, which prints as 30.',
    ],
    answer: 2,
    explain: [
      'Python has no idea what a timeout is. The replacement comes from `or`.',
      'Moving the default helps only callers who leave it out. If the code still uses `or`, a passed 0 is still replaced; and None as the default is the usual way to tell "not given" apart.',
      'Right. `a or b` gives back `b` for every falsy `a`: 0, \'\', [], None. When 0 is a real value, compare with `is None` so only a missing value is replaced.',
      '`or` gives back one of its operands, not a bool: `0 or 30` is 30, `5 or 30` is 5.',
    ],
    lesson: { slug: 'python-basics', lesson: 6 },
    checks: [
      {
        code: 'def connect(timeout=None):\n    if timeout is None:\n        timeout = 30\n    return timeout\n\nprint(connect(0), connect())',
        output: '0 30\n',
        shows: 'the is None test keeps 0 and still fills in the default',
      },
      { code: 'print(5 or 30, 0 or 30)', output: '5 30\n', shows: 'or gives back an operand, not True or False' },
    ],
  },
  {
    id: 'm01-q03',
    module: 1,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['is', '==', 'None', '__eq__'],
    prompt: 'In code review you ask for `if value is None:` instead of `if value == None:`. Which reason is the right one?',
    code: `class Always:
    def __eq__(self, other):
        return True

value = Always()
print(value == None, value is None)`,
    codeOutput: 'True False\n',
    options: [
      '`==` calls the object\'s `__eq__`, which a class can redefine; `is` checks identity with the one None object and cannot be fooled.',
      '`is` is faster, and that is the only difference: both always give the same answer.',
      '`== None` raises TypeError for objects that define `__eq__`.',
      '`is` compares values and `==` compares memory addresses.',
    ],
    answer: 0,
    explain: [
      'Right. There is exactly one None object, so identity is the exact question. `==` asks the object, and here `Always` answers True to everything. Linters (ruff E711) flag `== None` for this reason.',
      'Speed is a small bonus. The snippet shows they can disagree: `==` says True, `is` says False.',
      'It does not raise: it calls `__eq__`, which returns whatever the class decided.',
      'It is the other way round: `is` is identity (the same object), `==` is equality (as the object defines it).',
    ],
    lesson: { slug: 'python-basics', lesson: 6 },
    checks: [{ code: 'x = None\nprint(x is None, x == None)', output: 'True True\n', shows: 'for None itself both agree; the difference is objects that redefine ==' }],
  },
  {
    id: 'm01-q04',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['float', 'precision', 'decimal'],
    prompt: 'A wallet adds ten payments of 0.10 and then checks `if balance == 1.0:` to unlock a reward. Users with exactly ten payments never get it. Why, and what is the best fix for money?',
    code: `balance = 0.0
for _ in range(10):
    balance += 0.1
print(balance, balance == 1.0)`,
    codeOutput: '0.9999999999999999 False\n',
    options: [
      'The loop runs nine times, because `range(10)` stops before 10.',
      'Floats round the total up, so it is slightly above 1.0; use `>=`.',
      '`==` cannot compare floats in Python; use `float.equals`.',
      '0.1 has no exact binary form, so ten additions drift to 0.9999999999999999. Keep money as `Decimal(\'0.10\')` (or whole cents as int).',
    ],
    answer: 3,
    explain: [
      '`range(10)` gives 0 to 9: ten rounds. The total is short because of float rounding, not a missing round.',
      'It drifts below 1.0 here, so `>=` would still fail. Guessing the direction of the error is not a fix.',
      '`==` works on floats; it compares exactly, which is the problem. There is no `float.equals`.',
      'Right. Each `+= 0.1` adds a binary value slightly off from 0.1, and the error builds up. `Decimal(\'0.1\')` adds exact decimal tenths (whole cents as int also works). For floats that are measurements, compare with `math.isclose`.',
    ],
    lesson: { slug: 'python-basics', lesson: 3 },
    checks: [
      {
        code: "from decimal import Decimal\nbalance = Decimal('0')\nfor _ in range(10):\n    balance += Decimal('0.1')\nprint(balance, balance == 1)",
        output: '1.0 True\n',
        shows: 'Decimal adds exact tenths',
      },
      { code: 'print(len(range(10)))', output: '10\n', shows: 'the loop runs ten times' },
    ],
  },
  {
    id: 'm01-q05',
    module: 1,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['round', 'banker\'s rounding'],
    prompt: 'An invoice total is rounded with `round()`. What does this print?',
    code: 'print(round(2.5), round(3.5), round(0.125, 2))',
    codeOutput: '2 4 0.12\n',
    options: [
      '`3 4 0.13`: halves always round up.',
      '`2 4 0.12`: exact halves go to the even neighbour.',
      '`2 3 0.12`: halves always round down.',
      '`3 4 0.12`: whole numbers round up, decimals round to even.',
    ],
    answer: 1,
    explain: [
      'That is "round half up", which `round()` does not use. For invoices you ask for it explicitly with `Decimal.quantize(..., rounding=ROUND_HALF_UP)`.',
      'Right. `round()` rounds exact halves to the even neighbour (banker\'s rounding), which avoids a bias when many values are summed. 0.125 is exactly representable in binary, so it is a true half and goes to 0.12.',
      '3.5 goes to 4, the even neighbour, not down.',
      'The same rule applies to whole and decimal places: 2.5 goes to 2.',
    ],
    lesson: { slug: 'python-basics', lesson: 3 },
    checks: [
      {
        code: "from decimal import Decimal, ROUND_HALF_UP\nprint(Decimal('0.125').quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))",
        output: '0.13\n',
        shows: 'half-up rounding has to be asked for',
      },
    ],
  },
  {
    id: 'm01-q06',
    module: 1,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['floor division', 'modulo', 'negative numbers'],
    prompt: 'A pagination helper is ported from C to Python. What does this print?',
    code: 'print(-7 // 2, -7 % 2)',
    codeOutput: '-4 1\n',
    options: [
      '`-4 1`: `//` rounds toward minus infinity, and `%` takes the sign of the divisor so that `a == b * (a // b) + a % b`.',
      '`-3 -1`: like C, division cuts toward zero and the remainder keeps the sign of the left number.',
      '`-3.5 1`: `//` keeps the decimals for negative numbers.',
      '`-4 -1`: `//` rounds down and `%` keeps the sign of the left number.',
    ],
    answer: 0,
    explain: [
      'Right. Python floors: -3.5 goes down to -4. The remainder is then 1, so that -4 × 2 + 1 is -7. With a positive divisor `%` is never negative, which is handy for wrapping indexes.',
      'That is C, Java and JavaScript\'s behaviour. In Python, `int(-7 / 2)` gives -3 and `math.fmod(-7, 2)` gives -1.0.',
      '`//` between two ints always gives an int.',
      'With -4 as the quotient the remainder must be 1, or the identity `a == b * (a // b) + a % b` breaks.',
    ],
    lesson: { slug: 'python-basics', lesson: 3 },
    checks: [
      { code: 'import math\nprint(int(-7 / 2), math.fmod(-7, 2))', output: '-3 -1.0\n', shows: 'the C-style results, if you need them' },
      { code: 'a, b = -7, 2\nprint(b * (a // b) + a % b == a)', output: 'True\n', shows: 'the identity holds' },
    ],
  },
  {
    id: 'm01-q07',
    module: 1,
    difficulty: 'staff',
    kind: 'performance',
    tags: ['str', 'immutability', 'join'],
    prompt: 'A report builder adds 100,000 short lines to a string with `report += line`. It is slow on some Python implementations and fine on others. What is the reliable fix, and why?',
    code: `lines = [f'row {i}\\n' for i in range(3)]
report = ''
for line in lines:
    report += line
print(report == ''.join(lines))`,
    codeOutput: 'True\n',
    options: [
      'Use `report = report + line`; it avoids the slow `+=` operator.',
      'Make `report` a global variable so it is not copied.',
      'Collect the pieces in a list and call `\'\'.join(lines)` once. Strings cannot change, so each `+=` may copy everything built so far; join sizes the result once.',
      'Encode each line to bytes first; bytes concatenation is faster.',
    ],
    answer: 2,
    explain: [
      'It is the same operation: both build a new string from the old one and the piece.',
      'Where the name lives does not change the copying: each new string is still built from the old one.',
      'Right. Repeated `+=` can copy the whole string each time, which grows quadratically. CPython sometimes extends the string in place, but that is an implementation detail (PEP 8 says not to rely on it). `str.join` is linear everywhere.',
      'bytes are immutable too, so concatenation copies in the same way; and it adds encoding work.',
    ],
    lesson: { slug: 'python-basics', lesson: 4 },
    checks: [
      { code: "s = 'ab'\nt = s\ns += 'c'\nprint(s, t, s is t)", output: 'abc ab False\n', shows: 's += builds a new string; the old one is unchanged' },
    ],
  },
  {
    id: 'm01-q08',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['input', 'str', 'repetition'],
    prompt: 'A shop script asks for a quantity and doubles it. The user types 3 and sees 33, with no error. What is going on?',
    code: `qty = input('How many? ')
total = qty * 2
print(total)`,
    codeInputs: ['3'],
    codeOutput: 'How many? 3\n33\n',
    options: [
      'The terminal echoes the typed 3 next to the result.',
      '`input` reads the number twice because of the `* 2`.',
      '`* 2` on a number duplicates its digits.',
      '`input` gives back the text \'3\', and `str * int` repeats text. Convert first: `int(input(...)) * 2`.',
    ],
    answer: 3,
    explain: [
      'The program itself printed 33: the variable holds the text \'33\'.',
      '`input()` is called once; the `* 2` applies to the text it gave back.',
      'Numbers do not do that: 3 * 2 is 6. Only text (and lists) repeat with `*`.',
      'Right. `input()` always gives back a str. `\'3\' * 2` is \'33\', a valid operation, so there is no error to point at the bug. `\'3\' + 1` would at least raise a TypeError.',
    ],
    lesson: { slug: 'python-basics', lesson: 5 },
    checks: [
      { code: "qty = int(input('How many? '))\nprint(qty * 2)", inputs: ['3'], output: 'How many? 3\n6\n', shows: 'converting first gives 6' },
      { code: "print('3' + 1)", raises: 'TypeError', shows: '+ with text and a number does raise' },
    ],
  },
  {
    id: 'm01-q09',
    module: 1,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['slicing', 'indexing', 'validation'],
    prompt: 'A parser reads a 3-letter country code with `code = raw[0:3]` and expects an exception for short input. With `raw = \'U\'` no error appears. What happens?',
    code: `raw = 'U'
code = raw[0:3]
print(repr(code), len(code))`,
    codeOutput: "'U' 1\n",
    options: [
      'Slices clip to the string\'s length and never raise, so `code` is just \'U\'. Validate the length yourself (`if len(raw) < 3: raise ValueError(...)`).',
      'The slice pads the result with spaces to 3 characters.',
      'It raises IndexError, which the snippet hides.',
      'Python fills the missing characters with None.',
    ],
    answer: 0,
    explain: [
      'Right. A slice past the end is clipped: `\'U\'[0:3]` is \'U\'. Only a single index raises: `raw[2]` gives IndexError. Slicing never validates, so check the length when it matters.',
      'Nothing is padded: `len(code)` prints 1.',
      'Nothing is hidden: there is no try. Slices do not raise for out-of-range bounds.',
      'A str can only hold characters, never None.',
    ],
    lesson: { slug: 'python-basics', lesson: 4 },
    checks: [{ code: "raw = 'U'\nprint(raw[2])", raises: 'IndexError', shows: 'a single index past the end does raise' }],
  },
  {
    id: 'm01-q10',
    module: 1,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['is', 'int', 'identity', 'implementation detail'],
    prompt: 'A test compares two request counts with `assert count_a is count_b`. It passes for small numbers and fails in production with large ones. What do you tell the author?',
    code: `count_a = int('1000')
count_b = int('1000')
print(count_a == count_b)`,
    codeOutput: 'True\n',
    options: [
      'Large ints overflow, so they must be compared with `math.isclose`.',
      '`is` asks whether both names point at the same object. Whether equal ints share an object is an implementation detail (CPython caches only small ones), so compare values with `==`.',
      'Use `is` only after converting both to str.',
      'The ints are different types (int and long), so `is` fails; cast both to int.',
    ],
    answer: 1,
    explain: [
      'Python ints never overflow, and `isclose` is for floats.',
      'Right. Identity of equal numbers (or strings) is not guaranteed by the language; CPython happens to reuse -5 to 256. Equality is what the test means, so use `==`. Recent Pythons even warn about `is` with a literal (SyntaxWarning).',
      'Strings have the same problem: equal text need not be the same object. `==` is the answer for both.',
      'Python 3 has one int type; there is no long.',
    ],
    lesson: { slug: 'python-basics', lesson: 6 },
    checks: [
      { code: "print(type(int('1000')) is type(10 ** 30))", output: 'True\n', shows: 'one int type, any size' },
      { code: 'print(2 ** 100 + 1 > 2 ** 100)', output: 'True\n', shows: 'ints do not overflow' },
    ],
  },
];
