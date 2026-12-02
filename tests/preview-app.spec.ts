// Home's live preview (owner, 2026-12-02; docs/new-mockups "Home live preview"): five steps of the
// Factorial example from the real trace, with Back / Next. Nothing runs and Pyodide is not loaded for it.
import { test, expect, type Page } from '@playwright/test';
import { FACTORIAL_TRACE } from '../src/examples/factorialTrace';
import { PREVIEW_STEP_INDEXES } from '../src/examples/factorialPreview';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/preview';
const preview = (page: Page) => page.getByTestId('live-preview');
const next = (page: Page) => page.getByRole('button', { name: /^Next: next step of the preview/ });
const back = (page: Page) => page.getByRole('button', { name: /^Back: previous step of the preview/ });

test('the five steps are the agreed ones, taken from the real Factorial trace', () => {
  const steps = PREVIEW_STEP_INDEXES.map((i) => FACTORIAL_TRACE.steps[i]);
  // the call factorial(3)
  expect(steps[0].line).toBe(6);
  expect(steps[0].frames.at(-1)!.name).toBe('factorial(3)');
  // the check n == 0
  expect(FACTORIAL_TRACE.source.split('\n')[steps[1].line - 1].trim()).toBe('if n == 0:');
  // the recursive return line (factorial(2) opens)
  expect(FACTORIAL_TRACE.source.split('\n')[steps[2].line - 1].trim()).toBe('return n * factorial(n - 1)');
  expect(steps[2].frames.at(-1)!.name).toBe('factorial(2)');
  // n = 0 reached with five boxes on the stack
  expect(steps[3].frames).toHaveLength(5);
  expect(steps[3].frames.at(-1)!.vars).toEqual({ n: '0' });
  // the answer 6 unwound and printed
  expect(steps[4].frames).toHaveLength(1);
  expect(steps[4].frames[0].vars.result).toBe('6');
  expect(steps[4].output).toBe('6\n');
});

test('Next and Back move through the 5 steps; the content is the real trace\'s; first / last disable the right button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  await expect(preview(page)).toContainText('Factorial · Python');
  await expect(back(page)).toBeDisabled();
  await expect(next(page)).toBeEnabled();
  for (let k = 0; k < PREVIEW_STEP_INDEXES.length; k++) {
    const step = FACTORIAL_TRACE.steps[PREVIEW_STEP_INDEXES[k]];
    const top = step.frames.at(-1)!;
    await expect(preview(page)).toContainText(`Step ${k + 1} of 5`);
    await expect(page.locator('.preview__row--active')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.preview__row--active .code-row__num')).toHaveText(String(step.line));
    await expect(page.getByTestId('preview-explain')).toContainText(`What is happening: ${step.explain.what}`);
    await expect(page.getByTestId('preview-explain')).toContainText(`In real life: ${step.explain.life}`);
    const vars = Object.entries(top.vars).filter(([, v]) => v !== 'function').map(([n, v]) => `${n} = ${v}`);
    await expect(page.locator('.preview__box')).toHaveText(top.returns ? [...vars, top.returns] : vars);
    await expect(page.locator('.preview__chip')).toHaveText(step.frames.map((f, i) => (i === step.frames.length - 1 ? `${f.name} (top of the stack, running now)` : f.name)));
    await expect(page.locator('.preview__chip--top')).toHaveCSS('background-color', 'rgb(67, 56, 202)');
    if (k === 1) await page.screenshot({ path: `${SHOTS}/home-desktop.png` });
    if (k < 4) await next(page).click();
  }
  // Last step: Next is disabled and the focus moved to Back; the output shows 6.
  await expect(next(page)).toBeDisabled();
  await expect(back(page)).toBeFocused();
  await expect(page.locator('.preview__output')).toContainText('6');
  // Keyboard: Enter on Back goes back; at the start the focus moves to Next.
  for (let k = 0; k < 4; k++) await page.keyboard.press('Enter');
  await expect(preview(page)).toContainText('Step 1 of 5');
  await expect(back(page)).toBeDisabled();
  await expect(next(page)).toBeFocused();
  await expect(page.getByTestId('preview-explain')).toHaveAttribute('aria-live', 'polite');
});

test('no Pyodide request while Home loads and the preview is used (before the background preload)', async ({ page }) => {
  const pyodide: string[] = [];
  page.on('request', (r) => {
    if (/pyodide/i.test(r.url())) pyodide.push(r.url());
  });
  // Hold the clock so the background preload (1.5 s after load, kept on purpose) does not start.
  await page.clock.install();
  await page.goto('./');
  await expect(preview(page)).toBeVisible();
  for (let k = 0; k < 4; k++) await next(page).click();
  for (let k = 0; k < 4; k++) await back(page).click();
  await page.clock.runFor(1000);
  expect(pyodide).toEqual([]);
});

test('the preview follows the code areas\' light / dark theme and shows code like the editor', async ({ page }) => {
  await page.goto('./');
  const code = page.locator('.preview__code');
  await expect(code).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  await expect(code).toHaveCSS('font-variant-ligatures', 'none');
  await expect(code.locator('.tok-keyword').first()).toHaveText('def');
  await expect(code.locator('.code-row__num')).toHaveText(['1', '2', '3', '4', '5', '6', '7']);
  await page.getByRole('button', { name: 'Switch editor to light theme' }).click();
  await expect(code).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await expect(code.locator('.tok-keyword').first()).toHaveCSS('color', 'rgb(139, 31, 169)');
});

test('phone: the preview sits below the editor and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const editor = (await page.locator('.editor-card').boundingBox())!;
  const box = (await preview(page).boundingBox())!;
  expect(box.y).toBeGreaterThan(editor.y + editor.height);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await next(page).click();
  await next(page).click();
  await next(page).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await preview(page).screenshot({ path: `${SHOTS}/phone.png` });
  for (const b of [next(page), back(page)]) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
