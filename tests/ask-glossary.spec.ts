// "Ask about this" (owner, 2026-12-06): the built-in glossary and question parsing. Every example parses; the
// runnable ones run in StepViz's own JavaScript tracer or in Python (Pyodide), and what a comment says a line
// prints ("// 10", "# [4, 16]") is what it really prints.
import { test, expect } from '@playwright/test';
import { dirname } from 'node:path';
import { createRequire } from 'node:module';
import { parse } from 'acorn';
import ts from 'typescript';
import { loadPyodide } from 'pyodide';
import { runJs } from '../src/runner/js/runtime';
import { GLOSSARY, conceptIn, conceptById, suggestionsFor, seenIn, exampleFor } from '../src/ask/glossary';
import { routeQuestion, conceptLookup, type AskContext } from '../src/ask/intent';
import { REVERSE_DESTRUCTURE } from './ai/programs';

/** What a trailing comment says the line prints: "// 1: odd" -> "1", "# 10" -> "10"; null if it is not a claim. */
function claim(line: string, python: boolean): { call: boolean; text: string } | null {
  const m = python ? line.match(/^(.*?\bprint\(.*\))\s*#\s*(.+)$/) : line.match(/^(.*?\bconsole\.log\(.*\);?)\s*\/\/\s*(.+)$/);
  if (!m) return null;
  let text = m[2].trim().replace(/\s*\([^)]*\)$/, '').replace(/:\s+[a-z].*$/, '').replace(/,\s+(not an error|a moment later|then .*)$/, '');
  if (/^(as text|same list|new text)/.test(text)) return null;
  text = text.replace(/^(.*?)\s+\((as text|Python counts back from -1)\)$/, '$1');
  return { call: true, text };
}

test(`the glossary has at least 60 concepts, each complete, with unique ids and aliases`, () => {
  expect(GLOSSARY.length).toBeGreaterThanOrEqual(60);
  const ids = new Set<string>();
  const aliases = new Map<string, string>();
  for (const c of GLOSSARY) {
    expect(ids.has(c.id), c.id).toBe(false);
    ids.add(c.id);
    expect(c.meaning.length, c.id).toBeGreaterThan(20);
    expect(c.analogy, c.id).toMatch(/^(Like |[A-Za-z]+ is |A [a-z]+ is |== asks|break is |let is |undefined is |Spread is |A stack is |enumerate is )/);
    expect(c.examples.length, c.id).toBeGreaterThan(0);
    for (const e of c.examples) expect(e.code.split('\n').length, `${c.id} example`).toBeLessThanOrEqual(5);
    for (const a of c.aliases) {
      expect(a, a).toBe(a.toLowerCase());
      expect(aliases.get(a), `alias "${a}" in ${c.id} and ${aliases.get(a)}`).toBeUndefined();
      aliases.set(a, c.id);
    }
  }
  // JavaScript / TypeScript and Python both covered
  expect(GLOSSARY.filter((c) => c.examples.some((e) => e.language === 'python')).length).toBeGreaterThanOrEqual(40);
  expect(GLOSSARY.filter((c) => c.examples.some((e) => e.language !== 'python')).length).toBeGreaterThanOrEqual(50);
});

test('every JavaScript / TypeScript example parses; runnable ones run and print what their comments say', () => {
  const problems: string[] = [];
  for (const c of GLOSSARY)
    for (const e of c.examples) {
      if (e.language === 'python') continue;
      if (e.language === 'typescript') {
        const sf = ts.createSourceFile('x.ts', e.code, ts.ScriptTarget.Latest, true);
        const diags = (sf as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics;
        if (diags.length) problems.push(`${c.id}: TypeScript does not parse`);
        continue;
      }
      try {
        parse(e.code, { ecmaVersion: 'latest', sourceType: 'script' });
      } catch (err) {
        problems.push(`${c.id}: ${String(err)}`);
        continue;
      }
      if (e.runs === false) continue;
      const r = runJs(e.code, { maxSteps: 2000, maxSeconds: 5 });
      if (r.status !== 'ok') {
        problems.push(`${c.id}: ${r.status} ${JSON.stringify(r).slice(0, 200)}`);
        continue;
      }
      const out = (r.steps.at(-1)?.output ?? '').replace(/\n$/, '').split('\n');
      const claims = e.code.split('\n').map((l) => claim(l, false)).filter((x) => x !== null);
      // one printed line per print call with a claim, in order (only when every print line has one)
      const prints = e.code.split('\n').filter((l) => /console\.log\(/.test(l));
      if (claims.length && claims.length === prints.length && out.length === prints.length)
        claims.forEach((cl, i) => {
          if (!out[i].startsWith(cl!.text) && out[i] !== cl!.text) problems.push(`${c.id}: prints "${out[i]}", the comment says "${cl!.text}"`);
        });
    }
  expect(problems).toEqual([]);
});

test('every Python example runs (except the ones marked) and prints what its comments say', async () => {
  test.setTimeout(120_000);
  const indexURL = dirname(createRequire(import.meta.url).resolve('pyodide/pyodide.mjs')) + '/';
  const py = await loadPyodide({ indexURL, env: { PYTHONHASHSEED: '0' } });
  const problems: string[] = [];
  for (const c of GLOSSARY)
    for (const e of c.examples) {
      if (e.language !== 'python') continue;
      py.globals.set('code', e.code);
      const compiled = py.runPython('import ast\ntry:\n    ast.parse(code); r = "ok"\nexcept SyntaxError as err:\n    r = str(err)\nr');
      if (compiled !== 'ok') {
        problems.push(`${c.id}: ${compiled}`);
        continue;
      }
      if (e.runs === false) continue;
      const out = py.runPython(`import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    exec(code, {})\nbuf.getvalue()`) as string;
      const lines = out.replace(/\n$/, '').split('\n');
      const claims = e.code.split('\n').map((l) => claim(l, true)).filter((x) => x !== null);
      const prints = e.code.split('\n').filter((l) => /\bprint\(/.test(l));
      if (claims.length && claims.length === prints.length && lines.length === prints.length)
        claims.forEach((cl, i) => {
          if (!lines[i].startsWith(cl!.text) && lines[i] !== cl!.text) problems.push(`${c.id}: prints "${lines[i]}", the comment says "${cl!.text}"`);
        });
    }
  expect(problems).toEqual([]);
});

const ctx = (selected: number | null = null, names: string[] = []): AskContext => ({ selected, lineCount: 20, stepCount: 27, names });
const route = (q: string, selected: number | null = null, names: string[] = []) => routeQuestion(q, ctx(selected, names));

test('a concept lookup only when the whole question is one: at least 30 phrasings', () => {
  const cases: [string, string][] = [
    ['what is a closure?', 'closure'],
    ['What are closures', 'closure'],
    ['explain recursion', 'recursion'],
    ['what is hoisting', 'hoisting'],
    ['what is a regex?', 'regex'],
    ['explain regular expressions', 'regex'],
    ['what is destructuring?', 'destructuring'],
    ['what is async/await', 'async-await'],
    ['what is a promise', 'promise'],
    ['what is a pointer', 'pointer'],
    ['array vs list', 'array'],
    ['what is big-O', 'big-o'],
    ['what is time complexity', 'big-o'],
    ['what is the this keyword', 'this'],
    ['what is scope', 'scope'],
    ['what is a template literal', 'template-literal'],
    ['what is the difference between let and var', 'let-var'],
    ['=== vs ==', 'equality'],
    ['what is a ternary operator', 'ternary'],
    ['what is the spread operator', 'spread-rest'],
    ['explain list comprehension', 'list-comprehension'],
    ['what is a tuple', 'tuple'],
    ['what is a dict', 'dictionary'],
    ['what is a hash map', 'dictionary'],
    ['what is an f-string', 'f-string'],
    ['what is self', 'self'],
    ['what is __init__', 'constructor'],
    ['what is a lambda', 'lambda'],
    ['define generator', 'generator'],
    ['what is a decorator', 'decorator'],
    ['what is modulo', 'modulo'],
    ['what is a callback', 'callback'],
    ['explain the event loop', 'event-loop'],
    ['what is optional chaining', 'optional-chaining'],
    ['what is null vs undefined', 'null-undefined'],
    ['what is an off by one error', 'off-by-one'],
    ['explain try catch', 'try-catch'],
    ['what is inheritance', 'inheritance'],
    ['what are generics', 'generics'],
    ['what is a while loop', 'while-loop'],
    ['what is a number in programming?', 'number'],
    ['explain the concept of a loop', 'loop'],
  ];
  const wrong = cases
    .filter(([q, id]) => {
      const i = route(q);
      return !((i.kind === 'concept' || i.kind === 'symbol') && i.id === id);
    })
    .map(([q, id]) => `${q} -> ${JSON.stringify(route(q))} (want ${id})`);
  expect(wrong).toEqual([]);
  expect(cases.length).toBeGreaterThanOrEqual(30);
});

test('a stray word never opens a glossary card: those questions go to the AI', () => {
  for (const q of ['what is a number?', 'what is a variable', 'how does a recursive function work', 'which number is bigger, 7 or 9?', 'give me a number between 1 and 10', 'what is a closure that counts clicks?', 'is a list faster than a set for lookups?', 'what is the capital of France?', 'why is the sky blue', 'what time is it in Tokyo']) {
    expect(route(q).kind, q).toBe('general');
  }
  expect(conceptLookup('what is a number?')).toBeNull();
  expect(conceptLookup('what is a number in python')).toBe('number');
  expect(route('what is the capital of France?')).toEqual({ kind: 'general', topic: 'other' });
  expect(route('how do I reverse a list in python?')).toMatchObject({ kind: 'general', topic: 'programming' });
});

test('code requests', () => {
  for (const q of ['write program to print fibonacci number', 'Write a program that prints the first 10 primes', 'can you write a function to reverse a string', 'give me code for bubble sort', 'implement binary search', 'show me an example program with a while loop'])
    expect(route(q), q).toMatchObject({ kind: 'code', task: q });
  expect(route('what does this code do', 7).kind).toBe('program');
});

test('questions about the program: this, line N, step N, a variable, the output, my code', () => {
  const names = ['reverseString', 'arr', 'left', 'right', 's'];
  for (const q of ['explain this', 'Explain this line', 'what does this do?', 'what does this line do', 'why?', 'what is this', 'explain it', 'what is happening here', 'what does this mean']) {
    expect(route(q, 7), q).toEqual({ kind: 'program', target: { kind: 'line', line: 7, mode: 'explain' } });
    expect(route(q, null), q).toEqual({ kind: 'need-line' });
  }
  expect(route('why was this line skipped?', 8)).toEqual({ kind: 'program', target: { kind: 'line', line: 8, mode: 'skipped' } });
  expect(route("why didn't this run", 8)).toEqual({ kind: 'program', target: { kind: 'line', line: 8, mode: 'skipped' } });
  expect(route('what does this symbol mean', 8)).toEqual({ kind: 'program', target: { kind: 'line', line: 8, mode: 'symbol' } });
  expect(route('explain line 12')).toEqual({ kind: 'program', target: { kind: 'line', line: 12, mode: 'explain' } });
  expect(route('explain line 40')).toEqual({ kind: 'bad-line', line: 40, count: 20 });
  expect(route('what happens at step 9?')).toEqual({ kind: 'program', target: { kind: 'step', step: 9 } });
  expect(route('explain this step')).toEqual({ kind: 'program', target: { kind: 'step', step: 0 } });
  expect(route('step 99')).toEqual({ kind: 'bad-step', step: 99, count: 27 });
  expect(route('what is arr now?', null, names)).toEqual({ kind: 'program', target: { kind: 'variable', name: 'arr' } });
  expect(route('why does right go down?', null, names)).toEqual({ kind: 'program', target: { kind: 'variable', name: 'right' } });
  expect(route('what does my code print?', null, names)).toEqual({ kind: 'program', target: { kind: 'output' } });
  expect(route('what is the output', null, names)).toEqual({ kind: 'program', target: { kind: 'output' } });
  expect(route('what does my program do?', null, names)).toEqual({ kind: 'program', target: { kind: 'whole' } });
  // the owner's phrasings (2026-12-06): program questions, answered from the run
  expect(route('can you explain this program', null, names)).toEqual({ kind: 'program', target: { kind: 'whole' } });
  expect(route('Could you explain this program?', 7, names)).toEqual({ kind: 'program', target: { kind: 'whole' } });
  expect(route('what does this code do', null, names)).toEqual({ kind: 'program', target: { kind: 'whole' } });
  expect(route('what is the output', null, names)).toEqual({ kind: 'program', target: { kind: 'output' } });
  expect(route('explain this step', 7, names)).toEqual({ kind: 'program', target: { kind: 'step', step: 0 } });
  // a single letter "a" or "I" is not a variable; asking for a change is general (not checked), not (a)
  expect(route('what is a closure', null, ['a'])).toEqual({ kind: 'concept', id: 'closure' });
  expect(route('how can I make my code faster?', null, names)).toMatchObject({ kind: 'general', topic: 'programming' });
  // a concept named next to "this" still counts as a concept
  expect(route('what does && mean')).toMatchObject({ id: 'logical-operators' });
  expect(route('what is =>')).toMatchObject({ id: 'arrow-function' });
});

test('typos are only suggested when AI is off ("closer" -> closure); the question itself goes to the AI', () => {
  expect(route('what is a closer')).toMatchObject({ kind: 'general', suggest: expect.arrayContaining(['closure']) });
  expect(route('what is recurion')).toMatchObject({ kind: 'general', suggest: ['recursion'] });
  expect(suggestionsFor('closure')).toEqual([]);
});

test('glossary lookups and "seen in your program": the lines that use the concept', () => {
  const regex = conceptById('regex')!;
  expect(seenIn(regex, REVERSE_DESTRUCTURE, 'javascript')).toEqual([7, 9]);
  expect(seenIn(conceptById('destructuring')!, REVERSE_DESTRUCTURE, 'javascript')).toEqual([12]);
  expect(seenIn(conceptById('while-loop')!, REVERSE_DESTRUCTURE, 'javascript')).toEqual([6]);
  expect(seenIn(conceptById('closure')!, REVERSE_DESTRUCTURE, 'javascript')).toEqual([]);
  expect(seenIn(conceptById('list-comprehension')!, 'nums = [1, 2]\nsq = [n * n for n in nums]\n# [x for x in y]', 'python')).toEqual([2]);
  expect(exampleFor(conceptById('loop')!, 'python').language).toBe('python');
  expect(exampleFor(conceptById('loop')!, 'typescript').language).toBe('javascript');
  expect(conceptIn('=>')).toBe('arrow-function');
});
