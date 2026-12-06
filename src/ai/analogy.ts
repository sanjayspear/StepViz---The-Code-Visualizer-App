// "In real life" lines for AI explanations, chosen by rules, never written by the model (owner, 2026-12-06:
// "no analogy is better than a wrong one"). A step gets an analogy only when its facts match a known pattern;
// otherwise the box is hidden.
import type { Trace } from '../trace/types';
import type { StepFacts } from './facts';

export type Pattern = 'two-pointer' | 'swap' | 'recursion' | 'accumulator' | 'counter-loop' | 'condition';

export const ANALOGY: Record<Pattern, string> = {
  'two-pointer': 'Like two people walking toward each other from both ends of a hallway until they meet.',
  swap: 'Like two people exchanging seats.',
  recursion: 'Like Russian dolls: each call opens a smaller doll inside the one before.',
  accumulator: 'Like a running total on a bill: each new amount is added to what is already there.',
  'counter-loop': 'Like counting laps: each round adds one until the target is reached.',
  condition: 'Like a guard checking a guest list: only if the check passes does the guest go in.',
};

const fnName = (frame: string) => frame.replace(/\(.*$/, '').replace(/^.*\./, '');

/** The pattern this step matches, or null (then no analogy is shown). */
export function patternOf(trace: Trace, index: number, f: StepFacts): Pattern | null {
  if (f.stepType === 'swap') return 'swap';
  const isLoop = f.stepType === 'loop-enter' || f.stepType === 'loop-check' || f.stepType === 'loop-exit';
  // two pointers: the loop condition compares two index variables that point into the same list
  if (isLoop && f.condition && f.array && f.array.indexes.length >= 2) {
    const names = f.array.indexes.map((i) => i.name);
    const compared = names.filter((n) => new RegExp(`\\b${n}\\b`).test(f.condition!.text));
    if (compared.length >= 2 && /<=?|>=?/.test(f.condition.text)) return 'two-pointer';
  }
  // recursion: a call to (or a return from) a function that is already running lower in the stack
  if (f.stepType === 'call' || f.stepType === 'return') {
    const frames = trace.steps[index].frames;
    const top = fnName(frames[frames.length - 1]?.name ?? '');
    if (top && frames.slice(0, -1).some((fr) => fnName(fr.name) === top)) return 'recursion';
  }
  // accumulator: a number grows by another value (total += x, total = total + x), not by 1
  if ((f.stepType === 'assign' || f.stepType === 'increment') && f.changes.length === 1) {
    const { name, before, after } = f.changes[0];
    const grows = new RegExp(`\\b${name}\\s*\\+=\\s*(?!1\\b)|\\b${name}\\s*=\\s*${name}\\s*\\+`).test(f.code);
    if (grows && before !== undefined && /^-?\d+(\.\d+)?$/.test(before) && /^-?\d+(\.\d+)?$/.test(after)) return 'accumulator';
  }
  // counter loop: a for loop over a whole-number counter (for i = ...; i < n; i++ / for i in range(...))
  if (isLoop && (/^for\s*\(.*;.*;\s*\w+\s*(\+\+|\+=\s*1)/.test(f.code) || /^for\s+\w+\s+in\s+range\(/.test(f.code))) return 'counter-loop';
  if (f.stepType === 'condition') return 'condition';
  return null;
}

export function analogyFor(trace: Trace, index: number, f: StepFacts): string | null {
  const p = patternOf(trace, index, f);
  return p ? ANALOGY[p] : null;
}
