// The worked answer uses the main editor's features (owner, 2026-12-02): the same CodeMirror editor
// (read-only), the same full-screen icon (Esc closes it) and the same light / dark icon and setting.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/answer-editor';
const block = (page: Page) => page.getByTestId('answer-code');

async function open(page: Page) {
  await page.goto('./#/practice/q/55');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await block(page).scrollIntoViewIfNeeded();
}

test('it is the shared editor, read-only, with syntax colors, line numbers and no ligatures', async ({ page }) => {
  await open(page);
  const b = block(page);
  await expect(b.locator('.cm-editor')).toBeVisible();
  await expect(b.locator('.cm-content')).toHaveAttribute('aria-readonly', 'true');
  await expect(b.locator('.cm-content')).toHaveAttribute('aria-label', 'Worked answer in Python');
  await expect(b.locator('.tok-keyword').first()).toBeVisible();
  await expect(b.locator('.cm-content')).toHaveCSS('font-variant-ligatures', 'none');
  // Typing changes nothing.
  const before = await b.locator('.cm-content').innerText();
  await b.locator('.cm-line').first().click();
  await page.keyboard.type('zzz');
  expect(await b.locator('.cm-content').innerText()).toBe(before);
  // Visualize this answer is still there.
  await expect(page.getByRole('button', { name: 'Visualize this answer' })).toBeVisible();
});

test('the full-screen icon opens and closes the answer; Esc closes it too', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const icon = block(page).getByRole('button', { name: 'Full screen', exact: true });
  await expect(icon).toHaveText('Full screen (f)'); // the same tooltip as the editors
  const box = (await icon.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  await icon.click();
  await expect(block(page)).toHaveClass(/practice-answer__code--max/);
  const full = (await block(page).boundingBox())!;
  expect(full.width).toBe(1280);
  expect(full.height).toBe(800);
  await expect(block(page)).toContainText('Worked answer in Python');
  // The whole answer: the last line can be scrolled to (vertically only), with its number.
  const scroller = block(page).locator('.cm-scroller');
  await scroller.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await expect(block(page).locator('.cm-line').last()).toBeInViewport();
  const s = await scroller.evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(s.sw).toBeLessThanOrEqual(s.cw);
  await page.screenshot({ path: `${SHOTS}/full.png` });
  await block(page).getByRole('button', { name: 'Exit full screen' }).click();
  await expect(block(page)).not.toHaveClass(/practice-answer__code--max/);
  await block(page).getByRole('button', { name: 'Full screen', exact: true }).click();
  await expect(block(page)).toHaveClass(/practice-answer__code--max/);
  await page.keyboard.press('Escape');
  await expect(block(page)).not.toHaveClass(/practice-answer__code--max/);
  // F stays with "Your code" (one key never toggles two panels), and the answer opens normal next time.
  await expect(page.locator('.practice-work')).not.toHaveClass(/practice-work--max/);
});

test('the light / dark icon on the answer switches the answer and the main editor together (one setting)', async ({ page }) => {
  await open(page);
  const answerBg = () => block(page).locator('.cm-editor').evaluate((e) => getComputedStyle(e).backgroundColor);
  const editorBg = () => page.locator('.practice-work .code-editor:not(.code-editor--answer) .cm-editor').evaluate((e) => getComputedStyle(e).backgroundColor);
  const pageBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await answerBg()).toBe('rgb(23, 23, 43)');
  await block(page).getByRole('button', { name: 'Switch editor to light theme' }).click();
  expect(await answerBg()).toBe('rgb(248, 248, 252)');
  expect(await editorBg()).toBe('rgb(248, 248, 252)');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(pageBg);
  // Readable light syntax colors in the answer: comments, strings, numbers.
  await expect(block(page).locator('.tok-comment').first()).toHaveCSS('color', 'rgb(74, 92, 74)');
  await expect(block(page).locator('.tok-number').first()).toHaveCSS('color', 'rgb(15, 107, 71)');
  await page.screenshot({ path: `${SHOTS}/light.png`, fullPage: true });
  // Switching from the main editor switches the answer back.
  await page.locator('.practice-work .code-editor:not(.code-editor--answer)').getByRole('button', { name: 'Switch editor to dark theme' }).click();
  expect(await answerBg()).toBe('rgb(23, 23, 43)');
});
