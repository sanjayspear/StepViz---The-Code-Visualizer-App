// VS Code-like code areas (owner, 2026-12-02): syntax colors in every language, a line-number gutter
// that agrees with the line numbers in explanations, a minimap for long code, and no ligatures.
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

async function setCode(page: Page, source: string) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(source);
}

const COLORS: Record<string, string> = {
  'tok-keyword': 'rgb(225, 155, 224)',
  'tok-string': 'rgb(240, 168, 132)',
  'tok-number': 'rgb(242, 207, 122)',
  'tok-comment': 'rgb(163, 168, 195)',
  'tok-function': 'rgb(130, 191, 255)',
  'tok-type': 'rgb(95, 216, 188)',
  'tok-operator': 'rgb(139, 221, 245)',
  'tok-punctuation': 'rgb(195, 198, 222)',
};

// One small program per language with a comment, a keyword, a string, a number, a function name,
// a type or class, an operator and punctuation.
const SAMPLES: Record<string, string> = {
  python: '# note\nclass Box:\n    pass\n\ndef f(x):\n    return "a" * (x + 2)\n',
  javascript: '// note\nclass Box {}\nfunction f(x) {\n  return "a" + x * 2;\n}\n',
  typescript: '// note\nclass Box {}\nfunction f(x: number): string {\n  return "a" + x * 2;\n}\n',
  java: '// note\nclass Box {\n  int f(int x) {\n    return "a".length() + x * 2;\n  }\n}\n',
  cpp: '// note\nint f(int x) {\n  return x * 2 + "a"[0];\n}\n',
  c: '// note\nint f(int x) {\n  return x * 2 + "a"[0];\n}\n',
};

for (const [language, source] of Object.entries(SAMPLES)) {
  test(`${language}: every kind of token has its own color in the editor`, async ({ page }) => {
    await page.goto('./');
    await page.locator('select').selectOption(language);
    await setCode(page, source);
    for (const [cls, color] of Object.entries(COLORS)) {
      const tok = page.locator(`.cm-content .${cls}`).first();
      await expect(tok, `${language}: ${cls}`).toBeVisible();
      await expect(tok).toHaveCSS('color', color);
    }
    await expect(page.locator('.cm-content .tok-comment').first()).toHaveCSS('font-style', 'italic');
  });
}

test('the step view and the worked answers use the same colors; the running-line highlight still works', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  const line2 = page.locator('.code-line').nth(1);
  await expect(line2.locator('.tok-keyword')).toHaveText('if');
  await expect(line2.locator('.tok-keyword')).toHaveCSS('color', COLORS['tok-keyword']);
  await expect(line2.locator('.tok-operator')).toHaveText('==');
  await expect(line2.locator('.tok-number')).toHaveText('0');
  await expect(page.locator('.code-line').first().locator('.tok-function')).toHaveText('factorial');
  // The running line: highlighted row, aria-current, brighter number, and it moves with Next step.
  await expect(page.locator('.code-line--active')).toHaveAttribute('data-line', '1');
  await expect(page.locator('.code-line--active .code-line__num')).toHaveCSS('color', 'rgb(232, 232, 244)');
  await expect(page.locator('.code-line').nth(1).locator('.code-line__num')).toHaveCSS('color', 'rgb(154, 154, 184)');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.code-line--active')).toHaveAttribute('data-line', '6');
  await expect(page.locator('.code-line--active')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.code-lines')).toHaveAttribute('style', /--active-index: 5/);
  await expect(page.locator('.code-lines__highlight')).toHaveCSS('background-color', 'rgb(52, 52, 122)');
  // Ligatures stay off inside colored tokens too.
  await expect(line2.locator('.tok-operator')).toHaveCSS('font-variant-ligatures', 'none');
  // Worked answers.
  await page.goto('./#/practice/q/3?from=basics-math');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await expect(page.locator('.practice-answer__code .tok-keyword').first()).toHaveText('def');
  await expect(page.locator('.practice-answer__code .tok-comment').first()).toHaveCSS('color', COLORS['tok-comment']);
});

test('line numbers agree with the line numbers in messages and steps, and are not copied', async ({ page }) => {
  await page.goto('./');
  await setCode(page, 'x = 1\ny = 2\nprint(x +)\n');
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await expect(page.getByText(/^Line 3:/)).toBeVisible();
  // The gutter shows 3 next to the line the message names (matched by position on screen).
  const numberBeside = (text: string) =>
    page.evaluate((t) => {
      const line = [...document.querySelectorAll('.cm-line')].find((l) => l.textContent === t)!;
      const top = line.getBoundingClientRect().top;
      const nums = [...document.querySelectorAll<HTMLElement>('.cm-lineNumbers .cm-gutterElement')].filter((g) => g.style.visibility !== 'hidden');
      return nums.find((g) => Math.abs(g.getBoundingClientRect().top - top) < 2)?.textContent;
    }, text);
  expect(await numberBeside('print(x +)')).toBe('3');
  expect(await numberBeside('x = 1')).toBe('1');
  // The step view: the running row is the line the step names (the quiz says it in words).
  await page.locator('select').selectOption('python');
  await page.getByRole('button', { name: 'For loop', exact: true }).click();
  await page.getByRole('button', { name: /Visualize my code/ }).click();
  await page.getByRole('button', { name: 'Quiz mode: off' }).click();
  for (let i = 0; i < 7; i++) {
    await page.getByRole('button', { name: 'Next step' }).click();
    if (await page.locator('.quiz-choice').count()) await page.locator('.quiz-choice').first().click();
    else await page.locator('.code-line__pick').first().click();
  }
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: /^Line 4:/ }).click();
  await expect(page.locator('.quiz-card__feedback')).toHaveText('Right! Line 4 runs next.');
  await expect(page.locator('.code-line--active .code-line__num')).toHaveText('4');
  await page.getByRole('button', { name: 'Quiz mode: on' }).click();
  // Not copied: line numbers can't be selected, in the editor, the step view and worked answers.
  await expect(page.locator('.code-line__num').first()).toHaveCSS('user-select', 'none');
  await page.goto('./#/practice/q/3?from=basics-math');
  await expect(page.locator('.cm-gutters')).toHaveCSS('user-select', 'none');
  await page.getByRole('button', { name: 'Show worked answer' }).click();
  await expect(page.locator('.code-row__num').first()).toHaveCSS('user-select', 'none');
  await expect(page.locator('.code-row__num').first()).toHaveAttribute('aria-hidden', 'true');
});

test('minimap: shown for long code on a wide editor, hidden for short code and on phones; click scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  await expect(page.getByTestId('minimap')).toHaveCount(0); // Factorial fits
  await setCode(page, Array.from({ length: 60 }, (_, i) => `total = ${i}  # line ${i + 1}`).join('\n'));
  const map = page.getByTestId('minimap');
  await expect(map).toBeVisible();
  await expect(page.locator('.code-editor')).toHaveClass(/code-editor--minimap/);
  // Click near the bottom of the map: the editor scrolls down.
  const scroller = page.locator('.cm-scroller');
  await scroller.evaluate((el) => (el.scrollTop = 0));
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 10);
  await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
  // Short code again: gone.
  await setCode(page, 'x = 1\n');
  await expect(map).toHaveCount(0);
  // Phones: never.
  await page.setViewportSize({ width: 390, height: 844 });
  await setCode(page, Array.from({ length: 60 }, (_, i) => `total = ${i}`).join('\n'));
  await expect(map).toHaveCount(0);
});
