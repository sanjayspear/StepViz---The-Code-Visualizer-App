// Checks an AI explanation against the step's facts (owner, 2026-12-06). Only an explanation that passes is
// shown, with the "AI-explained" badge; otherwise the model gets one retry, then the built-in explanation stays.
//   - every number and every quoted value it mentions appears in the facts
//   - it names at least 2 real values or variable names from the facts
//   - it never says true where the facts say false (or the reverse), and never has a loop that is running end
//     (or an ended loop run again)
//   - 1 to 4 sentences, no code blocks
//   - code-like names it mentions (in backticks, or followed by ( [ .) exist in the facts
//   - a comparison it states ("X is less than Y", "X < Y") is between the two sides the code compares, and a
//     value it gives a variable ("left is 1") is that variable's value at this step
import { negated, type StepFacts } from './facts';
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
  {
    // a last word like "a" or "is" means the reply was cut off, unless it is a variable's name ("a box called a.")
    const last = text.trim().replace(/[.!?]["')”]?$/, '').match(/(?:^|\s)(is|are|was|the|a|an|and|because|so|to|of)$/i)?.[1];
    if (!/[.!?]["')”]?$/.test(text.trim()) || (last && !(last in f.values) && !f.changes.some((c) => c.name === last))) reasons.push('it stops in the middle of a sentence');
  }
  // nothing changes on this step: it must not describe a change (a later step's work)
  if (!f.changes.length && f.stepType !== 'swap' && /\b(tak(?:e|es|ing)|took|puts?|putting|remov(?:e|es|ed|ing)|delet(?:e|es|ed|ing)|add(?:s|ed|ing)?|insert(?:s|ed|ing)?|swap(?:s|ped|ping)?|mov(?:e|es|ed|ing)|increment(?:s|ed|ing)?|decrement(?:s|ed|ing)?|updat(?:e|es|ed|ing)|sets?|replac(?:e|es|ed|ing)|chang(?:e|es|ed|ing)|stor(?:e|es|ed|ing)|append(?:s|ed|ing)?|revers(?:e|es|ed|ing))\b/i.test(text))
    reasons.push('it describes a change, but nothing changes on this step');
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
  if (f.call) names.add(f.call);
  const values = new Set<string>(
    [...Object.values(f.values), ...(f.condition?.parts ?? []).map((p) => p.value), ...f.changes.map((c) => c.after), ...(f.printed ? [f.printed] : []), ...(f.returns ? [f.returns.replace(/^returns /, '')] : [])].filter(
      (v) => v.length <= 40,
    ),
  );
  let mentioned = 0;
  for (const name of names) if (new RegExp(`(?<![\\w.])${escapeRe(name)}(?![\\w])`).test(text)) mentioned++;
  const quoted = new Set(quotedIn(text));
  // a variable's own true / false value counts; a condition's result alone does not
  const variableValues = new Set([...Object.values(f.values), ...f.changes.map((c) => c.after)]);
  for (const v of values) {
    if (/^(true|false|True|False)$/.test(v)) {
      if (variableValues.has(v) && new RegExp(`\\b${v}\\b`, 'i').test(text)) mentioned++;
      continue;
    }
    const isText = /^["'].*["']$/.test(v);
    const bare = v.replace(/^["']|["']$/g, '');
    if (!bare) continue;
    // text values count when quoted (a bare "a" is just the article); numbers and lists count as written
    if (isText ? quoted.has(bare) : new RegExp(`(?<![\\w.])${escapeRe(bare)}(?![\\w])`).test(text)) mentioned++;
  }
  // (a step with fewer than 2 values to name, such as defining a function, needs only what it has)
  const available = names.size + [...values].filter((v) => !/^(true|false|True|False)$/.test(v) || variableValues.has(v)).length;
  if (mentioned < Math.min(2, available)) reasons.push('it names fewer than 2 real values or variables from the facts');
  // never contradict a true / false result
  const lower = text.toLowerCase();
  // (a loop left with break: its condition is still true, so "ended" is not "false")
  const result = f.loop?.endedBy === 'break' ? undefined : (f.condition?.result ?? f.loop?.result);
  for (const p of f.condition?.parts ?? []) {
    const truth = truthOf(p.value);
    if (truth === null) continue;
    // (not when it is the inside of a ! or not: "!x is false" says nothing about x)
    const claim = new RegExp(`(?<![!\\w])${escapeRe(p.expr.toLowerCase())}\\s*(?:\\)|\`)?\\s*(?:is|gives|returns|evaluates to|comes out)\\s+(true|false)`).exec(lower);
    if (claim && (claim[1] === 'true') !== truth) reasons.push(`it says ${p.expr} is ${claim[1]}, but the facts say ${p.value}`);
  }
  // a condition or loop check must say what the answer is (rule 3)
  if (result !== undefined && f.condition && !/\b(true|false)\b/i.test(text))
    reasons.push('it does not say whether the condition is true or false');
  // ... and the answer it gives is the condition's own result (with a !, the flipped one: "the test is true" alone is not the answer)
  else if (result !== undefined && f.condition && !new RegExp(`\\b${result}\\b`, 'i').test(text))
    reasons.push(`it never says the condition is ${result}`);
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
  // "! flips X to Y": the direction must match the recorded inner value and the ! result
  for (const p of f.condition?.parts ?? []) {
    const inner = negated(p.expr);
    const innerPart = inner && f.condition!.parts!.find((q) => q.expr === inner);
    if (!innerPart) continue;
    const [from, to] = [truthOf(innerPart.value), truthOf(p.value)];
    for (const m of lower.matchAll(/flip(?:s|ped)?\s+(?:it\s+|this\s+|that\s+)?(?:from\s+)?(true|false)\s+(?:to|into)\s+(true|false)/g))
      if ((m[1] === 'true') !== from || (m[2] === 'true') !== to) reasons.push(`it says the ! flips ${m[1]} to ${m[2]}, but it flips ${from} to ${to}`);
  }
  reasons.push(...comparisonProblems(text, f), ...valueClaimProblems(text, f));
  return reasons.length ? { ok: false, reasons: [...new Set(reasons)] } : { ok: true };
}

// ---- claims: comparisons and variable values -------------------------------------------------------------

const COMPARE_WORDS = /(less than or equal to|greater than or equal to|less than|greater than|smaller than|bigger than|larger than|at least|at most|equal to|the same as|not equal to)/;
const strip = (x: string) => x.trim().replace(/^[("'“`]+|[)"'”`,.;:!?]+$/g, '');

/** The two sides of each comparison in the condition, each with the names and values that may stand for it. */
function comparisonSides(f: StepFacts): [Set<string>, Set<string>][] {
  const sides: [Set<string>, Set<string>][] = [];
  const valueOf = new Map<string, string>();
  for (const p of f.condition?.parts ?? []) valueOf.set(p.expr, p.value);
  for (const [k, v] of Object.entries(f.values)) if (!valueOf.has(k)) valueOf.set(k, v);
  const add = (side: string) => {
    const set = new Set<string>([side, strip(side)]);
    const v = valueOf.get(side);
    if (v !== undefined) {
      set.add(v);
      set.add(strip(v));
    }
    return set;
  };
  const exprs = [...(f.condition?.parts ?? []).map((p) => p.expr), ...(f.condition ? [f.condition.text] : [])];
  for (const e of exprs) {
    const m = e.match(/^(.+?)\s*(<=|>=|===|!==|==|!=|<|>)\s*(.+)$/);
    if (m && !/&&|\|\||\band\b|\bor\b/.test(e)) sides.push([add(m[1].trim()), add(m[3].trim())]);
  }
  return sides;
}

/** Claims that compare two things the code does not compare ("the first character "a" is less than "d""). */
function comparisonProblems(text: string, f: StepFacts): string[] {
  const sides = comparisonSides(f);
  if (!sides.length) return [];
  const out: string[] = [];
  const claims: [string, string][] = [];
  const filler = '(?:(?:the|a|an|first|last|next|value|character|item|element|number|letter|of)\\s+)*';
  // each side may be a name with its value in brackets: left ("a") / right (6); the value in brackets is what is compared
  const side = `([\\w"'“”\\[\\].-]+(?:\\s*\\([^)\\s]+\\))?)`;
  const inner = (x: string) => x.match(/\(([^)]*)\)\s*$/)?.[1] ?? x;
  for (const m of text.matchAll(new RegExp(`${side}\\s+is\\s+(?:not\\s+|indeed\\s+|still\\s+)?${COMPARE_WORDS.source}\\s+${filler}${side}`, 'gi'))) {
    claims.push([m[1].replace(/\s*\(.*$/, ''), m[3].replace(/\s*\(.*$/, '')]);
    if (/\(/.test(m[1]) || /\(/.test(m[3])) claims.push([inner(m[1]), inner(m[3])]);
  }
  // symbolic comparisons ("0 < 6"); a piece of the condition's own code ("2 === 0" in "i % 2 === 0") is a quote
  const code = [f.code, f.condition?.text ?? '', f.loop?.withValues ?? '', ...(f.condition?.parts ?? []).map((p) => p.expr)].join('\n');
  for (const m of text.matchAll(/([\w"'\[\].-]+)\s*(<=|>=|<|>|===|==|!==|!=)\s*([\w"'\[\].-]+)/g)) {
    if (!code.includes(m[0]) && !code.includes(`${m[1]} ${m[2]} ${m[3]}`)) claims.push([m[1], m[3]]);
  }
  for (const [a, b] of claims) {
    const [x, y] = [strip(a), strip(b)];
    if (!/[\w]/.test(x) || !/[\w]/.test(y)) continue; // a quoted operator ("<" means ...), not a comparison
    const fits = sides.some(([l, r]) => (l.has(x) && r.has(y)) || (l.has(y) && r.has(x)));
    if (!fits) out.push(`it compares ${x} with ${y}, but the code compares ${[...sides[0][0]][0]} with ${[...sides[0][1]][0]}`);
  }
  return out;
}

/** "left is 1" / "left becomes 1" / "left = 1" must match left's value at this step. */
function valueClaimProblems(text: string, f: StepFacts): string[] {
  const known = new Map<string, string>(Object.entries(f.values));
  for (const p of f.condition?.parts ?? []) if (!known.has(p.expr)) known.set(p.expr, p.value);
  const out: string[] = [];
  for (const [name, value] of known) {
    // (not the right side of a comparison: "left < right is true" says nothing about right's value)
    const re = new RegExp(`(?<![\\w.!])(?<!(?:[<>=]=?|than)\\s*)${escapeRe(name)}\\s+(?:is now|is still|is|=|equals|becomes|will be|holds)\\s+("[^"]*"|'[^']*'|-?\\d+(?:\\.\\d+)?|true|false|True|False)(?![\\w]|\\.\\d)`, 'g');
    for (const m of text.matchAll(re)) {
      const said = m[1].replace(/^'(.*)'$/, '"$1"');
      const actual = value.replace(/^'(.*)'$/, '"$1"');
      if (said.toLowerCase() !== actual.toLowerCase()) out.push(`it says ${name} is ${m[1]}, but ${name} is ${value} at this step`);
    }
  }
  return out;
}

/** What to tell the model when its first answer broke the rules. */
export const retryMessage = (reasons: string[]) =>
  `That explanation broke these rules: ${reasons.join('; ')}. Write it again using only the facts above, in 2 to 4 sentences, as JSON {"what": "..."}.`;
