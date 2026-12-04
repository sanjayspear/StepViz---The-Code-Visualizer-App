// Learn TypeScript, Phase 2 (owner, 2026-12-04): the lesson page (docs/new-mockups/2-lesson-generics.png,
// phones 5-mobile-lesson.png) with Module 1 end to end.
import { test, expect, type Page } from '@playwright/test';
import { FOUNDATIONS } from '../src/learn/ts/lessons/m01-foundations';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/learnts-lesson';
const next = (page: Page) => page.getByRole('button', { name: 'Next step' });
const back = (page: Page) => page.locator('.lesson-controls').getByRole('button', { name: 'Back' });

test('Start Module 1 opens lesson 1 with every part of the lesson template', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript');
  await page.getByRole('link', { name: 'Start Module 1' }).click();
  await expect(page).toHaveURL(/#\/learn\/typescript\/m\/foundations$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Module 1: Foundations');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveText('Learn TypeScript / Stage 1 · Foundations / Foundations');
  const tabs = page.getByRole('navigation', { name: 'Lessons in this module' }).getByRole('link');
  await expect(tabs).toHaveCount(FOUNDATIONS.lessons.length);
  await expect(tabs.first()).toHaveAttribute('aria-current', 'page');
  for (const h of ['In plain English', 'Step through it', 'Mistakes people make', 'Recap', 'Interviewers love this topic']) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  await expect(page.getByLabel(/^Real-life comparison: a spell checker/)).toBeVisible();
  await expect(page.locator('.lesson-extra__code')).toContainText('npx tsc --init');
  await expect(page.locator('.lesson-code-tag--avoid').first()).toContainText('Avoid');
  await expect(page.locator('.lesson-code-tag--better').first()).toContainText('Better');
  await expect(page.getByRole('link', { name: 'Take the Foundations quiz' })).toHaveAttribute('href', '#/learn/typescript/quiz/foundations');
  // The module list: Foundations current, 12 modules, the challenge link.
  const nav = page.getByRole('complementary', { name: 'Modules' });
  await expect(nav.getByRole('link', { name: /Foundations/ }).first()).toHaveAttribute('aria-current', 'page');
  await expect(nav.locator('.lesson-nav__item')).toHaveCount(12);
  await expect(nav.getByRole('link', { name: 'Senior Interview Challenge' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/lesson-1.png`, fullPage: true });
});

test('step through it: Next and Back move through the steps, the running line and boxes follow the data', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript/m/foundations/3');
  const lesson = FOUNDATIONS.lessons[2];
  await expect(back(page)).toBeDisabled();
  for (let i = 0; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    await expect(page.locator('.lesson-stepper__where')).toHaveText(`Step ${i + 1} of ${lesson.steps.length} · line ${step.line} is running`);
    await expect(page.locator('.lesson-stepper__code .learn-code__row--active .learn-code__num')).toHaveText(String(step.line));
    await expect(page.locator('.lesson-stepper__code [aria-current="step"]')).toHaveCount(1);
    await expect(page.locator('.lesson-box__value')).toHaveText(step.boxes.map((b) => b.value));
    await expect(page.locator('.lesson-happens')).toContainText(step.text.replace(/`/g, ''));
    if (i < lesson.steps.length - 1) await next(page).click();
  }
  await expect(next(page)).toBeDisabled();
  await back(page).click();
  await expect(page.locator('.lesson-stepper__where')).toContainText(`Step ${lesson.steps.length - 1} of`);
  await expect(page.locator('.lesson-happens')).toHaveAttribute('aria-live', 'polite');
  // Auto-play is a toggle with its state.
  await expect(page.getByRole('button', { name: 'Auto-play off' })).toHaveAttribute('aria-pressed', 'false');
});

test('lesson tabs, previous / next, and progress: opening lessons marks nothing; finishing all 6 completes Module 1 (kept after a reload)', async ({ page }) => {
  await page.goto('./#/learn/typescript/m/foundations');
  await page.evaluate(() => localStorage.removeItem('stepviz.learnts.v1'));
  await page.reload();
  const finish = page.getByRole('button', { name: 'Mark lesson as finished' });
  for (let i = 2; i <= FOUNDATIONS.lessons.length; i++) {
    await page.locator('.lesson-pager__link--next').click();
    await expect(page).toHaveURL(new RegExp(`/m/foundations/${i}$`));
    await expect(page.getByRole('navigation', { name: 'Lessons in this module' }).getByRole('link').nth(i - 1)).toHaveAttribute('aria-current', 'page');
  }
  // Opening every lesson completes nothing (owner, 2026-12-04).
  await expect(page.getByRole('progressbar', { name: '0 of 12 modules complete' })).toBeVisible();
  // The last lesson's Next goes on to Module 2.
  await expect(page.locator('.lesson-pager__link--next')).toContainText('Next module');
  await expect(page.locator('.lesson-pager__link--next')).toContainText('Module 2: Functions and objects');
  for (let i = 1; i <= FOUNDATIONS.lessons.length; i++) {
    await page.goto(`./#/learn/typescript/m/foundations/${i}`);
    await finish.click();
    await expect(page.getByRole('button', { name: 'Mark as not finished' })).toBeVisible();
  }
  await expect(page.getByRole('progressbar', { name: '1 of 12 modules complete' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Modules' }).getByRole('link', { name: /Foundations \(completed\)/ })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('stepviz.learnts.v1')!));
  expect(Object.keys(stored.finished)).toHaveLength(FOUNDATIONS.lessons.length);
  await page.goto('./#/learn/typescript');
  await expect(page.getByRole('progressbar', { name: '1 of 12 modules complete' })).toBeVisible();
});

test('code follows the light / dark code theme; keyboard reaches the step controls', async ({ page }) => {
  await page.goto('./#/learn/typescript/m/foundations/2');
  await expect(page.locator('.lesson-stepper__code')).toHaveCSS('background-color', 'rgb(23, 23, 43)');
  await page.evaluate(() => {
    localStorage.setItem('stepviz.codeTheme', 'light');
  });
  await page.reload();
  await expect(page.locator('.lesson-stepper__code')).toHaveCSS('background-color', 'rgb(248, 248, 252)');
  await next(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.lesson-stepper__where')).toContainText('Step 2 of');
  await expect(next(page)).toBeFocused();
});

test('phone: module and lesson count on top, the code and boxes, Up next, a Back / Next bar at the bottom, nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/learn/typescript/m/foundations/5');
  await expect(page.locator('.lesson-phone-kicker')).toHaveText('Learn TypeScript · Module 1 of 12 · Foundations');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Foundations');
  await expect(page.getByRole('progressbar', { name: 'Lesson 5 of 6' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Modules' })).toBeHidden();
  const bar = page.locator('.lesson-controls');
  await expect(bar).toHaveCSS('position', 'fixed');
  const box = (await bar.boundingBox())!;
  expect(box.y + box.height).toBeCloseTo(844, -1);
  for (const b of [next(page), back(page)]) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('.lesson-upnext')).toContainText('Lesson 6: null and undefined');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: `${SHOTS}/phone.png` });
  await next(page).click();
  await expect(page.locator('.lesson-stepper__where')).toContainText('Step 2 of');
});

test('every module is written: each lesson opens with its tabs, code and steps', async ({ page }) => {
  test.setTimeout(120_000);
  const { LESSONS } = await import('../src/learn/ts/lessons');
  const { MODULES } = await import('../src/learn/ts/curriculum');
  expect(LESSONS.map((m) => m.slug)).toEqual(MODULES.map((m) => m.slug));
  for (const mod of LESSONS) {
    const m = MODULES.find((x) => x.slug === mod.slug)!;
    for (let i = 1; i <= mod.lessons.length; i++) {
      await page.goto(`./#/learn/typescript/m/${mod.slug}/${i}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Module ${m.n}: ${m.title}`);
      await expect(page.locator('.lesson-kicker')).toHaveText(`Lesson ${i} of ${mod.lessons.length}: ${mod.lessons[i - 1].title}`);
      await expect(page.locator('.lesson-stepper__code [aria-current="step"]')).toHaveCount(1);
      await expect(page.locator('.lesson-mistake').first()).toBeVisible();
    }
  }
  // Module 12's last lesson is the end of the course: no Next.
  await expect(page.locator('.lesson-pager__link--next')).toHaveCount(0);
});

test('desktop: Back, Next step and Auto-play sit on one row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/learn/typescript/m/foundations');
  await expect(page.locator('.lesson-controls > button')).toHaveCount(3);
  const ys = await page.locator('.lesson-controls > button').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(ys).size).toBe(1);
});

test('desktop: every lesson\'s step code fits its panel, and long box values get a full-width box', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { LESSONS } = await import('../src/learn/ts/lessons');
  test.setTimeout(120_000);
  const cut: string[] = [];
  for (const mod of LESSONS) {
    for (let i = 1; i <= mod.lessons.length; i++) {
      await page.goto(`./#/learn/typescript/m/${mod.slug}/${i}`);
      await expect(page.locator('.lesson-stepper__code')).toBeVisible();
      const s = await page.locator('.lesson-stepper__code').evaluate((e) => ({ cw: e.clientWidth, sw: e.scrollWidth }));
      if (s.sw > s.cw) cut.push(`${mod.slug}/${i}`);
    }
  }
  // Every lesson's code fits (wide code is stacked above the explanation).
  expect(cut).toEqual([]);
  await page.goto('./#/learn/typescript/m/generics');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.lesson-box').filter({ hasText: 'number | undefined' })).toHaveClass(/lesson-box--wide/);
});
