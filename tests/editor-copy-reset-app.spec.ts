// Copy and Reset icons in the editor's bottom-right corner (owner, 2026-12-07): Copy puts the code on
// the clipboard and shows a check + "Copied!" for 2 seconds; Reset puts the starter code back (Home:
// Factorial in the chosen language; Practice: the question's starter) and offers Undo.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const editorText = (page: Page) => page.locator('.cm-content').first().evaluate((el) => (el as HTMLElement).innerText);

async function typeOver(page: Page, text: string) {
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(text);
}

test('Home: Copy copies the code and says Copied! for 2 seconds', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await typeOver(page, 'print("hi")');
  const copy = page.getByRole('button', { name: 'Copy code' });
  await expect(copy).toHaveText('Copy code'); // tooltip
  await copy.click();
  await expect(copy).toHaveText('Copied!');
  await expect(copy.locator('.panel-icon__tip')).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('print("hi")');
  await expect(page.getByRole('status').filter({ hasText: 'Code copied.' })).toHaveCount(1);
  await expect(copy).toHaveText('Copy code', { timeout: 4000 });
  const box = (await copy.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test('Home: Reset puts the example back in the chosen language, and Undo brings the code back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  const factorialPy = await editorText(page);
  await typeOver(page, 'x = 1');
  const reset = page.getByRole('button', { name: 'Reset code' });
  await expect(reset).toHaveText('Reset code');
  await reset.click();
  expect(await editorText(page)).toBe(factorialPy);
  await expect(page.getByRole('button', { name: 'Factorial' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Undo' }).click();
  expect(await editorText(page)).toBe('x = 1');
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);

  // Another language: its own Factorial.
  await page.locator('.editor-card__lang select').selectOption('java');
  await reset.click();
  expect(await editorText(page)).toContain('public class Main');
});

test('Practice: Reset puts the starter code back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/practice/q/1');
  const starter = await editorText(page);
  await typeOver(page, 'def nothing(): pass');
  await page.getByRole('button', { name: 'Reset code' }).click();
  expect(await editorText(page)).toBe(starter);
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
});

test('the worked answer (read-only) has no Copy or Reset icon in the editor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/practice/q/1');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await expect(page.getByTestId('answer-code').getByRole('button', { name: 'Reset code' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Reset code' })).toHaveCount(1);
});
