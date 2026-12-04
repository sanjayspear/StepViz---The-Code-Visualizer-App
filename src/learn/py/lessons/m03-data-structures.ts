// Module 3: Data structures. Content only: edit the words freely. Each lesson's code really runs in StepViz's
// Python tracer (`npm run learnpy`) and with real CPython (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const DATA_STRUCTURES: PyModuleLessons = {
  slug: 'data-structures',
  interview:
    'Expect questions on shallow versus deep copies, aliasing, what can be a dict key, the cost of `in` on a list versus a set, and sorting with `key`. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Lists',
      title: 'Lists, slicing and sorting',
      plain: [
        'A list holds items in order and can change: `append` adds to the end, `insert` puts an item at a position, `pop` takes one out.',
        'Slices work as with text: `nums[1:3]` takes positions 1 and 2, `nums[::-1]` is the list backwards. A slice is a new list.',
        '`sorted(items)` gives back a new sorted list; `items.sort()` sorts the list itself and returns None. Both take `key=`, a function that says what to sort by, and `reverse=True`.',
        'Python\'s sort is stable: items that compare equal keep their order. That lets you sort by one field, then by another.',
      ],
      comparison: {
        title: 'a queue at the bakery',
        text: 'People stand in order, newcomers join at the back (`append`), someone may push in (`insert`), and the one at the front leaves (`pop(0)`). Sorting is asking everyone to line up by height instead.',
      },
      code: `scores = [70, 95, 82]
scores.append(60)
top = sorted(scores, reverse=True)[:2]
scores.sort()
people = [('Bo', 30), ('Ana', 25), ('Cy', 30)]
by_age = sorted(people, key=lambda p: p[1])
print(top, scores, by_age)`,
      output: "[95, 82] [60, 70, 82, 95] [('Ana', 25), ('Bo', 30), ('Cy', 30)]\n",
      lineNotes: {
        3: '`sorted` makes a new list, largest first, and `[:2]` keeps the first two. scores itself is unchanged.',
        4: '`sort()` changes scores itself, smallest first.',
        6: 'Sorting by age keeps Bo before Cy: they are equal (30), and Python\'s sort is stable.',
      },
      mistakes: [
        {
          title: 'Keeping the result of sort()',
          why: '`list.sort()` sorts in place and returns None. Use `sorted()` when you want a new list back.',
          context: 'nums = [3, 1, 2]',
          avoid: 'nums = nums.sort()',
          after: 'print(nums)',
          avoidOutput: 'None\n',
          better: 'nums = sorted(nums)',
          betterOutput: '[1, 2, 3]\n',
        },
        {
          title: 'Taking items off the front of a long list',
          why: '`pop(0)` moves every other item one place, so it is slow on long lists. `collections.deque` takes from either end in constant time.',
          avoid: 'queue = [1, 2, 3]\nfirst = queue.pop(0)\nprint(first, queue)',
          avoidOutput: '1 [2, 3]\n',
          better: 'from collections import deque\nqueue = deque([1, 2, 3])\nfirst = queue.popleft()\nprint(first, list(queue))',
          betterOutput: '1 [2, 3]\n',
        },
      ],
      recap: [
        'Lists keep order and can change: append, insert, pop.',
        'Slices make new lists; `[::-1]` reverses.',
        '`sorted()` returns a new list; `.sort()` changes the list and returns None.',
        'Sorts are stable, and `key=` says what to sort by.',
      ],
    },
    {
      tab: 'Tuples',
      title: 'Tuples and unpacking',
      plain: [
        'A tuple is like a list that cannot change: `point = (3, 4)`. Use it for a fixed group of values that belong together, such as a coordinate or a row.',
        'Unpacking assigns each part to its own name: `x, y = point`. `first, *rest = items` puts the first item in `first` and the others, as a list, in `rest`.',
        '`a, b = b, a` swaps two values: the right side is built as a tuple first, then unpacked.',
        'Because they cannot change, tuples of unchangeable values can be dict keys and set members; lists cannot.',
      ],
      comparison: {
        title: 'a sealed envelope',
        text: 'A tuple is a sealed envelope with a few items inside: you can look and take them out, but you cannot add or swap what is inside without making a new envelope.',
      },
      code: `point = (3, 4)
x, y = point
first, *rest = [10, 20, 30]
x, y = y, x
distances = {(0, 0): 'home', point: 'shop'}
print(x, y, first, rest, distances[(3, 4)])`,
      output: '4 3 10 [20, 30] shop\n',
      lineNotes: {
        2: 'Unpacking: the tuple\'s first value goes into x and its second into y.',
        3: '`*rest` collects everything after the first item into a list.',
        4: 'The right side `(y, x)` is built first, then unpacked, so the two values swap without a temporary variable.',
        5: 'Tuples can be dict keys because they cannot change.',
      },
      mistakes: [
        {
          title: 'A one-item tuple without a comma',
          why: 'Brackets alone just group an expression: `(5)` is the number 5. The comma makes the tuple.',
          avoid: 'single = (5)',
          after: 'print(type(single).__name__)',
          avoidOutput: 'int\n',
          better: 'single = (5,)',
          betterOutput: 'tuple\n',
        },
        {
          title: 'Using a list as a dict key',
          why: 'A key must be hashable, which means it cannot change. A list can, so Python refuses it.',
          avoid: "places = {[0, 0]: 'home'}",
          avoidRaises: 'TypeError',
          better: "places = {(0, 0): 'home'}\nprint(places[(0, 0)])",
          betterOutput: 'home\n',
        },
      ],
      recap: [
        'Tuples are fixed groups of values; they cannot change.',
        'Unpacking: `x, y = point`, `first, *rest = items`.',
        '`a, b = b, a` swaps in one line.',
        'Tuples of hashable values can be keys; `(5,)` needs the comma.',
      ],
    },
    {
      tab: 'Dicts',
      title: 'Dictionaries: keys, values and lookups',
      plain: [
        'A dict maps keys to values: `ages = {\'Ana\': 25}`. Looking up a key is fast however big the dict is, because Python finds it by its hash.',
        '`d[key]` raises KeyError when the key is missing; `d.get(key, default)` gives the default instead. `key in d` checks without looking up.',
        'Dicts keep the order keys were added (guaranteed since Python 3.7). Loop over `d.items()` to get key and value together.',
        'Keys must be hashable (str, int, tuple of those); values can be anything.',
      ],
      comparison: {
        title: 'a cloakroom',
        text: 'You hand in your coat and get a numbered ticket. Later the ticket (key) takes the attendant straight to your coat (value), without searching every hook.',
      },
      code: `stock = {'apple': 3, 'pear': 0}
stock['fig'] = 5
stock['apple'] -= 1
missing = stock.get('kiwi', 0)
in_stock = [k for k, v in stock.items() if v > 0]
print(stock, missing, in_stock)`,
      output: "{'apple': 2, 'pear': 0, 'fig': 5} 0 ['apple', 'fig']\n",
      lineNotes: {
        2: 'Assigning to a new key adds it, at the end of the dict\'s order.',
        4: '`get` gives back the default 0 because there is no `\'kiwi\'` key; `stock[\'kiwi\']` would raise KeyError.',
        5: '`items()` gives each key with its value, so the comprehension can keep the keys whose value is above 0.',
      },
      mistakes: [
        {
          title: 'Looking up a key that may be missing',
          why: '`d[key]` raises KeyError for a missing key. Use `get` with a default, or check `in` first.',
          context: "prices = {'apple': 2}",
          avoid: "print(prices['kiwi'])",
          avoidRaises: 'KeyError',
          better: "print(prices.get('kiwi', 0))",
          betterOutput: '0\n',
        },
        {
          title: 'Changing a dict while looping over it',
          why: 'Adding or removing keys during a loop over the dict raises RuntimeError. Loop over a copy of the keys, or build a new dict.',
          context: "stock = {'apple': 0, 'fig': 5}",
          avoid: 'for k in stock:\n    if stock[k] == 0:\n        del stock[k]',
          avoidRaises: 'RuntimeError',
          better: 'stock = {k: v for k, v in stock.items() if v != 0}\nprint(stock)',
          betterOutput: "{'fig': 5}\n",
        },
      ],
      recap: [
        'Dicts map hashable keys to any values, with fast lookups.',
        '`d[k]` raises KeyError; `d.get(k, default)` does not.',
        'Dicts remember insertion order.',
        'Do not add or remove keys while looping over the dict.',
      ],
    },
    {
      tab: 'Sets',
      title: 'Sets: unique items and fast membership',
      plain: [
        'A set holds each value at most once, in no particular order: `set([1, 1, 2])` is `{1, 2}`.',
        '`x in some_set` is fast whatever the size, like a dict key lookup. `x in some_list` checks items one by one.',
        'Sets do the maths of groups: `a | b` (union, in either), `a & b` (intersection, in both), `a - b` (in a but not b).',
        '`{}` is an empty dict, not a set. An empty set is `set()`.',
      ],
      comparison: {
        title: 'a guest list at the door',
        text: 'The doorman does not care in what order names were written, and writing a name twice does not let someone in twice. He only answers one question quickly: is this person on the list?',
      },
      code: `tags = ['py', 'web', 'py', 'api']
unique = set(tags)
backend = {'api', 'db'}
both = unique & backend
only_here = unique - backend
print(len(unique), 'web' in unique, both, sorted(only_here))`,
      output: "3 True {'api'} ['py', 'web']\n",
      lineNotes: {
        2: 'A set keeps each value once, so the second `\'py\'` disappears: 3 values are left.',
        4: '`&` keeps only the values in both sets.',
        5: '`-` keeps the values of unique that are not in backend. Sets have no order, so the print sorts them.',
      },
      mistakes: [
        {
          title: 'Writing {} for an empty set',
          why: '`{}` is an empty dict. Calling `.add` on it fails.',
          avoid: 'seen = {}\nseen.add(1)',
          avoidRaises: 'AttributeError',
          better: 'seen = set()\nseen.add(1)\nprint(seen)',
          betterOutput: '{1}\n',
        },
        {
          title: 'Removing duplicates with set() and expecting the order kept',
          why: 'A set has no order you can count on, so `list(set(...))` may come back in a different order. `dict.fromkeys` removes duplicates and keeps the first-seen order.',
          context: 'ids = [3, 1, 3, 2]',
          avoid: 'unique = list(set(ids))',
          after: 'print(unique)',
          avoidOutput: '[1, 2, 3]\n',
          better: 'unique = list(dict.fromkeys(ids))',
          betterOutput: '[3, 1, 2]\n',
        },
      ],
      recap: [
        'Sets hold unique values with no order.',
        '`in` on a set is fast; on a list it checks every item.',
        '`|`, `&` and `-` give union, intersection and difference.',
        'The empty set is `set()`, not `{}`.',
      ],
    },
    {
      tab: 'Comprehensions',
      title: 'List, dict and set comprehensions',
      plain: [
        'A comprehension builds a collection in one expression: `[n * n for n in nums if n % 2 == 0]` reads "n squared, for each n in nums, keeping the even ones".',
        'The same shape makes dicts (`{k: v for ...}`) and sets (`{x for ...}`). With round brackets it makes a generator, which produces values one at a time (Module 7).',
        'Use a comprehension when you are building one collection from another. When the loop body does other work (printing, several steps), a plain `for` is clearer.',
        'The loop variable of a comprehension stays inside it and does not leak into the code around it.',
      ],
      comparison: {
        title: 'a sorting machine',
        text: 'Items go in on one belt (`for n in nums`), a gate lets only some through (`if`), each is stamped on the way (`n * n`), and they come out in a new box.',
      },
      code: `nums = [1, 2, 3, 4]
squares = [n * n for n in nums if n % 2 == 0]
lengths = {w: len(w) for w in ['hi', 'hello']}
firsts = {w[0] for w in ['apple', 'avocado', 'banana']}
print(squares, lengths, sorted(firsts))`,
      output: "[4, 16] {'hi': 2, 'hello': 5} ['a', 'b']\n",
      lineNotes: {
        2: 'Only 2 and 4 are even, so the new list holds 2 × 2 and 4 × 4.',
        3: 'A dict comprehension: each word becomes a key, its length the value.',
        4: 'A set comprehension: the first letters, each kept once.',
      },
      mistakes: [
        {
          title: 'A comprehension used only for its side effects',
          why: 'It builds a list nobody uses. A plain loop says what you mean and builds nothing.',
          avoid: "[print(n) for n in [1, 2]]",
          avoidOutput: '1\n2\n',
          better: 'for n in [1, 2]:\n    print(n)',
          betterOutput: '1\n2\n',
        },
        {
          title: 'Building a 2-D grid with *',
          why: '`[[0] * 3] * 2` repeats the same inner list twice, so changing one row changes both. A comprehension makes a new row each time.',
          avoid: 'grid = [[0] * 3] * 2\ngrid[0][0] = 9',
          after: 'print(grid)',
          avoidOutput: '[[9, 0, 0], [9, 0, 0]]\n',
          better: 'grid = [[0] * 3 for _ in range(2)]\ngrid[0][0] = 9',
          betterOutput: '[[9, 0, 0], [0, 0, 0]]\n',
        },
      ],
      recap: [
        '`[expr for x in items if cond]` builds a list in one line.',
        'The same shape builds dicts and sets.',
        'Use a plain loop for side effects or long bodies.',
        'Build rows of a grid with a comprehension, not with `*`.',
      ],
    },
    {
      tab: 'Copying',
      title: 'Mutability, aliasing, shallow and deep copies',
      plain: [
        'Lists, dicts and sets can change (mutable); ints, str and tuples cannot (immutable). With a mutable value, every name pointing at it sees every change.',
        '`b = a` copies nothing: it is a second name (an alias). `a.copy()`, `list(a)` or `a[:]` make a shallow copy: a new outer list holding the same inner items.',
        'If the items are themselves lists or dicts, a shallow copy still shares them. `copy.deepcopy(a)` copies all the way down.',
        'Functions receive the object itself, not a copy: a function that changes a list it was given changes the caller\'s list.',
      ],
      comparison: {
        title: 'photocopying a folder',
        text: 'A shallow copy is a new folder with the same papers clipped in, and the papers are shared: write on one and it shows in both folders. A deep copy photocopies every paper too.',
      },
      code: `import copy
team = [['Ana'], ['Bo']]
alias = team
shallow = team.copy()
deep = copy.deepcopy(team)
team[0].append('Cy')
team.append(['Di'])
print(len(alias), len(shallow), shallow[0], deep[0])`,
      output: "3 2 ['Ana', 'Cy'] ['Ana']\n",
      lineNotes: {
        3: '`alias = team` is a second name for the same list. Nothing is copied.',
        4: 'A shallow copy: a new outer list, but its two inner lists are the same ones team holds.',
        5: '`deepcopy` copies the inner lists too, so deep shares nothing with team.',
        6: 'The first inner list changes. team, alias and shallow all hold that list, so all three see `[\'Ana\', \'Cy\']`; deep has its own.',
        7: 'A new row goes into team\'s outer list, which alias shares but shallow does not.',
      },
      mistakes: [
        {
          title: 'Thinking .copy() copies everything',
          why: 'A shallow copy shares the inner lists, so changing one through the copy changes the original. Use `copy.deepcopy` for nested data.',
          context: 'import copy\nconfig = {"hosts": ["a"]}',
          avoid: 'mine = config.copy()\nmine["hosts"].append("b")',
          after: 'print(config["hosts"])',
          avoidOutput: "['a', 'b']\n",
          better: 'mine = copy.deepcopy(config)\nmine["hosts"].append("b")',
          betterOutput: "['a']\n",
        },
        {
          title: 'A function that quietly changes its argument',
          why: 'The function receives the caller\'s list itself. Sorting it in place reorders the caller\'s data. Return a new list instead.',
          context: 'data = [3, 1, 2]',
          avoid: 'def smallest(xs):\n    xs.sort()\n    return xs[0]\n\nsmallest(data)',
          after: 'print(data)',
          avoidOutput: '[1, 2, 3]\n',
          better: 'def smallest(xs):\n    return min(xs)\n\nsmallest(data)',
          betterOutput: '[3, 1, 2]\n',
        },
      ],
      recap: [
        'Mutable values change in place; every alias sees it.',
        '`b = a` is an alias; `.copy()` is shallow; `deepcopy` copies everything.',
        'Shallow copies share nested items.',
        'Functions get the object itself, so changes reach the caller.',
      ],
    },
  ],
};
