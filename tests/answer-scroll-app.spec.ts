// Long lines in code blocks (owner, 2026-12-02): never wrapped; the block scrolls sideways with a
// visible scrollbar and a fade at the right edge; line numbers stay on the left; every character can
// be reached. Long worked-answer comments are also cut over two lines (tests/answer-comments.spec.ts).
import { test, expect, type Locator, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/answer-scroll';

async function openQ2(page: Page) {
  await page.goto('./#/practice/q/2');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  const pre = page.locator('.practice-answer__code');
  await pre.scrollIntoViewIfNeeded();
  return pre;
}

/** Scroll a code block to its right end; the text's right edge must then be inside it. */
async function reachEnd(block: Locator, text: Locator) {
  await block.evaluate((e) => (e.scrollLeft = e.scrollWidth));
  const b = (await block.boundingBox())!;
  const right = await text.evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect().right;
  });
  expect(right).toBeLessThanOrEqual(b.x + b.width);
}

test('Q2 in Python: the long comment is split over two lines and every line can be reached', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const pre = await openQ2(page);
  await expect(pre).toContainText('# n // 2 drops the remainder; doubling it gives n back only when nothing');
  await expect(pre).toContainText('# was dropped');
  await expect(pre).toHaveCSS('overflow-x', 'auto');
  await expect(pre).toHaveCSS('white-space', 'pre');
  for (const row of await pre.locator('.code-row').all()) await reachEnd(pre, row);
});

test('phone: Q2\'s block scrolls sideways, the comment is reachable, numbers stay, a fade shows there is more', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const pre = await openQ2(page);
  const sizes = await pre.evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(sizes.sw).toBeGreaterThan(sizes.cw); // horizontally scrollable
  await expect(page.locator('.practice-answer .code-scroll')).toHaveClass(/code-scroll--more/);
  await page.screenshot({ path: `${SHOTS}/phone-start.png` });
  const comment = pre.locator('.code-row').filter({ hasText: 'drops the remainder' });
  const num = comment.locator('.code-row__num');
  const numX = (await num.boundingBox())!.x;
  await reachEnd(pre, comment);
  await expect(page.locator('.practice-answer .code-scroll')).not.toHaveClass(/code-scroll--more/);
  // The line number stayed where it was (sticky), over an opaque background.
  expect((await num.boundingBox())!.x).toBeCloseTo(numX, 0);
  await expect(num).toHaveCSS('position', 'sticky');
  await page.screenshot({ path: `${SHOTS}/phone-end.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('step view: a long pasted line scrolls sideways with the numbers kept and the running line highlighted all along', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  const long = `message = "${'a very long line of text that keeps going '.repeat(4).trim()}"`;
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(`${long}\nprint(len(message))`);
  await page.getByRole('button', { name: /Visualize my code|Loading Python…/ }).click();
  await expect(page.getByRole('button', { name: 'Next step' })).toBeVisible({ timeout: 60_000 });
  const lines = page.locator('.code-lines');
  const sizes = await lines.evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(sizes.sw).toBeGreaterThan(sizes.cw);
  await expect(page.locator('.code-panel .code-scroll')).toHaveClass(/code-scroll--more/);
  const first = page.locator('.code-line').first();
  await reachEnd(lines, first.locator('.code-line__text'));
  await expect(first.locator('.code-line__num')).toHaveCSS('position', 'sticky');
  // The running-line highlight is as wide as the longest line.
  const hl = (await page.locator('.code-lines__highlight').evaluate((e) => e.getBoundingClientRect().width));
  expect(hl).toBeGreaterThanOrEqual(sizes.sw - 1);
  await page.screenshot({ path: `${SHOTS}/step-scrolled.png` });
});

test('the editor scrolls long lines too, with its line numbers kept', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(`x = "${'long '.repeat(40)}"`);
  const scroller = page.locator('.cm-scroller');
  const sizes = await scroller.evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(sizes.sw).toBeGreaterThan(sizes.cw);
  const gutterX = (await page.locator('.cm-gutters').boundingBox())!.x;
  await scroller.evaluate((e) => (e.scrollLeft = e.scrollWidth));
  expect((await page.locator('.cm-gutters').boundingBox())!.x).toBeCloseTo(gutterX, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
