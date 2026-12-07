// "Ask about this" (owner, 2026-12-06, revised: "answer ANY question"): the built-in answer to each kind of
// question. Questions about the program are answered from the trace; a concept lookup from the glossary; code
// requests and general questions need the AI (src/ask/ai.ts).
import type { Trace } from '../trace/types';
import { operatorsIn } from '../ai/facts';
import { conceptById, exampleFor, familyOf, seenIn, type Concept, type ExampleLanguage } from './glossary';
import { builtInLineAnswer, lineFactsOf, lineFactsText } from './lineFacts';
import { outputAnswer, stepAnswer, variableAnswer, wholeAnswer } from './programFacts';
import type { AskMode, Intent } from './intent';

export const NEED_LINE = 'Click a line in the code first.';
export const NEED_AI = 'I need AI turned on to answer this.';

/** The program a question is about: a trace (the step view), or just the code (Home, Practice). */
export type AskSource = Trace | { source: string; language: Trace['language'] };
const hasTrace = (s: AskSource): s is Trace => 'steps' in s;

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
  /** the facts the answer was written from (also what the AI is given, for questions about the program) */
  facts?: string;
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

export function conceptAnswer(c: Concept, trace: AskSource): Answer {
  const seen = seenIn(c, trace.source, trace.language);
  const example = exampleFor(c, trace.language);
  const sentences = [c.meaning];
  if (seen.length) sentences.push(`Your program uses it on line${seen.length > 1 ? 's' : ''} ${seen.join(', ')}.`);
  else if (c.seen?.[familyOf(trace.language)]) sentences.push('Your program does not use it.');
  return { title: c.title, sentences, example: { language: example.language, code: example.code }, analogy: c.analogy, seen };
}

/** The built-in answer for a question; `index` is the step being viewed. Without a trace, questions about the
 *  run (lines, steps, values) have no built-in answer: they need the AI. */
export function builtInAnswer(intent: Intent, trace: AskSource, index: number): Answer {
  switch (intent.kind) {
    case 'empty':
      return { sentences: [] };
    case 'need-line':
      return { sentences: [NEED_LINE] };
    case 'bad-line':
      return { sentences: [`This program has only ${intent.count} lines, so there is no line ${intent.line}.`] };
    case 'bad-step':
      return { sentences: [`This run has only ${intent.count} steps, so there is no step ${intent.step}.`] };
    case 'program': {
      if (!hasTrace(trace)) return { sentences: [NEED_AI], setup: true };
      const t = intent.target;
      if (t.kind === 'line') {
        const f = lineFactsOf(trace, t.line, index);
        return { sentences: builtInLineAnswer(f, t.mode), facts: lineFactsText(f) };
      }
      const b = t.kind === 'step' ? stepAnswer(trace, t.step, index) : t.kind === 'variable' ? variableAnswer(trace, t.name, index) : t.kind === 'output' ? outputAnswer(trace, index) : wholeAnswer(trace, index);
      return { sentences: b.sentences, facts: b.facts };
    }
    case 'concept':
      return conceptAnswer(conceptById(intent.id)!, trace);
    case 'symbol': {
      const c = intent.id ? conceptById(intent.id) : undefined;
      const meaning = symbolMeaning(intent.symbol, trace.language);
      if (c && (!meaning || c.symbols?.includes(intent.symbol))) {
        const a = conceptAnswer(c, trace);
        return { ...a, sentences: [`${intent.symbol} is part of ${c.title.replace(/\s*\(.*\)$/, '')}.`, ...a.sentences] };
      }
      if (!meaning) return { sentences: [NEED_AI], setup: true };
      const seen = linesWith(intent.symbol, trace.source);
      return { title: intent.symbol, sentences: [`${intent.symbol} means ${meaning}.`, ...(seen.length ? [`Your program uses it on line${seen.length > 1 ? 's' : ''} ${seen.join(', ')}.`] : [])], seen };
    }
    case 'code':
    case 'convert':
    case 'general':
      return { sentences: [NEED_AI], setup: true, ...(intent.kind === 'general' && intent.suggest ? { suggest: intent.suggest } : {}) };
  }
}
