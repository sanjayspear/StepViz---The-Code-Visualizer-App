// Learn (owner, 2026-12-04): the hub of every course (docs/new-mockups/py-1-hub.png) and each course's
// screens (landing, lessons, quizzes, the Senior Interview Challenge). This chunk holds the shared
// screens; each course's content is its own download, fetched when that course is first opened, so
// Home and the hub download no course content.
import { useEffect, useMemo, useState } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import { Icon } from '../../components/Icon';
import { ComingSoonButton } from '../../components/ComingSoon';
import { INTERVIEW } from '../../learn/framework/interview';
import type { Course } from '../../learn/framework/course';
import type { LearnRoute } from '../../learn/framework/route';
import { courseRoutes } from '../../learn/framework/route';
import { hasContent, primaryLabel, STATE_WORD, useCourseProgress } from '../../learn/framework/progress';
import { clearSession } from '../../learn/framework/quiz';
import { ConfirmDialog, useAnnounce } from './Confirm';
import { ProgressBar } from './ProgressBar';
import type { CourseId, CourseMeta, Module } from '../../learn/framework/types';
import { COURSE_METAS, metaOf, type LearnAddress } from '../../learn/courses';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { CourseContext, useCourse, useProgress } from './CourseContext';
import { LessonPage } from './Lesson';
import { InterviewStart, ModuleQuizIntro, NewTest, Results, RunScreen } from './Quiz';
import './Quiz.css';
import './Learn.css';
import './Lesson.css';

/** Each course's content, its own chunk. A course not listed here is still being written. */
const LOADERS: Partial<Record<CourseId, () => Promise<Course>>> = {
  typescript: () => import('../../learn/ts/LearnTsCourse').then((m) => m.COURSE),
  python: () => import('../../learn/py/LearnPyCourse').then((m) => m.COURSE),
};
const loaded = new Map<CourseId, Course>();

type Load = { state: 'loading' } | { state: 'ready'; course: Course } | { state: 'unwritten' } | { state: 'failed' };

/** The course's content (null on the hub: nothing is downloaded there). */
function useLoadedCourse(id: CourseId | null): Load {
  const now = (): Load => (!id ? { state: 'unwritten' } : loaded.has(id) ? { state: 'ready', course: loaded.get(id)! } : LOADERS[id] ? { state: 'loading' } : { state: 'unwritten' });
  const [load, setLoad] = useState<Load>(now);
  useEffect(() => {
    setLoad(now());
    const loader = id ? LOADERS[id] : undefined;
    if (!id || loaded.has(id) || !loader) return;
    let live = true;
    loader().then(
      (course) => {
        loaded.set(id, course);
        if (live) setLoad({ state: 'ready', course });
      },
      () => live && setLoad({ state: 'failed' }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // Right after a switch to another course the state still holds the previous one until the effect runs:
  // never hand that course's content (or its test in progress) to the new course's screens.
  if (load.state === 'ready' && load.course.meta.id !== id) return now();
  return load;
}

export default function Learn({ address }: { address: LearnAddress }) {
  const course = address.hub ? null : address.course;
  const load = useLoadedCourse(course);
  const key = JSON.stringify(address) + (address.hub ? '' : load.state);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.learn h1')?.focus({ preventScroll: true });
  }, [key]);

  if (address.hub) {
    return (
      <div className="learn">
        <SiteHeader current="learn" />
        <Hub />
      </div>
    );
  }
  const meta = metaOf(address.course);
  const { route } = address;
  if (load.state !== 'ready') {
    return (
      <div className="learn">
        <SiteHeader current="learn" />
        {load.state === 'loading' ? (
          <p className="learn-loading">Loading…</p>
        ) : load.state === 'failed' ? (
          <Unavailable meta={meta} text="This course could not load. Check the internet connection, then reload the page." />
        ) : (
          <BeingWritten meta={meta} route={route} />
        )}
      </div>
    );
  }
  return (
    // A new course mounts its screens afresh, so no state (such as a test in progress) crosses courses.
    <CourseContext.Provider key={load.course.meta.id} value={load.course}>
      <CourseScreen route={route} />
    </CourseContext.Provider>
  );
}

function CourseScreen({ route }: { route: LearnRoute }) {
  const course = useCourse();
  // A course whose question bank is not written yet: its quiz and challenge pages say so.
  const noBank = course.questionCount === 0 && route.screen !== 'landing' && route.screen !== 'lesson';
  if (noBank) {
    return (
      <div className="learn">
        <SiteHeader current="learn" />
        <BeingWritten meta={course.meta} route={route} />
      </div>
    );
  }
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
      <SiteHeader current="learn" />
      {route.screen === 'landing' ? (
        <Landing />
      ) : route.screen === 'lesson' && course.lessonsFor(route.slug) ? (
        <LessonPage module={course.moduleBySlug(route.slug)!} lesson={route.lesson} />
      ) : route.screen === 'quiz' ? (
        <ModuleQuizIntro module={course.moduleBySlug(route.slug)!} />
      ) : route.screen === 'interview' ? (
        <InterviewStart />
      ) : route.screen === 'interview-new' ? (
        <NewTest mode={route.mode} />
      ) : route.screen === 'interview-results' ? (
        <Results />
      ) : (
        <BeingWritten meta={course.meta} route={route} />
      )}
    </div>
  );
}

// ---- the hub ----------------------------------------------------------------------------------------------

function Hub() {
  return (
    <main className="learn-main learn-hub">
      <h1 className="learn-hub__title" tabIndex={-1}>
        Learn
      </h1>
      <p className="learn-hub__intro">Pick a course. Each one has twelve modules, step-through lessons, and a senior interview challenge to prove it.</p>
      <ul className="learn-hub__courses">
        {COURSE_METAS.map((m) => (
          <li key={m.id}>
            <CourseCard meta={m} />
          </li>
        ))}
      </ul>
      <section className="learn-hub__more" aria-labelledby="learn-hub-more">
        <div>
          <h2 id="learn-hub-more" className="learn-hub__more-title">
            More courses are on the way
          </h2>
          <p className="learn-hub__more-text">Each new course reuses the same lessons, quizzes and progress tracking, so everything feels familiar.</p>
        </div>
        <ComingSoonButton className="learn-btn learn-btn--ghost" align="end">
          Suggest a course
        </ComingSoonButton>
      </section>
    </main>
  );
}

function CourseCard({ meta }: { meta: CourseMeta }) {
  const progress = useCourseProgress(meta);
  const { status } = progress;
  const { done, total } = status;
  const routes = courseRoutes(meta.home);
  const lines = useMemo(() => highlightLines(meta.hub.code, meta.codeLang), [meta]);
  const titleId = `learn-course-${meta.id}`;
  const [confirming, setConfirming] = useState(false);
  const [keepHistory, setKeepHistory] = useState(false);
  const { announce, region } = useAnnounce();
  const label = primaryLabel(status);
  return (
    <article className="learn-course" aria-labelledby={titleId}>
      <div className="learn-course__head">
        <h2 id={titleId} className="learn-course__title">
          <a className="learn-course__home" href={meta.home}>
            {meta.name}
          </a>
        </h2>
        <span className={`learn-course__badge learn-course__badge--${status.state}`}>{STATE_WORD[status.state]}</span>
      </div>
      <p className="learn-course__text">{meta.hub.text}</p>
      <pre className="learn-code code-area learn-course__code" aria-label={`A taste of ${meta.name}`}>
        <code>
          {lines.map((tokens, i) => (
            <span key={i} className={`learn-code__row${i + 1 === meta.hub.activeLine ? ' learn-code__row--active' : ''}`}>
              {colored(tokens)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <ul className="learn-course__chips" aria-label={`${meta.name} course topics`}>
        {meta.hub.chips.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="learn-course__progress">
        <span className="learn-muted">
          {done} of {total} modules complete
        </span>
        <ProgressBar label={`${meta.name}: ${done} of ${total} modules complete`} value={done} max={total} />
      </div>
      <div className="learn-course__actions">
        <a className="learn-btn learn-btn--primary" href={routes.lessonHref(status.next.slug)} data-primary>
          {label}
          <span className="visually-hidden"> of {meta.label}</span>
        </a>
        <a className="learn-course__link" href={routes.INTERVIEW_HREF}>
          Senior Interview Challenge<span className="visually-hidden"> in {meta.name}</span> <Icon name="arrow-right" size={16} />
        </a>
      </div>
      <div className="learn-course__reset">
        <button type="button" className="learn-text-btn" onClick={() => setConfirming(true)}>
          Reset progress<span className="visually-hidden"> of {meta.name}</span>
        </button>
      </div>
      {region}
      <ConfirmDialog
        open={confirming}
        title={`Reset all ${meta.name} progress? This cannot be undone.`}
        confirmLabel="Reset"
        onClose={() => {
          setConfirming(false);
          setKeepHistory(false);
        }}
        onConfirm={() => {
          progress.reset(keepHistory);
          if (!keepHistory) clearSession(meta.sessionKey);
          announce(`${meta.name} progress reset${keepHistory ? ', quiz history kept' : ''}.`);
        }}
      >
        <p className="learn-dialog__text">Finished lessons and completed modules are cleared. Other courses are not touched.</p>
        <label className="learn-dialog__check">
          <input type="checkbox" checked={keepHistory} onChange={(e) => setKeepHistory(e.target.checked)} />
          Keep my quiz history
        </label>
      </ConfirmDialog>
    </article>
  );
}

// ---- a course's landing page ----------------------------------------------------------------------------

function Landing() {
  const course = useCourse();
  const { meta, landing: LANDING, routes } = course;
  const MODULES = meta.modules;
  const progress = useProgress();
  const { done, total } = progress.status;
  const { announce, region } = useAnnounce();
  return (
    <main className="learn-main">
      {region}
      <section className="learn-hero" aria-labelledby="learn-title">
        <div className="learn-hero__text">
          <span className="learn-kicker">{LANDING.kicker}</span>
          <h1 id="learn-title" className="learn-hero__title" tabIndex={-1}>
            {LANDING.title}
          </h1>
          <p className="learn-hero__intro">{LANDING.intro}</p>
          <div className="learn-hero__actions">
            <a className="learn-btn learn-btn--primary" href={routes.lessonHref(MODULES[0].slug)}>
              {LANDING.start} <Icon name="arrow-right" size={18} />
            </a>
            <a className="learn-btn learn-btn--outline" href={routes.INTERVIEW_HREF}>
              {LANDING.interview}
            </a>
          </div>
          <ul className="learn-stats" aria-label="The course in numbers">
            <li>
              <strong>{MODULES.length}</strong> modules
            </li>
            {course.lessonCount > 0 && (
              <li>
                <strong>{course.lessonCount}</strong> step-through lessons
              </li>
            )}
            {course.questionCount > 0 && (
              <li>
                <strong>{course.questionCount}</strong> senior-level MCQs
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
              {done} of {total} modules complete
            </span>
            <ProgressBar label={`${done} of ${total} modules complete`} value={done} max={total} />
          </div>
        </div>
        <div className="learn-stages">
          {meta.stages.map((stage) => (
            <section key={stage.id} className="learn-stage" aria-labelledby={`stage-${stage.id}`}>
              <h3 id={`stage-${stage.id}`} className={`learn-stage__label learn-stage__label--${stage.id}`}>
                Stage {stage.id} · {stage.name}
              </h3>
              <p className="learn-stage__blurb">{stage.blurb}</p>
              <ol className="learn-modules">
                {MODULES.filter((m) => m.stage === stage.id).map((m) => (
                  <li key={m.slug}>
                    <ModuleCard
                      module={m}
                      ready={hasContent(meta, m)}
                      done={progress.isCompleted(m.slug)}
                      href={routes.lessonHref(m.slug)}
                      onUncomplete={() => {
                        progress.setModuleComplete(m.slug, false);
                        announce(`Module ${m.n}, ${m.title}, marked as not complete.`);
                      }}
                    />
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
            <a className="learn-btn learn-btn--light" href={routes.newTestHref('mock')}>
              {LANDING.challenge.mock}
            </a>
            <a className="learn-btn learn-btn--ghost" href={routes.newTestHref('sample')}>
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

function ModuleCard({ module: m, ready, done, href, onUncomplete }: { module: Module; ready: boolean; done: boolean; href: string; onUncomplete: () => void }) {
  const inner = (
    <>
      <span className={`learn-module__num${done ? ' learn-module__num--done' : ''}`} aria-hidden="true">
        {done ? <Icon name="check" size={16} /> : m.n}
      </span>
      <span className="learn-module__text">
        <span className="learn-module__title">
          {m.title}
          {done && <span className="visually-hidden"> (completed)</span>}
        </span>
        <span className="learn-module__summary">{ready ? m.summary : 'Coming soon'}</span>
      </span>
    </>
  );
  if (!ready) return <div className="learn-module learn-module--soon">{inner}</div>;
  return (
    <div className="learn-module-wrap">
      <a className="learn-module" href={href}>
        {inner}
      </a>
      {done && (
        <button type="button" className="learn-text-btn learn-module__undo" onClick={onUncomplete}>
          Mark as not complete<span className="visually-hidden"> for Module {m.n}, {m.title}</span>
        </button>
      )}
    </div>
  );
}

/** A still picture of one lesson step, so visitors see what a lesson looks like. Not interactive. */
function PreviewCard() {
  const { preview: p, meta } = useCourse();
  const lines = useMemo(() => highlightLines(p.code, meta.codeLang), [p.code, meta.codeLang]);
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
          <li key={b.name} className={`learn-box${b.wide ? ' learn-box--wide' : ''}`}>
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

/** A part not written yet: say so, and offer the way back. */
function BeingWritten({ meta, route }: { meta: CourseMeta; route: LearnRoute }) {
  const m = 'slug' in route ? meta.modules.find((x) => x.slug === route.slug) : undefined;
  const title = m ? `Module ${m.n}: ${m.title}` : route.screen === 'landing' ? meta.label : 'Senior Interview Challenge';
  return <Unavailable meta={meta} title={title} tagline={m?.tagline} text="This part of the course is being written and arrives soon." />;
}

function Unavailable({ meta, title = meta.label, tagline, text }: { meta: CourseMeta; title?: string; tagline?: string; text: string }) {
  const atHome = title === meta.label;
  const back = atHome ? { href: '#/learn', label: 'Back to Learn' } : { href: meta.home, label: `Back to ${meta.label}` };
  return (
    <main className="learn-main learn-soon">
      <p className="learn-crumbs">
        <a href={atHome ? '#/learn' : meta.home}>{atHome ? 'Learn' : meta.label}</a>
      </p>
      <h1 className="learn-soon__title" tabIndex={-1}>
        {title}
      </h1>
      {tagline && <p className="learn-muted">{tagline}</p>}
      <p className="learn-soon__note">{text}</p>
      <a className="learn-btn learn-btn--outline" href={back.href}>
        <Icon name="arrow-left" size={18} /> {back.label}
      </a>
    </main>
  );
}
