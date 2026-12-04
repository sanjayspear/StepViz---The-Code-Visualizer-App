// Learn Python, Phase 3 (owner, 2026-12-04): the shared quiz screens with Python's bank: the question page
// (docs/new-mockups/py-4-interview-question.png), results (docs/mockups/4-results.png), module quizzes, and
// Python's own storage (stepviz.learnpy.v1, stepviz.learnpy.session.v1), apart from TypeScript's.
import { test, expect, type Page } from '@playwright/test';
import { PY_QUESTIONS as QUESTIONS } from '../src/learn/py/questions';
import { QUESTIONS as TS_QUESTIONS } from '../src/learn/ts/questions';
import { MODULES as PY_MODULES } from '../src/learn/py/curriculum';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/learnpy-quiz';
const PY = { progress: 'stepviz.learnpy.v1', session: 'stepviz.learnpy.session.v1' };
const TS = { progress: 'stepviz.learnts.v1', session: 'stepviz.learnts.session.v1' };

const qid = (page: Page) => page.locator('.quiz-question').getAttribute('data-qid');
async function question(page: Page) {
  const id = await qid(page);
  return QUESTIONS.find((q) => q.id === id)!;
}
const option = (page: Page, i: number) => page.locator('.quiz-option').nth(i);
/** Practice and mock draw up to 5 questions per module. */
const PRACTICE = Math.min(5 * new Set(QUESTIONS.map((q) => q.module)).size, QUESTIONS.length);
const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key);

async function fresh(page: Page) {
  await page.goto('./#/learn/python');
  await page.evaluate(() => localStorage.clear());
}

test('practice: the question page in Python (tags, highlighted code, options), check, explanations, Learn it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fresh(page);
  await page.goto('./#/learn/python/interview');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Senior Interview Challenge');
  await expect(page.locator('.quiz-start__intro')).toContainText('output prediction');
  await page.getByRole('button', { name: 'Start practice' }).click();
  await expect(page).toHaveURL(/#\/learn\/python\/interview\/run$/);
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(page.locator('.quiz-bar__mode')).toHaveText('Practice mode');
  await expect(page.locator('.quiz-bar__count')).toHaveText(`Question 1 of ${PRACTICE}`);
  const q = await question(page);
  const mod = PY_MODULES.find((m) => m.n === q.module)!;
  await expect(page.locator('.quiz-tag').first()).toHaveText(`Module ${mod.n} · ${mod.title}`);
  await expect(page.locator('.quiz-tag').nth(1)).toHaveText(q.difficulty === 'staff' ? 'Staff level' : 'Senior level');
  if (q.code) await expect(page.locator('.quiz-question .code-area .tok-keyword, .quiz-question .code-area .tok-function, .quiz-question .code-area .tok-string').first()).toBeVisible();
  await expect(page.locator('.quiz-option')).toHaveCount(4);
  // a wrong answer, checked: every option explained, the right one marked, a link to the lesson
  await option(page, (q.answer + 1) % 4).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.quiz-feedback')).toBeVisible();
  await expect(page.locator('.quiz-option__explain')).toHaveCount(4);
  await expect(page.locator('.quiz-option__explain').nth(q.answer)).toContainText(q.explain[q.answer].replace(/`/g, '').slice(0, 40));
  const learn = page.locator('.quiz-feedback a');
  await expect(learn).toHaveAttribute('href', new RegExp(`^#/learn/python/m/${q.lesson.slug}(/${q.lesson.lesson})?$`));
  await page.screenshot({ path: `${SHOTS}/question-checked.png`, fullPage: true });
  // the session is Python's own
  expect(JSON.parse((await stored(page, PY.session))!).ids).toContain(q.id);
  expect(await stored(page, TS.session)).toBeNull();
});

test('mock: 60 different Python questions, results with Python topics, a score-only record in Python\'s progress', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fresh(page);
  await page.goto('./#/learn/python');
  await page.getByRole('link', { name: 'Start mock test' }).click();
  await expect(page).toHaveURL(/#\/learn\/python\/interview\/run$/);
  await expect(page.getByRole('timer')).toBeVisible();
  const total = Number((await page.locator('.quiz-bar__count').innerText()).match(/of (\d+)/)![1]);
  // the full bank: 60 questions, 5 from each of the 12 modules, 90 minutes
  expect(total).toBe(60);
  await expect(page.getByRole('timer')).toContainText(/^(90:00|89:5\d)/);
  const seen = new Set<string>();
  for (let i = 0; i < total; i++) {
    const q = await question(page);
    seen.add(q.id);
    await option(page, i === 0 ? (q.answer + 1) % 4 : q.answer).click();
    if (i < total - 1) await page.getByRole('button', { name: 'Next question' }).click();
  }
  expect(seen.size).toBe(total);
  await page.getByRole('button', { name: 'Finish test' }).first().click();
  await expect(page).toHaveURL(/#\/learn\/python\/interview\/results$/);
  await expect(page.locator('.quiz-ring__text strong')).toHaveText(`${total - 1}/${total}`);
  await expect(page.locator('.quiz-topic')).toHaveCount(12);
  await expect(page.locator('.quiz-topic').first()).toContainText('1 Python basics');
  await expect(page.locator('.quiz-missed')).toHaveCount(1);
  await page.screenshot({ path: `${SHOTS}/results.png`, fullPage: true });
  const py = JSON.parse((await stored(page, PY.progress))!);
  expect(py.history.at(-1)).toMatchObject({ kind: 'mock', score: total - 1, total });
  expect(Object.keys(py.history.at(-1).byModule)).toHaveLength(12);
  expect(JSON.stringify(py)).not.toMatch(/def |print\(/);
  expect(await stored(page, TS.progress)).toBeNull();
  // the start page lists it
  await page.goto('./#/learn/python/interview');
  await expect(page.locator('.quiz-history li').first()).toContainText(`${total - 1}/${total}`);
});

test('module quiz from the Python basics lesson: 8 questions of Module 1, all right is Senior-ready', async ({ page }) => {
  await fresh(page);
  await page.goto('./#/learn/python/m/python-basics/3');
  await page.getByRole('link', { name: 'Take the Python basics quiz' }).click();
  await expect(page).toHaveURL(/#\/learn\/python\/quiz\/python-basics$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Python basics quiz');
  await page.getByRole('button', { name: 'Start the quiz' }).click();
  await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 8');
  for (let i = 0; i < 8; i++) {
    const q = await question(page);
    expect(q.module).toBe(1);
    await option(page, q.answer).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await expect(page.locator('.quiz-feedback')).toContainText('Right');
    await page.getByRole('button', { name: i < 7 ? 'Next question' : 'Finish test' }).first().click();
  }
  await expect(page.locator('.quiz-ring__text strong')).toHaveText('8/8');
  await expect(page.locator('.quiz-score__title')).toHaveText('Senior-ready');
  await expect(page.locator('.quiz-results__meta')).toContainText('Python basics quiz · Module quiz');
  expect(JSON.parse((await stored(page, PY.progress))!).history.at(-1)).toMatchObject({ kind: 'python-basics', score: 8, total: 8 });
});

test('a TypeScript test and a Python test in progress at the same time stay apart; a refresh keeps each', async ({ page }) => {
  await fresh(page);
  await page.goto('./#/learn/typescript/interview/new/sample');
  await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 1');
  const tsId = await qid(page);
  await page.goto('./#/learn/python/interview/new/practice');
  await expect(page.locator('.quiz-bar__count')).toHaveText(`Question 1 of ${PRACTICE}`);
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.reload();
  await expect(page.locator('.quiz-bar__count')).toHaveText(`Question 2 of ${PRACTICE}`);
  // (both banks use ids like m01-q01, so compare what is on screen: the TypeScript prompt)
  const tsPrompt = TS_QUESTIONS.find((q) => q.id === tsId)!.prompt.replace(/`/g, '');
  await page.goto('./#/learn/typescript/interview/run');
  await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 1');
  expect(await qid(page)).toBe(tsId);
  await expect(page.locator('.quiz-prompt')).toHaveText(tsPrompt);
  // Python's start page offers to resume its own test
  await page.goto('./#/learn/python/interview');
  await expect(page.locator('p', { hasText: 'You have a test in progress' })).toContainText(`question 2 of ${PRACTICE}`);
});

test('blocked storage: the Python quiz still works for the visit', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('./#/learn/python/interview');
  await page.getByRole('button', { name: 'Try a sample question' }).click();
  const q = await question(page);
  await option(page, q.answer).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.quiz-feedback')).toContainText('Right');
});

for (let module = 1; module <= 12; module++) {
  test(`phone: every Module ${module} question fits the screen (no sideways page scroll)`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./#/learn/python');
    const wide: string[] = [];
    for (const q of QUESTIONS.filter((x) => x.module === module)) {
      await page.evaluate((id) => {
        localStorage.setItem('stepviz.learnpy.session.v1', JSON.stringify({ version: 1, mode: 'practice', ids: [id], answers: {}, checked: {}, flagged: {}, current: 0, startedAt: Date.now() }));
      }, q.id);
      await page.goto('./#/learn/python/interview/run');
      await page.reload();
      await expect(page.locator('.quiz-question')).toHaveAttribute('data-qid', q.id);
      // the answered state too: explanations under every option
      await page.locator('.quiz-option').nth(q.answer).click();
      await page.getByRole('button', { name: 'Check answer' }).click();
      if ((await page.evaluate(() => document.documentElement.scrollWidth)) > 390) wide.push(q.id);
    }
    expect(wide).toEqual([]);
  });
}

test('every module quiz has 8 questions of its own module', async ({ page }) => {
  await page.goto('./#/learn/python');
  await page.evaluate(() => localStorage.clear());
  for (const slug of ['control-flow-functions', 'real-projects']) {
    const n = slug === 'real-projects' ? 12 : 2;
    await page.goto(`./#/learn/python/quiz/${slug}`);
    await page.getByRole('button', { name: 'Start the quiz' }).click();
    await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 8');
    expect((await question(page)).module).toBe(n);
    await page.goto('./#/learn/python/interview');
    await page.evaluate(() => localStorage.removeItem('stepviz.learnpy.session.v1'));
  }
});
