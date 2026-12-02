// Long comments in worked answers (owner, 2026-12-02): a comment longer than about 70 characters is
// cut over several comment lines of its own (at the line's indent, above the code it explains), so
// the reader does not have to scroll sideways for it. Only comments move: the code is unchanged
// (tests/practice-answers.spec.ts checks the programs without comments are the same).
import type { CodeLanguage } from '../../examples';

export const MAX_COMMENT = 70;

/** For each line: where its comment starts (the # or //), or -1. Strings and block comments are skipped. */
export function commentStarts(code: string, language: CodeLanguage): number[] {
  const python = language === 'python';
  const starts: number[] = [];
  let line = 0;
  let col = 0;
  let current = -1;
  let quote: string | null = null; // ' " ` ''' """
  let block = false; // /* ... */
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === '\n') {
      starts[line] = current;
      line++;
      col = 0;
      current = -1;
      // A one-line string can't go on past the end of the line (a broken program; give up on it).
      if (quote && quote.length === 1 && quote !== '`') quote = null;
      continue;
    }
    if (current >= 0) {
      col++;
      continue;
    }
    if (block) {
      if (c === '*' && code[i + 1] === '/') {
        block = false;
        i++;
        col++;
      }
    } else if (quote) {
      if (c === '\\') {
        i++;
        col++;
      } else if (code.startsWith(quote, i)) {
        i += quote.length - 1;
        col += quote.length - 1;
        quote = null;
      }
    } else if (python && c === '#') {
      current = col;
    } else if (!python && c === '/' && code[i + 1] === '/') {
      current = col;
    } else if (!python && c === '/' && code[i + 1] === '*') {
      block = true;
      i++;
      col++;
    } else if (python && (code.startsWith('"""', i) || code.startsWith("'''", i))) {
      quote = code.slice(i, i + 3);
      i += 2;
      col += 2;
    } else if (c === '"' || c === "'" || (c === '`' && !python)) {
      quote = c;
    }
    col++;
  }
  starts[line] = current;
  return starts;
}

/** Words of a comment, cut into pieces of at most `max` characters. */
function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (cur && cur.length + 1 + word.length > max) {
      out.push(cur);
      cur = word;
    } else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) out.push(cur);
  return out;
}

/** The code with every comment longer than `max` characters cut over comment lines of its own. */
export function splitLongComments(code: string, language: CodeLanguage, max = MAX_COMMENT): string {
  const marker = language === 'python' ? '#' : '//';
  const starts = commentStarts(code, language);
  const out: string[] = [];
  code.split('\n').forEach((line, i) => {
    const at = starts[i];
    if (at === undefined || at < 0) {
      out.push(line);
      return;
    }
    const text = line.slice(at + marker.length).trim();
    if (text.length <= max) {
      out.push(line);
      return;
    }
    const indent = /^\s*/.exec(line)![0];
    const before = line.slice(0, at).trimEnd();
    for (const piece of wrap(text, max)) out.push(`${indent}${marker} ${piece}`);
    if (before.trim()) out.push(before);
  });
  return out.join('\n');
}

/** The code without its comments (whole comment lines dropped, trailing ones cut off). */
export function withoutComments(code: string, language: CodeLanguage): string {
  const starts = commentStarts(code, language);
  return code
    .split('\n')
    .map((line, i) => (starts[i] >= 0 ? line.slice(0, starts[i]).trimEnd() : line))
    .filter((line, i) => !(starts[i] >= 0 && line.trim() === ''))
    .join('\n');
}
