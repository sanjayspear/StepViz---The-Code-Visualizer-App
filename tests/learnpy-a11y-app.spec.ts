// Learn Python, Phase 6 (owner, 2026-12-04): accessibility and phone pass. Every Python screen on desktop and
// phone: contrast, names, one h1, 44 px targets (tests/learn/audit.ts); keyboard use with a visible focus ring;
// long code that scrolls instead of wrapping, reachable by keyboard; nothing wider than a phone screen.
import { test, expect, type Page } from '@playwright/test';
import { PY_QUESTIONS as QUESTIONS } from '../src/learn/py/questions';
import { COURSE } from '../src/learn/py/LearnPyCourse';
import { audit } from './learn/audit';

test.use({ reducedMotion: 'reduce' });
test.describe.configure({ timeout: 180_000 });

const SIZES = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };
const answerOf = async (page: Page) => {
  const id = await page.locator('.quiz-question').getAttribute('data-qid');
  return QUESTIONS.find((q) => q.id === id)!.answer;
};

for (const [size, viewport] of Object.entries(SIZES)) {
  const phone = size === 'phone';

  test(`${size}: the hub, the landing page and one lesson of every module pass the audit`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./#/learn');
    await page.evaluate(() => localStorage.clear());
    for (const [name, url] of [['hub', './#/learn'], ['landing', './#/learn/python']]) {
      await page.goto(url);
      await expect(page.locator('h1')).toBeVisible();
      await audit(page, name, phone);
    }
    for (const m of COURSE.meta.modules) {
      // the last lesson of each module: often the longest code, with extras
      const n = COURSE.lessonsFor(m.slug)!.lessons.length;
      await page.goto(`./#/learn/python/m/${m.slug}/${n}`);
      await expect(page.locator('.lesson-kicker')).toContainText(`Lesson ${n} of`);
      await audit(page, `${m.slug}/${n}`, phone);
    }
  });

  test(`${size}: a whole practice test passes the audit: question, checked question, results, all answers`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./#/learn/python');
    await page.evaluate(() => localStorage.removeItem('stepviz.learnpy.session.v1'));
    for (const [name, url] of [['interview start', './#/learn/python/interview'], ['module quiz intro', './#/learn/python/quiz/concurrency-async']]) {
      await page.goto(url);
      await expect(page.locator('h1')).toBeVisible();
      await audit(page, name, phone);
    }
    await page.goto('./#/learn/python/interview/new/practice');
    await expect(page.locator('.quiz-option')).toHaveCount(4);
    await audit(page, 'question', phone);
    const right = await answerOf(page);
    await page.locator('.quiz-option').nth((right + 1) % 4).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.getByRole('button', { name: 'Flag for review' }).click();
    if (phone) await page.locator('.quiz-nav__summary').click();
    await audit(page, 'checked question', phone);
    await page.getByRole('button', { name: 'Finish test' }).first().click();
    await page.getByRole('button', { name: 'Finish', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your results');
    await audit(page, 'results', phone);
    await page.getByRole('button', { name: 'Review all answers' }).click();
    await audit(page, 'results with all answers', phone);
    await page.getByRole('button', { name: 'Clear my results' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await audit(page, 'clear results dialog', phone);
  });
}

test('keyboard: a Python question is answered, checked and left with the keyboard alone, with a visible focus ring', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  await page.goto('./#/learn/python');
  await page.evaluate(() => localStorage.removeItem('stepviz.learnpy.session.v1'));
  await page.goto('./#/learn/python/interview/new/practice');
  const right = await answerOf(page);
  await page.locator('.quiz-option input').first().focus();
  await page.keyboard.press('Space');
  for (let i = 0; i < right; i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator('.quiz-option input').nth(right)).toBeChecked();
  await expect(page.locator('.quiz-option').nth(right)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.quiz-feedback')).toContainText('Right');
});

test('keyboard: step through a lesson, finish it and unfinish it; the lesson\'s status is announced', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  await page.goto('./#/learn/python/m/iterators-generators-decorators/4');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const next = page.getByRole('button', { name: 'Next step' });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.lesson-stepper__where')).toContainText('Step 2 of');
  const finish = page.getByRole('button', { name: 'Mark lesson as finished' });
  await finish.focus();
  await expect(finish).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  const undo = page.getByRole('button', { name: 'Mark as not finished' });
  await expect(undo).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Lesson 4 finished.' })).toBeAttached();
  await undo.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Mark lesson as finished' })).toBeVisible();
});

test('long code never wraps: Avoid / Better and terminal blocks keep their lines and scroll sideways, reachable by keyboard', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.goto('./#/learn/python/m/real-projects/1');
  const blocks = page.locator('.lesson-code-tag pre, .lesson-extra__code');
  await expect(blocks.first()).toBeVisible();
  for (const b of await blocks.all()) {
    await expect(b).toHaveCSS('white-space', 'pre');
    await expect(b).toHaveAttribute('tabindex', '0');
    expect(await b.getAttribute('aria-label')).toBeTruthy();
  }
  // a block wider than the phone scrolls inside itself; the page does not
  const scrolls = await blocks.evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
  expect(scrolls).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // keyboard: focus a scrolling block and move it with the arrow key
  const wide = blocks.filter({ hasText: 'pip install' }).first();
  await wide.focus();
  await expect(wide).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => wide.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
});

test('phone: a long module name in the quiz button wraps inside the button', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.goto('./#/learn/python/m/iterators-generators-decorators/1');
  const btn = page.getByRole('link', { name: /^Take the Iterators, generators, decorators quiz/ });
  const box = (await btn.boundingBox())!;
  const panel = (await page.locator('.lesson-quiz').boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(panel.x);
  expect(box.x + box.width).toBeLessThanOrEqual(panel.x + panel.width);
  expect(await btn.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
});
