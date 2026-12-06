// Page side of the AI explanations. Looks for Ollama on this computer only when the student asks, or when they
// turned AI on earlier (so other visitors never get a browser prompt), asks for one explanation at a time, and
// passes every reply through the accuracy guard. The code-runner workers stay fully offline; this talks only to
// localhost.
import type { Trace } from '../trace/types';
import { AI_PREFETCH, AI_TIMEOUT_MS, OLLAMA_URL } from './config';
import { buildMessages, parseReply, type ChatMessage } from './prompt';
import { retryMessage, validateExplanation } from './validate';
import { stepFactsOf, type StepFacts } from './facts';
import { analogyFor } from './analogy';
import { checkOllama, type CheckResult } from './setup';
import { getAiSettings, setAiSettings } from './settings';

export type AiStatus =
  | { kind: 'off' }
  | { kind: 'checking' }
  /** the last check did not connect (what it found) */
  | { kind: 'missing'; result: Exclude<CheckResult, { kind: 'connected' }> }
  | { kind: 'ready'; models: string[] };

export type AiExplanation =
  | { state: 'pending' }
  /** validated; `life` is a rule-chosen analogy, or null (then the In real life box is hidden) */
  | { state: 'done'; what: string; life: string | null }
  /** failed validation twice: the built-in text stays, without the badge */
  | { state: 'rejected'; reasons: string[] }
  | { state: 'failed' }; // Ollama error or timeout: the built-in text stays, with a note

/** fetch with a time limit. */
async function fetchWithin(url: string, ms: number, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

class AiClient {
  status: AiStatus = { kind: 'off' };
  private version = 0;
  private listeners = new Set<() => void>();
  private explanations = new WeakMap<Trace, Map<number, AiExplanation>>();
  private queue: { trace: Trace; index: number }[] = [];
  private busy = false;

  // ---- store for React (useSyncExternalStore) ------------------------------
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getVersion = () => this.version;
  private changed() {
    this.version++;
    this.listeners.forEach((fn) => fn());
  }
  private setStatus(status: AiStatus) {
    this.status = status;
    this.changed();
  }

  explanationFor(trace: Trace, index: number): AiExplanation | undefined {
    return this.explanations.get(trace)?.get(index);
  }

  // ---- user actions ----------------------------------------------------------

  /**
   * Look for Ollama and the chosen model ("Explain with AI", "Test connection", the guide's automatic re-check,
   * or a visit after AI was turned on). Connecting turns AI explanations on.
   */
  async check(): Promise<CheckResult> {
    // (repeated checks keep the last result on screen instead of flickering through "checking")
    if (this.status.kind === 'off') this.setStatus({ kind: 'checking' });
    const result = await checkOllama(getAiSettings().model);
    if (result.kind === 'connected') {
      if (!getAiSettings().enabled) setAiSettings({ enabled: true });
      this.setStatus({ kind: 'ready', models: result.models });
    } else {
      this.setStatus({ kind: 'missing', result });
    }
    return result;
  }

  /** Turn AI explanations off: the built-in explanations stay. */
  turnOff() {
    setAiSettings({ enabled: false });
    this.queue = [];
    this.setStatus({ kind: 'off' });
  }

  /** Installed models (from the last check), for the AI settings. */
  installed(): string[] {
    return this.status.kind === 'ready' ? this.status.models : this.status.kind === 'missing' && 'models' in this.status.result ? this.status.result.models : [];
  }

  /** The model for code: the chosen code model when installed, else the explanation model. */
  codeModel(): string {
    const s = getAiSettings();
    return this.installed().some((m) => m === s.codeModel || m.startsWith(`${s.codeModel}-`)) ? s.codeModel : s.model;
  }

  /** A different model was chosen: explanations made with the old one are kept, new ones use the new model. */
  modelChanged() {
    if (this.status.kind === 'ready') void this.check();
  }

  /** The student is looking at step `index`: explain it and the next few. */
  request(trace: Trace, index: number, eligible: (index: number) => boolean) {
    if (this.status.kind !== 'ready') return;
    const wanted: number[] = [];
    for (let k = index; k < trace.steps.length && wanted.length <= AI_PREFETCH; k++) if (eligible(k)) wanted.push(k);
    const map = this.mapFor(trace);
    // Steps that were queued but not started go back to "not asked yet".
    for (const job of this.queue) {
      const m = this.mapFor(job.trace);
      if (m.get(job.index)?.state === 'pending') m.delete(job.index);
    }
    // The current step first; drop queued steps the student has moved past.
    this.queue = wanted.filter((k) => !map.has(k)).map((k) => ({ trace, index: k }));
    for (const { index: k } of this.queue) map.set(k, { state: 'pending' });
    this.changed();
    void this.pump();
  }

  /**
   * One chat with the model for "Ask about this" (outside the step queue). Only the given messages (facts and
   * fixed instructions) go to Ollama on this computer; `signal` cancels it.
   */
  async chat(messages: ChatMessage[], attempt: number, signal?: AbortSignal, opts: { json?: boolean; model?: string } = {}): Promise<string> {
    if (this.status.kind !== 'ready') throw new Error('AI is not connected');
    const model = opts.model ?? getAiSettings().model;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    const stop = () => controller.abort();
    signal?.addEventListener('abort', stop);
    try {
      const res = await fetch(`${OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, stream: false, ...(opts.json === false ? {} : { format: 'json' }), options: { temperature: attempt === 1 ? 0.2 : 0.7 } }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { message?: { content?: string } };
      return data.message?.content ?? '';
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
  }

  // ---- internals -------------------------------------------------------------

  private mapFor(trace: Trace) {
    let map = this.explanations.get(trace);
    if (!map) {
      map = new Map();
      this.explanations.set(trace, map);
    }
    return map;
  }

  /** Ask the model once. */
  private async ask(messages: ChatMessage[], attempt = 1): Promise<string> {
    const res = await fetchWithin(`${OLLAMA_URL}/api/chat`, AI_TIMEOUT_MS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // the retry is allowed more variety, so it does not repeat the same answer word for word
      body: JSON.stringify({ model: getAiSettings().model, messages, stream: false, format: 'json', options: { temperature: attempt === 1 ? 0.2 : 0.7 } }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { message?: { content?: string } };
    return data.message?.content ?? '';
  }

  /** One explanation at a time. */
  private async pump() {
    if (this.busy) return;
    const job = this.queue.shift();
    if (!job) return;
    this.busy = true;
    let result: AiExplanation;
    try {
      result = await explainStep(job.trace, job.index, (messages, attempt) => this.ask(messages, attempt));
    } catch {
      result = { state: 'failed' };
    }
    this.mapFor(job.trace).set(job.index, result);
    this.busy = false;
    this.changed();
    void this.pump();
  }
}

function judge(text: string, facts: StepFacts, life: string | null): AiExplanation {
  const parsed = parseReply(text);
  if (!parsed) return { state: 'rejected', reasons: ['the reply was not {"what": "..."} JSON'] };
  const v = validateExplanation(parsed.what, facts);
  return v.ok ? { state: 'done', what: parsed.what, life } : { state: 'rejected', reasons: v.reasons };
}

/**
 * One step's AI explanation: ask the model with the facts, validate the reply against them, retry once with
 * the reasons, else give up (the built-in text stays, without the badge). `ask` sends the chat to the model.
 */
export async function explainStep(trace: Trace, index: number, ask: (messages: ChatMessage[], attempt: number) => Promise<string>): Promise<AiExplanation> {
  const facts = stepFactsOf(trace, index);
  const messages = buildMessages(trace, index, facts);
  const life = analogyFor(trace, index, facts);
  const first = await ask(messages, 1);
  const result = judge(first, facts, life);
  if (result.state !== 'rejected') return result;
  const second = await ask([...messages, { role: 'assistant', content: first }, { role: 'user', content: retryMessage(result.reasons) }], 2);
  return judge(second, facts, life);
}

export const aiClient = new AiClient();
