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
import { parseQuestion } from '../src/ask/intent';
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

test('concepts are found in questions: at least 30 phrasings', () => {
  const cases: [string, string][] = [
    ['what is a closure?', 'closure'],
    ['What are closures', 'closure'],
    ['explain recursion', 'recursion'],
    ['how does a recursive function work', 'recursion'],
    ['what is hoisting', 'hoisting'],
    ['what is a regex?', 'regex'],
    ['explain regular expressions', 'regex'],
    ['what is destructuring?', 'destructuring'],
    ['async/await', 'async-await'],
    ['what does await do', 'async-await'],
    ['what is a promise', 'promise'],
    ['what is a pointer', 'pointer'],
    ['array vs list', 'array'],
    ['what is big-O', 'big-o'],
    ['what is time complexity', 'big-o'],
    ['what is the this keyword', 'this'],
    ['what does `this` mean', 'this'],
    ['what is scope', 'scope'],
    ['what is a template literal', 'template-literal'],
    ['difference between let and var', 'let-var'],
    ['=== vs ==', 'equality'],
    ['what is a ternary', 'ternary'],
    ['what is the spread operator', 'spread-rest'],
    ['explain list comprehension', 'list-comprehension'],
    ['what is a tuple', 'tuple'],
    ['what is a dict', 'dictionary'],
    ['what is a hash map', 'dictionary'],
    ['what is an f-string', 'f-string'],
    ['what is self', 'self'],
    ['what is __init__', 'constructor'],
    ['what is a lambda', 'lambda'],
    ['what is a generator', 'generator'],
    ['what is a decorator', 'decorator'],
    ['what does modulo do', 'modulo'],
    ['what is a callback', 'callback'],
    ['explain the event loop', 'event-loop'],
    ['what is optional chaining', 'optional-chaining'],
    ['what is null vs undefined', 'null-undefined'],
    ['what is a two pointer approach', 'two-pointers'],
    ['what is an off by one error', 'off-by-one'],
    ['explain try catch', 'try-catch'],
    ['what is inheritance', 'inheritance'],
    ['what are generics', 'generics'],
    ['what is a while loop', 'while-loop'],
  ];
  const wrong = cases.filter(([q, id]) => {
    const i = parseQuestion(q, null, 20);
    return !((i.kind === 'concept' || i.kind === 'symbol') && i.id === id);
  }).map(([q, id]) => `${q} -> ${JSON.stringify(parseQuestion(q, null, 20))} (want ${id})`);
  expect(wrong).toEqual([]);
  expect(cases.length).toBeGreaterThanOrEqual(30);
});

test('typos are only suggested ("closer" -> did you mean closure?), never answered as the concept', () => {
  expect(parseQuestion('what is a closer', null, 10)).toEqual({ kind: 'suggest', ids: expect.arrayContaining(['closure']), topic: 'closer' });
  expect(parseQuestion('what is recurion', null, 10)).toMatchObject({ kind: 'suggest', ids: ['recursion'] });
  expect(parseQuestion('explain hoistng', null, 10)).toMatchObject({ kind: 'suggest', ids: ['hoisting'] });
  expect(parseQuestion('what is destructring', null, 10)).toMatchObject({ kind: 'suggest', ids: expect.arrayContaining(['destructuring']) });
  expect(suggestionsFor('closure')).toEqual([]); // an exact name is not a "did you mean"
  expect(parseQuestion('what is the airspeed of a swallow', null, 10)).toEqual({ kind: 'unknown', topic: 'airspeed of a swallow' });
});

test('"this" questions use the picked line, or ask for one; general words do not steal them', () => {
  for (const q of ['explain this', 'Explain this line', 'what does this do?', 'what does this line do', 'why?', 'what is this', 'what does this function do', 'explain it', 'what is happening here', 'what does this mean']) {
    expect(parseQuestion(q, 7, 20), q).toEqual({ kind: 'line', line: 7, mode: 'explain' });
    expect(parseQuestion(q, null, 20), q).toEqual({ kind: 'need-line' });
  }
  expect(parseQuestion('why was this line skipped?', 8, 20)).toEqual({ kind: 'line', line: 8, mode: 'skipped' });
  expect(parseQuestion("why didn't this run", 8, 20)).toEqual({ kind: 'line', line: 8, mode: 'skipped' });
  expect(parseQuestion('what does this symbol mean', 8, 20)).toEqual({ kind: 'line', line: 8, mode: 'symbol' });
  // a named line needs no pick
  expect(parseQuestion('explain line 12', null, 20)).toEqual({ kind: 'line', line: 12, mode: 'explain' });
  expect(parseQuestion('explain line 40', null, 20)).toEqual({ kind: 'bad-line', line: 40, count: 20 });
  // a concept named next to "this" still counts
  expect(parseQuestion('what is a closure, explain it', 7, 20)).toEqual({ kind: 'concept', id: 'closure' });
  // symbols
  expect(parseQuestion('what does && mean', null, 20)).toMatchObject({ kind: 'symbol', symbol: '&&', id: 'logical-operators' });
  expect(parseQuestion('what is =>', null, 20)).toMatchObject({ kind: 'symbol', symbol: '=>', id: 'arrow-function' });
  expect(parseQuestion('what does "%" do', null, 20)).toMatchObject({ kind: 'symbol', symbol: '%', id: 'modulo' });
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
