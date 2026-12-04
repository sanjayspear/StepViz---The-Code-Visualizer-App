// Screen 5: How it works (spec page 15, "optional static page"). Same layout as the reference;
// the owner chose (2026-12-02) to keep only the parts for students, with text that is true of the
// app as built: the pipeline, exact traces in every language, safety and limits. The
// reference's "Suggested tech" and "Build order" are notes for builders and are left out.
// Brought up to date 2026-12-04 (owner: "How it works is outdated"): TypeScript, Run, share links,
// what is stored, and how Practice and Learn use the same sandbox.
import { useEffect, useRef } from 'react';
import { SiteHeader } from '../../components/SiteHeader';
import './HowItWorks.css';

const PIPELINE = [
  { title: 'Paste', text: 'You paste code or pick an example, and choose its language.' },
  { title: 'Run safely', text: 'Your code runs in a locked-down sandbox in your browser, with a time limit and a step cap.' },
  { title: 'Record the trace', text: 'After every line we save: line number, variables, call stack, output.' },
  { title: 'Explain', text: 'Built-in rules add a plain-English reason and a real-life comparison to each step.' },
  { title: 'Animate', text: 'The screen replays the steps with Back, Next and Play.' },
];

const SAFETY = [
  { label: 'Sandboxed', text: 'your code never runs on a server. It runs inside your browser, in a worker with no network or file access.' },
  { label: 'Infinite loops', text: 'a step cap (2,000 steps) and a time limit (5 seconds) stop the run, and you see a friendly "check that every loop can end" message.' },
  { label: 'Input and big programs', text: 'a program that reads input gets a small box to type into first, and a program too long for the step cap is stopped with the same friendly message.' },
  { label: 'Run (output only)', text: 'Run shows just what your program prints, without recording steps, so there is no step cap; the 5-second limit and the Stop button still apply.' },
  { label: 'Your data', text: 'your code is never saved. A share link carries the code inside the link itself, in the part after #, which browsers do not send to our site. Your Practice and Learn progress stays in this browser only.' },
];

const BEYOND = [
  { label: 'Practice', text: '320 coding questions. Your answer is tested in the same sandbox, in your browser, and a worked answer is there when you want it.' },
  { label: 'Learn', text: 'courses in TypeScript and Python. Lesson steps come from the same engine that runs your code, and every example and interview answer is checked with the real TypeScript compiler or real Python before it reaches you.' },
];

export function HowItWorks() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
    <SiteHeader current="how-it-works" />
    <main className="how">
      <h1 className="how__title" ref={titleRef} tabIndex={-1}>
        How StepViz works
      </h1>
      <p className="how__sub">
        What happens between pasting your code and watching it run, one step at a time, how we keep your code safe, and how
        Practice and Learn build on the same engine.
      </p>

      <section className="how__section" aria-labelledby="how-pipeline">
        <h2 id="how-pipeline" className="how__heading">
          1 · The pipeline
        </h2>
        <ol className="how-pipeline">
          {PIPELINE.map((s, i) => (
            <li key={s.title} className="how-card how-step">
              <span className="how-step__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="how-step__title">{s.title}</h3>
              <p className="how-step__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="how__section" aria-labelledby="how-exact">
        <h2 id="how-exact" className="how__heading">
          2 · Exact trace in every language
        </h2>
        <div className="how-card how-exact">
          <span className="how-exact__pill">Exact trace · Python, JavaScript, TypeScript, Java, C++, C</span>
          <p className="how-exact__text">
            The real program runs and we record what really happened. Always correct. Runs in your browser, so your code is
            not sent anywhere. TypeScript is first checked with the real TypeScript compiler, so type mistakes show up with
            their line before anything runs.
          </p>
          <p className="how-exact__note">
            Limits: StepViz runs the parts of each language that beginners use. If your code uses something it can't run yet,
            it tells you which line.
          </p>
        </div>
      </section>

      <section className="how__section" aria-labelledby="how-safety">
        <h2 id="how-safety" className="how__heading">
          3 · Safety and limits
        </h2>
        <ul className="how-card how-safety">
          {SAFETY.map((s) => (
            <li key={s.label} className="how-safety__row">
              <strong>{s.label}:</strong> {s.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="how__section" aria-labelledby="how-beyond">
        <h2 id="how-beyond" className="how__heading">
          4 · Practice and Learn
        </h2>
        <ul className="how-card how-safety">
          {BEYOND.map((s) => (
            <li key={s.label} className="how-safety__row">
              <strong>{s.label}:</strong> {s.text}
            </li>
          ))}
        </ul>
      </section>
    </main>
    </>
  );
}
