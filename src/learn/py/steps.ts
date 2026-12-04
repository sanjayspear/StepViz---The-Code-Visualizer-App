// A Python lesson's steps, made from its recorded run: the explainer's words (or the author's note for that
// step), and the boxes of the running frame. Shared by the course object and its tests.
import { explainTrace } from '../../trace/explainer';
import type { Trace, TraceStep } from '../../trace/types';
import type { BaseBox, BaseLesson, BaseModuleLessons, BaseStep } from '../framework/types';
import type { PyLesson, PyModuleLessons, RecordedStep, RecordedTraces } from './types';

/** At most this many variable boxes per step (the newest first). */
export const MAX_BOXES = 4;

export const traceKey = (slug: string, lesson: number) => `${slug}/${lesson}`;

/**
 * The boxes at a step: the running frame's variables that are new or changed on this step (all of them,
 * up to MAX_BOXES, when nothing changed and nothing was printed; names without a value yet are left out),
 * then what this step printed, if anything.
 */
export function boxesAt(steps: RecordedStep[], i: number): BaseBox[] {
  const s = steps[i];
  const prev = i > 0 ? steps[i - 1] : undefined;
  const top = s.frames[s.frames.length - 1];
  const prevTop = prev?.frames[prev.frames.length - 1];
  const sameFrame = !!prev && !!prevTop && prev.frames.length === s.frames.length && prevTop.name === top?.name;
  const vars = Object.entries(top?.vars ?? {}).filter(([, v]) => v !== '?');
  const changed = vars.filter(([k, v]) => !sameFrame || prevTop!.vars[k] !== v);
  const before = prev?.output ?? '';
  const printed = s.output !== before;
  const shown = changed.length || printed ? changed : vars;
  const boxes: BaseBox[] = shown.slice(-MAX_BOXES).map(([name, value]) => ({ name, value, kind: 'value' }));
  if (printed) boxes.push({ name: 'output', value: (s.output.startsWith(before) ? s.output.slice(before.length) : s.output).replace(/\n$/, ''), kind: 'output' });
  return boxes;
}

/** A runnable lesson's steps from its recording (explainer words unless a note says otherwise). */
export function stepsFromRun(code: string, steps: RecordedStep[], notes: Record<number, string> = {}): BaseStep[] {
  const trace: Trace = { language: 'python', source: code, steps: steps.map((s) => ({ ...s, explain: { what: '', life: '' } }) as TraceStep) };
  const words = explainTrace(trace);
  return steps.map((s, i) => ({ line: s.line, text: notes[i + 1] ?? words[i].what, boxes: boxesAt(steps, i) }));
}

/** The lessons as the shared screens read them. */
export function toLessons(modules: PyModuleLessons[], traces: RecordedTraces): BaseModuleLessons[] {
  return modules.map((m) => ({
    slug: m.slug,
    interview: m.interview,
    lessons: m.lessons.map((l: PyLesson, i): BaseLesson => {
      const rec = traces[traceKey(m.slug, i + 1)];
      const steps = l.runs === false ? (l.steps ?? []) : rec ? stepsFromRun(l.code, rec.steps, l.notes) : [];
      return {
        tab: l.tab,
        title: l.title,
        plain: l.plain,
        comparison: l.comparison,
        ...(l.extra ? { extra: l.extra } : {}),
        code: l.code,
        steps: steps.length ? steps : [{ line: 1, text: 'This lesson\'s steps are being recorded.', boxes: [] }],
        mistakes: l.mistakes,
        recap: l.recap,
      };
    }),
  }));
}
