// The AI setup guide on a published site, i.e. not localhost (owner, 2026-12-06): step 3 appears, with commands
// built from the real site address. The app is opened as http://stepviz.test:4317, mapped to this machine.
import { test, expect, type Page, type Route } from '@playwright/test';

test.use({ reducedMotion: 'reduce', launchOptions: { args: ['--host-resolver-rules=MAP stepviz.test localhost'] } });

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

test('step 3 shows the command for the student\'s OS with the real site address', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
    Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: 'macOS' }) });
  });
  await fakeOllama(page, { mode: 'blocked' });
  const base = 'http://stepviz.test:4317/';
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await openLiveTrace(page, base);
  await page.getByRole('button', { name: 'Explain with AI' }).click();
  await card(page).getByRole('button', { name: 'Show me how' }).click();
  const g = guide(page);
  await expect(g.locator('.ai-guide__progress-text')).toHaveText('Step 1 of 4: Install Ollama');
  await g.getByRole('button', { name: '3. Allow StepViz to talk to Ollama' }).click();
  await expect(g.getByRole('tab', { selected: true })).toHaveText(/^macOS/);
  await expect(g.locator('.ai-command__text')).toHaveText('launchctl setenv OLLAMA_ORIGINS "http://stepviz.test:4317"');
  await g.getByRole('tab', { name: 'Windows' }).click();
  await expect(g.locator('.ai-command__text')).toHaveText('setx OLLAMA_ORIGINS "http://stepviz.test:4317"');
  await g.getByRole('tab', { name: 'Linux' }).click();
  await expect(g.locator('.ai-command__text')).toContainText('Environment="OLLAMA_ORIGINS=http://stepviz.test:4317"');
  // a blocked result points back to step 3
  await g.getByRole('button', { name: '4. Check the connection' }).click();
  await g.getByRole('button', { name: 'Test connection' }).click();
  await expect(g.locator('.ai-result__title')).toHaveText('Blocked by browser settings');
  await g.getByRole('button', { name: 'Go to step 3' }).click();
  await expect(g.locator('.ai-guide__progress-text')).toHaveText('Step 3 of 4: Allow StepViz to talk to Ollama');
});
