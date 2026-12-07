// One Ask panel and one set of code tools on every screen (owner, 2026-12-07): <AskAI /> on Home (beside the
// editor, sticky), the step view (under the controls bar) and Practice (beside the question); the same AI settings
// and Ollama service; one conversation for Home and the step view (memory only), one per Practice question.
// The step view's code panel gets Save and Copy, its Output Copy, and "Edit code" goes back with the code kept.
import { test, expect, type Page } from '@playwright/test';
import { DEFAULT_PROGRAMS } from '../src/examples';

test.use({ reducedMotion: 'reduce' });

type Msg = { role: string; content: string };

/** A stand-in Ollama; returns the chat bodies it got. `down()` makes it refuse connections, `up()` brings it back. */
async function fakeOllama(page: Page, answer: (messages: Msg[]) => string | Promise<string> = () => '[P] Your code works out a factorial.') {
  const bodies: { messages: Msg[]; model: string }[] = [];
  let isDown = false;
  await page.route('http://localhost:11434/**', async (route) => {
    if (isDown) return route.abort('connectionrefused');
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.url().endsWith('/api/tags')) return route.fulfill({ headers, json: { models: [{ name: 'llama3.2:3b' }] } });
    const body = JSON.parse(req.postData() ?? '{}');
    if ((body.messages[0]?.content as string).startsWith('You are a patient teacher explaining one step')) return route.fulfill({ headers, json: { message: { content: '' } } });
    bodies.push(body);
    return route.fulfill({ headers, json: { message: { role: 'assistant', content: await answer(body.messages) } } });
  });
  return {
    bodies,
    down: () => {
      isDown = true;
    },
    up: () => {
      isDown = false;
    },
  };
}

async function start(page: Page, url = './', aiOn = true) {
  await page.goto('./');
  await page.evaluate((on) => {
    localStorage.clear();
    if (on) localStorage.setItem('stepviz.ai.v1', JSON.stringify({ enabled: true, dismissed: false, model: 'llama3.2:3b' }));
  }, aiOn);
  await page.goto(url);
  // (a change of the # part alone does not load the page again, so the stored choice would not be read)
  await page.reload();
}

const panel = (page: Page) => page.locator('.ask-panel').first();
const askBox = (page: Page) => page.getByRole('textbox', { name: 'Your question' });
const cards = (page: Page) => page.locator('.ask-card');
const editorText = (page: Page) => page.locator('.cm-content').first().evaluate((el) => (el as HTMLElement).innerText);
async function ask(page: Page, q: string) {
  await askBox(page).fill(q);
  await askBox(page).press('Enter');
}
const allText = (b: { messages: Msg[] }) => b.messages.map((m) => m.content).join('\n');

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
});

test('Home: Ask beside the editor with the AI line; it sends the current code and output; a follow-up has the earlier answer', async ({ page }) => {
  const ollama = await fakeOllama(page, (m) => (m.at(-1)!.content.includes('what does it give back') ? '[P] It gives back 6, because 3 × 2 × 1 is 6.' : '[P] Your code works out the factorial of 3 with recursion.'));
  await start(page);
  // beside the editor, on the right, above "What you will see"
  const editor = (await page.locator('.editor-card').boundingBox())!;
  const side = (await panel(page).boundingBox())!;
  expect(side.x).toBeGreaterThan(editor.x + editor.width - 1);
  expect(side.y).toBeLessThan((await page.getByRole('heading', { name: 'What you will see' }).boundingBox())!.y);
  await expect(panel(page).getByRole('button', { name: 'Ask about this' })).toHaveAttribute('aria-expanded', 'true');
  await expect(panel(page).locator('.ask-panel__models')).toHaveText('AI: llama3.2:3b · AI settings');
  await expect(panel(page).getByRole('group', { name: 'Quick questions' }).getByRole('button')).toHaveText(['Explain my code']);

  // Run first: the output goes with the question, without pasting anything
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByTestId('run-text')).toHaveText('6');
  await ask(page, 'what does my code do?');
  await expect(cards(page).first()).toContainText('Your code works out the factorial of 3 with recursion.');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('AI-written, not checked against your run');
  const first = allText(ollama.bodies[0]);
  expect(first).toContain('  1| def factorial(n):');
  expect(first).toContain("The program's latest output:\n```\n6\n```");

  // a follow-up: the earlier question and answer go along
  await ask(page, 'and what does it give back?');
  await expect(cards(page).first()).toContainText('It gives back 6');
  const second = ollama.bodies[1].messages.map((m) => m.content);
  expect(second).toContain('what does my code do?');
  expect(second.some((c) => c.includes('factorial of 3 with recursion'))).toBe(true);
});

test('Home: typing never clears the chat; "Code updated" shows, and the next question sends the new code', async ({ page }) => {
  let release: () => void = () => {};
  const ollama = await fakeOllama(page, () => new Promise<string>((r) => (release = () => r('[P] Done.'))));
  await start(page);
  await ask(page, 'explain my code');
  await expect(cards(page).first().locator('.ask-card__pending')).toBeVisible();
  // the editor stays editable while the answer is being written
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.type('\nprint("more")');
  await expect.poll(() => editorText(page)).toContain('print("more")');
  release();
  await expect(cards(page).first()).toContainText('Done.');
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByTestId('code-updated')).toHaveText('Code updated: your next question uses the new version.');
  await ask(page, 'what changed?');
  await expect.poll(() => ollama.bodies.length).toBe(2);
  expect(allText(ollama.bodies[1])).toContain('print("more")');
  await expect(page.getByTestId('code-updated')).toHaveCount(0);
  release();
  await expect(cards(page)).toHaveCount(2);
});

test('the chat carries over to Visualize and back with Edit code; Clear chat empties it', async ({ page }) => {
  await fakeOllama(page);
  await start(page);
  await ask(page, 'what does my code do?');
  await expect(cards(page).first()).toContainText('Your code works out a factorial.');
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible();
  await expect(cards(page).first()).toContainText('what does my code do?');
  // the same panel, the same AI line
  await expect(panel(page).getByRole('heading', { name: 'Ask about this' })).toBeVisible();
  await expect(panel(page).locator('.ask-panel__models')).toHaveText('AI: llama3.2:3b · AI settings');
  await ask(page, 'what is recursion?');
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole('button', { name: 'Edit code' }).click();
  await expect(page.locator('.editor-card')).toBeVisible();
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear chat' }).click();
  await expect(cards(page)).toHaveCount(0);
  // nothing of it is stored
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).not.toContain('what does my code do');
});

test('Visualize: Save and Copy in the code panel, Copy on Output; Edit code goes back with the code and language', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__saved = [];
    w.showSaveFilePicker = async (o: { suggestedName: string }) => ({
      createWritable: async () => {
        const parts: string[] = [];
        return { write: async (d: Blob | string) => void parts.push(typeof d === 'string' ? d : await d.text()), close: async () => void (w.__saved as unknown[]).push({ name: o.suggestedName, text: parts.join('') }) };
      },
    });
  });
  await start(page, './', false);
  await page.locator('.editor-card__lang select').selectOption('java');
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
  const tools = page.getByRole('toolbar', { name: 'Code: tools' });
  await expect(tools.getByRole('button')).toHaveText(['Save to a file (Ctrl+S)', 'Copy code', 'Switch editor to light theme', 'Minimize the code']);
  await expect(tools.getByRole('button', { name: 'Open a file' })).toHaveCount(0);
  await expect(tools.getByRole('button', { name: 'Reset code' })).toHaveCount(0);

  await tools.getByRole('button', { name: 'Copy code' }).click();
  await expect(tools.getByRole('button', { name: 'Copy code' })).toHaveText('Copied ✓');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(DEFAULT_PROGRAMS.java);
  await tools.getByRole('button', { name: 'Save to a file' }).click();
  await expect(page.getByTestId('editor-toast')).toHaveText('Saved ✓');
  expect(await page.evaluate(() => (window as unknown as { __saved: unknown[] }).__saved)).toEqual([{ name: 'program.java', text: DEFAULT_PROGRAMS.java }]);

  // the output at the last step
  const next = page.getByRole('button', { name: 'Next step' });
  while (await next.isEnabled()) await next.click();
  await expect(page.getByTestId('output')).toHaveText('6');
  await page.getByRole('button', { name: 'Copy output' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('6');

  await page.getByRole('button', { name: 'Edit code' }).click();
  await expect(page.locator('.editor-card__lang select')).toHaveValue('java');
  expect(await editorText(page)).toContain('public class Main');
});

for (const [w, h] of [[1280, 800], [1280, 680], [1366, 600], [1024, 700]] as const) {
  test(`${w}x${h}: the controls bar never covers the Ask box or the latest answer`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await start(page, './', false);
    await page.getByRole('button', { name: 'Visualize my code' }).click();
    await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
    for (let i = 0; i < 6; i++) await ask(page, 'what is recursion?');
    const bar = page.getByRole('region', { name: 'Controls' });
    for (const y of [0, 300, 600, 900, 99999]) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const b = (await bar.boundingBox())!;
      expect(b.y, `bar at scroll ${y}`).toBeGreaterThanOrEqual(-1);
      expect(b.y + b.height).toBeLessThanOrEqual(h + 1);
      for (const target of [askBox(page), cards(page).first()]) {
        const t = await target.boundingBox();
        if (!t || t.y + t.height <= 0 || t.y >= h) continue; // not on screen at this scroll
        // on screen: never behind the bar
        expect(t.y, `scroll ${y}`).toBeGreaterThanOrEqual(b.y + b.height - 1);
      }
    }
    // the box and the latest answer are fully on screen with the bar at the end of the page
    await expect(askBox(page)).toBeInViewport({ ratio: 1 });
    await askBox(page).focus();
    await expect(askBox(page)).toBeInViewport({ ratio: 1 });
  });
}

test('Ollama stopped: the same message with Retry on Home, the step view and Practice; Run and Visualize still work', async ({ page }) => {
  const ollama = await fakeOllama(page);
  ollama.down();
  await start(page);
  const down = page.locator('.ask-panel__down');
  await expect(down).toHaveText("Ollama isn't running. Start it and try again.Retry");
  await ask(page, 'what does my code do?');
  await expect(cards(page).first()).toContainText("Ollama isn't running. Start it and try again.");
  await expect(cards(page).first().getByRole('button', { name: 'Retry' })).toBeVisible();
  // Run and Visualize are never blocked
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByTestId('run-text')).toHaveText('6');
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible();
  await expect(down).toContainText("Ollama isn't running.");
  await page.goto('./#/practice/q/1');
  await expect(down).toContainText("Ollama isn't running.");
  // Retry once it is running again: the message goes and answers work
  ollama.up();
  await down.getByRole('button', { name: 'Retry' }).click();
  await expect(down).toHaveCount(0);
  await expect(panel(page).locator('.ask-panel__models')).toHaveText('AI: llama3.2:3b · AI settings');
  await ask(page, 'how do I swap two numbers?');
  await expect(cards(page).first()).toContainText('Your code works out a factorial.');
});

test('Practice: Ask beside the question, sticky; it sends the question, the code and the test results; one chat per question', async ({ page }) => {
  const ollama = await fakeOllama(page, () => '[P] Try returning b, a.');
  await page.setViewportSize({ width: 1400, height: 900 });
  await start(page, './#/practice/q/1');
  const main = (await page.locator('.practice-qlayout__main').boundingBox())!;
  const side = (await panel(page).boundingBox())!;
  expect(side.x).toBeGreaterThan(main.x + main.width - 1);
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.locator('.practice-results')).toBeVisible();
  await ask(page, 'why do my tests fail?');
  await expect(cards(page).first()).toContainText('Try returning b, a.');
  const sent = allText(ollama.bodies[0]);
  expect(sent).toContain('Practice question Q1');
  expect(sent).toContain('def swap(a, b):');
  expect(sent).toMatch(/Tests: 0 of \d+ passed\./);
  // sticky: still on screen after scrolling down
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect(askBox(page)).toBeInViewport();
  // another question: its own conversation; back: the first one again
  await page.goto('./#/practice/q/2');
  await expect(cards(page)).toHaveCount(0);
  await page.goto('./#/practice/q/1');
  await expect(cards(page)).toHaveCount(1);
});

test('narrow screens: Ask under the editor, folded; opening puts the cursor in the box; Esc folds it; the editor stays usable', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 900 });
  await start(page, './', false);
  const toggle = panel(page).getByRole('button', { name: 'Ask about this' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const editor = (await page.locator('.editor-card').boundingBox())!;
  expect((await panel(page).boundingBox())!.y).toBeGreaterThan(editor.y + editor.height - 1);
  await toggle.click();
  await expect(askBox(page)).toBeFocused();
  await ask(page, 'what is a loop?');
  await expect(cards(page).first()).toContainText('loop');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await expect(toggle).toContainText('1');
  // the editor is never covered or locked
  await page.locator('.cm-content').click();
  await page.keyboard.type('# hi');
  await expect.poll(() => editorText(page)).toContain('# hi');
});

test('phone: Ask folds under the editor on Home and Practice, with no sideways overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, './', false);
  await panel(page).getByRole('button', { name: 'Ask about this' }).click();
  await ask(page, 'what is a loop?');
  await expect(cards(page).first()).toContainText('loop');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.goto('./#/practice/q/1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
