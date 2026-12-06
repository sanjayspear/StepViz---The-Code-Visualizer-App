// "Ask about this" with a mocked model (owner, 2026-12-06): AI answers are checked against the facts, retried
// once with the reasons, and dropped (the built-in answer stays) when they fail twice.
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { explainTrace } from '../src/trace/explainer';
import type { Trace } from '../src/trace/types';
import { lineFactsOf, lineFactsText } from '../src/ask/lineFacts';
import { askMessages, askWithCheck, validateAskAnswer, type AskKind } from '../src/ask/ai';
import { conceptAnswer } from '../src/ask/answers';
import { conceptById } from '../src/ask/glossary';
import type { ChatMessage } from '../src/ai/prompt';
import { REVERSE_DESTRUCTURE } from './ai/programs';

function trace(source: string): Trace {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  const t = { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })) } as Trace;
  const ex = explainTrace(t);
  return { ...t, steps: t.steps.map((s, i) => ({ ...s, explain: ex[i] })) };
}
const t = trace(REVERSE_DESTRUCTURE);
const line7 = (index: number): { k: AskKind; facts: string } => {
  const f = lineFactsOf(t, 7, index);
  return { k: { kind: 'line', mode: 'explain', facts: f }, facts: lineFactsText(f) };
};
const reply = (answer: string) => JSON.stringify({ answer });

test('a good line answer passes; invented values, wrong run counts and wrong answers do not', () => {
  const { k, facts } = line7(6); // step 7: line 7 has just run once, its condition false
  expect(validateAskAnswer('Line 7 checks whether arr[left] is a letter. At step 7, arr[left] is "a", so the regex test gives true, and the ! (not) flips it to false. The condition is false, so the else part is checked next.', k, facts)).toEqual([]);
  expect(validateAskAnswer('Line 7 checks arr[left]. It is "z", so the test is false.', k, facts)).toContain('it quotes "z", which is not in the facts');
  expect(validateAskAnswer("The character at index 0 is 'q', which is a letter.", k, facts)).toContain("it quotes 'q', which is not in the facts");
  expect(validateAskAnswer("The character at index 0 is 'a', so it's a letter.", k, facts)).toEqual([]);
  expect(validateAskAnswer('Line 7 has run 3 times so far, and left is 0.', k, facts)).toEqual(expect.arrayContaining([expect.stringMatching(/^it mentions 3|^it says run 3 times/)]));
  expect(validateAskAnswer('Line 7 has not run yet. It will check arr[left].', k, facts)).toContain('it says the line has not run, but it ran 1 time(s) so far');
  expect(validateAskAnswer('At step 7 the condition is true, so left++ runs.', k, facts)).toEqual(expect.arrayContaining([expect.stringMatching(/condition was true, but it was false|condition is true now/)]));
  expect(validateAskAnswer('Line 7 uses isLetter(arr[left]) to check.', k, facts)).toContain('it names isLetter, which is not in the facts');
  expect(validateAskAnswer('```js\nif (x) {}\n```', k, facts)).toContain('it has a code block');
  // before it runs: it must not claim it ran
  const early = line7(0);
  expect(validateAskAnswer('Line 7 ran and arr[left] was "a".', early.k, early.facts)).toEqual(expect.arrayContaining(['it says the line ran, but it has not run yet']));
  expect(validateAskAnswer('Line 7 has not run yet: it will check whether arr[left] is not a letter, and it first runs at step 7.', early.k, early.facts)).toEqual([]);
});

test('concept answers may use the glossary example and the program lines, nothing else', () => {
  const a = conceptAnswer(conceptById('regex')!, t);
  const k: AskKind = { kind: 'concept', title: 'Regular expression (regex)', seen: a.seen! };
  expect(validateAskAnswer('A regex is a pattern for text. On line 7 your program uses /[a-zA-Z]/, which means one letter, and test(arr[left]) gives true when arr[left] is a letter.', k, a.facts!)).toEqual([]);
  expect(validateAskAnswer('Your program uses a regex on line 15 to check emails.', k, a.facts!)).toContain('it mentions 15, which is not in the facts');
  expect(validateAskAnswer('Try "hello".match(/l+/) to see it work.', k, a.facts!)).toEqual(expect.arrayContaining([expect.stringMatching(/quotes "hello"|names match/)]));
});

test('the pipeline: a failed answer is retried once with the reasons; a second failure is rejected', async () => {
  const { k, facts } = line7(6);
  const seen: ChatMessage[][] = [];
  const good = 'Line 7 checks whether arr[left] is a letter. arr[left] is "a", so the test gives true and ! flips it to false.';
  const r1 = await askWithCheck(k, facts, async (m, attempt) => {
    seen.push(m);
    return attempt === 1 ? reply('Line 7 ran 9 times.') : reply(good);
  });
  expect(r1).toEqual({ state: 'done', answer: good });
  expect(seen).toHaveLength(2);
  expect(seen[1].at(-1)!.content).toMatch(/cannot be shown, because .*9/);
  const r2 = await askWithCheck(k, facts, async () => 'not json');
  expect(r2.state).toBe('rejected');
  // the model only ever gets the fixed instructions and the facts
  const m = askMessages(k, facts);
  expect(m).toHaveLength(2);
  expect(m[1].content).toBe(`Question: Explain this line to the student: what it does, and what it did in this run.\n\nFACTS:\n${facts}`);
});

test('live: reverseString line 7 "explain this", "what is a regex?", "what is destructuring?" with the real Ollama (STEPVIZ_AI_LIVE=1)', async () => {
  test.skip(!process.env.STEPVIZ_AI_LIVE, 'set STEPVIZ_AI_LIVE=1 with Ollama running to try the real model');
  test.setTimeout(600_000);
  const model = process.env.STEPVIZ_AI_MODEL ?? 'llama3.2:3b';
  const chat = async (messages: ChatMessage[], attempt: number) => {
    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      body: JSON.stringify({ model, messages, stream: false, format: 'json', options: { temperature: attempt === 1 ? 0.2 : 0.7 } }),
    });
    const data = (await res.json()) as { message?: { content?: string } };
    console.log(`  reply ${attempt}: ${data.message?.content ?? ''}`);
    return data.message?.content ?? '';
  };
  const { builtInAnswer } = await import('../src/ask/answers');
  const { parseQuestion } = await import('../src/ask/intent');
  const jobs: [string, number | null, number][] = [
    ['explain this', 7, 0],
    ['explain this', 7, 6],
    ['what is a regex?', 7, 6],
    ['what is destructuring?', 12, 6],
  ];
  for (const [q, sel, index] of jobs) {
    const intent = parseQuestion(q, sel, t.source.split('\n').length);
    const a = builtInAnswer(intent, t, index, { aiReady: true });
    console.log(`\n=== "${q}" (line ${sel} picked, step ${index + 1}) ===\nBUILT-IN: ${[a.title, ...a.sentences].filter(Boolean).join(' ')}`);
    const k: AskKind = intent.kind === 'line' ? { kind: 'line', mode: intent.mode, facts: lineFactsOf(t, intent.line, index) } : { kind: 'concept', title: a.title!, seen: a.seen ?? [] };
    const r = await askWithCheck(k, a.facts!, chat);
    console.log(`AI: ${JSON.stringify(r)}`);
  }
});
