// "Ask about this" (owner, 2026-12-06): facts and built-in answers for questions about a step, a variable, the
// output or the whole program, from the exact trace only (lines have src/ask/lineFacts.ts).
import type { Trace } from '../trace/types';
import { stepFactsOf } from '../ai/facts';
import { factsText } from '../ai/prompt';

export interface Built {
  sentences: string[];
  facts: string;
}

const firstSentences = (text: string, n: number) => text.split(/(?<=[.!?])\s+/).slice(0, n).join(' ');
const shortValue = (v: string) => (v.length > 60 ? `${v.slice(0, 57)}…` : v);

/** Step `step` (1-based; 0 = the step being viewed). */
export function stepAnswer(trace: Trace, step: number, index: number): Built {
  const k = step === 0 ? index : step - 1;
  const s = trace.steps[k];
  const code = (trace.source.split('\n')[s.line - 1] ?? '').trim();
  const when = k === index ? 'This is the step you are on.' : k < index ? `You are on step ${index + 1}, so this already happened.` : `You are on step ${index + 1}, so this has not happened yet.`;
  return {
    sentences: [`Step ${k + 1} runs line ${s.line} (${code}).`, firstSentences(s.explain.what, 3), when],
    facts: `${factsText(stepFactsOf(trace, k))}\nThe student is viewing step ${index + 1}.\nBuilt-in explanation of step ${k + 1}: ${s.explain.what}`,
  };
}

/** A variable's value now and its earlier values (the newest frame that has it, at each step). */
export function variableAnswer(trace: Trace, name: string, index: number): Built {
  const history: { step: number; value: string; frame: string; line: number }[] = [];
  let last: string | undefined;
  let lastFrame = '';
  for (let k = 0; k <= index; k++) {
    const frames = trace.steps[k].frames;
    const f = [...frames].reverse().find((fr) => name in fr.vars);
    if (!f) continue;
    const v = f.vars[name];
    if (v === '?' || (v === last && f.name === lastFrame)) continue;
    history.push({ step: k + 1, value: v, frame: f.name, line: trace.steps[k].line });
    last = v;
    lastFrame = f.name;
  }
  const isFunction = last === 'function';
  const later = trace.steps.findIndex((s, k) => k > index && s.frames.some((fr) => name in fr.vars && fr.vars[name] !== '?'));
  const lines = [...new Set(history.map((h) => h.line))];
  const facts = [
    `Variable: ${name}`,
    `The student is viewing step ${index + 1} of ${trace.steps.length}.`,
    ...(history.length ? history.slice(-6).map((h) => `At step ${h.step} (line ${h.line}, in ${h.frame}): ${name} = ${h.value}`) : [`${name} has no value yet at step ${index + 1}.`]),
    ...(later >= 0 && !history.length ? [`${name} first gets a value at step ${later + 1}.`] : []),
  ].join('\n');
  if (isFunction) return { sentences: [`${name} is a function of your program: it is defined at step ${history[0].step} (line ${history[0].line}).`, 'Its code runs only when it is called.'], facts };
  if (!history.length)
    return { sentences: [`${name} has no value yet: we are at step ${index + 1}.`, later >= 0 ? `It first gets a value at step ${later + 1}.` : `${name} never gets a value in this run.`], facts };
  const now = history[history.length - 1];
  const out = [`${name} is ${shortValue(now.value)} now (step ${index + 1}${now.frame !== 'Global' ? `, in ${now.frame}` : ''}).`];
  if (history.length > 1) {
    const shown = history.slice(-5);
    out.push(`It has changed ${history.length - 1 === 1 ? 'once' : `${history.length - 1} times`} so far: ${shown.map((h) => `${shortValue(h.value)} (step ${h.step})`).join(' → ')}.`);
  } else out.push(`It got that value at step ${now.step}, on line ${now.line}, and has not changed since.`);
  if (lines.length > 1) out.push(`It is set on lines ${lines.slice(0, 5).join(', ')}.`);
  return { sentences: out, facts };
}

/** What has been printed so far, and by which lines. */
export function outputAnswer(trace: Trace, index: number): Built {
  const now = trace.steps[index].output.replace(/\n$/, '');
  const printers: { step: number; line: number }[] = [];
  for (let k = 0; k < trace.steps.length; k++) {
    const before = k > 0 ? trace.steps[k - 1].output : '';
    if (trace.steps[k].output.length > before.length) printers.push({ step: k + 1, line: trace.steps[k].line });
  }
  const all = trace.steps[trace.steps.length - 1].output.replace(/\n$/, '');
  const facts = [`The student is viewing step ${index + 1} of ${trace.steps.length}.`, `Printed so far: ${now ? JSON.stringify(now) : '(nothing)'}`, `Printed by the whole run: ${all ? JSON.stringify(all) : '(nothing)'}`, ...printers.map((p) => `Step ${p.step} (line ${p.line}) printed something`)].join('\n');
  const soFar = printers.filter((p) => p.step <= index + 1);
  if (!now) {
    const next = printers.find((p) => p.step > index + 1);
    return { sentences: [`Nothing has been printed yet: we are at step ${index + 1}.`, next ? `The first output comes at step ${next.step}, from line ${next.line}.` : 'This program never prints anything.'], facts };
  }
  const lines = [...new Set(soFar.map((p) => p.line))];
  return { sentences: [`So far the program has printed: ${now}`, `It was printed by line${lines.length > 1 ? 's' : ''} ${lines.join(', ')}.`, ...(all !== now ? ['It prints more later in the run.'] : [])], facts };
}

/** The calls in order (a frame appearing) and what each gave back (its "returns" text), from the trace. */
export function callsOf(trace: Trace): { name: string; returns?: string }[] {
  const calls: { name: string; returns?: string }[] = [];
  for (let k = 0; k < trace.steps.length; k++) {
    const frames = trace.steps[k].frames;
    const prev = k > 0 ? trace.steps[k - 1].frames : [];
    if (frames.length > prev.length) for (const f of frames.slice(prev.length)) if (f.name !== 'Global' && !calls.some((c) => c.name === f.name && c.returns === undefined)) calls.push({ name: f.name });
    for (const f of frames)
      if (f.returns) {
        const c = [...calls].reverse().find((x) => x.name === f.name && x.returns === undefined);
        if (c) c.returns = f.returns.replace(/^returns\s+/, '');
      }
  }
  return calls;
}

/** The whole program in brief: what it defines, how long it runs, what it prints, where we are. */
export function wholeAnswer(trace: Trace, index: number): Built {
  const lines = trace.source.split('\n');
  const fns = [...new Set([...trace.source.matchAll(/\bfunction\s+([\w$]+)|\bdef\s+(\w+)|\bclass\s+(\w+)/g)].map((m) => m[1] ?? m[2] ?? m[3]))];
  const all = trace.steps[trace.steps.length - 1].output.replace(/\n$/, '');
  const s = trace.steps[index];
  const calls = callsOf(trace);
  const shownCalls = calls.slice(0, 8);
  const lastValues = Object.entries(trace.steps[trace.steps.length - 1].frames[0]?.vars ?? {}).filter(([, v]) => v !== 'function' && v !== '?' && v.length <= 40);
  const facts = [
    `Language: ${trace.language}`,
    `The program (${lines.length} lines):`,
    ...lines.map((l, i) => `${i + 1}: ${l}`),
    `It runs in ${trace.steps.length} steps; the student is viewing step ${index + 1} (line ${s.line}).`,
    `Everything it prints: ${all ? JSON.stringify(all) : '(nothing)'}`,
    ...(calls.length ? [`Calls in order: ${shownCalls.map((c) => c.name).join(', ')}${calls.length > 8 ? ` (and ${calls.length - 8} more)` : ''}`] : []),
    ...shownCalls.filter((c) => c.returns).map((c) => `${c.name} gives back ${c.returns}`),
    ...(lastValues.length ? [`Values at the end: ${lastValues.map(([k, v]) => `${k} = ${v}`).join(', ')}`] : []),
    ...(trace.steps[trace.steps.length - 1].error ? [`It stops with an error: ${trace.steps[trace.steps.length - 1].error!.message}`] : []),
  ].join('\n');
  return {
    sentences: [
      `Your program has ${lines.length} lines and runs in ${trace.steps.length} steps.`,
      ...(fns.length ? [`It defines ${fns.join(', ')}.`] : []),
      ...(calls.length ? [`The calls, in order: ${shownCalls.map((c) => c.name).join(', ')}${calls.length > 8 ? `, and ${calls.length - 8} more` : ''}.`] : []),
      ...(shownCalls.some((c) => c.returns) ? [`They give back: ${shownCalls.filter((c) => c.returns).map((c) => `${c.name} gives ${c.returns}`).join('; ')}.`] : []),
      all ? `Everything it prints: ${all}` : 'It does not print anything.',
      `You are on step ${index + 1}, line ${s.line}: ${firstSentences(s.explain.what, 1)}`,
    ],
    facts,
  };
}

/** Variable and function names of the program (for routing questions to it). */
export function namesOf(trace: Trace): string[] {
  const names = new Set<string>();
  for (const s of trace.steps) for (const f of s.frames) for (const k of Object.keys(f.vars)) names.add(k);
  for (const m of trace.source.matchAll(/\bfunction\s+([\w$]+)|\bdef\s+(\w+)|\bclass\s+(\w+)/g)) names.add(m[1] ?? m[2] ?? m[3]);
  // longest first, so "arr" is not found inside a longer name first
  return [...names].sort((a, b) => b.length - a.length);
}
