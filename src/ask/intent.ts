// "Ask about this" (owner, 2026-12-06, revised: "answer ANY question"): where a question goes. By intent, not by
// single keywords, in this order:
//   a) about the student's program (a line, a step, a variable, the output, "my code"): answered from the trace
//      and checked against it;
//   a concept lookup, when the whole question is one ("what is a closure?"): the built-in glossary first;
//   a request for code ("write a program to ..."): written by the model, then run in StepViz to check it;
//   b) / c) anything else, programming or not: the model, with the program only as background.
// When unsure, a question is general (b), with the program as background.
import { conceptById, conceptIn, suggestionsFor } from './glossary';

export type AskMode = 'explain' | 'skipped' | 'symbol';

export type ProgramTarget =
  | { kind: 'line'; line: number; mode: AskMode }
  | { kind: 'step'; step: number }
  | { kind: 'variable'; name: string }
  | { kind: 'output' }
  | { kind: 'whole' };

export type Intent =
  | { kind: 'empty' }
  /** a) about the program */
  | { kind: 'program'; target: ProgramTarget }
  /** about "this", but no line is picked */
  | { kind: 'need-line' }
  | { kind: 'bad-line'; line: number; count: number }
  | { kind: 'bad-step'; step: number; count: number }
  /** the whole question is a concept lookup the glossary knows */
  | { kind: 'concept'; id: string }
  /** "what does && mean": a symbol (with its glossary entry, if any) */
  | { kind: 'symbol'; symbol: string; id?: string }
  /** "write a program to ..." */
  | { kind: 'code'; task: string }
  /** "Convert to Python to visualize" on a program in a language StepViz does not run */
  | { kind: 'convert'; code: string; from: import('./codegen').CodeLang }
  /** b) programming (or c) anything else); `suggest` = glossary near misses, for when AI is off */
  | { kind: 'general'; topic: 'programming' | 'other'; suggest?: string[] };

export interface AskContext {
  /** the picked line (1-based) or null */
  selected: number | null;
  lineCount: number;
  stepCount: number;
  /** variable and function names of the program (from the trace) */
  names: string[];
}

/** Symbols a question may ask about, longest first (so === wins over ==). */
export const SYMBOLS = ['...', '===', '!==', '**=', '>>>', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '**', '//', '->', '::', '<<', '>>', '!', '%', '&', '|', '^', '~', '<', '>', '=', '*', '/', '+', '-', '@', '$', '#'];

const SKIPPED = /\b(skip|skipped|skips|skipping|never ran|never runs|not run|jump(?:ed|s)? over|ignored)\b|\b(didn'?t|did not|doesn'?t|does not|wasn'?t|was not|never)\b.*\b(run|ran|happen|executed?|reached)\b/i;
const SYMBOL_WORDS = /\b(symbol|symbols|operator|operators|sign|signs|punctuation)\b/i;
// "this" / "that" / "it" pointing at the picked line
const DEICTIC = [
  /^(please\s+)?(explain|why|how|what)\s*\??$/i,
  /^(please\s+)?(explain|describe)(\s+(this|that|it|the|here|line|one|bit|part|statement))*\s*\??$/i,
  /\b(this|that)\s+(line|bit|part|statement|row)\b/i,
  /\b(this|that|it)\s+(do|does|doing|did|mean|means|happen|happens|happening|for|work|works)\b/i,
  /^(what|why|how)('?s| is| does| did| do)?\s+(this|that|it)\s*\??$/i,
  /\b(explain|why)\s+(this|that|it)\b(?!\s+(program|code|output|keyword))/i,
  /\b(the\s+)?(selected|picked|highlighted)\s+line\b/i,
  /\bwhat('?s| is)\s+(happening|going on)\b/i,
];
const WHOLE_PROGRAM = /\b(my|this|the|our)\s+(code|program|script|function|solution)\b/i;
const OUTPUT = /\b(the\s+)?output\b|\bprint(s|ed|ing)?\b|\bconsole\.log\b|\bshows? up\b/i;
const STEP = /\bstep\s*(?:number\s*)?#?(\d+)\b/i;
const THIS_STEP = /\b(this|current|that)\s+step\b/i;
/** asking for a change (fix, improve...): general (b) with the program as background, never checked */
const CHANGE = /\b(improve|improvement|better|faster|slower|optimi[sz]e|refactor|clean\s*up|simplif(y|ier)|rewrite|fix|bugs?|wrong|correct|mistakes?|best practice|shorter|readab(le|ility)|style|alternative|instead)\b/i;
const CODE_REQUEST = [
  /\b(write|create|make|generate|build|implement|code|give me|show me|need|want)\b[^?.]*\b(program|prgram|progam|programme|code|function|script|snippet|class|method|algorithm|example)\b/i,
  /^(write|implement|code|program)\b/i,
];
// words that make a question a programming one (badge "not checked against your run" vs "general answer")
const PROGRAMMING = /\b(code|coding|program|programming|programmer|function|variable|loop|array|compile|compiler|syntax|algorithm|complexity|big-?o|recursion|recursive|sorting algorithm|python|javascript|typescript|java|c\+\+|c#|golang|rust|sql|html|css|api|git|github|database|debug|debugging|exception|hash ?map|linked list|binary (tree|search)|regex|regular expression|framework|npm|pip|react|node\.?js|linux|terminal|command line|bash|integer|boolean|null|pointer|thread|async|await|promise|json|http|frontend|backend|leetcode|data structure|closure|callback|hoisting|destructuring|lambda|tuple|dictionary|stack overflow|o\(n\))s?\b/i;

const clean = (t: string) => t.replace(/\s+/g, ' ').trim();

/** The topic of a question, without the asking words ("what is a closure?" -> "closure"). */
export function topicOf(text: string): string {
  return clean(text)
    .replace(/[?!.]+$/, '')
    .replace(/^(hey|hi|ok|okay|please|so)[, ]+/i, '')
    .replace(/^(can you |could you |please )?(tell me (about )?|explain( to me)?|describe|define)\s*/i, '')
    .replace(/^(what|who|how)('s| is| are| does| do| was)?\s+/i, '')
    .replace(/^(an?|the)\s+/i, '')
    .replace(/\s+(mean|means|work|works|do|does)$/i, '')
    .replace(/\s+in (js|javascript|typescript|ts|python|java|c\+\+|c|programming|coding)$/i, '')
    .trim()
    .slice(0, 60);
}

/** A symbol the question asks about: in quotes or backticks, or standing alone ("what does && mean"). */
function symbolIn(text: string): string | null {
  const quoted = text.match(/[`'"“]([^`'"”\w\s]{1,3})[`'"”]/);
  if (quoted && SYMBOLS.includes(quoted[1])) return quoted[1];
  for (const sym of SYMBOLS) {
    const esc = sym.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    if (new RegExp(`(^|\\s)${esc}(\\s|\\?|$)`).test(text)) return sym;
  }
  return null;
}

/**
 * A concept lookup only when the WHOLE question is one: "what is a closure?", "explain recursion", "define
 * hoisting". General words ("number", "loop", "function") need to be asked as a concept: "what is a number in
 * programming?", "explain the concept of a loop".
 */
export function conceptLookup(text: string): string | null {
  const q = clean(text).replace(/[?!.]+$/, '');
  // the question is just the concept's name ("array vs list", "=== vs ==", "closures")
  const bare = conceptIn(q);
  if (bare && conceptById(bare)!.aliases.includes(q.toLowerCase()) && !conceptById(bare)!.generic) return bare;
  const m = q.match(/^(?:(?:can you |could you |please )?(?:what\s*(?:'s|is|are)|explain|define|describe|tell me about|meaning of|what does)\s+)(?:the concept of\s+|the idea of\s+)?(?:an?\s+|the\s+)?(.+?)(?:\s+(mean|means|do|does))?$/i);
  if (!m) return null;
  let name = m[1].trim();
  const qualified = /\s+(in programming|in coding|in (js|javascript|typescript|python|java|c\+\+|c))$/i.test(name) || /\bthe (concept|idea) of\b/i.test(q);
  name = name.replace(/\s+(in programming|in coding|in (js|javascript|typescript|python|java|c\+\+|c))$/i, '').replace(/\s+(keyword|operator|statement)$/i, (w) => (name.toLowerCase() === `this${w.toLowerCase()}` ? w : ''));
  const id = conceptIn(name);
  if (!id) return null;
  const c = conceptById(id)!;
  // the whole remaining name must be the concept's name (not "a closure that counts")
  const exact = c.aliases.some((a) => a === name.toLowerCase()) || c.symbols?.includes(name);
  if (!exact) return null;
  if (c.generic && !qualified) return null;
  return id;
}

const NOT_VARIABLE = new Set(['a', 'an', 'I', 'it', 'is', 'in', 'of', 'to', 'do', 'if', 'or', 'and', 'the', 'this', 'that', 'what', 'why', 'how', 'when', 'for', 'while', 'print', 'console', 'log', 'main', 'self', 'this']);

/** Where a question goes; see the top of the file. */
export function routeQuestion(text: string, ctx: AskContext): Intent {
  const q = clean(text);
  if (!q) return { kind: 'empty' };
  const mode: AskMode = SKIPPED.test(q) ? 'skipped' : SYMBOL_WORDS.test(q) ? 'symbol' : 'explain';
  const asksChange = CHANGE.test(q);
  const asksCode = CODE_REQUEST.some((re) => re.test(q)) && !/\b(this|that)\s+(line|code)\b.*\b(do|does|mean)\b/i.test(q);

  // ---- a) about the program ----
  const named = q.match(/\bline\s*(?:number\s*)?#?(\d+)\b/i);
  if (named && !asksCode) {
    const n = Number(named[1]);
    if (n < 1 || n > ctx.lineCount) return { kind: 'bad-line', line: n, count: ctx.lineCount };
    if (!asksChange) return { kind: 'program', target: { kind: 'line', line: n, mode } };
  }
  const stepN = q.match(STEP);
  if (stepN && !asksCode && !asksChange) {
    const n = Number(stepN[1]);
    return n >= 1 && n <= ctx.stepCount ? { kind: 'program', target: { kind: 'step', step: n } } : { kind: 'bad-step', step: n, count: ctx.stepCount };
  }
  if (!asksCode && !asksChange) {
    if (THIS_STEP.test(q)) return { kind: 'program', target: { kind: 'step', step: 0 } };
    const deictic = DEICTIC.some((re) => re.test(q)) || (mode !== 'explain' && /\b(this|that|it)\b/i.test(q));
    if (deictic && !conceptLookup(q)) return ctx.selected === null ? { kind: 'need-line' } : { kind: 'program', target: { kind: 'line', line: ctx.selected, mode } };
    // a variable or function of the program, named as a whole word (case matters: "I" is not i)
    const variable = ctx.names.find((n) => !NOT_VARIABLE.has(n) && new RegExp(`(^|[^\\w$.])${n.replace(/[$]/g, '\\$')}(?=$|[^\\w$(])`).test(q));
    if (variable && !conceptLookup(q)) return { kind: 'program', target: { kind: 'variable', name: variable } };
    if (OUTPUT.test(q) && (WHOLE_PROGRAM.test(q) || /\b(the output|it print|does it print|did it print|printed)\b/i.test(q))) return { kind: 'program', target: { kind: 'output' } };
    if (WHOLE_PROGRAM.test(q) && /^(?:(?:can|could|would) you\s+|please\s+|pls\s+)?(what|why|how|when|where|which|explain|describe|summari[sz]e|walk me|tell me|go through)\b/i.test(q)) return { kind: 'program', target: { kind: 'whole' } };
  }

  // ---- a concept lookup or a symbol ----
  if (!asksCode && !asksChange) {
    const id = conceptLookup(q);
    if (id) return { kind: 'concept', id };
    const sym = symbolIn(q);
    if (sym && /^(what|explain|meaning)/i.test(q) && q.length <= 40) return { kind: 'symbol', symbol: sym, id: conceptIn(sym) ?? undefined };
  }

  // ---- code request ----
  if (asksCode && !(asksChange && WHOLE_PROGRAM.test(q))) return { kind: 'code', task: q };

  // ---- b) / c) ----
  const topic = PROGRAMMING.test(q) || (asksChange && WHOLE_PROGRAM.test(q)) || WHOLE_PROGRAM.test(q) || /[{}();=<>[\]]|\w\(\)/.test(q) ? 'programming' : 'other';
  const suggest = suggestionsFor(topicOf(q));
  return { kind: 'general', topic, ...(suggest.length ? { suggest } : {}) };
}
