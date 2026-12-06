// Step page polish (owner, 2026-12-06): the stepping controls stay reachable, answers render as formatted text,
// small text is readable, buttons that do not apply are disabled, program questions use the run.
import { test, expect, type Page } from '@playwright/test';
import { audit } from './learn/audit';

test.use({ reducedMotion: 'reduce' });

const FACTORIAL = `def factorial(n):
    if n == 1:
        return 1
    return n * factorial(n - 1)

print(factorial(3))`;

async function open(page: Page, code = FACTORIAL, language = 'python', aiOn = false) {
  await page.goto('./');
  await page.evaluate((on) => {
    localStorage.clear();
    if (on) localStorage.setItem('stepviz.ai.v1', JSON.stringify({ enabled: true, dismissed: false, model: 'llama3.2:3b' }));
  }, aiOn);
  await page.goto('./');
  await page.locator('select').first().selectOption(language);
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(code);
  await page.getByRole('button', { name: /Visualize my code|Loading Python…/ }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 60_000 });
}
const askBox = (page: Page) => page.getByRole('textbox', { name: 'Your question' });

for (const [w, h] of [[1280, 800], [390, 844]] as const) {
  test(`${w}px: the stepping controls stay on screen while long answers are open, and cover nothing at the end`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await open(page);
    if (w < 900) await page.getByRole('button', { name: 'Ask', exact: true }).click();
    // ten answers make the page long
    for (let i = 0; i < 6; i++) {
      await askBox(page).fill('what is recursion?');
      await askBox(page).press('Enter');
    }
    if (w < 900) await page.keyboard.press('Escape');
    const controls = page.getByRole('region', { name: 'Controls' });
    for (const y of [0, 600, 1200]) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const box = (await controls.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(h + 1);
      expect(box.y).toBeGreaterThanOrEqual(0);
      await expect(page.getByRole('button', { name: 'Next step' })).toBeInViewport();
    }
    // the progress bar is inside the bar
    await expect(controls.getByRole('progressbar', { name: 'Progress' })).toBeVisible();
    // at the very end, the last thing above the bar is not hidden behind it
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = (await controls.boundingBox())!;
    const above = w < 900 ? page.locator('.step-main > *:not(.controls-card):visible').last() : page.locator('.ask-panel');
    const last = (await above.boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(bar.y + 1);
  });
}

test('arrow keys step, but not while typing in the Ask box', async ({ page }) => {
  await open(page);
  const progress = page.getByRole('progressbar', { name: 'Progress' });
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  await expect(progress).toHaveAttribute('aria-valuenow', '2');
  await page.keyboard.press('ArrowLeft');
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await askBox(page).fill('abc');
  await askBox(page).press('ArrowLeft');
  await askBox(page).press('ArrowRight');
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
});

export { open, FACTORIAL, askBox, audit };
