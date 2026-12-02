// Home's live preview (owner, 2026-12-02; docs/new-mockups "Home live preview"): five key steps of the
// Factorial example, taken straight from the section 6 trace the visualiser plays for it
// (FACTORIAL_TRACE), so the preview shows exactly what Visualize shows and can't drift. No code runs.
import { FACTORIAL_TRACE } from './factorialTrace';
import type { TraceFrame, TraceStep } from '../trace/types';

/**
 * Indexes into FACTORIAL_TRACE.steps (0-based): the call factorial(3); the check n == 0; the
 * recursive return line (factorial(2) opens); n = 0 reached with five boxes on the stack (the base
 * case); the answer 6 unwound and printed.
 */
export const PREVIEW_STEP_INDEXES = [1, 2, 3, 8, 13] as const;

export interface PreviewStep {
  line: number;
  /** the newest frame's variables, without function values (like the phone frames) */
  vars: [string, string][];
  /** the newest frame's return text, e.g. "returns 1" */
  returns?: string;
  /** frame names, bottom first; the last is the top of the stack */
  stack: string[];
  output: string;
  what: string;
  life: string;
}

function toPreview(step: TraceStep): PreviewStep {
  const top: TraceFrame = step.frames[step.frames.length - 1];
  return {
    line: step.line,
    vars: Object.entries(top.vars).filter(([, v]) => v !== 'function'),
    ...(top.returns ? { returns: top.returns } : {}),
    stack: step.frames.map((f) => f.name),
    output: step.output,
    what: step.explain.what,
    life: step.explain.life,
  };
}

export const PREVIEW_SOURCE = FACTORIAL_TRACE.source;
export const PREVIEW_STEPS: PreviewStep[] = PREVIEW_STEP_INDEXES.map((i) => toPreview(FACTORIAL_TRACE.steps[i]));
