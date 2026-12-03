// Learn TypeScript (owner, 2026-12-04; docs/new-mockups/1-5). Loaded only when a #/learn/typescript
// address is opened (a separate chunk, so Home stays fast): the landing page and the lessons of the
// written modules; anything not written yet shows a short "being written" page.
import { useEffect, useMemo } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import { Icon } from '../../components/Icon';
import { INTERVIEW, MODULES, STAGES, moduleBySlug, type Module } from '../../learn/ts/curriculum';
import { LANDING, LANDING_PREVIEW } from '../../learn/ts/landing';
import { INTERVIEW_HREF, LEARN_HOME, lessonHref, newTestHref, type LearnRoute } from '../../learn/ts/route';
import { useLearnProgress } from '../../learn/ts/progress';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { LESSON_COUNT, lessonsFor } from '../../learn/ts/lessons';
import { LessonPage } from './Lesson';
import { InterviewStart, ModuleQuizIntro, NewTest, Results, RunScreen } from './Quiz';
import { QUESTION_COUNT } from '../../learn/ts/questions';
import './Quiz.css';
import './LearnTs.css';
import './Lesson.css';


export default function LearnTs({ route }: { route: LearnRoute }) {
  const key = JSON.stringify(route);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.learn h1')?.focus({ preventScroll: true });
  }, [key]);
  // The question page has its own top bar (mockup 3); every other screen has the site header.
  if (route.screen === 'interview-run') {
    return (
      <div className="learn">
        <RunScreen />
      </div>
    );
  }
  return (
    <div className="learn">
      <SiteHeader current="learn-typescript" />
      {route.screen === 'landing' ? (
        <Landing />
      ) : route.screen === 'lesson' && lessonsFor(route.slug) ? (
        <LessonPage module={moduleBySlug(route.slug)!} lesson={route.lesson} />
      ) : route.screen === 'quiz' ? (
        <ModuleQuizIntro module={moduleBySlug(route.slug)!} />
      ) : route.screen === 'interview' ? (
        <InterviewStart />
      ) : route.screen === 'interview-new' ? (
        <NewTest mode={route.mode} />
      ) : route.screen === 'interview-results' ? (
        <Results />
      ) : (
        <BeingWritten route={route} />
      )}
    </div>
  );
}

function Landing() {
  const progress = useLearnProgress();
  const done = progress.completedCount;
  return (
    <main className="learn-main">
      <section className="learn-hero" aria-labelledby="learn-title">
        <div className="learn-hero__text">
          <span className="learn-kicker">{LANDING.kicker}</span>
          <h1 id="learn-title" className="learn-hero__title" tabIndex={-1}>
            {LANDING.title}
          </h1>
          <p className="learn-hero__intro">{LANDING.intro}</p>
          <div className="learn-hero__actions">
            <a className="learn-btn learn-btn--primary" href={lessonHref(MODULES[0].slug)}>
              {LANDING.start} <Icon name="arrow-right" size={18} />
            </a>
            <a className="learn-btn learn-btn--outline" href={INTERVIEW_HREF}>
              {LANDING.interview}
            </a>
          </div>
          <ul className="learn-stats" aria-label="The course in numbers">
            <li>
              <strong>{MODULES.length}</strong> modules
            </li>
            {LESSON_COUNT > 0 && (
              <li>
                <strong>{LESSON_COUNT}</strong> step-through lessons
              </li>
            )}
            {QUESTION_COUNT > 0 && (
              <li>
                <strong>{QUESTION_COUNT}</strong> senior-level MCQs
              </li>
            )}
          </ul>
        </div>
        <PreviewCard />
      </section>

      <section className="learn-path" aria-labelledby="learn-path-title">
        <div className="learn-path__head">
          <div>
            <h2 id="learn-path-title" className="learn-section-title">
              {LANDING.pathTitle}
            </h2>
            <p className="learn-muted learn-path__intro">{LANDING.pathIntro}</p>
          </div>
          <div className="learn-path__progress">
            <span className="learn-muted">
              {done} of {MODULES.length} modules complete
            </span>
            <div className="learn-bar" role="progressbar" aria-label={`${done} of ${MODULES.length} modules complete`} aria-valuemin={0} aria-valuemax={MODULES.length} aria-valuenow={done}>
              <div className="learn-bar__fill" style={{ width: `${Math.max(2, (done / MODULES.length) * 100)}%` }} />
            </div>
          </div>
        </div>
        <div className="learn-stages">
          {STAGES.map((stage) => (
            <section key={stage.id} className="learn-stage" aria-labelledby={`stage-${stage.id}`}>
              <h3 id={`stage-${stage.id}`} className={`learn-stage__label learn-stage__label--${stage.id}`}>
                Stage {stage.id} · {stage.name}
              </h3>
              <p className="learn-stage__blurb">{stage.blurb}</p>
              <ol className="learn-modules">
                {MODULES.filter((m) => m.stage === stage.id).map((m) => (
                  <li key={m.slug}>
                    <ModuleCard module={m} done={progress.isCompleted(m.slug)} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>

      <section className="learn-challenge" aria-labelledby="learn-challenge-title">
        <div className="learn-challenge__text">
          <span className="learn-challenge__kicker">{LANDING.challenge.kicker}</span>
          <h2 id="learn-challenge-title" className="learn-challenge__title">
            {LANDING.challenge.title}
          </h2>
          <p className="learn-challenge__intro">{LANDING.challenge.text}</p>
          <div className="learn-hero__actions">
            <a className="learn-btn learn-btn--light" href={newTestHref('mock')}>
              {LANDING.challenge.mock}
            </a>
            <a className="learn-btn learn-btn--ghost" href={newTestHref('sample')}>
              {LANDING.challenge.sample}
            </a>
          </div>
        </div>
        <div className="learn-challenge__facts">
          <ul className="learn-facts">
            <li>
              <strong>{INTERVIEW.mockQuestions}</strong> questions per mock
            </li>
            <li>
              <strong>{INTERVIEW.mockMinutes} min</strong> timed, or practice mode
            </li>
            <li>
              <strong>{MODULES.length}</strong> topics, one score each
            </li>
            <li>
              <strong>{INTERVIEW.readyPercent}%</strong> senior-ready target
            </li>
          </ul>
          <p className="learn-facts__note">{LANDING.challenge.note}</p>
        </div>
      </section>
    </main>
  );
}

function ModuleCard({ module: m, done }: { module: Module; done: boolean }) {
  return (
    <a className="learn-module" href={lessonHref(m.slug)}>
      <span className={`learn-module__num${done ? ' learn-module__num--done' : ''}`} aria-hidden="true">
        {done ? <Icon name="check" size={16} /> : m.n}
      </span>
      <span className="learn-module__text">
        <span className="learn-module__title">
          {m.title}
          {done && <span className="visually-hidden"> (completed)</span>}
        </span>
        <span className="learn-module__summary">{m.summary}</span>
      </span>
    </a>
  );
}

/** A still picture of one lesson step, so visitors see what a lesson looks like. Not interactive. */
function PreviewCard() {
  const p = LANDING_PREVIEW;
  const lines = useMemo(() => highlightLines(p.code, 'typescript'), [p.code]);
  return (
    <figure className="learn-preview" aria-label="What a lesson looks like: a still picture of one step">
      <figcaption className="learn-preview__head">
        <span className="learn-preview__title">{p.title}</span>
        <span className="learn-muted">What you will see</span>
      </figcaption>
      <pre className="learn-code code-area">
        <code>
          {lines.map((tokens, i) => (
            <span key={i} className={`learn-code__row${i + 1 === p.line ? ' learn-code__row--active' : ''}`}>
              <span className="learn-code__num" aria-hidden="true">
                {i + 1}
              </span>
              {colored(tokens)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <ul className="learn-boxes">
        {p.boxes.map((b) => (
          <li key={b.name} className={`learn-box${b.name === 'n' ? ' learn-box--wide' : ''}`}>
            <span className="learn-box__name">{b.name}</span>
            <code className="learn-box__value">{b.value}</code>
          </li>
        ))}
      </ul>
      <p className="learn-why">
        <strong>Why:</strong>{' '}
        {p.why.map((part, i) => ('code' in part ? <code key={i}>{part.code}</code> : <span key={i}>{part.text}</span>))}
      </p>
    </figure>
  );
}

/** Until a later phase builds it: say so, and offer the way back. */
function BeingWritten({ route }: { route: Exclude<LearnRoute, { screen: 'landing' }> }) {
  const m = 'slug' in route ? moduleBySlug(route.slug) : undefined;
  const title = m ? `Module ${m.n}: ${m.title}` : 'Senior Interview Challenge';
  return (
    <main className="learn-main learn-soon">
      <p className="learn-crumbs">
        <a href={LEARN_HOME}>Learn TypeScript</a>
      </p>
      <h1 className="learn-soon__title" tabIndex={-1}>
        {title}
      </h1>
      {m && <p className="learn-muted">{m.tagline}</p>}
      <p className="learn-soon__note">This part of the course is being written and arrives soon.</p>
      <a className="learn-btn learn-btn--outline" href={LEARN_HOME}>
        <Icon name="arrow-left" size={18} /> Back to Learn TypeScript
      </a>
    </main>
  );
}
