// TypeScript version of the built-in Factorial example: the JavaScript program with types on the
// same lines, so it runs the same steps (tests check the live tracer still matches). The texts are
// the JavaScript ones (section 6 adapted), naming TypeScript.
import type { Trace } from '../trace/types';
import { FACTORIAL_JS_TRACE } from './factorialJsTrace';
import { EXAMPLES } from './index';

export const FACTORIAL_TS_TRACE: Trace = {
  ...FACTORIAL_JS_TRACE,
  language: 'typescript',
  source: EXAMPLES.find((e) => e.id === 'factorial')!.tsSource,
  steps: FACTORIAL_JS_TRACE.steps.map((s) => ({
    ...s,
    explain: { ...s.explain, what: s.explain.what.replace(/\bJavaScript\b/g, 'TypeScript'), life: s.explain.life.replace(/\bJavaScript\b/g, 'TypeScript') },
  })),
};
