// "Ask about this" with Ollama (owner, 2026-12-06). The model is given only the facts (from the trace, or the
// glossary entry and the program's own lines) and fixed instructions; its answer is checked against those facts
// before it is shown. A failed check is retried once with the reasons; a second failure keeps the built-in
// answer (and no AI badge).
import type { ChatMessage } from '../ai/prompt';
import { sentencesIn } from '../ai/validate';
import type { LineFacts } from './lineFacts';
import type { AskMode } from './intent';

export type AskKind = { kind: 'line'; mode: AskMode; facts: LineFacts } | { kind: 'concept'; title: string; seen: number[] } | { kind: 'open'; topic: string };

export const ASK_SYSTEM = `You are a patient programming teacher talking to a beginner.
You are given FACTS: from a real run of the student's program, or a glossary entry with lines of the student's program.
Reply with JSON only: {"answer": "..."}

Rules for "answer":
1. 2 to 5 short sentences in plain words. No code blocks, no lists.
2. Use only values, numbers, names and line numbers that appear in the FACTS. Never invent a value.
3. Name the real variables and quote their real values from the FACTS.
4. Say a line has run, or has not run yet, only as the FACTS say. Do not predict values from later steps.
5. The first time you use a symbol such as !, &&, ===, %, ++ or =>, say what it means in plain words.
6. When the FACTS list lines of the student's program that use the concept, use those lines as the example.`;

const QUESTION: Record<AskMode, string> = {
  explain: 'Explain this line to the student: what it does, and what it did in this run.',
  skipped: 'Why has this line not run (or why was it skipped)? Use the FACTS about what controls it.',
  symbol: 'Explain the symbols and operators on this line in plain words.',
};

export function askMessages(k: AskKind, factsText: string): ChatMessage[] {
  const q =
    k.kind === 'line'
      ? QUESTION[k.mode]
      : k.kind === 'concept'
        ? `Explain the concept "${k.title}" for a beginner, using the student's own code as the example when the FACTS list lines that use it.`
        : `Explain "${k.topic}" for a beginner. If the student's program uses it, point to the line. If it is not a programming question, say you can only help with programming.`;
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

/** Reasons the answer cannot be shown; empty when it passes. */
export function validateAskAnswer(text: string, k: AskKind, factsText: string): string[] {
  const reasons: string[] = [];
  if (/```|^\s{4,}\S/m.test(text)) reasons.push('it has a code block');
  const sentences = sentencesIn(text);
  const max = k.kind === 'line' ? 5 : 6;
  if (sentences.length < 1 || sentences.length > max) reasons.push(`it has ${sentences.length} sentences (1 to ${max} allowed)`);
  if (!/[.!?]["')”]?$/.test(text.trim())) reasons.push('it stops in the middle of a sentence');
  // every number must be in the facts (written as a number there)
  const factNumbers = new Set(factsText.match(/-?\d+(?:\.\d+)?/g) ?? []);
  for (const n of text.match(/(?<![\w.])-?\d+(?:\.\d+)?(?![\w])/g) ?? []) if (!factNumbers.has(n) && !factNumbers.has(n.replace(/^-/, ''))) reasons.push(`it mentions ${n}, which is not in the facts`);
  // quoted values and code-like names must be in the facts
  for (const m of text.matchAll(/"([^"]{1,40})"|“([^”]{1,40})”/g)) {
    const v = m[1] ?? m[2];
    if (!factsText.includes(`"${v}"`) && !factsText.includes(`'${v}'`) && !(v.length >= 3 && factsText.includes(v)) && !/^(not|and|or|is|means?)\b/i.test(v)) reasons.push(`it quotes "${v}", which is not in the facts`);
  }
  // 'a' in single quotes (not an apostrophe: "it's", "the students' code")
  for (const m of text.matchAll(/(?<![\w])'([^'\s][^']{0,38})'(?![\w])/g)) {
    const v = m[1];
    if (!factsText.includes(`"${v}"`) && !factsText.includes(`'${v}'`) && !(v.length >= 3 && factsText.includes(v))) reasons.push(`it quotes '${v}', which is not in the facts`);
  }
  for (const m of text.matchAll(/`([^`]{1,60})`/g)) if (!factsText.includes(m[1])) reasons.push(`it shows \`${m[1]}\`, which is not in the facts`);
  for (const m of text.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)(?=\s*[([]|\.[A-Za-z_$])/g)) {
    const name = m[1];
    if (/^(I|A|The|It|If|In|This|That|So|When|Then|Each|For|Here|Your|You|We|Line|Step|Like|And|Or|Not|But)$/.test(name)) continue;
    if (!new RegExp(`(^|[^\\w$])${escapeRe(name)}([^\\w$]|$)`).test(factsText)) reasons.push(`it names ${name}, which is not in the facts`);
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
  // "ran 3 times" must be the count so far or in the whole run
  for (const m of t.matchAll(/\b(?:ran|run|runs|executed|checked)\s+(\d+|once|twice|two|three|four|five|six|seven|eight|nine|ten)(?:\s+times?)?\b/g)) {
    const n = Number(NUMBER_WORDS[m[1]] ?? m[1]);
    const allowed = [f.runsSoFar, f.runs, f.controller?.checks, f.controller?.trueCount, f.defines?.calls].filter((x) => x !== undefined);
    if (!allowed.includes(n)) out.push(`it says ${m[0]}, but the line ran ${f.runsSoFar} time(s) so far (${f.runs} in the whole run)`);
  }
  // the condition's answer, when every run so far gave the same one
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

/** Ask the model, check, retry once with the reasons. `chat` sends the messages (attempt 1 or 2). */
export async function askWithCheck(k: AskKind, factsText: string, chat: (messages: ChatMessage[], attempt: number) => Promise<string>): Promise<AskAiResult> {
  const messages = askMessages(k, factsText);
  const judge = (reply: string): AskAiResult => {
    const a = parseAskReply(reply);
    if (!a) return { state: 'rejected', reasons: ['the reply was not {"answer": "..."} JSON'] };
    const reasons = validateAskAnswer(a, k, factsText);
    return reasons.length ? { state: 'rejected', reasons } : { state: 'done', answer: a };
  };
  const first = await chat(messages, 1);
  const r1 = judge(first);
  if (r1.state === 'done') return r1;
  const second = await chat([...messages, { role: 'assistant', content: first }, { role: 'user', content: askRetryMessage(r1.reasons) }], 2);
  return judge(second);
}
