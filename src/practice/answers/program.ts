// A worked answer as a whole program: the question's starter, with the starter's placeholders
// (functions, or the class of a "make this class" question) replaced by the answer's of the same
// name. main() and the helpers stay the starter's, which are already checked, so the answer can be
// visualised as it is shown. Helpers the answer adds go just before the part that uses them.
import type { CodeLanguage } from '../../examples';

interface Unit {
  /** the function, class or struct it defines (null: a global line, a comment) */
  name: string | null;
  kind: 'function' | 'class' | null;
  lines: string[];
}

const PY_FN = /^def (\w+)\(/;
const PY_CLASS = /^class (\w+)\b/;
const JS_FN = /^function (\w+)\(/;
const CLASS = /^(?:public\s+|abstract\s+|final\s+)*(?:class|struct|interface)\s+(\w+)\b[^;]*\{\s*$/;
const C_FN = /^(?:static\s+)?[\w<>[\],:*& ]+?\b(\w+)\([^;]*\)\s*(?:const\s*)?\{\s*$/;

/** What a top-level line starts: a function or class of the given name, or nothing. */
function header(line: string, language: CodeLanguage): { name: string; kind: 'function' | 'class' } | null {
  const t = line.trimStart();
  if (language === 'python') {
    const f = PY_FN.exec(t) ?? null;
    if (f) return { name: f[1], kind: 'function' };
    const c = PY_CLASS.exec(t);
    return c ? { name: c[1], kind: 'class' } : null;
  }
  const c = CLASS.exec(t);
  if (c) return { name: c[1], kind: 'class' };
  const f = (language === 'javascript' || language === 'typescript' ? JS_FN : C_FN).exec(t);
  return f && !/^(if|for|while|switch|return)\b/.test(t) ? { name: f[1], kind: 'function' } : null;
}

/** Where the unit that starts at line `start` ends (its last line). */
function endOf(lines: string[], start: number, language: CodeLanguage): number {
  if (language === 'python') {
    const indent = lines[start].search(/\S/);
    let end = start + 1;
    while (end < lines.length && (lines[end].trim() === '' || lines[end].search(/\S/) > indent)) end++;
    while (end > start + 1 && lines[end - 1].trim() === '') end--;
    return end - 1;
  }
  let depth = 0;
  let opened = false;
  for (let i = start; i < lines.length; i++) {
    for (const ch of lines[i].replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g, '')) {
      if (ch === '{') {
        depth++;
        opened = true;
      }
      if (ch === '}') depth--;
    }
    if (opened && depth === 0) return i;
  }
  return lines.length - 1;
}

/** The answer's code cut into its top-level units (a comment or global line joins the unit after it). */
function unitsOf(code: string, language: CodeLanguage): Unit[] {
  const lines = code.replace(/\s+$/, '').split('\n');
  const units: Unit[] = [];
  let pending: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      if (pending.length) pending.push(line);
      continue;
    }
    const h = header(line, language);
    if (!h) {
      pending.push(line);
      continue;
    }
    const end = endOf(lines, i, language);
    units.push({ name: h.name, kind: h.kind, lines: [...pending, ...lines.slice(i, end + 1)] });
    pending = [];
    i = end;
  }
  if (pending.length) units.push({ name: null, kind: null, lines: pending });
  return units;
}

/** The first and last line of the starter's function or class called name (null if it has none). */
function blockOf(lines: string[], name: string, kind: 'function' | 'class', language: CodeLanguage): [number, number] | null {
  const start = lines.findIndex((l) => {
    const h = header(l, language);
    return h !== null && h.name === name && h.kind === kind;
  });
  return start < 0 ? null : [start, endOf(lines, start, language)];
}

const indentOf = (line: string) => /^(\s*)/.exec(line)![1];

/** The starter with the answer's units in place of the placeholders. */
export function answerProgram(starter: string, language: CodeLanguage, code: string, includes: string[] = []): string {
  const units = unitsOf(code, language);
  let lines = starter.split('\n');
  // Java: classes outside Main are top-level; everything else belongs inside class Main.
  const topLevel = (u: Unit) => language === 'java' && u.kind === 'class';
  const mainAt = () => lines.findIndex((l) => /^public class Main\b/.test(l));

  // Each chunk is a run of helper units ending with one that replaces a placeholder (or the last ones).
  type Chunk = { units: Unit[]; target: Unit | null };
  const chunks: Chunk[] = [];
  let run: Unit[] = [];
  for (const u of units) {
    if (topLevel(u)) {
      chunks.push({ units: [u], target: u });
      continue;
    }
    run.push(u);
    if (u.name && u.kind && blockOf(lines, u.name, u.kind, language)) {
      chunks.push({ units: run, target: u });
      run = [];
    }
  }
  if (run.length) chunks.push({ units: run, target: null });
  if (!chunks.some((c) => c.target && blockOf(lines, c.target.name!, c.target.kind!, language))) {
    throw new Error(`The answer replaces none of the starter's functions (${units.map((u) => u.name).join(', ')}).`);
  }

  let lastEnd = -1;
  let lastIndent = '';
  for (const chunk of chunks) {
    const block = chunk.target ? blockOf(lines, chunk.target.name!, chunk.target.kind!, language) : null;
    let at: number;
    let indent: string;
    let remove = 0;
    if (block) {
      at = block[0];
      indent = indentOf(lines[block[0]]);
      remove = block[1] - block[0] + 1;
    } else if (chunk.target && topLevel(chunk.target)) {
      // A helper class the starter does not have: before class Main.
      at = mainAt();
      indent = '';
    } else {
      // Helpers after the last placeholder: right after it.
      at = lastEnd + 1;
      indent = lastIndent;
    }
    const text = chunk.units.flatMap((u, k) => [...(k > 0 ? [''] : []), ...u.lines.map((l) => (l ? indent + l : l))]);
    const insert = block ? text : at === mainAt() ? [...text, ''] : ['', ...text];
    lines.splice(at, remove, ...insert);
    lastEnd = at + insert.length - 1;
    lastIndent = indent;
  }

  let result = lines.join('\n').replace(/\n{4,}/g, '\n\n\n');
  if (language !== 'python') result = result.replace(/\n{3,}/g, '\n\n');
  for (const inc of includes) {
    if (result.includes(inc)) continue;
    const all = [...result.matchAll(/^(#include .*|import .*;|import .*|from .* import .*)$/gm)];
    const last = all[all.length - 1];
    result = last ? result.slice(0, last.index! + last[0].length) + `\n${inc}` + result.slice(last.index! + last[0].length) : `${inc}\n\n${result}`;
  }
  return result;
}
