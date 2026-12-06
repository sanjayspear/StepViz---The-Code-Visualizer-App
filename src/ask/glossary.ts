// "Ask about this" (owner, 2026-12-06): the built-in glossary. Each concept has a one-line meaning, a short
// example (JavaScript, TypeScript or Python; every example is checked in tests/ask-glossary.spec.ts: it parses,
// and the runnable ones run in StepViz's own tracers), a real-life comparison, and a check that finds the
// concept in the student's program so the answer can point at the line. Works offline.
import type { Trace } from '../trace/types';

export type ExampleLanguage = 'javascript' | 'typescript' | 'python';

export interface Concept {
  id: string;
  title: string;
  /** lower-case phrases that name the concept in a question (matched as whole words) */
  aliases: string[];
  /** symbols that stand for it ("=>" for arrow functions) */
  symbols?: string[];
  /**
   * a general word that "this ..." questions use for the picked line ("what does this function do" is about
   * the line, not the concept)
   */
  generic?: boolean;
  meaning: string;
  /** 3-4 lines; the first one listed for the program's language is shown */
  examples: { language: ExampleLanguage; code: string; runs?: false }[];
  analogy: string;
  /** a line of the program that uses it, per language family */
  seen?: { js?: RegExp; py?: RegExp; c?: RegExp; java?: RegExp };
}

const js = (code: string, runs?: false) => ({ language: 'javascript' as const, code, ...(runs === false ? { runs } : {}) });
const ts = (code: string) => ({ language: 'typescript' as const, code, runs: false as const });
const py = (code: string, runs?: false) => ({ language: 'python' as const, code, ...(runs === false ? { runs } : {}) });

export const GLOSSARY: Concept[] = [
  // ---- values and variables ----
  {
    id: 'variable',
    title: 'Variable',
    aliases: ['variable', 'variables', 'var keyword'],
    generic: true,
    meaning: 'A named box that holds a value, so the program can use it and change it later.',
    examples: [js('let score = 0;\nscore = score + 10;\nconsole.log(score); // 10'), py('score = 0\nscore = score + 10\nprint(score)  # 10')],
    analogy: 'Like a labelled jar: the label is the name, and you can swap what is inside.',
    seen: { js: /\b(let|var|const)\s+[\w$[{]/, py: /^\s*[A-Za-z_]\w*\s*=[^=]/, c: /\b(int|double|char|long|float|bool|string|auto)\s+\w+\s*[=;[]/, java: /\b(int|double|char|long|boolean|String|var)\s+\w+\s*[=;]/ },
  },
  {
    id: 'const',
    title: 'const (a constant)',
    aliases: ['const', 'constant', 'constants', 'let vs const', 'const vs let'],
    meaning: 'const makes a variable that can never be given a new value (but a list or object inside it can still change).',
    examples: [js('const max = 3;\nconst items = [1];\nitems.push(2); // allowed: the list changes\nconsole.log(max, items);')],
    analogy: 'Like a name tag sewn onto a bag: the tag stays, but you can still change what is in the bag.',
    seen: { js: /\bconst\s/, c: /\bconst\s/, java: /\bfinal\s/ },
  },
  {
    id: 'let-var',
    title: 'let vs var',
    aliases: ['let vs var', 'var vs let', 'let', 'var', 'difference between let and var'],
    meaning: 'let keeps a variable inside the { } block where it was made; the older var belongs to the whole function and is hoisted.',
    examples: [js('if (true) {\n  let a = 1;\n  var b = 2;\n}\nconsole.log(typeof a, b); // undefined 2')],
    analogy: 'let is a note on one desk in the room; var is a note pinned to the whole building.',
    seen: { js: /\b(let|var)\s/ },
  },
  {
    id: 'hoisting',
    title: 'Hoisting',
    aliases: ['hoisting', 'hoisted', 'hoist'],
    meaning: 'JavaScript sets up var variables and function declarations before the code runs, so they exist from the top of their scope.',
    examples: [js('console.log(x); // undefined, not an error\nvar x = 5;\nconsole.log(sayHi()); // hi\nfunction sayHi() { return "hi"; }')],
    analogy: 'Like a teacher reading the class list before the lesson: every name is known before anyone speaks.',
    seen: { js: /\b(var\s|function\s+\w+\s*\()/ },
  },
  {
    id: 'scope',
    title: 'Scope',
    aliases: ['scope', 'scopes', 'scoping', 'block scope', 'local variable', 'global variable', 'global', 'local', 'nonlocal', 'lexical scope'],
    meaning: 'Scope is the part of the program where a name can be used: a variable made inside a function or block only exists there.',
    examples: [js('let total = 0; // global: seen everywhere\nfunction add(n) {\n  let step = n; // only inside add\n  total += step;\n}'), py('total = 0  # global\ndef add(n):\n    step = n  # only inside add\n    return total + step')],
    analogy: 'Like rooms in a house: what you leave in the kitchen is not in the bedroom, but the front hall is shared.',
    seen: { js: /\bfunction\b|=>|\{\s*$/, py: /^\s*(def|global|nonlocal)\s/ },
  },
  {
    id: 'data-types',
    title: 'Data types',
    aliases: ['data type', 'data types', 'type', 'types', 'primitive', 'primitives'],
    generic: true,
    meaning: 'The kind of value: numbers, text (strings), true/false (booleans), lists, objects, and "nothing" (null / None).',
    examples: [js('console.log(typeof 42);     // number\nconsole.log(typeof "hi");   // string\nconsole.log(typeof true);   // boolean'), py('print(type(42).__name__)    # int\nprint(type("hi").__name__)  # str\nprint(type(True).__name__)  # bool')],
    analogy: 'Like containers in a kitchen: a bottle for liquids, a box for dry food; each holds a different kind of thing.',
  },
  {
    id: 'string',
    title: 'String (text)',
    aliases: ['string', 'strings', 'str', 'text value'],
    meaning: 'A piece of text in quotes. Each character has a position, starting at 0.',
    examples: [js('const name = "Sam";\nconsole.log(name.length); // 3\nconsole.log(name[0]);     // S'), py('name = "Sam"\nprint(len(name))  # 3\nprint(name[0])    # S')],
    analogy: 'Like beads on a string: letters in a row, each in its own numbered place.',
    seen: { js: /["'`]/, py: /["']/, c: /"/, java: /"/ },
  },
  {
    id: 'boolean',
    title: 'Boolean',
    aliases: ['boolean', 'booleans', 'bool', 'true or false', 'true and false'],
    meaning: 'A value that is either true or false. Conditions in if and while give a boolean.',
    examples: [js('const age = 15;\nconst canVote = age >= 18;\nconsole.log(canVote); // false'), py('age = 15\ncan_vote = age >= 18\nprint(can_vote)  # False')],
    analogy: 'Like a light switch: on or off, nothing in between.',
    seen: { js: /\b(true|false)\b|[<>]=?|===?|!==?/, py: /\b(True|False)\b|[<>]=?|==|!=/ },
  },
  {
    id: 'number',
    title: 'Numbers (whole and decimal)',
    aliases: ['number', 'numbers', 'integer', 'integers', 'int', 'float', 'floats', 'decimal', 'double'],
    generic: true,
    meaning: 'Values you can do maths with: whole numbers like 7 and decimal numbers like 2.5.',
    examples: [js('const a = 7;\nconst b = 2.5;\nconsole.log(a + b); // 9.5'), py('a = 7\nb = 2.5\nprint(a + b)  # 9.5')],
    analogy: 'Like counting apples (whole numbers) and measuring water in a jug (decimals).',
    seen: { js: /\b\d+(\.\d+)?\b/, py: /\b\d+(\.\d+)?\b/, c: /\b\d+(\.\d+)?\b/, java: /\b\d+(\.\d+)?\b/ },
  },
  {
    id: 'null-undefined',
    title: 'null and undefined',
    aliases: ['null', 'undefined', 'null vs undefined', 'undefined vs null'],
    meaning: 'undefined means "no value was ever given"; null means "empty on purpose".',
    examples: [js('let a;\nconsole.log(a);        // undefined\nlet b = null;\nconsole.log(b);        // null')],
    analogy: 'undefined is a form field nobody filled in; null is a field where someone wrote "none".',
    seen: { js: /\b(null|undefined)\b/, java: /\bnull\b/, c: /\b(nullptr|NULL)\b/ },
  },
  {
    id: 'none',
    title: 'None (Python)',
    aliases: ['none', 'none type', 'nonetype'],
    meaning: "Python's value for \"nothing here\". A function with no return gives None.",
    examples: [py('def greet():\n    print("hi")\nresult = greet()\nprint(result)  # None')],
    analogy: 'Like an empty parking space: the space exists, but nothing is parked in it.',
    seen: { py: /\bNone\b/ },
  },
  {
    id: 'nan',
    title: 'NaN (not a number)',
    aliases: ['nan', 'not a number'],
    meaning: 'NaN is the number JavaScript gives when maths fails, like turning "abc" into a number. NaN is not equal to anything, even itself.',
    examples: [js('const n = Number("abc");\nconsole.log(n);             // NaN\nconsole.log(n === n);       // false\nconsole.log(Number.isNaN(n)); // true')],
    analogy: 'Like a calculator showing "Error": it is a result, but not a usable number.',
    seen: { js: /\bNaN\b|isNaN|Number\(|parseInt|parseFloat/ },
  },
  {
    id: 'typeof',
    title: 'typeof',
    aliases: ['typeof', 'type of'],
    meaning: 'typeof gives the kind of a value as text: "number", "string", "boolean", "object", "function" or "undefined".',
    examples: [js('console.log(typeof 3);       // number\nconsole.log(typeof "a");     // string\nconsole.log(typeof [1, 2]);  // object')],
    analogy: 'Like reading the label on a package to see what kind of thing is inside.',
    seen: { js: /\btypeof\b/, py: /\b(type|isinstance)\(/ },
  },
  {
    id: 'truthy-falsy',
    title: 'Truthy and falsy',
    aliases: ['truthy', 'falsy', 'falsey', 'truthiness', 'truthy and falsy'],
    meaning: 'In a condition, some values count as false (0, "", null, undefined, NaN; in Python also None and empty lists) and everything else counts as true.',
    examples: [js('const name = "";\nif (name) console.log("has a name");\nelse console.log("empty"); // empty'), py('items = []\nif items:\n    print("has items")\nelse:\n    print("empty")  # empty')],
    analogy: 'Like a bouncer who lets in anyone who shows up with something: an empty hand counts as "no".',
    seen: { js: /\b(if|while)\s*\(\s*!?[\w$.]+\s*\)/, py: /^\s*(if|while|elif)\s+(not\s+)?[\w.]+\s*:/ },
  },
  // ---- operators ----
  {
    id: 'equality',
    title: '=== vs ==',
    aliases: ['===', 'triple equals', 'strict equality', 'double equals', '== vs ===', '=== vs ==', 'equality', 'loose equality'],
    symbols: ['===', '!=='],
    meaning: '=== checks that two values are the same value and the same type; == converts types first, so "5" == 5 is true but "5" === 5 is false.',
    examples: [js('console.log("5" == 5);   // true\nconsole.log("5" === 5);  // false\nconsole.log(5 === 5);    // true')],
    analogy: '== asks "do these look alike?"; === asks "are these exactly the same thing?"',
    seen: { js: /===|!==|==|!=/, py: /==|!=/, c: /==|!=/, java: /==|!=/ },
  },
  {
    id: 'assignment',
    title: 'Assignment (=)',
    aliases: ['assignment', 'assign', 'assigning', 'single equals', 'equals sign'],
    symbols: ['='],
    meaning: '= stores the value on the right in the variable on the left. It is not a question; == and === compare.',
    examples: [js('let x = 5;     // store 5 in x\nx = x + 1;     // now 6\nconsole.log(x === 6); // true'), py('x = 5\nx = x + 1\nprint(x == 6)  # True')],
    analogy: 'Like writing a new number on a whiteboard: the old one is wiped off.',
    seen: { js: /[^=!<>]=[^=>]/, py: /[^=!<>]=[^=]/, c: /[^=!<>]=[^=]/, java: /[^=!<>]=[^=]/ },
  },
  {
    id: 'modulo',
    title: 'Modulo (%)',
    aliases: ['modulo', 'modulus', 'mod', 'remainder', 'percent sign'],
    symbols: ['%', '%='],
    meaning: '% gives the remainder after dividing. 7 % 2 is 1, so % 2 tells odd (1) from even (0).',
    examples: [js('console.log(7 % 2);  // 1: odd\nconsole.log(8 % 2);  // 0: even\nconsole.log(10 % 3); // 1'), py('print(7 % 2)   # 1\nprint(8 % 2)   # 0\nprint(10 % 3)  # 1')],
    analogy: 'Like sharing 7 sweets between 2 friends: each gets 3, and 1 is left over.',
    seen: { js: /[^%]%[^%]/, py: /[^%"']%[^%]/, c: /\w\s*%\s*\w/, java: /\w\s*%\s*\w/ },
  },
  {
    id: 'increment',
    title: 'Increment and decrement (++ / --)',
    aliases: ['increment', 'decrement', 'plus plus', 'minus minus', 'incrementing'],
    symbols: ['++', '--'],
    meaning: 'x++ adds 1 to x and x-- takes 1 away. Python has no ++: it writes x += 1.',
    examples: [js('let count = 0;\ncount++;\ncount++;\nconsole.log(count); // 2'), py('count = 0\ncount += 1\ncount += 1\nprint(count)  # 2')],
    analogy: 'Like a tally counter at a door: click, one more person.',
    seen: { js: /\+\+|--/, py: /\+=\s*1\b|-=\s*1\b/, c: /\+\+|--/, java: /\+\+|--/ },
  },
  {
    id: 'compound-assignment',
    title: 'Compound assignment (+=, -=, *=)',
    aliases: ['compound assignment', 'plus equals', 'add and assign', 'shorthand assignment'],
    symbols: ['+=', '-=', '*=', '/=', '**='],
    meaning: 'total += 5 is short for total = total + 5; -= , *= and /= work the same way.',
    examples: [js('let total = 10;\ntotal += 5;  // 15\ntotal *= 2;  // 30\nconsole.log(total);'), py('total = 10\ntotal += 5\ntotal *= 2\nprint(total)  # 30')],
    analogy: 'Like adding coins to a jar: you do not empty it, you add to what is there.',
    seen: { js: /[+\-*/%]=/, py: /[+\-*/%]=/, c: /[+\-*/%]=/, java: /[+\-*/%]=/ },
  },
  {
    id: 'logical-operators',
    title: 'Logical operators (&&, ||, !)',
    aliases: ['logical operators', 'logical operator', 'and operator', 'or operator', 'not operator', 'and or not', 'boolean operators'],
    symbols: ['&&', '||', '!'],
    meaning: '&& (and) is true only when both sides are true; || (or) is true when at least one side is; ! (not) flips true and false. Python writes and, or, not.',
    examples: [js('const age = 20, ticket = true;\nconsole.log(age >= 18 && ticket); // true\nconsole.log(!ticket);             // false'), py('age, ticket = 20, True\nprint(age >= 18 and ticket)  # True\nprint(not ticket)            # False')],
    analogy: 'Like a door with two locks: "and" needs both keys, "or" opens with either key.',
    seen: { js: /&&|\|\||!(?!=)/, py: /\b(and|or|not)\b/, c: /&&|\|\||!(?!=)/, java: /&&|\|\||!(?!=)/ },
  },
  {
    id: 'short-circuit',
    title: 'Short-circuit evaluation',
    aliases: ['short circuit', 'short-circuit', 'short circuiting', 'short-circuiting'],
    meaning: 'With && and ||, the right side is not even looked at when the left side already decides the answer.',
    examples: [js('const user = null;\n// user.name is never read, so no error:\nconsole.log(user && user.name); // null'), py('user = None\nprint(user and user.name)  # None: user.name is never read')],
    analogy: 'Like a guard who stops checking your bag once your ticket is already wrong.',
    seen: { js: /&&|\|\|/, py: /\b(and|or)\b/, c: /&&|\|\|/, java: /&&|\|\|/ },
  },
  {
    id: 'ternary',
    title: 'Ternary operator (? :)',
    aliases: ['ternary', 'ternary operator', 'conditional operator', 'conditional expression', 'inline if'],
    symbols: ['?'],
    meaning: 'condition ? a : b gives a when the condition is true and b when it is false. Python writes a if condition else b.',
    examples: [js('const age = 20;\nconst label = age >= 18 ? "adult" : "child";\nconsole.log(label); // adult'), py('age = 20\nlabel = "adult" if age >= 18 else "child"\nprint(label)  # adult')],
    analogy: 'Like a fork in a path with a sign: yes goes left, no goes right.',
    seen: { js: /\?[^.?]*:/, py: /\bif\b.*\belse\b/, c: /\?[^:]*:/, java: /\?[^:]*:/ },
  },
  {
    id: 'nullish',
    title: 'Nullish coalescing (??)',
    aliases: ['nullish coalescing', 'nullish', 'double question mark', 'coalescing'],
    symbols: ['??'],
    meaning: 'a ?? b gives a, unless a is null or undefined; then it gives b. Unlike ||, it keeps 0 and "".',
    examples: [js('const count = 0;\nconsole.log(count ?? 10); // 0\nconsole.log(count || 10); // 10\nconsole.log(null ?? 10);  // 10')],
    analogy: 'Like a backup singer who only sings when the main singer is missing, not when they sing quietly.',
    seen: { js: /\?\?/ },
  },
  {
    id: 'optional-chaining',
    title: 'Optional chaining (?.)',
    aliases: ['optional chaining', 'optional chain', 'question mark dot'],
    symbols: ['?.'],
    meaning: 'a?.b reads b only if a is not null or undefined; otherwise it gives undefined instead of an error.',
    examples: [js('const user = null;\nconsole.log(user?.name); // undefined (no error)\nconst pet = { name: "Rex" };\nconsole.log(pet?.name);  // Rex')],
    analogy: 'Like knocking before you open a door: if nobody is home, you just leave.',
    seen: { js: /\?\./ },
  },
  {
    id: 'exponent',
    title: 'Power (**)',
    aliases: ['exponent', 'exponentiation', 'power', 'to the power of', 'double star'],
    symbols: ['**'],
    meaning: 'a ** b is a to the power of b: 2 ** 3 is 2 × 2 × 2 = 8.',
    examples: [js('console.log(2 ** 3);  // 8\nconsole.log(5 ** 2);  // 25'), py('print(2 ** 3)  # 8\nprint(5 ** 2)  # 25')],
    analogy: 'Like folding paper: each fold doubles the layers, so 3 folds give 2 ** 3 = 8.',
    seen: { js: /\*\*/, py: /\*\*(?!\w*\))/ },
  },
  {
    id: 'floor-division',
    title: 'Floor division (//)',
    aliases: ['floor division', 'integer division', 'whole number division', 'double slash'],
    meaning: 'In Python, a // b divides and rounds down to a whole number: 7 // 2 is 3. In C, C++ and Java, / between two whole numbers does the same.',
    examples: [py('print(7 // 2)   # 3\nprint(7 / 2)    # 3.5\nprint(-7 // 2)  # -4')],
    analogy: 'Like packing eggs in boxes of 2: 7 eggs fill 3 whole boxes.',
    seen: { py: /\/\//, c: /\w\s*\/\s*\w/, java: /\w\s*\/\s*\w/ },
  },
  // ---- control flow ----
  {
    id: 'if-else',
    title: 'if / else',
    aliases: ['if statement', 'if else', 'if/else', 'else if', 'elif', 'conditional', 'conditionals', 'condition', 'conditions', 'if'],
    generic: true,
    meaning: 'if runs its block only when its condition is true; else if (elif) tries another condition; else runs when none were true.',
    examples: [js('const n = 7;\nif (n % 2 === 0) console.log("even");\nelse if (n > 5) console.log("big and odd");\nelse console.log("small and odd");'), py('n = 7\nif n % 2 == 0:\n    print("even")\nelif n > 5:\n    print("big and odd")')],
    analogy: 'Like a guard checking a guest list: only if your name is on it do you go in.',
    seen: { js: /\b(if|else)\b/, py: /^\s*(if|elif|else)\b/, c: /\b(if|else)\b/, java: /\b(if|else)\b/ },
  },
  {
    id: 'switch',
    title: 'switch',
    aliases: ['switch', 'switch statement', 'switch case', 'case', 'match statement', 'match case'],
    meaning: 'switch compares one value with several cases and jumps to the matching one; break stops it falling into the next case. Python 3.10+ has match.',
    examples: [js('const day = 2;\nswitch (day) {\n  case 1: console.log("Mon"); break;\n  case 2: console.log("Tue"); break;\n}'), py('day = 2\nmatch day:\n    case 1: print("Mon")\n    case 2: print("Tue")')],
    analogy: 'Like a lift: press a floor number and it goes straight to that floor.',
    seen: { js: /\bswitch\s*\(/, py: /^\s*match\s/, c: /\bswitch\s*\(/, java: /\bswitch\s*\(/ },
  },
  {
    id: 'loop',
    title: 'Loop',
    aliases: ['loop', 'loops', 'looping', 'iteration', 'iterate', 'repeat'],
    generic: true,
    meaning: 'A loop runs the same block again and again: a for loop counts or walks through items, a while loop repeats while its condition is true.',
    examples: [js('for (let i = 1; i <= 3; i++) {\n  console.log(i); // 1, 2, 3\n}'), py('for i in range(1, 4):\n    print(i)  # 1, 2, 3')],
    analogy: 'Like running laps around a track: the same path, again and again, until you are done.',
    seen: { js: /\b(for|while)\s*\(|\bdo\s*\{/, py: /^\s*(for|while)\s/, c: /\b(for|while)\s*\(/, java: /\b(for|while)\s*\(/ },
  },
  {
    id: 'for-loop',
    title: 'for loop',
    aliases: ['for loop', 'for loops', 'for statement', 'counting loop', 'for i'],
    meaning: 'for (start; condition; step) sets a counter up, checks the condition before each round, and runs the step after each round. Python: for x in something.',
    examples: [js('let sum = 0;\nfor (let i = 1; i <= 4; i++) sum += i;\nconsole.log(sum); // 10'), py('total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)  # 10')],
    analogy: 'Like counting laps: each round adds one until the target is reached.',
    seen: { js: /\bfor\s*\(/, py: /^\s*for\s/, c: /\bfor\s*\(/, java: /\bfor\s*\(/ },
  },
  {
    id: 'while-loop',
    title: 'while loop',
    aliases: ['while loop', 'while', 'while loops'],
    meaning: 'while checks its condition, runs the block if it is true, and checks again; it stops the first time the condition is false.',
    examples: [js('let fuel = 3;\nwhile (fuel > 0) {\n  fuel--;\n}\nconsole.log(fuel); // 0'), py('fuel = 3\nwhile fuel > 0:\n    fuel -= 1\nprint(fuel)  # 0')],
    analogy: 'Like eating crisps while the bag is not empty: you check the bag before every handful.',
    seen: { js: /\bwhile\s*\(/, py: /^\s*while\s/, c: /\bwhile\s*\(/, java: /\bwhile\s*\(/ },
  },
  {
    id: 'do-while',
    title: 'do...while',
    aliases: ['do while', 'do...while', 'do-while'],
    meaning: 'do { ... } while (condition) runs the block once first, then repeats it while the condition is true.',
    examples: [js('let n = 0;\ndo {\n  n++;\n} while (n < 3);\nconsole.log(n); // 3')],
    analogy: 'Like tasting a soup before deciding whether it needs more salt: you always taste once.',
    seen: { js: /\bdo\s*\{/, c: /\bdo\s*\{/, java: /\bdo\s*\{/ },
  },
  {
    id: 'for-of',
    title: 'for...of',
    aliases: ['for of', 'for...of', 'for-of', 'for each loop', 'for-each loop', 'range-for', 'enhanced for'],
    meaning: 'for (const x of list) walks through the items of a list (or the letters of a text), one per round.',
    examples: [js('const pets = ["cat", "dog"];\nfor (const p of pets) {\n  console.log(p); // cat, then dog\n}'), py('pets = ["cat", "dog"]\nfor p in pets:\n    print(p)')],
    analogy: 'Like a teacher handing back papers one by one along a row.',
    seen: { js: /\bfor\s*\(\s*(const|let|var)\s+[\w$[\]{},\s]+\s+of\s/, py: /^\s*for\s+\w+(\s*,\s*\w+)*\s+in\s/, c: /\bfor\s*\([^;]*:[^:]/, java: /\bfor\s*\([^;]*:/ },
  },
  {
    id: 'for-in',
    title: 'for...in',
    aliases: ['for in', 'for...in', 'for-in'],
    meaning: "In JavaScript, for (const key in obj) walks through an object's keys (names). For lists, use for...of. Python's for x in ... walks items.",
    examples: [js('const ages = { ana: 12, bo: 9 };\nfor (const name in ages) {\n  console.log(name, ages[name]);\n}')],
    analogy: 'Like reading the labels on a row of drawers, one label at a time.',
    seen: { js: /\bfor\s*\(\s*(const|let|var)\s+\w+\s+in\s/, py: /^\s*for\s+\w+\s+in\s/ },
  },
  {
    id: 'break-continue',
    title: 'break and continue',
    aliases: ['break', 'continue', 'break and continue', 'break statement', 'continue statement'],
    meaning: 'break leaves the loop at once; continue skips the rest of this round and goes on to the next one.',
    examples: [js('for (let i = 1; i <= 5; i++) {\n  if (i === 2) continue; // skip 2\n  if (i === 4) break;    // stop at 4\n  console.log(i);        // 1, 3\n}'), py('for i in range(1, 6):\n    if i == 2: continue\n    if i == 4: break\n    print(i)  # 1, 3')],
    analogy: 'break is leaving the queue; continue is letting the next person go first this time.',
    seen: { js: /\b(break|continue)\s*;?/, py: /^\s*(break|continue)\b/, c: /\b(break|continue)\s*;/, java: /\b(break|continue)\s*;/ },
  },
  {
    id: 'infinite-loop',
    title: 'Infinite loop',
    aliases: ['infinite loop', 'endless loop', 'loop never ends', 'loop forever'],
    meaning: 'A loop whose condition never becomes false, so it never stops. StepViz stops programs after 2,000 steps or 5 seconds.',
    examples: [js('let i = 0;\nwhile (i < 3) {\n  // forgot i++: i stays 0 for ever\n}', false)],
    analogy: 'Like a dog chasing its own tail: round and round with no finish line.',
    seen: { js: /\bwhile\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/, py: /^\s*while\s+True\s*:/ },
  },
  {
    id: 'off-by-one',
    title: 'Off-by-one error',
    aliases: ['off by one', 'off-by-one', 'off by one error'],
    meaning: 'A loop that runs one time too many or too few, often from < vs <= or forgetting that positions start at 0.',
    examples: [js('const a = [10, 20, 30];\n// i <= a.length would read a[3], which is undefined\nfor (let i = 0; i < a.length; i++) console.log(a[i]);')],
    analogy: 'Like a fence with 10 sections: it needs 11 posts, not 10.',
    seen: { js: /<=?\s*[\w$.]+\.length/, py: /range\(.*len\(/, c: /<=?\s*\w+(\.size\(\))?/, java: /<=?\s*\w+\.(length|size\(\))/ },
  },
  // ---- functions ----
  {
    id: 'function',
    title: 'Function',
    aliases: ['function', 'functions', 'method', 'methods', 'def', 'procedure', 'subroutine'],
    generic: true,
    meaning: 'A named block of code you can run (call) whenever you need it, with values passed in and a value given back.',
    examples: [js('function double(n) {\n  return n * 2;\n}\nconsole.log(double(4)); // 8'), py('def double(n):\n    return n * 2\n\nprint(double(4))  # 8')],
    analogy: 'Like a recipe card: write it once, cook it whenever you like with different ingredients.',
    seen: { js: /\bfunction\b|=>/, py: /^\s*def\s/, c: /^\s*[\w:<>*&]+\s+\w+\s*\([^;]*\)\s*\{?\s*$/, java: /\b(static|public|private)\b.*\w+\s*\([^;]*\)\s*\{?/ },
  },
  {
    id: 'parameters',
    title: 'Parameters and arguments',
    aliases: ['parameter', 'parameters', 'argument', 'arguments', 'param', 'params', 'args', 'parameter vs argument', 'argument vs parameter'],
    meaning: 'Parameters are the names in a function header; arguments are the real values passed in when it is called.',
    examples: [js('// name is a parameter; "Ana" is the argument\nfunction greet(name) { return "Hi " + name; }\nconsole.log(greet("Ana")); // Hi Ana'), py('def greet(name):  # name is a parameter\n    return "Hi " + name\nprint(greet("Ana"))  # Hi Ana ("Ana" is the argument)')],
    analogy: 'Like blanks on a form (parameters) and what you write in them (arguments).',
    seen: { js: /\bfunction\s*[\w$]*\s*\([^)]+\)|\([^)]+\)\s*=>/, py: /^\s*def\s+\w+\([^)]+\)/, c: /\w+\s*\([^)]+\)\s*\{?\s*$/, java: /\w+\s*\([^)]+\)\s*\{/ },
  },
  {
    id: 'default-parameters',
    title: 'Default parameters',
    aliases: ['default parameter', 'default parameters', 'default argument', 'default arguments', 'default value'],
    meaning: 'A parameter can have a value to use when the caller leaves it out: function greet(name = "friend").',
    examples: [js('function greet(name = "friend") {\n  return "Hi " + name;\n}\nconsole.log(greet()); // Hi friend'), py('def greet(name="friend"):\n    return "Hi " + name\nprint(greet())  # Hi friend')],
    analogy: 'Like a coffee order that comes with milk unless you say otherwise.',
    seen: { js: /\(([^)]*\b\w+\s*=[^=>][^)]*)\)\s*(=>|\{)/, py: /^\s*def\s+\w+\([^)]*\w+\s*=/ },
  },
  {
    id: 'return',
    title: 'return',
    aliases: ['return', 'returns', 'return value', 'return statement', 'returning'],
    meaning: 'return ends the function and hands a value back to the line that called it.',
    examples: [js('function square(x) {\n  return x * x;\n}\nconst s = square(4); // s is 16'), py('def square(x):\n    return x * x\n\ns = square(4)  # 16')],
    analogy: 'Like a waiter bringing your order back to the table once the kitchen is done.',
    seen: { js: /\breturn\b/, py: /^\s*return\b/, c: /\breturn\b/, java: /\breturn\b/ },
  },
  {
    id: 'arrow-function',
    title: 'Arrow function (=>)',
    aliases: ['arrow function', 'arrow functions', 'fat arrow', 'arrow'],
    symbols: ['=>'],
    meaning: '(x) => x * 2 is a short way to write a function. With no { } it gives back the value after the arrow.',
    examples: [js('const double = (n) => n * 2;\nconsole.log(double(5)); // 10\nconst add = (a, b) => { return a + b; };')],
    analogy: 'Like a sticky note with a quick rule on it instead of a full recipe card.',
    seen: { js: /=>/ },
  },
  {
    id: 'lambda',
    title: 'Lambda (Python)',
    aliases: ['lambda', 'lambdas', 'lambda function', 'anonymous function', 'anonymous functions'],
    meaning: 'lambda x: x * 2 is a small function without a name, written in one line. JavaScript writes (x) => x * 2.',
    examples: [py('double = lambda n: n * 2\nprint(double(5))  # 10\nprint(sorted(["bb", "a"], key=lambda s: len(s)))')],
    analogy: 'Like a quick note passed in class instead of a full letter.',
    seen: { py: /\blambda\b/, js: /=>|function\s*\(/, java: /->/, c: /\[[^\]]*\]\s*\(/ },
  },
  {
    id: 'callback',
    title: 'Callback',
    aliases: ['callback', 'callbacks', 'callback function', 'higher order function', 'higher-order function'],
    meaning: 'A function you pass to another function, which calls it for you later (for each item, or when something finishes).',
    examples: [js('function twice(action) {\n  action();\n  action();\n}\ntwice(() => console.log("hi")); // hi, hi'), py('def twice(action):\n    action()\n    action()\ntwice(lambda: print("hi"))')],
    analogy: 'Like leaving your phone number so the shop can call you back when your order is ready.',
    seen: { js: /\.(forEach|map|filter|reduce|sort|find|some|every)\(|=>/, py: /\b(key=|map\(|filter\(|sorted\()/ },
  },
  {
    id: 'closure',
    title: 'Closure',
    aliases: ['closure', 'closures'],
    meaning: 'A function made inside another function keeps the variables around it, even after the outer function has finished.',
    examples: [js('function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = makeCounter(); // next() gives 1, then 2'), py('def make_adder(n):\n    return lambda x: x + n  # remembers n\nadd5 = make_adder(5)\nprint(add5(2))  # 7')],
    analogy: 'Like a backpack: the inner function carries the variables it was born with wherever it goes.',
    seen: { js: /\breturn\s+(function\b|\(?[\w$,\s]*\)?\s*=>)/, py: /^\s+def\s/ },
  },
  {
    id: 'recursion',
    title: 'Recursion',
    aliases: ['recursion', 'recursive', 'recursive function', 'recursively', 'base case'],
    meaning: 'A function that calls itself on a smaller problem, until a base case it can answer straight away.',
    examples: [js('function fact(n) {\n  if (n <= 1) return 1;   // base case\n  return n * fact(n - 1); // smaller problem\n}\nconsole.log(fact(4)); // 24'), py('def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(4))  # 24')],
    analogy: 'Like Russian dolls: each doll opens to a smaller one, until the tiniest doll that does not open.',
  },
  {
    id: 'call-stack',
    title: 'Call stack',
    aliases: ['call stack', 'stack frame', 'frames', 'frame', 'stack overflow', 'stack trace'],
    meaning: 'The list of functions that are running right now: each call adds a frame on top, and a return removes it. StepViz shows it as the Call stack.',
    examples: [js('function a() { return b() + 1; }\nfunction b() { return 2; }\nconsole.log(a()); // 3 (while b runs, b sits on top of a)'), py('def a(): return b() + 1\ndef b(): return 2\nprint(a())  # 3')],
    analogy: 'Like a stack of plates: the newest call sits on top, and it is the first one taken off.',
  },
  // ---- lists and collections ----
  {
    id: 'array',
    title: 'Array (list)',
    aliases: ['array', 'arrays', 'list', 'lists', 'array vs list', 'list vs array', 'vector'],
    meaning: 'An ordered list of values in one variable. Each item has a position (index) starting at 0.',
    examples: [js('const nums = [4, 8, 15];\nconsole.log(nums[0]);      // 4\nnums.push(16);\nconsole.log(nums.length);  // 4'), py('nums = [4, 8, 15]\nprint(nums[0])    # 4\nnums.append(16)\nprint(len(nums))  # 4')],
    analogy: 'Like a row of numbered lockers: each locker holds one thing, and you find it by its number.',
    seen: { js: /\[[^\]]*\]/, py: /\[[^\]]*\]/, c: /\w+\s*\[[^\]]*\]|vector</, java: /\[\]|\w+\s*\[\w*\]|List</ },
  },
  {
    id: 'index',
    title: 'Index (position)',
    aliases: ['index', 'indexes', 'indices', 'indexing', 'zero based', 'zero-based', 'zero indexed', 'position'],
    meaning: 'The position of an item in a list or text. Counting starts at 0, so the last item is at length - 1.',
    examples: [js('const letters = ["a", "b", "c"];\nconsole.log(letters[0]);                  // a\nconsole.log(letters[letters.length - 1]); // c'), py('letters = ["a", "b", "c"]\nprint(letters[0])   # a\nprint(letters[-1])  # c (Python counts back from -1)')],
    analogy: 'Like floors in some countries: the ground floor is floor 0, the next one is floor 1.',
    seen: { js: /[\w$\])]\[[^\]]+\]/, py: /\w\[[^\]]+\]/, c: /\w\[[^\]]+\]/, java: /\w\[[^\]]+\]/ },
  },
  {
    id: 'two-pointers',
    title: 'Two pointers',
    aliases: ['two pointers', 'two pointer', 'two-pointer', 'two-pointers', 'left and right pointers'],
    meaning: 'Two index variables walk through the same list, often from both ends toward the middle, so the list is read in one pass.',
    examples: [js('const a = [1, 2, 3, 4];\nlet left = 0, right = a.length - 1;\nwhile (left < right) { left++; right--; }\nconsole.log(left, right); // 2 1'), py('a = [1, 2, 3, 4]\nleft, right = 0, len(a) - 1\nwhile left < right:\n    left += 1; right -= 1')],
    analogy: 'Like two people walking toward each other from both ends of a hallway until they meet.',
    seen: { js: /\b(left|lo|low|start|i)\s*<=?\s*(right|hi|high|end|j)\b/, py: /\b(left|lo|low|start|i)\s*<=?\s*(right|hi|high|end|j)\b/, c: /\b(left|lo|low|start|i)\s*<=?\s*(right|hi|high|end|j)\b/, java: /\b(left|lo|low|start|i)\s*<=?\s*(right|hi|high|end|j)\b/ },
  },
  {
    id: 'swap',
    title: 'Swapping two values',
    aliases: ['swap', 'swapping', 'swap values', 'temp variable', 'temporary variable'],
    meaning: 'Exchanging two values. With a temp variable: temp = a; a = b; b = temp. JavaScript can also write [a, b] = [b, a]; Python a, b = b, a.',
    examples: [js('let a = 1, b = 2;\n[a, b] = [b, a];\nconsole.log(a, b); // 2 1'), py('a, b = 1, 2\na, b = b, a\nprint(a, b)  # 2 1')],
    analogy: 'Like two people exchanging seats: one stands up first so the other can sit down.',
    seen: { js: /\[[^\]]+,[^\]]+\]\s*=\s*\[|\btemp\b|\btmp\b/, py: /^\s*[\w[\].]+\s*,\s*[\w[\].]+\s*=\s*[\w[\].]+\s*,/, c: /\bswap\(|\btemp\b|\btmp\b/, java: /\btemp\b|\btmp\b|Collections\.swap/ },
  },
  {
    id: 'slicing',
    title: 'Slicing',
    aliases: ['slice', 'slicing', 'slices', 'substring', 'sublist'],
    meaning: 'Taking part of a list or text: a[1:3] in Python, a.slice(1, 3) in JavaScript. The end position is not included.',
    examples: [js('const word = "hello";\nconsole.log(word.slice(1, 3)); // el\nconsole.log([1, 2, 3, 4].slice(2)); // [ 3, 4 ]'), py('word = "hello"\nprint(word[1:3])  # el\nprint(word[::-1])  # olleh')],
    analogy: 'Like cutting a few slices from a loaf: you say where to start and where to stop.',
    seen: { js: /\.(slice|substring|substr)\(/, py: /\[[^\]]*:[^\]]*\]/, c: /\.substr\(/, java: /\.substring\(/ },
  },
  {
    id: 'split-join',
    title: 'split and join',
    aliases: ['split', 'join', 'split and join', 'split join'],
    meaning: 'split cuts text into a list of pieces; join glues a list back into text. s.split("") gives single letters.',
    examples: [js('const parts = "a-b-c".split("-");\nconsole.log(parts);           // [ \'a\', \'b\', \'c\' ]\nconsole.log(parts.join("+")); // a+b+c'), py('parts = "a-b-c".split("-")\nprint(parts)            # [\'a\', \'b\', \'c\']\nprint("+".join(parts))  # a+b+c')],
    analogy: 'Like cutting a paper chain into links, and taping the links back together.',
    seen: { js: /\.(split|join)\(/, py: /\.(split|join)\(/, java: /\.split\(|String\.join\(/ },
  },
  {
    id: 'push-pop',
    title: 'push, pop and other list changes',
    aliases: ['push', 'pop', 'append', 'shift', 'unshift', 'splice', 'insert', 'remove item', 'add to list'],
    meaning: 'push (Python: append) adds to the end of a list; pop takes the last item off and gives it back; shift / unshift work at the front.',
    examples: [js('const stack = [1, 2];\nstack.push(3);           // [1, 2, 3]\nconst top = stack.pop(); // 3\nconsole.log(stack, top);'), py('stack = [1, 2]\nstack.append(3)\ntop = stack.pop()  # 3\nprint(stack, top)')],
    analogy: 'Like adding a book to the top of a pile and lifting the top one off again.',
    seen: { js: /\.(push|pop|shift|unshift|splice)\(/, py: /\.(append|pop|insert|remove|extend)\(/, c: /\.(push_back|pop_back|insert|erase)\(/, java: /\.(add|remove|push|pop)\(/ },
  },
  {
    id: 'map-method',
    title: 'map (on lists)',
    aliases: ['array map', '.map', 'map method', 'map function', 'list map'],
    meaning: 'list.map(fn) makes a new list by running fn on every item. The old list does not change.',
    examples: [js('const nums = [1, 2, 3];\nconst doubled = nums.map((n) => n * 2);\nconsole.log(doubled); // [ 2, 4, 6 ]'), py('nums = [1, 2, 3]\ndoubled = list(map(lambda n: n * 2, nums))\nprint(doubled)  # [2, 4, 6]')],
    analogy: 'Like a photo filter applied to every picture in an album: you get a new album, the old one stays.',
    seen: { js: /\.map\(/, py: /\bmap\(/, java: /\.map\(/ },
  },
  {
    id: 'filter',
    title: 'filter',
    aliases: ['filter', 'filtering', 'array filter'],
    meaning: 'list.filter(fn) makes a new list with only the items for which fn gives true.',
    examples: [js('const nums = [1, 2, 3, 4];\nconst evens = nums.filter((n) => n % 2 === 0);\nconsole.log(evens); // [ 2, 4 ]'), py('nums = [1, 2, 3, 4]\nevens = [n for n in nums if n % 2 == 0]\nprint(evens)  # [2, 4]')],
    analogy: 'Like a sieve: the small stones fall through, the ones you want stay.',
    seen: { js: /\.filter\(/, py: /\bfilter\(|\bfor\b.*\bif\b/, java: /\.filter\(/ },
  },
  {
    id: 'reduce',
    title: 'reduce',
    aliases: ['reduce', 'fold', 'accumulate', 'accumulator'],
    meaning: 'list.reduce(fn, start) walks the list and keeps one running value, like a total.',
    examples: [js('const prices = [3, 5, 2];\nconst total = prices.reduce((sum, p) => sum + p, 0);\nconsole.log(total); // 10'), py('from functools import reduce\nprices = [3, 5, 2]\nprint(reduce(lambda s, p: s + p, prices, 0))  # 10')],
    analogy: 'Like a running total on a bill: each new amount is added to what is already there.',
    seen: { js: /\.reduce\(|\+=/, py: /\breduce\(|\+=/, c: /\baccumulate\(|\+=/, java: /\.reduce\(|\+=/ },
  },
  {
    id: 'foreach',
    title: 'forEach',
    aliases: ['foreach', 'for each', 'array foreach'],
    meaning: 'list.forEach(fn) runs fn once for each item. Unlike map, it gives nothing back.',
    examples: [js('const names = ["Ana", "Bo"];\nnames.forEach((n, i) => {\n  console.log(i, n); // 0 Ana, then 1 Bo\n});')],
    analogy: 'Like a teacher saying good morning to each pupil in turn.',
    seen: { js: /\.forEach\(/, java: /\.forEach\(/ },
  },
  {
    id: 'sort',
    title: 'Sorting',
    aliases: ['sort', 'sorting', 'sorted', 'sort a list', 'bubble sort', 'comparator'],
    meaning: "sort puts items in order. JavaScript's sort compares items as text unless you give a rule: nums.sort((a, b) => a - b).",
    examples: [js('const nums = [10, 9, 100];\nconsole.log([...nums].sort());               // [ 10, 100, 9 ] (as text)\nconsole.log(nums.sort((a, b) => a - b));     // [ 9, 10, 100 ]'), py('nums = [10, 9, 100]\nprint(sorted(nums))  # [9, 10, 100]\nnums.sort(reverse=True)')],
    analogy: 'Like lining pupils up by height: compare two at a time and swap when they are in the wrong order.',
    seen: { js: /\.sort\(|\btoSorted\(/, py: /\b(sorted\(|\.sort\()/, c: /\bsort\(/, java: /\.sort\(|Arrays\.sort|Collections\.sort/ },
  },
  {
    id: 'list-comprehension',
    title: 'List comprehension (Python)',
    aliases: ['list comprehension', 'list comprehensions', 'comprehension', 'comprehensions', 'dict comprehension'],
    meaning: '[expression for item in list if condition] builds a new list in one line.',
    examples: [py('nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums if n % 2 == 0]\nprint(squares)  # [4, 16]')],
    analogy: 'Like a recipe in one sentence: "take every even number and square it".',
    seen: { py: /\[[^\]]*\bfor\b[^\]]*\bin\b[^\]]*\]|\{[^}]*\bfor\b[^}]*\bin\b[^}]*\}/ },
  },
  {
    id: 'tuple',
    title: 'Tuple (Python)',
    aliases: ['tuple', 'tuples'],
    meaning: 'A list that cannot change, written with round brackets: (3, 4). Often used to give back several values.',
    examples: [py('point = (3, 4)\nx, y = point   # unpacking\nprint(x + y)   # 7')],
    analogy: 'Like a sealed packet of two batteries: you use them together and cannot swap one out.',
    seen: { py: /\(\s*[^()]+,\s*[^()]*\)|^\s*\w+\s*,\s*\w+\s*=/ },
  },
  {
    id: 'dictionary',
    title: 'Dictionary / Map',
    aliases: ['dictionary', 'dictionaries', 'dict', 'dicts', 'hash map', 'hashmap', 'map object', 'key value', 'key-value', 'associative array', 'object vs map'],
    meaning: 'A collection of key → value pairs: you look a value up by its key instead of by position. Python dict, JavaScript Map or plain object.',
    examples: [js('const ages = new Map();\nages.set("Ana", 12);\nconsole.log(ages.get("Ana")); // 12\nconsole.log(ages.has("Bo"));  // false'), py('ages = {"Ana": 12}\nages["Bo"] = 9\nprint(ages["Ana"])   # 12\nprint("Cy" in ages)  # False')],
    analogy: 'Like a phone book: you find the number by looking up the name.',
    seen: { js: /\bnew Map\(|\.(get|set|has)\(|\{\s*[\w"']+\s*:/, py: /\{[^}]*:[^}]*\}|\bdict\(|\.(items|keys|values|get)\(/, c: /\b(unordered_)?map</, java: /\bMap<|HashMap|TreeMap/ },
  },
  {
    id: 'set',
    title: 'Set',
    aliases: ['set', 'sets', 'hash set', 'hashset', 'unique values', 'duplicates'],
    meaning: 'A collection that holds each value only once, and can tell quickly whether a value is in it.',
    examples: [js('const seen = new Set([1, 2, 2, 3]);\nconsole.log(seen.size);     // 3\nconsole.log(seen.has(2));   // true'), py('seen = {1, 2, 2, 3}\nprint(len(seen))  # 3\nprint(2 in seen)  # True')],
    analogy: 'Like a guest list: writing a name twice does not add a second guest.',
    seen: { js: /\bnew Set\(/, py: /\bset\(|\{[^:}]+\}/, c: /\b(unordered_)?set</, java: /\bSet<|HashSet|TreeSet/ },
  },
  {
    id: 'stack-queue',
    title: 'Stack and queue',
    aliases: ['stack', 'stacks', 'queue', 'queues', 'lifo', 'fifo', 'deque'],
    meaning: 'A stack takes things off the top (last in, first out); a queue takes them from the front (first in, first out).',
    examples: [js('const stack = [1, 2, 3];\nconsole.log(stack.pop());   // 3 (last in)\nconst queue = [1, 2, 3];\nconsole.log(queue.shift()); // 1 (first in)'), py('from collections import deque\nq = deque([1, 2, 3])\nprint(q.popleft())  # 1\nprint([1, 2, 3].pop())  # 3')],
    analogy: 'A stack is a pile of plates; a queue is the line at a bus stop.',
    seen: { js: /\.(pop|shift)\(\)/, py: /\bdeque\(|\.(pop|popleft)\(/, c: /\b(stack|queue|deque|priority_queue)</, java: /\b(Stack|Queue|Deque|ArrayDeque|PriorityQueue)\b/ },
  },
  // ---- text ----
  {
    id: 'template-literal',
    title: 'Template literal',
    aliases: ['template literal', 'template literals', 'template string', 'template strings', 'backtick', 'backticks', 'string interpolation', 'interpolation'],
    symbols: ['${', '`'],
    meaning: 'Text in backticks can hold values: `Hi ${name}` puts the value of name into the text.',
    examples: [js('const name = "Ana";\nconst age = 12;\nconsole.log(`${name} is ${age}`); // Ana is 12')],
    analogy: 'Like a form letter with blanks that get filled in with each person\'s details.',
    seen: { js: /`[^`]*\$\{/ },
  },
  {
    id: 'f-string',
    title: 'f-string (Python)',
    aliases: ['f-string', 'f string', 'fstring', 'f-strings', 'formatted string', 'string formatting', 'format string', 'printf'],
    meaning: 'f"Hi {name}" puts the value of name into the text; {x:.2f} shows x with 2 decimals.',
    examples: [py('name = "Ana"\nprice = 3.5\nprint(f"{name} pays {price:.2f}")  # Ana pays 3.50')],
    analogy: 'Like a form letter with blanks that get filled in with each person\'s details.',
    seen: { py: /\bf["']/, c: /\bprintf\(/, java: /\.printf\(|String\.format\(/ },
  },
  {
    id: 'regex',
    title: 'Regular expression (regex)',
    aliases: ['regex', 'regexes', 'regexp', 'regular expression', 'regular expressions', 'pattern matching'],
    meaning: 'A pattern that describes text: /[a-zA-Z]/ means "one letter, small or capital". pattern.test(text) gives true when the text contains a match.',
    examples: [js('const letter = /[a-zA-Z]/;\nconsole.log(letter.test("a")); // true\nconsole.log(letter.test("@")); // false'), py('import re\nprint(bool(re.search(r"[a-zA-Z]", "a")))  # True\nprint(bool(re.search(r"[a-zA-Z]", "@")))  # False')],
    analogy: 'Like a stencil: you hold it over the text and see whether anything fits the shape.',
    seen: { js: /(^|[=(,:!&|?{}\s])\/(?![/*])(?:\\.|\[[^\]]*\]|[^/\n\\])+\/[gimsuy]*|\bRegExp\(/, py: /\bre\.\w+\(/, java: /\.matches\(|Pattern\./, c: /\bregex\b/ },
  },
  {
    id: 'char',
    title: 'Character',
    aliases: ['character', 'characters', 'char', 'chars', 'letter', 'letters'],
    meaning: 'One letter, digit or symbol of a text. In JavaScript and Python it is a text of length 1; C, C++ and Java have a char type.',
    examples: [js('const word = "cat";\nconsole.log(word[1]);           // a\nconsole.log(word.charCodeAt(0)); // 99'), py('word = "cat"\nprint(word[1])     # a\nprint(ord("c"))    # 99')],
    analogy: 'Like one tile in a word game: each tile shows a single letter.',
    seen: { js: /\.(charAt|charCodeAt)\(|\[\w+\]/, py: /\bord\(|\bchr\(/, c: /\bchar\b/, java: /\bchar\b|\.charAt\(/ },
  },
  // ---- objects and classes ----
  {
    id: 'object',
    title: 'Object',
    aliases: ['object', 'objects', 'object literal', 'properties', 'property', 'key', 'keys'],
    generic: true,
    meaning: 'A group of named values (properties) in one variable: { name: "Rex", age: 3 }. Read one with dog.name.',
    examples: [js('const dog = { name: "Rex", age: 3 };\nconsole.log(dog.name); // Rex\ndog.age = 4;\nconsole.log(dog);      // { name: \'Rex\', age: 4 }')],
    analogy: 'Like an ID card: one card with several labelled facts about one thing.',
    seen: { js: /\{\s*[\w$"']+\s*:|\.\w+\s*=/, py: /\bself\.\w+/, java: /\bnew\s+\w+\(/, c: /\bstruct\b|\.\w+\s*=/ },
  },
  {
    id: 'class',
    title: 'Class',
    aliases: ['class', 'classes', 'blueprint', 'instance', 'instances', 'oop', 'object oriented', 'object-oriented'],
    meaning: 'A blueprint for making objects: it lists the data each object has and the methods it can run. new Dog() makes one.',
    examples: [js('class Dog {\n  constructor(name) { this.name = name; }\n  bark() { return this.name + " says woof"; }\n}\nconsole.log(new Dog("Rex").bark());'), py('class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self): return self.name + " says woof"')],
    analogy: 'Like a cookie cutter: one shape, and you can press out as many cookies as you like.',
    seen: { js: /\bclass\s/, py: /^\s*class\s/, c: /\b(class|struct)\s+\w+/, java: /\bclass\s/ },
  },
  {
    id: 'constructor',
    title: 'Constructor',
    aliases: ['constructor', 'constructors', '__init__', 'init method', 'initializer'],
    meaning: 'The method that runs when a new object is made, to give it its first values. Python calls it __init__.',
    examples: [js('class Point {\n  constructor(x, y) { this.x = x; this.y = y; }\n}\nconst p = new Point(1, 2);\nconsole.log(p.x); // 1'), py('class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\np = Point(1, 2)\nprint(p.x)  # 1')],
    analogy: 'Like filling in a new passport: name and photo go in the moment it is made.',
    seen: { js: /\bconstructor\s*\(|\bnew\s+\w+/, py: /\bdef __init__\(/, c: /(\w+)::\1\(|\bnew\s+\w+/, java: /\bnew\s+\w+\(/ },
  },
  {
    id: 'this',
    title: 'this (JavaScript)',
    aliases: ['this keyword', 'keyword this', '`this`', '"this"', "'this'", 'this in javascript', 'this in js', 'the this keyword'],
    meaning: 'Inside a method, this is the object the method was called on: in rex.bark(), this is rex.',
    examples: [js('const rex = {\n  name: "Rex",\n  bark() { return this.name + " says woof"; },\n};\nconsole.log(rex.bark()); // Rex says woof')],
    analogy: 'Like the word "me": it means whoever is speaking at that moment.',
    seen: { js: /\bthis\b/, java: /\bthis\b/, c: /\bthis\b/ },
  },
  {
    id: 'self',
    title: 'self (Python)',
    aliases: ['self', 'self keyword', 'self parameter'],
    meaning: "self is a method's first parameter: the object the method was called on. In rex.bark(), self is rex.",
    examples: [py('class Dog:\n    def __init__(self, name):\n        self.name = name\nprint(Dog("Rex").name)  # Rex')],
    analogy: 'Like the word "me": it means whoever is speaking at that moment.',
    seen: { py: /\bself\b/ },
  },
  {
    id: 'inheritance',
    title: 'Inheritance',
    aliases: ['inheritance', 'inherit', 'inherits', 'extends', 'subclass', 'superclass', 'super', 'parent class', 'child class', 'override', 'overriding'],
    meaning: 'A class can be built on another: it gets all of the other class\'s data and methods, and can add or change some.',
    examples: [js('class Animal { speak() { return "..."; } }\nclass Dog extends Animal {\n  speak() { return "woof"; } // overrides\n}\nconsole.log(new Dog().speak()); // woof'), py('class Animal:\n    def speak(self): return "..."\nclass Dog(Animal):\n    def speak(self): return "woof"')],
    analogy: 'Like a new phone model: it keeps everything the old one did and adds a few new features.',
    seen: { js: /\bextends\b|\bsuper\b/, py: /^\s*class\s+\w+\(\w+\)|\bsuper\(\)/, c: /class\s+\w+\s*:\s*(public|private|protected)/, java: /\bextends\b|\bsuper\b/ },
  },
  {
    id: 'reference-value',
    title: 'Value vs reference',
    aliases: ['reference', 'references', 'by reference', 'by value', 'pass by reference', 'pass by value', 'value vs reference', 'reference vs value', 'copy', 'shallow copy', 'deep copy', 'aliasing'],
    meaning: 'Numbers and text are copied when you assign them; lists and objects are shared: two variables can point at the same list, so a change through one shows in both.',
    examples: [js('const a = [1, 2];\nconst b = a;        // same list, not a copy\nb.push(3);\nconsole.log(a);      // [ 1, 2, 3 ]'), py('a = [1, 2]\nb = a        # same list\nb.append(3)\nprint(a)     # [1, 2, 3]')],
    analogy: 'Like two people with keys to the same flat: if one moves the sofa, the other sees it moved.',
    seen: { js: /=\s*[\w$]+\s*;?\s*$/, c: /&\s*\w+|\w+&\s/, java: /=\s*\w+\s*;/ },
  },
  {
    id: 'mutability',
    title: 'Mutable and immutable',
    aliases: ['mutable', 'immutable', 'mutability', 'immutability', 'mutation', 'mutate', 'in place', 'in-place'],
    meaning: 'A mutable value can be changed in place (lists, objects, dicts); an immutable one cannot (numbers, text, tuples): "changing" it makes a new value.',
    examples: [js('const s = "cat";\nconst t = s.toUpperCase(); // a new text: s is still "cat"\nconst a = [1];\na.push(2);                 // the same list, changed'), py('s = "cat"\nt = s.upper()   # new text\na = [1]\na.append(2)     # same list, changed')],
    analogy: 'A whiteboard is mutable (wipe and rewrite); a printed page is immutable (you print a new one).',
  },
  {
    id: 'destructuring',
    title: 'Destructuring',
    aliases: ['destructuring', 'destructure', 'destructuring assignment', 'array destructuring', 'object destructuring', 'unpacking', 'unpack', 'tuple unpacking'],
    meaning: 'Taking values out of a list or object into variables in one line: const [a, b] = list; const { name } = obj. Python calls it unpacking: a, b = pair.',
    examples: [js('const [first, second] = [10, 20];\nconst { name } = { name: "Ana", age: 12 };\nconsole.log(first, second, name); // 10 20 Ana'), py('first, second = [10, 20]\nprint(first, second)  # 10 20')],
    analogy: 'Like unpacking a shopping bag straight onto labelled shelves.',
    seen: { js: /(\b(const|let|var)\s*[[{])|^\s*\[.*\]\s*=\s*[^=>]|\(\s*\{[\w$,\s]+\}\s*\)/, py: /^\s*[\w[\].]+\s*,\s*[\w[\].]+(\s*,\s*[\w[\].]+)*\s*=[^=]/ },
  },
  {
    id: 'spread-rest',
    title: 'Spread and rest (...)',
    aliases: ['spread', 'spread operator', 'rest', 'rest parameter', 'rest parameters', 'three dots', 'dot dot dot', 'ellipsis', 'args and kwargs', '*args', '**kwargs', 'kwargs'],
    symbols: ['...'],
    meaning: '...list spreads a list\'s items out (to copy or join lists); in a function header, ...nums gathers all the arguments into a list. Python uses *args.',
    examples: [js('const a = [1, 2];\nconst b = [...a, 3];        // [ 1, 2, 3 ]\nfunction sum(...nums) { return nums.reduce((s, n) => s + n, 0); }\nconsole.log(b, sum(1, 2, 3)); // [ 1, 2, 3 ] 6'), py('def total(*nums):\n    return sum(nums)\nprint(total(1, 2, 3))  # 6\nprint([*[1, 2], 3])    # [1, 2, 3]')],
    analogy: 'Spread is tipping a bag of marbles out on the table; rest is sweeping them all back into one bag.',
    seen: { js: /\.\.\.[\w$[({]/, py: /\*\*?\w+/ },
  },
  {
    id: 'json',
    title: 'JSON',
    aliases: ['json', 'json.stringify', 'json.parse', 'serialize', 'serialization'],
    meaning: 'JSON is a way to write data as text ({"name": "Ana"}) so it can be saved or sent; JSON.stringify makes the text, JSON.parse reads it back.',
    examples: [js('const text = JSON.stringify({ name: "Ana", age: 12 });\nconsole.log(text);                 // {"name":"Ana","age":12}\nconsole.log(JSON.parse(text).age); // 12'), py('import json\ntext = json.dumps({"name": "Ana"})\nprint(json.loads(text)["name"])  # Ana')],
    analogy: 'Like flat-packing furniture to post it, then building it again at the other end.',
    seen: { js: /\bJSON\./, py: /\bjson\./ },
  },
  // ---- errors and async ----
  {
    id: 'try-catch',
    title: 'try / catch (exceptions)',
    aliases: ['try catch', 'try/catch', 'try except', 'try/except', 'exception', 'exceptions', 'error handling', 'catch', 'except', 'finally'],
    meaning: 'Code in try runs normally; if it throws an error, the program jumps to catch (Python: except) instead of stopping. finally always runs.',
    examples: [js('try {\n  JSON.parse("not json");\n} catch (e) {\n  console.log("could not read it");\n}'), py('try:\n    n = int("abc")\nexcept ValueError:\n    print("not a number")')],
    analogy: 'Like a safety net under a tightrope walker: a fall is caught instead of ending the show.',
    seen: { js: /\b(try|catch|finally)\b/, py: /^\s*(try|except|finally)\b/, c: /\b(try|catch)\b/, java: /\b(try|catch|finally)\b/ },
  },
  {
    id: 'throw',
    title: 'throw / raise',
    aliases: ['throw', 'throws', 'raise', 'raises', 'throwing', 'raising', 'error', 'errors', 'throw error'],
    meaning: 'throw (Python: raise) stops the normal flow and sends an error up to the nearest catch; with none, the program stops.',
    examples: [js('function check(age) {\n  if (age < 0) throw new Error("age must be 0 or more");\n  return age;\n}'), py('def check(age):\n    if age < 0:\n        raise ValueError("age must be 0 or more")\n    return age')],
    analogy: 'Like pulling the alarm cord on a train: everything stops until someone deals with it.',
    seen: { js: /\bthrow\b/, py: /^\s*raise\b/, c: /\bthrow\b/, java: /\bthrow\b/ },
  },
  {
    id: 'promise',
    title: 'Promise',
    aliases: ['promise', 'promises', 'then', '.then', 'resolve', 'reject'],
    meaning: 'A Promise stands for a value that will arrive later (like a download). .then(fn) runs fn when it arrives.',
    examples: [js('const later = new Promise((resolve) => resolve(42));\nlater.then((value) => {\n  console.log(value); // 42, a moment later\n});', false)],
    analogy: 'Like a ticket at a bakery counter: you get the ticket now and the bread when your number is called.',
    seen: { js: /\bPromise\b|\.then\(|\bresolve\(/ },
  },
  {
    id: 'async-await',
    title: 'async / await',
    aliases: ['async', 'await', 'async await', 'async/await', 'asynchronous', 'asyncio', 'coroutine', 'coroutines'],
    meaning: 'An async function can await a Promise: it pauses there until the value arrives, without freezing the rest of the program.',
    examples: [js('async function load() {\n  const value = await Promise.resolve(42);\n  console.log(value); // 42\n}\nload();', false), py('import asyncio\nasync def load():\n    await asyncio.sleep(0)\n    return 42\nprint(asyncio.run(load()))', false)],
    analogy: 'Like putting the kettle on and reading while it boils: you come back when it clicks.',
    seen: { js: /\b(async|await)\b/, py: /\b(async|await)\b/ },
  },
  {
    id: 'event-loop',
    title: 'Event loop',
    aliases: ['event loop', 'settimeout', 'microtask', 'task queue', 'callback queue'],
    meaning: 'JavaScript runs one thing at a time; finished timers and Promises wait in a queue, and the event loop runs them when the current code is done.',
    examples: [js('console.log("first");\nsetTimeout(() => console.log("third"), 0);\nconsole.log("second");', false)],
    analogy: 'Like a single cashier: everyone queues, and the next customer is served only when the current one is done.',
    seen: { js: /\bsetTimeout\b|\bsetInterval\b|\bPromise\b|\bawait\b/ },
  },
  // ---- Python specifics ----
  {
    id: 'indentation',
    title: 'Indentation',
    aliases: ['indentation', 'indent', 'indented', 'indentation error', 'whitespace', 'spaces'],
    meaning: 'In Python, the spaces at the start of a line decide which block it belongs to; in other languages { } do that, and indentation only helps people read.',
    examples: [py('for i in range(2):\n    print("inside")  # indented: in the loop\nprint("after")        # not indented: after the loop')],
    analogy: 'Like bullet points in notes: a line moved in belongs under the point above it.',
    seen: { py: /^\s+\S/ },
  },
  {
    id: 'range',
    title: 'range (Python)',
    aliases: ['range', 'range function'],
    meaning: 'range(a, b) gives the whole numbers from a up to, but not including, b; range(n) starts at 0.',
    examples: [py('print(list(range(4)))        # [0, 1, 2, 3]\nprint(list(range(1, 4)))     # [1, 2, 3]\nprint(list(range(0, 10, 3))) # [0, 3, 6, 9]')],
    analogy: 'Like the numbers on a ruler from one mark up to (not including) another.',
    seen: { py: /\brange\(/ },
  },
  {
    id: 'len',
    title: 'Length (len / .length)',
    aliases: ['len', 'length', '.length', 'size', 'size()', 'how many items'],
    meaning: 'How many items a list has, or how many characters a text has: len(x) in Python, x.length in JavaScript, x.size() in C++ and Java lists.',
    examples: [js('console.log([7, 8, 9].length); // 3\nconsole.log("hello".length);   // 5'), py('print(len([7, 8, 9]))  # 3\nprint(len("hello"))    # 5')],
    analogy: 'Like counting the carriages of a train.',
    seen: { js: /\.length\b/, py: /\blen\(/, c: /\.(size|length)\(\)|\bstrlen\(/, java: /\.length\b|\.size\(\)/ },
  },
  {
    id: 'enumerate-zip',
    title: 'enumerate and zip (Python)',
    aliases: ['enumerate', 'zip', 'enumerate and zip'],
    meaning: 'enumerate(list) gives each item with its position; zip(a, b) pairs up items of two lists.',
    examples: [py('for i, name in enumerate(["Ana", "Bo"]):\n    print(i, name)          # 0 Ana, 1 Bo\nprint(list(zip([1, 2], ["a", "b"])))  # [(1, \'a\'), (2, \'b\')]')],
    analogy: 'enumerate is numbering seats; zip is pairing up dance partners from two lines.',
    seen: { py: /\b(enumerate|zip)\(/ },
  },
  {
    id: 'generator',
    title: 'Generator (yield)',
    aliases: ['generator', 'generators', 'yield', 'iterator', 'iterators', 'iterable', 'next()'],
    meaning: 'A function with yield hands out values one at a time and pauses between them, instead of building a whole list.',
    examples: [py('def count_up(n):\n    for i in range(n):\n        yield i\nprint(list(count_up(3)))  # [0, 1, 2]'), js('function* countUp(n) {\n  for (let i = 0; i < n; i++) yield i;\n}\nconsole.log([...countUp(3)]); // [ 0, 1, 2 ]', false)],
    analogy: 'Like a ticket machine: it prints the next number only when someone presses the button.',
    seen: { py: /\byield\b/, js: /\byield\b|function\s*\*/ },
  },
  {
    id: 'decorator',
    title: 'Decorator (Python)',
    aliases: ['decorator', 'decorators', '@decorator', 'at sign'],
    symbols: ['@'],
    meaning: 'A line like @cache above a function wraps the function in another one that adds behaviour (caching, timing, checks).',
    examples: [py('from functools import cache\n@cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)')],
    analogy: 'Like gift-wrapping a present: the present is the same, the wrapping adds something around it.',
    seen: { py: /^\s*@\w/, js: /^\s*@\w/, java: /^\s*@\w/ },
  },
  {
    id: 'module-import',
    title: 'Modules and import',
    aliases: ['import', 'imports', 'module', 'modules', 'export', 'package', 'packages', 'library', 'require', 'include', '#include'],
    meaning: 'import brings in code from another file or library so you can use it: import math, then math.sqrt(9).',
    examples: [py('import math\nprint(math.sqrt(9))  # 3.0\nfrom random import randint'), js('// import { readFile } from "node:fs"; (in a real project)\nconsole.log(Math.sqrt(9)); // 3: Math is built in', false)],
    analogy: 'Like borrowing a tool from a neighbour instead of building your own.',
    seen: { py: /^\s*(import|from)\s/, js: /^\s*(import|export)\s|\brequire\(/, c: /^\s*#include/, java: /^\s*import\s/ },
  },
  // ---- TypeScript ----
  {
    id: 'type-annotation',
    title: 'Type annotation (TypeScript)',
    aliases: ['type annotation', 'type annotations', 'typescript types', 'type checking', 'static typing', 'typed'],
    meaning: 'In TypeScript, let age: number = 12 says age must always hold a number; the compiler checks this before the code runs.',
    examples: [ts('let age: number = 12;\nfunction greet(name: string): string {\n  return "Hi " + name;\n}')],
    analogy: 'Like labels on recycling bins: only the right kind of thing is allowed in each.',
    seen: { js: /:\s*(number|string|boolean|void|any|unknown|never)\b|\w+\[\]\s*[=;,)]/ },
  },
  {
    id: 'interface',
    title: 'Interface (TypeScript and Java)',
    aliases: ['interface', 'interfaces', 'type alias', 'implements'],
    meaning: 'An interface describes the shape of an object: which properties it must have and their types. Java uses it for methods a class promises to have.',
    examples: [ts('interface Pet {\n  name: string;\n  age: number;\n}\nconst rex: Pet = { name: "Rex", age: 3 };')],
    analogy: 'Like a job description: anyone who has these skills can take the job.',
    seen: { js: /\b(interface|type)\s+\w+\s*[={]|\bimplements\b/, java: /\b(interface|implements)\b/ },
  },
  {
    id: 'generics',
    title: 'Generics',
    aliases: ['generic', 'generics', 'type parameter', 'type parameters', 'template', 'templates'],
    meaning: 'A function or class that works for any type, written with a type parameter: function first<T>(list: T[]): T.',
    examples: [ts('function first<T>(list: T[]): T {\n  return list[0];\n}\nconst n = first([1, 2]); // n is a number')],
    analogy: 'Like a box marked "any one kind of item": once you put shoes in, it is a shoe box.',
    seen: { js: /<\s*[A-Z]\w*(\s*(,|extends)[^>]*)?>\s*\(/, java: /<\w+>/, c: /\btemplate\s*</ },
  },
  {
    id: 'union-type',
    title: 'Union type (TypeScript)',
    aliases: ['union', 'union type', 'union types', 'or type'],
    meaning: 'string | number means "a string or a number". TypeScript then makes you check which one before using it.',
    examples: [ts('function show(id: string | number) {\n  return typeof id === "number" ? id.toFixed(0) : id.toUpperCase();\n}')],
    analogy: 'Like a ticket that is valid on either the bus or the tram.',
    seen: { js: /:\s*[\w[\]"']+\s*\|\s*[\w[\]"']+/ },
  },
  // ---- memory (C / C++) ----
  {
    id: 'pointer',
    title: 'Pointer (C / C++)',
    aliases: ['pointer', 'pointers', 'memory address', 'address of', 'dereference', 'dereferencing', 'nullptr'],
    symbols: ['->'],
    meaning: 'A pointer holds where another value lives in memory: int* p = &x; *p reads x through it. JavaScript and Python have no pointers.',
    examples: [js('// C++, for reading only:\n// int x = 5;\n// int* p = &x;   // p points to x\n// *p = 6;         // x is now 6', false)],
    analogy: 'Like a note with a house address on it: the note is not the house, but it tells you where to find it.',
    seen: { c: /\w\s*\*\s*\w|&\w|->/ },
  },
  // ---- complexity ----
  {
    id: 'big-o',
    title: 'Big-O (how fast it grows)',
    aliases: ['big o', 'big-o', 'bigo', 'big o notation', 'time complexity', 'space complexity', 'complexity', 'o(n)', 'o(1)', 'o(n^2)', 'o(log n)', 'runtime'],
    meaning: 'Big-O says how the work grows with the input size n: O(1) stays the same, O(n) grows with n (one loop), O(n²) grows much faster (a loop inside a loop).',
    examples: [js('const n = 4;\nlet steps = 0;\nfor (let i = 0; i < n; i++) for (let j = 0; j < n; j++) steps++;\nconsole.log(steps); // 16: n * n, so O(n²)')],
    analogy: 'Like comparing ways to find a name: flipping to the right page of a phone book (fast) or reading every name (slow).',
    seen: { js: /\b(for|while)\s*\(/, py: /^\s*(for|while)\s/, c: /\b(for|while)\s*\(/, java: /\b(for|while)\s*\(/ },
  },
  {
    id: 'binary-search',
    title: 'Binary search',
    aliases: ['binary search', 'binary searching', 'bisect', 'divide and conquer'],
    meaning: 'Finding a value in a sorted list by looking at the middle and throwing away the half it cannot be in, again and again.',
    examples: [js('const a = [1, 3, 5, 7, 9];\nlet lo = 0, hi = a.length - 1;\nconst mid = Math.floor((lo + hi) / 2);\nconsole.log(a[mid]); // 5: look here first')],
    analogy: 'Like guessing a number between 1 and 100 by always guessing the middle and hearing "higher" or "lower".',
    seen: { js: /\bmid\b/, py: /\bmid\b|\bbisect\b/, c: /\bmid\b/, java: /\bmid\b/ },
  },
  {
    id: 'print',
    title: 'Printing output',
    aliases: ['console.log', 'print', 'printing', 'output', 'cout', 'println', 'console log'],
    meaning: 'console.log (Python: print) shows a value in the Output box. It does not change any variables.',
    examples: [js('const total = 42;\nconsole.log("Total:", total); // Total: 42'), py('total = 42\nprint("Total:", total)  # Total: 42')],
    analogy: 'Like a program speaking out loud: it says what it has, but nothing changes.',
    seen: { js: /\bconsole\.\w+\(/, py: /\bprint\(/, c: /\b(cout|printf|puts)\b/, java: /System\.out\./ },
  },
  {
    id: 'input',
    title: 'Reading input',
    aliases: ['input', 'input()', 'scanner', 'cin', 'scanf', 'user input', 'reading input', 'prompt'],
    meaning: 'input() (Java: Scanner, C++: cin, C: scanf) reads what the user types. StepViz asks for the typed lines before the program runs.',
    examples: [py('name = input("Name? ")\nprint("Hi", name)', false)],
    analogy: 'Like a shop assistant asking "what would you like?" and waiting for your answer.',
    seen: { py: /\binput\(/, c: /\b(cin|scanf)\b/, java: /\bScanner\b|\.next(Int|Line|Double)?\(/, js: /\bprompt\(/ },
  },
];

// ---- lookups --------------------------------------------------------------------------------------------

const BY_ID = new Map(GLOSSARY.map((c) => [c.id, c]));
export const conceptById = (id: string): Concept | undefined => BY_ID.get(id);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** every alias, longest first, with a matcher that needs whole words (symbols and dots are fine) */
const ALIASES = GLOSSARY.flatMap((c) => c.aliases.map((a) => ({ id: c.id, alias: a, generic: c.generic === true })))
  .sort((a, b) => b.alias.length - a.alias.length)
  .map((a) => ({ ...a, re: new RegExp(`(^|[^\\w$])${esc(a.alias)}(?=$|[^\\w$])`, 'i') }));
const BY_SYMBOL = new Map(GLOSSARY.flatMap((c) => (c.symbols ?? []).map((s) => [s, c.id] as const)));

/**
 * The concept a question names ("what is a closure?" -> "closure"), or null. A symbol on its own ("=>") maps to
 * its concept. With `deictic` (the question says "this ..."), general words like "function" or "loop" do not
 * count: "what does this function do" is about the picked line.
 */
export function conceptIn(text: string, opts: { deictic?: boolean } = {}): string | null {
  const t = text.trim();
  if (BY_SYMBOL.has(t)) return BY_SYMBOL.get(t)!;
  for (const a of ALIASES) {
    if (opts.deictic && a.generic) continue;
    if (a.re.test(t)) return a.id;
  }
  return null;
}

/** Edit distance (for "did you mean?"). */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

const allowed = (len: number) => (len <= 3 ? 0 : len <= 5 ? 1 : 2);

/** Concepts whose name is close to the topic ("closer" -> closure), best first; never an exact match (that is conceptIn). */
export function suggestionsFor(topic: string): string[] {
  const t = topic.toLowerCase().trim();
  if (t.length < 3 || conceptIn(t)) return [];
  const words = t.split(/[^a-z0-9.$_+*/-]+/).filter((w) => w.length >= 4);
  const scored = new Map<string, number>();
  for (const a of ALIASES) {
    const alias = a.alias.toLowerCase();
    const candidates = alias.includes(' ') ? [t] : [t, ...words];
    for (const c of candidates) {
      const d = distance(c, alias);
      if (d > 0 && d <= allowed(Math.min(c.length, alias.length))) scored.set(a.id, Math.min(scored.get(a.id) ?? 9, d));
    }
  }
  return [...scored.entries()].sort((x, y) => x[1] - y[1]).slice(0, 3).map(([id]) => id);
}

export type Family = 'js' | 'py' | 'c' | 'java';
export function familyOf(language: Trace['language']): Family {
  return language === 'python' ? 'py' : language === 'java' ? 'java' : language === 'c' || language === 'cpp' ? 'c' : 'js';
}

/** The lines (1-based) of the program that use the concept, up to `max`. Comments are left out. */
export function seenIn(concept: Concept, source: string, language: Trace['language'], max = 3): number[] {
  const re = concept.seen?.[familyOf(language)];
  if (!re) return [];
  const out: number[] = [];
  const lines = source.split('\n');
  for (let i = 0; i < lines.length && out.length < max; i++) {
    const text = lines[i];
    const code = language === 'python' ? text.replace(/#.*$/, '') : text.replace(/\/\/.*$/, '');
    if (!code.trim() || /^\s*(\/\*|\*)/.test(code)) continue;
    if (re.test(code)) out.push(i + 1);
  }
  return out;
}

/** The example to show for this program's language (TypeScript and the others fall back to JavaScript). */
export function exampleFor(concept: Concept, language: Trace['language']) {
  const want: ExampleLanguage[] = language === 'python' ? ['python'] : language === 'typescript' ? ['typescript', 'javascript'] : ['javascript', 'typescript'];
  for (const w of want) {
    const e = concept.examples.find((x) => x.language === w);
    if (e) return e;
  }
  return concept.examples[0];
}
