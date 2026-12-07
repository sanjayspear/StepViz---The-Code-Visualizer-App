// Step page polish (owner, 2026-12-06): the stepping controls stay reachable, answers render as formatted text,
// small text is readable, buttons that do not apply are disabled, program questions use the run.
import { test, expect, type Page } from '@playwright/test';
import { audit } from './learn/audit';
import { FACTORIAL_ANSWER } from './ai/programs';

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
    // at the very end, the bar is still on screen, and nothing is hidden behind it
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = (await controls.boundingBox())!;
    expect(bar.y).toBeGreaterThanOrEqual(0);
    expect(bar.y + bar.height).toBeLessThanOrEqual(h + 1);
    if (w < 900) {
      const last = (await page.locator('.step-main > *:not(.controls-card):visible').last().boundingBox())!;
      expect(last.y + last.height).toBeLessThanOrEqual(bar.y + 1);
    } else {
      // (since 2026-12-07) desktop: Ask sits under the bar, so the bar can never cover its question box or answers
      const ask = (await page.locator('.ask-panel').boundingBox())!;
      expect(ask.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
      await expect(askBox(page)).toBeInViewport({ ratio: 1 });
    }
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



type Msg = { role: string; content: string };
/** Stand-in Ollama for the Ask box; step explanations get an empty reply. */
async function fakeOllama(page: Page, answer: (messages: Msg[], json: boolean) => string) {
  await page.route('http://localhost:11434/**', async (route) => {
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.url().endsWith('/api/tags')) return route.fulfill({ headers, json: { models: [{ name: 'llama3.2:3b' }] } });
    const body = JSON.parse(req.postData() ?? '{}');
    if ((body.messages[0]?.content as string).startsWith('You are a patient teacher explaining one step')) return route.fulfill({ headers, json: { message: { content: '' } } });
    return route.fulfill({ headers, json: { message: { role: 'assistant', content: answer(body.messages, body.format === 'json') } } });
  });
}

test('answers render as formatted text: the factorial answer is an intro and 3 bullets, bold and code kept, no HTML', async ({ page }) => {
  await fakeOllama(page, () => `[P] ${FACTORIAL_ANSWER}\n\nIn code:\n\n\`\`\`python\nprint(factorial(3))\n\`\`\`\n\n<b>not html</b>`);
  await open(page, FACTORIAL, 'python', true);
  await askBox(page).fill('how does recursion work in python?');
  await askBox(page).press('Enter');
  const card = page.locator('.ask-card').first();
  await expect(card.locator('.ask-card__text li')).toHaveCount(3);
  await expect(card.locator('.ask-card__text li').first().locator('strong')).toHaveText('factorial(3)');
  await expect(card.locator('.ask-card__text > p').first()).toHaveText('Here is how factorial(3) works:');
  await expect(card.locator('.ask-card__example pre')).toContainText('print(factorial(3))');
  await expect(card.locator('b')).toHaveCount(0);
  await expect(card).toContainText('not html');
});

for (const [w, h] of [[1280, 800], [390, 844]] as const) {
  test(`${w}px: small text (badges, footers, helper text) is 13px or larger and #3d3d52 or darker; the audit passes`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await fakeOllama(page, () => '[P] A **closure** keeps variables: - It remembers - It is a function');
    await open(page, FACTORIAL, 'python', w > 900);
    if (w < 900) await page.getByRole('button', { name: 'Ask', exact: true }).click();
    await askBox(page).fill(w > 900 ? 'how do closures work in python?' : 'what is recursion?');
    await askBox(page).press('Enter');
    await expect(page.locator('.ask-card').first()).toBeVisible();
    if (w > 900) await expect(page.locator('.ask-card__footer').first()).toHaveText('llama3.2:3b · Small local model, can be wrong. Regenerate');
    const small = await page.locator('.ask-card__badge, .ask-card__footer, .ask-panel__hint, .ask-panel__models, .ask-panel__subtitle, .ask-card__note').evaluateAll((els) =>
      els.filter((e) => (e as HTMLElement).offsetParent).map((e) => {
        const cs = getComputedStyle(e);
        const [r, g, b] = cs.color.match(/\d+/g)!.map(Number);
        return { cls: e.className, size: parseFloat(cs.fontSize), max: Math.max(r, g, b) };
      }),
    );
    expect(small.length).toBeGreaterThan(2);
    for (const x of small) {
      expect(x.size, x.cls).toBeGreaterThanOrEqual(13);
      expect(x.max, `${x.cls} colour`).toBeLessThanOrEqual(0x52);
    }
    await audit(page, `Ask panel with an answer, ${w}px`, w < 900);
  });
}

test('line buttons are disabled until a line is picked (tooltip says why); then "Explain line N"; Explain this step always works', async ({ page }) => {
  await open(page);
  const quick = page.getByRole('group', { name: 'Quick questions' });
  const explain = quick.getByRole('button', { name: 'Explain this line' });
  const symbol = quick.getByRole('button', { name: 'What does this symbol mean?' });
  for (const b of [explain, symbol]) {
    await expect(b).toHaveAttribute('aria-disabled', 'true');
    await expect(b).toHaveAttribute('title', 'Click a line in the code first');
    await expect(b).toHaveAccessibleDescription('Click a line in the code first');
  }
  // pressing it anyway (it stays focusable, as aria-disabled controls do) does nothing
  await explain.click({ force: true });
  await expect(page.locator('.ask-card')).toHaveCount(0);
  // the current step, at any time
  await page.getByRole('button', { name: 'Next step' }).click();
  await quick.getByRole('button', { name: 'Explain this step' }).click();
  await expect(page.locator('.ask-card').first()).toContainText('Step 2 runs line');
  await expect(page.locator('.ask-card').first()).toContainText('This is the step you are on.');
  // a picked line
  await page.locator('.code-line[data-line="4"]').click();
  await expect(quick.getByRole('button', { name: 'Explain line 4' })).not.toHaveAttribute('aria-disabled', 'true');
  await quick.getByRole('button', { name: 'Explain line 4' }).click();
  await expect(page.locator('.ask-card').first()).toContainText('Line 4');
});

/** The Factorial example (the spec's factorial(3)), from its chip on Home. */
async function openFactorial(page: Page, aiOn: boolean) {
  await page.goto('./');
  await page.evaluate((on) => {
    localStorage.clear();
    if (on) localStorage.setItem('stepviz.ai.v1', JSON.stringify({ enabled: true, dismissed: false, model: 'llama3.2:3b' }));
  }, aiOn);
  await page.goto('./');
  await page.getByRole('button', { name: /^Factorial/ }).first().click();
  await page.getByRole('button', { name: /Visualize my code|Loading Python…/ }).click();
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 60_000 });
}

test('"can you explain this program" on factorial(3) is a program question: built from the run (3 and 6), AI answer checked', async ({ page }) => {
  const sent: string[] = [];
  await fakeOllama(page, (messages, json) => {
    sent.push(messages.at(-1)!.content);
    return json
      ? JSON.stringify({ answer: 'The program calls factorial(3), which calls factorial(2), factorial(1) and factorial(0). factorial(0) gives back 1, and the answers multiply back up to 6, which is stored in result and printed.' })
      : '[P] not used';
  });
  await openFactorial(page, true);
  await askBox(page).fill('can you explain this program');
  await askBox(page).press('Enter');
  const card = page.locator('.ask-card').first();
  await expect(card.locator('.ask-card__badge')).toHaveText('AI-written, checked against your run');
  await expect(card).toContainText('factorial(3)');
  await expect(card).toContainText('6');
  // the model got the facts of the run: the calls, what they gave back, the output
  expect(sent[0]).toContain('Calls in order: factorial(3), factorial(2), factorial(1), factorial(0)');
  expect(sent[0]).toContain('Everything it prints: "6"');
});

test('without AI, "can you explain this program" on factorial(3) is answered from the run (3 and 6)', async ({ page }) => {
  await openFactorial(page, false);
  await askBox(page).fill('can you explain this program');
  await askBox(page).press('Enter');
  const card = page.locator('.ask-card').first();
  await expect(card.locator('.ask-card__badge')).toHaveText('Built-in answer');
  await expect(card).toContainText('The calls, in order: factorial(3), factorial(2), factorial(1), factorial(0).');
  await expect(card).toContainText('factorial(3) gives 3 × 2 = 6');
  await expect(card).toContainText('Everything it prints: 6');
});

test('polish: the AI line sits in the Ask header; the output box is 5 to 12 lines; the call stack fits its frames; older answers fold', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await fakeOllama(page, () => '[G] An answer.');
  // a program that prints 20 lines and calls a few functions
  const code = 'def f(n):\n    return n + 1\n\nfor i in range(20):\n    print(f(i))';
  await open(page, code, 'python', true);
  // the AI line shares one row with the title
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(async () => {
      const title = (await page.getByRole('heading', { name: 'Ask about this' }).boundingBox())!;
      const models = (await page.locator('.ask-panel__models').boundingBox())!;
      return Math.abs(models.y + models.height / 2 - (title.y + title.height / 2)) < 12 && models.x > title.x + title.width;
    })
    .toBe(true);
  // output: at least 5 lines before anything prints, at most 12 lines of output, then it scrolls
  const out = page.locator('.output-box');
  expect((await out.boundingBox())!.height).toBeGreaterThanOrEqual(5 * 27);
  await page.evaluate(() => window.scrollTo(0, 0));
  const last = Number(await page.getByRole('progressbar', { name: 'Progress' }).getAttribute('aria-valuemax'));
  for (let i = 1; i < last; i++) await page.getByRole('button', { name: 'Next step' }).click();
  const text = page.getByTestId('output');
  expect((await text.boundingBox())!.height).toBeLessThanOrEqual(12 * 27 + 1);
  expect(await text.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible();
  // the call stack is as tall as its frames, not stretched to the code panel
  const stack = (await page.locator('.stack-card').boundingBox())!;
  const codePanel = (await page.locator('.code-panel').boundingBox())!;
  expect(stack.height).toBeLessThan(codePanel.height);
  // older answers fold to one line; one opens again on click; a new answer folds it back
  for (const q of ['why is the sky blue?', 'what is a lake?', 'what is a river?']) {
    await askBox(page).fill(q);
    await askBox(page).press('Enter');
    await expect(page.locator('.ask-card__pending')).toHaveCount(0);
  }
  await expect(page.locator('.ask-card--collapsed')).toHaveCount(2);
  const older = page.getByRole('button', { name: /what is a lake\?/ });
  await expect(older).toHaveAttribute('aria-expanded', 'false');
  await older.click();
  await expect(page.locator('.ask-card--collapsed')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Fold' })).toHaveAttribute('aria-expanded', 'true');
  await askBox(page).fill('what is the sea?');
  await askBox(page).press('Enter');
  await expect(page.locator('.ask-card--collapsed')).toHaveCount(3);
  await audit(page, 'Ask panel with folded answers', false);
});
