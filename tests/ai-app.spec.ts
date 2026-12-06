// Optional AI explanations with Ollama (owner, 2026-12-06): opt-in, with a first-run setup guide. Ollama is
// replaced by a stand-in at http://localhost:11434 that answers like the real one, including refusing this site
// (no CORS header) while still being reachable.
import { test, expect, type Page, type Route } from '@playwright/test';
import { audit } from './learn/audit';

test.use({ reducedMotion: 'reduce' });

const OLLAMA = 'http://localhost:11434';
type Mode = 'connected' | 'no-model' | 'not-running' | 'blocked';
interface Fake {
  mode: Mode;
  models?: string[];
  /** the AI's reply to /api/chat */
  reply?: string;
}

/** Stand-in Ollama; change `fake.mode` during a test to change its answers. Returns every request it saw. */
async function fakeOllama(page: Page, fake: Fake) {
  const seen: string[] = [];
  await page.route(`${OLLAMA}/**`, async (route: Route) => {
    const req = route.request();
    seen.push(`${req.method()} ${new URL(req.url()).pathname}`);
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (fake.mode === 'not-running') return route.abort('connectionrefused');
    // blocked: Ollama answers, but without permission for this site (the browser hides the answer)
    const headers = fake.mode === 'blocked' ? {} : cors;
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    // real Ollama answers a site it does not allow with 403 Forbidden (and no CORS header)
    if (fake.mode === 'blocked') return route.fulfill({ status: 403, body: 'Forbidden' });
    if (req.url().endsWith('/api/tags')) {
      const models = fake.mode === 'connected' ? (fake.models ?? ['llama3.2:3b']) : ['mistral:7b'];
      return route.fulfill({ headers, json: { models: models.map((name) => ({ name, model: name })) } });
    }
    return route.fulfill({ headers, json: { message: { role: 'assistant', content: fake.reply ?? '' } } });
  });
  return seen;
}

const visualize = (page: Page) => page.getByRole('button', { name: /Visualize my code|Loading Python…/ });

/** A small JavaScript program, traced live (step 1: let a = 2). */
async function openLiveTrace(page: Page, base = './') {
  await page.goto(base);
  await page.locator('select').first().selectOption('javascript');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText('let a = 2;\nlet b = a + 3;\nconsole.log(b);');
  await visualize(page).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
}

async function freshStorage(page: Page) {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
}

const explainButton = (page: Page) => page.getByRole('button', { name: 'Explain with AI' });
const card = (page: Page) => page.getByRole('region', { name: 'Get smarter explanations with Ollama (free, runs on your computer)' });
const guide = (page: Page) => page.getByRole('dialog', { name: 'Set up AI explanations with Ollama' });

test('off by default: nothing contacts Ollama until the student asks; hand-written examples have no AI', async ({ page }) => {
  const seen = await fakeOllama(page, { mode: 'connected' });
  await freshStorage(page);
  await visualize(page).click(); // the Factorial example (hand-written explanations)
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('region', { name: 'AI explanations' })).toHaveCount(0);
  await openLiveTrace(page);
  await expect(explainButton(page)).toBeVisible();
  await page.getByRole('button', { name: 'Next step' }).click();
  expect(seen).toEqual([]);
});

test('connected: "Explain with AI" says Connected, skips the card and the guide, and AI text replaces the built-in text', async ({ page }) => {
  const seen = await fakeOllama(page, { mode: 'connected', reply: JSON.stringify({ what: 'We put 2 into a new box called a.', life: 'Like writing 2 on a sticky note labelled a.' }) });
  await freshStorage(page);
  await openLiveTrace(page);
  await explainButton(page).click();
  await expect(page.getByText('Connected to Ollama. AI explanations are on.')).toBeVisible();
  await expect(card(page)).toHaveCount(0);
  await expect(guide(page)).toBeHidden();
  await expect(page.locator('.explain-card__what')).toHaveText('We put 2 into a new box called a.');
  await expect(page.locator('.ai-tag')).toHaveText('AI-explained (beta)');
  expect(seen).toContain('GET /api/tags');
  expect(seen).toContain('POST /api/chat');
  // the facts the AI was given are one click away
  await page.getByText('Show facts').click();
  await expect(page.getByRole('region', { name: 'AI explanations' }).locator('.ai-facts__text')).toContainText('Step 1 of 3 (assign), line 1: let a = 2;');
  // In real life: no pattern fits "let a = 2", so no analogy at all (never AI-written text)
  await expect(page.locator('.life-box')).toHaveCount(0);
  // remembered: on the next visit AI is on without asking
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.ai.v1')!).enabled)).toBe(true);
  // turn it off: the built-in text is back
  await page.getByRole('button', { name: 'Turn off' }).click();
  await expect(page.locator('.ai-tag')).toHaveCount(0);
  await expect(explainButton(page)).toBeVisible();
});

test('an AI reply that invents a fact is thrown away: the built-in text stays', async ({ page }) => {
  await fakeOllama(page, { mode: 'connected', reply: JSON.stringify({ what: 'a is now 7.', life: 'Like 7 apples.' }) });
  await freshStorage(page);
  await openLiveTrace(page);
  const builtIn = await page.locator('.explain-card__what').innerText();
  await explainButton(page).click();
  await expect(page.getByText('Connected to Ollama. AI explanations are on.')).toBeVisible();
  await expect(page.getByText(/is writing an explanation/)).toHaveCount(0);
  await expect(page.locator('.explain-card__what')).toHaveText(builtIn);
  await expect(page.locator('.ai-tag')).toHaveCount(0);
});

test('not found: the setup card appears; "Not now" is remembered and the card never comes back by itself; the app works fully', async ({ page }) => {
  await fakeOllama(page, { mode: 'not-running' });
  await freshStorage(page);
  await openLiveTrace(page);
  await explainButton(page).click();
  await expect(card(page)).toBeVisible();
  await expect(card(page)).toContainText('optional, free and open source, and your code never leaves your computer');
  await expect(card(page).getByRole('button', { name: 'Show me how' })).toBeVisible();
  await card(page).getByRole('button', { name: 'Not now, use basic explanations' }).click();
  await expect(card(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Set up AI' })).toBeVisible();
  await expect(explainButton(page)).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.ai.v1')!).dismissed)).toBe(true);
  // a new visit and a new program: still no card, no guide, only the small link
  await openLiveTrace(page);
  await expect(card(page)).toHaveCount(0);
  await expect(guide(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Set up AI' })).toBeVisible();
  // the visualiser works as always with the built-in explanations
  const what = page.locator('.explain-card__what');
  const first = await what.innerText();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.kicker, .explain-card__kicker').first()).toContainText('Step 2');
  await expect(what).not.toHaveText(first);
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.output-box, .output').first()).toContainText('5');
  // the link still opens the guide on request
  await page.getByRole('button', { name: 'Set up AI' }).click();
  await expect(guide(page)).toBeVisible();
});

test('the guide: steps with progress, the student\'s OS first, model choice updates the command, Done ticks, revisit steps', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { get: () => 'Win32' });
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: 'Windows' }) });
  });
  await fakeOllama(page, { mode: 'not-running' });
  await freshStorage(page);
  await openLiveTrace(page);
  await explainButton(page).click();
  await card(page).getByRole('button', { name: 'Show me how' }).click();
  const g = guide(page);
  await expect(g).toBeVisible();
  // on localhost (this test server) step 3 is not needed
  await expect(g.locator('.ai-guide__progress-text')).toHaveText('Step 1 of 3: Install Ollama');
  await expect(g.getByRole('progressbar', { name: 'Setup progress' })).toHaveAttribute('aria-valuenow', '1');
  // Windows detected: its tab is selected and first
  const tabs = g.getByRole('tab');
  await expect(tabs.first()).toHaveText(/^Windows/);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(g.getByRole('link', { name: /Download Ollama/ })).toHaveAttribute('href', 'https://ollama.com/download');
  await g.getByRole('tab', { name: 'Linux' }).click();
  await expect(g.locator('.ai-command__text')).toHaveText('curl -fsSL https://ollama.com/install.sh | sh');
  // copy, announced to screen readers
  await g.getByRole('button', { name: 'Copy: Install Ollama on Linux' }).click();
  await expect(g.getByRole('status').filter({ hasText: /^Copied$/ })).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('curl -fsSL https://ollama.com/install.sh | sh');
  // Done tick, then step 2
  await g.getByRole('button', { name: 'Done: Install Ollama' }).click();
  await expect(g.getByRole('button', { name: '1. Install Ollama (done)' })).toBeVisible();
  await g.getByRole('button', { name: 'Next step' }).click();
  await expect(g.locator('.ai-guide__progress-text')).toHaveText('Step 2 of 3: Download a model');
  await expect(g.locator('.ai-command__text')).toHaveText('ollama pull llama3.2:3b');
  await g.getByRole('radio', { name: /Qwen2.5 Coder 7B/ }).check();
  await expect(g.locator('.ai-command__text')).toHaveText('ollama pull qwen2.5-coder:7b');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.ai.v1')!).model)).toBe('qwen2.5-coder:7b');
  // revisit step 1: still ticked
  await g.getByRole('button', { name: /^1\. Install Ollama/ }).click();
  await expect(g.getByRole('button', { name: 'Done: Install Ollama' })).toHaveAttribute('aria-pressed', 'true');
});

test('Test connection: each result has its own message; the guide re-checks every 3 seconds and finds Ollama by itself', async ({ page }) => {
  const fake: Fake = { mode: 'not-running' };
  await fakeOllama(page, fake);
  await freshStorage(page);
  await openLiveTrace(page);
  await explainButton(page).click();
  await card(page).getByRole('button', { name: 'Show me how' }).click();
  const g = guide(page);
  await g.getByRole('button', { name: /^\d\. Check the connection/ }).click();
  const test_ = g.getByRole('button', { name: 'Test connection' });
  const result = g.locator('.ai-result__title');
  await test_.click();
  await expect(result).toHaveText('Not running');
  fake.mode = 'blocked';
  await test_.click();
  await expect(result).toHaveText('Blocked by browser settings');
  fake.mode = 'no-model';
  await test_.click();
  await expect(result).toHaveText('Model not downloaded');
  await expect(g.locator('.ai-result .ai-command__text')).toHaveText('ollama pull llama3.2:3b');
  // the automatic re-check: Ollama starts while the guide is open
  fake.mode = 'connected';
  await expect(result).toHaveText('Connected', { timeout: 8_000 });
  await expect(g.locator('.ai-result')).toContainText('Models on this computer: llama3.2:3b');
  await expect(g.locator('.ai-guide__live')).toHaveText('Connected: AI explanations are on.');
  // closing the guide: AI is on
  await page.keyboard.press('Escape');
  await expect(g).toBeHidden();
  await expect(page.getByText(/AI explanations: on \(llama3\.2:3b\)/)).toBeVisible();
});

test('keyboard: the guide keeps focus inside, closes on Escape and returns focus; it passes the accessibility audit', async ({ page }) => {
  await fakeOllama(page, { mode: 'not-running' });
  await freshStorage(page);
  await openLiveTrace(page);
  await explainButton(page).click();
  const show = card(page).getByRole('button', { name: 'Show me how' });
  await show.focus();
  await page.keyboard.press('Enter');
  const g = guide(page);
  await expect(g).toBeVisible();
  await expect(g.getByRole('heading', { level: 2, name: 'Set up AI explanations with Ollama' })).toBeFocused();
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
  await audit(page, 'setup guide', false);
  await page.keyboard.press('Escape');
  await expect(g).toBeHidden();
  await expect(show).toBeFocused();
});

test('phone: no AI panel; the menu says Ollama must be on a computer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seen = await fakeOllama(page, { mode: 'connected' });
  await freshStorage(page);
  await openLiveTrace(page);
  await expect(page.getByRole('region', { name: 'AI explanations' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByText('AI explanations need Ollama on a computer. Open StepViz on a desktop or laptop to set it up.')).toBeVisible();
  expect(seen).toEqual([]);
});
