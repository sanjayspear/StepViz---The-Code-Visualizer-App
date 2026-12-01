// "Predict the next step" quiz (spec section 8, Phase 3). Owner's choices (2026-12-02): with Quiz
// mode on, Next step first asks about the next step. Mostly "Which line runs next?" (tap the line);
// when the next step changes a variable, "What will total be?" with 3-4 choices instead. Every
// question and every choice comes from the real trace, so the right answer is always right.
import type { Trace, TraceFrame } from '../trace/types';

export type Question =
  | { kind: 'line'; answer: number }
  | { kind: 'value'; name: string; answer: string; choices: string[] };

const MAX_VALUE = 24; // longer values make poor buttons; ask for the line instead

function usable(v: string | undefined): v is string {
  return v !== undefined && v !== '' && v !== '?' && v !== 'function' && v.length <= MAX_VALUE;
}

const NUMBER = /^-?\d+(\.\d+)?$/;

/** The variable the next step changes in the frame that runs on, and its new value. */
function changedVariable(trace: Trace, index: number): { name: string; was?: string; now: string; frame: number } | null {
  const now = trace.steps[index];
  const next = trace.steps[index + 1];
  // A call or a return changes the frames: the question is then where the program goes.
  if (now.frames.length !== next.frames.length) return null;
  if (next.error || next.kind === 'crash' || next.kind === 'call' || next.kind === 'return') return null;
  const f = next.frames.length - 1;
  const before: TraceFrame | undefined = now.frames[f];
  const after = next.frames[f];
  if (!before || before.name !== after.name) return null;
  const changed = Object.keys(after.vars).filter((k) => after.vars[k] !== before.vars[k] && usable(after.vars[k]));
  if (changed.length === 0) return null;
  const preferred = next.detail?.targets?.find((t) => changed.includes(t)) ?? changed[0];
  return { name: preferred, was: before.vars[preferred], now: after.vars[preferred], frame: f };
}

/** Up to three wrong choices: the old value, values the variable has elsewhere, nearby numbers. */
function wrongChoices(trace: Trace, index: number, name: string, frame: number, right: string, was?: string): string[] {
  const out: string[] = [];
  const add = (v: string | undefined) => {
    if (usable(v) && v !== right && !out.includes(v)) out.push(v);
  };
  add(was);
  // The same variable at other steps, nearest first.
  for (let d = 1; d < trace.steps.length && out.length < 3; d++) {
    for (const i of [index + 1 + d, index + 1 - d]) {
      const fr = trace.steps[i]?.frames[frame];
      if (fr && fr.name === trace.steps[index + 1].frames[frame].name) add(fr.vars[name]);
    }
  }
  // A number: the numbers next to it (an "off by one" is the classic slip).
  if (NUMBER.test(right) && !right.includes('.')) {
    const n = Number(right);
    for (const v of [n + 1, n - 1, n * 2, n + 2]) if (out.length < 3) add(String(v));
  }
  // Other variables in the same frame.
  const vars = trace.steps[index + 1].frames[frame].vars;
  for (const k of Object.keys(vars)) if (out.length < 3 && k !== name) add(vars[k]);
  return out.slice(0, 3);
}

/** The question asked before going from step `index` to step `index + 1` (null on the last step). */
export function questionFor(trace: Trace, index: number): Question | null {
  if (index < 0 || index >= trace.steps.length - 1) return null;
  const change = changedVariable(trace, index);
  if (change) {
    const wrong = wrongChoices(trace, index, change.name, change.frame, change.now, change.was);
    if (wrong.length >= 2) {
      const choices = [change.now, ...wrong];
      // A fixed order that does not give the answer away: numbers from small to big, text A-Z.
      choices.sort((a, b) => (NUMBER.test(a) && NUMBER.test(b) ? Number(a) - Number(b) : a < b ? -1 : a > b ? 1 : 0));
      return { kind: 'value', name: change.name, answer: change.now, choices };
    }
  }
  return { kind: 'line', answer: trace.steps[index + 1].line };
}
