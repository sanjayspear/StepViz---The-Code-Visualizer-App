# Learn TypeScript: implementation plan

Owner's brief, 2026-12-04. Look and layout: `docs/new-mockups/1-landing.png` to `5-mobile-lesson.png`.

## What exists and is reused

- React 19 + Vite + TypeScript, plain CSS with tokens (`src/styles/tokens.css`), hash routes
  (`#/practice/...`), so a refresh on GitHub Pages always works (no server rewrites needed).
- `SiteHeader` (one header on every page, phone menu): gets "Learn TypeScript" + a NEW badge
  between Examples and How it works.
- Code display: `highlightLines` + `colored` (syntax colors), the `.code-area` light / dark code
  theme, the running-line style of the step view, `usePlayback` (Back / Next / Play, auto-stop).
- Progress storage pattern of `src/practice/progress.ts` (versioned JSON in localStorage, every
  read and write in try/catch). Practice (`docs/320-questions.pdf`) is coding exercises; this
  course is concepts + MCQs, so nothing is duplicated.

## Routes (all hash routes)

| Address | Screen |
|---|---|
| `#/learn/typescript` | Landing (mockup 1) |
| `#/learn/typescript/m/<module>` | Module's first lesson |
| `#/learn/typescript/m/<module>/<lesson>` | Lesson (mockups 2, 5) |
| `#/learn/typescript/quiz/<module>` | Module quiz (8 questions from the bank) |
| `#/learn/typescript/interview` | Interview challenge start (practice or timed mock) |
| `#/learn/typescript/interview/run` | Question page (mockup 3) |
| `#/learn/typescript/interview/results` | Results (mockup 4) |

## Folders

```
src/learn/ts/
  curriculum.ts        stages and the 12 modules (titles, summaries) - content, no UI
  lessons/m01.ts ...   one file per module: lessons (text, comparison, steps, mistakes, recap)
  questions/m01.ts ... ~10 interview questions per module
  types.ts             the content data model
  route.ts             parse / build the addresses above
  progress.ts          localStorage (stepviz.learnts.v1): lessons seen, modules done, quiz history
  quiz.ts              scoring, topic scores, study-next, weak-topic retake, mock drawing (pure)
src/screens/LearnTs/   Landing, Lesson, Quiz / Question, Results (+ one CSS file)
tests/learnts-*.spec.ts
```

## Data model (src/learn/ts/types.ts)

- Lesson: `id`, `title`, `plain` (paragraphs), `comparison {title, text}`, `code`, `steps[]`
  (`line`, `boxes [{name, value}]`, `text`), `mistakes [{title, why, avoid, better}]`, `recap[]`.
- Question: `id`, `module`, `difficulty`, `kind` (code-reading / trade-off / debugging /
  best-practice), `tags`, `prompt`, `code?`, `options[4]`, `answer`, `why` (right answer) and
  `whyNot[3]` (each wrong option), `lesson` (link back).

## Lesson steps and verification

Most lesson steps are about types (mockup boxes: `T = number`, `n = number | undefined`), which do
not exist when code runs. So a lesson's steps are written in its data file (line, boxes, text), shown
with the step view's look and `usePlayback`, and every claim is checked by tests with the real
TypeScript compiler (5.9.3, already a dependency):

- every lesson snippet, mistake (Avoid / Better) and question snippet compiles, or fails with the
  exact error the content says it does (TS error code + line);
- every type shown in a step box is the type the compiler reports for that name;
- every interview question that is about what code does or what type it has carries a compiled
  check (for example `Expect<Equal<...>>` type tests) that proves the correct option and rules out
  the others.

Trade-off and best-practice questions have no single compilable fact. Their code is still compiled,
and their explanations stick to documented TypeScript behaviour.

## Phases (commit after each; stop for "continue")

1. Routes, nav item, landing page (with the 12-module curriculum data and progress storage).
2. Lesson template + module 1 end to end (compiler-checked).
3. Quiz engine (practice, timed mock of 60 questions in 90 min, 5 per module, navigator, flag,
   skip, timer), question page, results page, module quizzes (8 questions).
4. Modules 2 to 12 content.
5. The 120 questions.
6. Mobile polish, accessibility pass, tests (scoring, storage).

## Decisions taken (tell me if you want otherwise)

- The landing page's step card is a static illustration (not a second editor), its types
  compiler-checked; the owner rejected an interactive preview on Home.
- The landing stats are counted from the data (a stat with nothing behind it yet is hidden), so they
  never claim more than exists.
- Timed mock: 60 of the 120 questions, 5 per module, mixed difficulty, new draw each time.
- Progress key: `stepviz.learnts.v1` (lessons seen, modules done, quiz and mock history; never code).
- Stage colors: green / blue / red / purple labels from the mockup, each at least 4.5:1.

## Status

All six phases are done (landing, lesson template, quiz engine and screens, all 12 modules, the 120 questions, mobile polish and the accessibility pass).

## Needed before Phase 4 (approved and done)

Modules 9 and 12 use Zod, React, Express and Jest. To compile those snippets against the real
libraries, the tests need their types as dev dependencies (not shipped to the site): `zod`,
`@types/express`, `@types/jest` (`@types/react` and `@types/node` are already there). The other way is
small hand-written stand-ins, which would not prove anything about the real libraries.
