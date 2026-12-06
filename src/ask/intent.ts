// "Ask about this" (owner, 2026-12-06): what a typed question is about. A question about "this" uses the picked
// line, and never guesses one; a named concept goes to the glossary; anything else is an open question.
import { conceptIn, suggestionsFor } from './glossary';

export type AskMode = 'explain' | 'skipped' | 'symbol';

export type Intent =
  /** about one line of the program */
  | { kind: 'line'; line: number; mode: AskMode }
  /** about "this", but no line is picked */
  | { kind: 'need-line' }
  /** "line 40" in a program of 20 lines */
  | { kind: 'bad-line'; line: number; count: number }
  /** a concept the glossary knows */
  | { kind: 'concept'; id: string }
  /** a symbol such as && or => (with the glossary entry for it, if there is one) */
  | { kind: 'symbol'; symbol: string; id?: string }
  /** no exact match, but close to these concepts ("closer": did you mean closure?) */
  | { kind: 'suggest'; ids: string[]; topic: string }
  /** something the glossary does not know */
  | { kind: 'unknown'; topic: string }
  | { kind: 'empty' };

/** Symbols a question may ask about, longest first (so === wins over ==). */
export const SYMBOLS = ['...', '===', '!==', '**=', '>>>', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '**', '//', '->', '::', '<<', '>>', '!', '%', '&', '|', '^', '~', '?', '<', '>', '=', '*', '/', '+', '-', '@', '$', '#'];

const SKIPPED = /\b(skip|skipped|skips|skipping|never ran|never runs|not run|jump(?:ed|s)? over|ignored)\b|\b(didn'?t|did not|doesn'?t|does not|wasn'?t|was not|never)\b.*\b(run|ran|happen|executed?|reached)\b/i;
const SYMBOL_WORDS = /\b(symbol|symbols|operator|operators|sign|signs|punctuation)\b/i;
// "this" / "that" / "it" pointing at the code ("what does this do", "explain this line", "why?")
const DEICTIC = [
  /^(please\s+)?(explain|why|how|what)\s*\??$/i,
  /^(please\s+)?(explain|describe)(\s+(this|that|it|the|here|line|code|one|step|bit|part|statement))*\s*\??$/i,
  /\b(this|that|it)\s+(line|code|bit|part|statement|one|row|here|do|does|doing|did|mean|means|happen|happens|happening|for|work|works)\b/i,
  /\b(what|why|how)('?s| is| does| did| do)?\s+(this|that|it)\b(?!\s+(keyword|in\s+(js|javascript|typescript|python|java|c\+\+)))/i,
  /\b(explain|why)\s+(this|that|it)\b/i,
  /\b(the\s+)?(selected|picked|highlighted)\s+line\b/i,
  /\bwhat('?s| is)\s+(happening|going on)\b/i,
];

const clean = (t: string) => t.replace(/\s+/g, ' ').trim();

/** The topic of an open question, without the asking words ("what is a closure?" -> "closure"). */
export function topicOf(text: string): string {
  return clean(text)
    .replace(/[?!.]+$/, '')
    .replace(/^(hey|hi|ok|okay|please|so)[, ]+/i, '')
    .replace(/^(can you |could you |please )?(tell me |explain( to me)?|describe|define)\s*/i, '')
    .replace(/^(what|who|how)('s| is| are| does| do| was)?\s+/i, '')
    .replace(/^(an?|the)\s+/i, '')
    .replace(/\s+(mean|means|work|works|do|does)$/i, '')
    .replace(/\s+in (js|javascript|typescript|ts|python|java|c\+\+|c)$/i, '')
    .trim()
    .slice(0, 60);
}

/** A symbol the question asks about: in quotes or backticks, or standing alone ("what does && mean"). */
function symbolIn(text: string): string | null {
  const quoted = text.match(/[`'"“]([^`'"”\w\s]{1,3})[`'"”]/);
  if (quoted && SYMBOLS.includes(quoted[1])) return quoted[1];
  for (const sym of SYMBOLS) {
    const esc = sym.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    // the symbol on its own between spaces (or at the ends): "what does && mean", "what is %"
    if (new RegExp(`(^|\\s)${esc}(\\s|\\?|$)`).test(text)) return sym;
  }
  return null;
}

/**
 * What the question is about. `selected` is the picked line (1-based) or null; `lineCount` the program's
 * number of lines.
 */
export function parseQuestion(text: string, selected: number | null, lineCount: number): Intent {
  const q = clean(text);
  if (!q) return { kind: 'empty' };
  const mode: AskMode = SKIPPED.test(q) ? 'skipped' : SYMBOL_WORDS.test(q) ? 'symbol' : 'explain';
  // "line 7" names the line itself
  const named = q.match(/\bline\s*(?:number\s*)?#?(\d+)\b/i);
  if (named) {
    const n = Number(named[1]);
    return n >= 1 && n <= lineCount ? { kind: 'line', line: n, mode } : { kind: 'bad-line', line: n, count: lineCount };
  }
  const sym = symbolIn(q);
  if (sym) return { kind: 'symbol', symbol: sym, id: conceptIn(sym) ?? undefined };
  // "what does this do", "why was this skipped", "explain": the picked line, or ask for one
  if (DEICTIC.some((re) => re.test(q)) || (mode !== 'explain' && /\b(this|that|it|line)\b/i.test(q))) {
    const id = conceptIn(q, { deictic: true });
    if (!id) return selected === null ? { kind: 'need-line' } : { kind: 'line', line: selected, mode };
    return { kind: 'concept', id };
  }
  const id = conceptIn(q);
  if (id) return { kind: 'concept', id };
  const topic = topicOf(q);
  const ids = suggestionsFor(topic);
  if (ids.length) return { kind: 'suggest', ids, topic };
  return { kind: 'unknown', topic };
}
