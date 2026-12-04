// A course's lesson (docs/mockups/2-lesson-generics.png, new-mockups/py-3-lesson-decorators.png; phones:
// docs/mockups/5-mobile-lesson.png), the same for every course (it reads the course from CourseContext).
// The module list on the left; the lesson: plain English, a real-life comparison, code to step
// through (the visualiser's look: line numbers, running line, boxes, Back / Next / auto-play via
// usePlayback), mistakes (Avoid / Better), a recap, the module quiz, previous / next.
import { Fragment, useMemo } from 'react';
import { Icon } from '../../components/Icon';
import type { BaseBox as StepBox, BaseLesson as Lesson, BaseStep as LessonStep, Module } from '../../learn/framework/types';
import type { CourseProgress } from '../../learn/framework/progress';
import type { Course } from '../../learn/framework/course';
import { useCourse, useProgress } from './CourseContext';
import { usePlayback } from '../../hooks/usePlayback';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { highlightLines } from '../../code/highlight';
import { hasContent } from '../../learn/framework/progress';
import { ProgressBar } from './ProgressBar';
import { useAnnounce } from './Confirm';
import { colored } from '../../code/Colored';

/** Text with `backtick` code marks. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}


/** Where a lesson's Previous / Next go: the next lesson, or across to the next written module. */
function neighbours(course: Course, m: Module, n: number, total: number) {
  const { lessonsFor } = course;
  const { lessonHref } = course.routes;
  const written = course.meta.modules.filter((x) => lessonsFor(x.slug));
  const at = written.findIndex((x) => x.slug === m.slug);
  const prevModule = written[at - 1];
  const nextModule = written[at + 1];
  const prev =
    n > 1 ? { href: lessonHref(m.slug, n - 1), label: lessonsFor(m.slug)!.lessons[n - 2].tab, kicker: `Lesson ${n - 1}` }
    : prevModule ? { href: lessonHref(prevModule.slug, lessonsFor(prevModule.slug)!.lessons.length), label: `Module ${prevModule.n}: ${prevModule.title}`, kicker: 'Previous module' }
    : null;
  const next =
    n < total ? { href: lessonHref(m.slug, n + 1), label: lessonsFor(m.slug)!.lessons[n].tab, kicker: `Lesson ${n + 1}` }
    : nextModule ? { href: lessonHref(nextModule.slug), label: `Module ${nextModule.n}: ${nextModule.title}`, kicker: 'Next module' }
    : null;
  return { prev, next };
}

export function LessonPage({ module: m, lesson: n }: { module: Module; lesson: number }) {
  const course = useCourse();
  const { meta } = course;
  const { home, lessonHref, quizHref } = course.routes;
  const content = course.lessonsFor(m.slug)!;
  const total = content.lessons.length;
  const at = Math.min(Math.max(n, 1), total);
  const lesson = content.lessons[at - 1];
  const progress = useProgress();
  const phone = useMediaQuery(PHONE_QUERY);
  const stage = course.stageOf(m);
  const { prev, next } = neighbours(course, m, at, total);

  // Nothing is marked by opening a lesson: the student finishes lessons and completes modules themselves.
  const { announce, region } = useAnnounce();
  const lessonDone = progress.isLessonFinished(m.slug, at);
  const moduleDone = progress.isCompleted(m.slug);
  const finishedHere = content.lessons.filter((_, i) => progress.isLessonFinished(m.slug, i + 1)).length;
  const toggleLesson = () => {
    progress.setLessonFinished(m.slug, at, !lessonDone);
    announce(lessonDone ? `Lesson ${at} marked as not finished.` : `Lesson ${at} finished.`);
  };
  const toggleModule = () => {
    progress.setModuleComplete(m.slug, !moduleDone);
    announce(moduleDone ? `Module ${m.n} marked as not complete.` : `Module ${m.n} marked complete.`);
  };

  return (
    <div className="lesson-layout">
      <ModuleNav current={m} progress={progress} />
      <main className="lesson-main">
        {region}
        {phone ? (
          <p className="lesson-phone-kicker">
            <a href={home}>{meta.label}</a> · Module {m.n} of {meta.modules.length} · {stage.name}
          </p>
        ) : (
          <nav className="lesson-crumbs" aria-label="Breadcrumb">
            <a href={home}>{meta.label}</a> <span aria-hidden="true">/</span> Stage {stage.id} · {stage.name} <span aria-hidden="true">/</span>{' '}
            <strong aria-current="page">{m.title}</strong>
          </nav>
        )}
        <h1 className="lesson-title" tabIndex={-1}>
          {phone ? m.title : `Module ${m.n}: ${m.title}`}
        </h1>
        {phone ? (
          <div className="lesson-phone-progress">
            <span className="learn-muted">
              Lesson {at} of {total}
            </span>
            <div className="learn-bar" role="progressbar" aria-label={`Lesson ${at} of ${total}`} aria-valuemin={1} aria-valuemax={total} aria-valuenow={at}>
              <div className="learn-bar__fill" style={{ width: `${(at / total) * 100}%` }} />
            </div>
          </div>
        ) : (
          <p className="lesson-tagline">{m.tagline}</p>
        )}
        <div className="lesson-status">
          <span className="learn-muted">
            {moduleDone ? (
              <>
                <Icon name="check" size={16} /> Module complete
              </>
            ) : (
              `${finishedHere} of ${total} lessons finished`
            )}
          </span>
          <button type="button" className="learn-text-btn" onClick={toggleModule}>
            {moduleDone ? 'Mark as not complete' : 'Mark module complete'}<span className="visually-hidden"> for Module {m.n}, {m.title}</span>
          </button>
        </div>
        <nav className="lesson-tabs" aria-label="Lessons in this module">
          {content.lessons.map((l, i) => (
            <a key={l.tab} className="lesson-tab" href={lessonHref(m.slug, i + 1)} aria-current={i + 1 === at ? 'page' : undefined}>
              {progress.isLessonFinished(m.slug, i + 1) && <Icon name="check" size={14} />}
              {i + 1} {l.tab}
              {progress.isLessonFinished(m.slug, i + 1) && <span className="visually-hidden"> (finished)</span>}
            </a>
          ))}
        </nav>

        <LessonBody key={`${m.slug}/${at}`} lesson={lesson} at={at} total={total} stepperFirst={phone} />

        <section className={`lesson-finish${lessonDone ? ' lesson-finish--done' : ''}`} aria-label="This lesson's status">
          <p className="lesson-finish__text">
            {lessonDone ? (
              <>
                <Icon name="check" size={18} /> You finished this lesson.
              </>
            ) : (
              'Done with this lesson? Mark it as finished to track your progress.'
            )}
          </p>
          <button type="button" className={lessonDone ? 'learn-text-btn' : 'learn-btn learn-btn--outline'} onClick={toggleLesson}>
            {lessonDone ? 'Mark as not finished' : 'Mark lesson as finished'}
          </button>
        </section>

        <section className="lesson-quiz" aria-labelledby="lesson-quiz-title">
          <div>
            <h2 id="lesson-quiz-title" className="lesson-quiz__title">
              Interviewers love this topic
            </h2>
            <p className="lesson-quiz__text">
              <Rich text={content.interview} />
            </p>
          </div>
          <a className="learn-btn learn-btn--primary" href={quizHref(m.slug)}>
            Take the {m.title} quiz <Icon name="arrow-right" size={18} />
          </a>
        </section>

        {phone && next && (
          <a className="lesson-upnext" href={next.href}>
            <span className="lesson-upnext__kicker">Up next</span>
            <span className="lesson-upnext__title">
              {next.kicker}: {next.label}
            </span>
          </a>
        )}
        <nav className="lesson-pager" aria-label="Previous and next">
          {prev ? (
            <a className="lesson-pager__link" href={prev.href}>
              <span className="lesson-pager__kicker">
                <Icon name="arrow-left" size={14} /> Previous
              </span>
              <span className="lesson-pager__label">
                {prev.kicker}: {prev.label}
              </span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a className="lesson-pager__link lesson-pager__link--next" href={next.href}>
              <span className="lesson-pager__kicker">
                Next <Icon name="arrow-right" size={14} />
              </span>
              <span className="lesson-pager__label">
                {next.kicker}: {next.label}
              </span>
            </a>
          )}
        </nav>
      </main>
    </div>
  );
}

function ModuleNav({ current, progress }: { current: Module; progress: CourseProgress }) {
  const { meta, routes } = useCourse();
  const MODULES = meta.modules;
  const { done, total } = progress.status;
  return (
    <aside className="lesson-nav" aria-label="Modules">
      <p className="lesson-nav__label">{meta.label}</p>
      <p className="lesson-nav__count">
        {done} of {total} complete
      </p>
      <ProgressBar label={`${done} of ${total} modules complete`} value={done} max={total} />
      <ol className="lesson-nav__list">
        {MODULES.map((m) => {
          const isDone = progress.isCompleted(m.slug);
          const isCurrent = m.slug === current.slug;
          return (
            <li key={m.slug}>
              {hasContent(meta, m) ? (
                <a className={`lesson-nav__item${isCurrent ? ' lesson-nav__item--current' : ''}`} href={routes.lessonHref(m.slug)} aria-current={isCurrent ? 'page' : undefined}>
                  <span className={`lesson-nav__mark${isDone ? ' lesson-nav__mark--done' : ''}${isCurrent ? ' lesson-nav__mark--current' : ''}`} aria-hidden="true">
                    {isDone ? <Icon name="check" size={14} /> : m.n}
                  </span>
                  <span>
                    {m.title}
                    {isDone && <span className="visually-hidden"> (completed)</span>}
                  </span>
                </a>
              ) : (
                <span className="lesson-nav__item lesson-nav__item--soon">
                  <span className="lesson-nav__mark" aria-hidden="true">
                    {m.n}
                  </span>
                  <span>
                    {m.title} <span className="learn-muted">(coming soon)</span>
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <a className="lesson-nav__challenge" href={routes.INTERVIEW_HREF}>
        Senior Interview Challenge <Icon name="arrow-right" size={18} />
      </a>
    </aside>
  );
}

function LessonBody({ lesson, at, total, stepperFirst }: { lesson: Lesson; at: number; total: number; stepperFirst: boolean }) {
  return (
    <>
      <p className="lesson-kicker">
        Lesson {at} of {total}: {lesson.title}
      </p>
      {/* Phones (mockup 5): the code to step through comes first, so the Back / Next bar at the bottom of
          the screen controls what is on screen. */}
      {stepperFirst && <Stepper lesson={lesson} />}
      <section aria-labelledby="lesson-plain">
        <h2 id="lesson-plain" className="lesson-h2">
          In plain English
        </h2>
        {lesson.plain.map((p, i) => (
          <p key={i} className="lesson-p">
            <Rich text={p} />
          </p>
        ))}
        <aside className="lesson-life" aria-label={`Real-life comparison: ${lesson.comparison.title}`}>
          <p className="lesson-life__title">Real-life comparison: {lesson.comparison.title}</p>
          <p>
            <Rich text={lesson.comparison.text} />
          </p>
        </aside>
        {lesson.extra?.map((b) => (
          <figure key={b.label} className="lesson-extra">
            <figcaption className="lesson-extra__label">{b.label}</figcaption>
            <pre className="lesson-extra__code" tabIndex={0} aria-label={b.label}>
              <code>{b.code}</code>
            </pre>
          </figure>
        ))}
      </section>
      {!stepperFirst && <Stepper lesson={lesson} />}
      <section aria-labelledby="lesson-mistakes">
        <h2 id="lesson-mistakes" className="lesson-h2">
          Mistakes people make
        </h2>
        <div className="lesson-mistakes">
          {lesson.mistakes.map((mk) => (
            <article key={mk.title} className="lesson-mistake">
              <h3 className="lesson-mistake__title">{mk.title}</h3>
              <p className="lesson-mistake__why">
                <Rich text={mk.why} />
              </p>
              <div className="lesson-code-tag lesson-code-tag--avoid">
                <span className="lesson-code-tag__label">Avoid</span>
                <pre tabIndex={0} aria-label={`Avoid: ${mk.title}`}>
                  <code>{mk.avoid}</code>
                </pre>
              </div>
              <div className="lesson-code-tag lesson-code-tag--better">
                <span className="lesson-code-tag__label">Better</span>
                <pre tabIndex={0} aria-label={`Better: ${mk.title}`}>
                  <code>{mk.better}</code>
                </pre>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="lesson-recap" className="lesson-recap">
        <h2 id="lesson-recap" className="lesson-h2">
          Recap
        </h2>
        <ul>
          {lesson.recap.map((r) => (
            <li key={r}>
              <Rich text={r} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** Longest line (characters) that fits beside the explanation; wider code is stacked above it. */
const WIDE_CODE = 44;

function Box({ box }: { box: StepBox }) {
  const label = useCourse().boxKindLabel[box.kind];
  return (
    <li className={`lesson-box${box.value.length > 14 ? ' lesson-box--wide' : ''}`}>
      <span className="lesson-box__name">
        {box.name}
        {label && <span className="lesson-box__kind"> · {label}</span>}
      </span>
      <code className="lesson-box__value">{box.value}</code>
    </li>
  );
}

/** "Step through it": the code with its running line, the boxes and what happens, Back / Next / auto-play. */
function Stepper({ lesson }: { lesson: Lesson }) {
  const pb = usePlayback(lesson.steps.length);
  const step: LessonStep = lesson.steps[pb.index];
  const lang = useCourse().meta.codeLang;
  const lines = useMemo(() => highlightLines(lesson.code, lang), [lesson.code, lang]);
  const last = lesson.steps.length - 1;
  // Wide code (real code often is) gets the full width, with the explanation and boxes below it.
  const wide = Math.max(...lesson.code.split('\n').map((l) => l.length)) > WIDE_CODE;
  return (
    <section aria-labelledby="lesson-step" className="lesson-stepper">
      <div className="lesson-stepper__head">
        <h2 id="lesson-step" className="lesson-h2">
          Step through it
        </h2>
        <p className="learn-muted lesson-stepper__where">
          Step {pb.index + 1} of {lesson.steps.length} · line {step.line} is running
        </p>
      </div>
      <div className={`lesson-stepper__grid${wide ? ' lesson-stepper__grid--stacked' : ''}`}>
        <pre className="learn-code code-area lesson-stepper__code" aria-label="The lesson's code">
          <code>
            {lines.map((tokens, i) => (
              <span key={i} className={`learn-code__row${i + 1 === step.line ? ' learn-code__row--active' : ''}`} aria-current={i + 1 === step.line ? 'step' : undefined}>
                <span className="learn-code__num" aria-hidden="true">
                  {i + 1}
                </span>
                {colored(tokens)}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
        <div className="lesson-stepper__side">
          <div className="lesson-happens" aria-live="polite" aria-atomic="true">
            <span className="visually-hidden">
              Step {pb.index + 1} of {lesson.steps.length}, line {step.line}.{' '}
            </span>
            <strong>What happens:</strong> <Rich text={step.text} />
          </div>
          {step.boxes.length > 0 && (
            <ul className="lesson-boxes" aria-label="Boxes at this step">
              {step.boxes.map((b, i) => (
                <Box key={`${b.name}-${b.kind}-${i}`} box={b} />
              ))}
            </ul>
          )}
          <div className="lesson-controls">
            <button type="button" className="learn-btn learn-btn--outline lesson-controls__btn" onClick={pb.back} disabled={pb.index === 0}>
              <Icon name="arrow-left" size={18} /> Back
            </button>
            <button type="button" className="learn-btn learn-btn--primary lesson-controls__btn" onClick={pb.next} disabled={pb.index === last}>
              Next step <Icon name="arrow-right" size={18} />
            </button>
            <button type="button" className="lesson-autoplay" aria-pressed={pb.playing} onClick={pb.togglePlay}>
              Auto-play {pb.playing ? 'on' : 'off'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
