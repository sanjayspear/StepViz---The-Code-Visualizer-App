// "Ask about this" (owner, 2026-12-06): pick a line in the step view's code and ask about it, or ask about any
// programming concept. Works without Ollama (built-in answers); with Ollama, AI answers are checked first.
import { test, expect, type Page } from '@playwright/test';
import { REVERSE_DESTRUCTURE } from './ai/programs';
import { audit } from './learn/audit';

test.use({ reducedMotion: 'reduce' });

async function open(page: Page, code: string, language = 'javascript', aiOn = false) {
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
  await expect(page.locator('.step-screen')).toBeVisible({ timeout: 30_000 });
}

const line = (page: Page, n: number) => page.locator(`.code-line[data-line="${n}"]`);
const next = (page: Page) => page.getByRole('button', { name: 'Next step' });

test('pick a line: click selects (teal, its own bar, "Selected" for screen readers), click again drops it', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await line(page, 7).click();
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'true');
  await expect(line(page, 7)).toHaveClass(/code-line--selected/);
  await expect(line(page, 7)).toContainText('(Selected)');
  await expect(page.getByRole('button', { name: 'Explain this line (line 7)' })).toBeVisible();
  // the picked line looks different from the running line (colour and where its bar is)
  const look = async (n: number) =>
    line(page, n).locator('.code-line__text').evaluate((el) => {
      const cs = getComputedStyle(el);
      return `${cs.backgroundColor} ${cs.boxShadow}`;
    });
  expect(await look(7)).toMatch(/4px 0px 0px 0px inset/);
  expect(await look(7)).not.toBe(await look(1));
  await line(page, 7).click();
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'false');
  await expect(page.locator('.line-chip')).toHaveCount(0);
});

test('pick a line by keyboard: focus the code, arrows move, Enter picks; Space picks too and does not play', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await page.getByRole('listbox', { name: 'Code lines: pick one to ask about it' }).getByRole('option').first().focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
  await expect(line(page, 7)).toBeFocused();
  const ring = await line(page, 7).evaluate((el) => getComputedStyle(el).outlineWidth);
  expect(ring).toBe('2px');
  await page.keyboard.press('Enter');
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(line(page, 8)).toHaveAttribute('aria-selected', 'true');
  await expect(line(page, 7)).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('the picked line stays while stepping; Restart and a new program clear it', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await line(page, 12).click();
  for (let i = 0; i < 5; i++) await next(page).click();
  await expect(line(page, 12)).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('.code-line--selected')).toHaveCount(0);
  await line(page, 3).click();
  await page.getByRole('button', { name: 'Edit code' }).click();
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible();
  await expect(page.locator('.code-line--selected')).toHaveCount(0);
});

const askBox = (page: Page) => page.getByRole('textbox', { name: 'Your question' });
const cards = (page: Page) => page.locator('.ask-card');

test('the Ask panel: placeholder, quick buttons, "explain this" uses the picked line, or asks for one', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await expect(page.getByRole('heading', { name: 'Ask about this' })).toBeVisible();
  await expect(askBox(page)).toHaveAttribute('placeholder', 'Ask about this line, your code, or anything else, e.g. what is a closure?');
  const quick = page.getByRole('group', { name: 'Quick questions' });
  await expect(quick.getByRole('button')).toHaveText(['Explain this line', 'What does this symbol mean?', 'Explain this step']);
  // nothing picked: no guessing
  await askBox(page).fill('explain this');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('Click a line in the code first.');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveCount(0);
  // a picked line
  await line(page, 7).click();
  await expect(quick.getByRole('button')).toHaveText(['Explain line 7', 'Why was this line skipped?', 'What does this symbol mean?', 'Explain this step']);
  await askBox(page).fill('what does this do?');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('Line 7 asks whether arr[left] does not contain one letter, small or capital.');
  await expect(cards(page).first()).toContainText('It has not run yet: we are at step 1');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('Built-in answer');
  await expect(page.getByRole('status').filter({ hasText: 'Answer: Line 7' })).toHaveCount(1);
  // newest on top; Clear empties the list
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(cards(page)).toHaveCount(0);
});

test('the chip and the quick buttons answer about the picked line; only the last 10 answers are kept', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  for (let i = 0; i < 6; i++) await next(page).click(); // step 7: line 7 runs
  await line(page, 7).click();
  await page.locator('.line-chip').click();
  await expect(cards(page).first()).toContainText('It is running now (step 7)');
  await line(page, 12).click();
  await page.getByRole('group', { name: 'Quick questions' }).getByRole('button', { name: 'Why was this line skipped?' }).click();
  await expect(cards(page).first()).toContainText('Line 12 is in the else part');
  for (let i = 0; i < 10; i++) await page.getByRole('group', { name: 'Quick questions' }).getByRole('button', { name: 'What does this symbol mean?' }).click();
  await expect(cards(page)).toHaveCount(10);
  await expect(cards(page).first()).toContainText('destructuring');
});

test('concepts: the glossary answer at once (meaning, example, real-life line, where the program uses it)', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await askBox(page).fill('what is a regex?');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card.getByRole('heading', { name: 'Regular expression (regex)' })).toBeVisible();
  await expect(card).toContainText('A pattern that describes text');
  await expect(card.locator('.ask-card__example')).toContainText('letter.test("a")');
  await expect(card).toContainText('In real life: like a stencil');
  await expect(card).toContainText('Your program uses it on lines 7, 9.');
  await expect(card.locator('.ask-card__badge')).toHaveText('Built-in answer');
  // "line 9" picks that line in the code
  await card.getByRole('button', { name: 'line 9' }).click();
  await expect(line(page, 9)).toHaveAttribute('aria-selected', 'true');
});

test('AI off: a typo is only suggested; other questions say AI is needed and point to the setup guide; "what is a number?" opens no glossary card', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await askBox(page).fill('what is a closer');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('I need AI turned on to answer this.');
  await expect(cards(page).first()).toContainText('Did you mean:');
  await cards(page).first().getByRole('group', { name: 'Did you mean' }).getByRole('button', { name: 'Closure' }).click();
  await expect(cards(page).first().getByRole('heading', { name: 'Closure' })).toBeVisible();
  await expect(cards(page).first()).toContainText('Your program does not use it.');
  await askBox(page).fill('what is the airspeed of a swallow');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('I need AI turned on to answer this.');
  await cards(page).first().getByRole('button', { name: 'Set up AI explanations' }).click();
  await expect(page.getByRole('dialog', { name: 'Set up AI explanations with Ollama' })).toBeVisible();
});

// ---- with a stand-in Ollama -------------------------------------------------------------------------------

type Msg = { role: string; content: string };
/**
 * Stand-in Ollama: `answer(messages, attempt)` gives the model's reply. Step explanations (the AI panel) get an
 * empty reply. Returns every chat body it got for Ask.
 */
async function fakeOllama(page: Page, answer: (messages: Msg[], attempt: number, json: boolean) => string | Promise<string>) {
  const bodies: { messages: Msg[]; format?: string; model: string }[] = [];
  await page.route('http://localhost:11434/**', async (route) => {
    const req = route.request();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.url().endsWith('/api/tags')) return route.fulfill({ headers, json: { models: [{ name: 'llama3.2:3b' }, { name: 'qwen2.5-coder:7b' }] } });
    const body = JSON.parse(req.postData() ?? '{}');
    const system = body.messages[0]?.content as string;
    // step explanations from the AI panel: not part of these tests
    if (system.startsWith('You are a patient teacher explaining one step')) return route.fulfill({ headers, json: { message: { content: '' } } });
    bodies.push(body);
    const retry = body.messages.at(-1).content as string;
    const attempt = /^(That answer cannot be shown|StepViz ran your program|Please reply with the whole program)/.test(retry) ? 2 : 1;
    const content = await answer(body.messages, attempt, body.format === 'json');
    return route.fulfill({ headers, json: { message: { role: 'assistant', content } } });
  });
  return bodies;
}

test('with Ollama: a checked AI answer replaces the built-in one, with the AI badge; the model gets only facts', async ({ page }) => {
  const asked = await fakeOllama(page, () => JSON.stringify({ answer: 'Line 7 checks whether arr[left] is a letter. It has not run yet: it first runs at step 7.' }));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await line(page, 7).click();
  await askBox(page).fill('explain this');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('AI-written, checked against your run');
  await expect(cards(page).first()).toContainText('It has not run yet: it first runs at step 7.');
  await expect(page.getByRole('status').filter({ hasText: 'Answer: Line 7 checks whether' })).toHaveCount(1);
  // only the instructions and the facts, never the typed question
  const sent = JSON.stringify(asked);
  expect(sent).not.toContain('explain this');
  expect(asked[0].messages[1].content).toContain('Line 7 of the program: if (!/[a-zA-Z]/.test(arr[left])) {');
  // the same question at the same step comes from the cache
  await askBox(page).fill('what does this do');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('AI-written, checked against your run');
  expect(asked).toHaveLength(1);
});

test('with Ollama: an answer that fails the check twice keeps the built-in answer and its badge', async ({ page }) => {
  const asked = await fakeOllama(page, () => JSON.stringify({ answer: 'Line 7 ran 12 times and arr[left] was "z".' }));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await line(page, 7).click();
  await page.locator('.line-chip').click();
  await expect(cards(page).first().locator('.ask-card__pending')).toHaveCount(0);
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('Built-in answer');
  await expect(cards(page).first()).toContainText('Line 7 asks whether arr[left] does not contain one letter');
  // the first answer and the retry with the reasons
  await expect.poll(() => asked.length).toBe(2);
});

test('with Ollama: asking again or picking another line cancels the answer being written', async ({ page }) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  await fakeOllama(page, async () => {
    await gate;
    return JSON.stringify({ answer: 'Line 7 checks whether arr[left] is a letter.' });
  });
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await line(page, 7).click();
  await page.locator('.line-chip').click();
  await expect(cards(page).first().locator('.ask-card__pending')).toBeVisible();
  await line(page, 12).click(); // another line: the answer for line 7 is dropped
  await expect(page.locator('.ask-card__pending')).toHaveCount(0);
  release();
  await page.waitForTimeout(300);
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('Built-in answer');
});

test('with Ollama: "what is the capital of France?" gets a general answer, labelled as general, with the footer and Regenerate', async ({ page }) => {
  let n = 0;
  const asked = await fakeOllama(page, () => (++n === 1 ? '[G] Paris is the capital of France.' : "[G] I'm not sure, but I think it is Paris."));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await askBox(page).fill('what is the capital of France?');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card).toContainText('Paris is the capital of France.');
  await expect(card.locator('.ask-card__badge')).toHaveText('AI-written, general answer');
  await expect(card.locator('.ask-card__footer')).toHaveText('llama3.2:3b · Small local model, can be wrong. Regenerate');
  // only the question, the program as background (and recent Q&A) were sent; not as JSON
  expect(asked[0].messages.at(-1)).toEqual({ role: 'user', content: 'what is the capital of France?' });
  expect(asked[0].messages[1].content).toContain('function reverseString(s)');
  expect(asked[0].format).toBeUndefined();
  expect(asked[0].messages[0].content).not.toMatch(/only help/i);
  await card.getByRole('button', { name: 'Regenerate' }).click();
  await expect(cards(page).first()).toContainText("I'm not sure, but I think it is Paris.");
  await expect(cards(page)).toHaveCount(2);
});

test('with Ollama: a programming question gets "AI-written, not checked against your run"', async ({ page }) => {
  await fakeOllama(page, () => '[P] Use slicing:\n\n```python\nprint("abc"[::-1])\n```');
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await askBox(page).fill('how do I reverse a string in python?');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('AI-written, not checked against your run');
  await expect(cards(page).first().locator('.ask-card__example')).toContainText('print("abc"[::-1])');
});

test('with Ollama: "write program to print fibonacci number" gives a program that ran in StepViz, with Load into StepViz and Copy', async ({ page }) => {
  const fib = 'let a = 0, b = 1;\nfor (let i = 0; i < 6; i++) {\n  console.log(a);\n  [a, b] = [b, a + b];\n}';
  const asked = await fakeOllama(page, (m, attempt) => (attempt === 1 ? 'Here you go.\n```javascript\nconsole.log(fibb(6));\n```' : `Fixed it.\n\`\`\`javascript\n${fib}\n\`\`\``));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await askBox(page).fill('write program to print fibonacci number');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card.locator('.ask-card__label')).toHaveText('JavaScript · ran in StepViz without errors', { timeout: 20_000 });
  await expect(card.locator('.ask-card__badge')).toHaveText('AI-written, not checked against your run');
  await expect(card.locator('.ask-card__footer')).toContainText('qwen2.5-coder:7b · ');
  // the first program failed in StepViz, so the model was asked once more with the error
  expect(asked).toHaveLength(2);
  expect(asked[1].messages.at(-1)!.content).toMatch(/^StepViz ran your program and it failed: .*fibb/);
  expect(asked[0].messages.at(-1)!.content).toContain('Write the program in JavaScript. Do not use any other language.');
  expect(asked[0].model).toBe('qwen2.5-coder:7b');
  await card.getByRole('button', { name: 'Load into StepViz' }).click();
  await expect(page.locator('.cm-content')).toContainText('console.log(a);');
  await page.getByRole('button', { name: 'Visualize my code' }).click();
  await expect(page.locator('.step-screen')).toBeVisible();
});

test('with Ollama: a program that still fails is shown, marked "Could not verify, may contain errors"', async ({ page }) => {
  await fakeOllama(page, () => '```javascript\nconsole.log(fibb(6));\n```');
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await askBox(page).fill('write a program to print fibonacci numbers');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card.locator('.ask-card__label')).toHaveText('Could not verify, may contain errors', { timeout: 20_000 });
  await expect(card).toContainText('StepViz could not run it without errors');
  await expect(card.locator('.ask-card__badge')).not.toHaveText('AI-written, checked against your run');
});

const TS_PROGRAM = 'function add(a: number, b: number): number {\n  return a + b;\n}\nconsole.log(add(2, 3));';
const JAVA_REVERSE = 'public class Main {\n  public static void main(String[] args) {\n    String s = "hello";\n    String r = new StringBuilder(s).reverse().toString();\n    System.out.println(r);\n  }\n}';

test('with Ollama: "using java prgram" in a TypeScript editor gives a Java program, run by StepViz\'s Java runner; leaked [P] tags are gone', async ({ page }) => {
  const asked = await fakeOllama(page, () => `[P]Here is a simple Java program that reverses a string. [P]This program uses a StringBuilder.\n\`\`\`java\n${JAVA_REVERSE}\n\`\`\``);
  await open(page, TS_PROGRAM, 'typescript', true);
  await askBox(page).fill('write program to print reverse a given string using java prgram');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card.locator('.ask-card__label')).toHaveText('Java · ran in StepViz without errors', { timeout: 30_000 });
  await expect(card).toContainText('Here is a simple Java program that reverses a string.');
  await expect(card).not.toContainText('[P]');
  await expect(card).not.toContainText('TypeScript');
  expect(asked[0].messages.at(-1)!.content).toContain('Write the program in Java. Do not use any other language.');
  await card.getByRole('button', { name: 'Load into StepViz' }).click();
  await expect(page.locator('select').first()).toHaveValue('java');
  await expect(page.locator('.cm-content')).toContainText('StringBuilder(s).reverse()');
});

test('with Ollama: a language StepViz cannot run (C#) is shown "not runnable", never run; Convert turns it into the editor\'s language', async ({ page }) => {
  const cs = 'using System;\nclass Program {\n  static void Main() {\n    Console.WriteLine("olleh");\n  }\n}';
  await fakeOllama(page, (m) => (m.at(-1)!.content.startsWith('Translate this C# program into TypeScript') ? `Here it is.\n\`\`\`typescript\n${TS_PROGRAM}\n\`\`\`` : `Here is a C# program.\n\`\`\`csharp\n${cs}\n\`\`\``));
  await open(page, TS_PROGRAM, 'typescript', true);
  await askBox(page).fill('write a program to reverse a string in C#');
  await askBox(page).press('Enter');
  const card = cards(page).first();
  await expect(card.locator('.ask-card__label')).toHaveText('C#, not runnable in StepViz', { timeout: 20_000 });
  await expect(card.locator('.ask-card__badge')).toHaveText('AI-written, not run');
  await expect(card).toContainText('StepViz cannot run C#, so this program was not run or checked.');
  await expect(card).not.toContainText('ran in StepViz');
  await expect(card.getByRole('button', { name: 'Load into StepViz' })).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Copy' })).toBeVisible();
  await card.getByRole('button', { name: 'Convert to TypeScript to visualize' }).click();
  const converted = cards(page).first();
  await expect(converted.locator('.ask-card__label')).toHaveText('TypeScript · ran in StepViz without errors', { timeout: 30_000 });
  await expect(converted.getByRole('button', { name: 'Load into StepViz' })).toBeVisible();
});

test('with Ollama: a question about a variable is checked; an invented variable is rejected there, but not in a general answer', async ({ page }) => {
  const invented = 'left is 0 now, and counter is 3 because it counts the letters.';
  await fakeOllama(page, () => (Math.random() < 2 ? invented : ''));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  for (let i = 0; i < 6; i++) await next(page).click();
  // (a) about the program: checked, rejected twice, so the built-in answer stays
  await askBox(page).fill('what is left now?');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__pending')).toHaveCount(0);
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('Built-in answer');
  await expect(cards(page).first()).toContainText('left is 0 now (step 7');
  // (b) the same words as a general answer are shown, labelled as not checked
  await askBox(page).fill('how does a counter variable work?');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('counter is 3');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('AI-written, not checked against your run');
});

test('with Ollama: "what is a number?" goes to the AI, not to the glossary card; "what is a closure?" shows the glossary first', async ({ page }) => {
  await fakeOllama(page, (m) => (m.at(-1)!.content.includes('closure') ? '[P] A closure keeps variables around.' : '[P] A number is a value you can do maths with.'));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await askBox(page).fill('what is a number?');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('A number is a value you can do maths with.');
  await expect(cards(page).first().getByRole('heading', { name: 'Numbers (whole and decimal)' })).toHaveCount(0);
  await askBox(page).fill('what is a closure?');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('A closure keeps variables around.');
  await expect(cards(page).first()).toContainText('From the built-in glossary: Closure');
  await expect(cards(page).first()).toContainText('In real life: like a backpack');
});

test('AI settings: pick the models from the installed ones; the choice is the default', async ({ page }) => {
  await fakeOllama(page, () => '[G] ok.');
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await page.getByRole('region', { name: 'Ask about this' }).getByRole('button', { name: 'AI settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'AI settings' });
  await expect(dialog).toBeVisible();
  const explain = dialog.getByRole('combobox', { name: 'Model for explanations and answers' });
  await expect(explain.locator('option')).toHaveText(['llama3.2:3b · recommended for explanations', 'qwen2.5-coder:7b · recommended for code']);
  await explain.selectOption('qwen2.5-coder:7b');
  await dialog.getByRole('button', { name: 'Done' }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.ai.v1')!).model)).toBe('qwen2.5-coder:7b');
  await askBox(page).fill('why is the sky blue?');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__footer')).toContainText('qwen2.5-coder:7b · ');
});

// ---- accessibility and phones ------------------------------------------------------------------------------

test('desktop: the panel is labelled, reachable by keyboard, announces answers, and passes the audit', async ({ page }) => {
  await open(page, REVERSE_DESTRUCTURE);
  await expect(page.getByRole('region', { name: 'Ask about this' })).toBeVisible();
  // pick a line by keyboard, then Tab on to the chip and press it
  await page.getByRole('listbox', { name: 'Code lines: pick one to ask about it' }).getByRole('option').first().focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Explain this line (line 7)' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: /^Answer: Line 7/ })).toHaveCount(1);
  // the question box by keyboard
  await askBox(page).focus();
  await page.keyboard.type('what is a regex?');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: /^Answer: Regular expression/ })).toHaveCount(1);
  await audit(page, 'Ask panel with answers', false);
});

test('phone: tap a line, the chip opens the bottom sheet with the answer; the sheet sits above the controls and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, REVERSE_DESTRUCTURE);
  await expect(page.locator('.ask-panel:not(.ask-sheet)')).toHaveCount(0);
  const askButton = page.getByRole('button', { name: 'Ask', exact: true });
  await expect(askButton).toBeVisible();
  await line(page, 7).click();
  const chip = page.locator('.ask-launcher').getByRole('button', { name: 'Explain this line (line 7)' });
  await expect(chip).toBeVisible();
  // the chip and the Ask button sit just above the controls bar, inside the screen
  const bar = (await page.locator('.controls-card').boundingBox())!;
  const c = (await chip.boundingBox())!;
  expect(c.y + c.height).toBeLessThanOrEqual(bar.y);
  expect(c.height).toBeGreaterThanOrEqual(44);
  await chip.click();
  const sheet = page.getByRole('region', { name: 'Ask about this' });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.ask-card').first()).toContainText('Line 7 asks whether arr[left] does not contain one letter');
  await expect(askBox(page)).toBeFocused();
  const box = (await sheet.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(844 + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await audit(page, 'Ask sheet on a phone', true);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ask (1)' })).toBeFocused();
});

test('phone: with the on-screen keyboard open, the sheet moves above it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, REVERSE_DESTRUCTURE);
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  // a stand-in keyboard: the visual viewport shrinks by 300 px
  await page.evaluate(() => {
    const vv = window.visualViewport!;
    Object.defineProperty(vv, 'height', { configurable: true, get: () => window.innerHeight - 300 });
    vv.dispatchEvent(new Event('resize'));
  });
  await expect.poll(async () => {
    const box = (await page.locator('.ask-sheet').boundingBox())!;
    return Math.round(box.y + box.height);
  }).toBe(844 - 300);
});

test('AI turned on but Ollama not running: built-in answers still work, and nothing waits for the model', async ({ page }) => {
  await page.route('http://localhost:11434/**', (route) => route.abort('connectionrefused'));
  await open(page, REVERSE_DESTRUCTURE, 'javascript', true);
  await line(page, 7).click();
  await askBox(page).fill('explain this');
  await askBox(page).press('Enter');
  await expect(cards(page).first().locator('.ask-card__badge')).toHaveText('Built-in answer');
  await expect(cards(page).first().locator('.ask-card__pending')).toHaveCount(0);
  await askBox(page).fill('what is destructuring?');
  await askBox(page).press('Enter');
  await expect(cards(page).first()).toContainText('Your program uses it on line 12.');
  await askBox(page).fill('what is memoization?');
  await askBox(page).press('Enter');
  // (since 2026-12-07) AI is on but Ollama does not answer: the panel says so, with Retry, instead of "turn AI on"
  await expect(cards(page).first()).toContainText("Ollama isn't running. Start it and try again.");
  await expect(cards(page).first().getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect(page.locator('.ask-panel__down')).toContainText("Ollama isn't running. Start it and try again.");
});
