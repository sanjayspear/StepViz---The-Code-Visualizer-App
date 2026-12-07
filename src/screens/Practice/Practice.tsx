// The Practice section: practice home, a question list (one topic or all), a question.
// Every question is open at any time; ticks are manual and kept in this browser only.
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { SiteHeader } from '../../components/SiteHeader';
import {
  DIFFICULTIES,
  DIFFICULTY_LABEL,
  FILTER_LANGUAGES,
  NO_FILTERS,
  PRACTICE_LANGUAGES,
  QUESTIONS,
  TOPICS,
  TOTAL,
  listQuestions,
  questionById,
  searchNumber,
  topicById,
  type Difficulty,
  type ListChecks,
  type ListFilters,
  type Question,
} from '../../practice/data';
import { DAILY_GOAL, usePracticeProgress, type Progress } from '../../practice/progress';
import { BackupPanel } from './BackupPanel';
import { go, listHref, practiceHomeHref, questionHref, toggleDifficulty, type PracticeRoute } from '../../practice/route';
import type { CodeLanguage } from '../../examples';
import { contentFor } from '../../practice/content';
import { answerCode, answerFor, noteFor } from '../../practice/answers';
import type { WorkedAnswer } from '../../practice/answers/types';
import { pythonRunner } from '../../runner/pythonRunner';
import { checkJavaScript } from '../../runner/jsRunner';
import { checkTypeScript } from '../../runner/tsRunner';
import { checkJavaProgram } from '../../runner/javaRunner';
import { checkCppProgram } from '../../runner/cppRunner';
import type { CheckResult, CheckTestResult } from '../../runner/protocol';
import { CodeEditor } from '../Home/CodeEditor';
import { CodeThemeIcon, MaximizeIcon, MinimizeIcon } from '../../components/PanelIcons';
import { usePanelMode } from '../../hooks/usePanelMode';
import { useRun } from '../../hooks/useRun';
import { AskAI } from '../../components/AskAI';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { RunButton } from '../../components/RunButton';
import { RunOutput } from '../../components/RunOutput';
import './Practice.css';

/** Show a Python answer in the visualiser; gives back a message when it can't. */
export type Visualize = (source: string, language: CodeLanguage) => Promise<string | null>;

export function Practice({ route, onVisualize }: { route: PracticeRoute; onVisualize: Visualize }) {
  const progress = usePracticeProgress();
  // A new screen: start at the top, and move focus to its heading for keyboard and screen-reader users.
  const key = route.screen === 'question' ? `q${route.id}` : route.screen === 'list' ? `l${route.scope}` : 'home';
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.practice h1')?.focus({ preventScroll: true });
  }, [key]);

  return (
    <div className="practice">
      <SiteHeader current="practice" />
      <main className={`practice-main${route.screen === 'question' ? ' practice-main--question' : ''}`}>
        {route.screen === 'home' && <PracticeHome progress={progress} />}
        {route.screen === 'list' && <QuestionList scope={route.scope} filters={route.filters} progress={progress} />}
        {route.screen === 'question' && (
          <QuestionPage id={route.id} scope={route.scope} filters={route.filters} startLanguage={route.language} progress={progress} onVisualize={onVisualize} />
        )}
      </main>
    </div>
  );
}

// ---- pieces -------------------------------------------------------------------

/** What the list filters need to know about a question. */
const checksOf = (p: Progress): ListChecks => ({
  isSolved: p.isSolved,
  isBookmarked: p.isBookmarked,
  hasLanguage: (id, lang) => contentFor(id, lang) !== undefined,
});

function Star({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.8l-5.4 3 1.2-6.1-4.5-4.2 6.1-.7z"
        fill={on ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The star at the end of a question row: bookmark it (kept in this browser). */
function BookmarkButton({ id, progress }: { id: number; progress: Progress }) {
  const on = progress.isBookmarked(id);
  return (
    <button
      type="button"
      className={`practice-star${on ? ' practice-star--on' : ''}`}
      aria-label={on ? `Remove bookmark Q${id}` : `Bookmark Q${id}`}
      title={on ? 'Remove bookmark' : 'Bookmark'}
      onClick={() => progress.setBookmarked(id, !on)}
    >
      <Star on={on} />
    </button>
  );
}

function DifficultyPill({ d }: { d: Difficulty }) {
  return <span className={`practice-pill practice-pill--${d}`}>{DIFFICULTY_LABEL[d]}</span>;
}

function Bar({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="practice-bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <div className="practice-bar__fill" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </div>
  );
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="practice-ring" aria-hidden="true">
      <svg viewBox="0 0 84 84" width="84" height="84">
        <circle cx="42" cy="42" r={r} className="practice-ring__track" />
        <circle cx="42" cy="42" r={r} className="practice-ring__fill" strokeDasharray={`${(done / total) * c} ${c}`} transform="rotate(-90 42 42)" />
      </svg>
      <span className="practice-ring__number">{done}</span>
    </div>
  );
}

function todayText(n: number): string {
  if (n < DAILY_GOAL) return `Today: ${n} of ${DAILY_GOAL} questions done`;
  return n === DAILY_GOAL ? `Today: ${n} of ${DAILY_GOAL} questions done. Goal reached!` : `Today: ${n} questions done. Goal of ${DAILY_GOAL} reached!`;
}

/** Open a random unsolved question of a list; false when every one is solved. */
function surprise(questions: Question[], progress: Progress, scope: string, filters: ListFilters): boolean {
  const open = questions.filter((q) => !progress.isSolved(q.id));
  if (!open.length) return false;
  const pick = open[Math.floor(Math.random() * open.length)];
  go(questionHref(pick.id, scope, filters));
  return true;
}

function SurpriseButton({ questions, progress, scope, filters }: { questions: Question[]; progress: Progress; scope: string; filters: ListFilters }) {
  const [none, setNone] = useState(false);
  useEffect(() => setNone(false), [questions]);
  return (
    <div className="practice-surprise">
      <button type="button" className="practice-btn" onClick={() => setNone(!surprise(questions, progress, scope, filters))}>
        Surprise me
      </button>
      <span className="practice-surprise__note" aria-live="polite">
        {none ? 'Every question here is solved.' : ''}
      </span>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="practice-title" tabIndex={-1}>
      {children}
    </h1>
  );
}

// ---- screen 1: practice home -------------------------------------------------------------

const FIRST_TOPICS = 4;

function PracticeHome({ progress }: { progress: Progress }) {
  const [allTopics, setAllTopics] = useState(false);
  const [search, setSearch] = useState('');
  const shown = allTopics ? TOPICS : TOPICS.slice(0, FIRST_TOPICS);
  const solvedIn = (topic: string) => QUESTIONS.filter((q) => q.topic === topic && progress.isSolved(q.id)).length;

  return (
    <>
      <div className="practice-top">
        <section className="practice-card" aria-labelledby="practice-summary-title">
          <div className="practice-summary">
            <Ring done={progress.solvedCount} total={TOTAL} />
            <div>
              <Heading>
                <span id="practice-summary-title">
                  {progress.solvedCount} of {TOTAL} solved
                </span>
              </Heading>
              <p className="practice-muted">{todayText(progress.solvedToday)}</p>
            </div>
          </div>
          <BackupPanel progress={progress} />
        </section>
        <ContinueCard progress={progress} />
      </div>

      <section className="practice-card" aria-label="Find a question">
        <form
          className="practice-find"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const n = searchNumber(search);
            go(n !== null && questionById(n) ? questionHref(n) : listHref('all', { ...NO_FILTERS, q: search }));
          }}
        >
          <label className="visually-hidden" htmlFor="practice-home-search">
            Search by number or title
          </label>
          <input
            id="practice-home-search"
            className="practice-input"
            type="search"
            placeholder="Search by number or title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="practice-btn">
            Search
          </button>
        </form>
        <div className="practice-row">
          <a className="practice-link" href={listHref('all')}>
            All {TOTAL} questions
          </a>
          <SurpriseButton questions={QUESTIONS} progress={progress} scope="all" filters={NO_FILTERS} />
        </div>
      </section>

      <section aria-labelledby="practice-topics-title">
        <h2 id="practice-topics-title" className="practice-section-title">
          Topics
        </h2>
        <ul className="practice-topics">
          {shown.map((t) => {
            const total = t.last - t.first + 1;
            const done = solvedIn(t.id);
            return (
              <li key={t.id}>
                <a className="practice-topic" href={listHref(t.id)}>
                  <span className="practice-topic__name">{t.name}</span>
                  <span className="practice-muted">
                    {done} of {total}
                  </span>
                  <Bar done={done} total={total} label={`${t.name}: ${done} of ${total} solved`} />
                </a>
              </li>
            );
          })}
        </ul>
        <button type="button" className="practice-more" aria-expanded={allTopics} onClick={() => setAllTopics(!allTopics)}>
          {allTopics ? 'Show fewer topics' : `+ ${TOPICS.length - FIRST_TOPICS} more topics`}
        </button>
      </section>
    </>
  );
}

/** "Continue where you left off": the last question opened, in its last language. */
function ContinueCard({ progress }: { progress: Progress }) {
  const q = progress.last ? questionById(progress.last.id) : undefined;
  if (!q || !progress.last) {
    return (
      <section className="practice-card practice-continue practice-continue--empty" aria-labelledby="practice-continue-title">
        <h2 id="practice-continue-title" className="visually-hidden">
          Continue where you left off
        </h2>
        <p className="practice-muted">Pick a topic to start.</p>
      </section>
    );
  }
  const language = progress.last.language;
  const langName = PRACTICE_LANGUAGES.find((l) => l.value === language)!.label;
  return (
    <section className="practice-card practice-continue" aria-labelledby="practice-continue-title">
      <h2 id="practice-continue-title" className="visually-hidden">
        Continue where you left off
      </h2>
      <p className="practice-meta practice-continue__meta">
        {topicById(q.topic)!.name} · Q{q.id} · {DIFFICULTY_LABEL[q.difficulty]}
      </p>
      <p className="practice-continue__title">
        {q.title}
      </p>
      <p className="practice-muted">Last used language: {langName}</p>
      <a className="practice-btn practice-btn--primary practice-continue__resume" href={questionHref(q.id, 'all', NO_FILTERS, language)}>
        Resume Q{q.id} <Icon name="arrow-right" size={18} />
      </a>
    </section>
  );
}

// ---- screen 2: question list -------------------------------------------------------------------

function QuestionList({ scope, filters, progress }: { scope: string; filters: ListFilters; progress: Progress }) {
  const topic = scope === 'all' ? null : topicById(scope)!;
  const inScope = QUESTIONS.filter((q) => scope === 'all' || q.topic === scope);
  const done = inScope.filter((q) => progress.isSolved(q.id)).length;
  const shown = listQuestions(scope, filters, checksOf(progress));
  const filtered = filters.q.trim() !== '' || filters.diff.length > 0 || filters.hideSolved || filters.lang !== '' || filters.bookmarked;
  // Typing and filter changes update the address in place (Back leaves the list, not each letter).
  const update = (next: Partial<ListFilters>, nextScope = scope) => go(listHref(nextScope, { ...filters, ...next }), true);

  return (
    <>
      <a className="practice-back" href={practiceHomeHref()}>
        <Icon name="arrow-left" size={18} /> Practice
      </a>
      <section className="practice-card" aria-labelledby="practice-list-title">
        <Heading>
          <span id="practice-list-title">{topic ? topic.name : 'All questions'}</span>
        </Heading>
        <p className="practice-muted">
          {done} of {inScope.length} solved
        </p>
        <Bar done={done} total={inScope.length} label={`${done} of ${inScope.length} solved`} />

        <div className="practice-controls">
          <label className="visually-hidden" htmlFor="practice-search">
            Search by number or title
          </label>
          <input
            id="practice-search"
            className="practice-input"
            type="search"
            placeholder="Search by number or title"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
          />
          <label className="practice-select">
            <span className="visually-hidden">Topic</span>
            <span className="select-wrap">
              <select value={scope} onChange={(e) => update({}, e.target.value)}>
                <option value="all">All topics</option>
                {TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={14} className="select-wrap__chevron" />
            </span>
          </label>
          <label className="practice-select">
            <span className="visually-hidden">Language</span>
            <span className="select-wrap">
              <select value={filters.lang} onChange={(e) => update({ lang: e.target.value as ListFilters['lang'] })}>
                <option value="">Any language</option>
                {FILTER_LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={14} className="select-wrap__chevron" />
            </span>
          </label>
        </div>
        <div className="practice-controls">
          <div className="practice-chips" role="group" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => (
              <button key={d} type="button" className="chip" aria-pressed={filters.diff.includes(d)} onClick={() => update({ diff: toggleDifficulty(filters.diff, d) })}>
                {DIFFICULTY_LABEL[d]}
              </button>
            ))}
          </div>
          <label className="practice-check">
            <input type="checkbox" checked={filters.hideSolved} onChange={(e) => update({ hideSolved: e.target.checked })} />
            Hide solved
          </label>
          <label className="practice-check">
            <input type="checkbox" checked={filters.bookmarked} onChange={(e) => update({ bookmarked: e.target.checked })} />
            Bookmarked only
          </label>
          <SurpriseButton questions={shown} progress={progress} scope={scope} filters={filters} />
        </div>
        <p className="practice-muted practice-count" aria-live="polite">
          {filtered ? `Showing ${shown.length} of ${inScope.length} questions` : `${inScope.length} questions`}
        </p>
      </section>

      {shown.length === 0 ? (
        <div className="practice-card practice-empty">
          <p>No questions match.</p>
          <button type="button" className="practice-btn" onClick={() => update(NO_FILTERS)}>
            Clear the search and filters
          </button>
        </div>
      ) : (
        <ol className="practice-list">
          {shown.map((q) => (
            <li key={q.id} className="practice-item">
              <label className="practice-tick">
                <input type="checkbox" checked={progress.isSolved(q.id)} onChange={(e) => progress.setSolved(q.id, e.target.checked)} />
                <span className="visually-hidden">Mark Q{q.id} as solved</span>
              </label>
              <a className="practice-item__link" href={questionHref(q.id, scope, filters)}>
                <span className="practice-item__num">Q{q.id}</span>
                <span className="practice-item__title">
                  {q.title}
                  {progress.inProgress(q.id) && <span className="practice-item__progress"> In progress</span>}
                </span>
                <DifficultyPill d={q.difficulty} />
              </a>
              <BookmarkButton id={q.id} progress={progress} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

// ---- screen 3: one question ----------------------------------------------------------------------

// The student's answers, in memory only (never stored): kept while the app is open, so a trip
// to the visualiser and back does not lose them; gone when the page is closed or reloaded.
const answers = new Map<string, string>();

type Busy = null | 'tests' | 'visualize';

function QuestionPage({
  id,
  scope,
  filters,
  startLanguage,
  progress,
  onVisualize,
}: {
  id: number;
  scope: string;
  filters: ListFilters;
  /** from the address (Resume opens the last question in its last language) */
  startLanguage?: CodeLanguage;
  progress: Progress;
  onVisualize: Visualize;
}) {
  const [language, setLanguage] = useState<CodeLanguage>(startLanguage ?? 'python');
  const phone = useMediaQuery(PHONE_QUERY);
  useEffect(() => {
    if (startLanguage) setLanguage(startLanguage);
  }, [id, startLanguage]);
  const [showHint, setShowHint] = useState(false);
  // The answer editor: full screen (over the page) or just its header bar; remembered on this device.
  const panel = usePanelMode('practice', { overlay: true });
  const [showAnswer, setShowAnswer] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [promptOpen, setPromptOpen] = useState(false);
  const q = questionById(id);
  const content = q ? contentFor(q.id, language) : undefined;
  // The last question and its language (for "Continue where you left off"), and "In progress".
  const { markOpened } = progress;
  useEffect(() => {
    if (q) markOpened(q.id, language);
  }, [q, language, markOpened]);
  const key = `${id}:${language}`;
  const [code, setCode] = useState(() => answers.get(key) ?? content?.starter ?? '');
  // Another question or language: its own answer, and a clean page.
  useEffect(() => {
    setCode(answers.get(key) ?? content?.starter ?? '');
    setResult(null);
    setNotice(null);
    setShowHint(false);
    setShowAnswer(false);
    setPromptOpen(false);
  }, [key, content]);

  if (!q) {
    return (
      <section className="practice-card">
        <Heading>There is no question {id}</Heading>
        <p className="practice-muted">The questions are numbered 1 to {TOTAL}.</p>
        <a className="practice-link" href={practiceHomeHref()}>
          Back to Practice
        </a>
      </section>
    );
  }
  const topic = topicById(q.topic)!;
  // Previous / next follow the list this question was opened from (it stays in it even when
  // "Hide solved" would now leave it out).
  const list = listQuestions(scope, filters, checksOf(progress));
  const prev = [...list].reverse().find((x) => x.id < q.id);
  const next = list.find((x) => x.id > q.id);
  const at = list.findIndex((x) => x.id === q.id);
  const listName = scope === 'all' ? 'All questions' : topicById(scope)!.name;
  const langName = PRACTICE_LANGUAGES.find((l) => l.value === language)!.label;
  const solved = progress.isSolved(q.id);

  const changeCode = (next: string) => {
    setCode(next);
    answers.set(key, next);
    setNotice(null);
  };
  const runTests = async () => {
    if (!content) return;
    setBusy('tests');
    setNotice(null);
    setPromptOpen(false);
    try {
      const spec = JSON.stringify({ tests: content.tests, forbid: content.forbid });
      const r =
        language === 'javascript' ? await checkJavaScript(code, spec)
        : language === 'typescript' ? await checkTypeScript(code, spec)
        : language === 'java' ? await checkJavaProgram(code, spec)
        : language === 'cpp' || language === 'c' ? await checkCppProgram(code, spec, language)
        : await pythonRunner.check(code, spec);
      setResult(r);
      const all = r.status === 'ok' && r.results.length > 0 && r.results.every((t) => t.passed);
      if (all && !progress.isSolved(q.id)) setPromptOpen(true);
    } catch {
      setNotice(language === 'python' ? 'Python could not start. Please reload the page and try again.' : 'The tests could not start. Please reload the page and try again.');
    } finally {
      setBusy(null);
    }
  };
  const visualize = async (source = code) => {
    setBusy('visualize');
    setNotice(null);
    const problem = await onVisualize(source, language);
    setBusy(null);
    if (problem) setNotice(problem);
  };
  const worked = answerFor(q.id);
  const workedCode = answerCode(q.id, language);
  const ask = askContextOf(result, notice);

  return (
    <div className="practice-qlayout">
    <div className="practice-qlayout__main">
      <a className="practice-back" href={listHref(scope, filters)}>
        <Icon name="arrow-left" size={18} /> {listName}
      </a>
      <article className="practice-card practice-question" aria-labelledby="practice-q-title">
        <p className="practice-meta">
          <span>
            {topic.name} · Q{q.id}
          </span>
          <DifficultyPill d={q.difficulty} />
        </p>
        <h1 id="practice-q-title" className="practice-title practice-question__title" tabIndex={-1}>
          {q.title}
        </h1>
        {content && <p className="practice-example">{content.example}</p>}

        <div className="practice-question__lang">
          <label className="practice-select">
            <span>Language</span>
            <span className="select-wrap">
              <select value={language} onChange={(e) => setLanguage(e.target.value as CodeLanguage)}>
                {PRACTICE_LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {contentFor(q.id, l.value) ? l.label : `${l.label} (coming soon)`}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={14} className="select-wrap__chevron" />
            </span>
          </label>
          {!content && (
            <p className="practice-soon">
              {language === 'python'
                ? `Python starter code and tests for ${topic.name} are coming soon (they arrive topic by topic). You can already tick this question when you can solve it.`
                : `Starter code and tests in ${langName} are coming soon. You can already tick this question when you can solve it.`}
            </p>
          )}
        </div>

        {content && (
          <div className={`practice-work practice-work--${panel.mode}`} data-editor-card>
            <div className="practice-work__head">
              <h2 className="practice-work__title">Your code</h2>
              <MinimizeIcon min={panel.mode === 'min'} onToggle={panel.toggleMin} />
            </div>
            <CodeEditor value={code} onChange={changeCode} language={language} ariaLabel={`Your answer to Q${q.id}`} resetTo={content.starter} onReset={() => setResult(null)}>
              <MaximizeIcon max={panel.mode === 'max'} onToggle={panel.toggleMax} className="panel-icon--on-code" />
            </CodeEditor>
            <div className="practice-actions">
              <button type="button" className="practice-btn practice-btn--primary" onClick={() => void runTests()} disabled={busy !== null}>
                {busy === 'tests' ? (language !== 'python' || pythonRunner.isReady ? 'Running tests…' : 'Loading Python…') : 'Run tests'}
              </button>
              <button type="button" className="practice-btn" onClick={() => void visualize()} disabled={busy !== null}>
                {busy === 'visualize' ? (language !== 'python' || pythonRunner.isReady ? 'Running…' : 'Loading Python…') : 'Visualize my code'}
              </button>
              <button type="button" className="practice-btn" aria-expanded={showHint} onClick={() => setShowHint(!showHint)}>
                {showHint ? 'Hide hint' : 'Hint'}
              </button>
              <button
                type="button"
                className="practice-more practice-actions__reset"
                onClick={() => {
                  changeCode(content.starter);
                  setResult(null);
                }}
              >
                Start over
              </button>
            </div>
            {showHint && (
              <p className="practice-hint">
                <strong>Hint:</strong> {content.hint}
              </p>
            )}
            <div aria-live="polite">
              {notice && <p className="practice-problem">{notice}</p>}
              {result && <TestResults result={result} />}
              {promptOpen && !solved && (
                <div className="practice-prompt">
                  <p>
                    <strong>All tests passed.</strong> Mark as solved?
                  </p>
                  <div className="practice-prompt__actions">
                    <button type="button" className="practice-btn practice-btn--primary" onClick={() => progress.setSolved(q.id, true)}>
                      Mark as solved
                    </button>
                    <button type="button" className="practice-btn" onClick={() => setPromptOpen(false)}>
                      Not yet
                    </button>
                  </div>
                </div>
              )}
            </div>
            {worked && workedCode && (
              <WorkedAnswerPanel
                answer={worked}
                code={workedCode}
                language={language}
                langName={langName}
                open={showAnswer}
                onToggle={() => setShowAnswer(!showAnswer)}
                busy={busy !== null}
                onVisualize={() => void visualize(workedCode)}
              />
            )}
          </div>
        )}

        <label className="practice-solved">
          <input type="checkbox" checked={solved} onChange={(e) => progress.setSolved(q.id, e.target.checked)} />
          <span>
            <strong>{solved ? 'Solved' : 'Mark as solved'}</strong>
            <span className="practice-muted"> Tick it only when you can solve it without help.</span>
          </span>
        </label>
      </article>

      <nav className="practice-pager" aria-label="Questions in this list">
        {prev ? (
          <a className="practice-btn practice-pager__btn" href={questionHref(prev.id, scope, filters)}>
            <Icon name="arrow-left" size={18} /> Q{prev.id}
          </a>
        ) : (
          <span className="practice-btn practice-pager__btn" aria-disabled="true">
            <Icon name="arrow-left" size={18} /> First
          </span>
        )}
        <span className="practice-muted">{at >= 0 ? `${at + 1} of ${list.length} in ${listName}` : listName}</span>
        {next ? (
          <a className="practice-btn practice-pager__btn" href={questionHref(next.id, scope, filters)}>
            Q{next.id} <Icon name="arrow-right" size={18} />
          </a>
        ) : (
          <span className="practice-btn practice-pager__btn" aria-disabled="true">
            Last <Icon name="arrow-right" size={18} />
          </span>
        )}
      </nav>
    </div>
    {/* Ask (shared with Home and the step view; owner, 2026-12-07): beside the question on wide screens, sticky;
        under it on narrow ones, folded. One conversation per question; it sees the code as it is when asked,
        the question and the latest test results. */}
    <div className="practice-qlayout__side">
      <AskAI
        key={q.id}
        chatKey={`practice:${q.id}`}
        code={code}
        language={language}
        output={ask.output}
        error={ask.error}
        context={`Practice question Q${q.id} (${q.difficulty === 'E' ? 'easy' : q.difficulty === 'M' ? 'medium' : 'hard'}): ${q.title}${content ? ` Example: ${content.example}` : ''}`}
        phone={phone}
        layout="side"
      />
    </div>
    </div>
  );
}

/** What Ask is told about the last Run tests: a short summary as "output", a stop as "error". */
function askContextOf(result: CheckResult | null, notice: string | null): { output: string; error: string } {
  if (!result) return { output: '', error: notice ?? '' };
  if (result.status === 'syntax-error') return { output: '', error: result.error?.message ?? 'The code could not be understood.' };
  if (result.status === 'forbidden') return { output: '', error: `Line ${result.line}: ${result.why} The code uses ${result.word}.` };
  if (result.status === 'timeout') return { output: '', error: 'The program ran for too long before the tests could finish.' };
  if (result.status === 'error') return { output: '', error: `${result.line ? `Line ${result.line}: ` : ''}${result.errorType ?? 'Error'}${result.message ? `: ${result.message}` : ''}` };
  const passed = result.results.filter((t) => t.passed).length;
  const failed = result.results
    .filter((t) => !t.passed)
    .slice(0, 5)
    .map((t) => `- ${t.call} ${t.phrased ? t.expected : `should give ${t.expected}`}; ${testProblem(t)}`);
  return { output: [`Tests: ${passed} of ${result.results.length} passed.`, ...failed].join('\n'), error: '' };
}

/**
 * The worked answer (P3): hidden until asked for ("Try it yourself first."). Opening it never ticks
 * the question. The code is the starter with the answer's functions in place, so it can be visualised.
 */
/**
 * The worked answer's code, in the same editor as the student's (CodeEditor, read-only): its line
 * numbers, syntax colors, no ligatures and the light / dark choice shared with every code area. Long
 * lines wrap under their own indent (no sideways scrolling). A bar at the top right has the same
 * light / dark and full-screen icons as the editors (Esc closes full screen; F stays with "Your code").
 */
function AnswerCode({ code, language, langName, onRun }: { code: string; language: CodeLanguage; langName: string; onRun?: () => void }) {
  const panel = usePanelMode('answer', { overlay: true, remember: false, fKey: false });
  const max = panel.mode === 'max';
  return (
    <div className={`practice-answer__code practice-answer__code--${max ? 'max' : 'normal'} code-area`} data-testid="answer-code">
      <div className="practice-answer__codebar">
        {max && <span className="practice-answer__codebar-title">Worked answer in {langName}</span>}
        <span className="practice-answer__icons">
          <CodeThemeIcon className="panel-icon--on-code" tip="below" />
          <MaximizeIcon max={max} onToggle={panel.toggleMax} className="panel-icon--on-code" tip="below" />
        </span>
      </div>
      <CodeEditor
        key={language}
        value={code.replace(/\n+$/, '')}
        onChange={() => {}}
        language={language}
        ariaLabel={`Worked answer in ${langName}`}
        readOnly
        wrap
        corner={false}
        className="code-editor--answer"
        onRun={onRun}
      />
    </div>
  );
}

function WorkedAnswerPanel(props: {
  answer: WorkedAnswer;
  code: string;
  language: CodeLanguage;
  langName: string;
  open: boolean;
  onToggle: () => void;
  busy: boolean;
  onVisualize: () => void;
}) {
  const { answer, code, language, langName, open, onToggle, busy, onVisualize } = props;
  const note = noteFor(answer, language);
  // Run this answer (output only): another question, language or closing the panel starts clean.
  const runner = useRun();
  const { clear } = runner;
  useEffect(() => clear(), [code, language, open, clear]);
  const runAnswer = () => runner.start(runner.begin(language), code, language);
  return (
    <section className="practice-answer" aria-labelledby="practice-answer-title">
      <div className="practice-answer__bar">
        <h2 id="practice-answer-title" className="practice-answer__title">
          Worked answer
        </h2>
        <button type="button" className="practice-btn" aria-expanded={open} aria-controls="practice-answer-body" onClick={onToggle}>
          {open ? 'Hide worked answer' : 'Show worked answer'}
        </button>
      </div>
      {!open && <p className="practice-muted practice-answer__nudge">Try it yourself first: the hint may be enough.</p>}
      {open && (
        <div id="practice-answer-body" className="practice-answer__body">
          <h3>The idea</h3>
          <p>{answer.idea}</p>
          <h3>The plan</h3>
          <ol className="practice-answer__steps">
            {answer.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h3>The answer in {langName}, line by line</h3>
          <p className="practice-muted">The comments explain the key lines.</p>
          <AnswerCode code={code} language={language} langName={langName} onRun={runner.isRunning ? undefined : runAnswer} />
          {runner.view && <RunOutput view={runner.view} onClear={runner.clear} />}
          {note && <p className="practice-answer__note">{note}</p>}
          {answer.noVisualize && <p className="practice-muted">{answer.noVisualize}</p>}
          <div className="practice-answer__actions">
            {!answer.noVisualize && (
              <button type="button" className="practice-btn" onClick={onVisualize} disabled={busy || runner.isRunning}>
                Visualize this answer
              </button>
            )}
            <RunButton running={runner.isRunning} disabled={busy} onRun={runAnswer} onStop={runner.stop} label="Run this answer" className="practice-btn practice-run" />
          </div>
          <h3>Watch out for</h3>
          <ul className="practice-answer__traps">
            {answer.traps.map((trap) => (
              <li key={trap}>{trap}</li>
            ))}
          </ul>
          <h3>How fast is it?</h3>
          <p>{answer.speed}</p>
        </div>
      )}
    </section>
  );
}

/** What the tests said: a summary pill, then each test with a word (Passed / Failed), never colour alone. */
function TestResults({ result }: { result: CheckResult }) {
  if (result.status === 'syntax-error') return <p className="practice-problem">{result.error?.message ?? 'This code could not be understood.'}</p>;
  if (result.status === 'forbidden') {
    return (
      <p className="practice-problem">
        Line {result.line}: {result.why} Your code uses <code>{result.word}</code>.
      </p>
    );
  }
  if (result.status === 'timeout') return <p className="practice-problem">Your program ran for a very long time before the tests could finish, so we stopped it. Check that every loop can end.</p>;
  if (result.status === 'error') {
    return (
      <p className="practice-problem">
        Your program stopped before the tests could run{result.line ? ` (line ${result.line})` : ''}: {result.errorType}
        {result.message ? `: ${result.message}` : ''}.
      </p>
    );
  }
  const passed = result.results.filter((t) => t.passed).length;
  const all = passed === result.results.length;
  return (
    <div className="practice-results">
      <p className={`practice-pill practice-results__summary practice-results__summary--${all ? 'all' : 'some'}`}>
        {passed} of {result.results.length} tests passed
      </p>
      <ul className="practice-results__list">
        {result.results.map((t, i) => (
          <li key={i} className={`practice-test practice-test--${t.passed ? 'pass' : 'fail'}`}>
            <span className="practice-test__verdict">{t.passed ? 'Passed' : 'Failed'}</span>
            <span className="practice-test__body">
              {t.phrased ? (
                <>
                  <code>{t.call}</code> {t.expected}
                </>
              ) : (
                <>
                  <code>{t.call}</code> should give <code>{t.expected}</code>
                </>
              )}
              {!t.passed && <span className="practice-test__why">{testProblem(t)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function testProblem(t: CheckTestResult): string {
  switch (t.problem) {
    case 'missing':
      return `There is no function or class called ${t.missing ?? t.call.split('(')[0]} in your code.`;
    case 'shared':
      return `It gave ${t.got}, but it reuses nodes of the original. A copy must be made of new nodes.`;
    case undefined:
      return t.phrased ? t.got : `It gave ${t.got}.`;
    case 'timeout':
      return 'It took longer than 2 seconds, so it was stopped. Check that every loop can end, or look for a quicker way.';
    case 'skipped':
      return 'Not run: the time for all the tests ran out.';
    case 'error':
      return `It stopped with ${t.errorType}${t.message ? `: ${t.message}` : ''}${t.line ? ` (line ${t.line})` : ''}.`;
    default:
      return `It gave ${t.got}.`;
  }
}
