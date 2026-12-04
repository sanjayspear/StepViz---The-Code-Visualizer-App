// The Senior Interview Challenge and module quizzes (owner, 2026-12-04; docs/new-mockups/3-interview-
// question.png and 4-results.png): the start page, a module quiz's intro, the question page (options,
// flag, skip, check, navigator, timer) and the results, for every course (read from CourseContext).
// The logic is in src/learn/framework/quiz.ts.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { INTERVIEW } from '../../learn/framework/interview';
import type { BaseQuestion as Question, Module } from '../../learn/framework/types';
import type { Course } from '../../learn/framework/course';
import {
  LEVEL_WORD, check, choose, drawModuleQuiz, explainsAsYouGo, finish, goTo, level, mockMinutes, newSession, pointsToTarget,
  rng, score, secondsLeft, studyNext, toRecord, toggleFlag, unanswered, weakTopicIds, type QuizMode, type Session,
} from '../../learn/framework/quiz';
import { useCourse, useProgress } from './CourseContext';
import { ConfirmDialog, useAnnounce } from './Confirm';
import { go } from '../../practice/route';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { Rich } from './Lesson';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';

const MODE_LABEL: Record<QuizMode, string> = { mock: 'Timed mock', practice: 'Practice mode', module: 'Module quiz', sample: 'Sample question', retake: 'Weak topics' };
const LETTERS = ['A', 'B', 'C', 'D'];

const seed = () => Math.floor(Math.random() * 2 ** 31);

/** The course on screen, with the names these screens use. */
function bits(c: Course) {
  const { routes } = c;
  const QUESTIONS = c.questions;
  const titleOf = (s: Session) => (s.mode === 'module' ? `${c.moduleBySlug(s.module ?? '')?.title ?? 'Module'} quiz` : 'Senior Interview Challenge');
  return {
    course: c,
    QUESTIONS,
    QUESTION_COUNT: c.questionCount,
    MODULES: c.meta.modules,
    LABEL: c.meta.label,
    LEARN_HOME: routes.home,
    INTERVIEW_HREF: routes.INTERVIEW_HREF,
    RUN_HREF: routes.RUN_HREF,
    RESULTS_HREF: routes.RESULTS_HREF,
    lessonHref: routes.lessonHref,
    quizHref: routes.quizHref,
    moduleBySlug: c.moduleBySlug,
    moduleByNumber: c.moduleByNumber,
    lessonsFor: c.lessonsFor,
    questionById: c.questionById,
    drawMock: c.quiz.drawMock,
    verdict: c.quiz.verdict,
    titleOf,
    start(mode: QuizMode, ids: string[], set: (s: Session) => void, module?: string) {
      set(newSession(mode, ids, Date.now(), module));
      go(routes.RUN_HREF);
    },
    idsFor(mode: 'mock' | 'practice' | 'sample'): string[] {
      const r = rng(seed());
      if (mode === 'sample') return c.quiz.drawMock(QUESTIONS, r, 1).slice(0, 1);
      return c.quiz.drawMock(QUESTIONS, r);
    },
    historyLabel(kind: string) {
      if (kind in MODE_LABEL) return MODE_LABEL[kind as QuizMode];
      const m = c.moduleBySlug(kind);
      return m ? `${m.title} quiz` : kind;
    },
    lessonLink(q: Question) {
      const m = c.moduleBySlug(q.lesson.slug)!;
      const lesson = c.lessonsFor(m.slug)?.lessons[q.lesson.lesson - 1];
      return { href: routes.lessonHref(m.slug, q.lesson.lesson), label: `Module ${m.n}, lesson ${q.lesson.lesson}${lesson ? `: ${lesson.tab}` : ''}` };
    },
  };
}
const useBits = () => bits(useCourse());

/** The test in progress (or the last finished one), kept in this browser. */
function useSession() {
  const { quiz, questions } = useCourse();
  const [session, setState] = useState<Session | null>(() => quiz.loadSession(questions));
  const set = useCallback(
    (next: Session | null) => {
      quiz.saveSession(next);
      setState(next);
    },
    [quiz],
  );
  return [session, set] as const;
}

const inProgress = (s: Session | null): s is Session & { finishedAt?: undefined } => !!s && !s.finishedAt;

function minutes(n: number) {
  return `${n} min`;
}

// ---- start page -----------------------------------------------------------------------------------

export function InterviewStart() {
  const { course, QUESTIONS, QUESTION_COUNT, LABEL, LEARN_HOME, RUN_HREF, drawMock, titleOf, start, idsFor, historyLabel } = useBits();
  const [session, setSession] = useSession();
  const progress = useProgress();
  const mockCount = drawMock(QUESTIONS, rng(1)).length;
  const history = [...progress.data.history].reverse().slice(0, 5);
  return (
    <main className="learn-main quiz-start">
      <p className="learn-crumbs">
        <a href={LEARN_HOME}>{LABEL}</a>
      </p>
      <h1 className="quiz-start__title" tabIndex={-1}>
        Senior Interview Challenge
      </h1>
      <p className="quiz-start__intro">
        {course.challengeIntro} The target is {INTERVIEW.readyPercent}%.
      </p>
      {QUESTION_COUNT < INTERVIEW.mockQuestions * 2 && (
        <p className="quiz-note">
          The question bank is being written: {QUESTION_COUNT} questions so far. A mock takes up to {INTERVIEW.perModuleInMock} from each module, so it has {mockCount} questions until all 12 modules are in.
        </p>
      )}
      {inProgress(session) && (
        <section className="quiz-resume" aria-label="Test in progress">
          <p>
            <strong>You have a test in progress:</strong> {titleOf(session)} ({MODE_LABEL[session.mode].toLowerCase()}), question {session.current + 1} of {session.ids.length}.
          </p>
          <div className="quiz-row">
            <a className="learn-btn learn-btn--primary" href={RUN_HREF}>
              Resume <Icon name="arrow-right" size={18} />
            </a>
            <button type="button" className="learn-btn learn-btn--outline" onClick={() => setSession(null)}>
              Discard it
            </button>
          </div>
        </section>
      )}
      <ul className="quiz-modes">
        <li className="quiz-mode">
          <h2 className="quiz-mode__title">Timed mock</h2>
          <p className="learn-muted">
            {mockCount} questions · {minutes(mockMinutes(mockCount))} · explanations when you finish
          </p>
          <button type="button" className="learn-btn learn-btn--primary" onClick={() => start('mock', idsFor('mock'), setSession)}>
            Start mock test
          </button>
        </li>
        <li className="quiz-mode">
          <h2 className="quiz-mode__title">Practice mode</h2>
          <p className="learn-muted">{mockCount} questions · no time limit · an explanation after each answer</p>
          <button type="button" className="learn-btn learn-btn--outline" onClick={() => start('practice', idsFor('practice'), setSession)}>
            Start practice
          </button>
        </li>
        <li className="quiz-mode">
          <h2 className="quiz-mode__title">One sample question</h2>
          <p className="learn-muted">See how a question and its explanation look.</p>
          <button type="button" className="learn-btn learn-btn--outline" onClick={() => start('sample', idsFor('sample'), setSession)}>
            Try a sample question
          </button>
        </li>
      </ul>
      {history.length > 0 && (
        <section aria-labelledby="quiz-history" className="quiz-history">
          <h2 id="quiz-history" className="quiz-mode__title">
            Your recent results
          </h2>
          <ul>
            {history.map((h) => (
              <li key={h.at + h.kind}>
                <span>{historyLabel(h.kind)}</span>
                <span className="learn-muted">{new Date(h.at).toLocaleDateString()}</span>
                <strong>
                  {h.score}/{h.total} ({h.total ? Math.round((h.score / h.total) * 100) : 0}%)
                </strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

/** A link that starts a test (landing page buttons). A test in progress is not replaced without asking. */
export function NewTest({ mode }: { mode: 'mock' | 'practice' | 'sample' }) {
  const { RUN_HREF, titleOf, start, idsFor } = useBits();
  const [session, setSession] = useSession();
  const busy = inProgress(session);
  useEffect(() => {
    if (busy) return;
    setSession(newSession(mode, idsFor(mode), Date.now()));
    go(RUN_HREF, true);
  }, [busy, mode, setSession]);
  if (!busy) return <p className="learn-loading">Starting…</p>;
  return (
    <main className="learn-main quiz-start">
      <h1 className="quiz-start__title" tabIndex={-1}>
        You have a test in progress
      </h1>
      <p className="quiz-start__intro">
        {titleOf(session)} ({MODE_LABEL[session.mode].toLowerCase()}), question {session.current + 1} of {session.ids.length}. Starting a new {MODE_LABEL[mode].toLowerCase()} ends it.
      </p>
      <div className="quiz-row">
        <a className="learn-btn learn-btn--primary" href={RUN_HREF}>
          Resume it
        </a>
        <button type="button" className="learn-btn learn-btn--outline" onClick={() => start(mode, idsFor(mode), setSession)}>
          Start a new one
        </button>
      </div>
    </main>
  );
}

// ---- module quiz intro ----------------------------------------------------------------------------------

export function ModuleQuizIntro({ module: m }: { module: Module }) {
  const { QUESTIONS, LABEL, LEARN_HOME, lessonHref, lessonsFor, start } = useBits();
  const [, setSession] = useSession();
  const available = QUESTIONS.filter((q) => q.module === m.n).length;
  const count = Math.min(available, INTERVIEW.moduleQuizQuestions);
  return (
    <main className="learn-main quiz-start">
      <p className="learn-crumbs">
        <a href={LEARN_HOME}>{LABEL}</a> <span aria-hidden="true">/</span> <a href={lessonHref(m.slug)}>{m.title}</a>
      </p>
      <h1 className="quiz-start__title" tabIndex={-1}>
        {m.title} quiz
      </h1>
      {count === 0 ? (
        <p className="quiz-note">This module's questions are being written and arrive soon.</p>
      ) : (
        <>
          <p className="quiz-start__intro">
            {count} questions from the Senior Interview Challenge on {m.title.toLowerCase()}, with an explanation after each answer. No time limit.
          </p>
          <button
            type="button"
            className="learn-btn learn-btn--primary"
            onClick={() => start('module', drawModuleQuiz(QUESTIONS, m.n, rng(seed())), setSession, m.slug)}
          >
            Start the quiz <Icon name="arrow-right" size={18} />
          </button>
        </>
      )}
      {lessonsFor(m.slug) && (
        <p className="quiz-back">
          <a href={lessonHref(m.slug)}>
            <Icon name="arrow-left" size={16} /> Back to Module {m.n}: {m.title}
          </a>
        </p>
      )}
    </main>
  );
}

// ---- the question page -------------------------------------------------------------------------------

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

function CodeBlock({ code }: { code: string }) {
  const lang = useCourse().meta.codeLang;
  const lines = useMemo(() => highlightLines(code, lang), [code, lang]);
  return (
    <pre className="learn-code code-area quiz-code" aria-label="Code for this question">
      <code>
        {lines.map((tokens, i) => (
          <span key={i} className="learn-code__row">
            <span className="learn-code__num" aria-hidden="true">
              {i + 1}
            </span>
            {colored(tokens)}
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  );
}

export function RunScreen() {
  const { QUESTIONS, INTERVIEW_HREF, RESULTS_HREF, moduleByNumber, questionById, titleOf, lessonLink } = useBits();
  const [session, setSession] = useSession();
  const progress = useProgress();
  const [confirming, setConfirming] = useState(false);
  const now = useNow(inProgress(session));
  const { addResult } = progress;

  const done = useCallback(
    (s: Session) => {
      const finished = finish(s, Date.now());
      setSession(finished);
      addResult(toRecord(finished, score(finished, QUESTIONS)));
      go(RESULTS_HREF);
    },
    [setSession, addResult],
  );

  const left = session ? secondsLeft(session, now) : null;
  // Time is up: the test ends by itself.
  useEffect(() => {
    if (inProgress(session) && left === 0) done(session);
  }, [session, left, done]);
  useEffect(() => setConfirming(false), [session?.current]);

  if (!inProgress(session)) {
    return (
      <main className="learn-main quiz-start">
        <h1 className="quiz-start__title" tabIndex={-1}>
          No test in progress
        </h1>
        <div className="quiz-row">
          <a className="learn-btn learn-btn--primary" href={INTERVIEW_HREF}>
            Start a test
          </a>
          {session?.finishedAt && (
            <a className="learn-btn learn-btn--outline" href={RESULTS_HREF}>
              See your last results
            </a>
          )}
        </div>
      </main>
    );
  }

  const s = session;
  const q = questionById(s.ids[s.current])!;
  const chosen = s.answers[q.id];
  const explains = explainsAsYouGo(s.mode);
  const revealed = explains && !!s.checked[q.id];
  const isLast = s.current === s.ids.length - 1;
  const answeredCount = s.ids.length - unanswered(s);
  const m = moduleByNumber(q.module)!;
  const elapsed = Math.max(0, Math.floor((now - s.startedAt) / 1000));
  const update = (next: Session) => setSession(next);
  const nextQuestion = () => update(goTo(s, s.current + 1));
  const tryFinish = () => (unanswered(s) > 0 && !confirming ? setConfirming(true) : done(s));

  return (
    <div className="quiz">
      <header className="quiz-bar">
        <a className="quiz-bar__exit" href={INTERVIEW_HREF}>
          <Icon name="arrow-left" size={16} /> Exit test
        </a>
        <span className="quiz-bar__title">{titleOf(s)}</span>
        <span className="quiz-bar__mode">{MODE_LABEL[s.mode]}</span>
        <span className="quiz-bar__count">
          Question <strong>{s.current + 1}</strong> of {s.ids.length}
        </span>
        <span className="quiz-bar__timer" role="timer" aria-label={left !== null ? `${clock(left)} left` : `${clock(elapsed)} so far`}>
          {left !== null ? `${clock(left)} left` : `${clock(elapsed)}`}
        </span>
      </header>
      <div className="quiz-progress" role="progressbar" aria-label={`${answeredCount} of ${s.ids.length} answered`} aria-valuemin={0} aria-valuemax={s.ids.length} aria-valuenow={answeredCount}>
        <div className="quiz-progress__fill" style={{ width: `${(answeredCount / s.ids.length) * 100}%` }} />
      </div>
      <main className="quiz-main">
        <section className="quiz-question" aria-labelledby="quiz-prompt" data-qid={q.id}>
          <ul className="quiz-tags" aria-label="About this question">
            <li className="quiz-tag quiz-tag--module">
              Module {m.n} · {m.title}
            </li>
            <li className="quiz-tag">{q.difficulty === 'staff' ? 'Staff level' : 'Senior level'}</li>
            <li className="quiz-tag">{q.kind.replace('-', ' ').replace(/^./, (c) => c.toUpperCase())}</li>
          </ul>
          <h1 id="quiz-prompt" className="quiz-prompt" tabIndex={-1}>
            <Rich text={q.prompt} />
          </h1>
          {q.code && <CodeBlock code={q.code} />}
          <fieldset className="quiz-options">
            <legend className="visually-hidden">Choose one answer</legend>
            {q.options.map((text, i) => {
              const isRight = i === q.answer;
              const isChosen = chosen === i;
              const mark = revealed ? (isRight ? 'right' : isChosen ? 'wrong' : 'other') : 'none';
              return (
                <label key={i} className={`quiz-option quiz-option--${mark}${isChosen ? ' quiz-option--chosen' : ''}`}>
                  <input type="radio" name={`q-${q.id}`} className="visually-hidden" checked={isChosen} disabled={revealed} onChange={() => update(choose(s, q.id, i))} />
                  <span className="quiz-option__letter" aria-hidden="true">
                    {LETTERS[i]}
                  </span>
                  <span className="quiz-option__body">
                    <span className="quiz-option__text">
                      <span className="visually-hidden">{LETTERS[i]}. </span>
                      <Rich text={text} />
                    </span>
                    {revealed && (isRight || isChosen) && (
                      <span className={`quiz-option__verdict quiz-option__verdict--${isRight ? 'right' : 'wrong'}`}>
                        <Icon name={isRight ? 'check' : 'cross'} size={14} /> {isRight ? 'Correct answer' : 'Your answer'}
                      </span>
                    )}
                    {revealed && (
                      <span className="quiz-option__explain">
                        <Rich text={q.explain[i]} />
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </fieldset>
          {revealed && (
            <div className={`quiz-feedback quiz-feedback--${chosen === q.answer ? 'right' : 'wrong'}`} role="status">
              <p className="quiz-feedback__title">{chosen === q.answer ? 'Right' : `Not quite: the answer is ${LETTERS[q.answer]}`}</p>
              <p>
                Learn it: <a href={lessonLink(q).href}>{lessonLink(q).label}</a>
              </p>
            </div>
          )}
          <div className="quiz-actions">
            <button type="button" className="learn-btn learn-btn--outline quiz-actions__small" aria-pressed={!!s.flagged[q.id]} onClick={() => update(toggleFlag(s, q.id))}>
              {s.flagged[q.id] ? 'Flagged for review' : 'Flag for review'}
            </button>
            {!isLast && (
              <button type="button" className="learn-btn learn-btn--outline quiz-actions__small" onClick={nextQuestion}>
                Skip
              </button>
            )}
            <span className="quiz-actions__gap" />
            {explains && !revealed && (
              <button type="button" className="learn-btn learn-btn--outline" disabled={chosen === undefined} onClick={() => update(check(s, q.id))}>
                Check answer
              </button>
            )}
            {isLast ? (
              <button type="button" className="learn-btn learn-btn--primary" onClick={tryFinish}>
                Finish test
              </button>
            ) : (
              <button type="button" className="learn-btn learn-btn--primary" onClick={nextQuestion}>
                Next question <Icon name="arrow-right" size={18} />
              </button>
            )}
          </div>
          {confirming && (
            <div className="quiz-confirm" role="alert">
              <p>
                {unanswered(s)} {unanswered(s) === 1 ? 'question is' : 'questions are'} not answered. Finish anyway?
              </p>
              <div className="quiz-row">
                <button type="button" className="learn-btn learn-btn--primary" onClick={() => done(s)}>
                  Finish
                </button>
                <button type="button" className="learn-btn learn-btn--outline" onClick={() => setConfirming(false)}>
                  Keep going
                </button>
              </div>
            </div>
          )}
        </section>
        <Navigator session={s} onGo={(i) => update(goTo(s, i))} onFinish={tryFinish} />
      </main>
    </div>
  );
}

function Navigator({ session: s, onGo, onFinish }: { session: Session; onGo: (i: number) => void; onFinish: () => void }) {
  const phone = useMediaQuery(PHONE_QUERY);
  const answered = s.ids.length - unanswered(s);
  const body = <NavigatorBody session={s} onGo={onGo} onFinish={onFinish} />;
  // Phones: folded away (60 buttons are a long scroll); the summary says how far you are.
  if (phone) {
    return (
      <details className="quiz-nav quiz-nav--folded">
        <summary className="quiz-nav__summary">
          Question navigator · {answered} of {s.ids.length} answered{Object.keys(s.flagged).length ? `, ${Object.keys(s.flagged).length} flagged` : ''}
        </summary>
        <div className="quiz-nav__body">{body}</div>
      </details>
    );
  }
  return (
    <aside className="quiz-nav" aria-label="Question navigator">
      <h2 className="quiz-nav__title">Question navigator</h2>
      {body}
    </aside>
  );
}

function NavigatorBody({ session: s, onGo, onFinish }: { session: Session; onGo: (i: number) => void; onFinish: () => void }) {
  return (
    <>
      <ol className="quiz-nav__grid">
        {s.ids.map((id, i) => {
          const answered = s.answers[id] !== undefined;
          const flagged = !!s.flagged[id];
          const current = i === s.current;
          const state = [answered ? 'answered' : 'not answered', flagged ? 'flagged' : '', current ? 'current' : ''].filter(Boolean).join(', ');
          return (
            <li key={id}>
              <button
                type="button"
                className={`quiz-nav__cell${answered ? ' quiz-nav__cell--answered' : ''}${flagged ? ' quiz-nav__cell--flagged' : ''}${current ? ' quiz-nav__cell--current' : ''}`}
                aria-label={`Question ${i + 1}: ${state}`}
                aria-current={current ? 'step' : undefined}
                onClick={() => onGo(i)}
              >
                {i + 1}
                {flagged && (
                  <span className="quiz-nav__flag" aria-hidden="true">
                    ⚑
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="quiz-nav__legend" aria-label="What the marks mean">
        <li>
          <span className="quiz-nav__swatch quiz-nav__cell--answered" aria-hidden="true" /> Answered (filled)
        </li>
        <li>
          <span className="quiz-nav__swatch quiz-nav__cell--flagged" aria-hidden="true">
            ⚑
          </span>{' '}
          Flagged
        </li>
        <li>
          <span className="quiz-nav__swatch quiz-nav__cell--current" aria-hidden="true" /> Current (thick border)
        </li>
        <li>
          <span className="quiz-nav__swatch" aria-hidden="true" /> Not answered
        </li>
      </ul>
      <p className="quiz-nav__note">Practice mode shows the explanation after each answer. Timed mode hides it until you finish.</p>
      <button type="button" className="learn-btn learn-btn--outline quiz-nav__finish" onClick={onFinish}>
        Finish test
      </button>
    </>
  );
}

// ---- results -------------------------------------------------------------------------------------------

function Ring({ right, total }: { right: number; total: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const pct = total ? right / total : 0;
  return (
    <div className="quiz-ring" aria-hidden="true">
      <svg viewBox="0 0 180 180" width="180" height="180">
        <circle cx="90" cy="90" r={r} className="quiz-ring__track" />
        <circle cx="90" cy="90" r={r} className="quiz-ring__fill" strokeDasharray={`${pct * c} ${c}`} transform="rotate(-90 90 90)" />
      </svg>
      <span className="quiz-ring__text">
        <strong>
          {right}/{total}
        </strong>
        <span>{Math.round(pct * 100)}%</span>
      </span>
    </div>
  );
}

function AnswerCard({ q, index, chosen, showRight }: { q: Question; index: number; chosen: number | undefined; showRight?: boolean }) {
  const { moduleByNumber, lessonLink } = useBits();
  const m = moduleByNumber(q.module)!;
  const ok = chosen === q.answer;
  return (
    <article className="quiz-missed">
      <p className="quiz-missed__kicker">
        Q{index + 1} · {m.title}
      </p>
      <h3 className="quiz-missed__prompt">
        <Rich text={q.prompt} />
      </h3>
      <p className="quiz-missed__chips">
        {!ok && (
          <span className="quiz-chip quiz-chip--you">
            <strong>You:</strong> {chosen === undefined ? 'not answered' : <Rich text={q.options[chosen]} />}
          </span>
        )}
        {(showRight || !ok) && (
          <span className="quiz-chip quiz-chip--right">
            <strong>Correct{ok ? ' (yours)' : ''}:</strong> <Rich text={q.options[q.answer]} />
          </span>
        )}
      </p>
      <p className="quiz-missed__why">
        <Rich text={q.explain[q.answer].replace(/^Right\.\s*/, '')} />
      </p>
      {!ok && chosen !== undefined && (
        <p className="quiz-missed__why">
          <strong>Why not {LETTERS[chosen]}:</strong> <Rich text={q.explain[chosen]} />
        </p>
      )}
      <p className="quiz-missed__learn">
        Learn it: <a href={lessonLink(q).href}>{lessonLink(q).label}</a>
      </p>
    </article>
  );
}

export function Results() {
  const { QUESTIONS, MODULES, LABEL, LEARN_HOME, INTERVIEW_HREF, lessonHref, quizHref, moduleByNumber, questionById, verdict, titleOf, start } = useBits();
  const [session, setSession] = useSession();
  const [showAll, setShowAll] = useState(false);
  const [review, setReview] = useState(false);
  const progress = useProgress();
  const { meta } = useCourse();
  const [clearing, setClearing] = useState(false);
  const { announce, region } = useAnnounce();
  if (!session?.finishedAt) {
    return (
      <main className="learn-main quiz-start">
        {region}
        <h1 className="quiz-start__title" tabIndex={-1}>
          No results yet
        </h1>
        <a className="learn-btn learn-btn--primary" href={INTERVIEW_HREF}>
          Start a test
        </a>
      </main>
    );
  }
  const sc = score(session, QUESTIONS);
  const v = verdict(sc);
  const study = studyNext(sc);
  const weak = weakTopicIds(sc, QUESTIONS);
  const mins = Math.max(1, Math.round((session.finishedAt - session.startedAt) / 60_000));
  const need = Math.ceil((INTERVIEW.readyPercent / 100) * sc.total);
  const missed = sc.missed.map((id) => ({ q: questionById(id)!, index: session.ids.indexOf(id) }));
  const shownMissed = showAll ? missed : missed.slice(0, 3);
  return (
    <main className="learn-main quiz-results">
      {region}
      <ConfirmDialog
        open={clearing}
        title={`Clear all saved ${meta.name} results? This cannot be undone.`}
        confirmLabel="Clear results"
        onClose={() => setClearing(false)}
        onConfirm={() => {
          progress.clearResults();
          setSession(null);
          announce(`${meta.name} results cleared.`);
        }}
      >
        <p className="learn-dialog__text">Every saved interview and quiz score of this course is deleted. Lessons and modules are not touched.</p>
      </ConfirmDialog>
      <div className="quiz-results__head">
        <div>
          <p className="learn-muted quiz-results__meta">
            {titleOf(session)} · {MODE_LABEL[session.mode]} · finished in {mins} min
          </p>
          <h1 className="quiz-start__title" tabIndex={-1}>
            Your results
          </h1>
        </div>
        <div className="quiz-row">
          <button type="button" className="learn-btn learn-btn--outline" aria-expanded={review} onClick={() => setReview(!review)}>
            {review ? 'Hide all answers' : 'Review all answers'}
          </button>
          <button type="button" className="learn-btn learn-btn--outline" onClick={() => setClearing(true)}>
            Clear my results
          </button>
          {weak.length > 0 && (
            <button type="button" className="learn-btn learn-btn--primary" onClick={() => start('retake', weak, setSession)}>
              Retake weak topics ({weak.length} {weak.length === 1 ? 'question' : 'questions'})
            </button>
          )}
        </div>
      </div>
      <div className="quiz-results__grid">
        <div className="quiz-results__main">
          <section className="quiz-card quiz-score" aria-label="Your score">
            <Ring right={sc.right} total={sc.total} />
            <div>
              <h2 className="quiz-score__title">{v.title}</h2>
              <p className="quiz-score__text">{v.text}</p>
              <p className="quiz-target">
                Target {INTERVIEW.readyPercent}% · {need} of {sc.total}
                {pointsToTarget(sc) === 0 ? ' · reached' : ''}
              </p>
            </div>
          </section>
          <section className="quiz-card" aria-labelledby="quiz-topics">
            <h2 id="quiz-topics" className="quiz-card__title">
              Score by topic
            </h2>
            <ul className="quiz-topics">
              {MODULES.filter((m) => sc.byModule[m.n]).map((m) => {
                const [r, a] = sc.byModule[m.n];
                const lv = level(r, a);
                return (
                  <li key={m.n} className="quiz-topic">
                    <span>
                      {m.n} {m.title}
                    </span>
                    <span className="quiz-topic__bar" aria-hidden="true">
                      <span className={`quiz-topic__fill quiz-topic__fill--${lv}`} style={{ width: `${(r / a) * 100}%` }} />
                    </span>
                    <span className="quiz-topic__score">
                      {r}/{a}
                    </span>
                    <span className={`quiz-topic__level quiz-topic__level--${lv}`}>{LEVEL_WORD[lv]}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <div className="quiz-results__side">
          {study.length > 0 && (
            <section aria-labelledby="quiz-study">
              <h2 id="quiz-study" className="quiz-card__title">
                Study next
              </h2>
              <ul className="quiz-study">
                {study.map((x) => {
                  const m = moduleByNumber(x.module)!;
                  return (
                    <li key={x.module}>
                      <a className="quiz-study__item" href={lessonHref(m.slug)}>
                        <span className="learn-module__num" aria-hidden="true">
                          {m.n}
                        </span>
                        <span className="learn-module__text">
                          <span className="learn-module__title">{m.title}</span>
                          <span className="learn-module__summary">{m.summary}</span>
                        </span>
                        <strong>
                          {x.right}/{x.asked}
                        </strong>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {missed.length > 0 && !review && (
            <section aria-labelledby="quiz-missed-title">
              <div className="quiz-missed__head">
                <h2 id="quiz-missed-title" className="quiz-card__title">
                  Missed questions
                </h2>
                {missed.length > 3 && (
                  <button type="button" className="quiz-link" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
                    {showAll ? 'Show fewer' : `See all ${missed.length}`}
                  </button>
                )}
              </div>
              {shownMissed.map(({ q, index }) => (
                <AnswerCard key={q.id} q={q} index={index} chosen={session.answers[q.id]} />
              ))}
            </section>
          )}
          {missed.length === 0 && <p className="quiz-note">No missed questions. Well done.</p>}
        </div>
      </div>
      {review && (
        <section aria-labelledby="quiz-review" className="quiz-review">
          <h2 id="quiz-review" className="quiz-card__title">
            All answers
          </h2>
          {session.ids.map((id, i) => (
            <AnswerCard key={id} q={questionById(id)!} index={i} chosen={session.answers[id]} showRight />
          ))}
        </section>
      )}
      <p className="quiz-back">
        <a href={session.mode === 'module' && session.module ? quizHref(session.module) : INTERVIEW_HREF}>Take another test</a> · <a href={LEARN_HOME}>Back to {LABEL}</a>
      </p>
    </main>
  );
}

