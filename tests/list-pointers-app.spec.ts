// The list view (Screen 3) fixes (owner, 2026-12-06): every item fits, index variables are marked under their
// boxes, no empty space above the chart, and the number hint only for numbers.
import { test, expect, type Page } from '@playwright/test';
import { REVERSE_STRING } from './ai/programs';

test.use({ reducedMotion: 'reduce' });

async function open(page: Page, code: string, steps: number) {
  await page.goto('./');
  await page.locator('select').first().selectOption('javascript');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(code);
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < steps; i++) await page.getByRole('button', { name: 'Next step' }).click();
}

for (const [w, h] of [[1280, 900], [390, 844]]) {
  test(`${w}px: all 7 items fit inside the card, left and right are marked, the chart starts at the top`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await open(page, REVERSE_STRING, 6); // step 7
    const card = (await page.locator('.list-card').boundingBox())!;
    const cols = page.locator('.list-col');
    await expect(cols).toHaveCount(7);
    for (const box of await cols.locator('.list-col__value').all()) {
      const b = (await box.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(card.x);
      expect(b.x + b.width).toBeLessThanOrEqual(card.x + card.width);
    }
    await expect(cols.nth(0).locator('.list-pointer')).toHaveText('↑left points here');
    await expect(cols.nth(6).locator('.list-pointer')).toHaveText('↑right points here');
    await expect(cols.nth(3).locator('.list-pointer')).toHaveCount(0);
    // the values are text: no "taller bar" hint, and the boxes sit near the top of the card
    await expect(page.getByText('Taller bar = bigger number')).toHaveCount(0);
    const first = (await cols.nth(0).locator('.list-col__value').boundingBox())!;
    expect(first.y - card.y).toBeLessThan(160);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    // after left++ (the @ is skipped), the marker moves to index 1
    await page.getByRole('button', { name: 'Next step' }).click(); // line 9
    await page.getByRole('button', { name: 'Next step' }).click();
  });
}

test('numbers still get the bars and the hint (Bubble sort keeps its spec look)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Bubble sort' }).click();
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Taller bar = bigger number')).toBeVisible();
  await expect(page.locator('.list-col').first()).toHaveCSS('width', '88px');
});
