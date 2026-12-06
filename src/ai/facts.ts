// The facts of one step, worked out from the exact trace (owner, 2026-12-06): what kind of step it is, the
// source line and what its operators mean, real values before and after, a condition's parts and their results,
// the loop condition with values and the round number, and what runs next and why. The AI is given these
// facts and nothing else, and its reply is checked against them. Facts never guess: a value that cannot be
// worked out is left out.
import { parseExpressionAt, tokenizer, type Node } from 'acorn';
import type { Trace, TraceStep } from '../trace/types';

export type StepType = 'assign' | 'condition' | 'loop-check' | 'loop-enter' | 'loop-exit' | 'call' | 'return' | 'swap' | 'increment' | 'print' | 'other';

export interface Part {
  /** a sub-expression as written */
  expr: string;
  /** its value at this step, as the trace shows values */
  value: string;
}

export interface StepFacts {
  language: Trace['language'];
  /** 1-based */
  step: number;
  total: number;
  stepType: StepType;
  line: number;
  code: string;
  /** the operators on the line, first appearance first, with their meaning in words */
  operators: { op: string; meaning: string }[];
  /** the function (frame) this step runs in */
  frame: string;
  /** variables of the running frame that are new or changed on this step */
  changes: { name: string; before?: string; after: string }[];
  /** the running frame's variables now (names without a value yet are left out) */
  values: Record<string, string>;
  /** a list being looked at, and index variables that point into it */
  array?: { name: string; items: string[]; indexes: { name: string; index: number }[] };
  /** an if / switch / loop condition: its overall result and, when known, each part in order */
  condition?: { text: string; result: boolean; parts?: Part[] };
  /**
   * a loop step: the condition with real values ("left (0) < right (6) -> true"), the round number, and for a
   * loop that ended, whether a break ended it (its condition was still true)
   */
  loop?: { withValues?: string; result: boolean; round: number; variable?: string; endedBy?: 'condition' | 'break' };
  /** what this step printed */
  printed?: string;
  /** a return step: what the function gives back */
  returns?: string;
  /** a call step: the call */
  call?: string;
  /** the next step's line and why it runs */
  next?: { line: number; why: string };
}

// ---- operators ----------------------------------------------------------------------------------------

const OPERATOR_WORDS: Record<string, string> = {
  '!': 'not: flips true to false and false to true',
  '&&': 'and: true only when both sides are true',
  '||': 'or: true when at least one side is true',
  '??': 'use the right side only when the left is null or undefined',
  '===': 'is exactly equal to (same value and same type)',
  '!==': 'is not exactly equal to',
  '==': 'is equal to',
  '!=': 'is not equal to',
  '<': 'is less than',
  '<=': 'is less than or equal to',
  '>': 'is greater than',
  '>=': 'is greater than or equal to',
  '%': 'the remainder after dividing',
  '++': 'add 1 to the variable',
  '--': 'subtract 1 from the variable',
  '+=': 'add the right side to the variable',
  '-=': 'subtract the right side from the variable',
  '*=': 'multiply the variable by the right side',
  '/=': 'divide the variable by the right side',
  '=': 'store the value on the right in the variable on the left',
  '**': 'to the power of',
  '//': 'divide and round down to a whole number',
  and: 'and: true only when both sides are true',
  or: 'or: true when at least one side is true',
  not: 'not: flips true to false and false to true',
  is: 'is the very same object as',
  in: 'is found in',
  '?': 'a choice: the value before : if the condition is true, the one after it if false',
};

/** Operators in a line of code, in order of first appearance (text in quotes and regex literals ignored). */
export function operatorsIn(code: string, language: Trace['language']): { op: string; meaning: string }[] {
  const ops: string[] = [];
  const add = (op: string) => {
    if (OPERATOR_WORDS[op] && !ops.includes(op)) ops.push(op);
  };
  if (language === 'javascript' || language === 'typescript') {
    try {
      for (const t of tokenizer(code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true })) {
        const label = t.type.label;
        if (label === 'regexp' || label === 'string' || label === 'template' || label === 'name' || label === 'num') continue;
        const text = code.slice(t.start, t.end);
        if (text === '!' || label === 'prefix' || label === '++/--' || label === '</>/<=/>=' || label === '==/!=/===/!==' || label === '&&' || label === '||' || label === '??' || label === '%' || label === '_=' || label === '=' || label === '**' || label === '?')
          add(text === '?' ? '?' : text);
      }
    } catch {
      // half a statement (a header line): fall back to the plain scan
      scanPlain(code).forEach(add);
    }
  } else {
    scanPlain(code, language === 'python').forEach(add);
  }
  return ops.map((op) => ({ op, meaning: OPERATOR_WORDS[op] }));
}

function scanPlain(code: string, python = false): string[] {
  const text = code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""').replace(python ? /#.*$/ : /\/\/.*$/, '');
  const found: { at: number; op: string }[] = [];
  const re = python ? /\*\*|\/\/|[<>!=]=|\+=|-=|\*=|\/=|[<>%]|(?<![<>!=])=(?!=)|\b(and|or|not|is|in)\b/g : /\+\+|--|&&|\|\||===|!==|[<>!=]=|\+=|-=|\*=|\/=|[<>%!]|(?<![<>!=])=(?!=)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) found.push({ at: m.index, op: m[0] });
  return found.map((f) => f.op);
}

// ---- values -----------------------------------------------------------------------------------------------

const UNKNOWN = Symbol('unknown');
type Value = unknown;

/** A value as the trace shows it, back as a real value (JavaScript-style text); UNKNOWN if not sure. */
function parseShown(text: string): Value | typeof UNKNOWN {
  if (text === '?' || text.includes('…') || text === 'function' || text === 'class') return UNKNOWN;
  if (text === 'undefined') return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return UNKNOWN;
  }
}

/** A real value shown the way JavaScript frames show it. */
function show(v: Value): string {
  if (v instanceof RegExp) return String(v);
  if (v === undefined) return 'undefined';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(show).join(', ')}]`;
  return String(v);
}

// ---- condition parts (JavaScript and TypeScript) ------------------------------------------------------------

class Unsupported extends Error {}

const STRING_METHODS = new Set(['includes', 'startsWith', 'endsWith', 'charAt', 'toLowerCase', 'toUpperCase', 'trim', 'indexOf', 'at']);
const ARRAY_METHODS = new Set(['includes', 'indexOf', 'at']);
const MATH = new Set(['abs', 'max', 'min', 'floor', 'ceil', 'round', 'sqrt']);

/**
 * Evaluates a condition from the recorded values, recording each part in evaluation order. Only operations with
 * no side effects are allowed; anything else throws Unsupported and the parts are left out.
 */
function evaluateParts(source: string, scope: Map<string, Value>): { result: Value; parts: Part[] } {
  const ast = parseExpressionAt(source, 0, { ecmaVersion: 'latest' }) as unknown as Node & Record<string, unknown>;
  if (ast.end !== source.length) throw new Unsupported('more than one expression');
  const parts: Part[] = [];
  const textOf = (n: Node) => source.slice(n.start, n.end);
  const record = (n: Node, v: Value) => {
    const expr = textOf(n);
    if (!parts.some((p) => p.expr === expr)) parts.push({ expr, value: show(v) });
    return v;
  };

  const ev = (n: Node & Record<string, unknown>): Value => {
    switch (n.type) {
      case 'Literal':
        return 'regex' in n && n.regex ? new RegExp((n.regex as { pattern: string; flags: string }).pattern, (n.regex as { flags: string }).flags) : n.value;
      case 'Identifier': {
        const name = n.name as string;
        if (name === 'undefined') return undefined;
        if (!scope.has(name)) throw new Unsupported(`unknown ${name}`);
        return record(n, scope.get(name));
      }
      case 'MemberExpression': {
        const obj = n.object as Node & Record<string, unknown>;
        if (obj.type === 'Identifier' && (obj.name === 'Math' || obj.name === 'Number')) throw new Unsupported('static member');
        const target = ev(obj) as Record<string | number, unknown>;
        const key = n.computed ? ev(n.property as Node & Record<string, unknown>) : ((n.property as Record<string, unknown>).name as string);
        if (target === null || target === undefined) throw new Unsupported('member of nothing');
        if (key === 'length' && (typeof target === 'string' || Array.isArray(target))) return record(n, target.length);
        if (typeof target === 'string' || Array.isArray(target)) {
          if (typeof key !== 'number') throw new Unsupported('member');
          return record(n, (target as ArrayLike<unknown>)[key]);
        }
        if (typeof target === 'object' && Object.prototype.hasOwnProperty.call(target, key as string)) return record(n, target[key as string]);
        throw new Unsupported('member');
      }
      case 'UnaryExpression': {
        const v = ev(n.argument as Node & Record<string, unknown>);
        const op = n.operator as string;
        const out = op === '!' ? !v : op === '-' ? -(v as number) : op === '+' ? +(v as number) : op === 'typeof' ? typeof v : (() => { throw new Unsupported(op); })();
        return record(n, out);
      }
      case 'BinaryExpression': {
        const a = ev(n.left as Node & Record<string, unknown>) as number;
        const b = ev(n.right as Node & Record<string, unknown>) as number;
        const ops: Record<string, () => Value> = {
          '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b, '%': () => a % b, '**': () => a ** b,
          '<': () => a < b, '<=': () => a <= b, '>': () => a > b, '>=': () => a >= b,
          '===': () => a === b, '!==': () => a !== b,
          // eslint-disable-next-line eqeqeq
          '==': () => a == b, '!=': () => a != b,
        };
        const f = ops[n.operator as string];
        if (!f) throw new Unsupported(n.operator as string);
        return record(n, f());
      }
      case 'LogicalExpression': {
        const a = ev(n.left as Node & Record<string, unknown>);
        const op = n.operator as string;
        // short-circuit: the right side is not evaluated (and not recorded) when the left decides
        if ((op === '&&' && !a) || (op === '||' && a) || (op === '??' && a !== null && a !== undefined)) return record(n, a);
        return record(n, ev(n.right as Node & Record<string, unknown>));
      }
      case 'ConditionalExpression':
        return record(n, ev(n.test as Node & Record<string, unknown>) ? ev(n.consequent as Node & Record<string, unknown>) : ev(n.alternate as Node & Record<string, unknown>));
      case 'CallExpression': {
        const callee = n.callee as Node & Record<string, unknown>;
        if (callee.type !== 'MemberExpression' || callee.computed) throw new Unsupported('call');
        const method = (callee.property as Record<string, unknown>).name as string;
        const args = (n.arguments as (Node & Record<string, unknown>)[]).map(ev);
        const objNode = callee.object as Node & Record<string, unknown>;
        if (objNode.type === 'Identifier' && objNode.name === 'Math' && MATH.has(method)) return record(n, (Math as unknown as Record<string, (...a: number[]) => number>)[method](...(args as number[])));
        const obj = ev(objNode);
        if (obj instanceof RegExp && method === 'test' && !obj.global && !obj.sticky) return record(n, obj.test(String(args[0])));
        if (typeof obj === 'string' && STRING_METHODS.has(method)) return record(n, (obj as unknown as Record<string, (...a: unknown[]) => unknown>)[method](...args));
        if (Array.isArray(obj) && ARRAY_METHODS.has(method)) return record(n, (obj as unknown as Record<string, (...a: unknown[]) => unknown>)[method](...args));
        throw new Unsupported(`call ${method}`);
      }
      default:
        throw new Unsupported(n.type);
    }
  };
  const result = ev(ast);
  return { result, parts };
}

/** The scope for a condition: the running frame's variables over the bottom (global) frame's. */
function scopeOf(step: TraceStep): Map<string, Value> | null {
  const scope = new Map<string, Value>();
  const frames = [step.frames[0], step.frames[step.frames.length - 1]];
  for (const f of frames) {
    if (!f) continue;
    for (const [k, v] of Object.entries(f.vars)) {
      const parsed = parseShown(v);
      if (parsed !== UNKNOWN) scope.set(k, parsed);
      else scope.delete(k);
    }
  }
  return scope;
}

/** The inside of a negation: "!x" -> "x", "!(a && b)" -> "a && b", "not x" -> "x"; otherwise null. */
export function negated(expr: string): string | null {
  const e = expr.trim();
  if (e.startsWith('!(') && e.endsWith(')')) return e.slice(2, -1).trim();
  if (e.startsWith('!') && !e.startsWith('!=')) return e.slice(1).trim();
  if (e.startsWith('not ')) return e.slice(4).trim();
  return null;
}

/** Each part of a condition with its value, only when the evaluation reproduces the result the run recorded. */
export function conditionParts(trace: Trace, index: number, condition: string, actual: boolean): Part[] | undefined {
  const step = trace.steps[index];
  const recorded = step.parts;
  if (recorded?.length) {
    // Python: recorded by the tracer during the real run; the whole condition is the last part
    const whole = recorded[recorded.length - 1].value;
    const truthy = !['False', 'None', '0', '0.0', "''", '""', '[]', '{}', '()', 'set()'].includes(whole);
    return truthy === actual ? recorded : undefined;
  }
  if (trace.language !== 'javascript' && trace.language !== 'typescript') return undefined;
  const scope = scopeOf(step);
  if (!scope) return undefined;
  try {
    const { result, parts } = evaluateParts(condition, scope);
    return !!result === actual ? parts : undefined;
  } catch {
    return undefined;
  }
}

// ---- the facts -------------------------------------------------------------------------------------------------

const INDEX_NAMES = /^(i|j|k|l|r|p|q|left|right|lo|hi|low|high|mid|start|end|idx|index|pos|slow|fast|front|back|top|head|tail)$/;

function changesOf(trace: Trace, index: number): StepFacts['changes'] {
  const step = trace.steps[index];
  const top = step.frames[step.frames.length - 1];
  if (!top) return [];
  // the same frame's previous step (a call in between does not count)
  let j = index - 1;
  while (j >= 0) {
    const s = trace.steps[j];
    if (s.frames.length < step.frames.length) {
      j = -1;
      break;
    }
    if (s.frames.length === step.frames.length && s.frames[s.frames.length - 1]?.name === top.name) break;
    j--;
  }
  const before = step.kind === 'call' || j < 0 ? undefined : trace.steps[j].frames[trace.steps[j].frames.length - 1]?.vars;
  return Object.entries(top.vars)
    .filter(([, v]) => v !== '?' && v !== 'function' && v !== 'class')
    .filter(([k, v]) => !before || before[k] !== v)
    .map(([name, after]) => ({ name, ...(before && before[name] !== undefined && before[name] !== '?' ? { before: before[name] } : {}), after }));
}

/** The list a step looks at and the index variables pointing into it (also drawn under the list's boxes). */
export function arrayOf(trace: Trace, index: number): StepFacts['array'] {
  const step = trace.steps[index];
  const vars = step.frames[step.frames.length - 1]?.vars ?? {};
  const listName = trace.listView?.list && vars[trace.listView.list] !== undefined ? trace.listView.list : undefined;
  // the list StepViz shows, else a list this line indexes with [ ], else one the program indexes anywhere
  const code = trace.source.split('\n')[step.line - 1] ?? '';
  const isList = (k: string) => /^\[/.test(vars[k] ?? '');
  const indexed = (k: string, text: string) => new RegExp(`\\b${k.replace(/\$/g, '\\$')}\\s*\\[`).test(text);
  const name = listName ?? Object.keys(vars).find((k) => isList(k) && indexed(k, code)) ?? Object.keys(vars).find((k) => isList(k) && indexed(k, trace.source));
  if (!name) return undefined;
  const items = step.list?.values ?? (() => {
    const parsed = parseShown(vars[name]);
    return Array.isArray(parsed) ? parsed.map(show) : null;
  })();
  if (!items) return undefined;
  // index variables: used inside name[...] anywhere in the program, or a usual index name, with an int value in range
  const used = new Set<string>();
  for (const m of trace.source.matchAll(new RegExp(`\\b${name}\\s*\\[([^\\]]+)\\]`, 'g'))) for (const id of m[1].match(/[A-Za-z_]\w*/g) ?? []) used.add(id);
  const indexes = Object.entries(vars)
    .filter(([k, v]) => (used.has(k) || INDEX_NAMES.test(k)) && /^-?\d+$/.test(v) && +v >= 0 && +v < items.length)
    .map(([k, v]) => ({ name: k, index: +v }));
  return { name, items, indexes };
}

function stepTypeOf(step: TraceStep, code: string, changes: StepFacts['changes'], swaps: Set<number>): StepType {
  if ((step.kind === 'assign' || step.kind === 'swap') && swaps.has(step.line)) return 'swap';
  switch (step.kind) {
    case 'assign': {
      if (changes.length === 1 && /(\+\+|--|\+=\s*1\b|-=\s*1\b)/.test(code) && /^-?\d+$/.test(changes[0].after)) return 'increment';
      return 'assign';
    }
    case 'input':
      return 'assign';
    case 'print':
      return 'print';
    case 'branch-taken':
    case 'branch-skipped':
    case 'switch-case':
      return 'condition';
    case 'loop-start':
      return 'loop-enter';
    case 'loop-next':
      return 'loop-check';
    case 'loop-end':
      return 'loop-exit';
    case 'call':
      return 'call';
    case 'return':
      return 'return';
    case 'swap':
      return 'swap';
    default:
      return 'other';
  }
}

/** "left < right" with values: "left (0) < right (6)"; members and lookups too ("items.length (3)", "arr[left] ("a")"). */
function withValues(condition: string, values: Record<string, string>, parts?: Part[]): string {
  const known = new Map<string, string>(Object.entries(values).filter(([, v]) => v !== '?'));
  for (const p of parts ?? []) known.set(p.expr, p.value);
  return condition.replace(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\[[^\]]+\])*/g, (ref) => {
    const v = known.get(ref);
    // an array's whole value is noise in a condition; its length or item is what matters
    return v !== undefined && !/^\[/.test(v) ? `${ref} (${v})` : ref;
  });
}

/** Split at commas that are not inside brackets. */
function splitTop(text: string): string[] {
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
  out.push(cur.trim());
  return out;
}

/** Lines that swap two values: a temp-variable triple (t = A; A = B; B = t), [a, b] = [b, a], or a, b = b, a. */
export function swapLines(source: string): Set<number> {
  const lines = source.split('\n').map((l) => l.trim().replace(/;$/, '').replace(/^(?:const|let|var|int|long|double|float|char|String|auto)\s+/, ''));
  const out = new Set<number>();
  const assign = (l: string): [string, string] | null => {
    const m = l.match(/^(.+?)\s*(?<![=!<>+\-*/%])=(?!=)\s*(.+)$/);
    return m ? [m[1].trim(), m[2].trim()] : null;
  };
  for (let i = 0; i + 2 < lines.length; i++) {
    const [a, b, c] = [assign(lines[i]), assign(lines[i + 1]), assign(lines[i + 2])];
    if (a && b && c && b[0] === a[1] && c[0] === b[1] && c[1] === a[0]) [i, i + 1, i + 2].forEach((k) => out.add(k + 1));
  }
  lines.forEach((l, i) => {
    const m = assign(l);
    if (!m) return;
    const strip = (x: string) => x.replace(/^\[(.*)\]$/, '$1').replace(/^\((.*)\)$/, '$1');
    const left = splitTop(strip(m[0]));
    const right = splitTop(strip(m[1]));
    if (left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0] && left[0] !== left[1]) out.add(i + 1);
  });
  return out;
}

/** The round of the loop on this step's line, counted from its last start in this frame. */
function roundOf(trace: Trace, index: number): number {
  const step = trace.steps[index];
  let round = 0;
  for (let k = index; k >= 0; k--) {
    const s = trace.steps[k];
    if (s.line !== step.line || s.frames.length !== step.frames.length) continue;
    if (s.kind === 'loop-next') round++;
    if (s.kind === 'loop-start') return round + 1;
  }
  return Math.max(1, round);
}

function nextOf(trace: Trace, index: number, type: StepType, result: boolean | undefined): StepFacts['next'] {
  const step = trace.steps[index];
  const nxt = trace.steps[index + 1];
  if (!nxt) return undefined;
  const at = `line ${nxt.line}`;
  let why: string;
  if (type === 'condition') {
    const d = step.detail ?? {};
    why = result ? `the condition is true, so the code inside it runs (${at})` : d.toElse ? `the condition is false, so the else part is checked next (${at})` : `the condition is false, so its code is skipped (${at})`;
  } else if (type === 'loop-enter' || type === 'loop-check') why = `the loop condition is true, so the loop body runs (${at})`;
  else if (type === 'loop-exit')
    why = /\bbreak\b/.test(trace.source.split('\n')[(trace.steps[index - 1]?.line ?? 0) - 1] ?? '')
      ? `a break statement left the loop, so the program carries on after it (${at})`
      : `the loop is over, so the program carries on after it (${at})`;
  else if (type === 'call') why = `the called function starts (${at})`;
  else if (type === 'return') why = `the function is finished; the caller carries on (${at})`;
  else if (nxt.frames.length > step.frames.length) why = `a function is called (${at})`;
  else why = `the next line runs (${at})`;
  return { line: nxt.line, why };
}

export function stepFactsOf(trace: Trace, index: number): StepFacts {
  const step = trace.steps[index];
  const code = (trace.source.split('\n')[step.line - 1] ?? '').trim();
  const top = step.frames[step.frames.length - 1];
  const values = Object.fromEntries(Object.entries(top?.vars ?? {}).filter(([, v]) => v !== '?' && v !== 'function' && v !== 'class'));
  const changes = changesOf(trace, index);
  const stepType = stepTypeOf(step, code, changes, swapLines(trace.source));
  const prev = index > 0 ? trace.steps[index - 1] : undefined;
  const facts: StepFacts = {
    language: trace.language,
    step: index + 1,
    total: trace.steps.length,
    stepType,
    line: step.line,
    code,
    operators: operatorsIn(code, trace.language),
    frame: top?.name ?? 'Global',
    changes,
    values,
  };
  const array = arrayOf(trace, index);
  if (array) facts.array = array;
  const cond = step.detail?.condition;
  let result: boolean | undefined;
  if (stepType === 'condition' && cond) {
    result = step.kind === 'branch-taken' || (step.kind === 'switch-case' && !!step.detail?.caseLabel);
    const parts = conditionParts(trace, index, cond, result);
    facts.condition = { text: cond, result, ...(parts ? { parts } : {}) };
  }
  if (stepType === 'loop-enter' || stepType === 'loop-check' || stepType === 'loop-exit') {
    result = stepType !== 'loop-exit';
    const round = roundOf(trace, index);
    facts.loop = { result, round, ...(step.detail?.loopVar ? { variable: step.detail.loopVar } : {}) };
    if (cond) {
      let parts = conditionParts(trace, index, cond, result);
      if (stepType === 'loop-exit') {
        // left with break: the condition is still true (the previous line was a break)
        const stillTrue = conditionParts(trace, index, cond, true);
        const prevCode = prev ? (trace.source.split('\n')[prev.line - 1] ?? '') : '';
        if (stillTrue || /\bbreak\b/.test(prevCode)) {
          facts.loop.endedBy = 'break';
          parts = stillTrue;
        } else facts.loop.endedBy = 'condition';
      }
      const shownResult = facts.loop.endedBy === 'break' ? true : result;
      if (facts.loop.endedBy !== 'break') facts.condition = { text: cond, result, ...(parts ? { parts } : {}) };
      if (parts || facts.loop.endedBy !== 'break') facts.loop.withValues = `${withValues(cond, values, parts)} -> ${shownResult}`;
    } else if (stepType === 'loop-exit') facts.loop.endedBy = 'condition';
  }
  const printed = step.output.slice(prev?.output.length ?? 0).replace(/\n$/, '');
  if (printed && step.output.startsWith(prev?.output ?? '')) facts.printed = printed;
  if (stepType === 'return' && top?.returns) facts.returns = top.returns;
  if (stepType === 'call' && top) facts.call = top.name;
  const next = nextOf(trace, index, stepType, result);
  if (next) facts.next = next;
  return facts;
}
