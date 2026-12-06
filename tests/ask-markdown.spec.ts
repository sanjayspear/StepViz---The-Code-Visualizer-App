// Formatted answers (owner, 2026-12-06): lightweight markdown parsed into safe data, never HTML.
import { test, expect } from '@playwright/test';
import { parseMarkdown, inlines, plainText } from '../src/ask/markdown';

export const FACTORIAL_ANSWER =
  'Here is how factorial(3) works: - **factorial(3)** calls factorial(2) and waits - **factorial(2)** calls factorial(1) and waits - **factorial(1)** returns 1, so the answers multiply back up: 2 * 1 = 2, then 3 * 2 = 6.';

test('the factorial answer from the screenshot becomes an intro and 3 separate bullets', () => {
  const b = parseMarkdown(FACTORIAL_ANSWER);
  expect(b.map((x) => x.kind)).toEqual(['p', 'ul']);
  const list = b[1] as { kind: 'ul'; items: { kind: string; text: string }[][] };
  expect(list.items).toHaveLength(3);
  expect(list.items[0]).toEqual([
    { kind: 'bold', text: 'factorial(3)' },
    { kind: 'text', text: ' calls factorial(2) and waits' },
  ]);
  // "n - 1" style maths inside an item is not split
  expect(list.items[2].map((x) => x.text).join('')).toBe('factorial(1) returns 1, so the answers multiply back up: 2 * 1 = 2, then 3 * 2 = 6.');
});

test('paragraphs, bullet and numbered lists, bold, inline code and fenced code', () => {
  const text = 'First paragraph with `x = 1` and **bold**.\n\nSecond paragraph.\n\n- one\n- two\n* three\n\n1. a\n2. b\n\n```python\nprint(1)\n```';
  expect(parseMarkdown(text)).toEqual([
    { kind: 'p', inlines: [{ kind: 'text', text: 'First paragraph with ' }, { kind: 'code', text: 'x = 1' }, { kind: 'text', text: ' and ' }, { kind: 'bold', text: 'bold' }, { kind: 'text', text: '.' }] },
    { kind: 'p', inlines: [{ kind: 'text', text: 'Second paragraph.' }] },
    { kind: 'ul', items: [[{ kind: 'text', text: 'one' }], [{ kind: 'text', text: 'two' }], [{ kind: 'text', text: 'three' }]] },
    { kind: 'ol', start: 1, items: [[{ kind: 'text', text: 'a' }], [{ kind: 'text', text: 'b' }]] },
    { kind: 'code', lang: 'python', code: 'print(1)' },
  ]);
  // "- item - item" on one bullet line, and "1. a 2. b 3. c" on one line
  expect(parseMarkdown('- Apples - Pears - Plums')).toEqual([{ kind: 'ul', items: [[{ kind: 'text', text: 'Apples' }], [{ kind: 'text', text: 'Pears' }], [{ kind: 'text', text: 'Plums' }]] }]);
  expect(parseMarkdown('Steps: 1. Read the input 2. Add the numbers 3. Print the sum')[1]).toMatchObject({ kind: 'ol', items: [[{ text: 'Read the input' }], [{ text: 'Add the numbers' }], [{ text: 'Print the sum' }]] });
  // plain maths stays a paragraph
  expect(parseMarkdown('n - 1 is smaller, so 5 - 3 - 1 is 1.')).toEqual([{ kind: 'p', inlines: [{ kind: 'text', text: 'n - 1 is smaller, so 5 - 3 - 1 is 1.' }] }]);
});

test('nothing unsafe survives: no HTML, no links, no images (text only)', () => {
  expect(inlines('Click [here](javascript:alert(1)) or <script>alert(1)</script> <img src=x onerror=alert(1)> ![x](http://evil/x.png)')).toEqual([{ kind: 'text', text: 'Click here or alert(1)  ' }]);
  expect(plainText('**Bold** and `code`\n\n- a\n- b')).toBe('Bold and code a; b');
});
