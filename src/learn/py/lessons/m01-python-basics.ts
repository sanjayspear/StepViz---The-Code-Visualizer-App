// Module 1: Python basics. Content only: edit the words freely. Each lesson's code really runs in
// StepViz's Python tracer (steps recorded by `npm run learnpy`) and with real CPython; every mistake is
// run too (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const PYTHON_BASICS: PyModuleLessons = {
  slug: 'python-basics',
  interview:
    'Expect questions on names versus objects, `is` versus `==`, truthiness, whole-number and float arithmetic, and why text never changes in place. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Setup',
      title: 'Install Python, make a virtual environment, run a program',
      plain: [
        'Python is a language you can read almost like English. A program is a text file ending in `.py`; the Python interpreter reads it from the top and runs one line at a time. This course uses Python 3.12 or later.',
        'Check what you have with `python3 --version` (on Windows, `py --version`). If it is missing or older than 3.12, install it from python.org or your system\'s package manager.',
        'Every project should get its own virtual environment: a folder with a private copy of Python and its own packages, so projects do not fight over versions. Make one with `python3 -m venv .venv`, switch it on, and from then on `python` and `pip` mean the ones inside it.',
        'Then run a file with `python hello.py`. The program below is what `hello.py` could hold: Python runs line 1, then line 2, then line 3, in order.',
      ],
      comparison: {
        title: 'a kitchen of your own',
        text: 'Sharing one kitchen with every project means someone always moves your spices. A virtual environment is a small kitchen per project: the same cooking, but nobody else\'s jars on your shelf.',
      },
      extra: [
        {
          label: 'In a terminal, inside your project folder (macOS and Linux)',
          lang: 'shell',
          code: 'python3 --version\npython3 -m venv .venv\nsource .venv/bin/activate\npython hello.py',
        },
        {
          label: 'The same on Windows (PowerShell)',
          lang: 'shell',
          code: 'py --version\npy -m venv .venv\n.venv\\Scripts\\Activate.ps1\npython hello.py',
        },
      ],
      code: `name = 'Sam'
print('Hello,', name)
print('Python runs one line at a time.')`,
      output: 'Hello, Sam\nPython runs one line at a time.\n',
      notes: {
        2: '`print` writes its values on one line, with a space between them. `name` is replaced by the text it holds, so the line reads `Hello, Sam`.',
        3: 'Python moves on to line 3 only after line 2 is done, and prints the second line. The program ends after the last line.',
      },
      mistakes: [
        {
          title: 'Writing Python 2 code',
          why: 'Old tutorials use Python 2, where print had no brackets. Python 3 stops with a SyntaxError before running anything.',
          avoid: "print 'Hello'",
          avoidRaises: 'SyntaxError',
          better: "print('Hello')",
          betterOutput: 'Hello\n',
        },
        {
          title: 'Indenting a line that is not inside anything',
          why: 'In Python, spaces at the start of a line mean something: they put the line inside an `if`, a loop or a function. A stray indent stops the program before it runs.',
          avoid: "print('Hello')\n  print('again')",
          avoidRaises: 'IndentationError',
          better: "print('Hello')\nprint('again')",
          betterOutput: 'Hello\nagain\n',
        },
      ],
      recap: [
        'Python runs a `.py` file from top to bottom, one line at a time.',
        'Use Python 3.12 or later; check with `python3 --version`.',
        'One virtual environment per project: `python3 -m venv .venv`, then activate it.',
        '`print` writes its values with spaces between them and a new line at the end.',
      ],
    },
    {
      tab: 'Variables',
      title: 'Variables are names for values',
      plain: [
        'A variable is a name for a value. `score = 10` makes the name `score` and points it at the number 10. StepViz draws each name as a box holding its value.',
        '`bonus = score` does not copy anything: it points a second name at the same value. When you then write `score = score + 5`, Python works out 15 and moves only the name `score` to it. `bonus` still points at 10.',
        'A name can point at any kind of value, and later at a different kind: Python checks types while the program runs, not before. `type(x)` tells you what kind of value a name points at right now.',
        'Names use lowercase words joined by underscores (`total_price`). They cannot start with a digit, and some words are taken by the language (`if`, `for`, `class`).',
      ],
      comparison: {
        title: 'name tags on parcels',
        text: 'A variable is a tag tied to a parcel, not the parcel itself. Tie a second tag to the same parcel and both read the same. Move one tag to a new parcel and the other tag stays where it was.',
      },
      code: `score = 10
bonus = score
score = score + 5
print(score, bonus)
score = 'fifteen'
print(type(score).__name__)`,
      output: '15 10\nstr\n',
      notes: {
        2: '`bonus = score` points a second name at the value 10. Nothing is copied: there is one 10 with two names.',
        3: 'Python works out `score + 5`, which is 15, and moves the name `score` to it. `bonus` still points at 10.',
        5: '`score` now points at text. Python allows it: a name can point at any kind of value.',
      },
      mistakes: [
        {
          title: 'Using a name before it has a value',
          why: 'Python runs from the top. A name used on a line before the line that sets it does not exist yet, so the program stops with a NameError.',
          avoid: 'print(total)\ntotal = 0',
          avoidRaises: 'NameError',
          better: 'total = 0\nprint(total)',
          betterOutput: '0\n',
        },
        {
          title: 'Naming a variable after a built-in',
          why: '`list`, `str`, `sum` and `id` are names Python gives you. Reusing one hides the original, and the next call to it fails far from the line that caused it.',
          avoid: "list = [1, 2, 3]\nletters = list('abc')",
          avoidRaises: 'TypeError',
          better: "numbers = [1, 2, 3]\nletters = list('abc')",
          after: 'print(letters)',
          betterOutput: "['a', 'b', 'c']\n",
        },
      ],
      recap: [
        'A variable is a name pointing at a value; `=` points it.',
        '`b = a` gives the same value a second name; it copies nothing.',
        'Pointing one name somewhere new leaves every other name alone.',
        'Names can point at any type; `type(x)` tells you which one, right now.',
      ],
    },
    {
      tab: 'Numbers',
      title: 'Whole numbers, floats and the maths operators',
      plain: [
        'Python has whole numbers (`int`) and numbers with a decimal point (`float`). Whole numbers have no size limit: `2 ** 100` is exact.',
        '`/` always gives a float, even for `6 / 2` (3.0). `//` divides and rounds down to a whole number, and `%` gives what is left over. `**` raises to a power.',
        'Floats are stored in binary, so most decimals are close but not exact: `0.1 + 0.2` is `0.30000000000000004`. Compare floats with `math.isclose`, and use the `decimal` module for money.',
        '`round(x, 2)` rounds for display. Python rounds a half to the nearest even digit, so `round(2.5)` is 2 and `round(3.5)` is 4.',
      ],
      comparison: {
        title: 'sharing a bill',
        text: 'Seven pounds shared by two people is 3.50 each (`/`). If you only pay in whole coins, each pays 3 (`//`) and 1 is left on the table (`%`).',
      },
      code: `price = 7
people = 2
each = price / people
whole = price // people
left = price % people
print(each, whole, left)
print(0.1 + 0.2)
print(2 ** 100)`,
      output: '3.5 3 1\n0.30000000000000004\n1267650600228229401496703205376\n',
      notes: {
        3: '`/` always gives a float: 7 / 2 is 3.5.',
        4: '`//` divides and rounds down to a whole number: 7 // 2 is 3.',
        5: '`%` gives what is left over after `//`: 7 is 2 × 3 + 1, so it is 1.',
        7: '0.1 and 0.2 are stored in binary, slightly off, so the sum prints as 0.30000000000000004.',
        8: 'Whole numbers in Python have no size limit, so 2 to the power 100 prints exactly.',
      },
      mistakes: [
        {
          title: 'Comparing floats with ==',
          why: 'Float results are slightly off, so an exact comparison is often False even when the maths says True.',
          avoid: 'print(0.1 + 0.2 == 0.3)',
          avoidOutput: 'False\n',
          better: 'import math\nprint(math.isclose(0.1 + 0.2, 0.3))',
          betterOutput: 'True\n',
        },
        {
          title: 'Thinking // cuts off the decimals',
          why: '`//` rounds down, toward minus infinity. For negative numbers that is not the same as cutting off: -7 // 2 is -4. `int(a / b)` cuts toward zero.',
          avoid: 'half = -7 // 2  # hoping for -3',
          after: 'print(half)',
          avoidOutput: '-4\n',
          better: 'half = int(-7 / 2)',
          betterOutput: '-3\n',
        },
      ],
      recap: [
        '`int` has no size limit; `float` is binary and slightly off for most decimals.',
        '`/` gives a float, `//` rounds down, `%` is the remainder, `**` is a power.',
        'Compare floats with `math.isclose`; use `decimal` for money.',
        '`round` sends halves to the even neighbour: `round(2.5)` is 2.',
      ],
    },
    {
      tab: 'Strings',
      title: 'Text: indexing, slicing, methods and f-strings',
      plain: [
        'Text in Python is a `str`, written in single or double quotes. Each character has a position, starting at 0: `word[0]` is the first one, and `word[-1]` the last.',
        'A slice `word[1:4]` takes positions 1, 2 and 3: the start is included, the end is not.',
        'Strings never change. Methods such as `upper()` or `replace()` give back a new string and leave the old one as it was, so you keep the result with `=`.',
        'An f-string puts values into text: `f\'{word} has {len(word)} letters\'`. Anything inside the braces is worked out and turned into text.',
      ],
      comparison: {
        title: 'a printed label',
        text: 'You cannot change a letter on a printed label. To fix it you print a new one and stick it on. String methods work the same way: they print a new label.',
      },
      code: `word = 'python'
first = word[0]
last = word[-1]
middle = word[1:4]
shout = word.upper()
print(first, last, middle, shout)
print(f'{word} has {len(word)} letters')`,
      output: 'p n yth PYTHON\npython has 6 letters\n',
      notes: {
        2: 'Positions start at 0, so `word[0]` is the first letter, `\'p\'`.',
        3: 'A negative position counts from the end: `word[-1]` is the last letter, `\'n\'`.',
        4: 'The slice takes positions 1, 2 and 3. The end (4) is not included, so it is `\'yth\'`.',
        5: '`upper()` gives back a new string. `word` itself still holds `\'python\'`.',
        7: 'The f-string works out each part in braces and puts it into the text.',
      },
      mistakes: [
        {
          title: 'Calling a method and not keeping the result',
          why: 'Strings never change. `upper()` gives back a new string; if you do not keep it, it is thrown away.',
          context: "word = 'cat'",
          avoid: 'word.upper()',
          after: 'print(word)',
          avoidOutput: 'cat\n',
          better: 'word = word.upper()',
          betterOutput: 'CAT\n',
        },
        {
          title: 'Joining text and a number with +',
          why: '`+` joins two strings, but Python will not turn a number into text for you. Use an f-string (or `str()`).',
          context: 'age = 30',
          avoid: "print('Age: ' + age)",
          avoidRaises: 'TypeError',
          better: "print(f'Age: {age}')",
          betterOutput: 'Age: 30\n',
        },
      ],
      recap: [
        'Positions start at 0; negative positions count from the end.',
        'A slice `[a:b]` includes a and stops before b.',
        'Strings never change: methods give back new strings, so keep the result.',
        'f-strings put values into text: `f\'{name} is {age}\'`.',
      ],
    },
    {
      tab: 'Input and output',
      title: 'Reading input, printing output',
      plain: [
        '`input(\'Your name? \')` shows the question, waits for a line of typing and gives it back as text. It is always text, even when someone types digits.',
        'To use a typed number, convert it: `int(\'29\')` is the number 29 and `float(\'2.5\')` is 2.5. Text that is not a number raises a ValueError.',
        '`print` writes its values separated by a space and ends with a new line. `sep=` changes the separator and `end=` the ending.',
        'In this lesson the typed answers are Sam and 29. In StepViz\'s visualiser you type your own in the input box.',
      ],
      comparison: {
        title: 'a form at the post office',
        text: 'Whatever you write in the "age" box, the clerk receives handwriting, not a number. Someone has to read it as a number before doing sums with it. `int()` is that reading.',
      },
      code: `name = input('Your name? ')
age = int(input('Your age? '))
next_year = age + 1
print('Hi', name)
print(f'Next year you will be {next_year}.')
print('a', 'b', 'c', sep='-', end='!\\n')`,
      inputs: ['Sam', '29'],
      output: 'Your name? Sam\nYour age? 29\nHi Sam\nNext year you will be 30.\na-b-c!\n',
      notes: {
        2: '`input` gives back the text `\'29\'`; `int()` turns it into the number 29, so age holds a number.',
        5: 'The f-string puts the value of next_year, 30, into the sentence.',
        6: '`sep=\'-\'` puts a dash between the values instead of a space, and `end=\'!\\n\'` ends the line with `!`.',
      },
      mistakes: [
        {
          title: 'Doing sums with what input() gives back',
          why: '`input()` always gives back text, such as `\'29\'`. Adding a number to text raises a TypeError; convert it first.',
          context: "age = '29'  # what input() gives back",
          avoid: 'next_year = age + 1',
          avoidRaises: 'TypeError',
          better: 'next_year = int(age) + 1',
          after: 'print(next_year)',
          betterOutput: '30\n',
        },
        {
          title: 'Building output with + and str()',
          why: 'Gluing pieces with `+` loses the spaces and needs `str()` for every number. `print` already puts a space between its values.',
          avoid: "print('Total:' + str(5) + 'items')",
          avoidOutput: 'Total:5items\n',
          better: "print('Total:', 5, 'items')",
          betterOutput: 'Total: 5 items\n',
        },
      ],
      recap: [
        '`input()` always gives back text.',
        'Convert typed numbers with `int()` or `float()`.',
        '`print` separates values with a space; `sep=` and `end=` change that.',
      ],
    },
    {
      tab: 'Truthiness and None',
      title: 'True, False, truthiness and None',
      plain: [
        'An `if` does not need True or False: it accepts any value. Empty things count as false: `0`, `0.0`, `\'\'`, `[]`, `{}` and `None`. Everything else counts as true, including the text `\'0\'`.',
        '`None` means "no value". Functions that give nothing back return it. Check for it with `is None`, which asks "is this the one None object?", rather than `== None`, which a class can redefine.',
        '`a or b` gives back `a` if it counts as true, otherwise `b`. It is handy for defaults (`name or \'guest\'`), but it also replaces a real `0` or `\'\'`.',
      ],
      comparison: {
        title: 'an empty box at the door',
        text: 'A parcel arrives: an empty box still counts as "nothing in it" (falsy). A box with a note saying "0" inside is not empty (truthy). And no parcel at all is None.',
      },
      code: `items = []
if not items:
    print('empty list')
name = ''
shown = name or 'guest'
result = None
if result is None:
    print('no result yet')
print(bool(0), bool('0'), shown)`,
      output: "empty list\nno result yet\nFalse True guest\n",
      notes: {
        2: 'An empty list counts as false, so `not items` is True and the body runs.',
        5: "`name` is empty text, which counts as false, so `or` gives back `'guest'`.",
        7: '`result is None` asks whether result is the one None object. It is, so the body runs.',
        9: "`bool(0)` is False, but `bool('0')` is True: the text is not empty, even though it holds a zero.",
      },
      mistakes: [
        {
          title: 'Checking for None with ==',
          why: 'A class can redefine `==`, so `x == None` can say True for an object. `is None` cannot be fooled.',
          context: 'class Always:\n    def __eq__(self, other):\n        return True\n\nresult = Always()',
          avoid: 'print(result == None)',
          avoidOutput: 'True\n',
          better: 'print(result is None)',
          betterOutput: 'False\n',
        },
        {
          title: 'Using or for a default when 0 is a real value',
          why: '`or` replaces every falsy value, so a real count of 0 becomes the default. Test for None when only "missing" should be replaced.',
          context: 'count = 0',
          avoid: 'shown = count or 10',
          after: 'print(shown)',
          avoidOutput: '10\n',
          better: 'shown = 10 if count is None else count',
          betterOutput: '0\n',
        },
      ],
      recap: [
        'Empty values (0, \'\', [], {}, None) count as false; everything else as true.',
        '`None` means "no value"; test it with `is None`.',
        '`a or b` is a default for every falsy `a`, including a real 0.',
      ],
    },
  ],
};
