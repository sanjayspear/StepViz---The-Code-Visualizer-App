// Screen 1: Home (spec section 2).
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { SiteHeader, takeExamplesRequest } from '../../components/SiteHeader';
import { DEFAULT_PROGRAMS, EXAMPLES, exampleForSource, sourceOf, type CodeLanguage } from '../../examples';
import { CodeEditor } from './CodeEditor';
import { RunButton } from '../../components/RunButton';
import { RunOutput } from '../../components/RunOutput';
import type { RunView } from '../../hooks/useRun';
import { MaximizeIcon, MinimizeIcon } from '../../components/PanelIcons';
import { usePanelMode } from '../../hooks/usePanelMode';
import { EditorDialog } from '../../components/EditorDialog';
import { REPLACE_TITLE } from './CodeEditor';
import { AskAI } from '../../components/AskAI';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import './Home.css';

export type Language = CodeLanguage;

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  // Every language here has an exact trace.
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
];

const FEATURES: { icon: IconName; tone: 'yellow' | 'green' | 'accent'; title: string; text: string }[] = [
  {
    icon: 'lines',
    tone: 'yellow',
    title: 'The running line, highlighted',
    text: 'A marker walks through your code exactly like the computer does.',
  },
  {
    icon: 'boxes',
    tone: 'green',
    title: 'Variables and calls as boxes',
    text: 'Watch values change, arrays swap, and function calls stack up and unwind.',
  },
  {
    icon: 'message',
    tone: 'accent',
    title: 'Explained like you are new',
    text: 'Each step has a plain-English reason and an everyday real-life comparison.',
  },
];

interface Props {
  code: string;
  onCodeChange: (code: string) => void;
  language: Language;
  /**
   * 'program': load that language's default program (or the same example, when the code is an
   * unchanged example); 'keep': switch the language and keep the student's code.
   */
  onLanguageChange: (language: Language, code: 'program' | 'keep') => void;
  /** Reset: clear the output, messages and input that belonged to the old code. */
  onReset?: () => void;
  /** Open a file: its text, and its language when the extension names one. */
  onOpenFile?: (text: string, language: Language | null) => void;
  /** Ask's "Load into StepViz": a program the AI wrote, into the editor */
  onLoadCode?: (code: string, language: Language) => void;
  onVisualize: () => void;
  /** True while the code is being checked or run. */
  busy?: boolean;
  /** True while waiting for Pyodide to finish loading. */
  loadingPython?: boolean;
  /** A friendly message under the editor (syntax error, step/time cap, crash). */
  error?: string | null;
  /** Number of input() calls, once the code was checked and needs input. */
  inputCalls?: number | null;
  inputText?: string;
  onInputChange?: (text: string) => void;
  /** Run (output only): start, stop, the panel's state and Clear. */
  onRun?: () => void;
  onStopRun?: () => void;
  runView?: RunView | null;
  onClearRun?: () => void;
}

export function Home({
  code,
  onCodeChange,
  language,
  onLanguageChange,
  onVisualize,
  busy = false,
  loadingPython = false,
  error,
  inputCalls = null,
  inputText = '',
  onInputChange,
  onRun,
  onStopRun,
  runView = null,
  onClearRun,
  onReset,
  onOpenFile,
  onLoadCode,
}: Props) {
  const phone = useMediaQuery(PHONE_QUERY);
  // What Ask sends with each question besides the code: the latest Run output or error, or Home's message.
  const done = runView?.state === 'done' ? runView.outcome : null;
  const askOutput = done?.output ?? '';
  const runError = done && 'error' in done ? done.error : undefined;
  const askError = runError
    ? `${runError.line ? `Line ${runError.line}: ` : ''}${runError.type ? `${runError.type}: ` : ''}${runError.message}`
    : done?.status === 'timeout'
      ? 'It ran for more than 5 seconds and was stopped.'
      : (error ?? '');
  const chipsRef = useRef<HTMLDivElement>(null);
  // The editor card: full screen (over the page) or just its header bar; remembered on this device.
  const panel = usePanelMode('home', { overlay: true });
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // When the input box first appears, put the cursor in it.
  const showInput = inputCalls !== null && inputCalls > 0;
  useEffect(() => {
    if (showInput) inputRef.current?.focus();
  }, [showInput]);
  const codeLanguage: CodeLanguage = language;
  const selectedExample = exampleForSource(code);
  const selected = selectedExample && sourceOf(selectedExample, codeLanguage) === code ? selectedExample.id : undefined;

  // Switching language loads that language's program; with the student's own code in the editor, it
  // asks first (owner, 2026-12-07: pasting Java and then choosing Java must not lose the code).
  const [pendingLanguage, setPendingLanguage] = useState<Language | null>(null);
  const ownCode = code.trim() !== '' && !exampleForSource(code);
  const chooseLanguage = (next: Language) => {
    if (next === language) return;
    if (ownCode) setPendingLanguage(next);
    else onLanguageChange(next, 'program');
  };

  const isEmpty = code.trim() === '';
  // All languages in the list have an exact trace. (Kept for languages added later.)
  const comingSoon = !LANGUAGES.some((l) => l.value === language);
  const disabled = isEmpty || comingSoon || busy;

  let helper: string | null = null;
  if (comingSoon) helper = 'Coming soon';
  else if (isEmpty) helper = 'Paste some code first';

  const scrollToExamples = () => {
    const el = chipsRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    el.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  };

  // Opened from the Examples link on another page: go to the example chips once.
  useEffect(() => {
    if (takeExamplesRequest()) scrollToExamples();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="home">
      <SiteHeader current="home" onExamples={scrollToExamples} />

      <main className="home-main">
        <section className="home-hero">
          <h1 className="home-hero__title">Paste any code. Watch it run, one step at a time.</h1>
          <p className="home-hero__sub">
            See every line light up, every variable change, and every function call stack up, with a plain-English
            reason for each step.
          </p>
        </section>

        <div className="home-grid">
          <section className={`editor-card editor-card--${panel.mode}`} aria-labelledby="your-code-label" data-editor-card>
            <div className="editor-card__head">
              <h2 id="your-code-label" className="editor-card__label">
                Your code
              </h2>
              <label className="editor-card__lang">
                <span>Language</span>
                <span className="select-wrap">
                  <select value={language} onChange={(e) => chooseLanguage(e.target.value as Language)}>
                    {LANGUAGES.map((l) => (
                      <option key={l.value} value={l.value}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron-down" size={14} className="select-wrap__chevron" />
                </span>
              </label>
              <MinimizeIcon min={panel.mode === 'min'} onToggle={panel.toggleMin} className="editor-card__min" />
            </div>

            <CodeEditor
              value={code}
              onChange={onCodeChange}
              language={codeLanguage}
              ariaLabel="Your code"
              ariaDescribedBy={helper || error ? 'editor-message' : undefined}
              onRun={onRun && !disabled ? onRun : undefined}
              resetTo={DEFAULT_PROGRAMS[codeLanguage]}
              onReset={onReset}
              onLanguageRestore={(l) => onLanguageChange(l, 'keep')}
              onOpenFile={onOpenFile ? (text, l) => onOpenFile(text, l) : undefined}
            >
              <MaximizeIcon max={panel.mode === 'max'} onToggle={panel.toggleMax} className="panel-icon--on-code" />
            </CodeEditor>

            {runView && <RunOutput view={runView} onClear={() => onClearRun?.()} inputHint="Your program reads input: type it in the box below, then press Run again." />}

            {showInput && (
              <div className="input-box">
                <label htmlFor="program-input" className="input-box__label">
                  {codeLanguage === 'python'
                    ? 'Your program asks for input. Type one line per input() call.'
                    : 'Your program reads input. Type your input here, one value per line or separated by spaces.'}
                </label>
                <textarea
                  id="program-input"
                  ref={inputRef}
                  className="input-box__field"
                  rows={Math.min(Math.max(inputCalls ?? 1, 2), 6)}
                  value={inputText}
                  onChange={(e) => onInputChange?.(e.target.value)}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                />
              </div>
            )}

            <div id="editor-message" aria-live="polite">
              {error && !comingSoon ? (
                <p className="editor-card__error">{error}</p>
              ) : helper ? (
                <p className="editor-card__helper">{helper}</p>
              ) : null}
            </div>

            <div className="examples" ref={chipsRef} id="examples">
              <span className="examples__label" id="examples-label">
                Try an example
              </span>
              <div className="examples__chips" role="group" aria-labelledby="examples-label">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    className="chip"
                    aria-pressed={selected === ex.id}
                    onClick={() => onCodeChange(sourceOf(ex, codeLanguage))}
                  >
                    {ex.chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="home-actions">
              <button type="button" className="visualize-btn" disabled={disabled || runView?.state === 'running'} onClick={onVisualize}>
                {loadingPython ? 'Loading Python…' : 'Visualize my code'}
                {!loadingPython && <Icon name="arrow-right" size={20} />}
              </button>
              {onRun && <RunButton running={runView?.state === 'running'} disabled={disabled} onRun={onRun} onStop={() => onStopRun?.()} />}
            </div>
          </section>

          <EditorDialog
            open={pendingLanguage !== null}
            title={REPLACE_TITLE}
            text={pendingLanguage ? `Your code stays if you keep it; the language becomes ${LANGUAGES.find((l) => l.value === pendingLanguage)?.label}.` : undefined}
            confirmLabel="Replace"
            cancelLabel="Keep my code"
            onConfirm={() => {
              if (pendingLanguage) onLanguageChange(pendingLanguage, 'program');
              setPendingLanguage(null);
            }}
            onCancel={() => {
              if (pendingLanguage) onLanguageChange(pendingLanguage, 'keep');
              setPendingLanguage(null);
            }}
          />

          {/* Beside the editor on wide screens, sticky so the chat and the code stay on screen together; under it on
              narrow ones, folded. It never covers or locks the editor. */}
          <div className="home-side">
          <AskAI chatKey="main" code={code} language={codeLanguage} output={askOutput} error={askError} onLoadCode={onLoadCode} phone={phone} layout="side" />
          <aside className="features" aria-labelledby="features-title">
            <h2 id="features-title" className="features__title">
              What you will see
            </h2>
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <span className={`feature-card__icon feature-card__icon--${f.tone}`}>
                  <Icon name={f.icon} size={22} />
                </span>
                <div>
                  <h3 className="feature-card__title">{f.title}</h3>
                  <p className="feature-card__text">{f.text}</p>
                </div>
              </div>
            ))}
          </aside>
          </div>
        </div>

        <section className="lang-strip" aria-label="Language support">
          <span className="lang-strip__label">Language support</span>
          <span className="pill pill--green">Python · exact trace</span>
          <span className="pill pill--green">JavaScript · exact trace</span>
          <span className="pill pill--green">TypeScript · exact trace</span>
          <span className="pill pill--green">Java · exact trace</span>
          <span className="pill pill--green">C++ · exact trace</span>
          <span className="pill pill--green">C · exact trace</span>
        </section>

      </main>
    </div>
  );
}
