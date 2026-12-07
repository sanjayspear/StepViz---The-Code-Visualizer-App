// TypeScript in the app (owner, 2026-12-02): picked like the other languages, type-checked in its own
// worker, run by the JavaScript tracer.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const visualize = (page: Page) => page.getByRole('button', { name: /Visualize my code/ });
const kicker = (page: Page) => page.locator('.explain-card__kicker');
const editorLines = (page: Page) => page.locator('.cm-line').allTextContents();
async function setCode(page: Page, source: string) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(source);
}

test('TypeScript is selectable: examples switch to TypeScript; Factorial plays its hand-written steps', async ({ page }) => {
  await page.goto('./');
  await page.locator('select').selectOption('typescript');
  await expect(page.locator('select option:checked')).toHaveText('TypeScript');
  expect((await editorLines(page))[0]).toBe('function factorial(n: number): number {');
  await expect(page.locator('.pill--green')).toHaveText([
    'Python · exact trace',
    'JavaScript · exact trace',
    'TypeScript · exact trace',
    'Java · exact trace',
    'C++ · exact trace',
    'C · exact trace',
  ]);
  const started = Date.now();
  await visualize(page).click();
  await expect(page.locator('.step-badge')).toHaveText('TypeScript · exact trace');
  await expect(kicker(page)).toHaveText('What is happening · Step 1 of 15');
  await expect(page.locator('.explain-card__what')).toHaveText('TypeScript reads the function and saves factorial for later. Nothing runs yet.');
  await expect(page.locator('.code-line').first()).toHaveText('1function factorial(n: number): number {');
  console.log('first TypeScript run took', Date.now() - started, 'ms');
  // Back on Home, JavaScript swaps the unchanged example for its JavaScript version.
  await page.getByRole('button', { name: 'Edit code' }).click();
  await page.locator('select').selectOption('javascript');
  expect((await editorLines(page))[0]).toBe('function factorial(n) {');
});

test('pasted TypeScript runs live; a type mistake stays on Home with its line; unsupported features say so', async ({ page }) => {
  await page.goto('./');
  await page.locator('select').selectOption('typescript');
  await setCode(page, 'let total: number = 0;\nfor (let i = 1; i <= 3; i++) {\n  total = total + i;\n}\nconsole.log(total);\nlet name: string = 5;');
  await visualize(page).click();
  await expect(page.getByText('Line 6: name is a string box, so it can\'t hold 5.')).toBeVisible({ timeout: 30_000 });
  await setCode(page, 'interface Pet {\n  name: string;\n}\nconst pets: Pet[] = [{ name: "Rex" }];\nfor (const p of pets) {\n  console.log(p.name);\n}');
  await visualize(page).click();
  await expect(kicker(page)).toHaveText(/Step 1 of \d+$/, { timeout: 30_000 });
  await expect(page.locator('.step-topbar__title')).toHaveText('Your code');
  while (await page.getByRole('button', { name: 'Next step' }).isEnabled()) await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByTestId('output')).toHaveText('Rex');
  await page.getByRole('button', { name: 'Edit code' }).click();
  await setCode(page, 'enum Color { Red }');
  await visualize(page).click();
  await expect(page.getByText("Line 1: StepViz can't run enums in TypeScript yet. Use an object or string values instead.")).toBeVisible();
});

test('a TypeScript share link opens at the same step', async ({ page, browser }) => {
  await page.goto('./');
  await page.locator('select').selectOption('typescript');
  await page.getByRole('button', { name: 'For loop', exact: true }).click();
  await visualize(page).click();
  await expect(kicker(page)).toHaveText(/Step 1 of 9$/, { timeout: 30_000 });
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain('lang=typescript&step=3');
  const other = await (await browser.newContext()).newPage();
  await other.goto(link);
  await expect(other.locator('.explain-card__kicker')).toHaveText(/Step 3 of 9$/, { timeout: 30_000 });
  await expect(other.locator('.step-badge')).toHaveText('TypeScript · exact trace');
});
