// Screen 2: Step-through (spec section 3), and its phone layout, Screen 4
// (spec section 5), below 900 px wide. Reads only the Trace JSON.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { ShareButton } from '../../components/ShareButton';
import { MaximizeIcon, MinimizeIcon } from '../../components/PanelIcons';
import { usePanelMode } from '../../hooks/usePanelMode';
import { useMoreRight } from '../../hooks/useMoreRight';
import { usePlayback } from '../../hooks/usePlayback';
import { useBeginnerMode } from '../../hooks/useBeginnerMode';
import { useQuizMode } from '../../hooks/useQuizMode';
import { questionFor, type Question } from '../../quiz/questions';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import type { Trace, TraceFrame } from '../../trace/types';
import { shareUrl, type SharedRun } from '../../share/shareLink';
import { rawErrorText } from '../../trace/explain';
import { ListPanel, LoopVarCards, passStarts } from './ListPanel';
import { isHandWritten } from '../../trace/getTrace';
import { AiPanel, AI_PHONE_NOTE, useAi } from './AiPanel';
import { AskAI, type AskRequest } from '../../components/AskAI';
import { EditorToast, EditorToolbar, useEditorTools } from '../../components/EditorToolbar';
import { copyText } from '../../code/files';
import { stepFactsOf } from '../../ai/facts';
import { factsText } from '../../ai/prompt';
import './StepScreen.css';

interface Props {
  trace: Trace;
  title: string;
  onNewCode: () => void;
  /** What a share link needs to run the program again (the step is added when it is made). */
  share: Omit<SharedRun, 'step'>;
  /** The step to open at, from 0 (a share link's step). */
  startIndex?: number;
  /** Ask about this: "Load into StepViz" for a program the AI wrote (back to Home with it in the editor). */
  onLoadCode?: (code: string, language: Trace['language']) => void;
}

/**
 * The variables line of a frame: "n = 1 → 1 × 1 = 1".
 * The compact phone frame leaves out function values, as in the Screen 4
 * screenshot ("Global · result = ?").
 */
export function frameVarsText(frame: TraceFrame, compact = false): string {
  const vars = Object.entries(frame.vars)
    .filter(([, v]) => !(compact && v === 'function'))
    .map(([k, v]) => `${k} = ${v}`)
    .join(', ');
  if (!frame.returns) return vars;
  return vars ? `${vars} → ${frame.returns}` : frame.returns;
}

const LANGUAGE_LABELS: Record<Trace['language'], string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
};

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/** Controls where Space has its own meaning (press the button, open the select, pick a code line…). */
function isControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return isTyping(target) || target.closest('button, a[href], [role="button"], [role="option"]') !== null;
}

export function StepScreen({ trace, title, onNewCode, share, startIndex = 0, onLoadCode }: Props) {
  const total = trace.steps.length;
  const pb = usePlayback(total, startIndex);
  const [beginner, toggleBeginner] = useBeginnerMode();
  const [quizOn, toggleQuiz] = useQuizMode();
  // The code panel: full width (call stack / list hidden; explanation and controls stay) or just its
  // header bar (more room for the call stack / list). Remembered on this device.
  const panel = usePanelMode('step');
  // Quiz: the question waiting for an answer (for the step it was asked on), the feedback shown on
  // the step after it, and this run's score (never stored).
  const [asking, setAsking] = useState<{ index: number; q: Question } | null>(null);
  const [feedback, setFeedback] = useState<{ index: number; right: boolean; text: string } | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0 });
  const phone = useMediaQuery(PHONE_QUERY);
  const [menuOpen, setMenuOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const quizRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLOListElement>(null);
  // Long lines scroll sideways; a fade at the right edge while there is more.
  const codeLinesRef = useRef<HTMLDivElement>(null);
  const moreRight = useMoreRight(codeLinesRef, [trace, panel.mode]);
  // Ask about this (owner, 2026-12-06): the line picked in the code (1-based), kept while stepping, cleared on
  // Restart and for a new program; and the line that has keyboard focus in the code list.
  const [selected, setSelected] = useState<number | null>(null);
  const [focusLine, setFocusLine] = useState(1);
  const [askRequest, setAskRequest] = useState<AskRequest | null>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    setSelected(null);
    setFocusLine(1);
  }, [trace]);

  const step = trace.steps[pb.index];
  const listView = trace.listView;
  const nextPass = passStarts(trace).find((k) => k > pb.index);
  const lines = trace.source.split('\n');
  // Syntax colors, worked out once per program (the same colors as the editor).
  const tokens = useMemo(() => highlightLines(trace.source, trace.language), [trace.source, trace.language]);
  const output = step.output.replace(/\n$/, '');
  const errorText = step.error ? rawErrorText(step.error) : '';
  // Save and Copy for the program shown (the same tools as the editors); Ctrl/Cmd+S saves it too.
  const codePanelRef = useRef<HTMLElement>(null);
  const codeTools = useEditorTools({ getCode: () => trace.source, language: trace.language, anchor: codePanelRef, saveShortcut: true });
  // AI (desktop only, opt-in): live traces, not the hand-written examples or a crash step. An AI explanation
  // replaces the built-in text once it has passed the accuracy guard.
  const ai = useAi();
  const aiOn = !phone && !isHandWritten(trace);
  const aiEligible = (k: number) => aiOn && !trace.steps[k].error;
  // (only while AI is on and connected: turning it off brings the built-in text straight back)
  const aiText = aiOn && ai.status.kind === 'ready' ? ai.explanationFor(trace, pb.index) : undefined;
  const aiDone = aiText?.state === 'done' ? aiText : null;
  const whatText = aiDone ? aiDone.what : step.explain.what;
  // With a validated AI explanation, In real life is a rule-chosen analogy or nothing (never AI-written text).
  const lifeText = aiDone ? (aiDone.life ?? '') : step.explain.life;
  const showLife = beginner && lifeText !== '';
  const stepLabel = `Step ${pb.index + 1} of ${total}`;
  const kickerLabel = step.explain.label ?? stepLabel;
  const progress = total > 0 ? ((pb.index + 1) / total) * 100 : 0;
  const question = quizOn && asking?.index === pb.index ? asking.q : null;
  const feedbackNow = quizOn && feedback?.index === pb.index ? feedback : null;

  /** Next step: in Quiz mode, ask about the next step first. */
  const forward = () => {
    if (question) return;
    if (quizOn && !pb.isLast) {
      const q = questionFor(trace, pb.index);
      if (q) {
        pb.pause();
        setAsking({ index: pb.index, q });
        return;
      }
    }
    pb.next();
  };

  const answer = (given: string | number) => {
    if (!question) return;
    const right = given === question.answer;
    const text =
      question.kind === 'line'
        ? right
          ? `Right! Line ${question.answer} runs next.`
          : `Not quite: line ${question.answer} runs next (you picked line ${given}).`
        : right
          ? `Right! ${question.name} becomes ${question.answer}.`
          : `Not quite: ${question.name} becomes ${question.answer} (you picked ${given}).`;
    setScore((s) => ({ right: s.right + (right ? 1 : 0), asked: s.asked + 1 }));
    setFeedback({ index: pb.index + 1, right, text });
    setAsking(null);
    pb.goTo(pb.index + 1);
  };

  // A new question on a phone: bring its card into view (the controls bar covers the bottom).
  useEffect(() => {
    if (question && phone) quizRef.current?.scrollIntoView({ block: 'center' });
  }, [question, phone]);

  // "Which line runs next?" needs the lines: a minimized code panel opens again.
  useEffect(() => {
    if (question?.kind === 'line' && panel.mode === 'min') panel.setMode('normal');
  }, [question, panel]);

  // Play in Quiz mode stops at the next question.
  useEffect(() => {
    if (!quizOn || !pb.playing || pb.isLast) return;
    const q = questionFor(trace, pb.index);
    if (q) {
      pb.pause();
      setAsking({ index: pb.index, q });
    }
  }, [quizOn, pb, trace]);

  // A call stack taller than its card scrolls; keep the newest frame (drawn on top) in view.
  useEffect(() => {
    const el = stackRef.current;
    if (el && el.scrollHeight > el.clientHeight) el.scrollTop = -el.scrollHeight;
  }, [pb.index]);

  // Move focus to the title when the screen opens (screen reader context).
  useEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // Keyboard: Left/Right arrows step, Space toggles play and pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        forward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        pb.back();
      } else if (e.key === ' ' || e.code === 'Space') {
        // On a focused button, link, select or text field, Space works as normal.
        if (isControl(e.target)) return;
        e.preventDefault();
        if (!e.repeat) pb.togglePlay();
      } else if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Menu: close on a click outside it, and when the layout changes.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menuOpen]);
  useEffect(() => {
    setMenuOpen(false);
  }, [phone]);

  /** Pick a line (or drop it when it is picked already). */
  const toggleLine = (line: number) => {
    setFocusLine(line);
    setSelected((cur) => (cur === line ? null : line));
  };
  const restart = () => {
    pb.restart();
    setSelected(null);
  };
  /** The code list's keys: Up / Down / Home / End move between lines, Enter or Space picks one. */
  const onLinesKey = (e: React.KeyboardEvent) => {
    const move = (line: number) => {
      e.preventDefault();
      const to = Math.max(1, Math.min(lines.length, line));
      setFocusLine(to);
      lineRefs.current[to - 1]?.focus();
    };
    if (e.key === 'ArrowDown') move(focusLine + 1);
    else if (e.key === 'ArrowUp') move(focusLine - 1);
    else if (e.key === 'Home') move(1);
    else if (e.key === 'End') move(lines.length);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleLine(focusLine);
    }
  };
  const picking = question?.kind === 'line';
  /** Ask about a line (the Ask panel answers it). */
  const askLine = (line: number, mode: AskRequest['mode']) => {
    setAskRequest((r) => ({ line, mode, n: (r?.n ?? 0) + 1 }));
  };
  /** "Seen in your program: line 12": pick that line and bring it into view. */
  const pickLine = (line: number) => {
    setSelected(line);
    setFocusLine(line);
    lineRefs.current[line - 1]?.scrollIntoView({ block: 'nearest' });
  };

  const skipButton = listView && (
    <button
      type="button"
      className="ctrl-btn ctrl-btn--skip"
      onClick={() => nextPass !== undefined && pb.goTo(nextPass)}
      disabled={nextPass === undefined}
    >
      Skip to next pass
    </button>
  );

  // With AI on and connected, explain the step being viewed (and prepare the next ones).
  useEffect(() => {
    if (aiOn) ai.request(trace, pb.index, aiEligible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai, aiOn, trace, pb.index, ai.status.kind]);

  const beginnerButton = (
    <button type="button" className="outline-btn" aria-pressed={beginner} onClick={toggleBeginner}>
      {beginner ? 'Beginner mode: on' : 'Beginner mode: off'}
    </button>
  );
  const quizButton = (
    <button type="button" className="outline-btn" aria-pressed={quizOn} onClick={toggleQuiz}>
      {quizOn ? 'Quiz mode: on' : 'Quiz mode: off'}
    </button>
  );
  const makeShareUrl = () => shareUrl({ ...share, step: pb.index + 1 });
  const shareProps = { makeUrl: makeShareUrl, shareTitle: title, useShareMenu: phone };

  const badge = (
    <span className="step-badge">{LANGUAGE_LABELS[trace.language]} · exact trace</span>
  );

  return (
    <div className="step-screen">
      <header className="step-topbar">
        <div className="step-topbar__left">
          <button
            type="button"
            className="step-topbar__back"
            onClick={onNewCode}
            aria-label={phone ? 'Edit code' : undefined}
          >
            <Icon name="arrow-left" size={phone ? 22 : 18} />
            {!phone && <span>Edit code</span>}
          </button>
          <h1 className="step-topbar__title" ref={titleRef} tabIndex={-1}>
            {title}
          </h1>
          {!phone && badge}
        </div>
        <div className="step-topbar__right">
          {phone ? (
            <>
              <ShareButton {...shareProps} className="icon-btn" aria-label="Share link" align="end">
                <Icon name="share" size={22} />
              </ShareButton>
              <div className="topbar-menu" ref={menuRef}>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Menu"
                  aria-expanded={menuOpen}
                  aria-controls="step-menu"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <Icon name="more" size={22} />
                </button>
                {menuOpen && (
                  <div className="topbar-menu__panel" id="step-menu">
                    {badge}
                    {listView && <p className="topbar-menu__note">{listView.note ?? 'Loops view'}</p>}
                    {beginnerButton}
                    {quizButton}
                    {!isHandWritten(trace) && <p className="topbar-menu__note">{AI_PHONE_NOTE}</p>}
                  </div>
                )}
              </div>
            </>
          ) : listView ? (
            <>
              <p className="step-topbar__note">{listView.note ?? 'Loops view'}</p>
              <ShareButton {...shareProps} className="outline-btn">Share link</ShareButton>
              <div className="topbar-menu" ref={menuRef}>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Menu"
                  aria-expanded={menuOpen}
                  aria-controls="step-menu"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <Icon name="more" size={22} />
                </button>
                {menuOpen && (
                  <div className="topbar-menu__panel" id="step-menu">
                    {beginnerButton}
                    {quizButton}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <ShareButton {...shareProps} className="outline-btn">Share link</ShareButton>
              {quizButton}
              {beginnerButton}
            </>
          )}
        </div>
      </header>

      <main className="step-main">
        <div className={`step-grid${listView ? ' step-grid--list' : ''} step-grid--${panel.mode}`}>
          <section ref={codePanelRef} className={`code-panel code-area code-panel--${panel.mode}`} aria-labelledby="code-heading" data-editor-card>
            <div className="code-panel__bar">
              <h2 id="code-heading" className={phone ? 'visually-hidden' : 'code-panel__heading'}>
                Code
              </h2>
              {/* Save and Copy (the shared editor tools; no Open or Reset: they would not fit a finished run), the
                  theme, and on phones full screen (the spec's Screen 4 shows no CODE heading), then minimize. */}
              <EditorToolbar className="code-panel__icons" label="Code: tools" actions={['save', 'copy', 'theme']} tools={codeTools} tip="below">
                {phone && <MaximizeIcon max={panel.mode === 'max'} onToggle={panel.toggleMax} className="panel-icon--on-code" tip="below" />}
                <MinimizeIcon min={panel.mode === 'min'} onToggle={panel.toggleMin} className="panel-icon--on-code" />
              </EditorToolbar>
            </div>
            <div className="code-panel__body">
            <div className={`code-scroll${moreRight ? ' code-scroll--more' : ''}`}>
            <div
              ref={codeLinesRef}
              className={`code-lines${picking ? ' code-lines--pick' : ''}`}
              style={{ ['--active-index' as string]: step.line - 1 }}
            >
              {/* Long lines scroll sideways: the highlight spans the widest line, numbers stay put. */}
              <div className="code-lines__inner">
              <div className="code-lines__highlight" aria-hidden="true" />
              <ol
                className="code-lines__list"
                {...(picking
                  ? {}
                  : { role: 'listbox', 'aria-label': 'Code lines: pick one to ask about it', onKeyDown: onLinesKey })}
              >
                {lines.map((text, i) => (
                  <li
                    key={i}
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                    className={`code-line${i === step.line - 1 ? ' code-line--active' : ''}${!picking && selected === i + 1 ? ' code-line--selected' : ''}`}
                    aria-current={i === step.line - 1 ? 'step' : undefined}
                    data-line={i + 1}
                    {...(picking
                      ? {}
                      : {
                          role: 'option',
                          'aria-selected': selected === i + 1,
                          tabIndex: focusLine === i + 1 ? 0 : -1,
                          onClick: () => {
                            // (dragging to copy code does not pick the line)
                            if (window.getSelection()?.toString()) return;
                            toggleLine(i + 1);
                          },
                        })}
                  >
                    {picking ? (
                      <button type="button" className="code-line__pick" onClick={() => answer(i + 1)} aria-label={`Line ${i + 1}: ${text.trim() || 'blank'}`}>
                        <span className="code-line__num">{i + 1}</span>
                        <span className="code-line__text">{colored(tokens[i])}</span>
                      </button>
                    ) : (
                      <>
                        <span className="code-line__num">{i + 1}</span>
                        <span className="code-line__text">{colored(tokens[i])}</span>
                        {selected === i + 1 && <span className="visually-hidden"> (Selected)</span>}
                      </>
                    )}
                  </li>
                ))}
              </ol>
              </div>
            </div>
            {selected !== null && !picking && !phone && (
              <button
                type="button"
                className="line-chip"
                style={{ ['--chip-index' as string]: selected - 1 }}
                aria-label={`Explain this line (line ${selected})`}
                onClick={() => askLine(selected, 'explain')}
              >
                Explain this line
              </button>
            )}
            </div>
            {listView && <LoopVarCards view={listView} step={step} />}
            {/* On phone and in the loops view the output box appears once something is printed. */}
            {((!phone && !listView) || output !== '' || errorText !== '') && (
              <div className="output-box">
                <div className="output-box__head">
                  <h3 className="output-box__label">Output</h3>
                  {(output !== '' || errorText !== '') && <OutputCopy text={[output, errorText].filter(Boolean).join('\n')} />}
                </div>
                <pre className="output-box__text" data-testid="output">
                  {output}
                </pre>
                {errorText && (
                  <pre className="output-box__text output-box__error" data-testid="output-error">
                    {errorText}
                  </pre>
                )}
              </div>
            )}
            </div>
            {!phone && panel.mode !== 'min' && (
              <div className="code-panel__corner">
                <MaximizeIcon max={panel.mode === 'max'} onToggle={panel.toggleMax} className="panel-icon--on-code" />
              </div>
            )}
            <EditorToast tools={codeTools} />
          </section>

          {listView ? (
            <div className="list-column">
              <ListPanel trace={trace} index={pb.index} maxBar={phone ? 120 : 200} />
              {phone && skipButton}
            </div>
          ) : (
          <section className="stack-card" aria-labelledby="stack-title">
            <div className="stack-card__head">
              <h2 id="stack-title" className="stack-card__title">
                Call stack
              </h2>
              <p className="stack-card__hint">
                {phone ? 'newest on top' : 'Newest call sits on top, like a stack of plates'}
              </p>
            </div>
            <ol className="stack" aria-label="Frames, newest last" ref={stackRef}>
              {step.frames.map((frame, i) => {
                const vars = frameVarsText(frame, phone);
                return (
                  <li key={`${i}:${frame.name}`} className={`frame frame--${frame.status}`} data-testid="frame">
                    <div className="frame__body">
                      <span className="frame__name">{frame.name}</span>
                      {phone ? (
                        vars && <span className="frame__vars"> · {vars}</span>
                      ) : (
                        <span className="frame__vars">{vars || ' '}</span>
                      )}
                    </div>
                    <span className="frame__status">{frame.status}</span>
                  </li>
                );
              })}
            </ol>
          </section>
          )}
        </div>

        <section className={`explain-card${showLife ? '' : ' explain-card--single'}`} aria-live="polite">
          <div>
            <p className="explain-card__kicker">
              {phone ? kickerLabel : `What is happening · ${kickerLabel}`}
              {aiDone && <span className="ai-tag">AI-explained (beta)</span>}
            </p>
            <p className="explain-card__what">{whatText}</p>
          </div>
          {showLife &&
            (phone ? (
              <p className="life-box life-box__text">
                <strong>In real life:</strong> {lowerFirst(lifeText)}
              </p>
            ) : (
              <div className="life-box">
                <p className="life-box__kicker">In real life</p>
                <p className="life-box__text">{lifeText}</p>
              </div>
            ))}
        </section>
        {aiOn && (
          <AiPanel
            eligible={aiEligible(pb.index)}
            explanation={aiText}
            facts={ai.status.kind === 'ready' && aiEligible(pb.index) ? factsText(stepFactsOf(trace, pb.index)) : null}
          />
        )}

        {(question || feedbackNow) && (
          <section className="quiz-card" ref={quizRef} aria-label="Predict the next step" aria-live="polite">
            <p className="quiz-card__kicker">
              Predict the next step
              {score.asked > 0 && <span className="quiz-card__score"> · {score.right} of {score.asked} right</span>}
            </p>
            {question?.kind === 'line' && <p className="quiz-card__question">Which line runs next? Tap it in the code.</p>}
            {question?.kind === 'value' && (
              <>
                <p className="quiz-card__question">What will {question.name} be?</p>
                <div className="quiz-card__choices" role="group" aria-label={`Choices for ${question.name}`}>
                  {question.choices.map((c) => (
                    <button key={c} type="button" className="quiz-choice" onClick={() => answer(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </>
            )}
            {!question && feedbackNow && (
              <p className={`quiz-card__feedback quiz-card__feedback--${feedbackNow.right ? 'right' : 'wrong'}`}>{feedbackNow.text}</p>
            )}
          </section>
        )}

        <section className="controls-card" aria-label="Controls">
          <div
            className="progress"
            role="progressbar"
            aria-label="Progress"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={pb.index + 1}
            aria-valuetext={stepLabel}
          >
            <div className="progress__fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="controls">
            {!phone && (
              <button type="button" className="ctrl-btn ctrl-btn--restart" onClick={restart}>
                Restart
              </button>
            )}
            <button type="button" className="ctrl-btn ctrl-btn--back" onClick={pb.back} disabled={pb.isFirst}>
              Back
            </button>
            <button type="button" className="ctrl-btn ctrl-btn--play" onClick={pb.togglePlay} disabled={question !== null}>
              {pb.playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" className="ctrl-btn ctrl-btn--next" onClick={forward} disabled={pb.isLast || question !== null}>
              Next step
            </button>
            {!phone && skipButton}
            {!phone && (
              <button type="button" className="speed-btn" onClick={pb.cycleSpeed}>
                Speed {pb.speed}×
              </button>
            )}
          </div>
        </section>

        {/* Below the controls (owner, 2026-12-07): the sticky controls bar can never cover its question box or
            answers, at any window height. One conversation with Home (it carries over from and back to Home). */}
        <AskAI
          chatKey="main"
          code={trace.source}
          language={trace.language}
          output={output}
          error={errorText}
          run={{ trace, index: pb.index, selected: picking ? null : selected, request: askRequest, onPickLine: pickLine }}
          onLoadCode={onLoadCode}
          phone={phone}
        />
      </main>
    </div>
  );
}

/** Copy beside "Output": what was printed so far (and the error); "Copied ✓" for 2 seconds. */
function OutputCopy({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className="output-box__copy"
      aria-label={state === 'idle' ? 'Copy output' : undefined}
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? 'copied' : 'failed');
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState('idle'), 2000);
      }}
    >
      {state === 'copied' ? 'Copied ✓' : state === 'failed' ? "Couldn't copy" : 'Copy'}
    </button>
  );
}
