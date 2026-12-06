# StepViz

Paste a program and watch it run one step at a time: the running line, the variables, the call stack and
the output, with each step explained in plain English and a real-life comparison.

Live site: https://sanjayspear.github.io/StepViz---The-Code-Visualizer-App/

The product is described in `StepViz_Build_Spec.pdf` (the source of truth for the visualiser's screens);
`CLAUDE.md` records every decision taken since. Everything runs in the browser. There is no backend, no
account, and no code is ever sent anywhere.

## What it does

- **Visualiser** (Home → step-through): exact traces in **Python, JavaScript, TypeScript, Java, C++ and C**.
  Back / Next / Play, the call stack, the output, a "loops and lists" view when a list changes inside a
  loop, Beginner mode, a "predict the next step" Quiz mode, light or dark code areas, and phone layouts.
- **Run**: runs a program for its output only, without recording steps (Ctrl+Enter / Cmd+Enter).
- **Share link**: the program, its input and the current step packed into the link itself.
- **Practice** (`#/practice`): 320 coding questions in 14 topics, with starter code and tests run in the
  browser (Python, JavaScript, TypeScript, Java and C++ for all 320; C for the 145 that fit C), hints,
  worked answers, progress, bookmarks, and export / import of progress.
- **Learn** (`#/learn`): two courses, TypeScript and Python. Each has 12 modules with 72 step-through
  lessons, module quizzes, and a Senior Interview Challenge of 120 questions (a 60-question timed mock or
  practice mode, with scores by topic). Progress is kept per course and can be undone or reset.

- **AI explanations (optional, off by default)**: on a desktop or laptop, "Explain with AI" can reword each
  step with a model run by [Ollama](https://ollama.com) on your own computer (a setup guide walks through it).
  Every AI sentence is checked against the trace before it is shown; the built-in explanations stay the
  default. Nothing is sent anywhere except to Ollama on `localhost`.

## How it runs (no server)

| Language   | How it is traced |
|------------|------------------|
| Python     | [Pyodide](https://pyodide.org) with `src/runner/tracer.py` (`sys.settrace`) |
| JavaScript | instrumented with [Acorn](https://github.com/acornjs/acorn) |
| TypeScript | checked with the real TypeScript compiler, types removed with ts-blank-space, then run as JavaScript |
| Java, C++, C | StepViz's own interpreters over [tree-sitter](https://tree-sitter.github.io) grammars |

Each language runs in its own locked-down Web Worker with no network access. The page itself may only connect
to its own site and, for the optional AI explanations, to Ollama at `http://localhost:11434`. Every run is capped at 2,000
recorded steps and 5 seconds (Run, which records no steps, keeps the 5-second limit), with a watchdog on the
main thread. Pasted code is never stored. Only settings and progress are kept, in `localStorage` (the full
list is in `CLAUDE.md`).

## Requirements

- Node.js 20 or newer (developed with Node 24) and npm
- For the Learn Python content checks: Python 3.12 or newer as `python3` (optional locally; see below)

## Run locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173/).

`npm run dev` and `npm run build` first copy the Pyodide runtime and the tree-sitter files from
`node_modules` into `public/pyodide/` and `public/tree-sitter/` (git-ignored), so they are served from the
app's own site.

To try the production build locally:

```bash
npm run build
npm run preview
```

## Test

```bash
npx playwright install chromium   # once
npm test
```

`npm test` type-checks and builds the app, serves it on port 4317 and runs every Playwright test (about
4,600). There are two projects:

- **tracer** (Node, no browser): the Python, JavaScript, TypeScript, Java, C++ and C tracers and
  interpreters, the explainer, the checks against real compilers and node (`tests/golden/`), every Practice
  question's reference solution in every language, and the Learn courses' content checks.
- **e2e** (Chromium): every screen at desktop and phone width, keyboard use, and the accessibility audits
  (contrast, names, one h1, 44 px targets).

Run one file or one test:

```bash
npx playwright test tests/acceptance.spec.ts
npx playwright test -g "Play moves one step"
```

### Learn course content

- **TypeScript**: every lesson snippet, mistake and interview question is compiled with the real
  TypeScript compiler, and every value is checked with StepViz's own JavaScript tracer
  (`tests/learnts-content.spec.ts`, `tests/learnts-questions.spec.ts`).
- **Python**: each runnable lesson's steps are recorded from StepViz's own Python engine into
  `src/learn/py/lessons/traces.json`. After changing a lesson's code, run:

  ```bash
  npm run learnpy
  ```

  A test fails when the recording is out of date. Every lesson, mistake and interview answer is also run
  with real CPython (`tests/learnpy-content.spec.ts`, `tests/learnpy-questions.spec.ts`). Without
  `python3` these real-Python tests are skipped locally with a message; in CI they are required.

### Other scripts

- `npm run typecheck`: TypeScript check only
- `npm run questions`: rebuild `src/practice/questions.json` from `docs/320-questions.pdf` (add `--check`
  to verify only)

## Continuous integration and deploy

- `.github/workflows/deploy.yml` builds the site and deploys it to GitHub Pages on every push to `main`.
- `.github/workflows/learn-python.yml` runs the Learn Python content checks with Python 3.12 on every push
  and pull request.

The build is a static site with relative paths and hash routes, so it works at
`https://<user>.github.io/<repo>/` and survives a refresh on any page. To deploy a fork: in the repository
on GitHub, open **Settings → Pages**, set **Source** to **GitHub Actions**, and push to `main`.

## Project layout

```
src/
  screens/Home/          Screen 1: paste or pick code, Visualize, Run
  screens/Step/          Screens 2-4: the step-through, the loops view, phone layouts
  screens/HowItWorks/    How it works
  screens/Practice/      Practice: home, question lists, the question page
  screens/Learn/         Learn: the hub, course landing, lessons, quizzes and results (shared by all courses)
  runner/                the workers: Python tracer (tracer.py), JavaScript, TypeScript, Java, C++ / C
  trace/                 the trace JSON types and the rule-based explainer
  examples/              example programs and hand-written traces
  practice/              questions, per-language content, test harnesses, worked answers, progress
  learn/framework/       the course framework: routes, progress, quiz engine
  learn/ts/, learn/py/   the TypeScript and Python courses (content only)
  code/, components/     highlighting and the minimap; the shared header, Run output, Share button, icons
  share/, quiz/          share links; the "predict the next step" quiz
  ai/                    optional AI explanations: Ollama client, setup checks, accuracy guard
  styles/tokens.css      design tokens (spec section 5)
tests/                   Playwright tests (tests/learn/, tests/learnpy/, tests/learnts/: helpers)
scripts/                 Pyodide / tree-sitter copy steps, the question builder, golden-output refresh
docs/                    plans and mockups
```
