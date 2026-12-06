// "Ask about this" (owner, 2026-12-06), under the explanation card: ask about the picked line or about any
// programming concept. Built-in answers come from the trace and the glossary and always work; with Ollama
// connected, an AI answer may replace one, but only after it passes the checks against the run.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { Trace } from '../../trace/types';
import { parseQuestion, type AskMode, type Intent } from '../../ask/intent';
import { builtInAnswer, conceptAnswer, MODE_QUESTION, NO_BUILT_IN, type Answer } from '../../ask/answers';
import { askWithCheck, type AskKind } from '../../ask/ai';
import { lineFactsOf } from '../../ask/lineFacts';
import { sentencesIn } from '../../ai/validate';
import { useAiSettings } from '../../ai/settings';
import { conceptById } from '../../ask/glossary';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { AiGuide } from './AiGuide';
import { AI_PHONE_NOTE, useAi } from './AiPanel';
import './AskPanel.css';

export const ASK_PLACEHOLDER = 'Ask about this line or any concept, e.g. what is a closure?';
export const MAX_CARDS = 10;
export const BADGE_BUILT_IN = 'Built-in explanation';
export const BADGE_AI = 'AI-written, checked against your run';

export interface AskCard extends Answer {
  id: number;
  question: string;
  /** built-in text, an AI answer that passed the checks, or a plain message (no badge) */
  source: 'builtin' | 'ai' | 'message';
  /** an AI answer is being written */
  pending?: boolean;
}

export interface AskRequest {
  line: number;
  mode: AskMode;
  /** changes on every request, so the same line can be asked about twice */
  n: number;
}

interface Props {
  trace: Trace;
  index: number;
  selected: number | null;
  /** a question from the "Explain this line" chip */
  request: AskRequest | null;
  onPickLine: (line: number) => void;
  phone: boolean;
}

let nextId = 1;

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

/** AI answers already checked, per program: key = what was asked (line, step, question). */
const cache = new WeakMap<Trace, Map<string, { state: 'done'; answer: string } | { state: 'rejected' }>>();
function cacheFor(trace: Trace) {
  let m = cache.get(trace);
  if (!m) cache.set(trace, (m = new Map()));
  return m;
}

export const AI_NOT_CHECKED = "I don't have a built-in explanation for that, and the AI's answer did not pass the check against your program, so it is not shown.";

export function AskPanel({ trace, index, selected, request, onPickLine, phone }: Props) {
  const [cards, setCards] = useState<AskCard[]>([]);
  const [text, setText] = useState('');
  const [guide, setGuide] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [sheet, setSheet] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const kb = useKeyboardInset(phone);
  const openSheet = () => {
    setSheet(true);
    // after it is shown: the question box (the on-screen keyboard opens over the page, the sheet moves above it)
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };
  const closeSheet = () => {
    setSheet(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  };
  useEffect(() => {
    if (!phone) setSheet(false);
  }, [phone]);
  const lineCount = trace.source.split('\n').length;
  const ai = useAi();
  const settings = useAiSettings();
  const aiReady = !phone && settings.enabled && ai.status.kind === 'ready';
  const inFlight = useRef<AbortController | null>(null);
  // AI was turned on in an earlier visit: look for Ollama (the AI panel does the same where it is shown)
  useEffect(() => {
    if (!phone && settings.enabled && ai.status.kind === 'off') void ai.check();
  }, [phone, settings.enabled, ai]);
  // asking again, or picking another line, cancels the answer being written
  const cancel = () => {
    inFlight.current?.abort();
    inFlight.current = null;
    setCards((cs) => (cs.some((c) => c.pending) ? cs.map((c) => (c.pending ? { ...c, pending: false, ...(c.sentences.length ? {} : { sentences: ['Cancelled.'], source: 'message' as const }) } : c)) : cs));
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
  const exampleLang = (l: string) => (l === 'python' ? 'python' : l === 'typescript' ? 'typescript' : 'javascript') as 'python' | 'javascript' | 'typescript';

  // a new program starts a new conversation
  useEffect(() => setCards([]), [trace]);

  const say = (card: AskCard) => setAnnounce(`Answer: ${[card.title, ...card.sentences].filter(Boolean).join(' ')}`);
  const update = (id: number, change: Partial<AskCard>) => setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...change } : c)));

  const add = (question: string, intent: Intent) => {
    if (intent.kind === 'empty') return;
    cancel();
    const a = builtInAnswer(intent, trace, index, { aiReady });
    const plain = intent.kind === 'need-line' || intent.kind === 'bad-line' || intent.kind === 'suggest' || a.setup === true || a.sentences.length === 0;
    const card: AskCard = { ...a, id: nextId++, question, source: plain ? 'message' : 'builtin' };
    // with Ollama: an AI answer may replace the built-in one once it passes the checks
    let kind: AskKind | null = null;
    let key = '';
    if (aiReady && a.askAi && a.facts) {
      if (intent.kind === 'line') {
        kind = { kind: 'line', mode: intent.mode, facts: lineFactsOf(trace, intent.line, index) };
        key = `line|${intent.line}|${index}|${intent.mode}`;
      } else if (intent.kind === 'concept' || (intent.kind === 'symbol' && a.title)) {
        kind = { kind: 'concept', title: a.title ?? '', seen: a.seen ?? [] };
        key = `concept|${a.title}`;
      } else if (intent.kind === 'unknown') {
        kind = { kind: 'open', topic: intent.topic };
        key = `open|${intent.topic.toLowerCase()}`;
      }
    }
    const cached = key ? cacheFor(trace).get(key) : undefined;
    if (cached?.state === 'done') Object.assign(card, { sentences: sentencesIn(cached.answer), source: 'ai' });
    else if (kind && !cached) card.pending = true;
    else if (cached && intent.kind === 'unknown') Object.assign(card, { sentences: [AI_NOT_CHECKED], source: 'message' });
    setCards((cs) => [card, ...cs].slice(0, MAX_CARDS));
    if (!card.pending) say(card);
    if (!kind || !card.pending) return;
    const controller = new AbortController();
    inFlight.current = controller;
    const facts = a.facts!;
    askWithCheck(kind, facts, (messages, attempt) => ai.chat(messages, attempt, controller.signal))
      .then((r) => {
        if (controller.signal.aborted) return;
        cacheFor(trace).set(key, r.state === 'done' ? r : { state: 'rejected' });
        if (r.state === 'done') {
          const done: AskCard = { ...card, sentences: sentencesIn(r.answer), source: 'ai', pending: false };
          update(card.id, done);
          say(done);
        } else {
          const kept: AskCard = intent.kind === 'unknown' ? { ...card, sentences: [AI_NOT_CHECKED], source: 'message', pending: false } : { ...card, pending: false };
          update(card.id, kept);
          say(kept);
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        const kept: AskCard = intent.kind === 'unknown' ? { ...card, sentences: [NO_BUILT_IN], setup: false, source: 'message', pending: false } : { ...card, pending: false };
        update(card.id, kept);
        say(kept);
      })
      .finally(() => {
        if (inFlight.current === controller) inFlight.current = null;
      });
  };

  const ask = (question: string) => add(question, parseQuestion(question, selected, lineCount));
  const askMode = (mode: AskMode) => add(MODE_QUESTION[mode], selected === null ? { kind: 'need-line' } : { kind: 'line', line: selected, mode });

  // the chip beside the picked line
  const lastRequest = useRef<number | null>(null);
  useEffect(() => {
    if (!request || request.n === lastRequest.current) return;
    lastRequest.current = request.n;
    add(`${MODE_QUESTION[request.mode]} (line ${request.line})`, { kind: 'line', line: request.line, mode: request.mode });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    ask(text.trim());
    setText('');
  };

  const content = (
    <>
      {!phone && (
        <h2 id="ask-title" className="ask-panel__title">
          Ask about this
        </h2>
      )}
      <p className="ask-panel__hint">{selected !== null ? `Line ${selected} is picked: ask about it, or about any concept.` : 'Click a line in the code to ask about it, or ask about any concept.'}</p>
      <form className="ask-panel__form" onSubmit={submit}>
        <label className="visually-hidden" htmlFor="ask-input">
          Your question
        </label>
        <input ref={inputRef} id="ask-input" className="ask-panel__input" type="text" value={text} maxLength={200} autoComplete="off" placeholder={ASK_PLACEHOLDER} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="ai-btn ai-btn--primary">
          Ask
        </button>
      </form>
      <div className="ask-panel__quick" role="group" aria-label="Quick questions">
        <button type="button" className="ai-btn ai-btn--small" onClick={() => askMode('explain')}>
          {MODE_QUESTION.explain}
        </button>
        {selected !== null && (
          <button type="button" className="ai-btn ai-btn--small" onClick={() => askMode('skipped')}>
            {MODE_QUESTION.skipped}
          </button>
        )}
        <button type="button" className="ai-btn ai-btn--small" onClick={() => askMode('symbol')}>
          {MODE_QUESTION.symbol}
        </button>
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
      {cards.length > 0 && (
        <>
          <div className="ask-panel__head">
            <h3 className="ask-panel__subtitle">Answers, newest first</h3>
            <button type="button" className="ai-link" onClick={() => {
              cancel();
              setCards([]);
            }}>
              Clear
            </button>
          </div>
          <ol className="ask-cards">
            {cards.map((c) => (
              <CardView key={c.id} card={c} trace={trace} phone={phone} lang={exampleLang} onPickLine={onPickLine} onAsk={ask} onSetup={() => setGuide(true)} onConcept={(id) => {
                const concept = conceptById(id);
                if (concept) {
                  const a = conceptAnswer(concept, trace);
                  const card: AskCard = { ...a, id: nextId++, question: `What is ${concept.title}?`, source: 'builtin' };
                  setCards((cs) => [card, ...cs].slice(0, MAX_CARDS));
                  setAnnounce(`Answer: ${[card.title, ...card.sentences].join(' ')}`);
                }
              }} />
            ))}
          </ol>
        </>
      )}
      {!phone && <AiGuide open={guide} onClose={() => setGuide(false)} />}
    </>
  );

  if (!phone)
    return (
      <section className="ask-panel" aria-labelledby="ask-title">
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
            <button type="button" className="line-chip line-chip--phone" aria-label={`Explain this line (line ${selected})`} onClick={() => {
              openSheet();
              add(`${MODE_QUESTION.explain} (line ${selected})`, { kind: 'line', line: selected, mode: 'explain' });
            }}>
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
        aria-labelledby="ask-title"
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
          <h2 id="ask-title" className="ask-panel__title">
            Ask about this
          </h2>
          {selected !== null && (
            <button type="button" className="line-chip line-chip--inline" aria-label={`Explain this line (line ${selected})`} onClick={() => add(`${MODE_QUESTION.explain} (line ${selected})`, { kind: 'line', line: selected, mode: 'explain' })}>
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

function CardView({ card, trace, phone, lang, onPickLine, onSetup, onConcept }: {
  card: AskCard;
  trace: Trace;
  phone: boolean;
  lang: (l: string) => 'python' | 'javascript' | 'typescript';
  onPickLine: (line: number) => void;
  onAsk: (q: string) => void;
  onSetup: () => void;
  onConcept: (id: string) => void;
}) {
  const tokens = useMemo(() => (card.example ? highlightLines(card.example.code, lang(card.example.language)) : []), [card.example, lang]);
  void trace;
  return (
    <li className={`ask-card${card.source === 'ai' ? ' ask-card--ai' : ''}`}>
      <p className="ask-card__question">
        <span className="visually-hidden">You asked: </span>
        {card.question}
      </p>
      {card.source !== 'message' && <p className={`ask-card__badge ask-card__badge--${card.source}`}>{card.source === 'ai' ? BADGE_AI : BADGE_BUILT_IN}</p>}
      {card.title && card.source !== 'message' && <h4 className="ask-card__title">{card.title}</h4>}
      {card.sentences.length > 0 && (
        <div className="ask-card__text">
          {card.sentences.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </div>
      )}
      {card.pending && (
        <p className="ask-card__pending">{card.sentences.length ? 'Writing an AI version and checking it against your run…' : 'Writing an AI answer and checking it against your program…'}</p>
      )}
      {card.example && (
        <figure className="ask-card__example code-area">
          <figcaption className="ask-card__label">Example</figcaption>
          <pre tabIndex={0} aria-label="Example code">
            <code>
              {tokens.map((t, i) => (
                <span key={i} className="ask-card__code-line">
                  {colored(t)}
                  {'\n'}
                </span>
              ))}
            </code>
          </pre>
        </figure>
      )}
      {card.analogy && (
        <p className="ask-card__analogy">
          <strong>In real life:</strong> {card.analogy.charAt(0).toLowerCase() + card.analogy.slice(1)}
        </p>
      )}
      {card.seen && card.seen.length > 0 && (
        <p className="ask-card__seen">
          Seen in your program:{' '}
          {card.seen.map((n) => (
            <button key={n} type="button" className="ai-link ask-card__line" onClick={() => onPickLine(n)}>
              line {n}
            </button>
          ))}
        </p>
      )}
      {card.suggest && card.suggest.length > 0 && (
        <div className="ask-card__suggest" role="group" aria-label="Did you mean">
          {card.suggest.map((id) => (
            <button key={id} type="button" className="ai-btn ai-btn--small" onClick={() => onConcept(id)}>
              {conceptById(id)?.title ?? id}
            </button>
          ))}
        </div>
      )}
      {card.setup &&
        (phone ? (
          <p className="ask-card__note">{AI_PHONE_NOTE}</p>
        ) : (
          <button type="button" className="ai-link" onClick={onSetup}>
            Set up AI explanations
          </button>
        ))}
    </li>
  );
}
