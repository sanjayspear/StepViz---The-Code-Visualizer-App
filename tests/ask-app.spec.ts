// "Ask about this" (owner, 2026-12-06): pick a line in the step view's code and ask about it, or ask about any
// programming concept. Works without Ollama (built-in answers); with Ollama, AI answers are checked first.
import { test, expect, type Page } from '@playwright/test';
import { REVERSE_DESTRUCTURE } from './ai/programs';

test.use({ reducedMotion: 'reduce' });

async function open(page: Page, code: string, language = 'javascript') {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.goto('./');
  await page.locator('select').first().selectOption(language);
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(code);
  await page.getByRole('button', { name: /Visualize my code|Loading Python…/ }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
}

const line = (page: Page, n: number) => page.locator(`.code-line[data-line="${n}"]`);
const next = (page: Page) => page.getByRole('button', { name: 'Next step' });

test('pick a line: click selects (teal, its own bar, "Selected" for screen readers), click again drops it', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await line(page, 7).click();
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'true');
  await expect(line(page, 7)).toHaveClass(/code-line--selected/);
  await expect(line(page, 7)).toContainText('(Selected)');
  await expect(page.getByRole('button', { name: 'Explain this line' })).toBeVisible();
  // the picked line looks different from the running line (colour and where its bar is)
  const look = async (n: number) =>
    line(page, n).locator('.code-line__text').evaluate((el) => {
      const cs = getComputedStyle(el);
      return `${cs.backgroundColor} ${cs.boxShadow}`;
    });
  expect(await look(7)).toMatch(/4px 0px 0px 0px inset/);
  expect(await look(7)).not.toBe(await look(1));
  await line(page, 7).click();
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByRole('button', { name: 'Explain this line' })).toHaveCount(0);
});

test('pick a line by keyboard: focus the code, arrows move, Enter picks; Space picks too and does not play', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await page.getByRole('listbox', { name: 'Code lines: pick one to ask about it' }).getByRole('option').first().focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
  await expect(line(page, 7)).toBeFocused();
  const ring = await line(page, 7).evaluate((el) => getComputedStyle(el).outlineWidth);
  expect(ring).toBe('2px');
  await page.keyboard.press('Enter');
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(line(page, 8)).toHaveAttribute('aria-selected', 'true');
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('the picked line stays while stepping; Restart and a new program clear it', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await line(page, 12).click();
  for (let i = 0; i < 5; i++) await next(page).click();
  await expect(line(page, 12)).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('.code-line--selected')).toHaveCount(0);
  await line(page, 3).click();
  await page.getByRole('button', { name: 'New code' }).click();
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible();
  await expect(page.locator('.code-line--selected')).toHaveCount(0);
});
