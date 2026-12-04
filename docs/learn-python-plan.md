# Learn Python: plan

Owner's brief, 2026-12-04. Design: docs/new-mockups/py-1-hub.png (Learn hub), py-2-landing.png,
py-3-lesson-decorators.png, py-4-interview-question.png; results and phones reuse the TypeScript
course's 4-results.png and 5-mobile-lesson.png (now in docs/mockups/). The course targets Python 3.12
or later and says so.

## 1. Share, do not copy: the course framework

Today the TypeScript course's screens import its content directly (`src/learn/ts/...`) and write
"Learn TypeScript", `#/learn/typescript`, `stepviz.learnts.*` and the `typescript` highlighter in many
places. The refactor (Phase 1, its own commit) makes one framework that any course plugs into:

```
src/learn/framework/        shared, no course content
  types.ts                  CourseMeta, Course, and the base shapes of a lesson, step, box, mistake,
                            question (each course's own types extend them)
  route.ts                  routes of any course (#/learn/<course>/...), parsing, href builders
  progress.ts               progress storage for a given key (try/catch on every read and write)
  quiz.ts                   the quiz engine (drawing, sessions, scoring, verdict, study next, weak
                            topics), made for a course's modules and session key
  course.ts                 defineCourse(): content + meta -> the object the screens use
  interview.ts              INTERVIEW (60 questions, 90 min, 5 per module, 80%, 8 per module quiz)
src/learn/courses.ts        the course list (meta only: names, modules, hub card) and #/learn parsing,
                            in the main bundle so routes and the hub need no course download
src/learn/ts/               TypeScript: meta.ts, curriculum, landing, lessons, questions, and
                            LearnTsCourse.ts (the course object, its own download). route.ts,
                            progress.ts and quiz.ts stay as thin bindings so existing imports and
                            tests work unchanged.
src/learn/py/               Python: the same files (LearnPyCourse.ts is its own download)
src/screens/Learn/          the shared screens: hub, landing, lesson, quiz, results (moved from
                            src/screens/LearnTs, reading the course from a React context)
```

Course-specific parts live only in `src/learn/<course>/`: content, copy (landing, challenge intro),
the code language, box labels, storage keys, the hub card. TypeScript looks and behaves exactly as
before; its tests keep passing (only the nav tests change, because the nav item changes).

## 2. Navigation and routes

- The header's "Learn TypeScript" becomes "Learn" (NEW badge kept), linking to the hub `#/learn`, and is
  the current page on the hub and on every page of both courses.
- Hub (py-1-hub.png): "Learn", a card per course (title, IN PROGRESS / NEW badge, text, code, chips,
  "4 of 12 modules complete", "Continue: Module 5, Generics" or "Start Module 1", "Senior Interview
  Challenge →"), and the dark "More courses are on the way" panel. The hub reads both courses' progress
  from storage only (no course content downloaded).
- `#/learn/typescript/...` unchanged. Python mirrors it: `#/learn/python`, `/m/<module>/<lesson>`,
  `/quiz/<module>`, `/interview`, `/interview/run`, `/interview/results`, `/interview/new/<mode>`.
- Storage: `stepviz.learnpy.v1` (progress) and `stepviz.learnpy.session.v1` (the test in progress), the
  same shape as TypeScript's; every read and write in try/catch.
- Downloads: the shared screens are one chunk; each course's content is its own chunk
  (`LearnTsCourse`, `LearnPyCourse`), loaded only when that course is opened.

## 3. Python lessons: real runs, not hand-written steps

Python really runs in StepViz, so a runnable lesson's steps come from the engine, not from the author:

- A lesson has `code` and, when runnable, no hand-written steps. `npm run learnpy` runs every runnable
  lesson through StepViz's own engine (src/runner/tracer.py in Pyodide, exactly what the visualiser
  runs) and writes the recording (line, frames, output, step kind) to src/learn/py/lessons/traces.json.
  The lesson page shows those steps at once, with no 6 MB Python download. Real CPython then runs the
  same code and must print the same output, so the engine and CPython 3.12+ agree.
- The author adds only the "What happens" words for chosen steps (`notes: { 4: '...' }`); other steps
  use StepViz's rule-based explainer, as in the visualiser. Boxes come from the recording: the running
  frame's variables that are new or changed on that step (names without a value yet are left out), and
  what that step printed.
- A test re-runs every lesson and fails when the generated file is out of date, so the words can never
  drift from what the code does.
- Lessons that cannot run in the browser (threads, asyncio timing, files, third-party packages) use
  authored steps like the TypeScript course, marked `runs: false`; their code is still checked by
  CPython (it must at least compile, and run where the test can run it).

## 4. Checking with real Python

- tests/learnpy/python.ts runs `python3` (3.12+). Every lesson snippet, mistake (Avoid / Better),
  landing card, question snippet and question check runs or compiles with real Python; a check states
  the exact output, or the exception, that proves the right option.
- No python3 locally: those tests are skipped with a clear message. In CI they are required:
  .github/workflows/learn-python.yml runs them with Python 3.12 (actions/setup-python) with CI set, so a
  missing python3 fails instead of skipping.
- Mistakes: each Avoid states the exception it raises or what it prints, each Better what it prints
  (with optional hidden `context` before and `after` it); a guard test proves a wrong claim is caught.
- No answer may depend on the Python version unless the question states the version.

## 5. Phases (one commit each; stop after each for "continue") — all six done (2026-12-04)

1. Framework refactor (TypeScript unchanged, all its tests pass) + the Learn hub + nav "Learn".
2. Python landing page (py-2-landing.png, "Learn Python the way it actually runs." with the Decorators
   card) and Module 1 end to end, with the trace pipeline and the Python checks.
3. Python quiz wiring: question page (py-4), results, module quizzes; storage tests.
4. Modules 2 to 12.
5. The 120 questions (10 per module), each verified by real Python.
6. Mobile polish, accessibility pass (the audit covers the hub and the Python screens), tests.

## 6. Decisions taken (say if you want them otherwise)

- Module names follow the mockups where they differ slightly from the brief: 6 "Modules and the
  standard library", 7 "Iterators, generators, decorators".
- Hub badge: NEW (nothing started), IN PROGRESS (anything seen or taken), COMPLETED (all 12 done).
- "Suggest a course" shows the same "Coming soon" note as Sign in until there is somewhere to send it.
- Lesson headings: "Module 7: Iterators, generators, decorators" (the module's name, like TypeScript),
  not the mockup's lesson name ("Module 7: Decorators"); the lesson's name is in the tabs and the
  "Lesson 4 of 6: ..." line. Asked the owner in Phase 1; kept consistent with TypeScript until told
  otherwise.
- Until a course has questions, its quiz and challenge pages say "being written".
- Lessons that cannot run in StepViz still have their code run by real Python wherever the standard
  library allows (files in a temporary folder, threads, asyncio with outputs that repeat); code that
  needs a package (pytest, Playwright, FastAPI, pandas) is compiled only, and so are 3 of its mistakes.
