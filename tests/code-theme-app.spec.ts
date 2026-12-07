// Light / dark code areas (owner, 2026-12-02): a sun / moon icon inside each code panel switches every
// code area (editors, the step view's code panel and output box, worked answers, the minimap) at once.
// The page around them (background, top bar, cards, buttons) never changes. Default: today's dark code.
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

const SHOTS = 'test-results/code-theme';
const toLight = (page: Page) => page.getByRole('button', { name: 'Switch editor to light theme' });
const toDark = (page: Page) => page.getByRole('button', { name: 'Switch editor to dark theme' });
const visualize = (page: Page) => page.getByRole('button', { name: /Visualize my code/ });
const bg = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);
const color = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).color);

/** Colors of everything on the page that is not inside a code area (to check that none of them change). */
async function pageColors(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((el) => !el.closest('.code-area') && !el.closest('.panel-icon') && (el as HTMLElement).offsetParent !== null)
      .map((el) => {
        const s = getComputedStyle(el);
        return `${el.tagName}.${el.className}: ${s.color} ${s.backgroundColor} ${s.borderTopColor}`;
      })
      .concat([getComputedStyle(document.body).backgroundColor]),
  );
}

test('the icon switches every code area; the page and top bar stay the same', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  // Default: today's dark editor (#17172B) with its syntax colors.
  await expect(page.locator('.cm-editor')).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  const darkKeyword = await color(page, '.cm-content .tok-keyword');
  const before = await pageColors(page);
  const topBarBefore = await bg(page, 'header');
  const bodyBefore = await bg(page, 'body');

  const icon = toLight(page);
  await expect(icon).toHaveText('Switch editor to light theme'); // tooltip
  await expectHitArea44(icon);
  await icon.click();

  await expect(page.locator('html')).toHaveAttribute('data-code-theme', 'light');
  await expect(page.locator('.cm-editor')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await expect(page.locator('.cm-gutters')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  // The editor's token colors differ between the themes (light: darker colors).
  const lightKeyword = await color(page, '.cm-content .tok-keyword');
  expect(lightKeyword).toBe('rgb(139, 31, 169)');
  expect(lightKeyword).not.toBe(darkKeyword);
  await expect(toDark(page)).toHaveText('Switch editor to dark theme');
  // Nothing outside the code areas changed color.
  expect(await bg(page, 'header')).toBe(topBarBefore);
  expect(await bg(page, 'body')).toBe(bodyBefore);
  expect(await pageColors(page)).toEqual(before);

  await toDark(page).click();
  await expect(page.locator('.cm-editor')).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  expect(await color(page, '.cm-content .tok-keyword')).toBe(darkKeyword);
});

test('the choice is remembered after a reload and applies to the step view, output box and worked answers', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await toLight(page).click();
  await page.reload();
  // Set before the first paint (public/code-theme.js), not after React starts.
  await expect(page.locator('html')).toHaveAttribute('data-code-theme', 'light');
  await expect(page.locator('.cm-editor')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  expect(await page.evaluate(() => localStorage.getItem('stepviz.codeTheme'))).toBe('light');
  // Only the layout choice is stored: no code.
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('stepviz.')).every((k) => !/def |factorial/.test(localStorage.getItem(k) ?? '')))).toBe(true);

  const bodyBefore = await bg(page, 'body');
  await visualize(page).click();
  await expect(page.locator('.code-panel')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await expect(page.locator('.output-box')).toHaveCSS('background-color', 'rgb(236, 236, 246)');
  await expect(page.locator('.code-lines__highlight')).toHaveCSS('background-color', 'rgb(220, 220, 245)');
  // The running line keeps its shape marker (the bar) and aria-current, not only a color.
  await expect(page.locator('.code-lines__highlight')).toHaveCSS('border-left-width', '4px');
  await expect(page.locator('.code-line--active')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.stack-card')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  expect(await bg(page, 'body')).toBe(bodyBefore);
  // The step view has the icon too, and switching there switches back everywhere.
  await toDark(page).click();
  await expect(page.locator('.code-panel')).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  await expect(page.locator('.code-lines__highlight')).toHaveCSS('background-color', 'rgb(52, 52, 122)');
  await toLight(page).click();

  await page.goto('./#/practice/q/3?from=basics-math');
  await expect(page.locator('.practice-work .cm-editor')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await expect(page.locator('.practice-answer__code')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await expect(page.locator('.practice-answer__code .tok-keyword').first()).toHaveCSS('color', 'rgb(139, 31, 169)');
});

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`first visit with prefers-color-scheme: ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    test('the code starts dark (today\'s look), whatever the system setting', async ({ page }) => {
      await page.goto('./');
      await expect(page.locator('html')).not.toHaveAttribute('data-code-theme', /./);
      await expect(page.locator('.cm-editor')).toHaveCSS('background-color', 'rgb(23, 23, 43)');
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 245, 241)');
      await expect(toLight(page)).toBeVisible();
    });
  });
}

test('the minimap follows the theme', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+End');
  for (let i = 0; i < 30; i++) await page.keyboard.press('Enter');
  const map = page.getByTestId('minimap');
  await expect(map).toBeVisible();
  await expect(map).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  await toLight(page).click();
  await expect(map).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  // The view box is drawn in the light theme's color (accent tint), not white.
  const viewBox = await map.evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && d[i + 2] > d[i] + 20) return true;
    return false;
  });
  expect(viewBox).toBe(true);
});

test('phone: the icon is in the step view\'s slim row and in the editor corner', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(toLight(page)).toBeVisible();
  await visualize(page).click();
  await expect(page.locator('.code-panel__icons').getByRole('button', { name: 'Switch editor to light theme' })).toBeVisible();
  await page.locator('.code-panel__icons').getByRole('button', { name: 'Switch editor to light theme' }).click();
  await expect(page.locator('.code-panel')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  const { sw, w } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
  expect(sw).toBeLessThanOrEqual(w);
});

test('screenshots of Home, the step view and a Practice question in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const theme of ['dark', 'light'] as const) {
    await page.goto('./');
    await page.evaluate((t) => localStorage.setItem('stepviz.codeTheme', t), theme);
    await page.reload();
    await expect(page.locator('.cm-editor')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/home-${theme}.png` });
    await visualize(page).click();
    await page.getByRole('button', { name: 'Next step' }).click();
    await page.getByRole('button', { name: 'Next step' }).click();
    await expect(page.locator('.code-panel')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/step-${theme}.png` });
    await page.goto('./#/practice/q/3?from=basics-math');
    await page.getByRole('button', { name: 'Show worked answer' }).click();
    await expect(page.locator('.practice-answer__code')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/practice-${theme}.png`, fullPage: true });
  }
});
