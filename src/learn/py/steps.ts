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
 * The boxes at a step: the running frame's variables that are new or changed since that frame's last step
 * (all of them, up to MAX_BOXES, when nothing changed and nothing was printed; names without a value yet
 * are left out), then what this step printed, if anything.
 */
export function boxesAt(steps: RecordedStep[], i: number): BaseBox[] {
  const s = steps[i];
  const top = s.frames[s.frames.length - 1];
  // the same frame's previous step: same depth, same name (a call in between does not count as a change)
  let j = i - 1;
  while (j >= 0 && !(steps[j].frames.length === s.frames.length && steps[j].frames[steps[j].frames.length - 1]?.name === top?.name)) {
    if (steps[j].frames.length < s.frames.length) {
      j = -1;
      break;
    }
    j--;
  }
  // a call step opens a new frame: everything in it is new, whatever an earlier call with the same label held
  const before = s.kind === 'call' ? undefined : steps[j]?.frames[steps[j].frames.length - 1];
  const vars = Object.entries(top?.vars ?? {}).filter(([, v]) => v !== '?');
  const changed = vars.filter(([k, v]) => !before || before.vars[k] !== v);
  const printedBefore = i > 0 ? steps[i - 1].output : '';
  const printed = s.output !== printedBefore;
  // nothing changed: show the frame's values, but not its functions and classes
  const shown = changed.length || printed ? changed : vars.filter(([, v]) => v !== 'function' && v !== 'class');
  const boxes: BaseBox[] = shown.slice(-MAX_BOXES).map(([name, value]) => ({ name, value, kind: 'value' }));
  if (printed) boxes.push({ name: 'output', value: (s.output.startsWith(printedBefore) ? s.output.slice(printedBefore.length) : s.output).replace(/\n$/, ''), kind: 'output' });
  return boxes;
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/**
 * Clearer default words, in lessons only, for lines the visualiser's explainer describes generically
 * ("Line 3 runs: ...", by an agreed rule there): imports, decorators, match / case, and the rounds of a
 * comprehension. Author notes still win over these.
 */
export function lessonWords(code: string, steps: RecordedStep[], i: number, said: string): string {
  const s = steps[i];
  const text = (code.split('\n')[s.line - 1] ?? '').trim();
  const generic = /^Line \d+ runs: /.test(said);
  const unfinished = /^(A new box called \w+ is ready, but empty|We make a box called \w+\. It has no value yet)\.$/.test(said);
  let m: RegExpMatchArray | null;
  if (generic && (m = text.match(/^import (.+)$/))) {
    const names = m[1].split(',').map((x) => `\`${x.trim()}\``);
    return `Python loads ${list(names)} (the first time only) so the program can use ${names.length > 1 ? 'them' : 'it'}.`;
  }
  if (generic && (m = text.match(/^from (\S+) import (.+)$/))) {
    const names = m[2].split(',').map((x) => `\`${x.trim()}\``);
    return `${list(names)} ${names.length > 1 ? 'are' : 'is'} taken from the \`${m[1]}\` module, ready to use.`;
  }
  if (generic && text.startsWith('@')) return `A decorator line: once the definition below it is made, it is passed through \`${text.slice(1)}\`.`;
  if (generic && /^match\b/.test(text)) return '`match` compares the value with each case below, from the top.';
  if (generic && /^case\b/.test(text)) {
    const next = steps[i + 1];
    return next && next.line === s.line + 1 && next.frames.length === s.frames.length ? 'This case fits, so its block runs.' : 'This case does not fit, so Python tries the next one.';
  }
  if (unfinished || (generic && /\bfor\b.+\bin\b/.test(text))) return 'The comprehension is going through its items, one per round; the result is stored when it has finished.';
  return said;
}

/** A runnable lesson's steps from its recording (explainer words unless a note says otherwise). */
export function stepsFromRun(code: string, steps: RecordedStep[], notes: Record<number, string> = {}, lineNotes: Record<number, string> = {}): BaseStep[] {
  const trace: Trace = { language: 'python', source: code, steps: steps.map((s) => ({ ...s, explain: { what: '', life: '' } }) as TraceStep) };
  const words = explainTrace(trace);
  const firstOnLine = new Map<number, number>();
  steps.forEach((s, i) => {
    if (!firstOnLine.has(s.line)) firstOnLine.set(s.line, i);
  });
  return steps.map((s, i) => ({
    line: s.line,
    text: notes[i + 1] ?? (firstOnLine.get(s.line) === i ? lineNotes[s.line] : undefined) ?? lessonWords(code, steps, i, words[i].what),
    boxes: boxesAt(steps, i),
  }));
}

/** The lessons as the shared screens read them. */
export function toLessons(modules: PyModuleLessons[], traces: RecordedTraces): BaseModuleLessons[] {
  return modules.map((m) => ({
    slug: m.slug,
    interview: m.interview,
    lessons: m.lessons.map((l: PyLesson, i): BaseLesson => {
      const rec = traces[traceKey(m.slug, i + 1)];
      const steps = l.runs === false ? (l.steps ?? []) : rec ? stepsFromRun(l.code, rec.steps, l.notes, l.lineNotes) : [];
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
