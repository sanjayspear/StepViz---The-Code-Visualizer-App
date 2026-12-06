// "Ask about this" (owner, 2026-12-06), under the explanation card: ask about the picked line or about any
// programming concept. Built-in answers come from the trace and the glossary and always work; with Ollama
// connected, an AI answer may replace one, but only after it passes the checks against the run.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { Trace } from '../../trace/types';
import { parseQuestion, type AskMode, type Intent } from '../../ask/intent';
import { builtInAnswer, conceptAnswer, MODE_QUESTION, type Answer } from '../../ask/answers';
import { conceptById } from '../../ask/glossary';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { AiGuide } from './AiGuide';
import { AI_PHONE_NOTE } from './AiPanel';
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

export function AskPanel({ trace, index, selected, request, onPickLine, phone }: Props) {
  const [cards, setCards] = useState<AskCard[]>([]);
  const [text, setText] = useState('');
  const [guide, setGuide] = useState(false);
  const [announce, setAnnounce] = useState('');
  const lineCount = trace.source.split('\n').length;
  const exampleLang = (l: string) => (l === 'python' ? 'python' : l === 'typescript' ? 'typescript' : 'javascript') as 'python' | 'javascript' | 'typescript';

  // a new program starts a new conversation
  useEffect(() => setCards([]), [trace]);

  const add = (question: string, intent: Intent) => {
    if (intent.kind === 'empty') return;
    const a = builtInAnswer(intent, trace, index, { aiReady: false });
    const plain = intent.kind === 'need-line' || intent.kind === 'bad-line' || intent.kind === 'suggest' || a.setup === true || a.sentences.length === 0;
    const card: AskCard = { ...a, id: nextId++, question, source: plain ? 'message' : 'builtin' };
    setCards((cs) => [card, ...cs].slice(0, MAX_CARDS));
    setAnnounce(`Answer: ${[card.title, ...card.sentences].filter(Boolean).join(' ')}`);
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

  return (
    <section className="ask-panel" aria-labelledby="ask-title">
      <h2 id="ask-title" className="ask-panel__title">
        Ask about this
      </h2>
      <p className="ask-panel__hint">{selected !== null ? `Line ${selected} is picked: ask about it, or about any concept.` : 'Click a line in the code to ask about it, or ask about any concept.'}</p>
      <form className="ask-panel__form" onSubmit={submit}>
        <label className="visually-hidden" htmlFor="ask-input">
          Your question
        </label>
        <input id="ask-input" className="ask-panel__input" type="text" value={text} maxLength={200} autoComplete="off" placeholder={ASK_PLACEHOLDER} onChange={(e) => setText(e.target.value)} />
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
            <button type="button" className="ai-link" onClick={() => setCards([])}>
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
    </section>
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
      {card.pending && <p className="ask-card__pending">Writing an AI version and checking it against your run…</p>}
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
