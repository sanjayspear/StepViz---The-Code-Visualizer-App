// "Ask about this": code requests (owner, 2026-12-06: "write program to print reverse a given string using java
// prgram" got TypeScript). The language named in the question wins over the editor's; the reply is checked to be
// in that language; tags a small model leaks ([P], [BR], [CODE]...) are cleaned out of every AI answer.
import type { Trace } from '../trace/types';

export type CodeLang = 'python' | 'javascript' | 'typescript' | 'java' | 'cpp' | 'c' | 'csharp' | 'go' | 'rust' | 'kotlin' | 'swift' | 'php' | 'ruby' | 'sql' | 'bash';

export const CODE_LANG_NAMES: Record<CodeLang, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
  csharp: 'C#',
  go: 'Go',
  rust: 'Rust',
  kotlin: 'Kotlin',
  swift: 'Swift',
  php: 'PHP',
  ruby: 'Ruby',
  sql: 'SQL',
  bash: 'Bash',
};

/** The languages StepViz runs and visualizes (its own runners); the others are shown but never run. */
export const RUNNABLE: ReadonlySet<CodeLang> = new Set(['python', 'javascript', 'typescript', 'java', 'cpp', 'c']);
export const isRunnable = (l: CodeLang): l is Trace['language'] => RUNNABLE.has(l);

/** Names for each language, as people write them. `context`: only with a word like "in", "using", "program". */
const NAMES: { lang: CodeLang; names: string[]; context?: boolean; typos?: boolean }[] = [
  { lang: 'javascript', names: ['javascript', 'js', 'node', 'nodejs', 'node.js', 'ecmascript'], typos: true },
  { lang: 'typescript', names: ['typescript', 'ts'], typos: true },
  { lang: 'python', names: ['python', 'py', 'python3'], typos: true },
  { lang: 'java', names: ['java'], typos: true },
  { lang: 'cpp', names: ['c++', 'cpp', 'cplusplus', 'c plus plus'] },
  { lang: 'csharp', names: ['c#', 'csharp', 'c sharp', 'dotnet', '.net'], typos: true },
  { lang: 'go', names: ['golang'], typos: true },
  { lang: 'go', names: ['go'], context: true },
  { lang: 'rust', names: ['rust'], context: true },
  { lang: 'kotlin', names: ['kotlin'], typos: true },
  { lang: 'swift', names: ['swift'], context: true },
  { lang: 'php', names: ['php'] },
  { lang: 'ruby', names: ['ruby'], context: true },
  { lang: 'sql', names: ['sql', 'mysql', 'postgres', 'postgresql', 'sqlite'] },
  { lang: 'bash', names: ['bash', 'shell script', 'shell', 'sh script', 'zsh'] },
  { lang: 'c', names: ['c', 'ansi c'], context: true },
];

const BEFORE = String.raw`(?:in|using|use|with|write|written in|language|lang|into|to)`;
const AFTER = String.raw`(?:program|prgram|progam|programme|code|script|language|lang|version|function|example|snippet|solution|app)`;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/#]/g, '\\$&');

/** Damerau-Levenshtein (optimal string alignment) distance, for "pyhton", "javva", "typscript". */
function osa(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** The programming language a question names, if any ("using java prgram" -> java, "JS" -> javascript). */
export function languageIn(question: string): CodeLang | null {
  const q = ` ${question.toLowerCase().replace(/\s+/g, ' ').trim()} `;
  // exact names first, longest first (so "javascript" wins over "java", "c++" over "c")
  const exact = NAMES.flatMap((n) => n.names.map((name) => ({ ...n, name }))).sort((a, b) => b.name.length - a.name.length);
  for (const n of exact) {
    const word = `(?<![\\w+#.])${esc(n.name)}(?![\\w+#])`;
    const re = n.context ? new RegExp(`\\b${BEFORE}\\s+(?:the\\s+|a\\s+)?${word}|${word}\\s+${AFTER}\\b`) : new RegExp(word);
    if (re.test(q)) return n.lang;
  }
  // typos of the longer names: "pyhton", "javva", "typscript", "javasript"
  const words = q.match(/[a-z#+]{4,}/g) ?? [];
  let best: { lang: CodeLang; d: number } | null = null;
  for (const w of words) {
    if (/^(program|prgram|progam|programme|string|reverse|print|write|given|using|function|number)$/.test(w)) continue;
    for (const n of NAMES)
      if (n.typos)
        for (const name of n.names) {
          if (name.length < 4) continue;
          const d = osa(w, name);
          const allowed = name.length <= 5 ? 1 : 2;
          if (d > 0 && d <= allowed && (!best || d < best.d)) best = { lang: n.lang, d };
        }
  }
  return best?.lang ?? null;
}

/** The fence tags each language may use in a reply. */
export const FENCE_TAGS: Record<CodeLang, string[]> = {
  python: ['python', 'py', 'python3'],
  javascript: ['javascript', 'js', 'node', 'jsx'],
  typescript: ['typescript', 'ts', 'tsx'],
  java: ['java'],
  cpp: ['cpp', 'c++', 'cc', 'cxx'],
  c: ['c'],
  csharp: ['csharp', 'cs', 'c#'],
  go: ['go', 'golang'],
  rust: ['rust', 'rs'],
  kotlin: ['kotlin', 'kt'],
  swift: ['swift'],
  php: ['php'],
  ruby: ['ruby', 'rb'],
  sql: ['sql', 'mysql', 'postgresql'],
  bash: ['bash', 'sh', 'shell', 'zsh'],
};

const SIGNS: Record<CodeLang, RegExp[]> = {
  java: [/\bclass\s+\w+/, /\bpublic\s+static\s+void\s+main\s*\(|System\.out\.print/],
  python: [/^\s*(def\s+\w+\s*\(.*\)\s*:|print\(|for\s+\w+\s+in\s+.*:|import\s+\w+|\w+\s*=\s*.+)$/m],
  javascript: [/console\.log\(|\bfunction\b|=>|\b(let|const|var)\s+\w+/],
  typescript: [/console\.log\(|\bfunction\b|=>|\b(let|const|var)\s+\w+/],
  cpp: [/#include\s*<(iostream|vector|string|bits\/stdc\+\+\.h|algorithm)>|\bstd::|\bcout\s*<</],
  c: [/#include\s*<(stdio|stdlib|string)\.h>/, /\bint\s+main\s*\(/],
  csharp: [/\bConsole\.Write(Line)?\(|\busing\s+System\b|\bstatic\s+void\s+Main\s*\(/],
  go: [/^\s*package\s+main\b/m, /\bfunc\s+main\s*\(\s*\)/],
  rust: [/\bfn\s+main\s*\(\s*\)/],
  kotlin: [/\bfun\s+main\s*\(/],
  swift: [/\bprint\(|\bfunc\s+\w+|\b(let|var)\s+\w+/],
  php: [/<\?php|\becho\b.*\$|\$\w+\s*=/],
  ruby: [/\bputs\b|\bdef\s+\w+.*\n[\s\S]*\bend\b/],
  sql: [/\b(SELECT|CREATE\s+TABLE|INSERT\s+INTO|UPDATE|DELETE\s+FROM)\b/i],
  bash: [/^#!\/(usr\/)?bin\/(env\s+)?(ba|z)?sh|\becho\b/m],
};
/** signs that a program is in some OTHER language than the one checked */
const FOREIGN: Partial<Record<CodeLang, RegExp>> = {
  java: /console\.log|\bfunction\s+\w+\s*\(|\bdef\s+\w+\s*\(.*\):|#include|\bfn\s+main|\bfun\s+main|Console\.Write|:\s*(number|string|boolean)\b/,
  python: /console\.log|System\.out|#include|\bfunction\b|;\s*$|\bpublic\s+static\b|\{\s*$/m,
  javascript: /System\.out|\bpublic\s+static\b|#include|\bdef\s+\w+\s*\(.*\):|:\s*(number|string|boolean|void)\b|\binterface\s+\w+\s*\{|\bfn\s+main/,
  typescript: /System\.out|\bpublic\s+static\s+void\s+main|#include|\bdef\s+\w+\s*\(.*\):|\bfn\s+main/,
  cpp: /System\.out|console\.log|\bdef\s+\w+\s*\(.*\):|Console\.Write/,
  c: /System\.out|console\.log|\bstd::|\bcout\b|\bclass\s+\w+|#include\s*<iostream>|Console\.Write/,
  csharp: /System\.out|console\.log|#include|\bdef\s+\w+\s*\(.*\):/,
  go: /System\.out|console\.log|#include|\bdef\s+\w+\s*\(.*\):/,
  rust: /System\.out|console\.log|#include|\bdef\s+\w+\s*\(.*\):/,
  kotlin: /System\.out\.println\(|console\.log|#include|\bdef\s+\w+\s*\(.*\):|\bpublic\s+static\s+void/,
};

/** Is `code` (with the fence tag the model gave it) in `lang`? */
export function looksLike(code: string, lang: CodeLang, fenceTag = ''): boolean {
  const tag = fenceTag.toLowerCase();
  if (tag && !FENCE_TAGS[lang].includes(tag) && !(lang === 'typescript' && FENCE_TAGS.javascript.includes(tag))) {
    // a tag of another known language is a clear "no"; an unknown tag ("text") says nothing
    if (Object.values(FENCE_TAGS).some((tags) => tags.includes(tag))) return false;
  }
  if (FOREIGN[lang]?.test(code)) return false;
  return SIGNS[lang].every((re) => re.test(code));
}

// ---- cleaning what the model says ------------------------------------------------------------------------------

/** Tags a small model leaks into its text ([P], [/P], [BR], [CODE], <p>, <br>...). */
const PARAGRAPH_TAGS = /\[\/?(?:P|G|BR|PARA|PARAGRAPH|NEWLINE|NL)\]|<\/?p>|<br\s*\/?>/gi;
const OTHER_TAGS = /\[\/?(?:B|I|U|EM|STRONG|TEXT|ANSWER|EXPLANATION|INST|SYS)\]|<\/?(?:b|i|u|em|strong)>|<<\/?SYS>>/gi;

/**
 * The model's text with leaked tags removed: paragraph-like tags become paragraph breaks, [CODE]...[/CODE] becomes
 * a fenced block, other tags go. Code inside ``` fences is left exactly as it is.
 */
export function sanitizeAnswer(text: string): string {
  const parts = text.replace(/\r/g, '').split(/(```[\s\S]*?(?:```|$))/);
  const out = parts.map((p, i) => {
    if (i % 2 === 1) return p; // a fenced code block
    return p
      .replace(/\[CODE(?:=(\w+))?\]\s*([\s\S]*?)\s*\[\/CODE\]/gi, (_, lang: string | undefined, code: string) => `\n\n\`\`\`${lang ?? ''}\n${code}\n\`\`\`\n\n`)
      .replace(/\[\/?CODE\]/gi, '')
      .replace(PARAGRAPH_TAGS, '\n\n')
      .replace(OTHER_TAGS, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n');
  });
  return out.join('').trim();
}

/** Language names that may appear in an explanation, to catch "This TypeScript program" in a Java answer. */
const NAME_PATTERNS: [CodeLang, RegExp][] = [
  ['typescript', /\btypescript\b/i],
  ['javascript', /\bjavascript\b|\bnode\.?js\b/i],
  ['java', /\bjava\b(?!script)/i],
  ['python', /\bpython\b/i],
  ['cpp', /\bc\+\+/i],
  ['csharp', /\bc#|\bc sharp\b/i],
  ['kotlin', /\bkotlin\b/i],
  ['go', /\bgolang\b|\bgo program\b/i],
  ['rust', /\brust\b/i],
];

/** The explanation without sentences that name a different language than the code's. */
export function explanationFor(note: string, lang: CodeLang): string {
  const sentences = note.split(/(?<=[.!?])\s+/);
  const keep = sentences.filter((s) => !NAME_PATTERNS.some(([l, re]) => l !== lang && !(lang === 'typescript' && l === 'javascript') && re.test(s)));
  return keep.join(' ').trim();
}
