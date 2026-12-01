// "Predict the next step" quiz on the step screen (owner's choices, 2026-12-02).
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const kicker = (page: Page) => page.locator('.explain-card__kicker');
const next = (page: Page) => page.getByRole('button', { name: 'Next step' });
const card = (page: Page) => page.locator('.quiz-card');

async function openForLoop(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'For loop', exact: true }).click();
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(kicker(page)).toHaveText(/Step 1 of 9$/);
}

/** Answers whatever is asked, right or wrong: the first choice, or line 1. */
async function answerAny(page: Page) {
  if (await card(page).locator('.quiz-choice').count()) await card(page).locator('.quiz-choice').first().click();
  else await page.locator('.code-line__pick').first().click();
}

test('off by default; on, Next step asks first, a choice answers it, and the step follows with feedback and a score', async ({ page }) => {
  await openForLoop(page);
  await expect(page.getByRole('button', { name: 'Quiz mode: off' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Quiz mode: off' }).click();
  await expect(page.getByRole('button', { name: 'Quiz mode: on' })).toHaveAttribute('aria-pressed', 'true');

  await next(page).click();
  await expect(kicker(page)).toHaveText('What is happening · Step 1 of 9'); // not yet
  await expect(card(page).locator('.quiz-card__question')).toHaveText('What will i be?');
  await expect(next(page)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Play' })).toBeDisabled();
  await card(page).getByRole('button', { name: '1', exact: true }).click();
  await expect(kicker(page)).toHaveText('What is happening · Step 2 of 9');
  await expect(card(page).locator('.quiz-card__feedback')).toHaveText('Right! i becomes 1.');
  await expect(card(page).locator('.quiz-card__kicker')).toHaveText('Predict the next step · 1 of 1 right');

  // A wrong answer says what really happens; the step's own explanation says why.
  await next(page).click();
  await expect(card(page).locator('.quiz-card__question')).toHaveText('What will total be?');
  await card(page).getByRole('button', { name: '0', exact: true }).click();
  await expect(card(page).locator('.quiz-card__feedback')).toHaveText('Not quite: total becomes 1 (you picked 0).');
  await expect(card(page).locator('.quiz-card__feedback')).toHaveClass(/quiz-card__feedback--wrong/);
  await expect(card(page).locator('.quiz-card__kicker')).toHaveText('Predict the next step · 1 of 2 right');
  await expect(kicker(page)).toHaveText('What is happening · Step 3 of 9');
});

test('"Which line runs next?": every line is a 44 px button; the right line answers it; Back cancels a question', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('stepviz.quizMode', 'on'));
  await openForLoop(page);
  // Answer the value questions until the loop ends (step 8), then the print line is a line question.
  while (!(await kicker(page).textContent())?.includes('Step 8 of 9')) {
    await next(page).click();
    await answerAny(page);
  }
  await next(page).click();
  await expect(card(page).locator('.quiz-card__question')).toHaveText('Which line runs next? Tap it in the code.');
  const lines = page.locator('.code-line__pick');
  await expect(lines).toHaveCount(4);
  for (const box of await lines.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
  // Back cancels it.
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(card(page)).toHaveCount(0);
  await expect(kicker(page)).toHaveText('What is happening · Step 7 of 9');
  await next(page).click();
  await answerAny(page);
  await next(page).click();
  await page.getByRole('button', { name: /^Line 4:/ }).click();
  await expect(card(page).locator('.quiz-card__feedback')).toHaveText('Right! Line 4 runs next.');
  await expect(kicker(page)).toHaveText('What is happening · Step 9 of 9');
  await expect(page.getByTestId('output')).toHaveText('6');
});

test('Play stops at the question; the → key asks too; Quiz mode is remembered; off steps as before', async ({ page }) => {
  await openForLoop(page);
  await page.getByRole('button', { name: 'Quiz mode: off' }).click();
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(card(page).locator('.quiz-card__question')).toHaveText('What will i be?');
  await expect(kicker(page)).toHaveText('What is happening · Step 1 of 9');
  await card(page).getByRole('button', { name: '1', exact: true }).click();
  await page.locator('body').click({ position: { x: 5, y: 300 } });
  await page.keyboard.press('ArrowRight');
  await expect(card(page).locator('.quiz-card__question')).toHaveText('What will total be?');

  await page.reload();
  await page.getByRole('button', { name: 'For loop', exact: true }).click();
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(page.getByRole('button', { name: 'Quiz mode: on' })).toBeVisible();
  await page.getByRole('button', { name: 'Quiz mode: on' }).click();
  await next(page).click();
  await expect(kicker(page)).toHaveText('What is happening · Step 2 of 9');
  await expect(card(page)).toHaveCount(0);
});

test('phone: Quiz mode is in the ⋮ menu; the question card comes into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openForLoop(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Quiz mode: off' }).click();
  await page.getByRole('button', { name: 'Menu' }).click();
  await next(page).click();
  await expect(card(page)).toBeInViewport();
  await card(page).getByRole('button', { name: '1', exact: true }).click();
  await expect(kicker(page)).toHaveText('Step 2 of 9');
});
