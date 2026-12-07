// The "Install Ollama" popup on startup (owner, 2026-12-06): desktop only, every load, until "Do not show again".
import { test, expect, type Page, type Route } from '@playwright/test';
import { audit } from './learn/audit';

test.use({ reducedMotion: 'reduce' });

const KEY = 'stepviz.ollamaPrompt.dismissed';
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Get smarter explanations with Ollama' });

/** Opt in (automation does not see the popup otherwise), stand-in Ollama, optional OS and broken storage. */
async function setup(page: Page, o: { ollama: 'off' | 'models' | 'no-models'; os?: 'Windows' | 'macOS' | 'Linux'; brokenStorage?: boolean }) {
  await page.addInitScript(({ os, broken }) => {
    (window as unknown as Record<string, unknown>).__stepvizOllamaPromptTest = true;
    if (os) Object.defineProperty(Navigator.prototype, 'userAgentData', { configurable: true, get: () => ({ platform: os }) });
    if (broken) Object.defineProperty(window, 'localStorage', { configurable: true, get: () => { throw new DOMException('blocked', 'SecurityError'); } });
  }, { os: o.os, broken: o.brokenStorage ?? false });
  await page.route('http://localhost:11434/**', async (route: Route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    if (o.ollama === 'off') return route.abort('connectionrefused');
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (route.request().url().endsWith('/api/tags')) return route.fulfill({ headers, json: { models: o.ollama === 'models' ? [{ name: 'llama3.2:3b' }] : [] } });
    return route.fulfill({ headers, json: { message: { content: '' } } });
  });
}

test('desktop: shown when Ollama is not detected; the page stays visible behind it; the audit passes', async ({ page }) => {
  await setup(page, { ollama: 'off' });
  await page.goto('./');
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toContainText('StepViz works without it');
  await expect(dialog(page).getByRole('heading', { name: 'Get smarter explanations with Ollama' })).toBeFocused();
  // the backdrop only dims
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.ollama-prompt')!, '::backdrop').backgroundColor);
  expect(Number(bg.match(/[\d.]+\)$/)![0].replace(')', ''))).toBeLessThanOrEqual(0.35);
  await audit(page, 'Ollama popup', false);
});

test('hidden on a 390px phone, and hidden when Ollama answers with a model', async ({ page, browser }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page, { ollama: 'off' });
  await page.goto('./');
  await page.waitForTimeout(2500);
  await expect(dialog(page)).toHaveCount(0, { timeout: 100 }).catch(async () => expect(dialog(page)).toBeHidden());
  const p2 = await browser.newPage();
  await setup(p2, { ollama: 'models' });
  await p2.goto('./');
  await p2.waitForTimeout(2500);
  await expect(dialog(p2)).toBeHidden();
  // Ollama running but no model yet: shown
  const p3 = await browser.newPage();
  await setup(p3, { ollama: 'no-models' });
  await p3.goto('./');
  await expect(dialog(p3)).toBeVisible();
});

for (const how of ['Close', 'Set up later', 'Escape'] as const) {
  test(`"Do not show again" ticked, then ${how}: stored, and gone after reload`, async ({ page }) => {
    await setup(page, { ollama: 'off' });
    await page.goto('./');
    const d = dialog(page);
    await expect(d).toBeVisible();
    const box = d.getByRole('checkbox', { name: 'Do not show again' });
    await expect(box).not.toBeChecked();
    const label = (await d.locator('.ollama-prompt__check').boundingBox())!;
    expect(label.height).toBeGreaterThanOrEqual(44);
    await box.check();
    if (how === 'Escape') await page.keyboard.press('Escape');
    else await d.getByRole('button', { name: how, exact: true }).click();
    await expect(d).toBeHidden();
    expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('1');
    await page.reload();
    await page.waitForTimeout(2500);
    await expect(dialog(page)).toBeHidden();
  });
}

test('closed without ticking: nothing stored, and it comes back after reload', async ({ page }) => {
  await setup(page, { ollama: 'off' });
  await page.goto('./');
  await dialog(page).getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  await page.reload();
  await expect(dialog(page)).toBeVisible();
});

test('storage blocked: "Do not show again" lasts for the session', async ({ page }) => {
  await setup(page, { ollama: 'off', brokenStorage: true });
  await page.goto('./');
  await dialog(page).getByRole('checkbox', { name: 'Do not show again' }).check();
  await dialog(page).getByRole('button', { name: 'Close', exact: true }).click();
  expect(await page.evaluate((k) => sessionStorage.getItem(k), KEY)).toBe('1');
  await page.reload();
  await page.waitForTimeout(2500);
  await expect(dialog(page)).toBeHidden();
});

for (const [os, tab] of [['Windows', 'Windows'], ['macOS', 'macOS'], ['Linux', 'Linux']] as const) {
  test(`${os}: its tab is chosen, commands carry this site's address, Copy copies the exact command; arrows switch tabs`, async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await setup(page, { ollama: 'off', os });
    await page.goto('./');
    const d = dialog(page);
    const tabs = d.getByRole('tablist', { name: 'Your computer' }).getByRole('tab');
    await expect(tabs).toHaveText(['Windows', 'macOS', 'Linux'].map((t) => (t === tab ? `${t} (this computer)` : t)));
    await expect(d.getByRole('tab', { selected: true })).toContainText(tab);
    const origin = new URL(baseURL!).origin;
    const allow = { Windows: `setx OLLAMA_ORIGINS "${origin}"`, macOS: `launchctl setenv OLLAMA_ORIGINS "${origin}"`, Linux: `[Service]\nEnvironment="OLLAMA_ORIGINS=${origin}"` }[os];
    const label = os === 'Linux' ? 'Lines to add under [Service]' : 'Allow this site';
    await expect(d.getByLabel(label, { exact: true })).toHaveText(allow);
    await d.getByRole('button', { name: `Copy: ${label}` }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(allow);
    await d.getByRole('button', { name: 'Copy: Download the model' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ollama pull llama3.2:3b');
    if (os === 'Windows') await expect(d.getByRole('link', { name: 'https://ollama.com/download/windows' })).toBeVisible();
    if (os === 'macOS') await expect(d.getByRole('link', { name: 'https://ollama.com/download/mac' })).toBeVisible();
    if (os === 'Linux') await expect(d.getByLabel('Install Ollama', { exact: true })).toHaveText('curl -fsSL https://ollama.com/install.sh | sh');
    // arrow keys move between the tabs
    await d.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(d.getByRole('tab', { selected: true })).not.toContainText(tab);
    await expect(d.getByRole('tab', { selected: true })).toBeFocused();
  });
}

test('Test connection: the existing results; Connected says All set and turns AI explanations on', async ({ page }) => {
  await setup(page, { ollama: 'off' });
  await page.goto('./');
  const d = dialog(page);
  await d.getByRole('button', { name: 'Test connection' }).click();
  await expect(d.locator('.ai-result__title')).toHaveText('Not running');
  // Ollama starts, with a model
  await page.unroute('http://localhost:11434/**');
  await page.route('http://localhost:11434/**', (route) => route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { models: [{ name: 'llama3.2:3b' }] } }));
  await d.getByRole('button', { name: 'Test connection' }).click();
  await expect(d.getByText('All set')).toBeVisible();
  await expect(d.locator('.ai-result__title')).toHaveText('Connected');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.ai.v1')!).enabled)).toBe(true);
});

test('AI settings: the startup toggle clears the stored flag, and the guide opens again from there', async ({ page }) => {
  await setup(page, { ollama: 'models' });
  await page.goto('./');
  await page.evaluate((k) => {
    localStorage.setItem(k, '1');
    localStorage.setItem('stepviz.ai.v1', JSON.stringify({ enabled: true, dismissed: false, model: 'llama3.2:3b' }));
  }, KEY);
  await page.goto('./');
  await page.locator('select').first().selectOption('javascript');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('let a = 1;');
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  // (Home has an Ask panel with AI settings too since 2026-12-07: wait for the step view first)
  await expect(page.locator('.step-screen')).toBeVisible();
  await page.getByRole('region', { name: 'Ask about this' }).getByRole('button', { name: 'AI settings' }).click();
  const settings = page.getByRole('dialog', { name: 'AI settings' });
  const toggle = settings.getByRole('checkbox', { name: 'Show the install popup on startup' });
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();
  await settings.getByRole('button', { name: 'Show the Ollama setup guide again' }).click();
  await expect(dialog(page)).toBeVisible();
  await expect(settings).toBeHidden();
});
