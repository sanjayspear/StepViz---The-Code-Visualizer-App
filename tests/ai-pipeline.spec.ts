// The whole AI explanation pipeline (facts -> prompt -> model -> validation -> retry -> fallback) without Ollama:
// a mocked model gives fixed teacher-style replies. Every step of 8 programs must pass validation. A live check
// against the real Ollama runs only with STEPVIZ_AI_LIVE=1 (it prints step 6 and 7 of reverseString).
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { explainStep } from '../src/ai/aiClient';
import { stepFactsOf, type StepFacts } from '../src/ai/facts';
import { buildMessages, factsText, type ChatMessage } from '../src/ai/prompt';
import { validateExplanation } from '../src/ai/validate';
import { ANALOGY } from '../src/ai/analogy';
import type { Trace } from '../src/trace/types';
import * as P from './ai/programs';

const js = (source: string): Trace => {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  expect(r.status).toBe('ok');
  return { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })), ...(r.listView ? { listView: r.listView } : {}) } as Trace;
};

/** A good teacher's reply for these facts (what a well-behaved model writes), as the model's JSON. */
function teacherReply(f: StepFacts): string {
  const next = f.next ? `Line ${f.next.line} runs next.` : '';
  const named = (list: [string, string][]) => list.map(([k, v]) => `${k} is ${v}`).join(' and ');
  const simple = (e: string) => /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\[[^\]]+\])*$/.test(e);
  const sentences: string[] = [];
  if (f.loop) {
    if (f.loop.endedBy === 'break') sentences.push('A break statement left the loop, even though its condition was still true.');
    else if (f.loop.withValues) sentences.push(`The loop checks ${f.loop.withValues.replace(' -> ', ', and the answer is ')}.`);
    if (f.loop.variable && f.values[f.loop.variable]) sentences.push(`${f.loop.variable} is ${f.values[f.loop.variable]} in this round.`);
    sentences.push(f.loop.result && f.loop.endedBy !== 'break' ? `Round ${f.loop.round} of the loop runs.` : 'The loop is over.');
  } else if (f.condition) {
    const refs = (f.condition.parts ?? []).filter((p) => simple(p.expr) && !/^\[/.test(p.value));
    sentences.push(`The if asks whether ${f.condition.text}${refs.length ? `, and ${named(refs.map((p) => [p.expr, p.value]))}` : ''}.`);
    sentences.push(`So the whole condition is ${f.condition.result}.`);
  } else if (f.stepType === 'call') sentences.push(`We call ${f.call}, so a new frame starts${f.changes.length ? ` where ${named(f.changes.map((c) => [c.name, c.after]))}` : ''}.`);
  else if (f.stepType === 'return') sentences.push(`The function is done and gives back ${f.returns!.replace(/^returns /, '')}.`);
  else if (f.stepType === 'print') {
    const what = f.code.match(/(?:console\.log|print)\((.*)\)/)?.[1];
    sentences.push(what ? `The program prints ${what}, which is ${f.printed}.` : `The program prints ${f.printed}.`);
  }
  else if (f.changes.length) sentences.push(`${f.changes.map((c) => (c.before !== undefined ? `${c.name} changes from ${c.before} to ${c.after}` : `${c.name} is now ${c.after}`)).join(', and ')}.`);
  else sentences.push(`Line ${f.line} runs.`);
  // a good teacher names the values in play when the sentence above has none
  const plain = Object.entries(f.values).filter(([, v]) => v.length <= 24);
  if ((!f.changes.length || f.stepType === 'return') && !f.condition?.parts && plain.length) sentences.push(`Right now ${named(plain.slice(0, 2))}.`);
  if (next) sentences.push(next);
  return JSON.stringify({ what: sentences.slice(0, 4).join(' ') });
}

const PROGRAMS = {
  REVERSE_STRING: P.REVERSE_STRING,
  SUM_EVENS: P.SUM_EVENS,
  FACTORIAL: P.FACTORIAL,
  BUBBLE: P.BUBBLE,
  VOWELS: P.VOWELS,
  ACCOUNT: P.ACCOUNT,
  FLAG_SEARCH: P.FLAG_SEARCH,
  BINARY_SEARCH: P.BINARY_SEARCH,
};

for (const [name, source] of Object.entries(PROGRAMS)) {
  test(`${name}: every step's explanation from the mocked model passes validation`, async () => {
    const t = js(source);
    const failed: string[] = [];
    for (let i = 0; i < t.steps.length; i++) {
      if (t.steps[i].error) continue;
      const result = await explainStep(t, i, async (messages) => teacherReply(stepFactsOf(t, i)) || messages[0].content);
      if (result.state !== 'done') failed.push(`step ${i + 1}: ${result.state === 'rejected' ? result.reasons.join('; ') : result.state} :: ${teacherReply(stepFactsOf(t, i))}`);
    }
    expect(failed).toEqual([]);
  });
}

test('a reply that breaks the rules is retried once with the reasons; a second failure keeps the built-in text', async () => {
  const t = js(P.REVERSE_STRING);
  const bad = JSON.stringify({ what: 'The first character of the string is before the last character, so the loop runs.' });
  const good = JSON.stringify({ what: 'The loop asks whether left is less than right. left is 0 and right is 6, so 0 < 6 is true and the loop starts. Line 8 runs next.' });
  const seen: ChatMessage[][] = [];
  const once = await explainStep(t, 5, async (m) => {
    seen.push(m);
    return seen.length === 1 ? bad : good;
  });
  expect(once).toMatchObject({ state: 'done', life: ANALOGY['two-pointer'] });
  expect(seen).toHaveLength(2);
  expect(seen[1].at(-1)!.content).toMatch(/fewer than 2 real values/);
  const twice = await explainStep(t, 5, async () => bad);
  expect(twice.state).toBe('rejected');
  // the model only ever sees the step's facts (and the worked examples)
  expect(buildMessages(t, 5).at(-1)!.content).toBe(factsText(stepFactsOf(t, 5)));
});

test('steps 6 and 7 of reverseString: the expected meaning passes, with the hallway and guard analogies', async () => {
  const t = js(P.REVERSE_STRING);
  const s6 = 'The loop asks whether left is less than right. left is 0 and right is 6, so 0 < 6 is true and the loop starts. Line 8 runs next.';
  const s7 = 'arr[left] is "a", so the regex test returns true because "a" is a letter. The ! in front flips true to false, so the if is false and the else-if on line 9 is checked next.';
  expect(validateExplanation(s6, stepFactsOf(t, 5))).toEqual({ ok: true });
  expect(validateExplanation(s7, stepFactsOf(t, 6))).toEqual({ ok: true });
  expect(await explainStep(t, 5, async () => JSON.stringify({ what: s6 }))).toEqual({ state: 'done', what: s6, life: ANALOGY['two-pointer'] });
  expect(await explainStep(t, 6, async () => JSON.stringify({ what: s7 }))).toEqual({ state: 'done', what: s7, life: ANALOGY.condition });
});

test('live: steps 6 and 7 of reverseString with the real Ollama (only with STEPVIZ_AI_LIVE=1)', async () => {
  test.skip(!process.env.STEPVIZ_AI_LIVE, 'set STEPVIZ_AI_LIVE=1 with Ollama running to try the real model');
  test.setTimeout(300_000);
  const model = process.env.STEPVIZ_AI_MODEL ?? 'llama3.2:3b';
  const t = js(P.REVERSE_STRING);
  const ask = async (messages: ChatMessage[], attempt: number) => {
    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      body: JSON.stringify({ model, messages, stream: false, format: 'json', options: { temperature: attempt === 1 ? 0.2 : 0.7 } }),
    });
    const data = (await res.json()) as { message?: { content?: string } };
    console.log(`  reply: ${data.message?.content ?? ''}`);
    return data.message?.content ?? '';
  };
  for (const i of [5, 6]) {
    const result = await explainStep(t, i, ask);
    console.log(`\n=== step ${i + 1} (${model}) ===\n${factsText(stepFactsOf(t, i))}\n--- result: ${JSON.stringify(result, null, 1)}`);
  }
});
