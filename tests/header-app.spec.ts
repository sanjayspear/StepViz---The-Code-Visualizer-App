// One shared header on every page (owner, 2026-12-02; docs/new-mockups): logo + StepViz to Home, then
// Practice, Examples, How it works and Sign in; the current page's link is purple, bold, underlined
// 3 px and has aria-current="page". Phones: the links are in a ⋮ menu. Step views keep their own bar.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const LINKS = ['Practice', 'Examples', 'Learn', 'How it works'];
/** Accessible names: the NEW badge reads as "(new)". */
const NAMES = ['Practice', 'Examples', 'LearnNEW (new)', 'How it works'];
const ROUTES: { name: string; hash: string; current: string | null }[] = [
  { name: 'Home', hash: '', current: null },
  { name: 'How it works', hash: '#/how-it-works', current: 'How it works' },
  { name: 'Learn hub', hash: '#/learn', current: 'Learn' },
  { name: 'Learn TypeScript', hash: '#/learn/typescript', current: 'Learn' },
  { name: 'Practice home', hash: '#/practice', current: 'Practice' },
  { name: 'all questions', hash: '#/practice/all', current: 'Practice' },
  { name: 'a topic', hash: '#/practice/topic/strings', current: 'Practice' },
  { name: 'a question page', hash: '#/practice/q/3?from=basics-math', current: 'Practice' },
];

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

async function checkHeader(page: Page, current: string | null) {
  await expect(page.locator('header.site-header')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'StepViz home' })).toHaveAttribute('href', '#/');
  await expect(nav(page).getByRole('link')).toHaveText(NAMES);
  await expect(nav(page).getByRole('button', { name: 'Sign in' })).toBeVisible();
  const active = nav(page).locator('[aria-current="page"]');
  if (current === null) {
    await expect(active).toHaveCount(0);
    return;
  }
  await expect(active).toHaveCount(1);
  await expect(active).toHaveText(new RegExp(`^${current}`));
  await expect(active).toHaveCSS('color', 'rgb(67, 56, 202)');
  await expect(active).toHaveCSS('font-weight', '700');
  await expect(active).toHaveCSS('border-bottom-width', '3px');
  await expect(active).toHaveCSS('border-bottom-color', 'rgb(67, 56, 202)');
  for (const other of LINKS.filter((l) => l !== current)) {
    await expect(nav(page).getByRole('link', { name: other })).not.toHaveAttribute('aria-current', 'page');
  }
}

for (const r of ROUTES) {
  test(`desktop: the same header on ${r.name}, with the right link active`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`./${r.hash}`);
    await checkHeader(page, r.current);
  });

  test(`phone: the header on ${r.name} fits, with its links in the menu`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`./${r.hash}`);
    await expect(nav(page)).toHaveCount(0);
    const menu = page.getByRole('button', { name: 'Menu' }).first();
    const box = (await menu.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await checkHeader(page, r.current);
    // Nothing overflows, menu open or closed.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const panel = (await page.locator('#site-menu').boundingBox())!;
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.x + panel.width).toBeLessThanOrEqual(390);
    await page.keyboard.press('Escape');
    await expect(nav(page)).toHaveCount(0);
    await expect(menu).toBeFocused();
  });
}

test('the links go where they say; Examples opens Home at the example chips', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/how-it-works');
  await nav(page).getByRole('link', { name: 'Practice' }).click();
  await expect(page).toHaveURL(/#\/practice$/);
  await nav(page).getByRole('link', { name: 'Examples' }).click();
  await expect(page.getByRole('button', { name: 'Factorial' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Factorial' })).toBeInViewport();
  await nav(page).getByRole('link', { name: 'How it works' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How StepViz works');
  await page.getByRole('link', { name: 'StepViz home' }).click();
  await expect(page.getByRole('heading', { name: 'Paste any code. Watch it run, one step at a time.' })).toBeVisible();
  // Sign in behaves as before: a "Coming soon" note.
  await nav(page).getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Coming soon')).toBeVisible();
});

test('the step view keeps its own top bar (the spec\'s Screen 2), not the site header', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(page.getByRole('button', { name: 'Next step' })).toBeVisible();
  await expect(page.locator('header.site-header')).toHaveCount(0);
});
