// The Learn hub (owner, 2026-12-04; docs/new-mockups/py-1-hub.png): "Learn" in the nav leads to a card
// per course with that course's own progress; the hub downloads no course content; old TypeScript
// addresses keep working.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const TS_KEY = 'stepviz.learnts.v1';
const PY_KEY = 'stepviz.learnpy.v1';
const TS_SLUGS = ['foundations', 'functions-and-objects', 'combining-types', 'classes-and-oop', 'generics', 'utility-types', 'advanced-type-system', 'modules-and-declarations', 'async-errors-validation', 'newer-features', 'tooling-and-projects', 'in-real-projects'];

/** Stored progress: modules marked complete, and lessons finished ("slug/n"). */
async function setProgress(page: Page, key: string, completed: string[], finished: string[] = []) {
  await page.evaluate(
    ([k, c, f]) =>
      localStorage.setItem(
        k as string,
        JSON.stringify({ version: 1, seen: {}, finished: Object.fromEntries((f as string[]).map((x) => [x, true])), completed: Object.fromEntries((c as string[]).map((x) => [x, true])), history: [] }),
      ),
    [key, completed, finished] as const,
  );
}

const card = (page: Page, name: string) => page.getByRole('article', { name });

test('nav Learn opens the hub: a card for TypeScript and Python, both not started, and the courses-on-the-way panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Learn/ }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Learn/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.learn-course__title')).toHaveText(['TypeScript', 'Python']);
  for (const [name, home, first] of [
    ['TypeScript', '#/learn/typescript', 'foundations'],
    ['Python', '#/learn/python', 'python-basics'],
  ]) {
    const c = card(page, name);
    await expect(c.locator('.learn-course__badge')).toHaveText('Not started');
    await expect(c.getByRole('link', { name, exact: true })).toHaveAttribute('href', home);
    await expect(c.getByText('0 of 12 modules complete')).toBeVisible();
    await expect(c.getByRole('link', { name: /^Start Module 1/ })).toHaveAttribute('href', `${home}/m/${first}`);
    await expect(c.getByRole('link', { name: /^Senior Interview Challenge/ })).toHaveAttribute('href', `${home}/interview`);
  }
  await expect(card(page, 'Python').locator('.learn-course__chips li')).toHaveText(['12 modules', 'Decorators', 'asyncio', 'Runs in StepViz']);
  await expect(card(page, 'Python').locator('.learn-code__row--active')).toContainText("print('calling', fn.__name__)");
  await expect(page.getByRole('heading', { name: 'More courses are on the way' })).toBeVisible();
  await page.getByRole('button', { name: 'Suggest a course' }).click();
  await expect(page.getByText('Coming soon')).toBeVisible();
});

test('each card shows its own course progress: in progress, continue at the next module, completed', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn');
  await setProgress(page, TS_KEY, TS_SLUGS.slice(0, 4), ['generics/1']);
  await page.reload();
  const ts = card(page, 'TypeScript');
  await expect(ts.locator('.learn-course__badge')).toHaveText('In progress');
  await expect(ts.getByText('4 of 12 modules complete')).toBeVisible();
  await expect(ts.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4');
  await expect(ts.getByRole('link', { name: /^Continue: Module 5, Generics/ })).toHaveAttribute('href', '#/learn/typescript/m/generics');
  // Python's progress is separate.
  await expect(card(page, 'Python').locator('.learn-course__badge')).toHaveText('Not started');
  await setProgress(page, PY_KEY, [], ['python-basics/1']);
  await setProgress(page, TS_KEY, TS_SLUGS);
  await page.reload();
  await expect(card(page, 'Python').locator('.learn-course__badge')).toHaveText('In progress');
  await expect(card(page, 'Python').getByRole('link', { name: /^Continue: Module 1, Python basics/ })).toBeVisible();
  await expect(ts.locator('.learn-course__badge')).toHaveText('Completed');
  await expect(ts.getByRole('link', { name: /^Review course/ })).toHaveAttribute('href', '#/learn/typescript/m/foundations');
  await expect(ts.getByRole('link', { name: /^Senior Interview Challenge/ })).toHaveAttribute('href', '#/learn/typescript/interview');
});

test('the hub downloads no course content; opening TypeScript downloads only TypeScript', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url());
  });
  await page.goto('./#/learn');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn');
  expect(scripts.some((u) => /LearnTsCourse|LearnPyCourse/.test(u))).toBe(false);
  await page.getByRole('link', { name: 'TypeScript', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn TypeScript the way it actually runs.');
  expect(scripts.some((u) => /LearnTsCourse/.test(u))).toBe(true);
  expect(scripts.some((u) => /LearnPyCourse/.test(u))).toBe(false);
});

test('addresses survive a refresh: the hub, an old TypeScript lesson address, and Python', async ({ page }) => {
  await page.goto('./#/learn');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn');
  await page.goto('./#/learn/typescript/m/generics/3');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 5: Generics');
  await expect(page.getByRole('tab', { selected: true }).or(page.locator('.lesson-tab[aria-current="page"]'))).toContainText('3');
  await page.goto('./#/learn/python');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Learn/ })).toHaveAttribute('aria-current', 'page');
});

test('phone: the hub stacks the cards, nothing is wider than the screen, buttons are 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/learn');
  await setProgress(page, TS_KEY, TS_SLUGS.slice(0, 9));
  await page.reload();
  await expect(card(page, 'TypeScript').getByRole('link', { name: /^Continue: Module 10, Newer features/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const lefts = await page.locator('.learn-course').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(new Set(lefts).size).toBe(1);
  for (const b of await page.locator('.learn-course__actions .learn-btn, .learn-course__link, .learn-course__reset button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
