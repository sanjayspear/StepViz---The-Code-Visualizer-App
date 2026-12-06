// Checks an AI explanation against the step's facts (owner, 2026-12-06). Only an explanation that passes is
// shown, with the "AI-explained" badge; otherwise the model gets one retry, then the built-in explanation stays.
//   - every number and every quoted value it mentions appears in the facts
//   - it names at least 2 real values or variable names from the facts
//   - it never says true where the facts say false (or the reverse), and never has a loop that is running end
//     (or an ended loop run again)
//   - 1 to 4 sentences, no code blocks
//   - code-like names it mentions (in backticks, or followed by ( [ .) exist in the facts
import type { StepFacts } from './facts';
import { factsText } from './prompt';

export type Validation = { ok: true } | { ok: false; reasons: string[] };

/** Number words checked like digits ("one", "first" and "second" are usually not numbers in plain English). */
const NUMBER_WORDS: Record<string, number> = {
  zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function sentencesIn(text: string): string[] {
  const protectedText = text.replace(/(\d)\.(\d)/g, '$1\u0000$2').replace(/\b(e\.g|i\.e|etc)\./gi, (m) => m.replace(/\./g, '\u0000'));
  return protectedText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\u0000/g, '.').trim())
    .filter(Boolean);
}

const numbersIn = (text: string): string[] => {
  const nums = (text.match(/(?<![A-Za-z_\d.])-?\d+(?:\.\d+)?(?![A-Za-z_\d])/g) ?? []).map((n) => String(Number(n)));
  for (const w of text.toLowerCase().match(/[a-z]+/g) ?? []) if (w in NUMBER_WORDS) nums.push(String(NUMBER_WORDS[w]));
  return nums;
};

const quotedIn = (text: string): string[] => [...text.matchAll(/"([^"]*)"|“([^”]*)”|'([^'\s][^']*?)'(?![a-z])/g)].map((m) => m[1] ?? m[2] ?? m[3]);

/** The truth of a value as the trace shows it ("true", "True", "false", "0"...). */
function truthOf(value: string): boolean | null {
  if (/^(true|True)$/.test(value)) return true;
  if (/^(false|False)$/.test(value)) return false;
  return null;
}

export function validateExplanation(text: string, f: StepFacts): Validation {
  const reasons: string[] = [];
  const facts = factsText(f);
  const factNumbers = new Set(numbersIn(facts));
  // 1-4 sentences, no code blocks
  if (/```|^\s{4,}\S/m.test(text)) reasons.push('it has a code block');
  const n = sentencesIn(text).length;
  if (n < 1 || n > 4) reasons.push(`it has ${n} sentences (1 to 4 allowed)`);
  // numbers and quoted values must be in the facts
  for (const num of numbersIn(text)) if (!factNumbers.has(num)) reasons.push(`the number ${num} is not in the facts`);
  const operatorWords = f.operators.flatMap((o) => [o.op, o.meaning, o.meaning.split(':')[0]]);
  for (const q of quotedIn(text)) {
    if (!q.trim()) continue;
    // a value in the facts is quoted there; longer text may also appear as whole words (an operator's meaning, code)
    const asWords = q.length >= 4 && new RegExp(`(?<![\\w])${escapeRe(q)}(?![\\w])`).test(facts);
    const inFacts = facts.includes(`"${q}"`) || facts.includes(`'${q}'`) || asWords || operatorWords.some((w) => w.toLowerCase() === q.toLowerCase());
    if (!inFacts) reasons.push(`the value "${q}" is not in the facts`);
  }
  // code-like names must exist in the facts
  const codeNames = [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]).concat([...text.matchAll(/\b([A-Za-z_]\w*)(?=\(|\[|\.[A-Za-z_])/g)].map((m) => m[1]));
  for (const name of new Set(codeNames)) {
    const base = name.replace(/\s+/g, ' ');
    if (/^[A-Z][a-z]+$/.test(base) && !facts.includes(base)) continue; // an ordinary capitalised word before "("
    if (!facts.includes(base) && !operatorWords.includes(base)) reasons.push(`"${name}" is not in the facts`);
  }
  // at least 2 real values or variable names from the facts
  const names = new Set<string>([...Object.keys(f.values), ...(f.condition?.parts ?? []).map((p) => p.expr).filter((e) => /^[A-Za-z_][\w.[\]]*$/.test(e)), ...f.changes.map((c) => c.name)]);
  const values = new Set<string>([...Object.values(f.values), ...(f.condition?.parts ?? []).map((p) => p.value), ...f.changes.map((c) => c.after)].filter((v) => v.length <= 40));
  let mentioned = 0;
  for (const name of names) if (new RegExp(`(?<![\\w.])${escapeRe(name)}(?![\\w])`).test(text)) mentioned++;
  const quoted = new Set(quotedIn(text));
  for (const v of values) {
    if (/^(true|false|True|False)$/.test(v)) continue;
    const isText = /^["'].*["']$/.test(v);
    const bare = v.replace(/^["']|["']$/g, '');
    if (!bare) continue;
    // text values count when quoted (a bare "a" is just the article); numbers and lists count as written
    if (isText ? quoted.has(bare) : new RegExp(`(?<![\\w.])${escapeRe(bare)}(?![\\w])`).test(text)) mentioned++;
  }
  if (mentioned < 2) reasons.push('it names fewer than 2 real values or variables from the facts');
  // never contradict a true / false result
  const lower = text.toLowerCase();
  // (a loop left with break: its condition is still true, so "ended" is not "false")
  const result = f.loop?.endedBy === 'break' ? undefined : (f.condition?.result ?? f.loop?.result);
  for (const p of f.condition?.parts ?? []) {
    const truth = truthOf(p.value);
    if (truth === null) continue;
    const claim = new RegExp(`${escapeRe(p.expr.toLowerCase())}\\s*(?:\\)|\`)?\\s*(?:is|gives|returns|evaluates to|comes out)\\s+(true|false)`).exec(lower);
    if (claim && (claim[1] === 'true') !== truth) reasons.push(`it says ${p.expr} is ${claim[1]}, but the facts say ${p.value}`);
  }
  if (result !== undefined) {
    const whole = /\b(?:the (?:whole |loop )?condition|the whole (?:check|test|thing|if))\s+(?:is|comes out|evaluates to)\s+(true|false)\b/.exec(lower);
    const loopBreak = f.loop?.endedBy === 'break';
    if (whole && !loopBreak && (whole[1] === 'true') !== result) reasons.push(`it says the condition is ${whole[1]}, but it is ${result}`);
    const allTruths = [...(f.condition?.parts ?? []).map((p) => truthOf(p.value)), result].filter((x) => x !== null);
    const onlyOne = allTruths.every((x) => x === allTruths[0]);
    if (onlyOne && allTruths.length) {
      const said = [...lower.matchAll(/\b(true|false)\b/g)].map((m) => m[1] === 'true');
      if (said.some((s) => s !== allTruths[0])) reasons.push(`it says ${allTruths[0] ? 'false' : 'true'}, but every result here is ${allTruths[0]}`);
    }
    if ((f.stepType === 'loop-enter' || f.stepType === 'loop-check') && /\b(?:loop|it)\s+(?:ends|stops|finishes|is (?:over|done))\b/.test(lower)) reasons.push('it says the loop ends, but it keeps going');
    if (f.stepType === 'loop-exit' && /\b(?:loop|it)\s+(?:starts|continues|keeps going|runs again)\b/.test(lower)) reasons.push('it says the loop keeps going, but it has ended');
  }
  return reasons.length ? { ok: false, reasons: [...new Set(reasons)] } : { ok: true };
}

/** What to tell the model when its first answer broke the rules. */
export const retryMessage = (reasons: string[]) =>
  `That explanation broke these rules: ${reasons.join('; ')}. Write it again using only the facts above, in 2 to 4 sentences, as JSON {"what": "..."}.`;
