// Long lines (owner, 2026-12-02). Worked answers are the shared editor, read-only: long lines wrap
// under their own indent (no sideways scrolling), a wrapped line shows its number once, and the block
// has the editors' full-screen and light / dark icons. The step view's code keeps sideways scrolling
// with sticky numbers and a fade; the editor keeps its gutter.
import { test, expect, type Locator, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/answer-scroll';

async function openAnswer(page: Page, id: number, language?: string) {
  await page.goto(`./#/practice/q/${id}`);
  if (language) await page.locator('.practice-question select').selectOption(language);
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  const block = page.getByTestId('answer-code');
  await block.scrollIntoViewIfNeeded();
  await expect(block.locator('.cm-line').first()).toBeVisible();
  return block;
}

async function noSidewaysOverflow(page: Page, block: Locator, width: number) {
  const s = await block.locator('.cm-scroller').evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(s.sw).toBeLessThanOrEqual(s.cw);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

/** Line numbers: one per source line, however many screen lines it wraps onto. */
async function numbersOncePerLine(block: Locator) {
  const lines = await block.locator('.cm-line').count();
  const numbers = await block
    .locator('.cm-lineNumbers .cm-gutterElement')
    .evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.visibility !== 'hidden').map((e) => e.textContent).filter((t) => /^\d+$/.test(t ?? '')));
  expect(numbers.length).toBe(lines);
  expect(numbers).toEqual(numbers.map((_, i) => String(i + 1)));
}

for (const width of [1280, 390]) {
  test(`width ${width}: long-comment answers (Q55 JavaScript, Q2 Python) wrap, with no sideways overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const q55 = await openAnswer(page, 55, 'javascript');
    await expect(q55).toContainText('the window holds everything t needs: try to make it smaller');
    await noSidewaysOverflow(page, q55, width);
    await numbersOncePerLine(q55);
    // The long comment line wraps: its line is taller than one row, and continues under its indent.
    const line = q55.locator('.cm-line').filter({ hasText: 'the window holds everything' });
    const h = (await line.boundingBox())!.height;
    const row = (await q55.locator('.cm-line').first().boundingBox())!.height;
    if (width === 390) expect(h).toBeGreaterThan(row * 1.5);
    await expect(line).toHaveCSS('white-space', /pre-wrap|break-spaces/);
    await page.screenshot({ path: `${SHOTS}/q55-${width}.png`, fullPage: width === 390 });

    const q2 = await openAnswer(page, 2, 'python');
    await expect(q2).toContainText('# n // 2 drops the remainder; doubling it gives n back only when nothing');
    await noSidewaysOverflow(page, q2, width);
    await numbersOncePerLine(q2);
  });
}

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
  await lines.evaluate((e) => (e.scrollLeft = e.scrollWidth));
  const first = page.locator('.code-line').first();
  const right = await first.locator('.code-line__text').evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect().right;
  });
  const box = (await lines.boundingBox())!;
  expect(right).toBeLessThanOrEqual(box.x + box.width);
  await expect(first.locator('.code-line__num')).toHaveCSS('position', 'sticky');
  const hl = await page.locator('.code-lines__highlight').evaluate((e) => e.getBoundingClientRect().width);
  expect(hl).toBeGreaterThanOrEqual(sizes.sw - 1);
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
