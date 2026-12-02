// Run (owner, 2026-12-02): run the code for its output only, in the same locked-down workers as the
// visualiser, untraced (the 5-second limit applies, the 2,000-step cap does not). Output panel under
// the code with Clear; errors in an "Error" box with an icon and the line; Stop; Ctrl/Cmd+Enter.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });
test.describe.configure({ timeout: 90_000 });

const SHOTS = 'test-results/run';
type Lang = 'python' | 'javascript' | 'typescript' | 'java' | 'cpp' | 'c';

const PRINT: Record<Lang, string> = {
  python: 'print("Hello from Run")',
  javascript: 'console.log("Hello from Run");',
  typescript: 'const words: string = "Hello from Run";\nconsole.log(words);',
  java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Run");\n    }\n}',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from Run" << endl;\n    return 0;\n}',
  c: '#include <stdio.h>\n\nint main() {\n    printf("Hello from Run\\n");\n    return 0;\n}',
};
const SYNTAX: Record<Lang, [string, number]> = {
  python: ['x = 1\nprint(x', 2],
  javascript: ['let x = 1;\nlet y = ;', 2],
  typescript: ['let x: number = 1;\nx = "hi";', 2],
  java: ['public class Main {\n    public static void main(String[] args) {\n        int x = 1\n    }\n}', 3],
  cpp: ['#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 1\n    return 0;\n}', 5],
  c: ['#include <stdio.h>\n\nint main() {\n    int x = 1\n    return 0;\n}', 4],
};
const LOOP: Record<Lang, string> = {
  python: 'n = 0\nwhile True:\n    n += 1',
  javascript: 'let n = 0;\nwhile (true) {\n  n++;\n}',
  typescript: 'let n: number = 0;\nwhile (true) {\n  n++;\n}',
  java: 'public class Main {\n    public static void main(String[] args) {\n        int n = 0;\n        while (true) {\n            n++;\n        }\n    }\n}',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 0;\n    while (true) {\n        n++;\n    }\n    return 0;\n}',
  c: '#include <stdio.h>\n\nint main() {\n    int n = 0;\n    while (1) {\n        n++;\n    }\n    return 0;\n}',
};

const run = (page: Page) => page.locator('.home-actions').getByRole('button', { name: 'Run', exact: true });
const output = (page: Page) => page.getByTestId('run-output');

async function setCode(page: Page, lang: Lang, code: string) {
  await page.locator('.editor-card select').selectOption(lang);
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(code);
}

for (const lang of Object.keys(PRINT) as Lang[]) {
  test.describe(lang, () => {
    test('a one-line print program shows its output', async ({ page }) => {
      await page.goto('./');
      await setCode(page, lang, PRINT[lang]);
      await run(page).click();
      await expect(page.getByTestId('run-text')).toHaveText('Hello from Run', { timeout: 60_000 });
      await expect(output(page).getByRole('heading', { name: 'Output' })).toBeVisible();
      await expect(page.getByTestId('run-error')).toHaveCount(0);
      // Run is not Visualize: the page stays on Home.
      await expect(page.getByRole('button', { name: /Visualize my code/ })).toBeVisible();
    });

    test('a syntax error shows the Error box with its line number', async ({ page }) => {
      await page.goto('./');
      await setCode(page, lang, SYNTAX[lang][0]);
      await run(page).click();
      const error = page.getByTestId('run-error');
      await expect(error).toBeVisible({ timeout: 60_000 });
      await expect(error.locator('.run-output__error-title')).toHaveText('Error');
      await expect(error.locator('svg')).toHaveCount(1); // an icon, not color alone
      await expect(error).toContainText(`Line ${SYNTAX[lang][1]}`);
      await expect(page.locator('.editor-card__error')).toHaveCount(0); // in the panel, not under the editor
    });

    test('an endless loop stops with the time-limit message', async ({ page }) => {
      await page.goto('./');
      await setCode(page, lang, LOOP[lang]);
      await run(page).click();
      await expect(page.locator('.home-actions').getByRole('button', { name: 'Stop' })).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('run-error')).toContainText('Stopped after 5 seconds. Your program may be in an endless loop.', { timeout: 60_000 });
      await expect(run(page)).toBeVisible();
    });
  });
}

const ANSWER_LANGS: [Lang, string][] = [
  ['python', 'Python'],
  ['javascript', 'JavaScript'],
  ['typescript', 'TypeScript'],
  ['java', 'Java'],
  ['cpp', 'C++'],
  ['c', 'C'],
];
for (const [lang, name] of ANSWER_LANGS) {
  test(`${name}: Run this answer shows the worked answer's output (Q3: 10)`, async ({ page }) => {
    await page.goto('./#/practice/q/3');
    await page.locator('.practice-question select').selectOption(lang);
    await page.getByRole('button', { name: 'Show worked answer' }).click();
    await page.getByRole('button', { name: 'Run this answer' }).click();
    await expect(page.locator('.practice-answer').getByTestId('run-text')).toHaveText('10', { timeout: 60_000 });
    await expect(page.getByRole('button', { name: 'Visualize this answer' })).toBeVisible();
  });
}

test('Python: input() uses the existing input box; no step cap; a crash is explained in plain words; Clear', async ({ page }) => {
  await page.goto('./');
  await setCode(page, 'python', 'name = input("Name? ")\nprint("Hi", name)');
  await run(page).click();
  await expect(output(page)).toContainText('type it in the box below, then press Run again', { timeout: 60_000 });
  await page.locator('#program-input').fill('Sam');
  await run(page).click();
  await expect(page.getByTestId('run-text')).toHaveText('Name? Sam\nHi Sam');

  // Far past the visualiser's 2,000-step cap: Run has none (only the time limit).
  await setCode(page, 'python', 'total = 0\nfor i in range(100000):\n    total += i\nprint(total)');
  await run(page).click();
  await expect(page.getByTestId('run-text')).toHaveText('4999950000');

  await setCode(page, 'python', 'print("before")\nx = 10 / 0');
  await run(page).click();
  await expect(page.getByTestId('run-text')).toHaveText('before');
  await expect(page.getByTestId('run-error')).toContainText('Line 2:');
  await expect(page.getByTestId('run-error')).toContainText('ZeroDivisionError: division by zero');

  await setCode(page, 'python', 'x = 1');
  await run(page).click();
  await expect(output(page)).toContainText('The program finished and printed nothing.');
  await output(page).getByRole('button', { name: 'Clear' }).click();
  await expect(output(page)).toHaveCount(0);
});

test('Stop ends a run at once; Ctrl/Cmd+Enter runs from the editor (the tooltip says so)', async ({ page }) => {
  await page.goto('./');
  await setCode(page, 'javascript', 'while (true) {}');
  await expect(run(page)).toHaveAttribute('title', /Ctrl\+Enter|⌘\+Enter/);
  await run(page).click();
  const stop = page.locator('.home-actions').getByRole('button', { name: 'Stop' });
  await expect(stop).toBeVisible();
  await stop.click();
  await expect(output(page)).toContainText('Stopped.');
  await expect(run(page)).toBeEnabled();

  await setCode(page, 'javascript', 'console.log(6 * 7);');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(page.getByTestId('run-text')).toHaveText('42');
  // Ctrl+Enter ran the code; it did not add a line.
  await expect(page.locator('.cm-content').first()).toHaveText('console.log(6 * 7);');
});

test('the Output panel is a code area (light / dark) and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await setCode(page, 'javascript', 'console.log("a long line of output that should wrap inside the panel on a phone screen");');
  await run(page).click();
  await expect(page.getByTestId('run-text')).toBeVisible();
  await expect(output(page)).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  await page.getByRole('button', { name: 'Switch editor to light theme' }).click();
  await expect(output(page)).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: `${SHOTS}/phone.png`, fullPage: true });
});

test('slow phone connection: the first Python run says Python is loading (with seconds), then runs', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Pyodide's big files arrive slowly, like on a phone (the 1.5 s background preload is slowed too).
  await page.route(/pyodide\/(pyodide\.asm\.wasm|python_stdlib\.zip)$/, async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.continue();
  });
  await page.goto('./');
  await setCode(page, 'python', 'print("ready")');
  await run(page).click();
  const status = page.getByTestId('run-status');
  await expect(status).toContainText('Loading Python… This happens once per visit; on a phone it can take up to a minute.');
  await expect(status).toContainText(/\(\d+ s\)/);
  await expect(page.locator('.home-actions').getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(page.getByTestId('run-text')).toHaveText('ready', { timeout: 60_000 });
  // Loaded now: the next run is quick and just says Running… if anything.
  await setCode(page, 'python', 'print("again")');
  await run(page).click();
  await expect(page.getByTestId('run-text')).toHaveText('again', { timeout: 10_000 });
});

test('Python that can\'t load shows a message instead of waiting for ever', async ({ page }) => {
  await page.route(/pyodide\//, (route) => route.abort());
  await page.goto('./');
  await setCode(page, 'python', 'print("x")');
  await run(page).click();
  await expect(page.getByTestId('run-error')).toContainText(/could not (start|load)/, { timeout: 30_000 });
  await expect(run(page)).toBeVisible();
});
