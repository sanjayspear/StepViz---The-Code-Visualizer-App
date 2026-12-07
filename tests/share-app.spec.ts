// Share link in the app: copies (desktop) or opens the phone's share menu; the link opens the same
// program at the same step, with its input, in a fresh page.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const visualize = (page: Page) => page.getByRole('button', { name: /Visualize my code|Loading Python…/ });
const kicker = (page: Page) => page.locator('.explain-card__kicker');

async function setCode(page: Page, source: string) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(source);
}

test('desktop: Share link copies a link that opens the same program, input and step', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await setCode(page, 'name = input("Name? ")\nage = int(input())\nprint("Hi", name, age + 1)');
  await visualize(page).click();
  await page.getByLabel('Your program asks for input. Type one line per input() call.').fill('Sam\n15');
  await visualize(page).click();
  await expect(kicker(page)).toHaveText(/Step 1 of 3$/, { timeout: 60_000 });
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(kicker(page)).toHaveText(/Step 2 of 3$/);
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/#\/share\?lang=python&step=2&code=[uz][\w-]+&input=[uz][\w-]+$/);
  expect(link).not.toContain('Sam'); // packed, not readable in the address

  // Someone else opens it: same step, same values, nothing typed.
  const other = await (await browser.newContext()).newPage();
  await other.goto(link);
  await expect(kicker(other)).toHaveText(/Step 2 of 3$/, { timeout: 60_000 });
  await expect(other.locator('.step-topbar__title')).toHaveText('Your code');
  await expect(other.getByTestId('frame').first()).toContainText('name = \'Sam\'');
  await other.getByRole('button', { name: 'Next step' }).click();
  await expect(other.getByTestId('output')).toHaveText('Name? Sam\n15\nHi Sam 16');
  // Edit code: Home with the program and its input filled in; the address is plain again.
  await other.getByRole('button', { name: 'Edit code' }).click();
  await expect(other.locator('.cm-content')).toContainText('print("Hi", name, age + 1)');
  await expect(other.locator('#program-input')).toHaveValue('Sam\n15');
  expect(new URL(other.url()).hash).toBe('');
});

test('phone: Share link opens the share menu with the link; an example opens its own hand-written steps', async ({ page, browser }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    (window as unknown as { shared: ShareData[] }).shared = [];
    navigator.share = async (data?: ShareData) => {
      (window as unknown as { shared: ShareData[] }).shared.push(data ?? {});
    };
  });
  await page.goto('./');
  await page.locator('select').selectOption('java');
  await visualize(page).click();
  await expect(kicker(page)).toHaveText('Step 1 of 14');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared.length)).toBe(1);
  const shared = await page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared);
  expect(shared[0].title).toBe('StepViz: factorial(3)');
  expect(shared[0].url).toMatch(/#\/share\?lang=java&step=5&code=/);
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toHaveCount(0);

  const other = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await other.goto(shared[0].url!);
  await expect(kicker(other)).toHaveText('What is happening · Step 5 of 14', { timeout: 30_000 });
  await expect(other.locator('.step-badge')).toHaveText('Java · exact trace');
  await expect(other.locator('.step-topbar__title')).toHaveText('factorial(3)');
});

test('a damaged link stays on Home and says so; a step past the end opens the last step', async ({ page }) => {
  await page.goto('./#/share?lang=python&step=3&code=zq1Y');
  await expect(page.getByText('This share link is not complete, so the program can\'t be shown. Ask for the link again.')).toBeVisible();
  expect(new URL(page.url()).hash).toBe('');
  await page.goto('./#/share?lang=javascript&step=99&code=' + 'u' + Buffer.from('let a = 1;\nlet b = a + 1;\n').toString('base64url'));
  await expect(kicker(page)).toHaveText(/Step 2 of 2$/, { timeout: 30_000 });
});

test('Python sets of text come out in the same order on every run, so a shared link shows the same thing', async ({ browser }) => {
  const outputs: string[] = [];
  for (let i = 0; i < 2; i++) {
    const page = await (await browser.newContext()).newPage();
    await page.goto('./');
    await setCode(page, 'print({"apple", "pear", "fig", "kiwi", "plum"})');
    await visualize(page).click();
    outputs.push((await page.getByTestId('output').textContent({ timeout: 60_000 })) ?? '');
  }
  expect(outputs[0]).toMatch(/^\{'/);
  expect(outputs[1]).toBe(outputs[0]);
});
