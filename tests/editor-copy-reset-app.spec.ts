// The editor's toolbar (owner, 2026-12-07): Open, Save, Copy, Reset, light / dark and full screen in
// a row under the code. Copy puts the code on the clipboard ("Copied ✓" for 2 s); Reset asks first,
// loads the language's default program, clears the output and offers Undo in a toast on the card;
// Save uses the browser's save dialog (or a download), Ctrl/Cmd+S too; Open loads a file and picks its
// language. Switching language loads that language's program, asking first when the code is the
// student's own. The browser's file dialogs can't be driven by a test, so they are stood in for by
// stand-ins with the same API (window.showSaveFilePicker / showOpenFilePicker).
import { test, expect, type Locator, type Page } from '@playwright/test';
import { DEFAULT_PROGRAMS } from '../src/examples';

/** The 44 x 44 px hit area: the button gets the click 5 px outside its drawn 32 px box, on every side. */
async function expectHitArea44(button: Locator) {
  const ok = await button.evaluate((el) => {
    const b = el.getBoundingClientRect();
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const half = 21; // 1 px in from the 44 px edge (elementFromPoint works in whole pixels)
    return [
      [cx - half, cy],
      [cx + half, cy],
      [cx, cy - half],
      [cx, cy + half],
    ].every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
  });
  expect(ok).toBe(true);
}

test.use({ reducedMotion: 'reduce' });

const editorText = (page: Page) => page.locator('.cm-content').first().evaluate((el) => (el as HTMLElement).innerText);
const langSelect = (page: Page) => page.locator('.editor-card__lang select');
const toast = (page: Page) => page.getByTestId('editor-toast');
const dialog = (page: Page) => page.getByRole('dialog');
/** Picks a choice in the open dialog and waits until it has closed (its close event comes a moment later). */
async function choose(page: Page, name: string) {
  await dialog(page).getByRole('button', { name }).click();
  await expect(dialog(page)).toHaveCount(0);
}

async function typeOver(page: Page, text: string) {
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(text);
}

/** Puts text in the editor as if pasted (keeps indentation exactly). */
async function paste(page: Page, text: string) {
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(text);
  // The editor takes typed text in a moment later; wait until it (and so the app) has it.
  // (innerText leaves out empty lines, so they are not compared here)
  const squeeze = (t: string) => t.replace(/\n+/g, '\n');
  await expect.poll(async () => squeeze(await editorText(page))).toBe(squeeze(text));
}

const layout = (page: Page) =>
  page.evaluate(() => {
    const r = (sel: string) => {
      const b = document.querySelector(sel)!.getBoundingClientRect();
      return [b.x, b.y, b.width, b.height].map(Math.round).join(',');
    };
    const cm = document.querySelector('.cm-editor')!;
    return { editor: r('.code-editor'), card: r('.editor-card'), actions: r('.home-actions'), border: getComputedStyle(cm).border };
  });

/** Stand-ins for the browser's save and open dialogs; what they were given is kept on window. */
async function fakePickers(page: Page, opts: { save?: 'ok' | 'cancel' | 'fail'; open?: { name: string; text: string } | 'cancel' } = {}) {
  await page.addInitScript((o) => {
    const w = window as unknown as Record<string, unknown>;
    w.__saved = [];
    w.__saveCalls = [];
    w.showSaveFilePicker = async (options: { suggestedName: string; types: unknown }) => {
      (w.__saveCalls as unknown[]).push(options);
      if (o.save === 'cancel') throw new DOMException('The user aborted a request.', 'AbortError');
      if (o.save === 'fail') throw new DOMException('Not allowed', 'NotAllowedError');
      return {
        createWritable: async () => {
          const parts: string[] = [];
          return {
            write: async (data: Blob | string) => {
              parts.push(typeof data === 'string' ? data : await data.text());
            },
            close: async () => {
              (w.__saved as unknown[]).push({ name: options.suggestedName, text: parts.join('') });
            },
          };
        },
      };
    };
    w.showOpenFilePicker = async () => {
      if (o.open === 'cancel' || !o.open) throw new DOMException('The user aborted a request.', 'AbortError');
      const f = o.open as { name: string; text: string };
      return [{ getFile: async () => new File([f.text], f.name, { type: 'text/plain' }) }];
    };
  }, opts);
}

const saved = (page: Page) => page.evaluate(() => (window as unknown as { __saved: { name: string; text: string }[] }).__saved);
const saveCalls = (page: Page) => page.evaluate(() => (window as unknown as { __saveCalls: { suggestedName: string }[] }).__saveCalls);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
});

test('toolbar: Open, Save, Copy, Reset, theme, full screen in a row under the code, never over it, in both code themes', async ({ page }) => {
  await page.goto('./');
  await typeOver(page, Array.from({ length: 30 }, (_, i) => `x${i} = ${i}`).join('\n'));
  const bar = page.getByRole('toolbar', { name: 'Your code: tools' });
  await expect(bar.getByRole('button')).toHaveText(['Open a file', 'Save to a file (Ctrl+S)', 'Copy code', 'Reset code', 'Switch editor to light theme', 'Full screen (f)']);
  for (const name of ['Open a file', 'Save to a file', 'Copy code', 'Reset code']) await expect(bar.getByRole('button', { name, exact: true })).toHaveAttribute('aria-label', name);
  for (const theme of ['dark', 'light']) {
    const scroller = (await page.locator('.cm-scroller').first().boundingBox())!;
    for (const b of await bar.getByRole('button').all()) {
      const box = (await b.boundingBox())!;
      expect(box.y, theme).toBeGreaterThanOrEqual(scroller.y + scroller.height - 1);
      expect(Math.round(box.width)).toBe(32);
      await expectHitArea44(b);
      expect(await b.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    }
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch editor to light theme' }).click();
  }
  await page.locator('.cm-scroller').first().evaluate((el) => (el.scrollTop = el.scrollHeight));
  const lastBox = (await page.locator('.cm-line', { hasText: 'x29 = 29' }).boundingBox())!;
  const scroller = (await page.locator('.cm-scroller').first().boundingBox())!;
  expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(scroller.y + scroller.height);
});

test('Copy puts the exact code on the clipboard and says Copied ✓ for 2 seconds; the fallback copies too', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  const code = 'def f(x):\n    return "héllo ✓"  # tab\tend\n\nprint(f(1))';
  await paste(page, code);
  const copy = page.getByRole('button', { name: 'Copy code' });
  await expect(copy).toHaveText('Copy code');
  await copy.click();
  await expect(copy).toHaveText('Copied ✓');
  await expect(copy.locator('.panel-icon__tip')).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  await expect(copy).toHaveText('Copy code', { timeout: 4000 });

  // Without navigator.clipboard.writeText: document.execCommand('copy').
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
  });
  await paste(page, 'print(2)');
  await copy.click();
  await expect(copy).toHaveText('Copied ✓');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('print(2)');
});

test('Reset asks first, loads the default, clears the output, and Undo brings the exact code back', async ({ page }) => {
  await page.goto('./');
  const factorialPy = await editorText(page);
  // The default already: no question, nothing changes.
  await page.getByRole('button', { name: 'Reset code' }).click();
  await expect(dialog(page)).toHaveCount(0);

  await paste(page, 'x = 1\nprint(x)');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByTestId('run-text')).toHaveText('1');

  // Cancel keeps everything.
  await page.getByRole('button', { name: 'Reset code' }).click();
  await expect(dialog(page)).toContainText('Replace your code with the default program?');
  await choose(page, 'Cancel');
  expect(await editorText(page)).toBe('x = 1\nprint(x)');
  await expect(page.getByTestId('run-output')).toBeVisible();

  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  await expect.poll(() => editorText(page)).toBe(factorialPy);
  await expect(page.getByTestId('run-output')).toHaveCount(0);
  // The output is cleared by the reset; from here on nothing may move.
  const before = await layout(page);

  // The toast: on the card, outside the editor's frame, announced, styled; nothing moves.
  await expect(toast(page)).toHaveText(/^Code reset\.\s*Undo$/);
  expect(await toast(page).evaluate((el) => el.closest('.code-editor') === null && el.closest('.editor-card') !== null)).toBe(true);
  const region = page.locator('.editor-toast-region');
  await expect(region).toHaveAttribute('role', 'status');
  await expect(region).toHaveAttribute('aria-live', 'polite');
  await expect(toast(page)).toHaveCSS('font-size', '13px');
  await expect(toast(page)).toHaveCSS('background-color', 'rgb(31, 31, 51)');
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toHaveCSS('border-top-width', '0px');
  await expect(undo).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect(await layout(page)).toEqual(before);
  // Centred at the bottom of the card.
  const card = (await page.locator('.editor-card').boundingBox())!;
  const t = (await toast(page).boundingBox())!;
  expect(Math.abs(t.x + t.width / 2 - (card.x + card.width / 2))).toBeLessThan(2);
  expect(card.y + card.height - (t.y + t.height)).toBeLessThan(30);

  await undo.click();
  expect(await editorText(page)).toBe('x = 1\nprint(x)');
  await expect(toast(page)).toHaveCount(0);
  expect(await layout(page)).toEqual(before);
});

test('switching language after a reset loads that language and closes the toast', async ({ page }) => {
  await page.goto('./');
  await paste(page, 'let a = 1;');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  // The code is the default now, so switching loads Java's program without a question.
  await langSelect(page).selectOption('java');
  await expect(langSelect(page)).toHaveValue('java');
  expect(await editorText(page)).toContain('public class Main');
  await expect(toast(page)).toHaveCount(0); // the code changed (Java's program), so the toast went
});

test('the toast goes after 5 seconds without moving anything, or at once when the student types', async ({ page }) => {
  await page.goto('./');
  await paste(page, 'x = 1');
  const before = await layout(page);
  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  await expect(toast(page)).toBeVisible();
  await page.waitForTimeout(4000);
  await expect(toast(page)).toBeVisible();
  await expect(toast(page)).toHaveCount(0, { timeout: 2500 });
  expect(await layout(page)).toEqual(before);

  await paste(page, 'x = 1');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  await expect(toast(page)).toBeVisible();
  await page.locator('.cm-content').first().click();
  await page.keyboard.type('#');
  await expect(toast(page)).toHaveCount(0);
});

test('a refresh shows the default program; switching language loads that language\'s program, asking first for own code', async ({ page }) => {
  await page.goto('./');
  await paste(page, 'print("mine")');
  await page.reload();
  expect(await editorText(page)).toContain('def factorial(n):');
  await expect(langSelect(page)).toHaveValue('python');

  // Unchanged default: no question.
  await langSelect(page).selectOption('java');
  await expect(dialog(page)).toHaveCount(0);
  expect(await editorText(page)).toContain('public class Main');
  await langSelect(page).selectOption('cpp');
  expect(await editorText(page)).toContain('#include <iostream>');

  // Own code: asked. Keep my code switches the language only (paste Java, then choose Java).
  await paste(page, 'public class Main { public static void main(String[] a) { System.out.println(1); } }');
  await langSelect(page).selectOption('java');
  await expect(dialog(page)).toContainText('Replace your code with the default program?');
  await choose(page, 'Keep my code');
  await expect(langSelect(page)).toHaveValue('java');
  expect(await editorText(page)).toContain('System.out.println(1)');

  // Replace loads the program.
  await langSelect(page).selectOption('javascript');
  await choose(page, 'Replace');
  await expect(langSelect(page)).toHaveValue('javascript');
  await expect.poll(() => editorText(page)).toContain('function factorial(n)');

  // Escape counts as Keep my code.
  await paste(page, 'console.log(5);');
  await langSelect(page).selectOption('typescript');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(langSelect(page)).toHaveValue('typescript');
  expect(await editorText(page)).toBe('console.log(5);');
});

test('Save: the save dialog gets program + the language\'s extension and the exact code; Saved ✓; Ctrl/Cmd+S', async ({ page }) => {
  await fakePickers(page, { save: 'ok' });
  await page.goto('./');
  const code = 'def f():\n    return "ü ✓"\n\nprint(f())';
  await paste(page, code);
  await page.getByRole('button', { name: 'Save to a file' }).click();
  await expect(toast(page)).toHaveText('Saved ✓');
  expect(await saved(page)).toEqual([{ name: 'program.py', text: code }]);
  await expect(toast(page)).toHaveCount(0, { timeout: 3000 });

  // Ctrl/Cmd+S saves (the browser's own "save page" is prevented), in the editor or elsewhere.
  await page.evaluate(() => window.addEventListener('keydown', (e) => ((window as unknown as { __prevented: boolean }).__prevented = e.defaultPrevented)));
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+s');
  await expect(toast(page)).toHaveText('Saved ✓');
  expect(await page.evaluate(() => (window as unknown as { __prevented: boolean }).__prevented)).toBe(true);
  expect((await saved(page)).length).toBe(2);

  // Each language's extension.
  for (const [lang, ext] of [['javascript', '.js'], ['typescript', '.ts'], ['java', '.java'], ['cpp', '.cpp'], ['c', '.c']]) {
    await page.reload();
    await langSelect(page).selectOption(lang);
    await page.getByRole('button', { name: 'Save to a file' }).click();
    await expect(toast(page)).toHaveText('Saved ✓');
    expect((await saveCalls(page)).at(-1)!.suggestedName).toBe(`program${ext}`);
  }
});

test('Save: cancelling does nothing; another problem says so', async ({ page }) => {
  await fakePickers(page, { save: 'cancel' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Save to a file' }).click();
  await expect.poll(async () => (await saveCalls(page)).length).toBe(1);
  await page.waitForTimeout(300);
  await expect(toast(page)).toHaveCount(0);

  await page.addInitScript(() => {
    (window as unknown as { showSaveFilePicker: () => never }).showSaveFilePicker = () => {
      throw new DOMException('Not allowed', 'NotAllowedError');
    };
  });
  await page.reload();
  await page.getByRole('button', { name: 'Save to a file' }).click();
  await expect(toast(page)).toHaveText("Couldn't save the file. Try again.");
});

test('Save without the save dialog (Firefox, Safari): a download with the same name and the exact code', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  await page.goto('./');
  await langSelect(page).selectOption('java');
  const code = DEFAULT_PROGRAMS.java;
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save to a file' }).click()]);
  expect(download.suggestedFilename()).toBe('program.java');
  const path = await download.path();
  const fs = await import('node:fs');
  expect(fs.readFileSync(path, 'utf8')).toBe(code);
  await expect(toast(page)).toHaveText('Saved ✓');
});

test('Open loads a file and picks its language; with unsaved edits it asks first', async ({ page }) => {
  const javaCode = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("opened");\n    }\n}';
  await fakePickers(page, { open: { name: 'Main.java', text: javaCode } });
  await page.goto('./');
  // The default program is not an edit: no question.
  await page.getByRole('button', { name: 'Open a file' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(langSelect(page)).toHaveValue('java');
  await expect.poll(() => editorText(page)).toBe(javaCode);

  // Edited: asked; Cancel keeps the code.
  await paste(page, 'class X {}');
  await page.getByRole('button', { name: 'Open a file' }).click();
  await expect(dialog(page)).toContainText('Replace your code?');
  await choose(page, 'Cancel');
  expect(await editorText(page)).toBe('class X {}');
  await page.getByRole('button', { name: 'Open a file' }).click();
  await choose(page, 'Choose a file');
  await expect.poll(() => editorText(page)).toBe(javaCode);

  // A saved file opens without a question afterwards (saving clears "unsaved").
  await paste(page, 'class Y {}');
  await page.evaluate(() => {
    (window as unknown as Record<string, unknown>).showSaveFilePicker = async () => ({ createWritable: async () => ({ write: async () => {}, close: async () => {} }) });
  });
  await page.keyboard.press('ControlOrMeta+s');
  await expect(toast(page)).toHaveText('Saved ✓');
  await page.getByRole('button', { name: 'Open a file' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect.poll(() => editorText(page)).toBe(javaCode);
});

test('Open without the open dialog: a file input; the language follows the extension', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as { showOpenFilePicker?: unknown }).showOpenFilePicker;
  });
  await page.goto('./');
  for (const [name, lang, text] of [
    ['sum.c', 'c', '#include <stdio.h>\nint main(void) { printf("%d\\n", 3); return 0; }'],
    ['a.ts', 'typescript', 'const n: number = 2;\nconsole.log(n);'],
    ['b.py', 'python', 'print(7)'],
  ]) {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Open a file' }).click()]);
    await chooser.setFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(text) });
    await expect(langSelect(page)).toHaveValue(lang);
    expect(await editorText(page)).toBe(text);
  }
  // The opened program runs like any other.
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByTestId('run-text')).toHaveText('7');
});

test('Output: Copy next to Clear copies what the program printed', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await paste(page, 'print("a")\nprint(2)');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  const out = page.getByTestId('run-output');
  await expect(page.getByTestId('run-text')).toHaveText('a\n2');
  await expect(out.getByRole('button')).toHaveText(['Copy', 'Clear']);
  await out.getByRole('button', { name: 'Copy output' }).click();
  await expect(out.getByRole('button', { name: 'Copied ✓' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('a\n2');
  await expect(out.getByRole('button', { name: 'Copy output' })).toBeVisible({ timeout: 3000 });
});

test('Practice: Reset puts the starter back and clears the test results; Save and Copy, no Open', async ({ page }) => {
  await page.goto('./#/practice/q/1');
  const starter = await editorText(page);
  await page.getByRole('button', { name: 'Run tests' }).click();
  await expect(page.locator('.practice-results, [data-testid="test-results"]').first()).toBeVisible();
  await typeOver(page, 'def nothing(): pass');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  await expect.poll(() => editorText(page)).toBe(starter);
  await expect(page.locator('.practice-results, [data-testid="test-results"]')).toHaveCount(0);
  await expect(toast(page)).toHaveText(/Code reset/);
  const bar = page.getByRole('toolbar');
  await expect(bar.getByRole('button')).toHaveText(['Save to a file (Ctrl+S)', 'Copy code', 'Reset code', 'Switch editor to light theme', 'Full screen (f)']);
});

test('the worked answer (read-only) has no file, copy or reset icons in the editor', async ({ page }) => {
  await page.goto('./#/practice/q/1');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  const answer = page.getByTestId('answer-code');
  for (const name of ['Reset code', 'Save to a file', 'Copy code']) await expect(answer.getByRole('button', { name })).toHaveCount(0);
});

test('phone: the toolbar fits and the toast stays inside the card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const bar = (await page.getByRole('toolbar').boundingBox())!;
  expect(bar.x + bar.width).toBeLessThanOrEqual(390);
  await paste(page, 'x = 1');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await choose(page, 'Replace');
  const card = (await page.locator('.editor-card').boundingBox())!;
  const t = (await toast(page).boundingBox())!;
  expect(t.x).toBeGreaterThanOrEqual(card.x);
  expect(t.x + t.width).toBeLessThanOrEqual(card.x + card.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
