// A worked answer as a whole program: the question's starter, with the starter's placeholder
// functions replaced by the answer's (same names). main() and the helpers stay the starter's, which
// are already checked, so the answer can be visualised as it is shown.
import type { CodeLanguage } from '../../examples';

/** The names of the functions written in a piece of code. */
function namesIn(code: string, language: CodeLanguage): string[] {
  const re =
    language === 'python' ? /^def (\w+)\(/gm
    : language === 'javascript' ? /^function (\w+)\(/gm
    : /^(?:static\s+)?[\w<>[\],:*& ]+?\b(\w+)\([^;]*\)\s*(?:const\s*)?\{$/gm;
  return [...code.matchAll(re)].map((m) => m[1]).filter((n) => n !== 'main');
}

/** The first and last line of the function called name in the starter (or null). */
function blockOf(lines: string[], name: string, language: CodeLanguage): [number, number] | null {
  const header =
    language === 'python' ? new RegExp(`^(\\s*)def ${name}\\(`)
    : language === 'javascript' ? new RegExp(`^(\\s*)function ${name}\\(`)
    : new RegExp(`^(\\s*)(?:static\\s+)?[\\w<>[\\],:*& ]+?\\b${name}\\([^;]*\\)\\s*(?:const\\s*)?\\{$`);
  const start = lines.findIndex((l) => header.test(l));
  if (start < 0) return null;
  if (language === 'python') {
    const indent = header.exec(lines[start])![1].length;
    let end = start + 1;
    while (end < lines.length && (lines[end].trim() === '' || lines[end].search(/\S/) > indent)) end++;
    while (end > start + 1 && lines[end - 1].trim() === '') end--;
    return [start, end - 1];
  }
  let depth = 0;
  for (let i = start; i < lines.length; i++) {
    for (const ch of lines[i].replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g, '')) {
      if (ch === '{') depth++;
      if (ch === '}') depth--;
    }
    if (depth === 0) return [start, i];
  }
  return null;
}

/** The starter with the answer's functions in place of the placeholders (and any helpers the answer adds). */
export function answerProgram(starter: string, language: CodeLanguage, code: string, includes: string[] = []): string {
  let lines = starter.split('\n');
  const names = namesIn(code, language);
  // Where the answer goes: the first placeholder it replaces; the other placeholders are removed.
  let at: number | null = null;
  let indent = '';
  for (const name of names) {
    const block = blockOf(lines, name, language);
    if (!block) continue;
    if (at === null || block[0] < at) {
      at = block[0];
      indent = /^(\s*)/.exec(lines[block[0]])![1];
    }
    lines.splice(block[0], block[1] - block[0] + 1, '\u0000');
  }
  if (at === null) throw new Error(`The answer replaces none of the starter's functions (${names.join(', ')}).`);
  const answer = code
    .trim()
    .split('\n')
    .map((l) => (l ? indent + l : l));
  const first = lines.indexOf('\u0000');
  lines.splice(first, 1, ...answer);
  // Two placeholders next to each other left a blank line each: keep one.
  lines = lines.filter((l) => l !== '\u0000');
  let text = lines.join('\n').replace(/\n{3,}(?=\S)/g, () => (language === 'python' ? '\n\n\n' : '\n\n'));
  for (const inc of includes) {
    if (text.includes(inc)) continue;
    const all = [...text.matchAll(/^(#include .*|import .*;)$/gm)];
    const last = all[all.length - 1];
    text = last ? text.slice(0, last.index! + last[0].length) + `\n${inc}` + text.slice(last.index! + last[0].length) : `${inc}\n\n${text}`;
  }
  return text;
}
