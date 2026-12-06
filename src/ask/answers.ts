// "Ask about this" (owner, 2026-12-06): the built-in answer to each kind of question. These always work, with
// no AI and no network; an AI answer (src/ask/ai.ts) may replace one only after it passes the checks.
import type { Trace } from '../trace/types';
import { operatorsIn } from '../ai/facts';
import { conceptById, exampleFor, familyOf, seenIn, type Concept, type ExampleLanguage } from './glossary';
import { builtInLineAnswer, lineFactsOf, lineFactsText } from './lineFacts';
import type { AskMode, Intent } from './intent';

export const NEED_LINE = 'Click a line in the code first.';
export const NO_BUILT_IN = "I don't have a built-in explanation for that. Turn on AI explanations to ask anything.";

export interface Answer {
  title?: string;
  sentences: string[];
  example?: { language: ExampleLanguage; code: string };
  analogy?: string;
  /** lines of the program that use the concept */
  seen?: number[];
  /** "did you mean" concept ids */
  suggest?: string[];
  /** show the link to the AI setup guide */
  setup?: boolean;
  /** the facts the answer was written from (also what the AI is given) */
  facts?: string;
  /** an answer worth asking the AI to improve (line and concept answers) */
  askAi?: boolean;
}

export const MODE_QUESTION: Record<AskMode, string> = {
  explain: 'Explain this line',
  skipped: 'Why was this line skipped?',
  symbol: 'What does this symbol mean?',
};

/** Symbols whose meaning depends on the language. */
function symbolMeaning(sym: string, language: Trace['language']): string | null {
  if (sym === '//') return language === 'python' ? 'divide and round down to a whole number (7 // 2 is 3)' : 'the start of a comment: the rest of the line is a note, and the computer skips it';
  if (sym === '#') return language === 'python' ? 'the start of a comment: the rest of the line is a note, and the computer skips it' : language === 'c' || language === 'cpp' ? 'an instruction for the compiler, like #include' : null;
  if (sym === '&') return language === 'c' || language === 'cpp' ? '"the address of": &x is where x lives in memory (C and C++ use it for pointers and references)' : 'bitwise and: compares two whole numbers bit by bit';
  if (sym === '*') return 'multiply (in C and C++ also "the value this pointer points to")';
  if (sym === '/') return 'divide';
  if (sym === '+') return 'add numbers, or join two pieces of text';
  if (sym === '-') return 'subtract';
  if (sym === '->') return language === 'java' ? 'the arrow of a lambda: the parameters on the left, the result on the right' : 'reach a member through a pointer: p->x is (*p).x';
  if (sym === '::') return 'reach something that belongs to a class or namespace, like std::cout';
  if (sym === '<<') return language === 'cpp' ? 'with cout: send a value to the output; with numbers: shift bits left' : 'shift bits left';
  if (sym === '>>') return language === 'cpp' ? 'with cin: read a value from the input; with numbers: shift bits right' : 'shift bits right';
  const op = operatorsIn(sym === '?' ? 'a ? b : c' : `a ${sym} b`, language).find((o) => o.op === sym) ?? operatorsIn(`${sym}a`, language).find((o) => o.op === sym);
  return op?.meaning ?? null;
}

function linesWith(sym: string, source: string, max = 3): number[] {
  const out: number[] = [];
  source.split('\n').forEach((t, i) => {
    if (out.length < max && t.includes(sym) && !/^\s*(\/\/|#)/.test(t)) out.push(i + 1);
  });
  return out;
}

export function conceptAnswer(c: Concept, trace: Trace): Answer {
  const seen = seenIn(c, trace.source, trace.language);
  const example = exampleFor(c, trace.language);
  const sentences = [c.meaning];
  if (seen.length) sentences.push(`Your program uses it on line${seen.length > 1 ? 's' : ''} ${seen.join(', ')}.`);
  else if (c.seen?.[familyOf(trace.language)]) sentences.push('Your program does not use it.');
  return {
    title: c.title,
    sentences,
    example: { language: example.language, code: example.code },
    analogy: c.analogy,
    seen,
    facts: conceptFactsText(c, trace, seen),
    askAi: true,
  };
}

/** What the AI is given for a concept: the glossary entry and the program lines that use it. */
export function conceptFactsText(c: Concept | null, trace: Trace, seen: number[], topic?: string): string {
  const lines = trace.source.split('\n');
  const out = [`Concept: ${c ? c.title : topic}`];
  if (c) {
    out.push(`Meaning: ${c.meaning}`);
    const ex = exampleFor(c, trace.language);
    out.push(`Glossary example (${ex.language}):\n${ex.code}`);
  }
  out.push(`The student's program is ${trace.language}.`);
  // the lines that use it, with a line of context on each side; else the start of the program
  const want = new Set<number>();
  for (const n of seen) for (let k = n - 1; k <= n + 1; k++) if (k >= 1 && k <= lines.length) want.add(k);
  if (!want.size) for (let k = 1; k <= Math.min(lines.length, 20); k++) want.add(k);
  out.push(`${seen.length ? `Lines of the student's program that use it: ${seen.join(', ')}` : "The start of the student's program"}:`);
  for (const k of [...want].sort((a, b) => a - b)) if (lines[k - 1].trim()) out.push(`${k}: ${lines[k - 1]}`);
  return out.join('\n');
}

/** The built-in answer for a question. `selected` is the picked line; `index` the step being viewed. */
export function builtInAnswer(intent: Intent, trace: Trace, index: number, opts: { aiReady: boolean }): Answer {
  switch (intent.kind) {
    case 'empty':
      return { sentences: [] };
    case 'need-line':
      return { sentences: [NEED_LINE] };
    case 'bad-line':
      return { sentences: [`This program has only ${intent.count} lines, so there is no line ${intent.line}.`] };
    case 'line': {
      const f = lineFactsOf(trace, intent.line, index);
      return { title: `Line ${intent.line}`, sentences: builtInLineAnswer(f, intent.mode), facts: lineFactsText(f), askAi: f.shape === 'code' };
    }
    case 'concept': {
      const c = conceptById(intent.id)!;
      return conceptAnswer(c, trace);
    }
    case 'symbol': {
      const c = intent.id ? conceptById(intent.id) : undefined;
      const meaning = symbolMeaning(intent.symbol, trace.language);
      if (c && (!meaning || c.symbols?.includes(intent.symbol))) {
        const a = conceptAnswer(c, trace);
        return { ...a, sentences: [`${intent.symbol} is part of ${c.title.replace(/\s*\(.*\)$/, '')}.`, ...a.sentences] };
      }
      if (!meaning) return { sentences: [`I don't have a built-in meaning for ${intent.symbol}.`], setup: !opts.aiReady };
      const seen = linesWith(intent.symbol, trace.source);
      return {
        title: intent.symbol,
        sentences: [`${intent.symbol} means ${meaning}.`, ...(seen.length ? [`Your program uses it on line${seen.length > 1 ? 's' : ''} ${seen.join(', ')}.`] : [])],
        seen,
      };
    }
    case 'suggest':
      return { sentences: [`I don't have a built-in explanation for "${intent.topic}". Did you mean:`], suggest: intent.ids };
    case 'unknown':
      return opts.aiReady
        ? { sentences: [], facts: conceptFactsText(null, trace, [], intent.topic), askAi: true }
        : { sentences: [NO_BUILT_IN], setup: true };
  }
}
