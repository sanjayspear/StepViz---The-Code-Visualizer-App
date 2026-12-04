// Module 2: Control flow and functions. Content only: edit the words freely. Each lesson's code really runs
// in StepViz's Python tracer (`npm run learnpy`) and with real CPython (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const CONTROL_FLOW: PyModuleLessons = {
  slug: 'control-flow-functions',
  interview:
    'Expect questions on mutable default arguments, `*args` and `**kwargs`, LEGB scope and `nonlocal`, and when recursion is the wrong tool. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'If',
      title: 'Making decisions with if, elif and else',
      plain: [
        '`if` runs a block of lines only when its condition is true. The block is the indented lines below it; Python uses indentation, not braces, to show what belongs together.',
        '`elif` ("else if") adds another condition, checked only when every one above it was false. `else` catches everything left. Python checks from the top and runs at most one block.',
        'Conditions can be joined with `and`, `or` and `not`, and comparisons can be chained: `0 < age < 18` means `0 < age and age < 18`.',
        'For a simple choice between two values there is a one-line form: `label = \'adult\' if age >= 18 else \'child\'`.',
      ],
      comparison: {
        title: 'a ticket desk',
        text: 'The clerk asks one question at a time: under 12? Then a child ticket. Otherwise, 65 or over? Then a senior ticket. Otherwise, the full price. The first "yes" decides, and nobody gets two tickets.',
      },
      code: `age = 70
if age < 12:
    price = 5
elif age >= 65:
    price = 7
else:
    price = 10
label = 'adult' if 18 <= age < 65 else 'other'
print(price, label)`,
      output: '7 other\n',
      lineNotes: {
        2: '`age < 12` is False (age is 70), so the first block is skipped and Python moves on to the `elif`.',
        4: '`age >= 65` is True, so this block runs. The `else` will be skipped: only one block of an if chain runs.',
        8: '`18 <= age < 65` is a chained comparison. 70 is not under 65, so the expression gives back `\'other\'`.',
      },
      mistakes: [
        {
          title: 'Putting the wide condition first',
          why: 'Python stops at the first true condition. If a broad test comes first, the narrower ones below it can never run.',
          context: 'age = 70',
          avoid: "if age >= 18:\n    group = 'adult'\nelif age >= 65:\n    group = 'senior'",
          after: 'print(group)',
          avoidOutput: 'adult\n',
          better: "if age >= 65:\n    group = 'senior'\nelif age >= 18:\n    group = 'adult'",
          betterOutput: 'senior\n',
        },
        {
          title: 'Testing several values with or',
          why: '`x == \'a\' or \'b\'` reads as `(x == \'a\') or \'b\'`, and the text `\'b\'` is always true. Use `in` with a tuple.',
          context: "colour = 'green'",
          avoid: "ok = colour == 'red' or 'blue'",
          after: 'print(bool(ok))',
          avoidOutput: 'True\n',
          better: "ok = colour in ('red', 'blue')",
          betterOutput: 'False\n',
        },
      ],
      recap: [
        'The indented block under `if` runs only when the condition is true.',
        '`elif` and `else` are checked top to bottom; at most one block runs.',
        'Chained comparisons read naturally: `0 < x < 10`.',
        '`a if condition else b` picks between two values in one line.',
      ],
    },
    {
      tab: 'Loops',
      title: 'for, while, range, break and continue',
      plain: [
        '`for item in things:` runs its block once per item, with `item` set to each one in turn. `range(1, 4)` gives 1, 2 and 3: the end is not included.',
        '`while condition:` repeats as long as the condition is true. Something inside must eventually make it false, or the loop never ends.',
        '`break` leaves the loop at once. `continue` skips the rest of this round and starts the next one.',
        'A loop can have an `else` block: it runs only if the loop finished without a `break`. It is handy for "searched everything and found nothing".',
      ],
      comparison: {
        title: 'checking tickets on a train',
        text: 'The inspector walks the carriage seat by seat (`for`). An empty seat is skipped (`continue`). If they find the person they are looking for, they stop walking (`break`). If they reach the end without finding them, they radio the driver (`else`).',
      },
      code: `total = 0
for n in range(1, 6):
    if n == 2:
        continue
    if n == 4:
        break
    total += n
else:
    print('no break')
print(total)`,
      output: '4\n',
      lineNotes: {
        2: '`range(1, 6)` gives 1, 2, 3, 4 and 5. The loop starts with n = 1.',
        4: '`continue` skips the rest of this round: total does not get 2 added.',
        6: 'n is 4, so `break` ends the loop at once. Because the loop was left with break, its `else` block will not run.',
      },
      mistakes: [
        {
          title: 'Changing a list while looping over it',
          why: 'Removing items moves the others one place forward, so the loop skips the item after each one removed.',
          context: 'nums = [2, 4, 5, 6]',
          avoid: 'for n in nums:\n    if n % 2 == 0:\n        nums.remove(n)',
          after: 'print(nums)',
          avoidOutput: '[4, 5]\n',
          better: 'nums = [n for n in nums if n % 2 != 0]',
          betterOutput: '[5]\n',
        },
        {
          title: 'Counting with a manual index',
          why: 'Keeping your own counter is easy to get wrong. `enumerate` gives the position and the item together.',
          context: "names = ['Ana', 'Bo']",
          avoid: 'i = 0\nfor name in names:\n    print(i, name)',
          avoidOutput: '0 Ana\n0 Bo\n',
          better: 'for i, name in enumerate(names):\n    print(i, name)',
          betterOutput: '0 Ana\n1 Bo\n',
        },
      ],
      recap: [
        '`for x in items` visits each item; `range(a, b)` stops before b.',
        '`while` repeats while a condition holds; make sure it can end.',
        '`break` leaves the loop, `continue` starts the next round.',
        'A loop\'s `else` runs only when no `break` happened.',
      ],
    },
    {
      tab: 'Functions',
      title: 'Defining functions, return values and lambda',
      plain: [
        '`def name(parameters):` makes a function: a named block of lines you can run again and again by calling it. Calling it runs its body in a new frame with its own variables.',
        '`return value` ends the function and hands the value back to the caller. A function that never reaches a `return` gives back `None`.',
        'A function is a value like any other: you can store it in a variable, pass it to another function, or put it in a list.',
        '`lambda x: x * 2` is a small function without a name, for one expression. It is handy as a `key=` for sorting; anything longer deserves a `def`.',
      ],
      comparison: {
        title: 'a recipe card',
        text: 'Writing the recipe (`def`) does not cook anything. Each time you follow it (a call) you start with fresh bowls, and at the end you hand over the dish (`return`).',
      },
      code: `def area(width, height):
    result = width * height
    return result

small = area(2, 3)
big = area(4, 5)
by_len = sorted(['kiwi', 'fig', 'banana'], key=lambda w: len(w))
print(small, big, by_len)`,
      output: "6 20 ['fig', 'kiwi', 'banana']\n",
      lineNotes: {
        1: 'The `def` line makes the function and names it area. Nothing inside runs yet.',
        5: 'Calling area(2, 3) runs its body in a new frame; the value it returns, 6, is stored in small.',
        7: '`sorted` calls the lambda once per word to get its length, and puts the words in order of that length.',
      },
      mistakes: [
        {
          title: 'Printing instead of returning',
          why: 'A function that prints its answer gives back None, so the caller cannot use the result.',
          avoid: 'def double(x):\n    print(x * 2)\n\ntotal = double(4) + 1',
          avoidRaises: 'TypeError',
          better: 'def double(x):\n    return x * 2\n\ntotal = double(4) + 1\nprint(total)',
          betterOutput: '9\n',
        },
        {
          title: 'Calling a function when you meant to pass it',
          why: '`key=len(w)` would need a w right now. `key=len` passes the function itself, for sorted to call on each item.',
          context: "words = ['kiwi', 'fig']",
          avoid: 'print(sorted(words, key=len()))',
          avoidRaises: 'TypeError',
          better: 'print(sorted(words, key=len))',
          betterOutput: "['fig', 'kiwi']\n",
        },
      ],
      recap: [
        '`def` makes a function; each call runs its body in a fresh frame.',
        '`return` hands a value back; without it the call gives `None`.',
        'Functions are values: pass them around without calling them.',
        '`lambda` is for one short expression, typically a `key=`.',
      ],
    },
    {
      tab: 'Arguments',
      title: 'Defaults, keyword arguments, *args and **kwargs',
      plain: [
        'Arguments can be given by position (`greet(\'Sam\', \'Hi\')`) or by name (`greet(\'Sam\', greeting=\'Hi\')`). Names make calls easier to read and safe against reordering.',
        'A parameter with a default (`greeting=\'Hello\'`) may be left out. The default is worked out once, when the `def` line runs, and the same object is reused on every call.',
        '`*args` collects any extra positional arguments into a tuple; `**kwargs` collects extra named ones into a dict. Parameters after `*` can only be given by name.',
        'That "worked out once" rule matters for mutable defaults such as `[]`: every call that uses the default shares one list. Use `None` and make a new list inside.',
      ],
      comparison: {
        title: 'a shared shopping basket',
        text: 'A default `[]` is one basket kept by the shop door. Every customer who does not bring their own takes that same basket, so they find the last customer\'s items still in it.',
      },
      code: `def add_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

def report(*args, **kwargs):
    return len(args), sorted(kwargs)

a = add_item(1)
b = add_item(2)
print(a, b, report(1, 2, x=3, y=4))`,
      output: "[1] [2] (2, ['x', 'y'])\n",
      lineNotes: {
        2: 'No bucket was passed, so bucket is None and a fresh list is made for this call alone.',
        8: '`args` is the tuple of extra positional values, `kwargs` the dict of named ones.',
      },
      mistakes: [
        {
          title: 'A mutable default argument',
          why: 'The default list is made once, when `def` runs, and shared by every call that uses it. Items pile up from call to call.',
          avoid: 'def add_item(item, bucket=[]):\n    bucket.append(item)\n    return bucket',
          after: 'print(add_item(1), add_item(2))',
          avoidOutput: '[1, 2] [1, 2]\n',
          better: 'def add_item(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket',
          betterOutput: '[1] [2]\n',
        },
        {
          title: 'Flags given by position',
          why: '`send(msg, True, False)` says nothing about what True and False mean. A `*` in the signature makes callers name them.',
          avoid: 'def send(msg, urgent=False, copy=False):\n    return urgent, copy\n\nprint(send(\'hi\', True))',
          avoidOutput: '(True, False)\n',
          better: 'def send(msg, *, urgent=False, copy=False):\n    return urgent, copy\n\nprint(send(\'hi\', urgent=True))',
          betterOutput: '(True, False)\n',
        },
      ],
      recap: [
        'Arguments go by position or by name; names read better.',
        'Defaults are worked out once, at `def` time.',
        'Never use a mutable default; use `None` and build it inside.',
        '`*args` is a tuple, `**kwargs` a dict; parameters after `*` need names.',
      ],
    },
    {
      tab: 'Scope',
      title: 'Scope: LEGB, global and nonlocal',
      plain: [
        'When Python meets a name it looks in four places, in order: Local (the current function), Enclosing (functions around it), Global (the file), Built-in (`len`, `print`). This is the LEGB rule.',
        'Assigning to a name inside a function makes it local to that function, for the whole function. Reading a global is fine; assigning to it makes a new local instead.',
        '`global name` lets a function assign the file-level variable; `nonlocal name` lets an inner function assign a variable of the function around it.',
        'Prefer passing values in and returning them out. `global` makes code hard to follow and to test.',
      ],
      comparison: {
        title: 'looking for your keys',
        text: 'You check your pocket first (local), then your bag (enclosing), then the house (global), and only then ask the shop that sells keys (built-in). You stop at the first place you find them.',
      },
      code: `count = 0

def make_counter():
    total = 0
    def step():
        nonlocal total
        total += 1
        return total
    return step

tick = make_counter()
tick()
print(tick(), count)`,
      output: '2 0\n',
      lineNotes: {
        7: 'Because of `nonlocal total`, total here is make_counter\'s variable, kept alive by step after make_counter returned. It goes up by one on each call.',
      },
      mistakes: [
        {
          title: 'Assigning to a global without saying so',
          why: 'Because the function assigns `count`, Python treats it as local everywhere in that function, so reading it first raises UnboundLocalError.',
          context: 'count = 0',
          avoid: 'def add():\n    count += 1\n\nadd()',
          avoidRaises: 'UnboundLocalError',
          better: 'def add(count):\n    return count + 1\n\ncount = add(count)\nprint(count)',
          betterOutput: '1\n',
        },
        {
          title: 'Late binding in closures made in a loop',
          why: 'Each lambda looks up `i` when it is called, not when it is made, so all of them see the last value. Bind the current value as a default.',
          avoid: 'fns = [lambda: i for i in range(3)]',
          after: 'print([f() for f in fns])',
          avoidOutput: '[2, 2, 2]\n',
          better: 'fns = [lambda i=i: i for i in range(3)]',
          betterOutput: '[0, 1, 2]\n',
        },
      ],
      recap: [
        'Names are found Local, Enclosing, Global, then Built-in.',
        'Assigning inside a function makes the name local to all of it.',
        '`nonlocal` and `global` allow assignment to outer variables.',
        'Closures look names up when called (late binding).',
      ],
    },
    {
      tab: 'Recursion',
      title: 'Recursion and its limits',
      plain: [
        'A recursive function calls itself on a smaller piece of the problem. It needs a base case: an input simple enough to answer directly, so the calls stop.',
        'Each call gets its own frame, waiting for the one above it to return. The answers come back in reverse order as the frames close.',
        'Python limits how deep calls can go (about 1,000 frames by default) and does not optimise tail calls. Deep recursion raises RecursionError.',
        'Recursion is natural for trees and nested data. For a simple count or sum, a loop is clearer and has no depth limit.',
      ],
      comparison: {
        title: 'Russian dolls',
        text: 'To count the dolls, you open one and count the dolls inside it the same way. The smallest doll has nothing inside: that is the base case, where you stop opening.',
      },
      code: `def depth(item):
    if not isinstance(item, list):
        return 0
    return 1 + max([depth(x) for x in item] or [0])

print(depth([1, [2, [3]]]))`,
      output: '3\n',
      notes: {
        3: 'item is a list, so this is not the base case: Python goes on to line 4.',
        4: 'A list is one level deeper than its deepest item, so depth calls itself on each item, starting with 1. `or [0]` covers an empty list.',
        5: 'item is 1, not a list: this is the base case. No more calls are made from here.',
        24: 'The deepest item, [2, [3]], had depth 2, so the whole list has depth 1 + 2 = 3.',
      },
      mistakes: [
        {
          title: 'No base case',
          why: 'Without a case that stops, every call makes another until Python\'s depth limit raises RecursionError.',
          avoid: 'def countdown(n):\n    return countdown(n - 1)\n\ncountdown(3)',
          avoidRaises: 'RecursionError',
          better: 'def countdown(n):\n    if n == 0:\n        return 0\n    return countdown(n - 1)\n\nprint(countdown(3))',
          betterOutput: '0\n',
        },
        {
          title: 'Recursing over a long flat list',
          why: 'One frame per item hits the recursion limit on long inputs. A loop (or `sum`) has no limit.',
          avoid: 'def total(xs):\n    return 0 if not xs else xs[0] + total(xs[1:])\n\ntotal(list(range(5000)))',
          avoidRaises: 'RecursionError',
          better: 'print(sum(range(5000)))',
          betterOutput: '12497500\n',
        },
      ],
      recap: [
        'A recursive function needs a base case that stops the calls.',
        'Each call has its own frame; results come back in reverse.',
        'Python limits depth (about 1,000) and has no tail-call optimisation.',
        'Use recursion for nested shapes; use loops for long flat work.',
      ],
    },
  ],
};
