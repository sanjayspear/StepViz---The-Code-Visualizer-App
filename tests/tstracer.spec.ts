// TypeScript (owner, 2026-12-02): type-checked like tsc (strict), then run by the JavaScript tracer with
// the types blanked out, so every step points at the student's own line.
import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileTs, type TsLibFiles } from '../src/runner/ts/compile';
import { runJs } from '../src/runner/js/runtime';
import { EXAMPLES } from '../src/examples/index';
import { FACTORIAL_TS_TRACE } from '../src/examples/factorialTsTrace';
import { FACTORIAL_JS_TRACE } from '../src/examples/factorialJsTrace';
import { explainTrace } from '../src/trace/explainer';

const dir = join(import.meta.dirname, '../node_modules/typescript/lib');
const LIBS: TsLibFiles = {};
for (const f of readdirSync(dir)) if (/^lib\.(es5|es20\d\d|decorators)[\w.]*\.d\.ts$/.test(f) && !f.includes('.full.')) LIBS[f] = readFileSync(join(dir, f), 'utf8');

const opts = { maxSteps: 2000, maxSeconds: 5 };
function run(source: string) {
  const c = compileTs(source, LIBS);
  if (!c.ok) throw new Error(c.error.message);
  expect(c.js.split('\n').map((l) => l.length)).toEqual(source.split('\n').map((l) => l.length)); // same lines and columns
  return runJs(c.js, opts, source);
}
const problem = (source: string) => {
  const c = compileTs(source, LIBS);
  return c.ok ? null : c.error;
};

test('the four examples in TypeScript run exactly like their JavaScript versions', () => {
  for (const e of EXAMPLES) {
    const ts = run(e.tsSource);
    const js = runJs(e.jsSource, opts);
    expect(ts.status, e.id).toBe('ok');
    expect(ts.steps.map((s) => [s.line, s.frames, s.output, s.kind]), e.id).toEqual(js.steps.map((s) => [s.line, s.frames, s.output, s.kind]));
  }
});

test('the TypeScript Factorial fixture still matches the live tracer, and names TypeScript', () => {
  const live = run(FACTORIAL_TS_TRACE.source);
  const strip = (s: { line: number; frames: { returns?: string }[]; output: string }) => ({
    line: s.line,
    output: s.output,
    frames: s.frames.map((f) => ({ ...f, returns: f.returns ? 'returns' : undefined })),
  });
  expect(live.steps.map(strip)).toEqual(FACTORIAL_TS_TRACE.steps.map(strip));
  expect(FACTORIAL_TS_TRACE.steps[0].explain.what).toBe('TypeScript reads the function and saves factorial for later. Nothing runs yet.');
  expect(FACTORIAL_TS_TRACE.steps.slice(1).map((s) => s.explain)).toEqual(FACTORIAL_JS_TRACE.steps.slice(1).map((s) => s.explain));
});

test('type mistakes stay on Home with their line, in plain words', () => {
  expect(problem('let x: number = "hi";')).toEqual({ line: 1, message: 'Line 1: x is a number box, so it can\'t hold "hi".' });
  expect(problem('function f(n) {\n  return n;\n}')).toEqual({ line: 1, message: 'Line 1: TypeScript needs to know what kind of value n is: write its type after the name, like n: number or n: string.' });
  expect(problem('console.log(y);')?.message).toBe('Line 1: y is used but never declared.');
  expect(problem('const a = 1;\na = 2;')?.message).toBe('Line 2: a is a const, so it can\'t be given a new value (use let if it changes).');
  expect(problem('function f(a: number) {}\nf("x");')?.message).toBe('Line 2: This value is a string, but the function expects a number here.');
  expect(problem('function f(a: number) {}\nf(1, 2);')?.message).toBe('Line 2: This function takes 1 value, not 2.');
  expect(problem('let s: string | null = null;\nconsole.log(s.length);')?.message).toBe('Line 2: s might be null here: check it first, like if (s !== null).');
  expect(problem('interface P { x: number }\nconst p: P = { x: 1 };\nconsole.log(p.y);')?.message).toBe('Line 3: P has nothing called y.');
  expect(problem('const n = 5;\nconsole.log(n.size);')?.message).toBe('Line 2: A number has nothing called size.');
  expect(problem('function f(): number {\n  return "a";\n}')?.message).toBe('Line 2: This function promises to give back a number, but this gives back a string.');
  // The browser page is not there: the program only gets console.
  expect(problem('const w = window;')?.message).toBe('Line 1: window is used but never declared.');
  // Anything else: TypeScript's own message.
  expect(problem('const t: [number, string] = [1, 2];')?.message).toMatch(/^Line 1: (TypeScript says: |)/);
  // A syntax error comes first.
  expect(problem('let x: number = ;')?.message).toMatch(/^Line 1: TypeScript says: Expression expected\.$/);
});

test('features that need code of their own stay on Home', () => {
  expect(problem('enum Color { Red, Green }\nconsole.log(Color.Red);')?.message).toBe("Line 1: StepViz can't run enums in TypeScript yet. Use an object or string values instead.");
  expect(problem('class P {\n  constructor(private x: number) {}\n}')?.message).toBe(
    "Line 2: StepViz can't run constructor parameters with public or private in TypeScript yet. Write the field in the class and set it in the constructor.",
  );
  expect(problem('namespace N { export const a = 1; }')?.message).toBe("Line 1: StepViz can't run namespaces in TypeScript yet.");
});

test('classes, interfaces, generics, unions and casts run; explanations quote the TypeScript text', () => {
  const r = run(`interface Shape {
  area(): number;
}
class Square implements Shape {
  private side: number;
  constructor(side: number) {
    this.side = side;
  }
  area(): number {
    return this.side * this.side;
  }
}
function biggest<T extends Shape>(items: T[]): T {
  let best: T = items[0];
  for (const s of items) {
    if ((s as Shape).area() > best.area()) {
      best = s;
    }
  }
  return best;
}
const shapes: Square[] = [new Square(2), new Square(3)];
const top: Shape | null = biggest(shapes);
console.log(top?.area());`);
  expect(r.status).toBe('ok');
  expect(r.steps.at(-1)!.output).toBe('9\n');
  expect(r.steps.find((s) => s.frames.some((f) => f.name === 'new Square(2)'))).toBeTruthy();
  const branch = r.steps.find((s) => s.kind === 'branch-taken' || s.kind === 'branch-skipped');
  expect(branch?.detail?.condition).toBe('(s as Shape).area() > best.area()');
  // The rule-based explainer names TypeScript where a language name is used.
  const explained = explainTrace({ language: 'typescript', source: '', steps: run('const xs: number[] = [1];\nxs.push(2);\nconsole.log(xs);').steps.map((s) => ({ ...s, explain: { what: '', life: '' } })) });
  expect(explained.at(-1)!.what).toContain('console.log');
});

test('a crash in TypeScript code is a crash step with the JavaScript error, like JavaScript', () => {
  const r = run('const xs: number[] = [];\nconst first = xs[0];\nconsole.log(first.toFixed(1));');
  expect(r.status).toBe('runtime-error');
  expect(r.steps.at(-1)!.line).toBe(3);
  expect(r.error?.type).toBe('TypeError');
});
