// <AskAI />: "Ask about this" (owner, 2026-12-06, revised: "answer ANY question"; shared by Home, the step view and
// Practice since 2026-12-07). In the step view it sits under the explanation card and knows the run (trace);
// on Home and Practice it sits beside the editor and knows the code as it is when a question is sent, the latest
// output or error, and (Practice) the question. Without a trace, questions about lines and values go to the AI.
//  - About the program (a line, a step, a variable, the output, "my code"): the built-in answer from the trace at
//    once; with Ollama an AI answer may replace it only after it passes the check against the run.
//  - A concept lookup ("what is a closure?"): the built-in glossary at once; with Ollama, the model's answer too.
//  - Code requests: the model writes a program in the program's language; StepViz runs it to check it.
//  - Anything else: the model, with the program as background. These answers cannot be checked and say so.
// Only the question, the program and the recent questions and answers go to Ollama on this computer.
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import type { Trace } from '../trace/types';
import { routeQuestion, type AskMode, type Intent } from '../ask/intent';
import { builtInAnswer, MODE_QUESTION, NEED_AI, type Answer, type AskSource } from '../ask/answers';
import { askForCode, convertCode, askWithCheck, cleanGeneral, generalMessages, topicTag, type Background, type Chat, type CheckedKind, type CodeResult, type DryRun } from '../ask/ai';
import { CODE_LANG_NAMES, isRunnable, type CodeLang } from '../ask/codegen';
import { lineFactsOf } from '../ask/lineFacts';
import { namesOf } from '../ask/programFacts';
import { conceptById } from '../ask/glossary';
import { sentencesIn } from '../ai/validate';
import { useAiSettings } from '../ai/settings';
import { checkSource } from '../trace/getTrace';
import { startRun } from '../runner/execute';
import { highlightLines } from '../code/highlight';
import { parseMarkdown, plainText, type Inline } from '../ask/markdown';
import { colored } from '../code/Colored';
import { AiGuide } from '../screens/Step/AiGuide';
import { AiSettingsDialog } from '../screens/Step/AiSettings';
import { AI_PHONE_NOTE, useAi } from '../screens/Step/AiPanel';
import { clearChat, getChat, setChat, useChat } from '../ask/chatStore';
import { copyText } from '../code/files';
import './AskAI.css';

export const ASK_PLACEHOLDER = 'Ask about this line, your code, or anything else, e.g. what is a closure?';
/** Home and Practice: there is no run, so no line to pick */
export const ASK_PLACEHOLDER_CODE = 'Ask about your code, or anything else, e.g. what is a closure?';
export const MAX_CARDS = 10;
export const BADGE = {
  builtin: 'Built-in answer',
  notrun: 'AI-written, not run',
  checked: 'AI-written, checked against your run',
  unchecked: 'AI-written, not checked against your run',
  general: 'AI-written, general answer',
} as const;
export const GENERAL_FOOTER = 'Small local model, can be wrong.';
export const CODE_UNVERIFIED = 'Could not verify, may contain errors';
export const NEED_LINE_TIP = 'Click a line in the code first';
export const EXPLAIN_STEP = 'Explain this step';
export const CODE_WRONG_LANGUAGE = 'May not be in the requested language';
export const OLLAMA_DOWN = "Ollama isn't running. Start it and try again.";
export const CODE_UPDATED = 'Code updated: your next question uses the new version.';
export const NEED_STEPS = 'Press Visualize to see the steps, then ask about one of them.';
export const EXPLAIN_CODE = 'Explain my code';
export const WHY_ERROR = 'Why did my code fail?';

type Badge = keyof typeof BADGE;

export interface AskCard extends Answer {
  id: number;
  question: string;
  intent: Intent;
  /** null: a plain message (no badge) */
  badge: Badge | null;
  /** the model's own text (general questions), shown with code blocks */
  rich?: string;
  /** a program the model wrote, its language, and what StepViz did with it */
  program?: { code: string; lang: CodeLang; status: 'verified' | 'unverified' | 'not-runnable' | 'wrong-language'; output?: string; error?: string };
  /** the model that wrote the AI part */
  model?: string;
  /** an AI answer is being written */
  pending?: boolean;
  /** a glossary entry shown under an AI answer */
  glossary?: boolean;
  /** Ollama did not answer: a Retry button asks again */
  retry?: boolean;
}

export interface AskRequest {
  line: number;
  mode: AskMode;
  n: number;
}

/** The run being viewed (the step view only). */
export interface AskTrace {
  trace: Trace;
  /** the step being viewed (0-based) */
  index: number;
  /** the picked line, or null */
  selected: number | null;
  request: AskRequest | null;
  onPickLine: (line: number) => void;
}

interface Props {
  /** which conversation ('main' for Home and the step view, 'practice:<id>' per question) */
  chatKey: string;
  /** the code as it is now (read when a question is sent) */
  code: string;
  language: Trace['language'];
  /** the latest output and error message (Home: Run; step view: up to this step; Practice: the tests) */
  output?: string;
  error?: string;
  /** what else the student is looking at (Practice: the question) */
  context?: string;
  /** the run, in the step view */
  run?: AskTrace;
  /** "Load into StepViz": put this program in the editor */
  onLoadCode?: (code: string, language: Trace['language']) => void;
  phone: boolean;
  /** 'step': under the explanation (a bottom sheet on phones); 'side': beside the editor, folds away */
  layout?: 'step' | 'side';
}

let nextId = 1;

/** Checked answers about the program, per program: key = (what was asked, step, question). */
const cache = new WeakMap<Trace, Map<string, { state: 'done'; answer: string; model: string } | { state: 'rejected' }>>();
function cacheFor(trace: Trace) {
  let m = cache.get(trace);
  if (!m) cache.set(trace, (m = new Map()));
  return m;
}

/** Run a program in StepViz's own sandbox (the Run button's runner), with no input. */
async function dryRun(code: string, language: Trace['language']): Promise<DryRun> {
  // (the runners exist for StepViz's own languages only; askForCode never calls this for others)
  try {
    const check = await checkSource(code, language);
    if (!check.ok) return { ok: false, error: `line ${check.line}: ${check.message}` };
    if (check.inputCalls > 0) return { ok: false, error: 'it reads input; put example values in the code instead' };
    const r = await startRun(code, language, []).done;
    if (r.status === 'ok') return { ok: true, output: r.output };
    if (r.status === 'timeout') return { ok: false, error: 'it ran for more than 5 seconds (an endless loop?)' };
    if (r.status === 'stopped') return { ok: false, error: 'it was stopped' };
    return { ok: false, error: r.error ? `${r.error.line ? `line ${r.error.line}: ` : ''}${r.error.message}` : r.status };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'StepViz could not run it' };
  }
}

/** The card for a program the model wrote: what StepViz did with it, said plainly. */
function programCard(r: CodeResult, model: string): Partial<AskCard> {
  const name = CODE_LANG_NAMES[r.lang];
  if (r.state === 'none') return { rich: r.reply || 'The model did not write a program. Try asking again.', model };
  const note = r.note ? [r.note] : [];
  const program = { code: r.code, lang: r.lang, status: r.state };
  if (r.state === 'verified') return { sentences: [...note, `StepViz ran this ${name} program without errors${r.output.trim() ? '.' : ' (it printed nothing).'}`], program: { ...program, output: r.output }, model };
  if (r.state === 'unverified') return { sentences: [...note, `StepViz could not run it without errors (${r.error}), even after asking the model to fix it.`], program: { ...program, error: r.error }, model };
  if (r.state === 'not-runnable') return { sentences: [...note, `StepViz cannot run ${name}, so this program was not run or checked.`], program, badge: 'notrun', model };
  return { sentences: [`The model did not write it in ${name}, even when asked again, so StepViz did not run it.`], program, badge: 'notrun', model };
}

/** How much of the screen the on-screen keyboard covers (phones), from the visual viewport. */
function useKeyboardInset(on: boolean): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!on || !vv) return;
    const update = () => setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [on]);
  return inset;
}

const cardText = (c: AskCard) => [c.title, plainText(c.rich ?? c.sentences.join('\n\n'))].filter(Boolean).join(' ');

/** Names in code without a run: functions, classes and assigned variables. */
function namesInCode(code: string): string[] {
  const out = new Set<string>();
  for (const m of code.matchAll(/\b(?:function|def|class|struct)\s+([A-Za-z_$][\w$]*)|\b([A-Za-z_$][\w$]*)\s*(?:[-+*/%]?=(?!=)|\()/g)) {
    const n = m[1] ?? m[2];
    if (n && n.length > 1 && !/^(if|for|while|switch|return|print|printf|println|catch|elif|else|new|sizeof)$/.test(n)) out.add(n);
  }
  return [...out];
}

export function AskAI({ chatKey, code, language, output = '', error = '', context, run, onLoadCode, phone, layout = 'step' }: Props) {
  const trace = run?.trace;
  const index = run?.index ?? 0;
  const selected = run?.selected ?? null;
  const request = run?.request ?? null;
  const onPickLine = run?.onPickLine;
  const chatState = useChat<AskCard>(chatKey);
  const cards = chatState.cards;
  const setCards = (change: (cs: AskCard[]) => AskCard[]) => setChat<AskCard>(chatKey, (c) => ({ ...c, cards: change(c.cards) }));
  const inputId = useId();
  const titleId = useId();
  const needLineId = useId();
  // Home / Practice: open beside the editor on wide screens, folded on narrow ones (Esc folds it).
  const [open, setOpen] = useState(() => layout !== 'side' || (typeof window !== 'undefined' && window.matchMedia?.('(min-width: 900px)').matches));
  const toggleRef = useRef<HTMLButtonElement>(null);
  // older answers are folded to one line; these were opened again (a new answer folds them back)
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [text, setText] = useState('');
  const [guide, setGuide] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideUsed, setGuideUsed] = useState(false);
  const [settingsUsed, setSettingsUsed] = useState(false);
  useEffect(() => {
    if (guide) setGuideUsed(true);
    if (settingsOpen) setSettingsUsed(true);
  }, [guide, settingsOpen]);
  const [announce, setAnnounce] = useState('');
  const [sheet, setSheet] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const kb = useKeyboardInset(phone);
  const source = trace ? trace.source : code;
  const src: AskSource = trace ?? { source: code, language };
  const lineCount = source.split('\n').length;
  const names = useMemo(() => (trace ? namesOf(trace) : namesInCode(code)), [trace, code]);
  const ai = useAi();
  const settings = useAiSettings();
  const aiReady = !phone && settings.enabled && ai.status.kind === 'ready';
  const inFlight = useRef<AbortController | null>(null);
  const latestCards = () => getChat<AskCard>(chatKey).cards;
  // the code changed since the last question: the next one sends the new version (says so)
  const codeUpdated = !trace && cards.length > 0 && chatState.sentCode !== null && chatState.sentCode !== code;
  const ollamaDown = !phone && settings.enabled && ai.status.kind === 'missing' && ai.status.result.kind === 'not-running';

  const openSheet = () => {
    setSheet(true);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };
  const closeSheet = () => {
    setSheet(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  };
  useEffect(() => {
    if (!phone) setSheet(false);
  }, [phone]);
  // AI was turned on in an earlier visit: look for Ollama (the AI panel does the same where it is shown)
  useEffect(() => {
    if (!phone && settings.enabled && ai.status.kind === 'off') void ai.check();
  }, [phone, settings.enabled, ai]);
  // (a new program or changed code keeps the conversation: only Clear empties it)

  /** Asking again, picking another line or Clear cancels the answer being written. */
  const cancel = () => {
    inFlight.current?.abort();
    inFlight.current = null;
    setCards((cs) => (cs.some((c) => c.pending) ? cs.map((c) => (c.pending ? { ...c, pending: false, ...(c.sentences.length || c.rich || c.title ? {} : { sentences: ['Cancelled.'], badge: null }) } : c)) : cs));
  };
  useEffect(() => cancel, []);
  const firstSelect = useRef(true);
  useEffect(() => {
    if (firstSelect.current) {
      firstSelect.current = false;
      return;
    }
    cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const say = (card: AskCard) => setAnnounce(`Answer: ${cardText(card)}`);
  const update = (id: number, change: Partial<AskCard>) => {
    const old = latestCards().find((c) => c.id === id);
    if (!old) return;
    const next = { ...old, ...change };
    setCards((cs) => cs.map((c) => (c.id === id ? next : c)));
    if (!next.pending) say(next);
  };

  /** The recent questions and answers (newest last), sent as background for general questions. */
  const history = (): Background['history'] =>
    latestCards()
      .filter((c) => c.badge && !c.pending)
      .slice(0, 3)
      .reverse()
      .map((c) => ({ question: c.question, answer: c.rich ?? (c.program ? `${c.sentences.join(' ')}\n${c.program.code}` : c.sentences.join(' ')) }));

  const add = (question: string, asked: Intent, opts: { regenerate?: boolean } = {}) => {
    if (asked.kind === 'empty') return;
    cancel();
    // Without a run (Home, Practice) there are no lines to pick or steps to check against: questions about the
    // code go to the AI with the code as it is now; questions about steps need Visualize.
    const intent: Intent = trace ? asked : asked.kind === 'program' || asked.kind === 'need-line' ? { kind: 'general', topic: 'programming' } : asked;
    const a: Answer = !trace && asked.kind === 'bad-step' ? { sentences: [NEED_STEPS] } : builtInAnswer(intent, src, index);
    // Ollama is off or unreachable after the student turned AI on: say so, with Retry, instead of "turn AI on"
    if (a.setup && ollamaDown && a.sentences[0] === NEED_AI) Object.assign(a, { sentences: [OLLAMA_DOWN], setup: false, retry: true });
    const isProgram = intent.kind === 'program';
    const plain = a.setup || !a.sentences.length || intent.kind === 'need-line' || intent.kind === 'bad-line' || intent.kind === 'bad-step';
    const card: AskCard = { ...a, id: nextId++, question, intent, badge: plain ? null : 'builtin' };
    const controller = new AbortController();
    const model = settings.model;
    const codeModel = ai.codeModel();
    const chat: Chat = (messages, attempt, o) => ai.chat(messages, attempt, controller.signal, { json: o?.json, model: intent.kind === 'code' ? codeModel : model });
    const bg: Background = { language, source, history: history(), output: output || undefined, error: error || undefined, context, numbered: !trace };
    setChat<AskCard>(chatKey, (c) => ({ ...c, sentCode: code }));

    let job: (() => Promise<Partial<AskCard>>) | null = null;
    if (aiReady && isProgram && a.facts && trace) {
      const t = intent.target;
      const k: CheckedKind = t.kind === 'line' ? { kind: 'line', mode: t.mode, facts: lineFactsOf(trace, t.line, index) } : { kind: 'program' };
      const what = t.kind === 'line' ? `${t.line}|${t.mode}` : t.kind === 'step' ? String(t.step) : t.kind === 'variable' ? t.name : '';
      const key = `${t.kind}|${what}|${index}|${t.kind === 'line' ? '' : question.toLowerCase()}`;
      const cached = cacheFor(trace).get(key);
      if (cached?.state === 'done' && !opts.regenerate) Object.assign(card, { sentences: sentencesIn(cached.answer), badge: 'checked', model: cached.model });
      else if (!cached || opts.regenerate)
        job = async () => {
          const r = await askWithCheck(k, a.facts!, chat, question);
          cacheFor(trace).set(key, r.state === 'done' ? { ...r, model } : { state: 'rejected' });
          return r.state === 'done' ? { sentences: sentencesIn(r.answer), badge: 'checked', model } : {};
        };
    } else if (aiReady && (intent.kind === 'general' || intent.kind === 'concept' || intent.kind === 'symbol')) {
      const topic = intent.kind === 'general' ? intent.topic : 'programming';
      const badge: Badge = topic === 'other' ? 'general' : 'unchecked';
      if (a.setup) Object.assign(card, { sentences: [], setup: false, suggest: undefined, badge });
      job = async () => {
        const raw = await chat(generalMessages(question, bg), opts.regenerate ? 2 : 1, { json: false });
        const reply = cleanGeneral(raw);
        if (!reply) throw new Error('empty');
        // the model's own [P] / [G] tag decides "not checked against your run" vs "general answer"
        const tag = intent.kind === 'general' ? topicTag(raw) : 'programming';
        return { rich: reply, badge: tag ? (tag === 'other' ? 'general' : 'unchecked') : badge, model, glossary: intent.kind !== 'general' };
      };
    } else if (aiReady && intent.kind === 'code') {
      Object.assign(card, { sentences: [], setup: false, badge: 'unchecked' });
      job = async () => programCard(await askForCode(intent.task, language, bg, chat, dryRun), codeModel);
    } else if (aiReady && intent.kind === 'convert') {
      Object.assign(card, { sentences: [], setup: false, badge: 'unchecked' });
      job = async () => programCard(await convertCode(intent.code, intent.from, language, chat, dryRun), codeModel);
    }
    if (job) card.pending = true;
    setOpened(new Set());
    setCards((cs) => [card, ...cs].slice(0, MAX_CARDS));
    if (!job) {
      say(card);
      return;
    }
    inFlight.current = controller;
    job()
      .then((change) => {
        if (!controller.signal.aborted) update(card.id, { ...change, pending: false });
      })
      .catch(async () => {
        if (controller.signal.aborted) return;
        // Ollama did not answer: the built-in answer stays; otherwise say why, with Retry
        if (card.sentences.length || card.title) return update(card.id, { pending: false });
        const r = await ai.check().catch(() => null);
        if (controller.signal.aborted) return;
        update(card.id, { pending: false, sentences: [r && r.kind === 'connected' ? 'The AI did not answer. Try again.' : OLLAMA_DOWN], badge: null, retry: true });
      })
      .finally(() => {
        if (inFlight.current === controller) inFlight.current = null;
      });
  };

  const ctx = () => ({ selected, lineCount, stepCount: trace ? trace.steps.length : 0, names });
  /** "Convert to Python to visualize": a program in a language StepViz does not run. */
  const convert = (c: AskCard) => {
    if (!c.program) return;
    add(`Convert the ${CODE_LANG_NAMES[c.program.lang]} program to ${CODE_LANG_NAMES[language]}`, { kind: 'convert', code: c.program.code, from: c.program.lang });
  };
  const ask = (question: string) => add(question, routeQuestion(question, ctx()));
  const askMode = (mode: AskMode) => add(MODE_QUESTION[mode], selected === null ? { kind: 'need-line' } : { kind: 'program', target: { kind: 'line', line: selected, mode } });
  const askLine = (line: number) => add(`${MODE_QUESTION.explain} (line ${line})`, { kind: 'program', target: { kind: 'line', line, mode: 'explain' } });

  // the chip beside the picked line
  const lastRequest = useRef<number | null>(null);
  useEffect(() => {
    if (!request || request.n === lastRequest.current) return;
    lastRequest.current = request.n;
    add(`${MODE_QUESTION[request.mode]} (line ${request.line})`, { kind: 'program', target: { kind: 'line', line: request.line, mode: request.mode } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    ask(text.trim());
    setText('');
  };

  const retry = (c: AskCard) => add(c.question, c.intent, { regenerate: true });
  const modelLine = aiReady && (
    <p className="ask-panel__models">
      AI: {settings.model}
      {ai.codeModel() !== settings.model ? `, code: ${ai.codeModel()}` : ''} ·{' '}
      <button type="button" className="ai-link" onClick={() => setSettingsOpen(true)}>
        AI settings
      </button>
    </p>
  );

  const content = (
    <>
      {!phone && layout === 'step' && (
        <div className="ask-panel__top">
          <h2 id={titleId} className="ask-panel__title">
            Ask about this
          </h2>
          {modelLine}
        </div>
      )}
      {layout === 'side' && modelLine}
      {ollamaDown && (
        <div className="ask-panel__down" role="status">
          <p>{OLLAMA_DOWN}</p>
          <button type="button" className="ai-btn ai-btn--small" onClick={() => void ai.check()}>
            Retry
          </button>
        </div>
      )}
      <p className="ask-panel__hint">
        {trace
          ? selected !== null
            ? `Line ${selected} is picked: ask about it, your code, or anything else.`
            : 'Click a line in the code to ask about it, or ask anything.'
          : 'Ask about your code, its output, or anything else. Your current code is sent with each question.'}
      </p>
      {codeUpdated && (
        <p className="ask-panel__updated" data-testid="code-updated">
          {CODE_UPDATED}
        </p>
      )}
      <form className="ask-panel__form" onSubmit={submit}>
        <label className="visually-hidden" htmlFor={inputId}>
          Your question
        </label>
        <input ref={inputRef} id={inputId} className="ask-panel__input" type="text" value={text} maxLength={300} autoComplete="off" placeholder={trace ? ASK_PLACEHOLDER : ASK_PLACEHOLDER_CODE} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="ai-btn ai-btn--primary">
          Ask
        </button>
      </form>
      <div className="ask-panel__quick" role="group" aria-label="Quick questions">
        {trace ? (
          <>
            {/* line questions need a picked line: until then they are disabled, with the reason as a tooltip */}
            <button
              type="button"
              className="ai-btn ai-btn--small"
              aria-disabled={selected === null}
              aria-describedby={selected === null ? needLineId : undefined}
              title={selected === null ? NEED_LINE_TIP : undefined}
              onClick={() => selected !== null && askMode('explain')}
            >
              {selected === null ? MODE_QUESTION.explain : `Explain line ${selected}`}
            </button>
            {selected !== null && (
              <button type="button" className="ai-btn ai-btn--small" onClick={() => askMode('skipped')}>
                {MODE_QUESTION.skipped}
              </button>
            )}
            <button
              type="button"
              className="ai-btn ai-btn--small"
              aria-disabled={selected === null}
              aria-describedby={selected === null ? needLineId : undefined}
              title={selected === null ? NEED_LINE_TIP : undefined}
              onClick={() => selected !== null && askMode('symbol')}
            >
              {MODE_QUESTION.symbol}
            </button>
            <button type="button" className="ai-btn ai-btn--small" onClick={() => add(EXPLAIN_STEP, { kind: 'program', target: { kind: 'step', step: 0 } })}>
              {EXPLAIN_STEP}
            </button>
            {selected === null && (
              <span id={needLineId} className="visually-hidden">
                {NEED_LINE_TIP}
              </span>
            )}
          </>
        ) : (
          <>
            <button type="button" className="ai-btn ai-btn--small" onClick={() => ask(EXPLAIN_CODE)}>
              {EXPLAIN_CODE}
            </button>
            {error && (
              <button type="button" className="ai-btn ai-btn--small" onClick={() => ask(WHY_ERROR)}>
                {WHY_ERROR}
              </button>
            )}
          </>
        )}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
      {cards.length > 0 && (
        <>
          <div className="ask-panel__head">
            <h3 className="ask-panel__subtitle">Answers, newest first</h3>
            <button
              type="button"
              className="ai-link"
              onClick={() => {
                cancel();
                clearChat(chatKey);
              }}
            >
              Clear chat
            </button>
          </div>
          <ol className="ask-cards">
            {cards.map((c, i) =>
              i > 0 && !opened.has(c.id) ? (
                <li key={c.id} className="ask-card ask-card--collapsed">
                  <button type="button" className="ask-card__summary" aria-expanded={false} onClick={() => setOpened((o) => new Set(o).add(c.id))}>
                    <span className="ask-card__summary-q">{c.question}</span>
                    <span className="ask-card__summary-a">{c.pending ? 'Writing…' : cardText(c).slice(0, 90)}</span>
                  </button>
                </li>
              ) : (
                <CardView
                  key={c.id}
                  card={c}
                  onCollapse={
                    i > 0
                      ? () =>
                          setOpened((o) => {
                            const n = new Set(o);
                            n.delete(c.id);
                            return n;
                          })
                      : undefined
                  }
                  language={language}
                  phone={phone}
                  onPickLine={onPickLine}
                  onLoadCode={onLoadCode}
                  onSetup={() => setGuide(true)}
                  onRegenerate={() => retry(c)}
                  onRetry={() => retry(c)}
                  onConvert={() => convert(c)}
                  editorLanguage={language}
                  onConcept={(id) => {
                    const concept = conceptById(id);
                    if (concept) add(`What is ${concept.title}?`, { kind: 'concept', id });
                  }}
                />
              ),
            )}
          </ol>
        </>
      )}
      {/* mounted once first opened: until then the page has no extra fields (Home's language select stays the
          only select on the page) */}
      {!phone && (guideUsed || guide) && <AiGuide open={guide} onClose={() => setGuide(false)} />}
      {!phone && (settingsUsed || settingsOpen) && <AiSettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />}
    </>
  );

  // Home and Practice: beside the editor (or under it on narrow screens); the header folds it away. Opening puts
  // the cursor in the question box; Esc folds it and returns to the header button. Never covers the editor.
  if (layout === 'side') {
    const fold = () => {
      setOpen(false);
      window.setTimeout(() => toggleRef.current?.focus(), 0);
    };
    return (
      <section
        className={`ask-panel ask-side${open ? ' ask-side--open' : ''}`}
        aria-labelledby={titleId}
        data-testid="ask-panel"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open && !(e.target as HTMLElement).closest('dialog')) {
            e.stopPropagation();
            fold();
          }
        }}
      >
        <h2 className="ask-side__heading">
          <button
            ref={toggleRef}
            id={titleId}
            type="button"
            className="ask-side__toggle"
            aria-expanded={open}
            onClick={() => {
              if (open) return fold();
              setOpen(true);
              window.setTimeout(() => inputRef.current?.focus(), 0);
            }}
          >
            <span>Ask about this</span>
            {!open && cards.length > 0 && <span className="ask-side__count">{cards.length}</span>}
            <svg className="ask-side__chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={open ? 'M7.4 15.4 12 10.8l4.6 4.6L18 14l-6-6-6 6z' : 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z'} fill="currentColor" />
            </svg>
          </button>
        </h2>
        {open && <div className="ask-side__body">{content}</div>}
      </section>
    );
  }

  if (!phone)
    return (
      <section className="ask-panel" aria-labelledby={titleId}>
        {content}
      </section>
    );

  // Phones: a bottom sheet, opened from the "Ask" button (or the "Explain this line" chip) above the controls;
  // it sits above the on-screen keyboard while typing.
  return (
    <>
      {!sheet && (
        <div className="ask-launcher" style={{ ['--kb' as string]: `${kb}px` }}>
          {selected !== null && (
            <button
              type="button"
              className="line-chip line-chip--phone"
              aria-label={`Explain this line (line ${selected})`}
              onClick={() => {
                openSheet();
                askLine(selected);
              }}
            >
              Explain this line
            </button>
          )}
          <button ref={launcherRef} type="button" className="ai-btn ai-btn--primary ask-launcher__open" aria-expanded={false} aria-controls="ask-sheet" onClick={openSheet}>
            Ask{cards.length ? ` (${cards.length})` : ''}
          </button>
        </div>
      )}
      <section
        id="ask-sheet"
        className="ask-panel ask-sheet"
        aria-labelledby={titleId}
        hidden={!sheet}
        style={{ ['--kb' as string]: `${kb}px` }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            closeSheet();
          }
        }}
      >
        <div className="ask-sheet__head">
          <h2 id={titleId} className="ask-panel__title">
            Ask about this
          </h2>
          {selected !== null && (
            <button type="button" className="line-chip line-chip--inline" aria-label={`Explain this line (line ${selected})`} onClick={() => askLine(selected)}>
              Explain this line
            </button>
          )}
          <button type="button" className="ask-sheet__close icon-btn" aria-label="Close Ask" onClick={closeSheet}>
            ×
          </button>
        </div>
        {content}
      </section>
    </>
  );
}

type HighlightLang = Parameters<typeof highlightLines>[1];
const highlightLang = (l: string): HighlightLang => (['python', 'py'].includes(l) ? 'python' : ['typescript', 'ts'].includes(l) ? 'typescript' : l === 'java' ? 'java' : ['cpp', 'c++', 'cc'].includes(l) ? 'cpp' : l === 'c' ? 'c' : 'javascript') as HighlightLang;

function CodeBlock({ code, language, label }: { code: string; language: string; label: string }) {
  const tokens = useMemo(() => highlightLines(code, highlightLang(language)), [code, language]);
  return (
    <pre tabIndex={0} aria-label={label}>
      <code>
        {tokens.map((t, i) => (
          <span key={i} className="ask-card__code-line">
            {colored(t)}
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  );
}

/** Inline markdown as React elements: text, bold, code (never HTML). */
function InlineView({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((x, i) => (x.kind === 'bold' ? <strong key={i}>{x.text}</strong> : x.kind === 'code' ? <code key={i} className="ask-card__inline-code">{x.text}</code> : <span key={i}>{x.text}</span>))}
    </>
  );
}

/** An answer's text as formatted elements: paragraphs, lists, bold, inline code, code blocks (src/ask/markdown.ts). */
function Markdown({ text, language }: { text: string; language: string }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  return (
    <div className="ask-card__text">
      {blocks.map((b, i) =>
        b.kind === 'p' ? (
          <p key={i}>
            <InlineView items={b.inlines} />
          </p>
        ) : b.kind === 'heading' ? (
          <p key={i} className="ask-card__subhead">
            <InlineView items={b.inlines} />
          </p>
        ) : b.kind === 'ul' ? (
          <ul key={i}>
            {b.items.map((it, k) => (
              <li key={k}>
                <InlineView items={it} />
              </li>
            ))}
          </ul>
        ) : b.kind === 'ol' ? (
          <ol key={i} start={b.start}>
            {b.items.map((it, k) => (
              <li key={k}>
                <InlineView items={it} />
              </li>
            ))}
          </ol>
        ) : (
          <div key={i} className="ask-card__example code-area">
            <CodeBlock code={b.code} language={b.lang || language} label="Code in the answer" />
          </div>
        ),
      )}
    </div>
  );
}

function CardView({ card, language, phone, onPickLine, onLoadCode, onSetup, onConcept, onRegenerate, onRetry, onConvert, editorLanguage, onCollapse }: {
  onCollapse?: () => void;
  onConvert: () => void;
  onRetry: () => void;
  editorLanguage: Trace['language'];
  card: AskCard;
  language: Trace['language'];
  phone: boolean;
  /** the step view: a line number in an answer picks that line */
  onPickLine?: (line: number) => void;
  onLoadCode?: (code: string, language: Trace['language']) => void;
  onSetup: () => void;
  onConcept: (id: string) => void;
  onRegenerate: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const aiGeneral = card.badge === 'unchecked' || card.badge === 'general';
  const copy = async (code: string) => {
    const ok = await copyText(code);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <li className={`ask-card${card.badge === 'checked' || aiGeneral ? ' ask-card--ai' : ''}`}>
      <div className="ask-card__head">
        <p className="ask-card__question">
          <span className="visually-hidden">You asked: </span>
          {card.question}
        </p>
        {onCollapse && (
          <button type="button" className="ai-link ask-card__fold" aria-expanded={true} onClick={onCollapse}>
            Fold
          </button>
        )}
      </div>
      {card.badge && <p className={`ask-card__badge ask-card__badge--${card.badge}`}>{BADGE[card.badge]}</p>}
      {card.title && !card.rich && <h4 className="ask-card__title">{card.title}</h4>}
      {card.rich ? (
        <Markdown text={card.rich} language={language} />
      ) : (
        card.sentences.length > 0 && (
          <Markdown text={card.sentences.join('\n\n')} language={language} />
        )
      )}
      {card.pending && (
        <p className="ask-card__pending">
          {card.intent.kind === 'code' || card.intent.kind === 'convert' ? 'Writing the program, then checking it…' : card.sentences.length || card.title ? 'Writing an AI version…' : 'Writing an answer…'}
        </p>
      )}
      {card.program && (
        <figure className="ask-card__example ask-card__program code-area">
          <figcaption className="ask-card__label">
            {card.program.status === 'verified' ? (
              `${CODE_LANG_NAMES[card.program.lang]} · ran in StepViz without errors`
            ) : card.program.status === 'not-runnable' ? (
              `${CODE_LANG_NAMES[card.program.lang]}, not runnable in StepViz`
            ) : (
              <span className="ask-card__warn">{card.program.status === 'wrong-language' ? CODE_WRONG_LANGUAGE : CODE_UNVERIFIED}</span>
            )}
          </figcaption>
          <CodeBlock code={card.program.code} language={card.program.lang} label={`The ${CODE_LANG_NAMES[card.program.lang]} program`} />
          <div className="ask-card__actions">
            {onLoadCode && isRunnable(card.program.lang) && (card.program.status === 'verified' || card.program.status === 'unverified') && (
              <button type="button" className="ai-btn ai-btn--small" onClick={() => onLoadCode(card.program!.code, card.program!.lang as Trace['language'])}>
                Load into StepViz
              </button>
            )}
            <button type="button" className="ai-btn ai-btn--small" onClick={() => void copy(card.program!.code)}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </figure>
      )}
      {card.program?.status === 'not-runnable' && !phone && (
        <button type="button" className="ai-btn ai-btn--small ask-card__convert" onClick={onConvert}>
          Convert to {CODE_LANG_NAMES[editorLanguage]} to visualize
        </button>
      )}
      {(card.example || card.analogy) && (
        <>
          {card.rich && card.glossary && <p className="ask-card__glossary">From the built-in glossary: {card.title}</p>}
          {card.example && (
            <figure className="ask-card__example code-area">
              <figcaption className="ask-card__label">Example</figcaption>
              <CodeBlock code={card.example.code} language={card.example.language} label="Example code" />
            </figure>
          )}
          {card.analogy && (
            <p className="ask-card__analogy">
              <strong>In real life:</strong> {card.analogy.charAt(0).toLowerCase() + card.analogy.slice(1)}
            </p>
          )}
        </>
      )}
      {card.seen && card.seen.length > 0 && (
        <p className="ask-card__seen">
          Seen in your program:{' '}
          {card.seen.map((n, i) =>
            onPickLine ? (
              <button key={n} type="button" className="ai-link ask-card__line" onClick={() => onPickLine(n)}>
                line {n}
              </button>
            ) : (
              <span key={n} className="ask-card__line">
                {i > 0 ? ', ' : ''}line {n}
              </span>
            ),
          )}
        </p>
      )}
      {card.suggest && card.suggest.length > 0 && (
        <div className="ask-card__suggest" role="group" aria-label="Did you mean">
          <span className="ask-card__note">Did you mean:</span>
          {card.suggest.map((id) => (
            <button key={id} type="button" className="ai-btn ai-btn--small" onClick={() => onConcept(id)}>
              {conceptById(id)?.title ?? id}
            </button>
          ))}
        </div>
      )}
      {card.retry && !card.pending && (
        <button type="button" className="ai-btn ai-btn--small" onClick={onRetry}>
          Retry
        </button>
      )}
      {card.setup &&
        (phone ? (
          <p className="ask-card__note">{AI_PHONE_NOTE}</p>
        ) : (
          <button type="button" className="ai-link" onClick={onSetup}>
            Set up AI explanations
          </button>
        ))}
      {(card.model || aiGeneral) && !card.pending && (
        <p className="ask-card__footer">
          {/* one line: the model (once), the warning for unchecked answers, Regenerate */}
          {card.model && <span>{card.model} · </span>}
          {aiGeneral && `${GENERAL_FOOTER} `}
          {(aiGeneral || card.badge === 'checked') && (
            <button type="button" className="ai-link" onClick={onRegenerate}>
              Regenerate
            </button>
          )}
        </p>
      )}
    </li>
  );
}
