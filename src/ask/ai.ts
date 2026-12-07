// "Ask about this" with Ollama (owner, 2026-12-06, revised: "answer ANY question").
//  - Questions about the program: the model gets only fixed instructions and the facts from the trace; its
//    answer is checked against them (retry once with the reasons, else the built-in answer stays).
//  - Anything else: the model gets the question, the program as optional background and the recent questions
//    and answers. These answers cannot be checked, so they are labelled that way; the model is told to say
//    "I'm not sure" when it is not sure.
//  - Code requests: the program the model writes is run in StepViz's own runner; one retry with the error.
import type { Trace } from '../trace/types';
import type { ChatMessage } from '../ai/prompt';
import { sentencesIn } from '../ai/validate';
import type { LineFacts } from './lineFacts';
import type { AskMode } from './intent';
import { CODE_LANG_NAMES, FENCE_TAGS, explanationFor, isRunnable, languageIn, looksLike, sanitizeAnswer, type CodeLang } from './codegen';

export type CheckedKind = { kind: 'line'; mode: AskMode; facts: LineFacts } | { kind: 'program' };

export const LANGUAGE_NAMES: Record<Trace['language'], string> = { python: 'Python', javascript: 'JavaScript', typescript: 'TypeScript', java: 'Java', cpp: 'C++', c: 'C' };

// ---- a) questions about the program (checked) ----------------------------------------------------------------

export const ASK_SYSTEM = `You are a patient programming teacher talking to a beginner.
You are given FACTS from a real run of the student's program.
Reply with JSON only: {"answer": "..."}

Rules for "answer":
1. 2 to 5 short sentences in plain words. No code blocks, no lists.
2. Use only values, numbers, names and line numbers that appear in the FACTS. Never invent a value or a variable.
3. Name the real variables and quote their real values from the FACTS.
4. Say a line has run, or has not run yet, only as the FACTS say. Do not predict values from later steps.
5. The first time you use a symbol such as !, &&, ===, %, ++ or =>, say what it means in plain words.`;

const QUESTION: Record<AskMode, string> = {
  explain: 'Explain this line to the student: what it does, and what it did in this run.',
  skipped: 'Why has this line not run (or why was it skipped)? Use the FACTS about what controls it.',
  symbol: 'Explain the symbols and operators on this line in plain words.',
};

/** `question` is the student's question about the program (it is answered from the facts only). */
export function askMessages(k: CheckedKind, factsText: string, question = ''): ChatMessage[] {
  const q = k.kind === 'line' ? QUESTION[k.mode] : `Answer the student's question about their program: "${question}"`;
  return [
    { role: 'system', content: ASK_SYSTEM },
    { role: 'user', content: `Question: ${q}\n\nFACTS:\n${factsText}` },
  ];
}

export function parseAskReply(text: string): string | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(text.slice(start, end + 1)) as { answer?: unknown };
    if (typeof data.answer !== 'string') return null;
    const a = data.answer.replace(/\s+/g, ' ').trim();
    return a && a.length <= 900 ? a : null;
  } catch {
    return null;
  }
}

const NUMBER_WORDS: Record<string, string> = { once: '1', twice: '2', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const inFacts = (name: string, facts: string) => new RegExp(`(^|[^\\w$])${escapeRe(name)}([^\\w$]|$)`).test(facts);
/** words that may stand before "is 5" without being a variable ("it is 5", "the answer is 5") */
const PLAIN_WORDS = new Set(['it', 'this', 'that', 'which', 'what', 'there', 'here', 'answer', 'value', 'condition', 'test', 'line', 'step', 'loop', 'list', 'array', 'text', 'string', 'character', 'letter', 'number', 'output', 'function', 'program', 'code', 'item', 'index', 'position', 'one', 'other', 'first', 'last', 'next', 'now', 'still', 'also', 'so', 'and', 'or', 'not', 'then', 'because', 'when', 'if', 'while', 'call', 'variable', 'box', 'part', 'side']);

/** Reasons an answer about the program cannot be shown; empty when it passes. */
export function validateAskAnswer(text: string, k: CheckedKind, factsText: string): string[] {
  const reasons: string[] = [];
  if (/```|^\s{4,}\S/m.test(text)) reasons.push('it has a code block');
  const sentences = sentencesIn(text);
  if (sentences.length < 1 || sentences.length > 5) reasons.push(`it has ${sentences.length} sentences (1 to 5 allowed)`);
  if (!/[.!?]["')”]?$/.test(text.trim())) reasons.push('it stops in the middle of a sentence');
  // every number must be in the facts
  const factNumbers = new Set(factsText.match(/-?\d+(?:\.\d+)?/g) ?? []);
  for (const n of text.match(/(?<![\w.])-?\d+(?:\.\d+)?(?![\w])/g) ?? []) if (!factNumbers.has(n) && !factNumbers.has(n.replace(/^-/, ''))) reasons.push(`it mentions ${n}, which is not in the facts`);
  // quoted values must be in the facts
  for (const m of text.matchAll(/"([^"]{1,40})"|“([^”]{1,40})”/g)) {
    const v = m[1] ?? m[2];
    if (!factsText.includes(`"${v}"`) && !factsText.includes(`'${v}'`) && !(v.length >= 3 && factsText.includes(v)) && !/^(not|and|or|is|means?)\b/i.test(v)) reasons.push(`it quotes "${v}", which is not in the facts`);
  }
  for (const m of text.matchAll(/(?<![\w])'([^'\s][^']{0,38})'(?![\w])/g)) {
    const v = m[1];
    if (!factsText.includes(`"${v}"`) && !factsText.includes(`'${v}'`) && !(v.length >= 3 && factsText.includes(v))) reasons.push(`it quotes '${v}', which is not in the facts`);
  }
  for (const m of text.matchAll(/`([^`]{1,60})`/g)) if (!factsText.includes(m[1])) reasons.push(`it shows \`${m[1]}\`, which is not in the facts`);
  // code-like names: calls, lookups, camelCase / snake_case words, and "x is 5" / "x = 5" claims
  for (const m of text.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)(?=\s*[([]|\.[A-Za-z_$])/g)) {
    const name = m[1];
    if (/^(I|A|The|It|If|In|This|That|So|When|Then|Each|For|Here|Your|You|We|Line|Step|Like|And|Or|Not|But)$/.test(name)) continue;
    if (!inFacts(name, factsText)) reasons.push(`it names ${name}, which is not in the facts`);
  }
  for (const m of text.matchAll(/(?<![\w$.])([a-z]+[A-Z][\w$]*|[A-Za-z]+_[\w$]+)(?![\w$])/g)) if (!inFacts(m[1], factsText)) reasons.push(`it names ${m[1]}, which is not in the facts`);
  for (const m of text.matchAll(/(?<![\w$.])(?<!\b(?:the|a|an|this|that|its|their|each|every|of)\s)([A-Za-z_$][\w$]*)\s+(?:is|was|equals|becomes|became|holds|=)\s+(?:now\s+|still\s+)?(-?\d|"|'|\[|true\b|false\b|null\b|None\b|undefined\b)/g)) {
    const name = m[1];
    if (PLAIN_WORDS.has(name.toLowerCase())) continue;
    if (!inFacts(name, factsText)) reasons.push(`it names ${name}, which is not in the facts`);
  }
  if (k.kind === 'line') reasons.push(...lineClaimProblems(text, k.facts));
  return [...new Set(reasons)];
}

/** Claims about the run that must match the trace: has it run, how often, what its answer was. */
function lineClaimProblems(text: string, f: LineFacts): string[] {
  const out: string[] = [];
  const t = text.toLowerCase();
  const notYet = /\b(has not run|hasn't run|has not been run|not run yet|never ran|never runs|did not run|didn't run|has not been reached|not been reached)\b/.test(t);
  const ran = /\b(has run|ran|was run|is running now|runs now|has been run|was executed|has executed)\b/.test(t.replace(/\b(has not run|hasn't run|never ran|did not run|didn't run|not run yet)\b/g, ''));
  if (f.shape === 'code') {
    if (f.runsSoFar > 0 && notYet && !/\b(other|the rest|rest of the)\b/.test(t)) out.push(`it says the line has not run, but it ran ${f.runsSoFar} time(s) so far`);
    if (f.runsSoFar === 0 && ran && !/\b(will|later|when|if|only|once it)\b[^.]*\b(run|ran)/.test(t)) out.push('it says the line ran, but it has not run yet');
  }
  for (const m of t.matchAll(/\b(?:ran|run|runs|executed|checked)\s+(\d+|once|twice|two|three|four|five|six|seven|eight|nine|ten)(?:\s+times?)?\b/g)) {
    const n = Number(NUMBER_WORDS[m[1]] ?? m[1]);
    const allowed = [f.runsSoFar, f.runs, f.controller?.checks, f.controller?.trueCount, f.defines?.calls].filter((x) => x !== undefined);
    if (!allowed.includes(n)) out.push(`it says ${m[0]}, but the line ran ${f.runsSoFar} time(s) so far (${f.runs} in the whole run)`);
  }
  if (f.answers && (f.answers.true === 0 || f.answers.false === 0)) {
    const only = f.answers.true ? 'true' : 'false';
    const other = only === 'true' ? 'false' : 'true';
    if (new RegExp(`\\b(the )?(whole )?condition (is|was|came out|gave) (now )?${other}\\b`).test(t)) out.push(`it says the condition was ${other}, but it was ${only} each time so far`);
  }
  if (f.now?.result !== undefined) {
    const other = f.now.result ? 'false' : 'true';
    if (new RegExp(`\\b(right now|now|at this step)[^.]*\\bcondition (is|was) ${other}\\b|\\bcondition is now ${other}\\b`).test(t)) out.push(`it says the condition is ${other} now, but it is ${f.now.result}`);
  }
  return out;
}

export function askRetryMessage(reasons: string[]): string {
  return `That answer cannot be shown, because ${reasons.join('; ')}. Answer again with JSON only, using only the FACTS. Keep it to short sentences.`;
}

export type AskAiResult = { state: 'done'; answer: string } | { state: 'rejected'; reasons: string[] };

export type Chat = (messages: ChatMessage[], attempt: number, opts?: { json?: boolean }) => Promise<string>;

/** A question about the program: ask, check against the facts, retry once with the reasons. */
export async function askWithCheck(k: CheckedKind, factsText: string, chat: Chat, question = ''): Promise<AskAiResult> {
  const messages = askMessages(k, factsText, question);
  const judge = (reply: string): AskAiResult => {
    const a = parseAskReply(reply);
    if (!a) return { state: 'rejected', reasons: ['the reply was not {"answer": "..."} JSON'] };
    const reasons = validateAskAnswer(a, k, factsText);
    return reasons.length ? { state: 'rejected', reasons } : { state: 'done', answer: a };
  };
  const first = await chat(messages, 1, { json: true });
  const r1 = judge(first);
  if (r1.state === 'done') return r1;
  const second = await chat([...messages, { role: 'assistant', content: first }, { role: 'user', content: askRetryMessage(r1.reasons) }], 2, { json: true });
  return judge(second);
}

// ---- b) / c) anything else (not checked) ----------------------------------------------------------------------

export interface Background {
  language: Trace['language'];
  source: string;
  /** recent questions and answers, oldest first */
  history: { question: string; answer: string }[];
  /** the latest Run output and error (Home, Practice), so the student never pastes them */
  output?: string;
  error?: string;
  /** what else the student is looking at, e.g. the Practice question */
  context?: string;
  /** number the program's lines (no trace: the model must find "line 3" itself) */
  numbered?: boolean;
}

export const GENERAL_SYSTEM = `You are a friendly, knowledgeable helper inside StepViz, an app where beginners step through their code.
Answer any question the student asks, about programming or anything else.
- Be accurate. If you are not sure, say "I'm not sure" and say what you do know. Never make up facts, names, numbers or sources.
- Keep it short and clear for a beginner: under 150 words unless the student asks for more.
- Put any code in a fenced code block with its language.
- The student's program is given only as background: use it when the question is about it, otherwise ignore it.
- Start your reply with [P] when the question is about programming or computers, or [G] for anything else. Write nothing else on that first line.`;

function backgroundMessages(bg: Background): ChatMessage[] {
  let program = bg.source.length > 6000 ? `${bg.source.slice(0, 6000)}\n...` : bg.source;
  if (bg.numbered) program = program.split('\n').map((l, i) => `${String(i + 1).padStart(3)}| ${l}`).join('\n');
  const extra = [
    bg.numbered ? '(Each line starts with its line number and |; they are not part of the code.)' : '',
    bg.context ? `What the student is working on: ${bg.context.slice(0, 1500)}` : '',
    bg.output?.trim() ? `The program's latest output:\n\`\`\`\n${bg.output.replace(/\s+$/, '').slice(0, 2000)}\n\`\`\`` : '',
    bg.error ? `The program's latest error: ${bg.error.slice(0, 1000)}` : '',
  ].filter(Boolean);
  const out: ChatMessage[] = [
    { role: 'user', content: [`Background: the student's ${LANGUAGE_NAMES[bg.language]} program in StepViz (as it is right now):\n\`\`\`${bg.language}\n${program}\n\`\`\``, ...extra].join('\n\n') },
    { role: 'assistant', content: 'Thanks, I have the program as background.' },
  ];
  for (const h of bg.history.slice(-3)) out.push({ role: 'user', content: h.question }, { role: 'assistant', content: h.answer });
  return out;
}

export function generalMessages(question: string, bg: Background): ChatMessage[] {
  return [{ role: 'system', content: GENERAL_SYSTEM }, ...backgroundMessages(bg), { role: 'user', content: question }];
}

/** The model's plain-text answer without its [P] / [G] tag and any other leaked tags; null if empty. */
export function cleanGeneral(reply: string): string | null {
  const t = sanitizeAnswer(reply.replace(/\r/g, '').trim().replace(/^\[(P|G)\]\s*/i, ''));
  return t ? t.slice(0, 4000) : null;
}

/** The model's own tag: programming (P) or anything else (G); null when it left it out. */
export function topicTag(reply: string): 'programming' | 'other' | null {
  const m = reply.trim().match(/^\[(P|G)\]/i);
  return m ? (m[1].toUpperCase() === 'P' ? 'programming' : 'other') : null;
}

// ---- code requests (run in StepViz when StepViz can run that language) --------------------------------------

export type DryRun = { ok: true; output: string } | { ok: false; error: string };
export type Runner = (code: string, language: Trace['language']) => Promise<DryRun>;

export type CodeResult =
  /** ran in StepViz without errors */
  | { state: 'verified'; lang: CodeLang; code: string; note: string; output: string }
  /** a StepViz language, but it still failed after one retry with the error */
  | { state: 'unverified'; lang: CodeLang; code: string; note: string; error: string }
  /** a language StepViz does not run: shown, never run */
  | { state: 'not-runnable'; lang: CodeLang; code: string; note: string }
  /** still not in the requested language after one stricter retry: shown, not run */
  | { state: 'wrong-language'; lang: CodeLang; code: string; note: string }
  | { state: 'none'; lang: CodeLang; reply: string };

const CODE_SYSTEM = `You are a friendly programming teacher inside StepViz, an app where beginners step through their code.
When asked for a program, write one complete, runnable program for a beginner.
- Do not read any input from the user: put example values in the code. Print the results.
- Reply with one or two short plain sentences that describe the program, then the whole program in one fenced code block marked with its language.
- No other formatting: no tags, no headings, no lists.`;

function shapeFor(lang: CodeLang): string {
  if (lang === 'java') return ' Put everything in public class Main with a public static void main(String[] args) method.';
  if (lang === 'cpp' || lang === 'c') return ' Include the headers it needs and an int main() that returns 0.';
  if (lang === 'go') return ' Use package main and func main().';
  if (lang === 'csharp') return ' Use a static void Main method.';
  return '';
}

/** "Write the program in Java. Do not use any other language." with the student's request. */
export function codeMessages(task: string, lang: CodeLang, bg: Background): ChatMessage[] {
  const name = CODE_LANG_NAMES[lang];
  const about = /\b(my|this|the)\s+(code|program)\b/i.test(task);
  const history: ChatMessage[] = bg.history.slice(-3).flatMap((h) => [
    { role: 'user' as const, content: h.question },
    { role: 'assistant' as const, content: h.answer },
  ]);
  // the student's own program only when the request is about it (its language must not leak into the answer)
  const program: ChatMessage[] = about
    ? [
        { role: 'user', content: `Background (it may be in another language; do not copy its language): the student's ${LANGUAGE_NAMES[bg.language]} program:\n\`\`\`${bg.language}\n${bg.source.slice(0, 6000)}\n\`\`\`` },
        { role: 'assistant', content: 'Thanks.' },
      ]
    : [];
  return [
    { role: 'system', content: CODE_SYSTEM },
    ...program,
    ...history,
    { role: 'user', content: `${task}\n\nWrite the program in ${name}. Do not use any other language.${shapeFor(lang)} Mark the code block as \`\`\`${FENCE_TAGS[lang][0]}.` },
  ];
}

/** The program in the model's reply: the block marked with the language, else the first block. */
export function extractCode(reply: string, lang: CodeLang): { code: string; note: string; tag: string } | null {
  const text = sanitizeAnswer(reply);
  const blocks = [...text.matchAll(/```([\w+#-]*)[^\n]*\n([\s\S]*?)(?:```|$)/g)].map((m) => ({ tag: m[1].toLowerCase(), code: m[2].replace(/\s+$/, '') }));
  if (!blocks.length || !blocks.some((b) => b.code.trim())) return null;
  const pick = blocks.find((b) => FENCE_TAGS[lang].includes(b.tag) && b.code.trim()) ?? blocks.find((b) => b.code.trim())!;
  const note = text.replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);
  return { code: pick.code, note: explanationFor(note, lang), tag: pick.tag };
}

/** Write (or translate) a program in `lang`: check the language, run it when StepViz can, one retry each. */
async function writeProgram(messages: ChatMessage[], lang: CodeLang, chat: Chat, run: Runner): Promise<CodeResult> {
  const name = CODE_LANG_NAMES[lang];
  let convo = messages;
  let reply = await chat(convo, 1, { json: false });
  let got = extractCode(reply, lang);
  if (!got || !looksLike(got.code, lang, got.tag)) {
    // stricter, once
    convo = [...convo, { role: 'assistant', content: reply }, { role: 'user', content: got ? `That program is not in ${name}. Write the whole program again in ${name} only, in one \`\`\`${FENCE_TAGS[lang][0]} code block. Do not use any other language.` : `Please reply with the whole program in one \`\`\`${FENCE_TAGS[lang][0]} code block, in ${name}.` }];
    reply = await chat(convo, 2, { json: false });
    const again = extractCode(reply, lang);
    if (again) got = again;
    if (!got) return { state: 'none', lang, reply: sanitizeAnswer(reply) };
    if (!looksLike(got.code, lang, got.tag)) return { state: 'wrong-language', lang, code: got.code, note: got.note };
  }
  if (!isRunnable(lang)) return { state: 'not-runnable', lang, code: got.code, note: got.note };
  const r = await run(got.code, lang);
  if (r.ok) return { state: 'verified', lang, code: got.code, note: got.note, output: r.output };
  // once more, with the error
  convo = [...convo, { role: 'assistant', content: reply }, { role: 'user', content: `StepViz ran your program and it failed: ${r.error}. Fix it and reply with the whole corrected ${name} program in one code block.` }];
  const fixedReply = await chat(convo, 2, { json: false });
  const fixed = extractCode(fixedReply, lang);
  if (fixed && looksLike(fixed.code, lang, fixed.tag)) {
    const r2 = await run(fixed.code, lang);
    if (r2.ok) return { state: 'verified', lang, code: fixed.code, note: fixed.note || got.note, output: r2.output };
    return { state: 'unverified', lang, code: fixed.code, note: fixed.note || got.note, error: r2.error };
  }
  return { state: 'unverified', lang, code: got.code, note: got.note, error: r.error };
}

/** A code request: the language named in it, else the editor's (`editorLang`). */
export async function askForCode(task: string, editorLang: Trace['language'], bg: Background, chat: Chat, run: Runner): Promise<CodeResult> {
  const lang = languageIn(task) ?? editorLang;
  return writeProgram(codeMessages(task, lang, bg), lang, chat, run);
}

/** "Convert to Python to visualize": translate a program into a language StepViz runs, then check it the same way. */
export async function convertCode(code: string, from: CodeLang, to: Trace['language'], chat: Chat, run: Runner): Promise<CodeResult> {
  const messages: ChatMessage[] = [
    { role: 'system', content: CODE_SYSTEM },
    { role: 'user', content: `Translate this ${CODE_LANG_NAMES[from]} program into ${CODE_LANG_NAMES[to]}, keeping what it does and prints:\n\`\`\`${FENCE_TAGS[from][0]}\n${code}\n\`\`\`\n\nWrite the program in ${CODE_LANG_NAMES[to]}. Do not use any other language.${shapeFor(to)} Mark the code block as \`\`\`${FENCE_TAGS[to][0]}.` },
  ];
  return writeProgram(messages, to, chat, run);
}
