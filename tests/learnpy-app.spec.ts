// Learn Python, Phase 2 (owner, 2026-12-04): the landing page (docs/new-mockups/py-2-landing.png) and Module 1
// end to end on the shared lesson template (py-3-lesson-decorators.png; phones 5-mobile-lesson.png). Steps come
// from StepViz's own Python run of each lesson (src/learn/py/lessons/traces.json).
import { test, expect, type Page } from '@playwright/test';
import { COURSE } from '../src/learn/py/LearnPyCourse';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/learnpy';
const PY_KEY = 'stepviz.learnpy.v1';
const TS_KEY = 'stepviz.learnts.v1';
const BASICS = COURSE.lessonsFor('python-basics')!;
const next = (page: Page) => page.getByRole('button', { name: 'Next step' });

test('landing: the hero, the Decorators step card, the path and the challenge; only Python is downloaded', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url());
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await page.getByRole('article', { name: 'Python' }).getByRole('link', { name: 'Python', exact: true }).click();
  await expect(page).toHaveURL(/#\/learn\/python$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn Python the way it actually runs.');
  await expect(page.locator('.learn-kicker')).toHaveText('New track · Python');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Learn/ })).toHaveAttribute('aria-current', 'page');
  const card = page.getByRole('figure', { name: /What a lesson looks like/ });
  await expect(card.locator('.learn-preview__title')).toHaveText('Decorators, step 4 of 5');
  await expect(card.locator('.learn-code__row--active')).toContainText('return fn(*args)');
  await expect(card.locator('.learn-box__name')).toHaveText(['fn', 'args', 'output']);
  await expect(card.locator('.learn-box__value')).toHaveText(['add', '(2, 3)', 'calling add']);
  await expect(card.locator('.learn-why')).toContainText('Think of gift wrapping: same gift, extra ribbon.');
  await expect(page.locator('.learn-stats li')).toHaveText(['12 modules', `${COURSE.lessonCount} step-through lessons`, `${COURSE.questionCount} senior-level MCQs`]);
  await expect(page.getByRole('link', { name: 'Start Module 1' })).toHaveAttribute('href', '#/learn/python/m/python-basics');
  await expect(page.locator('.learn-stage__label')).toHaveText(['Stage 1 · Foundations', 'Stage 2 · Core', 'Stage 3 · Advanced', 'Stage 4 · Professional']);
  await expect(page.locator('.learn-module__title')).toHaveCount(12);
  await expect(page.locator('.learn-module__title').nth(6)).toHaveText('Iterators, generators, decorators');
  await expect(page.getByRole('heading', { name: 'Then prove it: the Senior Interview Challenge' })).toBeVisible();
  expect(scripts.some((u) => /LearnPyCourse/.test(u))).toBe(true);
  expect(scripts.some((u) => /LearnTsCourse/.test(u))).toBe(false);
  await page.screenshot({ path: `${SHOTS}/landing.png`, fullPage: true });
});

test('Module 1, lesson 1: every part of the lesson template, in Python', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/python');
  await page.getByRole('link', { name: 'Start Module 1' }).click();
  await expect(page).toHaveURL(/#\/learn\/python\/m\/python-basics$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 1: Python basics');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveText('Learn Python / Stage 1 · Foundations / Python basics');
  const tabs = page.getByRole('navigation', { name: 'Lessons in this module' }).getByRole('link');
  await expect(tabs).toHaveText(BASICS.lessons.map((l, i) => `${i + 1} ${l.tab}`));
  for (const h of ['In plain English', 'Step through it', 'Mistakes people make', 'Recap', 'Interviewers love this topic']) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  await expect(page.getByLabel(/^Real-life comparison: a kitchen of your own/)).toBeVisible();
  await expect(page.locator('.lesson-extra__code').first()).toContainText('python3 -m venv .venv');
  await expect(page.locator('.lesson-mistake__title')).toHaveText(BASICS.lessons[0].mistakes.map((m) => m.title));
  // Python's highlighter colours the code (a string token on line 1).
  await expect(page.locator('.lesson-stepper__code .tok-string').first()).toHaveText("'Sam'");
  const nav = page.getByRole('complementary', { name: 'Modules' });
  await expect(nav.locator('.lesson-nav__label')).toHaveText('Learn Python');
  await expect(nav.locator('.lesson-nav__item')).toHaveCount(12);
  await page.screenshot({ path: `${SHOTS}/lesson-1.png`, fullPage: true });
});

test('step through it: every step of every Module 1 lesson shows its line, words and boxes from the run', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const [n, lesson] of BASICS.lessons.entries()) {
    await page.goto(`./#/learn/python/m/python-basics/${n + 1}`);
    await expect(page.locator('.lesson-kicker')).toHaveText(`Lesson ${n + 1} of ${BASICS.lessons.length}: ${lesson.title}`);
    for (let i = 0; i < lesson.steps.length; i++) {
      const step = lesson.steps[i];
      await expect(page.locator('.lesson-stepper__where')).toHaveText(`Step ${i + 1} of ${lesson.steps.length} · line ${step.line} is running`);
      await expect(page.locator('.lesson-stepper__code .learn-code__row--active .learn-code__num')).toHaveText(String(step.line));
      await expect(page.locator('.lesson-box__value')).toHaveText(step.boxes.map((b) => b.value));
      await expect(page.locator('.lesson-happens')).toContainText(step.text.replace(/`/g, ''));
      if (i < lesson.steps.length - 1) await next(page).click();
    }
    await expect(next(page)).toBeDisabled();
  }
});

test('the input lesson shows the typed answers; the box names have no type label', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/python/m/python-basics/5');
  await expect(page.locator('.lesson-box__name')).toHaveText(['name', 'output']);
  await expect(page.locator('.lesson-box__value')).toHaveText(["'Sam'", 'Your name? Sam']);
  await next(page).click();
  await expect(page.locator('.lesson-box__value')).toHaveText(['29', 'Your age? 29']);
  await expect(page.locator('.lesson-box__kind')).toHaveCount(0);
});

test('progress is Python\'s own: finishing all 6 lessons completes Module 1, the hub and the landing show it, TypeScript is untouched', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/python/m/python-basics');
  await page.evaluate(() => localStorage.clear());
  for (let n = 1; n <= BASICS.lessons.length; n++) {
    await page.goto(`./#/learn/python/m/python-basics/${n}`);
    await expect(page.locator('.lesson-kicker')).toContainText(`Lesson ${n} of`);
    await page.getByRole('button', { name: 'Mark lesson as finished' }).click();
  }
  await expect(page.locator('.lesson-nav__count')).toHaveText('1 of 12 complete');
  const stored = await page.evaluate(([py, ts]) => [localStorage.getItem(py), localStorage.getItem(ts)], [PY_KEY, TS_KEY]);
  expect(Object.keys(JSON.parse(stored[0]!).finished)).toHaveLength(BASICS.lessons.length);
  expect(stored[1]).toBeNull();
  // Last lesson: Previous goes back a lesson, Next goes on to Module 2.
  await expect(page.getByRole('navigation', { name: 'Previous and next' }).getByRole('link')).toHaveText([/Lesson 5: Input and output/, /Module 2: Control flow and functions/]);
  await page.goto('./#/learn/python');
  await expect(page.locator('.learn-module__title').first()).toContainText('(completed)');
  await page.goto('./#/learn');
  const py = page.getByRole('article', { name: 'Python' });
  await expect(py.locator('.learn-course__badge')).toHaveText('In progress');
  await expect(py.getByText('1 of 12 modules complete')).toBeVisible();
  await expect(py.getByRole('link', { name: /^Continue: Module 2, Control flow and functions/ })).toBeVisible();
  await expect(page.getByRole('article', { name: 'TypeScript' }).locator('.learn-course__badge')).toHaveText('Not started');
});

test('a lesson address survives a refresh', async ({ page }) => {
  await page.goto('./#/learn/python/m/python-basics/4');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 1: Python basics');
  await expect(page.locator('.lesson-tab[aria-current="page"]')).toHaveText('4 Strings');
});

test('phone: steps first, the fixed Back / Next bar, nothing wider than the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of ['./#/learn/python', './#/learn/python/m/python-basics/3', './#/learn/python/m/python-basics/5']) {
    await page.goto(url);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(390);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Python basics');
  await expect(page.locator('.lesson-phone-kicker')).toHaveText('Learn Python · Module 1 of 12 · Foundations');
  // the step-through comes before "In plain English"
  const order = await page.evaluate(() => {
    const step = document.querySelector('#lesson-step')!.getBoundingClientRect().top;
    const plain = document.querySelector('#lesson-plain')!.getBoundingClientRect().top;
    return step < plain;
  });
  expect(order).toBe(true);
  for (const b of await page.locator('.lesson-controls button').filter({ visible: true }).all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: `${SHOTS}/phone-lesson-5.png`, fullPage: true });
});

// Phase 4: all 12 modules are written.
for (const m of COURSE.meta.modules) {
  test(`Module ${m.n}, ${m.title}: every lesson opens with its steps, at desktop and phone width, nothing wider than the screen`, async ({ page }) => {
    const content = COURSE.lessonsFor(m.slug)!;
    expect(content.lessons.length).toBeGreaterThanOrEqual(6);
    for (const [w, h] of [[1280, 900], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h });
      for (const [i, lesson] of content.lessons.entries()) {
        await page.goto(`./#/learn/python/m/${m.slug}/${i + 1}`);
        await expect(page.locator('.lesson-kicker')).toHaveText(`Lesson ${i + 1} of ${content.lessons.length}: ${lesson.title}`);
        await expect(page.locator('.lesson-stepper__where')).toHaveText(`Step 1 of ${lesson.steps.length} · line ${lesson.steps[0].line} is running`);
        await expect(page.locator('.lesson-stepper__code .learn-code__row--active')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${m.slug}/${i + 1} at ${w}px`).toBeLessThanOrEqual(w);
      }
    }
  });
}

test('phone: tabs of lessons already finished do not widen the page, in either course (their hidden "(finished)" stays in the tab strip)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [key, slug, course] of [['stepviz.learnpy.v1', 'python-basics', 'python'], ['stepviz.learnts.v1', 'foundations', 'typescript']]) {
    await page.goto('./#/learn');
    await page.evaluate(
      ([k, s]) => localStorage.setItem(k, JSON.stringify({ version: 1, seen: {}, finished: Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`${s}/${n}`, true])), completed: {}, history: [] })),
      [key, slug],
    );
    await page.goto(`./#/learn/${course}/m/${slug}/1`);
    await expect(page.locator('.lesson-tab .visually-hidden')).toHaveCount(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), course).toBeLessThanOrEqual(390);
  }
});
