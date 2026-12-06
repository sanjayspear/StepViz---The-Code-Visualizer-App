// "Ask about this" (owner, 2026-12-06): the facts of one line of the program, from the exact trace: what the
// line is (in plain words), the operators and calls on it, how often it ran, real values from up to 3 of those
// runs, what it did on the current step, and, for a line that has not run, what decides whether it runs. The
// built-in answers are written from these facts only; the AI gets the same facts and is checked against them.
import { parseExpressionAt, type Node } from 'acorn';
import type { Trace } from '../trace/types';
import { negated, operatorsIn, stepFactsOf } from '../ai/facts';
import type { AskMode } from './intent';

export interface LineRun {
  /** 1-based step */
  step: number;
  /** values of the line's names (and condition parts) after it ran */
  values: [string, string][];
  /** a condition's answer */
  result?: boolean;
  changes: { name: string; before?: string; after: string }[];
  printed?: string;
  returns?: string;
}

export interface Controller {
  line: number;
  code: string;
  kind: 'if' | 'else' | 'loop' | 'function' | 'case' | 'catch';
  /** times its condition was checked (or the function was called) up to now, and how often it was true */
  checks: number;
  trueCount: number;
  /** a function's name */
  name?: string;
  /** an else part: the lines of the conditions above it, and the next one to check when the check is under way */
  chain?: number[];
  pending?: number;
}

export interface LineFacts {
  language: Trace['language'];
  line: number;
  code: string;
  shape: 'blank' | 'comment' | 'brace' | 'code';
  /** what the line does, in plain words, starting "Line N ..." */
  says: string;
  operators: { op: string; meaning: string }[];
  calls: { name: string; meaning: string }[];
  /** special syntax on the line (regex, destructuring, arrow, template text, spread) */
  syntax: { text: string; meaning: string }[];
  /** 1-based current step and the number of steps */
  step: number;
  total: number;
  runs: number;
  runsSoFar: number;
  /** up to 3 runs at or before the current step, oldest first */
  examples: LineRun[];
  /** the current step is on this line */
  now?: LineRun & { what: string };
  /** has not run so far: the first step that runs it later, if any */
  firstLater?: number;
  /** a condition line: how often its answer was true / false so far */
  answers?: { true: number; false: number };
  controller?: Controller;
  /** a function header: its name and how often it was called so far */
  defines?: { name: string; calls: number };
}

// ---- plain words for code ---------------------------------------------------------------------------------

const KEYWORDS = new Set(['if', 'while', 'for', 'switch', 'catch', 'function', 'return', 'elif', 'and', 'or', 'not', 'in', 'typeof', 'new', 'sizeof']);

const CALL_WORDS: Record<string, string> = {
  test: 'checks whether the text matches the pattern and gives true or false',
  split: 'cuts text into a list of pieces',
  join: 'glues the items of a list into one text',
  push: 'adds an item to the end of a list',
  append: 'adds an item to the end of a list',
  pop: 'takes the last item off a list and gives it back',
  shift: 'takes the first item off a list and gives it back',
  unshift: 'adds an item to the front of a list',
  slice: 'copies part of a list or text',
  splice: 'removes or inserts items in a list',
  map: 'makes a new list by changing every item',
  filter: 'makes a new list with only the items that pass a check',
  reduce: 'walks the list keeping one running value',
  forEach: 'runs a function once for each item',
  sort: 'puts the items in order',
  sorted: 'gives a sorted copy of a list',
  reverse: 'turns the list around',
  includes: 'checks whether a value is in it',
  indexOf: 'gives the position of a value (-1 if it is not there)',
  toUpperCase: 'gives the text in capital letters',
  toLowerCase: 'gives the text in small letters',
  upper: 'gives the text in capital letters',
  lower: 'gives the text in small letters',
  trim: 'removes spaces at both ends',
  strip: 'removes spaces at both ends',
  charAt: 'gives the character at a position',
  charCodeAt: 'gives the code number of a character',
  log: 'prints the values in the Output box',
  print: 'prints the values in the Output box',
  println: 'prints the values in the Output box',
  printf: 'prints text with values filled in',
  len: 'counts the items (or characters)',
  range: 'gives the whole numbers from a start up to, not including, an end',
  keys: 'gives the keys',
  values: 'gives the values',
  items: 'gives the key and value pairs',
  get: 'looks up a value',
  set: 'stores a value under a key',
  has: 'checks whether a key or value is there',
  add: 'adds a value',
  floor: 'rounds down to a whole number',
  ceil: 'rounds up to a whole number',
  round: 'rounds to the nearest whole number',
  max: 'gives the biggest value',
  min: 'gives the smallest value',
  abs: 'gives the value without its minus sign',
  sqrt: 'gives the square root',
  parseInt: 'turns text into a whole number',
  parseFloat: 'turns text into a decimal number',
  Number: 'turns a value into a number',
  String: 'turns a value into text',
  int: 'turns a value into a whole number',
  str: 'turns a value into text',
  float: 'turns a value into a decimal number',
  input: 'reads a line the user typed',
  sum: 'adds up the items',
  enumerate: 'gives each item with its position',
  zip: 'pairs up the items of two lists',
  stringify: 'turns a value into JSON text',
  parse: 'reads JSON text back into a value',
  isNaN: 'checks whether a value is not a number',
  startsWith: 'checks whether the text starts with this',
  endsWith: 'checks whether the text ends with this',
  replace: 'gives the text with one part replaced',
  substring: 'copies part of the text',
  size: 'counts the items',
  length: 'counts the items (or characters)',
  push_back: 'adds an item to the end of a list',
};

/** What a regex pattern means, for the common shapes ("[a-zA-Z]" -> "a letter, small or capital"). */
export function patternWords(body: string): string {
  const known: Record<string, string> = {
    '[a-zA-Z]': 'one letter, small or capital',
    '[A-Za-z]': 'one letter, small or capital',
    '[a-z]': 'one small letter',
    '[A-Z]': 'one capital letter',
    '[0-9]': 'one digit',
    '\\d': 'one digit',
    '\\s': 'one space or tab',
    '\\w': 'one letter, digit or _',
    '[aeiou]': 'one of the vowels a, e, i, o, u',
    '[aeiouAEIOU]': 'one vowel, small or capital',
    '[^a-zA-Z]': 'one character that is not a letter',
    '[a-zA-Z0-9]': 'one letter or digit',
  };
  if (known[body]) return known[body];
  if (/^\^.*\$$/.test(body)) return `the whole text matching ${body}`;
  return `the pattern ${body}`;
}

const REGEX_LITERAL = /(^|[=(,:!&|?{}\s])\/(?![/*])((?:\\.|\[[^\]]*\]|[^/\n\\])+)\/([gimsuy]*)/;

const src = (code: string, n: { start: number; end: number }) => code.slice(n.start, n.end);
type AnyNode = Node & Record<string, unknown>;

const COMPARE: Record<string, string> = {
  '<': 'is less than',
  '<=': 'is at most',
  '>': 'is greater than',
  '>=': 'is at least',
  '===': 'is exactly',
  '==': 'is equal to',
  '!==': 'is not',
  '!=': 'is not',
};

/** A JavaScript condition in plain words ("arr[left] is not a letter"), or null when it is not a simple shape. */
function phrase(code: string, n: AnyNode, not = false): string | null {
  const t = n.type as string;
  if (t === 'UnaryExpression' && n.operator === '!') return phrase(code, n.argument as AnyNode, !not);
  if (t === 'BinaryExpression' && COMPARE[n.operator as string]) {
    const flip: Record<string, string> = { '<': '>=', '<=': '>', '>': '<=', '>=': '<', '===': '!==', '==': '!=', '!==': '===', '!=': '==' };
    const op = COMPARE[not ? flip[n.operator as string] : (n.operator as string)];
    return `${src(code, n.left as AnyNode)} ${op} ${src(code, n.right as AnyNode)}`;
  }
  if (t === 'LogicalExpression' && (n.operator === '&&' || n.operator === '||') && !not) {
    const a = phrase(code, n.left as AnyNode);
    const b = phrase(code, n.right as AnyNode);
    return a && b ? `${a} ${n.operator === '&&' ? 'and' : 'or'} ${b}` : null;
  }
  if (t === 'CallExpression') {
    const callee = n.callee as AnyNode;
    const args = n.arguments as AnyNode[];
    if (callee.type === 'MemberExpression' && (callee.property as AnyNode).name === 'test' && (callee.object as AnyNode).type === 'Literal' && args.length === 1) {
      const body = ((callee.object as AnyNode).regex as { pattern: string }).pattern;
      return `${src(code, args[0])} ${not ? 'does not contain' : 'contains'} ${patternWords(body)}`;
    }
    if (callee.type === 'MemberExpression' && ['includes', 'startsWith', 'endsWith'].includes((callee.property as AnyNode).name as string) && args.length === 1) {
      const verb = { includes: 'includes', startsWith: 'starts with', endsWith: 'ends with' }[(callee.property as AnyNode).name as 'includes'];
      const negative = { includes: 'does not include', startsWith: 'does not start with', endsWith: 'does not end with' }[(callee.property as AnyNode).name as 'includes'];
      return `${src(code, callee.object as AnyNode)} ${not ? negative : verb} ${src(code, args[0])}`;
    }
  }
  if ((t === 'Identifier' || t === 'MemberExpression') && !not) return `${src(code, n)} is truthy (not 0, empty or missing)`;
  return null;
}

function jsCondition(cond: string): string | null {
  try {
    const ast = parseExpressionAt(cond, 0, { ecmaVersion: 'latest' }) as unknown as AnyNode;
    if (ast.end !== cond.length) return null;
    return phrase(cond, ast);
  } catch {
    return null;
  }
}

/** The text between the first ( and its partner. */
function bracketed(code: string, from = 0): { inner: string; end: number } | null {
  const start = code.indexOf('(', from);
  if (start < 0) return null;
  let depth = 0;
  let inStr: string | null = null;
  for (let i = start; i < code.length; i++) {
    const ch = code[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') inStr = ch;
    else if (ch === '/' && /[(!=&|,]\s*$/.test(code.slice(start, i))) {
      // a regex literal: skip to its end
      const m = code.slice(i).match(/^\/(?:\\.|\[[^\]]*\]|[^/\n\\])+\/[gimsuy]*/);
      if (m) i += m[0].length - 1;
    } else if (ch === '(') depth++;
    else if (ch === ')' && --depth === 0) return { inner: code.slice(start + 1, i), end: i };
  }
  return null;
}

const isJs = (l: Trace['language']) => l === 'javascript' || l === 'typescript';

/** A value expression in words, for the common shapes. */
function valueWords(expr: string): string {
  const e = expr.trim().replace(/;$/, '');
  let m: RegExpMatchArray | null;
  if ((m = e.match(/^([\w$.[\]]+)\.split\((['"])\2\)$/))) return `a list of the single characters of ${m[1]}`;
  if ((m = e.match(/^([\w$.[\]]+)\.split\((.+)\)$/))) return `the pieces of ${m[1]}, cut at ${m[2]}`;
  if ((m = e.match(/^([\w$.[\]]+)\.join\((['"])\2\)$/))) return `the items of ${m[1]} joined into one text`;
  if ((m = e.match(/^([\w$.[\]]+)\.length\s*-\s*1$/))) return `${m[1]}.length - 1, the position of the last item`;
  if ((m = e.match(/^len\((\w+)\)\s*-\s*1$/))) return `len(${m[1]}) - 1, the position of the last item`;
  if ((m = e.match(/^([\w$.[\]]+)\.length$/))) return `the number of items in ${m[1]}`;
  if ((m = e.match(/^Math\.floor\(\((.+)\)\s*\/\s*2\)$/))) return `the middle of ${m[1]}, rounded down`;
  return e;
}

/** What the line is, in plain words: "Line 7 checks whether arr[left] is not a letter (...)." */
export function describeLine(code: string, line: number, language: Trace['language']): string {
  const c = code.trim().replace(/\s*\{\s*$/, '').replace(/;$/, '');
  const L = `Line ${line}`;
  let m: RegExpMatchArray | null;
  const condWords = (cond: string) => (isJs(language) ? jsCondition(cond.trim()) : null);
  // conditions: if / else if / elif / while
  if (/^(\}\s*)?(else\s+if|if|while)\s*\(/.test(c)) {
    const kw = c.match(/^(?:\}\s*)?(else\s+if|if|while)/)![1];
    const b = bracketed(c);
    if (b) {
      const cond = b.inner;
      const rest = c.slice(b.end + 1).trim().replace(/^\{|\}$/g, '').trim();
      const words = condWords(cond);
      const ask = words ? `whether ${words}` : `the condition ${cond}`;
      if (kw === 'while') return `${L} is the top of a while loop: before each round it checks ${ask}, and the loop keeps going while that is true.`;
      const then = rest ? ` If it is true, ${statementWords(rest)}` : ' If it is true, the code inside its { } runs.';
      const pre = kw.startsWith('else') ? 'is checked only when the conditions above were false. It asks' : 'asks';
      return `${L} ${pre} ${ask}.${then}`;
    }
  }
  if ((m = c.match(/^(elif|if|while)\s+(.+):$/))) {
    if (m[1] === 'while') return `${L} is the top of a while loop: before each round it checks ${m[2]}, and the loop keeps going while that is true.`;
    return `${L} ${m[1] === 'elif' ? 'is checked only when the conditions above were false. It asks' : 'asks'} whether ${m[2]} is true; if so, the indented lines under it run.`;
  }
  if (/^(\}\s*)?else\s*:?$/.test(c)) return `${L} starts the else part: its code runs only when none of the conditions above it were true.`;
  // loops
  if ((m = c.match(/^for\s*\(\s*(?:let|var|const|int|long|size_t|auto)?\s*(\w+)\s*=\s*([^;]+);\s*([^;]*);\s*(.*)\)$/))) {
    const words = condWords(m[3]) ?? m[3];
    return `${L} is a for loop: ${m[1]} starts at ${m[2].trim()}, the loop runs while ${words}, and ${incWords(m[4].trim())} after each round.`;
  }
  if ((m = c.match(/^for\s*\(\s*(?:const|let|var|auto&?|[\w<>]+)\s+(\w+|\[[^\]]+\])\s+(?:of|:)\s+(.+)\)$/)))
    return `${L} goes through ${m[2].trim()} one item at a time; in each round ${m[1]} is the next item.`;
  if ((m = c.match(/^for\s*\(\s*(?:const|let|var)\s+(\w+)\s+in\s+(.+)\)$/))) return `${L} goes through the keys of ${m[2].trim()}; in each round ${m[1]} is the next key.`;
  if ((m = c.match(/^for\s+(.+?)\s+in\s+(.+):$/))) return `${L} goes through ${valueWords(m[2])} one item at a time; in each round ${m[1]} is the next item.`;
  if (/^do$/.test(c)) return `${L} starts a do...while loop: its block runs once before the condition is checked.`;
  // definitions
  if ((m = c.match(/^(?:export\s+)?(?:async\s+)?function\s*\*?\s*([\w$]+)\s*\(([^)]*)\)/)) || (m = c.match(/^def\s+(\w+)\s*\(([^)]*)\)/)))
    return `${L} starts the function ${m[1]}${m[2].trim() ? `, which takes ${m[2].trim()}` : ''}. Its code runs only when ${m[1]} is called.`;
  if ((m = c.match(/^(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([\w$]+))\s*=>/)))
    return `${L} makes the function ${m[1]} (an arrow function)${(m[2] ?? m[3])?.trim() ? `, which takes ${(m[2] ?? m[3]).trim()}` : ''}. Its code runs only when ${m[1]} is called.`;
  if ((m = c.match(/^(?:export\s+)?class\s+(\w+)/))) return `${L} starts the class ${m[1]}: a blueprint for making ${m[1]} objects.`;
  if ((m = c.match(/^(?:public\s+|private\s+|static\s+)*[\w<>[\]:*&]+\s+(\w+)\s*\(([^)]*)\)$/)) && !/^(return|new|else)\b/.test(c) && m[1] !== 'main')
    return `${L} starts the function ${m[1]}${m[2].trim() ? `, which takes ${m[2].trim()}` : ''}. Its code runs only when ${m[1]} is called.`;
  if (/\bmain\s*\(/.test(c) && /^(int|void|public|static)/.test(c)) return `${L} starts main(), where the program begins.`;
  // statements
  return `${L} ${statementWords(c)}`;
}

function incWords(step: string): string {
  let m: RegExpMatchArray | null;
  if ((m = step.match(/^(\w+)\+\+$|^\+\+(\w+)$/))) return `1 is added to ${m[1] ?? m[2]}`;
  if ((m = step.match(/^(\w+)--$|^--(\w+)$/))) return `1 is taken away from ${m[1] ?? m[2]}`;
  if ((m = step.match(/^(\w+)\s*\+=\s*(.+)$/))) return `${m[2]} is added to ${m[1]}`;
  return `${step} runs`;
}

/** A statement in words (without "Line N"), e.g. "swaps arr[left] and arr[right] in one go ...". */
function statementWords(code: string): string {
  const c = code.trim().replace(/;$/, '');
  let m: RegExpMatchArray | null;
  if (/^return\b/.test(c)) {
    const v = c.replace(/^return\s*/, '');
    return v ? `ends the function and gives back ${valueWords(v)} to the line that called it.` : 'ends the function without giving anything back.';
  }
  if (/^break$/.test(c)) return 'leaves the loop at once.';
  if (/^continue$/.test(c)) return 'skips the rest of this round and goes on to the next round of the loop.';
  if ((m = c.match(/^(?:console\.log|print|System\.out\.println|System\.out\.print|printf|puts)\s*\((.*)\)$/))) return `prints ${m[1] || 'an empty line'} in the Output box. It does not change any variables.`;
  if (/^(std::)?cout\s*<</.test(c)) return 'prints the values after << in the Output box. It does not change any variables.';
  const sides = bracketSides(c);
  if (sides) {
    const left = splitTopLevel(sides[0]);
    const right = splitTopLevel(sides[1]);
    m = ['', sides[0], sides[1]] as unknown as RegExpMatchArray;
    if (left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0])
      return `swaps ${left[0]} and ${left[1]} in one go: the right side makes a new list [${right[0]}, ${right[1]}] from their current values, and destructuring stores those back into ${left[0]} and ${left[1]}.`;
    return `takes the values of [${m[2]}] apart and stores them in ${left.join(' and ')} (destructuring).`;
  }
  if ((m = c.match(/^([\w$.[\]]+)\s*,\s*([\w$.[\]]+)\s*=\s*([\w$.[\]]+)\s*,\s*([\w$.[\]]+)$/)) && m[1] === m[4] && m[2] === m[3])
    return `swaps ${m[1]} and ${m[2]} in one go: Python makes the pair (${m[3]}, ${m[4]}) first, then unpacks it.`;
  if ((m = c.match(/^(?:const|let|var)\s+(\[[^\]]+\]|\{[^}]+\})\s*=\s*(.+)$/))) return `takes values out of ${m[2]} and stores them in the new variables ${m[1]} (destructuring).`;
  if ((m = c.match(/^([\w$.[\]]+)\+\+$|^\+\+([\w$.[\]]+)$/))) return `adds 1 to ${m[1] ?? m[2]}.`;
  if ((m = c.match(/^([\w$.[\]]+)--$|^--([\w$.[\]]+)$/))) return `takes 1 away from ${m[1] ?? m[2]}.`;
  if ((m = c.match(/^([\w$.[\]]+)\s*([+\-*/%])=\s*(.+)$/))) {
    const [, v, op, r] = m;
    return { '+': `adds ${r} to ${v}.`, '-': `takes ${r} away from ${v}.`, '*': `multiplies ${v} by ${r}.`, '/': `divides ${v} by ${r}.`, '%': `keeps the remainder of ${v} divided by ${r}.` }[op]!;
  }
  if ((m = c.match(/^(?:const|let|var|final|auto|int|long|double|float|char|bool|boolean|String|string|std::string|[\w<>:]+)\s+([\w$]+)(?:\s*:\s*[\w<>[\]| ]+)?\s*=\s*(.+)$/)))
    return `makes a new variable called ${m[1]} and puts ${valueWords(m[2])} in it.`;
  if ((m = c.match(/^(?:let|var)\s+([\w$]+)$/))) return `makes a new variable called ${m[1]} with no value yet.`;
  if ((m = c.match(/^([\w$.[\]]+)\s*=\s*(?!=)(.+)$/))) return `stores ${valueWords(m[2])} in ${m[1]}.`;
  if ((m = c.match(/^([\w$.]+)\s*\((.*)\)$/))) {
    const name = m[1].split('.').pop()!;
    return CALL_WORDS[name] ? `calls ${m[1]}, which ${CALL_WORDS[name]}.` : `calls ${m[1]}(${m[2]}).`;
  }
  if (/^[{}()[\];\s]*$/.test(c)) return 'only closes a block of code.';
  return `runs ${c}.`;
}

/** "[a, b] = [c, d]" -> ["a, b", "c, d"] (brackets may nest), else null. */
function bracketSides(c: string): [string, string] | null {
  const close = (from: number) => {
    let depth = 0;
    for (let i = from; i < c.length; i++) {
      if (c[i] === '[') depth++;
      else if (c[i] === ']' && --depth === 0) return i;
    }
    return -1;
  };
  if (!c.startsWith('[')) return null;
  const a = close(0);
  const rest = c.slice(a + 1).match(/^\s*=\s*(?!=)/);
  if (a < 0 || !rest) return null;
  const start = a + 1 + rest[0].length;
  if (c[start] !== '[') return null;
  const b = close(start);
  return b === c.length - 1 ? [c.slice(1, a), c.slice(start + 1, b)] : null;
}

function splitTopLevel(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Calls on a line, with what the known ones do. */
export function callsIn(code: string, language: Trace['language'], source: string): { name: string; meaning: string }[] {
  const text = code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
  const out: { name: string; meaning: string }[] = [];
  for (const m of text.matchAll(/((?:[A-Za-z_$][\w$]*\s*\.\s*)*[A-Za-z_$][\w$]*)\s*\(/g)) {
    const full = m[1].replace(/\s+/g, '');
    const name = full.split('.').pop()!;
    if (KEYWORDS.has(name) || out.some((o) => o.name === full)) continue;
    // a function the program defines itself
    const own = new RegExp(`(function\\s+${name}\\b|def\\s+${name}\\b|\\b${name}\\s*=\\s*(?:async\\s*)?\\(|[\\w>*&]\\s+${name}\\s*\\([^;]*\\)\\s*\\{?\\s*$)`, 'm').exec(source);
    if (own && !full.includes('.')) {
      const defLine = source.slice(0, own.index).split('\n').length;
      out.push({ name: full, meaning: `the program's own function, defined on line ${defLine}` });
    } else if (CALL_WORDS[name]) out.push({ name: full, meaning: CALL_WORDS[name] });
  }
  void language;
  return out.slice(0, 4);
}

/** Special syntax on a line: regex literals, destructuring, arrows, template text, spread. */
export function syntaxIn(code: string, language: Trace['language']): { text: string; meaning: string }[] {
  const out: { text: string; meaning: string }[] = [];
  if (isJs(language)) {
    const r = code.match(REGEX_LITERAL);
    if (r) out.push({ text: `/${r[2]}/${r[3]}`, meaning: `a regex (a pattern for text): it means ${patternWords(r[2])}` });
    if (bracketSides(code.trim().replace(/;$/, '')) || /\b(const|let|var)\s*[[{]/.test(code)) out.push({ text: '[ ] = [ ]', meaning: 'destructuring: values are taken out of a list (or object) and stored in several variables at once' });
    if (/=>/.test(code)) out.push({ text: '=>', meaning: 'an arrow function: a short way to write a function' });
    if (/`[^`]*\$\{/.test(code)) out.push({ text: '${ }', meaning: 'a template literal: the value inside ${ } is put into the text' });
    if (/\.\.\.[\w$[({]/.test(code)) out.push({ text: '...', meaning: 'spread: the items of a list are spread out one by one' });
    if (/\?\./.test(code)) out.push({ text: '?.', meaning: 'optional chaining: read on only if the value is not null or undefined' });
  }
  if (language === 'python') {
    if (/\bf["']/.test(code)) out.push({ text: 'f"..."', meaning: 'an f-string: the values in { } are put into the text' });
    if (/\[[^\]]*\bfor\b[^\]]*\]/.test(code)) out.push({ text: '[... for ... in ...]', meaning: 'a list comprehension: a new list built in one line' });
    if (/\blambda\b/.test(code)) out.push({ text: 'lambda', meaning: 'a small function without a name' });
  }
  return out;
}

// ---- the facts ---------------------------------------------------------------------------------------------

function shapeOf(code: string, language: Trace['language']): LineFacts['shape'] {
  const c = code.trim();
  if (!c) return 'blank';
  if (language === 'python' ? c.startsWith('#') : /^(\/\/|\/\*|\*)/.test(c)) return 'comment';
  if (/^[{}()[\];,\s]*$/.test(c)) return 'brace';
  return 'code';
}

const namesIn = (code: string) => [...new Set((code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '').match(/[A-Za-z_$][\w$]*/g) ?? []))];

function runOf(trace: Trace, k: number, code: string): LineRun {
  const f = stepFactsOf(trace, k);
  const frameVars = trace.steps[k].frames[trace.steps[k].frames.length - 1]?.vars ?? {};
  const values: [string, string][] = [];
  const add = (name: string, value: string) => {
    if (value.length > 60 || values.some(([n]) => n === name)) return;
    values.push([name, value]);
  };
  for (const name of namesIn(code)) if (name in frameVars && frameVars[name] !== 'function' && frameVars[name] !== '?') add(name, frameVars[name]);
  // a condition's lookups ("arr[left] = "a"") and its calls' answers, in order
  for (const p of f.condition?.parts ?? []) if (!/^[A-Za-z_$][\w$]*$/.test(p.expr) && !negated(p.expr) && p.expr !== f.condition?.text) add(p.expr, p.value);
  const result = f.condition?.result ?? (f.loop && f.loop.endedBy !== 'break' ? f.loop.result : undefined);
  return {
    step: k + 1,
    values,
    ...(result !== undefined ? { result } : {}),
    changes: f.changes,
    ...(f.printed ? { printed: f.printed } : {}),
    ...(f.returns ? { returns: f.returns.replace(/^returns /, '') } : {}),
  };
}

/** How often the function `fn` was called up to step `index` (a new frame with its name). */
function callsOf(trace: Trace, fn: string, index: number): number {
  let n = 0;
  for (let k = 1; k <= index && k < trace.steps.length; k++) {
    const s = trace.steps[k];
    if (s.frames.length > trace.steps[k - 1].frames.length && s.frames[s.frames.length - 1].name.replace(/\(.*$/, '').split('.').pop() === fn) n++;
  }
  return n;
}

const indentOf = (s: string) => s.match(/^\s*/)![0].replace(/\t/g, '    ').length;

/** The line that decides whether `line` runs: the if / else / loop / function around it (or the line itself). */
function controllerOf(trace: Trace, line: number, index: number): Controller | undefined {
  const lines = trace.source.split('\n');
  const own = lines[line - 1] ?? '';
  const isHead = (t: string) => /^\s*(\}\s*)?(if|else|elif|while|for|switch|case|default|catch|except|try|do|def|function|class)\b|^\s*(async\s+)?function\b|=>\s*\{?\s*$|^\s*[\w<>[\]:*&]+\s+\w+\s*\([^;]*\)\s*\{?\s*$/.test(t);
  let at = -1;
  // a one-line if (...) statement: the line is its own controller
  if (/^\s*(\}\s*)?(else\s+)?if\s*\(.*\)\s*[^{\s]/.test(own) || /^\s*(if|elif)\b.*:\s*\S/.test(own)) at = line - 1;
  else {
    const ind = indentOf(own);
    for (let i = line - 2; i >= 0; i--) {
      const t = lines[i];
      if (!t.trim()) continue;
      if (indentOf(t) < ind && isHead(t)) {
        at = i;
        break;
      }
      if (indentOf(t) < ind) break;
    }
  }
  if (at < 0) return undefined;
  const head = lines[at];
  const upTo = trace.steps.slice(0, index + 1);
  const checksOf = (ln: number) => upTo.map((s, k) => ({ s, k })).filter(({ s }) => s.line === ln + 1);
  const resultOf = (k: number) => {
    const f = stepFactsOf(trace, k);
    return f.condition?.result ?? (f.loop ? f.loop.result && f.loop.endedBy !== 'break' : undefined);
  };
  const code = head.trim();
  if (/^\s*(\}\s*)?else\s*(\{|:)?\s*$/.test(head)) {
    // the conditions above this else (if ... else if ...), each checked how often
    const chain: number[] = [];
    for (let i = at; i >= 0; i--) {
      const t = lines[i];
      if (indentOf(t) !== indentOf(head)) continue;
      if (/^\s*(\}\s*)?(else\s+if|elif)\b/.test(t)) chain.unshift(i + 1);
      else if (/^\s*(\}\s*)?if\b/.test(t)) {
        chain.unshift(i + 1);
        break;
      } else if (i !== at && !/^\s*\}/.test(t)) break;
    }
    const first = chain[0];
    const checks = first ? checksOf(first - 1).length : 0;
    // how often one of the conditions above was true (then the else part is skipped)
    const answers = upTo.map((st, k) => ({ st, k })).filter(({ st }) => chain.includes(st.line));
    const trueCount = answers.filter(({ k }) => resultOf(k) === true).length;
    const last = answers[answers.length - 1];
    const pending = last && resultOf(last.k) === false && last.st.line !== chain[chain.length - 1] ? chain[chain.indexOf(last.st.line) + 1] : undefined;
    return { line: at + 1, code, kind: 'else', checks, trueCount, chain, ...(pending ? { pending } : {}) };
  }
  if (/^\s*((async\s+)?function\b|def\b)|=>\s*\{?\s*$|^\s*[\w<>[\]:*&]+\s+\w+\s*\([^;]*\)\s*\{?\s*$/.test(head) && !/^\s*(\}\s*)?(if|while|for|switch|else|catch)\b/.test(head)) {
    const name = head.match(/function\s*\*?\s*([\w$]+)|def\s+(\w+)|(?:const|let|var)\s+([\w$]+)\s*=|[\w<>[\]:*&]+\s+(\w+)\s*\(/);
    const fn = name ? (name[1] ?? name[2] ?? name[3] ?? name[4]) : undefined;
    const calls = fn ? callsOf(trace, fn, index) : 0;
    return { line: at + 1, code, kind: 'function', checks: calls, trueCount: calls, ...(fn ? { name: fn } : {}) };
  }
  const kind: Controller['kind'] = /^\s*(\}\s*)?(while|for|do)\b/.test(head) ? 'loop' : /^\s*(case|default|switch)\b/.test(head) ? 'case' : /^\s*(\}\s*)?(catch|except)\b/.test(head) ? 'catch' : 'if';
  const checks = checksOf(at);
  return { line: at + 1, code, kind, checks: checks.length, trueCount: checks.filter(({ k }) => resultOf(k) === true).length };
}

/** Facts of one line (1-based) at step `index` (0-based). */
export function lineFactsOf(trace: Trace, line: number, index: number): LineFacts {
  const raw = trace.source.split('\n')[line - 1] ?? '';
  const code = raw.trim();
  const shape = shapeOf(raw, trace.language);
  const runSteps = trace.steps.map((s, k) => (s.line === line ? k : -1)).filter((k) => k >= 0);
  const soFar = runSteps.filter((k) => k <= index);
  const facts: LineFacts = {
    language: trace.language,
    line,
    code,
    shape,
    says: shape === 'code' ? describeLine(code, line, trace.language) : '',
    operators: shape === 'code' ? operatorsIn(code, trace.language) : [],
    calls: shape === 'code' ? callsIn(code, trace.language, trace.source) : [],
    syntax: shape === 'code' ? syntaxIn(code, trace.language) : [],
    step: index + 1,
    total: trace.steps.length,
    runs: runSteps.length,
    runsSoFar: soFar.length,
    examples: soFar.slice(-3).map((k) => runOf(trace, k, code)),
  };
  if (trace.steps[index]?.line === line) facts.now = { ...runOf(trace, index, code), what: trace.steps[index].explain.what };
  if (!soFar.length) {
    const later = runSteps.find((k) => k > index);
    if (later !== undefined) facts.firstLater = later + 1;
  }
  const results = soFar.map((k) => runOf(trace, k, code).result).filter((r): r is boolean => r !== undefined);
  if (results.length) facts.answers = { true: results.filter(Boolean).length, false: results.filter((r) => !r).length };
  const def = shape === 'code' && /^Line \d+ (starts|makes) the function (\w+)/.exec(facts.says);
  if (def) facts.defines = { name: def[2], calls: callsOf(trace, def[2], index) };
  if (shape === 'code') {
    const ctl = controllerOf(trace, line, index);
    if (ctl) facts.controller = ctl;
  }
  return facts;
}

// ---- built-in answers ---------------------------------------------------------------------------------------

const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function runWords(r: LineRun): string {
  const vals = r.values.slice(0, 3).map(([k, v]) => `${k} was ${v}`);
  const bits = [...vals];
  if (r.result !== undefined) bits.push(`so the answer was ${r.result}`);
  const changed = r.changes.filter((c) => !r.values.some(([k, v]) => k === c.name && v === c.after && c.before === undefined));
  if (changed.length && r.result === undefined)
    bits.push(changed.slice(0, 2).map((c) => (c.before !== undefined ? `${c.name} went from ${c.before} to ${c.after}` : `${c.name} became ${c.after}`)).join(' and '));
  if (r.printed !== undefined) bits.push(`it printed ${r.printed}`);
  if (r.returns !== undefined) bits.push(`it gave back ${r.returns}`);
  return `at step ${r.step}, ${bits.join(', ') || 'it ran'}`;
}

/** Operators and syntax worth explaining on this line (not plain =). */
function symbolSentences(f: LineFacts, max = 2): string[] {
  const out: string[] = [];
  for (const s of f.syntax) out.push(`${s.text} is ${s.meaning}.`);
  for (const o of f.operators) if (o.op !== '=' || f.operators.length === 1) out.push(`${o.op} means ${o.meaning.replace(/:.*/, '')}${o.meaning.includes(':') ? `: ${o.meaning.split(': ')[1]}` : ''}.`);
  return out.slice(0, max);
}

/** The built-in answer about a line, as sentences (2-5), from the facts only. */
export function builtInLineAnswer(f: LineFacts, mode: AskMode): string[] {
  if (f.shape === 'blank') return [`Line ${f.line} is empty.`, 'Blank lines only make the code easier to read, so nothing runs there.'];
  if (f.shape === 'comment') return [`Line ${f.line} is a comment: a note for people reading the code.`, 'The computer skips comments, so this line never runs.'];
  if (f.shape === 'brace') return [`Line ${f.line} only marks where a block of code starts or ends.`, 'Nothing runs on it, so StepViz never stops there.'];
  if (mode === 'symbol') {
    const s = symbolSentences(f, 5);
    return s.length ? [`The symbols on line ${f.line}:`, ...s].slice(0, 5) : [`Line ${f.line} has no operators or special symbols, only names and values.`, f.says];
  }
  if (mode === 'skipped') return skippedAnswer(f);
  if (/^\}?\s*else\s*(\{|:)?$/.test(f.code)) {
    const body = f.controller?.chain?.length ? ` It belongs to the conditions on line${f.controller.chain.length > 1 ? 's' : ''} ${f.controller.chain.join(' and ')}.` : '';
    return [f.says, `The else line itself never gets a step of its own: when the else part is taken, the program goes straight to the first line inside it.${body}`];
  }
  if (f.defines) {
    return [f.says, f.defines.calls ? `So far ${f.defines.name} has been called ${times(f.defines.calls)}.` : `So far nothing has called ${f.defines.name}.`];
  }
  const out = [f.says];
  if (f.now) {
    out.push(`It is running now (step ${f.step}): ${f.now.what.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')}`);
    if (f.runsSoFar > 1) out.push(`It has run ${times(f.runsSoFar)} so far; earlier, ${runWords(f.examples[f.examples.length - 2])}.`);
  } else if (f.runsSoFar > 0) {
    const ex = f.examples.map(runWords);
    out.push(`It has run ${times(f.runsSoFar)} so far. ${ex.length > 1 ? 'The last few times' : 'Last time'}: ${ex.join('; ')}.`.replace(/: at/, ': at'));
  } else {
    out.push(`It has not run yet: we are at step ${f.step} of ${f.total}.`);
    out.push(f.firstLater ? `It runs for the first time at step ${f.firstLater}.` : 'It never runs in this program.');
  }
  const sym = symbolSentences(f, 1);
  if (out.length < 4 && sym.length) out.push(`Here, ${sym[0].charAt(0).toLowerCase()}${sym[0].slice(1)}`.replace(/^Here, \//, 'Here, /'));
  return out.slice(0, 5).map((s) => s.replace(/\s+/g, ' ').trim());
}

function skippedAnswer(f: LineFacts): string[] {
  const c = f.controller;
  const ran = f.runsSoFar;
  if (ran > 0) {
    const out = [`Line ${f.line} was not skipped: it has run ${times(ran)} so far, the last time at step ${f.examples[f.examples.length - 1].step}.`];
    if (c && (c.kind === 'if' || c.kind === 'loop') && c.checks > ran && c.line !== f.line)
      out.push(`It depends on line ${c.line}: that condition was checked ${times(c.checks)} so far and was true ${times(c.trueCount)}, so line ${f.line} was left out the other ${times(c.checks - c.trueCount)}.`);
    return out;
  }
  const later = f.firstLater ? ` It runs later, for the first time at step ${f.firstLater}.` : '';
  if (!c) return [`Line ${f.line} has not run yet: the program has not reached it (we are at step ${f.step} of ${f.total}).${later}`];
  if (c.kind === 'function')
    return [`Line ${f.line} is inside the function ${c.name ?? `on line ${c.line}`}, and its code runs only when the function is called.`, c.checks ? `It has been called ${times(c.checks)}, but this line was not reached in those calls.${later}` : `So far nothing has called ${c.name ?? 'it'}, so the line has not run.${later}`];
  if (c.kind === 'else') {
    const lines = c.chain?.length ? `line${c.chain.length > 1 ? 's' : ''} ${c.chain.join(' and ')}` : 'the lines above it';
    if (c.pending) return [`Line ${f.line} is in the else part, which runs only when the conditions on ${lines} are all false.`, `The program is checking them right now: line ${c.pending} is checked next, so the else part has not been reached yet.${later}`];
    if (c.trueCount) return [`Line ${f.line} is in the else part, which runs only when the conditions on ${lines} are all false.`, `So far one of those conditions was true each time (${times(c.trueCount)}), so the else part was skipped.${later}`];
    return [`Line ${f.line} is in the else part, which runs only when the conditions on ${lines} are all false.`, `They have not been checked yet, so the program has not reached it.${later}`];
  }
  if (c.checks === 0) return [`Line ${f.line} depends on line ${c.line}, which has not run yet either (we are at step ${f.step}).${later}`];
  const what = c.kind === 'loop' ? 'loop condition' : c.kind === 'case' ? 'switch' : c.kind === 'catch' ? 'catch part' : 'condition';
  if (c.kind === 'catch') return [`Line ${f.line} is in a catch part, which runs only when the code in try throws an error.`, `So far nothing has been thrown, so it was skipped.${later}`];
  if (c.line === f.line && c.kind === 'if')
    return [`The code after the if on line ${f.line} runs only when its condition is true.`, `The condition was checked ${times(c.checks)} so far and was false ${c.checks - c.trueCount === c.checks ? 'every time' : times(c.checks - c.trueCount)}${c.trueCount ? `, true ${times(c.trueCount)}` : ''}.${later}`];
  return [
    `Line ${f.line} runs only when the ${what} on line ${c.line} is true.`,
    `That ${what} was checked ${times(c.checks)} so far and was ${c.trueCount === 0 ? 'false every time' : `true ${times(c.trueCount)}`}, so line ${f.line} has not run yet.${later}`,
  ];
}

/** The facts as plain lines for the model (and for "Show facts"). */
export function lineFactsText(f: LineFacts): string {
  const out = [`Line ${f.line} of the program: ${f.code || '(empty)'}`];
  if (f.shape !== 'code') out.push(`This line is ${f.shape === 'blank' ? 'empty' : f.shape === 'comment' ? 'a comment' : 'only a bracket'}: it never runs.`);
  if (f.says) out.push(`What it does: ${f.says}`);
  if (f.operators.length) out.push(`Operators: ${f.operators.map((o) => `${o.op} means "${o.meaning}"`).join('; ')}`);
  if (f.calls.length) out.push(`Calls: ${f.calls.map((c) => `${c.name}: ${c.meaning}`).join('; ')}`);
  if (f.syntax.length) out.push(`Syntax: ${f.syntax.map((s) => `${s.text}: ${s.meaning}`).join('; ')}`);
  out.push(`Now: step ${f.step} of ${f.total}`);
  out.push(`Runs: ${plural(f.runsSoFar, 'time')} so far (up to step ${f.step}), ${plural(f.runs, 'time')} in the whole run`);
  for (const r of f.examples) out.push(`Example run: ${runWords(r)}`);
  if (f.now) out.push(`Running now (step ${f.step}): ${f.now.what}`);
  if (!f.runsSoFar) out.push(f.firstLater ? `Not run yet; first runs at step ${f.firstLater}` : 'Not run yet, and it never runs in this program');
  if (f.answers) out.push(`Condition answers so far: true ${times(f.answers.true)}, false ${times(f.answers.false)}`.replace(/ 0 times/g, ' 0 times'));
  if (f.defines) out.push(`Function ${f.defines.name}: called ${plural(f.defines.calls, 'time')} so far`);
  if (f.controller) {
    const c = f.controller;
    if (c.line !== f.line) out.push(`Controlled by line ${c.line} (${c.kind}${c.name ? ` ${c.name}` : ''}): ${c.code}; checked ${plural(c.checks, 'time')} so far, true ${plural(c.trueCount, 'time')}`);
  }
  return out.join('\n');
}
