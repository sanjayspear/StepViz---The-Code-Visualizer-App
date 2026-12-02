// Practice P3: every worked answer passes all the tests of its question in every language the
// question has, through the same harnesses as the app, and runs in the visualiser (Node).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import type { Parser } from 'web-tree-sitter';
import type { CodeLanguage } from '../src/examples';
import { contentFor } from '../src/practice/content';
import type { PracticeContent } from '../src/practice/content/types';
import { PYTHON_WORDS } from '../src/practice/content/javascript/shared';
import { ANSWERS, answerCode, answerSource } from '../src/practice/answers';
import { checkJs, type JsForbid } from '../src/practice/jsHarness';
import { checkJavaAnswer } from '../src/practice/javaHarness';
import { checkCppAnswer } from '../src/practice/cppHarness';
import { runJava } from '../src/runner/java/interpreter';
import { runCpp } from '../src/runner/cpp/interpreter';
import { createParser } from '../src/runner/treeSitter';
import { compileTs, type TsLibFiles } from '../src/runner/ts/compile';
import { readdirSync } from 'node:fs';
import type { CheckResult } from '../src/runner/protocol';

const tsLibDir = join(import.meta.dirname, '../node_modules/typescript/lib');
const TS_LIBS: TsLibFiles = {};
for (const f of readdirSync(tsLibDir)) if (/^lib\.(es5|es20\d\d|decorators)[\w.]*\.d\.ts$/.test(f) && !f.includes('.full.')) TS_LIBS[f] = readFileSync(join(tsLibDir, f), 'utf8');

const LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java', 'cpp', 'c'];
const engine = 'node_modules/web-tree-sitter/web-tree-sitter.wasm';
let java: Parser;
let cpp: Parser;
let c: Parser;
let checkPy: (source: string, spec: string, seconds: number) => string;
test.beforeAll(async () => {
  java = await createParser({ engine, grammar: 'node_modules/tree-sitter-java/tree-sitter-java.wasm' });
  cpp = await createParser({ engine, grammar: 'node_modules/tree-sitter-cpp/tree-sitter-cpp.wasm' });
  c = await createParser({ engine, grammar: 'node_modules/tree-sitter-c/tree-sitter-c.wasm' });
  const py = await loadPyodide();
  py.runPython(readFileSync(join(import.meta.dirname, '../src/runner/tracer.py'), 'utf8'));
  py.runPython(readFileSync(join(import.meta.dirname, '../src/practice/harness.py'), 'utf8'));
  py.runPython('lock_down()');
  checkPy = py.globals.get('check');
});

function check(language: CodeLanguage, source: string, content: PracticeContent): CheckResult {
  const spec = { tests: content.tests, forbid: content.forbid as JsForbid | undefined };
  if (language === 'python') return JSON.parse(checkPy(source, JSON.stringify(spec), 5));
  if (language === 'javascript') return checkJs(source, spec, { maxSeconds: 5 });
  if (language === 'typescript') {
    // The whole answer program (starter + answer) passes TypeScript's strict check, then the tests.
    const compiled = compileTs(source, TS_LIBS);
    if (!compiled.ok) return { status: 'syntax-error', results: [], error: compiled.error };
    return checkJs(compiled.js, spec, { maxSeconds: 5 });
  }
  if (language === 'java') return checkJavaAnswer(java, source, spec, { maxSeconds: 10 });
  return checkCppAnswer(language === 'c' ? c : cpp, source, spec, { maxSeconds: 10, dialect: language === 'c' ? 'c' : 'cpp' });
}

for (const a of ANSWERS) {
  test(`Q${a.id}: the worked answer is well written`, () => {
    expect(a.idea, 'the idea ends with a real-life comparison').toMatch(/ Like [^.]+[.!]$/);
    expect(a.steps.length, 'a plan of 3 to 6 steps').toBeGreaterThanOrEqual(3);
    expect(a.steps.length).toBeLessThanOrEqual(6);
    expect(a.traps.length, 'at least one trap').toBeGreaterThan(0);
    expect(a.speed).toMatch(/^O\(/);
    // The code from the reference solutions gets its line-by-line comments from keyLines.
    if (!a.code) expect(a.keyLines?.length ?? 0, 'at least one key-line comment').toBeGreaterThan(0);
    const text = [a.idea, ...a.steps, ...a.traps, a.speed].join('\n');
    expect(text).not.toMatch(/TODO|\bAI\b|ChatGPT|as an AI/i);
    expect(a.steps.every((s) => /[.!?:]$/.test(s)), 'each step is a sentence').toBe(true);
    // The idea, plan and traps are the same for every language: anything about one language is a note.
    expect([a.idea, ...a.steps, ...a.traps, a.speed].join('\n'), 'no language names outside the notes').not.toMatch(/\b(Python|JavaScript|Java)\b|C\+\+|\b[Ii]n C\b|\bC has\b/);
  });

  for (const language of LANGUAGES) {
    const content = contentFor(a.id, language);
    if (!content) continue;
    if (a.languages && !a.languages.includes(language)) {
      test(`Q${a.id} ${language}: no worked answer (not asked for in this language)`, () => {
        expect(answerCode(a.id, language)).toBeNull();
      });
      continue;
    }
    test(`Q${a.id} ${language}: the worked answer passes every test and runs in the visualiser`, () => {
      const source = answerCode(a.id, language);
      expect(source, `an answer in ${language} (the question has ${language} content)`).toBeTruthy();
      // Every key-line comment lands on a line of this language's code.
      expect(answerSource(a, language)!.missed, 'key lines with no matching line').toEqual([]);
      const r = check(language, source!, content);
      expect(r.status, JSON.stringify(r)).toBe('ok');
      for (const t of r.results) expect(t.passed, `${t.call}: expected ${t.expected}, got ${t.got} ${t.problem ?? ''} ${t.message ?? ''}`).toBe(true);
      // Only the language's own words in the code.
      if (language !== 'python') expect(source!.replace(/\/\/.*$/gm, '')).not.toMatch(/\bdef \w+\(|\bself\b|\bTrue\b|\bFalse\b|\bNone\b/);
      if (language === 'javascript' || language === 'typescript' || language === 'python' || a.noVisualize) return; // their visualisers are checked in the app's own tests
      const shown =
        language === 'java' ? runJava(java.parse(source!)!, { maxSteps: 2000, maxSeconds: 5 }) : runCpp((language === 'c' ? c : cpp).parse(source!)!, { maxSteps: 2000, maxSeconds: 5, dialect: language === 'c' ? 'c' : 'cpp' });
      expect(shown.status, JSON.stringify(shown.error)).toBe('ok');
    });
  }
}

test('the answers say nothing in Python words outside the Python code', () => {
  for (const a of ANSWERS) {
    const text = [a.idea, ...a.steps, ...a.traps, a.speed].join('\n');
    expect(text.match(PYTHON_WORDS)?.[0] ?? '', `Q${a.id}`).toBe('');
  }
});
