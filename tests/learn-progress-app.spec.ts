// Progress you control (owner, 2026-12-04): the hub's three states with exactly one primary button, courses
// kept apart, every status reversible (lesson, module, course reset, clear results), updates without a
// reload, the confirm dialog's keyboard behaviour and announcements, and broken stored data.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

const TS_KEY = 'stepviz.learnts.v1';
const PY_KEY = 'stepviz.learnpy.v1';
const card = (page: Page, name: string) => page.getByRole('article', { name });
const finishedAll = (slug: string) => Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`${slug}/${n}`, true]));
const record = { kind: 'mock', at: '2026-12-04T10:00:00Z', score: 3, total: 5, byModule: { 1: [3, 5] } };

async function store(page: Page, key: string, value: object | string) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)), [key, value] as const);
}
const read = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

/** Exactly one primary module button on the card, with this label. */
async function expectPrimary(page: Page, name: string, label: RegExp, href: string) {
  const primary = card(page, name).locator('[data-primary]');
  await expect(primary, `${name}: one primary button`).toHaveCount(1);
  await expect(primary).toHaveText(label);
  await expect(primary).toHaveAttribute('href', href);
  await expect(card(page, name).getByRole('link', { name: /^Senior Interview Challenge/ })).toBeVisible();
}

test('empty progress: both cards Not started, 0 of 12, an empty bar, "Start Module 1"', async ({ page }) => {
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  for (const [name, first] of [['TypeScript', '#/learn/typescript/m/foundations'], ['Python', '#/learn/python/m/python-basics']]) {
    await expect(card(page, name).locator('.learn-course__badge')).toHaveText('Not started');
    await expect(card(page, name).getByText('0 of 12 modules complete')).toBeVisible();
    await expect(card(page, name).locator('.learn-bar__fill')).toHaveCount(0);
    await expectPrimary(page, name, /^Start Module 1/, first);
  }
});

test('the three states each have one primary button; TypeScript progress never changes Python\'s card, and the reverse', async ({ page }) => {
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await store(page, TS_KEY, { version: 1, seen: {}, finished: finishedAll('foundations'), completed: {}, history: [] });
  await page.reload();
  await expect(card(page, 'TypeScript').locator('.learn-course__badge')).toHaveText('In progress');
  await expect(card(page, 'TypeScript').getByText('1 of 12 modules complete')).toBeVisible();
  await expectPrimary(page, 'TypeScript', /^Continue: Module 2, Functions and objects/, '#/learn/typescript/m/functions-and-objects');
  await expect(card(page, 'Python').locator('.learn-course__badge')).toHaveText('Not started');
  await expectPrimary(page, 'Python', /^Start Module 1/, '#/learn/python/m/python-basics');
  // Python complete, TypeScript as it was.
  const pySlugs = ['python-basics', 'control-flow-functions', 'data-structures', 'strings-files-errors', 'object-oriented', 'modules-stdlib', 'iterators-generators-decorators', 'type-hints-modern', 'concurrency-async', 'internals-performance', 'testing-quality', 'real-projects'];
  await store(page, PY_KEY, { version: 1, seen: {}, finished: {}, completed: Object.fromEntries(pySlugs.map((s) => [s, true])), history: [] });
  await page.reload();
  await expect(card(page, 'Python').locator('.learn-course__badge')).toHaveText('Completed');
  await expectPrimary(page, 'Python', /^Review course/, '#/learn/python/m/python-basics');
  await expect(card(page, 'TypeScript').getByText('1 of 12 modules complete')).toBeVisible();
});

test('lesson and module status can be undone: unfinishing a lesson or unmarking a module lowers the count', async ({ page }) => {
  await page.goto('./#/learn/python/m/python-basics');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const count = page.locator('.lesson-nav__count');
  await expect(count).toHaveText('0 of 12 complete');
  await page.getByRole('button', { name: 'Mark module complete for Module 1, Python basics' }).click();
  await expect(count).toHaveText('1 of 12 complete');
  await expect(page.getByRole('status').filter({ hasText: 'Module 1 marked complete.' })).toBeAttached();
  await page.getByRole('button', { name: 'Mark as not complete for Module 1, Python basics' }).click();
  await expect(count).toHaveText('0 of 12 complete');
  // A finished lesson can be unmarked.
  await page.getByRole('button', { name: 'Mark lesson as finished' }).click();
  await expect(page.locator('.lesson-status')).toContainText('1 of 6 lessons finished');
  await page.getByRole('button', { name: 'Mark as not finished' }).click();
  await expect(page.locator('.lesson-status')).toContainText('0 of 6 lessons finished');
  // The course module list (landing page) offers "Mark as not complete" for a completed module.
  await store(page, PY_KEY, { version: 1, seen: {}, finished: finishedAll('python-basics'), completed: {}, history: [] });
  await page.goto('./#/learn/python');
  await expect(page.getByRole('progressbar', { name: '1 of 12 modules complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark as not complete for Module 1, Python basics' }).click();
  await expect(page.getByRole('progressbar', { name: '0 of 12 modules complete' })).toBeVisible();
  expect((await read(page, PY_KEY)).finished).toEqual({});
});

test('reset: the dialog asks first, keeps focus inside, closes on Escape, and resets only the chosen course at once', async ({ page }) => {
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await store(page, TS_KEY, { version: 1, seen: {}, finished: finishedAll('foundations'), completed: { generics: true }, history: [record] });
  await store(page, PY_KEY, { version: 1, seen: {}, finished: finishedAll('python-basics'), completed: {}, history: [record] });
  await page.reload();
  const open = card(page, 'TypeScript').getByRole('button', { name: 'Reset progress of TypeScript' });
  // Escape closes it and focus goes back to the button; nothing changes.
  await open.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Reset all TypeScript progress? This cannot be undone.' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('checkbox', { name: 'Keep my quiz history' })).not.toBeChecked();
  // Focus stays inside the dialog.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await expect(card(page, 'TypeScript').getByText('2 of 12 modules complete')).toBeVisible();
  // Cancel does nothing either.
  await open.click();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(card(page, 'TypeScript').getByText('2 of 12 modules complete')).toBeVisible();
  // Reset: the card updates at once, without a reload; Python is untouched.
  await open.click();
  await dialog.getByRole('button', { name: 'Reset' }).click();
  await expect(card(page, 'TypeScript').getByText('0 of 12 modules complete')).toBeVisible();
  await expect(card(page, 'TypeScript').locator('.learn-course__badge')).toHaveText('Not started');
  await expectPrimary(page, 'TypeScript', /^Start Module 1/, '#/learn/typescript/m/foundations');
  await expect(card(page, 'TypeScript').locator('.learn-bar__fill')).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'TypeScript progress reset.' })).toBeAttached();
  const ts = await read(page, TS_KEY);
  expect(ts).toMatchObject({ finished: {}, completed: {}, history: [] });
  const py = await read(page, PY_KEY);
  expect(Object.keys(py.finished)).toHaveLength(6);
  expect(py.history).toHaveLength(1);
  await expect(card(page, 'Python').getByText('1 of 12 modules complete')).toBeVisible();
});

test('reset with "Keep my quiz history" keeps the results and clears completion', async ({ page }) => {
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await store(page, PY_KEY, { version: 1, seen: {}, finished: finishedAll('python-basics'), completed: { 'data-structures': true }, history: [record] });
  await page.reload();
  await card(page, 'Python').getByRole('button', { name: 'Reset progress of Python' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('checkbox', { name: 'Keep my quiz history' }).check();
  await dialog.getByRole('button', { name: 'Reset' }).click();
  await expect(card(page, 'Python').locator('.learn-course__badge')).toHaveText('Not started');
  const py = await read(page, PY_KEY);
  expect(py).toMatchObject({ finished: {}, completed: {} });
  expect(py.history).toEqual([record]);
  await page.goto('./#/learn/python/interview');
  await expect(page.locator('.quiz-history li')).toHaveCount(1);
});

test('results page: "Clear my results" deletes only this course\'s saved attempts', async ({ page }) => {
  await page.goto('./#/learn');
  await page.evaluate(() => localStorage.clear());
  await store(page, TS_KEY, { version: 1, seen: {}, finished: {}, completed: {}, history: [record] });
  await page.goto('./#/learn/python/interview/new/sample');
  const q = await page.locator('.quiz-question').getAttribute('data-qid');
  expect(q).toBeTruthy();
  await page.locator('.quiz-option').first().click();
  await page.getByRole('button', { name: /^Finish/ }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your results');
  expect((await read(page, PY_KEY)).history).toHaveLength(1);
  await page.getByRole('button', { name: 'Clear my results' }).click();
  const dialog = page.getByRole('dialog', { name: 'Clear all saved Python results? This cannot be undone.' });
  await dialog.getByRole('button', { name: 'Clear results' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No results yet');
  await expect(page.getByRole('status').filter({ hasText: 'Python results cleared.' })).toBeAttached();
  expect((await read(page, PY_KEY)).history).toEqual([]);
  expect((await read(page, TS_KEY)).history).toEqual([record]);
});

test('a corrupt stored value falls back to "Not started" without crashing', async ({ page }) => {
  await page.goto('./#/learn');
  await store(page, PY_KEY, '{ this is not json');
  await store(page, TS_KEY, JSON.stringify({ version: 1, finished: 'all', completed: [1, 2, 3] }));
  await page.reload();
  for (const name of ['TypeScript', 'Python']) {
    await expect(card(page, name).locator('.learn-course__badge')).toHaveText('Not started');
    await expectPrimary(page, name, /^Start Module 1/, name === 'Python' ? '#/learn/python/m/python-basics' : '#/learn/typescript/m/foundations');
  }
  await page.goto('./#/learn/python/m/python-basics');
  await expect(page.locator('.lesson-nav__count')).toHaveText('0 of 12 complete');
});
