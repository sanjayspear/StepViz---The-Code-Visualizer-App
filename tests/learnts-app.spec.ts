// Learn TypeScript, Phase 1 (owner, 2026-12-04; docs/new-mockups/1-landing.png): the nav item with
// its NEW badge, the landing page, addresses that work on a refresh, and the phone layout.
import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/learnts';

test('nav: Learn TypeScript with a NEW badge, between Examples and How it works, on every page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const hash of ['', '#/practice', '#/how-it-works']) {
    await page.goto(`./${hash}`);
    const links = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
    await expect(links).toHaveText(['Practice', 'Examples', /^Learn TypeScript/, 'How it works']);
    const learn = links.nth(2);
    await expect(learn.locator('.site-nav__badge')).toHaveText('NEW');
    await expect(learn).toHaveAttribute('href', '#/learn/typescript');
  }
});

test('landing page: hero, the step card, the 4-stage path with all 12 modules, the interview panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Learn TypeScript/ }).click();
  await expect(page).toHaveURL(/#\/learn\/typescript$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn TypeScript the way it actually runs.');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Learn TypeScript/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Start Module 1' })).toHaveAttribute('href', '#/learn/typescript/m/foundations');
  // Stats count what exists (modules, and the lessons written so far; questions appear when written).
  await expect(page.getByRole('list', { name: 'The course in numbers' }).locator('li')).toHaveText(['12 modules', /^\d+ step-through lessons$/, /^\d+ senior-level MCQs$/]);
  // The step card: line 4 running, three boxes, the Why note.
  const card = page.getByRole('figure');
  await expect(card).toContainText('Generics, step 4 of 5');
  await expect(card.locator('.learn-code__row--active')).toContainText('const n = first([1, 2, 3]);');
  await expect(card.locator('.learn-box')).toHaveText(['Tnumber', 'items[1, 2, 3]', 'nnumber | undefined']);
  await expect(card.locator('.learn-why')).toContainText('Why: the compiler sees number[], so T becomes number.');
  // Learning path.
  for (const [i, stage] of ['Stage 1 · Foundations', 'Stage 2 · Core', 'Stage 3 · Advanced', 'Stage 4 · Professional'].entries()) {
    await expect(page.getByRole('heading', { level: 3 }).nth(i)).toHaveText(stage);
  }
  await expect(page.locator('.learn-module')).toHaveCount(12);
  await expect(page.locator('.learn-module__title')).toHaveText([
    'Foundations', 'Functions and objects', 'Combining types', 'Classes and OOP', 'Generics', 'Utility types',
    'Advanced type system', 'Modules and declarations', 'Async, errors, validation', 'Newer features', 'Tooling and projects', 'In real projects',
  ]);
  await expect(page.getByRole('progressbar', { name: '0 of 12 modules complete' })).toBeVisible();
  // Interview panel.
  await expect(page.getByRole('heading', { name: 'Then prove it: the Senior Interview Challenge' })).toBeVisible();
  await expect(page.locator('.learn-facts li')).toHaveText(['60 questions per mock', '90 min timed, or practice mode', '12 topics, one score each', '80% senior-ready target']);
  await page.screenshot({ path: `${SHOTS}/landing.png`, fullPage: true });
});

test('a completed module shows a check (and says so to screen readers); the progress bar counts it', async ({ page }) => {
  await page.goto('./#/learn/typescript');
  await page.evaluate(() => localStorage.setItem('stepviz.learnts.v1', JSON.stringify({ version: 1, seen: {}, completed: { foundations: true }, history: [] })));
  await page.reload();
  await expect(page.getByRole('progressbar', { name: '1 of 12 modules complete' })).toBeVisible();
  await expect(page.locator('.learn-module').first()).toContainText('Foundations (completed)');
  await expect(page.locator('.learn-module__num--done svg')).toHaveCount(1);
});

test('deep addresses work on a refresh; unbuilt parts say they are being written', async ({ page }) => {
  await page.goto('./#/learn/typescript/m/generics');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 5: Generics');
  await expect(page.getByText('This part of the course is being written and arrives soon.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 5: Generics');
  await page.getByRole('link', { name: 'Back to Learn TypeScript' }).click();
  await expect(page).toHaveURL(/#\/learn\/typescript$/);
  await page.goto('./#/learn/typescript/interview');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Senior Interview Challenge');
});

test('Home does not download the course (a separate chunk)', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url());
  });
  await page.goto('./');
  await expect(page.getByRole('button', { name: /Visualize my code/ })).toBeVisible();
  expect(scripts.some((u) => /LearnTs/.test(u))).toBe(false);
  await page.goto('./#/learn/typescript');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(scripts.some((u) => /LearnTs/.test(u))).toBe(true);
});

test('phone: Learn TypeScript is in the menu, the landing page stacks with nothing overflowing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Learn TypeScript/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn TypeScript the way it actually runs.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const stages = await page.locator('.learn-stage').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(new Set(stages).size).toBe(1);
  for (const b of await page.locator('.learn-btn').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({ path: `${SHOTS}/landing-phone.png`, fullPage: true });
});

test('desktop hero: the two buttons sit side by side; the learning path follows closely', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript');
  const start = (await page.getByRole('link', { name: 'Start Module 1' }).boundingBox())!;
  const test2 = (await page.locator('.learn-hero').getByRole('link', { name: 'Take the senior interview test' }).boundingBox())!;
  expect(Math.abs(start.y - test2.y)).toBeLessThan(2); // same row
  expect(test2.x).toBeGreaterThan(start.x + start.width);
  const stats = (await page.getByRole('list', { name: 'The course in numbers' }).boundingBox())!;
  const path = (await page.getByRole('heading', { name: 'Your learning path' }).boundingBox())!;
  expect(path.y - (stats.y + stats.height)).toBeLessThan(110);
});

test('the landing card shows every line of its code without cutting it off', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript');
  const code = page.locator('.learn-preview .learn-code');
  const s = await code.evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
  expect(s.sw).toBeLessThanOrEqual(s.cw);
});
