// Learn TypeScript, Phase 3 (owner, 2026-12-04): the quiz engine on screen: the question page
// (docs/new-mockups/3-interview-question.png), results (4-results.png), module quizzes.
import { test, expect, type Page } from '@playwright/test';
import { QUESTIONS } from '../src/learn/ts/questions';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/learnts-quiz';
const LETTERS = ['A', 'B', 'C', 'D'];

const qid = (page: Page) => page.locator('.quiz-question').getAttribute('data-qid');
async function answerOf(page: Page) {
  const id = await qid(page);
  return QUESTIONS.find((q) => q.id === id)!.answer;
}
const option = (page: Page, i: number) => page.locator('.quiz-option').nth(i);

async function fresh(page: Page) {
  await page.goto('./#/learn/typescript');
  await page.evaluate(() => {
    localStorage.removeItem('stepviz.learnts.session.v1');
    localStorage.removeItem('stepviz.learnts.v1');
  });
}

test('practice: choose, check, see why each option is right or wrong, and a link back to the lesson', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fresh(page);
  await page.goto('./#/learn/typescript/interview');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Senior Interview Challenge');
  await page.getByRole('button', { name: 'Start practice' }).click();
  await expect(page).toHaveURL(/interview\/run$/);
  // The question page's own top bar (no site header).
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(page.locator('.quiz-bar__mode')).toHaveText('Practice mode');
  await expect(page.locator('.quiz-bar__count')).toHaveText(/^Question 1 of \d+$/);
  const check = page.getByRole('button', { name: 'Check answer' });
  await expect(check).toBeDisabled();
  const lastId = await qid(page);
  const right = await answerOf(page);
  const wrong = (right + 1) % 4;
  await option(page, wrong).click();
  await expect(check).toBeEnabled();
  await page.screenshot({ path: `${SHOTS}/question.png`, fullPage: true });
  await check.click();
  await expect(page.locator('.quiz-feedback')).toContainText(`Not quite: the answer is ${LETTERS[right]}`);
  await expect(option(page, right)).toContainText('Correct answer');
  await expect(option(page, wrong)).toContainText('Your answer');
  await expect(page.locator('.quiz-option__explain')).toHaveCount(4);
  // The link goes to the lesson that teaches this question.
  const q = QUESTIONS.find((x) => x.id === lastId)!;
  await expect(page.locator('.quiz-feedback').getByRole('link')).toHaveAttribute('href', `#/learn/typescript/m/${q.lesson.slug}${q.lesson.lesson > 1 ? `/${q.lesson.lesson}` : ''}`);
  // Locked once checked.
  await expect(page.locator('.quiz-option input').first()).toBeDisabled();
  await page.screenshot({ path: `${SHOTS}/explained.png`, fullPage: true });
});

test('mock: countdown, navigator states (answered / flagged / current / not answered), skip, finish asks first', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fresh(page);
  await page.goto('./#/learn/typescript/interview');
  await page.getByRole('button', { name: 'Start mock test' }).click();
  await expect(page.locator('.quiz-bar__mode')).toHaveText('Timed mock');
  await expect(page.getByRole('timer')).toHaveText(/^\d+:\d{2} left$/);
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCount(0); // no explanations in a mock
  await option(page, 0).click();
  await page.getByRole('button', { name: 'Flag for review' }).click();
  await expect(page.getByRole('button', { name: 'Flagged for review' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Skip' }).click();
  const nav = page.getByRole('complementary', { name: 'Question navigator' });
  await expect(nav.getByRole('button', { name: 'Question 1: answered, flagged' })).toBeVisible();
  await expect(nav.getByRole('button', { name: 'Question 2: not answered, current' })).toHaveAttribute('aria-current', 'step');
  await expect(nav.locator('.quiz-nav__flag')).toHaveText('⚑');
  // Finish with questions unanswered: asked first, in the page (no browser dialog).
  await nav.getByRole('button', { name: 'Finish test' }).click();
  await expect(page.getByRole('alert')).toContainText('not answered. Finish anyway?');
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  // A reload keeps the test (answers, flags, where you were).
  await page.reload();
  await expect(page.locator('.quiz-bar__count')).toHaveText(/^Question 2 of/);
  await expect(nav.getByRole('button', { name: 'Question 1: answered, flagged' })).toBeVisible();
});

test('results: score ring, verdict, target, score by topic with words, study next, missed questions, review, retake weak topics', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fresh(page);
  await page.goto('./#/learn/typescript/interview');
  await page.getByRole('button', { name: 'Start mock test' }).click();
  const total = Number((await page.locator('.quiz-bar__count').innerText()).match(/of (\d+)/)![1]);
  // Answer the first one right and the rest wrong.
  for (let i = 0; i < total; i++) {
    const right = await answerOf(page);
    await option(page, i === 0 ? right : (right + 1) % 4).click();
    if (i < total - 1) await page.getByRole('button', { name: 'Next question' }).click();
  }
  await page.getByRole('button', { name: 'Finish test' }).first().click();
  await expect(page).toHaveURL(/interview\/results$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your results');
  await expect(page.locator('.quiz-results__meta')).toContainText('Senior Interview Challenge · Timed mock · finished in');
  await expect(page.locator('.quiz-ring__text strong')).toHaveText(`1/${total}`);
  await expect(page.locator('.quiz-score__title')).toHaveText('Not senior-ready yet');
  await expect(page.locator('.quiz-target')).toContainText(`Target 80% · ${Math.ceil(0.8 * total)} of ${total}`);
  await expect(page.locator('.quiz-topic').first()).toContainText(`1 Foundations`);
  await expect(page.locator('.quiz-topic__level').first()).toHaveText('Weak');
  // Study next lists the weakest modules first: with one right answer (in a random module), a 0/5 module.
  await expect(page.locator('.quiz-study__item').first()).toContainText('0/5');
  await expect(page.locator('.quiz-missed').first()).toContainText('You:');
  await expect(page.locator('.quiz-missed').first()).toContainText('Correct:');
  await page.screenshot({ path: `${SHOTS}/results.png`, fullPage: true });
  await page.getByRole('button', { name: 'Review all answers' }).click();
  await expect(page.locator('.quiz-review .quiz-missed')).toHaveCount(total);
  // History is kept (scores only).
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.learnts.v1')!));
  expect(stored.history.at(-1)).toMatchObject({ kind: 'mock', score: 1, total });
  // Retake weak topics: a practice-style test of those modules.
  await page.getByRole('button', { name: /^Retake weak topics \(\d+ questions\)$/ }).click();
  await expect(page.locator('.quiz-bar__mode')).toHaveText('Weak topics');
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible();
});

test('time up: a mock finishes by itself and shows the results', async ({ page }) => {
  await fresh(page);
  await page.clock.install();
  await page.goto('./#/learn/typescript/interview');
  await page.getByRole('button', { name: 'Start mock test' }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.clock.runFor(3 * 60 * 60 * 1000);
  await expect(page).toHaveURL(/interview\/results$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your results');
});

test('module quiz from the lesson page: 8 questions of that module, then its results', async ({ page }) => {
  await fresh(page);
  await page.goto('./#/learn/typescript/m/foundations');
  await page.getByRole('link', { name: 'Take the Foundations quiz' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Foundations quiz');
  await expect(page.getByText(/^8 questions from the Senior Interview Challenge/)).toBeVisible();
  await page.getByRole('button', { name: 'Start the quiz' }).click();
  await expect(page.locator('.quiz-bar__title')).toHaveText('Foundations quiz');
  await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 8');
  for (let i = 0; i < 8; i++) {
    const id = await qid(page);
    expect(QUESTIONS.find((q) => q.id === id)!.module).toBe(1);
    const right = await answerOf(page);
    await option(page, right).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await expect(page.locator('.quiz-feedback')).toContainText('Right');
    await page.getByRole('button', { name: i < 7 ? 'Next question' : 'Finish test' }).first().click();
  }
  await expect(page.locator('.quiz-ring__text strong')).toHaveText('8/8');
  await expect(page.locator('.quiz-score__title')).toHaveText('Senior-ready');
  await expect(page.locator('.quiz-results__meta')).toContainText('Foundations quiz · Module quiz');
});

test('landing buttons: Try a sample question starts one question; Start mock test asks before replacing a test in progress', async ({ page }) => {
  await fresh(page);
  await page.goto('./#/learn/typescript');
  await page.getByRole('link', { name: 'Try a sample question' }).click();
  await expect(page).toHaveURL(/interview\/run$/);
  await expect(page.locator('.quiz-bar__count')).toHaveText('Question 1 of 1');
  await page.getByRole('link', { name: 'Exit test' }).click();
  await expect(page.getByRole('region', { name: 'Test in progress' })).toContainText('sample question');
  await page.goto('./#/learn/typescript');
  await page.getByRole('link', { name: 'Start mock test' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You have a test in progress');
  await page.getByRole('button', { name: 'Start a new one' }).click();
  await expect(page.locator('.quiz-bar__mode')).toHaveText('Timed mock');
});

test('keyboard: options are radio buttons (arrow keys), the focus ring shows; phone layout fits', async ({ page }) => {
  await fresh(page);
  await page.goto('./#/learn/typescript/interview/new/practice');
  await expect(page.locator('.quiz-option')).toHaveCount(4);
  await page.locator('.quiz-option input').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.quiz-option input').nth(1)).toBeChecked();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  for (const b of await page.locator('.quiz-actions .learn-btn').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: `${SHOTS}/phone.png`, fullPage: true });
});
