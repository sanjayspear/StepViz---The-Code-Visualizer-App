// The AI prompt (Node): built from the step's facts with teaching rules and four worked examples; the reply is
// read as {"what": "..."} only.
import { test, expect } from '@playwright/test';
import { buildMessages, EXAMPLES, factsText, parseReply, SYSTEM } from '../src/ai/prompt';
import { stepFactsOf } from '../src/ai/facts';
import { FACTORIAL_TRACE } from '../src/examples/factorialTrace';

test('parseReply reads the JSON reply ({"what"} only) and rejects anything else', () => {
  expect(parseReply('{"what": "We call factorial(3)."}')).toEqual({ what: 'We call factorial(3).' });
  expect(parseReply('Sure! {"what":"  a  b "} done')).toEqual({ what: 'a b' });
  expect(parseReply('not json')).toBeNull();
  expect(parseReply('{"life": "only life"}')).toBeNull();
  expect(parseReply('{"what": ""}')).toBeNull();
  expect(parseReply(`{"what": "${'x'.repeat(700)}"}`)).toBeNull();
});

test('the prompt: teaching rules, four worked examples, then this step\'s facts and nothing else', () => {
  for (const rule of ['2 to 4 short sentences', 'Name the variables and quote their real values', 'what the code is asking, what the answer is, and what happens next', '!, &&, ||, ===, %, ++', 'Do not invent values', 'Do not repeat the code back']) {
    expect(SYSTEM).toContain(rule);
  }
  const messages = buildMessages(FACTORIAL_TRACE, 1);
  expect(messages.map((m) => m.role)).toEqual(['system', ...EXAMPLES.flatMap(() => ['user', 'assistant']), 'user']);
  expect(messages.at(-1)!.content).toBe(factsText(stepFactsOf(FACTORIAL_TRACE, 1)));
  expect(messages.at(-1)!.content).toContain('Step 2 of');
  // the worked examples cover four kinds of step, and every answer is a single "what" in 2-4 sentences
  expect(EXAMPLES.map((e) => e.facts.match(/\((\w[\w-]*)\), line/)![1])).toEqual(['loop-check', 'condition', 'condition', 'swap', 'return']);
  for (const e of EXAMPLES) {
    const n = e.what.split(/(?<=[.!?])\s+/).length;
    expect(n, e.what).toBeGreaterThanOrEqual(2);
    expect(n, e.what).toBeLessThanOrEqual(4);
  }
});

test('the facts read a ! condition step by step, including the flip', async () => {
  const { runJs } = await import('../src/runner/js/runtime');
  const { REVERSE_STRING } = await import('./ai/programs');
  const r = runJs(REVERSE_STRING, { maxSteps: 2000, maxSeconds: 5 });
  const t = { language: 'javascript' as const, source: REVERSE_STRING, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })), ...(r.listView ? { listView: r.listView } : {}) };
  expect(factsText(stepFactsOf(t, 6))).toContain('Step by step: arr[left] is "a"; /[a-zA-Z]/.test(arr[left]) is true; the ! flips true to false.');
});
