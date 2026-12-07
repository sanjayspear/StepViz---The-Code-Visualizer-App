// Code shows every character as typed: font ligatures are off wherever code appears, so ==, ===,
// !=, <=, >=, =>, -> and :: never join into one symbol (beginners must tell = from == from ===).
import { test, expect, type Locator } from '@playwright/test';

async function ligaturesOff(target: Locator) {
  const style = await target.evaluate((el) => {
    const s = getComputedStyle(el);
    return { ligatures: s.fontVariantLigatures, features: s.fontFeatureSettings };
  });
  expect(style.ligatures).toBe('none');
  // The browser may list the two settings in either order.
  expect(style.features.replace(/\s/g, '').split(',').sort()).toEqual(['"calt"0', '"liga"0']);
}

test('no ligatures in the Home editor, the step view (Screens 2 and 3) and the Practice page', async ({ page }) => {
  await page.goto('./');
  await ligaturesOff(page.locator('.cm-content'));
  await ligaturesOff(page.locator('.cm-line').first());

  // Screen 2: a code line of Factorial (its line 2 has ==).
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(page.locator('.code-line').nth(1)).toContainText('if n == 0:');
  await ligaturesOff(page.locator('.code-line__text').nth(1));

  // Screen 3: Bubble sort's loops view.
  await page.getByRole('button', { name: 'Edit code' }).click();
  await page.getByRole('button', { name: 'Bubble sort', exact: true }).click();
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(page.locator('.list-column')).toBeVisible();
  await ligaturesOff(page.locator('.code-line__text').first());

  // Practice: the answer editor and the worked answer's code.
  await page.goto('./#/practice/q/3?from=basics-math');
  await ligaturesOff(page.locator('.practice-work .cm-content'));
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await ligaturesOff(page.locator('.practice-answer__code .cm-content'));
});
