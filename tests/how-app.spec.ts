// Screen 5: How it works (spec page 15, kept to the parts for students, true of the app as built).
import { test, expect } from '@playwright/test';

test('Home links to How it works; the page has the pipeline, exact traces and safety; Back goes home', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'How it works' }).click();
  await expect(page).toHaveURL(/#\/how-it-works$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How StepViz works');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['1 · The pipeline', '2 · Exact trace in every language', '3 · Safety and limits']);
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Paste', 'Run safely', 'Record the trace', 'Explain', 'Animate']);
  await expect(page.getByText('Exact trace · Python, JavaScript, Java, C++, C')).toBeVisible();
  await expect(page.locator('.how-safety__row strong')).toHaveText(['Sandboxed:', 'Infinite loops:', 'Input and big programs:']);
  // Nothing that is not true of the app: no AI, no server function, no build notes.
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\bAI\b|Claude|serverless|Suggested tech|Build order|beta/);
  // The info-page title size from section 5.
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-size', '44px');
  await page.getByRole('link', { name: 'Back to home screen' }).click();
  await expect(page.getByRole('heading', { name: 'Paste any code. Watch it run, one step at a time.' })).toBeVisible();
});

test('phone: the page fits 390 px with one card per row, and the link targets are 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/how-it-works');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How StepViz works');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const boxes = await page.locator('.how-step').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(boxes.map(Math.round)).size).toBe(1);
  expect((await page.getByRole('link', { name: 'Back to home screen' }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('phone: Home has a How it works link at the bottom (not in the header); desktop has it in the header only', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'How it works' })).toBeHidden();
  const bottom = page.locator('.home-how-link');
  await expect(bottom).toBeVisible();
  expect((await bottom.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await bottom.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How StepViz works');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await expect(page.locator('.home-how-link')).toBeHidden();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'How it works' })).toBeVisible();
});
