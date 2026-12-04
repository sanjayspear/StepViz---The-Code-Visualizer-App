// Learn TypeScript, Phase 6 (owner, 2026-12-04): accessibility pass. Every screen of the course, on
// desktop and phone: text contrast of 4.5:1 or better (3:1 for large text), a name on every button and
// link, one h1, 44 px touch targets on phones, and a visible focus ring for keyboard users.
import { test, expect, type Page } from '@playwright/test';
import { QUESTIONS } from '../src/learn/ts/questions';
import { audit, contrastProblems, structureProblems } from './learn/audit';

test.use({ reducedMotion: 'reduce' });
test.describe.configure({ timeout: 120_000 });

async function startPractice(page: Page) {
  await page.goto('./#/learn/typescript');
  await page.evaluate(() => {
    localStorage.removeItem('stepviz.learnts.session.v1');
  });
  await page.goto('./#/learn/typescript/interview/new/practice');
  await expect(page.locator('.quiz-option')).toHaveCount(4);
}

for (const phone of [false, true]) {
  test(`${phone ? 'phone' : 'desktop'}: every course screen passes the contrast, naming and structure audit`, async ({ page }) => {
    await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 900 });
    const pages: [string, string][] = [
      ['Learn hub', './#/learn'],
      ['landing', './#/learn/typescript'],
      ['lesson', './#/learn/typescript/m/generics'],
      ['lesson with tsx', './#/learn/typescript/m/in-real-projects/2'],
      ['interview start', './#/learn/typescript/interview'],
      ['module quiz intro', './#/learn/typescript/quiz/generics'],
      ['Python landing', './#/learn/python'],
      ['Python lesson', './#/learn/python/m/python-basics'],
      ['Python input lesson', './#/learn/python/m/python-basics/5'],
      ['Python decorators lesson', './#/learn/python/m/iterators-generators-decorators/4'],
      ['Python hand-written lesson', './#/learn/python/m/concurrency-async/5'],
      ['Python interview start', './#/learn/python/interview'],
      ['Python module quiz intro', './#/learn/python/quiz/python-basics'],
      ['Python question', './#/learn/python/interview/new/sample'],
    ];
    for (const [name, url] of pages) {
      await page.goto(url);
      await expect(page.locator('h1')).toBeVisible();
      await audit(page, name, phone);
    }
    // A question, before and after checking it (explanations, right and wrong marks).
    await startPractice(page);
    await audit(page, 'question', phone);
    const id = await page.locator('.quiz-question').getAttribute('data-qid');
    const right = QUESTIONS.find((q) => q.id === id)!.answer;
    await page.locator('.quiz-option').nth((right + 1) % 4).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.getByRole('button', { name: 'Flag for review' }).click();
    if (phone) await page.locator('.quiz-nav__summary').click();
    await audit(page, 'checked question', phone);
    // Results.
    await page.getByRole('button', { name: 'Finish test' }).first().click();
    await page.getByRole('button', { name: 'Finish', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your results');
    await audit(page, 'results', phone);
    await page.getByRole('button', { name: 'Review all answers' }).click();
    await audit(page, 'results with all answers', phone);
  });
}

test('keyboard: a whole practice question can be answered, checked and left with the keyboard alone, with a visible focus ring', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await startPractice(page);
  const id = await page.locator('.quiz-question').getAttribute('data-qid');
  const right = QUESTIONS.find((q) => q.id === id)!.answer;
  // Tab to the first option, then arrow keys move between options (radio group).
  await page.locator('.quiz-option input').first().focus();
  await page.keyboard.press('Space'); // selects A
  for (let i = 0; i < right; i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator('.quiz-option input').nth(right)).toBeChecked();
  // The focused option shows the 2 px accent ring.
  await expect(page.locator('.quiz-option').nth(right)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab'); // Flag for review
  await page.keyboard.press('Tab'); // Skip
  await page.keyboard.press('Tab'); // Check answer
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('.quiz-feedback')).toContainText('Right');
});

test('keyboard: the lesson step-through and its tabs work with the keyboard; the step text is announced', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript/m/generics');
  const next = page.getByRole('button', { name: 'Next step' });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.lesson-stepper__where')).toContainText('Step 2 of');
  await expect(page.locator('.lesson-happens')).toHaveAttribute('aria-live', 'polite');
  const tab = page.getByRole('navigation', { name: 'Lessons in this module' }).getByRole('link').nth(2);
  await tab.focus();
  await expect(tab).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/m\/generics\/3$/);
  // The new page's heading takes the focus, so screen readers start there.
  await expect(page.locator('h1')).toBeFocused();
});

test('phone: the lesson opens with the step-through first; the question navigator is folded with a count', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/learn/typescript/m/generics');
  const stepper = (await page.locator('.lesson-stepper').boundingBox())!;
  const plain = (await page.getByRole('heading', { name: 'In plain English' }).boundingBox())!;
  expect(stepper.y).toBeLessThan(plain.y);
  await expect(page.locator('.lesson-stepper__code')).toBeInViewport({ ratio: 0.3 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await startPractice(page);
  const summary = page.locator('.quiz-nav__summary');
  await expect(summary).toHaveText(/^Question navigator · 0 of 60 answered$/);
  await expect(page.locator('.quiz-nav__grid')).toBeHidden();
  await page.locator('.quiz-option').first().click();
  await expect(summary).toHaveText(/1 of 60 answered/);
  await summary.click();
  await expect(page.locator('.quiz-nav__grid')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('inline code inside an option stays inline (not on its own line)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript');
  await page.evaluate((id) => {
    localStorage.setItem('stepviz.learnts.session.v1', JSON.stringify({ version: 1, mode: 'practice', ids: [id], answers: {}, checked: {}, flagged: {}, current: 0, startedAt: Date.now() }));
  }, 'm02-q04');
  await page.goto('./#/learn/typescript/interview/run');
  const option = page.locator('.quiz-option').nth(3);
  const code = option.locator('code').first();
  await expect(code).toHaveCSS('display', 'inline');
  const text = (await option.locator('.quiz-option__text').boundingBox())!;
  // Three lines of text at most at desktop width, not one line per fragment.
  expect(text.height).toBeLessThan(90);
});

for (const phone of [false, true]) {
  test(`${phone ? 'phone' : 'desktop'}: the progress controls and the reset dialog pass the audit`, async ({ page }) => {
    await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 900 });
    await page.goto('./#/learn');
    await page.evaluate(() =>
      localStorage.setItem('stepviz.learnpy.v1', JSON.stringify({ version: 1, seen: {}, finished: { 'python-basics/1': true }, completed: { 'data-structures': true }, history: [] })),
    );
    await page.goto('./#/learn/python/m/data-structures');
    await expect(page.getByRole('button', { name: /^Mark as not complete/ })).toBeVisible();
    await audit(page, 'lesson with module and lesson status', phone);
    await page.goto('./#/learn/python');
    await audit(page, 'landing with a completed module', phone);
    await page.goto('./#/learn');
    await page.getByRole('button', { name: 'Reset progress of Python' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await audit(page, 'reset dialog', phone);
    await page.keyboard.press('Escape');
  });
}

test('the audit itself catches low contrast, a missing name and a small target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/learn/typescript');
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => {
    const p = document.createElement('p');
    p.textContent = 'Faint text';
    p.style.color = '#cccccc';
    p.style.background = '#ffffff';
    const b = document.createElement('button');
    b.style.height = '20px';
    b.innerHTML = '<svg width="10" height="10"></svg>';
    document.querySelector('main')!.append(p, b);
  });
  expect((await contrastProblems(page)).some((x) => x.includes('Faint text'))).toBe(true);
  const structure = await structureProblems(page, true);
  expect(structure.some((x) => x.startsWith('no name'))).toBe(true);
  expect(structure.some((x) => x.startsWith('small target'))).toBe(true);
});

for (let module = 1; module <= 12; module++) test(`phone: every Module ${module} question fits the screen (no sideways page scroll)`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/learn/typescript');
  const wide: string[] = [];
  for (const q of QUESTIONS.filter((x) => x.module === module)) {
    await page.evaluate((id) => {
      localStorage.setItem('stepviz.learnts.session.v1', JSON.stringify({ version: 1, mode: 'practice', ids: [id], answers: {}, checked: {}, flagged: {}, current: 0, startedAt: Date.now() }));
    }, q.id);
    await page.goto('./#/learn/typescript/interview/run');
    await page.reload();
    await expect(page.locator('.quiz-question')).toHaveAttribute('data-qid', q.id);
    if ((await page.evaluate(() => document.documentElement.scrollWidth)) > 390) wide.push(q.id);
  }
  expect(wide).toEqual([]);
});
