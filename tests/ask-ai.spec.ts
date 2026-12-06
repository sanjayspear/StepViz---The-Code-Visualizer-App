// "Ask about this" with a mocked model (owner, 2026-12-06): AI answers are checked against the facts, retried
// once with the reasons, and dropped (the built-in answer stays) when they fail twice.
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { explainTrace } from '../src/trace/explainer';
import type { Trace } from '../src/trace/types';
import { lineFactsOf, lineFactsText } from '../src/ask/lineFacts';
import { askMessages, askWithCheck, validateAskAnswer, generalMessages, cleanGeneral, topicTag, extractCode, askForCode, GENERAL_SYSTEM, type CheckedKind, type Chat } from '../src/ask/ai';
import { variableAnswer } from '../src/ask/programFacts';
import type { ChatMessage } from '../src/ai/prompt';
import { REVERSE_DESTRUCTURE } from './ai/programs';

function trace(source: string): Trace {
  const r = runJs(source, { maxSteps: 2000, maxSeconds: 5 });
  const t = { language: 'javascript', source, steps: r.steps.map((s) => ({ ...s, explain: { what: '', life: '' } })) } as Trace;
  const ex = explainTrace(t);
  return { ...t, steps: t.steps.map((s, i) => ({ ...s, explain: ex[i] })) };
}
const t = trace(REVERSE_DESTRUCTURE);
const line7 = (index: number): { k: CheckedKind; facts: string } => {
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

test('type (a): a model that invents a variable is rejected; the same words pass as a general answer (not checked)', () => {
  const v = variableAnswer(t, 'left', 6);
  const k: CheckedKind = { kind: 'program' };
  expect(validateAskAnswer('left is 0 now, and it points at the first letter.', k, v.facts)).toEqual([]);
  const invented = 'left is 0 now, and counter is 3 because it counts the letters.';
  expect(validateAskAnswer(invented, k, v.facts)).toEqual(expect.arrayContaining(['it names counter, which is not in the facts']));
  expect(validateAskAnswer('left is 0 and letterCount tracks the letters.', k, v.facts)).toContain('it names letterCount, which is not in the facts');
  // English phrases are not variables
  expect(validateAskAnswer('The answer is 0 because left is 0 at this step.', k, v.facts)).toEqual([]);
  // a general answer is never checked: the same text is simply shown, labelled as not checked
  expect(cleanGeneral(`[P] ${invented}`)).toBe(invented);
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

test('general questions: the question, the program as background and recent Q&A; no refusal; the model tags its topic', () => {
  const m = generalMessages('what is the capital of France?', { language: 'javascript', source: REVERSE_DESTRUCTURE, history: [{ question: 'what is a regex?', answer: 'A pattern for text.' }] });
  expect(m[0]).toEqual({ role: 'system', content: GENERAL_SYSTEM });
  expect(GENERAL_SYSTEM).toContain("I'm not sure");
  expect(GENERAL_SYSTEM).not.toMatch(/only help|can't help|cannot help/i);
  expect(m.map((x) => x.content).join('\n')).toContain('function reverseString(s)');
  expect(m.at(-3)!.content).toBe('what is a regex?');
  expect(m.at(-1)).toEqual({ role: 'user', content: 'what is the capital of France?' });
  expect(topicTag('[G] Paris is the capital of France.')).toBe('other');
  expect(topicTag('[P] A list...')).toBe('programming');
  expect(topicTag('Paris.')).toBeNull();
  expect(cleanGeneral('[G] Paris is the capital of France.')).toBe('Paris is the capital of France.');
});

test('code requests: the program is run in StepViz; one retry with the error; a second failure is marked, not hidden', async () => {
  const good = 'Here is a program.\n```javascript\nlet a = 0, b = 1;\nfor (let i = 0; i < 5; i++) { console.log(a); [a, b] = [b, a + b]; }\n```';
  const bad = 'Here.\n```javascript\nconsole.log(fib(5));\n```';
  expect(extractCode(good, 'javascript')).toEqual({ code: 'let a = 0, b = 1;\nfor (let i = 0; i < 5; i++) { console.log(a); [a, b] = [b, a + b]; }', note: 'Here is a program.', tag: 'javascript' });
  const run = async (code: string, _lang?: string) => {
    const r = runJs(code, { maxSteps: 2000, maxSeconds: 5 });
    return r.status === 'ok' ? { ok: true as const, output: r.steps.at(-1)?.output ?? '' } : { ok: false as const, error: JSON.stringify(r).slice(0, 80) };
  };
  const bg = { language: 'javascript' as const, source: REVERSE_DESTRUCTURE, history: [] };
  const seen: string[] = [];
  const chat = (replies: string[]): Chat => async (m, attempt) => {
    seen.push(m.at(-1)!.content);
    return replies[attempt - 1];
  };
  expect(await askForCode('write program to print fibonacci number', 'javascript', bg, chat([good]), run)).toMatchObject({ state: 'verified', output: '0\n1\n1\n2\n3\n' });
  seen.length = 0;
  const fixed = await askForCode('fibonacci', 'javascript', bg, chat([bad, good]), run);
  expect(fixed.state).toBe('verified');
  expect(seen[1]).toMatch(/^StepViz ran your program and it failed: /);
  const broken = await askForCode('fibonacci', 'javascript', bg, chat([bad, bad]), run);
  expect(broken).toMatchObject({ state: 'unverified', code: 'console.log(fib(5));' });
});

test('live: reverseString line 7 "explain this", "what is a regex?", "what is destructuring?" with the real Ollama (STEPVIZ_AI_LIVE=1)', async () => {
  test.skip(!process.env.STEPVIZ_AI_LIVE, 'set STEPVIZ_AI_LIVE=1 with Ollama running to try the real model');
  test.setTimeout(600_000);
  const model = process.env.STEPVIZ_AI_MODEL ?? 'llama3.2:3b';
  const chat = async (messages: ChatMessage[], attempt: number, o?: { json?: boolean }) => {
    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      body: JSON.stringify({ model, messages, stream: false, ...(o?.json === false ? {} : { format: 'json' }), options: { temperature: attempt === 1 ? 0.2 : 0.7 } }),
    });
    const data = (await res.json()) as { message?: { content?: string } };
    console.log(`  reply ${attempt}: ${data.message?.content ?? ''}`);
    return data.message?.content ?? '';
  };
  const { builtInAnswer } = await import('../src/ask/answers');
  const { routeQuestion } = await import('../src/ask/intent');
  const { namesOf } = await import('../src/ask/programFacts');
  const jobs: [string, number | null, number][] = [
    ['explain this', 7, 0],
    ['explain this', 7, 6],
    ['what is a regex?', 7, 6],
    ['what is destructuring?', 12, 6],
  ];
  for (const [q, sel, index] of jobs) {
    const intent = routeQuestion(q, { selected: sel, lineCount: t.source.split('\n').length, stepCount: t.steps.length, names: namesOf(t) });
    const a = builtInAnswer(intent, t, index);
    console.log(`\n=== "${q}" (line ${sel} picked, step ${index + 1}) ===\nBUILT-IN: ${[a.title, ...a.sentences].filter(Boolean).join(' ')}`);
    if (intent.kind === 'program' && intent.target.kind === 'line') {
      const k: CheckedKind = { kind: 'line', mode: intent.target.mode, facts: lineFactsOf(t, intent.target.line, index) };
      console.log(`AI: ${JSON.stringify(await askWithCheck(k, a.facts!, (m, n, o) => chat(m, n, o)))}`);
    } else {
      const raw = await chat(generalMessages(q, { language: 'javascript', source: t.source, history: [] }), 1, { json: false });
      console.log(`AI (general, ${topicTag(raw)}): ${cleanGeneral(raw)}`);
    }
  }
});
