// Maximize / minimize the code panel (owner, 2026-12-02): icon-only controls with aria-labels and
// tooltips, F (when not typing) and Esc, remembered per screen, and phones without overflow.
import { test, expect, type Page } from '@playwright/test';

/** The 44 x 44 px hit area: the button gets the click 5 px outside its drawn 32 px box, on every side. */
async function expectHitArea44(button: import('@playwright/test').Locator) {
  const ok = await button.evaluate((el) => {
    const b = el.getBoundingClientRect();
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const half = 21; // 1 px in from the 44 px edge (elementFromPoint works in whole pixels)
    return [
      [cx - half, cy],
      [cx + half, cy],
      [cx, cy - half],
      [cx, cy + half],
    ].every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
  });
  expect(ok).toBe(true);
}

test.use({ reducedMotion: 'reduce' });

const full = (page: Page) => page.getByRole('button', { name: 'Full screen', exact: true });
const exitFull = (page: Page) => page.getByRole('button', { name: 'Exit full screen' });
const minimize = (page: Page) => page.getByRole('button', { name: 'Minimize the code' });
const restore = (page: Page) => page.getByRole('button', { name: 'Show the code' });
const visualize = (page: Page) => page.getByRole('button', { name: /Visualize my code/ });

async function noOverflow(page: Page) {
  const { sw, w } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
  expect(sw).toBeLessThanOrEqual(w);
}

test('Home: the icon maximizes (Visualize stays in view), Esc exits, F toggles only when not typing', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  // Icon-only, 44 x 44 (the spec's touch-target minimum, above the brief's 40), with a tooltip.
  const icon = full(page);
  await expect(icon).toHaveText('Full screen (f)'); // the tooltip text (hidden until hover / focus)
  await expectHitArea44(icon);
  await icon.click();
  const card = page.locator('.editor-card');
  await expect(card).toHaveClass(/editor-card--max/);
  const cardBox = (await card.boundingBox())!;
  expect(cardBox.width).toBe(1280);
  expect(cardBox.height).toBe(800);
  expect((await page.locator('.cm-editor').boundingBox())!.height).toBeGreaterThan(400);
  await expect(visualize(page)).toBeInViewport();
  await expect(exitFull(page)).toHaveText('Exit full screen (f)');
  await page.keyboard.press('Escape');
  await expect(card).not.toHaveClass(/editor-card--max/);
  // F with the focus outside the editor toggles; inside the editor it is just the letter f.
  await page.locator('.home-hero__title').click();
  await page.keyboard.press('f');
  await expect(card).toHaveClass(/editor-card--max/);
  await page.keyboard.press('f');
  await expect(card).not.toHaveClass(/editor-card--max/);
  await page.locator('.cm-content').click();
  await page.keyboard.press('End');
  await page.keyboard.press('f');
  await expect(card).not.toHaveClass(/editor-card--max/);
  await expect(page.locator('.cm-content')).toContainText(/\)f/); // typed at the end of the line clicked
});

test('Home: minimize to the header bar and restore; the state is remembered after a reload', async ({ page }) => {
  await page.goto('./');
  await minimize(page).click();
  await expect(page.locator('.cm-editor')).toBeHidden();
  await expect(page.locator('.editor-card select')).toBeVisible();
  await expect(visualize(page)).toBeVisible();
  await page.reload();
  await expect(page.locator('.cm-editor')).toBeHidden();
  await restore(page).click();
  await expect(page.locator('.cm-editor')).toBeVisible();
  await full(page).click();
  await page.reload();
  await expect(page.locator('.editor-card')).toHaveClass(/editor-card--max/);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('.editor-card')).not.toHaveClass(/editor-card--max/);
});

test('the minimap and line numbers follow the editor when it is maximized and minimized', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(Array.from({ length: 80 }, (_, i) => `x = ${i}`).join('\n'));
  const map = page.getByTestId('minimap');
  await expect(map).toBeVisible();
  const small = (await map.boundingBox())!.height;
  await page.locator('.home-hero__title').click({ force: true });
  await page.keyboard.press('f');
  await expect.poll(async () => (await map.boundingBox())?.height ?? 0).toBeGreaterThan(small + 200);
  await expect(page.locator('.cm-lineNumbers')).toBeVisible();
  await page.keyboard.press('Escape');
  await minimize(page).click();
  await expect(map).toHaveCount(0);
  await restore(page).click();
  await expect(map).toBeVisible();
});

test('step view: full width hides the call stack (explanation and controls stay); minimize leaves the header bar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await visualize(page).click();
  await expect(page.locator('.stack-card')).toBeVisible();
  await full(page).click();
  await expect(page.locator('.stack-card')).toBeHidden();
  await expect(page.locator('.explain-card')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next step' })).toBeVisible();
  const panel = (await page.locator('.code-panel').boundingBox())!;
  expect(panel.width).toBeGreaterThan(1000);
  await page.keyboard.press('Escape');
  await expect(page.locator('.stack-card')).toBeVisible();
  // F works here too (nothing to type in).
  await page.keyboard.press('f');
  await expect(page.locator('.stack-card')).toBeHidden();
  await page.keyboard.press('f');
  // Minimize: the lines hide, the call stack takes the whole width.
  await minimize(page).click();
  await expect(page.locator('.code-lines')).toBeHidden();
  await expect(page.locator('.code-panel__heading')).toHaveText('Code');
  expect((await page.locator('.stack-card').boundingBox())!.width).toBeGreaterThan(1000);
  // Remembered: the next program opens minimized too.
  await page.reload();
  await visualize(page).click();
  await expect(page.locator('.code-lines')).toBeHidden();
  // "Which line runs next?" needs the lines: the panel opens again by itself.
  await page.getByRole('button', { name: 'Quiz mode: off' }).click();
  for (let i = 0; i < 14 && !(await page.locator('.code-line__pick').count()); i++) {
    await page.getByRole('button', { name: 'Next step' }).click();
    if (await page.locator('.quiz-choice').count()) await page.locator('.quiz-choice').first().click();
  }
  await expect(page.locator('.code-line__pick').first()).toBeVisible();
  await expect(page.locator('.code-lines')).toBeVisible();
  await page.getByRole('button', { name: 'Quiz mode: on' }).click();
});

test('Practice: full screen keeps Run tests and Visualize in view; minimize and restore', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/practice/q/3?from=basics-math');
  await full(page).click();
  await expect(page.locator('.practice-work')).toHaveClass(/practice-work--max/);
  await expect(page.getByRole('button', { name: 'Run tests' })).toBeInViewport();
  await expect(visualize(page)).toBeInViewport();
  await page.keyboard.press('Escape');
  await minimize(page).click();
  await expect(page.locator('.practice-work .cm-editor')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Run tests' })).toBeVisible();
  await restore(page).click();
  await expect(page.locator('.practice-work .cm-editor')).toBeVisible();
});

test('phone: maximize is full screen with nothing overflowing; the step view has a slim icon row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await full(page).click();
  const card = (await page.locator('.editor-card').boundingBox())!;
  expect(card.width).toBe(390);
  expect(card.height).toBe(844);
  await noOverflow(page);
  await expect(visualize(page)).toBeInViewport();
  await page.keyboard.press('Escape');
  await visualize(page).click();
  // Slim row: no visible heading, the icons at the top of the code panel (save, copy, light / dark, full screen,
  // minimize; save and copy since 2026-12-07), and nothing overflows.
  await expect(page.locator('.code-panel__heading')).toHaveCount(0);
  await expect(page.locator('.code-panel__bar').getByRole('button')).toHaveText(['Save to a file (Ctrl+S)', 'Copy code', 'Switch editor to light theme', 'Full screen (f)', 'Minimize the code']);
  await noOverflow(page);
  await page.locator('.code-panel__bar').getByRole('button', { name: 'Full screen', exact: true }).click();
  await expect(page.locator('.stack-card')).toBeHidden();
  await noOverflow(page);
  await page.getByRole('button', { name: 'Exit full screen' }).click();
  await minimize(page).click();
  await expect(page.locator('.code-lines')).toBeHidden();
  await noOverflow(page);
});
