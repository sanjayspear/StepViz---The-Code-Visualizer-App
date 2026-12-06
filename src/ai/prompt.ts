// What the AI is told about one step, and how its reply is read (owner, 2026-12-06: "sound like a real teacher
// explaining the program, for any pasted program"). The prompt is built from the step's facts only
// (src/ai/facts.ts), with teaching rules and worked examples for four kinds of step. The examples come from
// programs that are not in the tests. The model writes only the explanation: analogies are chosen by rules,
// never by the model (src/ai/analogy.ts).
import type { Trace } from '../trace/types';
import { negated, stepFactsOf, type StepFacts } from './facts';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const LANGUAGE_NAMES: Record<Trace['language'], string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
};

export const SYSTEM = `You are a patient teacher explaining one step of a running program to a beginner.
You are given the FACTS of the step. Reply with JSON only: {"what": "..."}

Rules for "what":
1. Explain in 2 to 4 short sentences, like a patient teacher talking to a beginner.
2. Name the variables and quote their real values from the facts.
3. Say what the code is asking, what the answer is, and what happens next.
4. The first time a symbol such as !, &&, ||, ===, %, ++ appears, say what it means in plain words.
5. Do not invent values, variables or lines that are not in the facts. Use only numbers and text that appear in the facts.
6. Do not repeat the code back line by line, and do not use code blocks.
Say true and false exactly as the facts give them. Do not add comparisons to everyday life.
Talk about what the code really compares: if the condition is left < right, compare left and right and their values, not the items they point at.
Describe only this step and what runs next; do not predict values the variables will have later.`;

/** The facts as plain lines for the model (and for "Show facts"). */
export function factsText(f: StepFacts): string {
  const lines = [
    `Language: ${LANGUAGE_NAMES[f.language]}`,
    `Step ${f.step} of ${f.total} (${f.stepType}), line ${f.line}: ${f.code}`,
  ];
  if (f.operators.length) lines.push(`Operators: ${f.operators.map((o) => `${o.op} means "${o.meaning}"`).join('; ')}`);
  lines.push(`Running in: ${f.frame}`);
  const values = Object.entries(f.values);
  if (values.length) lines.push(`Values now: ${values.map(([k, v]) => `${k} = ${v}`).join(', ')}`);
  if (f.changes.length) lines.push(`Changed on this step: ${f.changes.map((c) => (c.before !== undefined ? `${c.name} was ${c.before}, now ${c.after}` : `${c.name} is new: ${c.after}`)).join('; ')}`);
  if (f.array?.indexes.length) lines.push(`Positions in ${f.array.name}: ${f.array.indexes.map((x) => `${x.name} = ${x.index} points at ${f.array!.items[x.index]}`).join('; ')}`);
  if (f.loop) {
    const how = f.loop.endedBy === 'break' ? ', left with break' : '';
    lines.push(`Loop: ${f.loop.withValues ?? (f.loop.variable ? `loop variable ${f.loop.variable}` : 'loop')}, round ${f.loop.round}${how}`);
  }
  if (f.condition) {
    lines.push(`Condition: ${f.condition.text} is ${f.condition.result}`);
    if (f.condition.parts?.length) {
      lines.push(`Condition parts in order: ${f.condition.parts.map((p) => `${p.expr} = ${p.value}`).join('; ')}`);
      lines.push(`Step by step: ${readingOrder(f.condition.parts)}`);
    }
  }
  if (f.call) lines.push(`Call: ${f.call} starts, with its own variables`);
  if (f.returns) lines.push(`Returns: ${f.returns.replace(/^returns /, '')}`);
  if (f.printed) lines.push(`Printed: ${f.printed}`);
  if (f.next) lines.push(`Next: line ${f.next.line}, because ${f.next.why.replace(/ \(line \d+\)$/, '')}`);
  return lines.join('\n');
}

/** The condition's evaluation in order, in words: lookups and calls with their values, then what ! does. */
function readingOrder(parts: { expr: string; value: string }[]): string {
  const said: string[] = [];
  for (const p of parts) {
    if (/^\[/.test(p.value) || /^[A-Za-z_$][\w$]*$/.test(p.expr)) continue; // whole lists and plain names: already in Values now
    const inner = negated(p.expr);
    const innerPart = inner ? parts.find((q) => q.expr === inner) : undefined;
    if (innerPart) said.push(`the ! flips ${innerPart.value} to ${p.value}`);
    else said.push(`${p.expr} is ${p.value}`);
  }
  return said.length ? `${said.join('; ')}.` : 'the condition uses the values above.';
}

/** Worked examples (facts, then a good answer) for four kinds of step, from programs that are not in the tests. */
export const EXAMPLES: { facts: string; what: string }[] = [
  {
    facts: `Language: JavaScript
Step 4 of 12 (loop-check), line 2: while (fuel > 0) {
Operators: > means "is greater than"
Running in: Global
Values now: fuel = 2, laps = 1
Loop: fuel (2) > 0 -> true, round 2
Condition: fuel > 0 is true
Condition parts in order: fuel = 2; fuel > 0 = true
Next: line 3, because the loop condition is true, so the loop body runs`,
    what: 'The loop checks again whether fuel is greater than 0 (">" means "is greater than"). fuel is 2, so the answer is true. This is round 2, so the loop body on line 3 runs once more.',
  },
  {
    facts: `Language: Python
Step 3 of 7 (condition), line 3: if age >= 18 and has_ticket:
Operators: >= means "is greater than or equal to"; and means "and: true only when both sides are true"
Running in: Global
Values now: age = 16, has_ticket = True
Condition: age >= 18 and has_ticket is false
Condition parts in order: age = 16; age >= 18 = False; age >= 18 and has_ticket = False
Next: line 6, because the condition is false, so the else part is checked next`,
    what: 'Python asks whether age is at least 18 and has_ticket is true ("and" needs both to be true). age is 16, so age >= 18 is False, and Python does not even look at has_ticket. The whole check is False, so the program jumps to the else part on line 6.',
  },
  {
    facts: `Language: JavaScript
Step 5 of 9 (condition), line 4: if (!name.startsWith("A")) skipped++;
Operators: ! means "not: flips true to false and false to true"; ++ means "add 1 to the variable"
Running in: Global
Values now: name = "Alma", skipped = 0
Condition: !name.startsWith("A") is false
Condition parts in order: name = "Alma"; name.startsWith("A") = true; !name.startsWith("A") = false
Step by step: name.startsWith("A") is true; the ! flips true to false.
Next: line 5, because the condition is false, so its code is skipped`,
    what: 'name is "Alma", so name.startsWith("A") is true. The ! means "not", so it flips true to false, and the condition is false. skipped stays 0 and line 5 runs next.',
  },
  {
    facts: `Language: Java
Step 9 of 20 (swap), line 7: scores[i] = scores[j];
Operators: = means "store the value on the right in the variable on the left"
Running in: main()
Values now: scores = [40, 40], i = 0, j = 1, tmp = 90
Changed on this step: scores was [90, 40], now [40, 40]
Positions in scores: i = 0 points at 40; j = 1 points at 40
Next: line 8, because the next line runs`,
    what: 'This is the middle of a swap. The value at position j (40) is copied into position i, so scores is now [40, 40] for a moment. The old value 90 is safe in tmp, and line 8 puts it into position j to finish the swap.',
  },
  {
    facts: `Language: Python
Step 5 of 6 (return), line 2: return x * x
Operators: * means "multiply"
Running in: square(4)
Values now: x = 4
Returns: 16
Next: line 4, because the function is finished; the caller carries on`,
    what: 'square multiplies x by itself: x is 4, so the answer is 16. The function is finished and hands 16 back to the line that called it, line 4, which carries on with that value.',
  },
];

export function buildMessages(trace: Trace, index: number, facts: StepFacts = stepFactsOf(trace, index)): ChatMessage[] {
  const shots = EXAMPLES.flatMap((e): ChatMessage[] => [
    { role: 'user', content: e.facts },
    { role: 'assistant', content: JSON.stringify({ what: e.what }) },
  ]);
  return [{ role: 'system', content: SYSTEM }, ...shots, { role: 'user', content: factsText(facts) }];
}

/** The model's reply as { what }, or null if it is not usable JSON. */
export function parseReply(text: string): { what: string } | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  let data: unknown;
  try {
    data = JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
  const { what } = (data ?? {}) as { what?: unknown };
  if (typeof what !== 'string') return null;
  const w = what.replace(/\s+/g, ' ').trim();
  if (!w || w.length > 600) return null;
  return { what: w };
}
