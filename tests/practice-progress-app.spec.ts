// Practice: continue where you left off, back up the progress, language filter, bookmarks and
// "In progress" (owner, 2026-12-02; docs/new-mockups "Practice continue, backup, filters").
import { test, expect, type Page } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

test.use({ reducedMotion: 'reduce' });

const SHOTS = 'test-results/practice-progress';
const KEY = 'stepviz.practice.v1';

test.beforeEach(async ({ page }) => {
  await page.goto('./#/practice');
  await page.evaluate(() => localStorage.clear());
});

const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const continueCard = (page: Page) => page.getByRole('region', { name: 'Continue where you left off' });

async function chooseFile(page: Page, name: string, text: string) {
  const dir = test.info().outputPath('files');
  mkdirSync(dir, { recursive: true });
  const path = join(dir, name);
  writeFileSync(path, text);
  await page.getByTestId('import-file').setInputFiles(path);
}

test('continue card: "Pick a topic to start" first, then the last question, resumed in its last language', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.reload();
  await expect(continueCard(page)).toContainText('Pick a topic to start.');
  await expect(page.getByRole('link', { name: /^Resume/ })).toHaveCount(0);

  await page.goto('./#/practice/q/3?from=basics-math');
  await page.locator('.practice-question select').selectOption('java');
  await expect(page.locator('.practice-work .cm-content')).toContainText('public class Main');
  // Answer code is not stored: only the question and the language.
  const saved = await stored(page);
  expect(saved.last).toEqual({ id: 3, language: 'java' });
  expect(JSON.stringify(saved)).not.toContain('class');

  await page.goto('./#/practice');
  const card = continueCard(page);
  await expect(card).toContainText('Basics & math · Q3 · Easy');
  await expect(card).toContainText('Find the sum of the digits of a number');
  await expect(card).toContainText('Last used language: Java');
  await page.screenshot({ path: `${SHOTS}/home.png`, fullPage: true });
  await card.getByRole('link', { name: 'Resume Q3' }).click();
  await expect(page).toHaveURL(/#\/practice\/q\/3\?lang=java$/);
  await expect(page.locator('.practice-question select')).toHaveValue('java');
  await expect(page.locator('.practice-work .cm-content')).toContainText('public class Main');
});

test('export then import round-trips: ticks, bookmarks, opened and the last question', async ({ page }) => {
  await page.goto('./#/practice/q/7');
  await page.locator('.practice-question select').selectOption('javascript');
  await page.goto('./#/practice/topic/basics-math');
  await page.getByLabel('Mark Q1 as solved').check();
  await page.getByLabel('Mark Q2 as solved').check();
  await page.getByRole('button', { name: 'Bookmark Q4', exact: true }).click();
  const before = await stored(page);

  await page.goto('./#/practice');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export progress' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^stepviz-progress-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await file.path();
  const text = readFileSync(path, 'utf8');
  const json = JSON.parse(text);
  expect(json).toMatchObject({ app: 'StepViz', kind: 'practice-progress', version: 1, lastQuestion: 7, lastLanguage: 'javascript' });
  expect(Object.keys(json.solved)).toEqual(['1', '2']);
  expect(json.bookmarks).toEqual({ 4: true });
  expect(json.opened).toEqual({ 7: true });

  // A fresh browser: nothing there; import the file and replace.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('h1')).toHaveText('0 of 320 solved');
  await page.getByTestId('import-file').setInputFiles(path);
  await expect(page.getByText('This file has 2 solved, 1 bookmark: replace or merge?')).toBeVisible();
  await page.getByRole('button', { name: 'Replace', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Progress replaced' })).toHaveText('Progress replaced: 2 solved, 1 bookmark now.');
  await expect(page.locator('h1')).toHaveText('2 of 320 solved');
  await expect(continueCard(page)).toContainText('Last used language: JavaScript');
  expect(await stored(page)).toEqual(before);

  // Merge keeps both.
  await page.goto('./#/practice/topic/strings');
  await page.getByLabel('Mark Q26 as solved').check();
  await page.goto('./#/practice');
  await page.getByTestId('import-file').setInputFiles(path);
  await page.getByRole('button', { name: 'Merge' }).click();
  await expect(page.locator('h1')).toHaveText('3 of 320 solved');
});

test('a bad file is rejected with a friendly message and changes nothing', async ({ page }) => {
  await page.goto('./#/practice/topic/basics-math');
  await page.getByLabel('Mark Q1 as solved').check();
  await page.goto('./#/practice');
  const before = await stored(page);
  const good = { app: 'StepViz', kind: 'practice-progress', version: 1, exported: '2026-12-02', solved: {}, bookmarks: {}, opened: {}, lastQuestion: null, lastLanguage: null };
  const bad: [string, string, RegExp][] = [
    ['not-json.json', '{ this is not json', /not a StepViz progress backup/],
    ['other.json', JSON.stringify({ hello: 1 }), /not a StepViz progress backup/],
    ['unknown-id.json', JSON.stringify({ ...good, solved: { 999: '2026-12-01' } }), /not a StepViz progress backup/],
    ['wrong-type.json', JSON.stringify({ ...good, bookmarks: { 4: 'yes' } }), /not a StepViz progress backup/],
    ['code-inside.json', JSON.stringify({ ...good, code: 'print(1)' }), /not a StepViz progress backup/],
    ['bad-language.json', JSON.stringify({ ...good, lastQuestion: 3, lastLanguage: 'ruby' }), /not a StepViz progress backup/],
    ['newer.json', JSON.stringify({ ...good, version: 2 }), /newer StepViz/],
    ['huge.json', JSON.stringify({ ...good, padding: 'x'.repeat(120_000) }), /too big/],
  ];
  for (const [name, text, message] of bad) {
    await chooseFile(page, name, text);
    await expect(page.getByRole('alert')).toHaveText(message);
    await expect(page.getByRole('button', { name: 'Replace', exact: true })).toHaveCount(0);
    expect(await stored(page)).toEqual(before);
  }
  await expect(page.locator('h1')).toHaveText('1 of 320 solved');
});

test('language filter, bookmarked only and the star work, and stay after a reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/practice/all');
  await expect(page.locator('.practice-item')).toHaveCount(320);
  const lang = page.locator('.practice-controls select').nth(1);
  await expect(lang.locator('option')).toHaveText(['Any language', 'Python', 'JavaScript', 'Java', 'C++', 'C']);
  await lang.selectOption('c');
  await expect(page).toHaveURL(/in=c/);
  await expect(page.locator('.practice-item')).toHaveCount(145);
  await expect(page.getByText('Showing 145 of 320 questions')).toBeVisible();
  await lang.selectOption('java');
  await expect(page.locator('.practice-item')).toHaveCount(320);
  await lang.selectOption('');

  // The star: 44 x 44, aria-label changes, filled when on.
  const star = page.getByRole('button', { name: 'Bookmark Q4', exact: true });
  const box = (await star.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(40);
  expect(box.height).toBeGreaterThanOrEqual(40);
  await expect(star.locator('path')).toHaveAttribute('fill', 'none');
  await star.click();
  const on = page.getByRole('button', { name: 'Remove bookmark Q4', exact: true });
  await expect(on.locator('path')).toHaveAttribute('fill', 'currentColor');
  await page.getByRole('button', { name: 'Bookmark Q9', exact: true }).click();
  await page.getByLabel('Bookmarked only').check();
  await expect(page).toHaveURL(/bm=1/);
  await expect(page.locator('.practice-item__num')).toHaveText(['Q4', 'Q9']);
  await page.reload();
  await expect(page.getByLabel('Bookmarked only')).toBeChecked();
  await expect(page.locator('.practice-item__num')).toHaveText(['Q4', 'Q9']);
  await page.getByRole('button', { name: 'Remove bookmark Q9', exact: true }).click();
  await expect(page.locator('.practice-item__num')).toHaveText(['Q4']);
  // Bookmarks are progress data: no code in storage.
  expect((await stored(page)).bookmarks).toEqual({ 4: true });
});

test('"In progress" shows on a question opened but not solved; ticking it removes the label', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/practice/q/3?from=basics-math');
  await expect(page.locator('h1')).toContainText('Find the sum of the digits');
  await page.goto('./#/practice/topic/basics-math');
  const row = page.locator('.practice-item').nth(2);
  await expect(row.locator('.practice-item__progress')).toHaveText('In progress');
  await expect(page.locator('.practice-item__progress')).toHaveCount(1);
  await page.getByRole('button', { name: 'Bookmark Q4', exact: true }).click();
  await page.screenshot({ path: `${SHOTS}/list.png` });
  await page.getByLabel('Mark Q3 as solved').check();
  await expect(page.locator('.practice-item__progress')).toHaveCount(0);
  // Surprise me, search and difficulty still work with the new filters.
  await page.getByRole('button', { name: 'Medium' }).click();
  await expect(page.locator('.practice-item').first()).toContainText('Medium');
  expect((await page.locator('.practice-item .practice-pill').allTextContents()).every((t) => t === 'Medium')).toBe(true);
  await page.getByRole('button', { name: 'Medium' }).click();
  await page.getByPlaceholder('Search by number or title').fill('palindrome');
  await expect(page.locator('.practice-item').first()).toContainText('palindrome');
});

test('phone: the top cards stack, the list rows keep their star, and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/practice/q/3');
  await page.goto('./#/practice');
  const cards = await page.locator('.practice-top > section').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left));
  expect(new Set(cards.map(Math.round)).size).toBe(1);
  await expect(page.getByRole('link', { name: 'Resume Q3' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export progress' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: `${SHOTS}/phone-home.png`, fullPage: true });
  await page.goto('./#/practice/all');
  await page.getByRole('button', { name: 'Bookmark Q2', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove bookmark Q2', exact: true })).toBeVisible();
  const star = (await page.getByRole('button', { name: 'Remove bookmark Q2', exact: true }).boundingBox())!;
  expect(star.x + star.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: `${SHOTS}/phone-list.png` });
});
