// Copy and Reset icons in the editor's bottom-right corner (owner, 2026-12-07): Copy puts the code on
// the clipboard and shows a check + "Copied!" for 2 seconds; Reset puts the starter code back (Home:
// Factorial in the chosen language; Practice: the question's starter) and offers Undo.
import { test, expect, type Page } from '@playwright/test';

/** The 44 x 44 px hit area: the button gets the click 5 px outside its drawn 32 px box, on every side. */
async function expectHitArea44(button: import('@playwright/test').Locator) {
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

async function typeOver(page: Page, text: string) {
  await page.locator('.cm-content').first().click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(text);
}

test('Home: Copy copies the code and says Copied! for 2 seconds', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await typeOver(page, 'print("hi")');
  const copy = page.getByRole('button', { name: 'Copy code' });
  await expect(copy).toHaveText('Copy code'); // tooltip
  await copy.click();
  await expect(copy).toHaveText('Copied!');
  await expect(copy.locator('.panel-icon__tip')).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('print("hi")');
  await expect(page.getByRole('status').filter({ hasText: 'Code copied.' })).toHaveCount(1);
  await expect(copy).toHaveText('Copy code', { timeout: 4000 });
  await expectHitArea44(copy);
});

const layout = (page: Page) =>
  page.evaluate(() => {
    const r = (sel: string) => {
      const b = document.querySelector(sel)!.getBoundingClientRect();
      return [b.x, b.y, b.width, b.height].map(Math.round).join(',');
    };
    const cm = document.querySelector('.cm-editor')!;
    return { editor: r('.code-editor'), card: r('.editor-card'), actions: r('.home-actions'), border: getComputedStyle(cm).borderStyle };
  });

test('Home: Reset shows a toast outside the editor; Undo restores the exact code; the layout never moves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  const factorialPy = await editorText(page);
  await typeOver(page, 'x = 1\ny = 2');
  const before = await layout(page);
  const reset = page.getByRole('button', { name: 'Reset code' });
  await expect(reset).toHaveText('Reset code');
  await reset.click();
  expect(await editorText(page)).toBe(factorialPy);
  await expect(page.getByRole('button', { name: 'Factorial' })).toHaveAttribute('aria-pressed', 'true');

  const toast = page.getByTestId('reset-toast');
  await expect(toast).toBeVisible();
  await expect(toast).toHaveText(/Code reset\.\s*Undo/);
  // Announced, and not inside the editor's frame.
  const region = page.locator('.editor-toast-region');
  await expect(region).toHaveAttribute('role', 'status');
  await expect(region).toHaveAttribute('aria-live', 'polite');
  expect(await toast.evaluate((el) => el.closest('.code-editor') === null)).toBe(true);
  await expect(toast).toHaveCSS('font-size', '13px');
  // Undo is a text link: no border, no grey background.
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect(undo).toHaveCSS('border-top-width', '0px');
  await expect(undo).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect(await layout(page)).toEqual(before);

  await undo.click();
  expect(await editorText(page)).toBe('x = 1\ny = 2');
  await expect(toast).toHaveCount(0);
  expect(await layout(page)).toEqual(before);

  // Another language: its own Factorial.
  await page.locator('.editor-card__lang select').selectOption('java');
  await reset.click();
  expect(await editorText(page)).toContain('public class Main');
});

test('the toast goes after 5 seconds, or at once when the student types', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await typeOver(page, 'x = 1');
  const before = await layout(page);
  const toast = page.getByTestId('reset-toast');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await expect(toast).toBeVisible();
  await page.waitForTimeout(4000);
  await expect(toast).toBeVisible();
  await expect(toast).toHaveCount(0, { timeout: 2500 });
  expect(await layout(page)).toEqual(before);

  await typeOver(page, 'x = 1');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await expect(toast).toBeVisible();
  await page.locator('.cm-content').first().click();
  await page.keyboard.type('#');
  await expect(toast).toHaveCount(0);
});

test('the icons are in a toolbar row under the code, never over code text, in both code themes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  // Long code: the last line, scrolled into view, must not be covered by any icon.
  await typeOver(page, Array.from({ length: 30 }, (_, i) => `x${i} = ${i}`).join('\n'));
  const bar = page.getByRole('toolbar', { name: 'Your code: tools' });
  await expect(bar.getByRole('button')).toHaveText(['Copy code', 'Reset code', 'Switch editor to light theme', 'Full screen (f)']);
  for (const theme of ['dark', 'light']) {
    const scroller = (await page.locator('.cm-scroller').first().boundingBox())!;
    for (const b of await bar.getByRole('button').all()) {
      const box = (await b.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(scroller.y + scroller.height - 1);
      expect(Math.round(box.width)).toBe(32);
      // 44 px hit area round it.
      const hit = await b.evaluate((el) => getComputedStyle(el, '::before').inset);
      expect(hit).toBe('-6px');
      expect(await b.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    }
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch editor to light theme' }).click();
  }
  await page.locator('.cm-scroller').first().evaluate((el) => (el.scrollTop = el.scrollHeight));
  const last = page.locator('.cm-line', { hasText: 'x29 = 29' });
  const lastBox = (await last.boundingBox())!;
  const scroller = (await page.locator('.cm-scroller').first().boundingBox())!;
  expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(scroller.y + scroller.height);
});

test('Practice: Reset puts the starter code back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/practice/q/1');
  const starter = await editorText(page);
  await typeOver(page, 'def nothing(): pass');
  await page.getByRole('button', { name: 'Reset code' }).click();
  expect(await editorText(page)).toBe(starter);
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
});

test('the worked answer (read-only) has no Copy or Reset icon in the editor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/practice/q/1');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await expect(page.getByTestId('answer-code').getByRole('button', { name: 'Reset code' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Reset code' })).toHaveCount(1);
});
