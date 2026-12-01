// Share links (spec section 8): the code, its input and the step are packed into the # part.
import { test, expect } from '@playwright/test';
import { pack, unpack, parseShareHash, shareHash, openShare } from '../src/share/shareLink';

test('pack / unpack: any text comes back the same; long code is compressed', async () => {
  for (const text of ['', 'x', 'print("héllo, 世界 👋")\n\ttabs\r\nand lines', 'for i in range(10):\n    print(i)\n'.repeat(60)]) {
    expect(await unpack(await pack(text))).toBe(text);
  }
  const long = 'total = total + i\n'.repeat(100);
  const packed = await pack(long);
  expect(packed[0]).toBe('z');
  expect(packed.length).toBeLessThan(long.length / 10);
  expect(packed).toMatch(/^[A-Za-z0-9_-]+$/); // safe in a link as it is
  expect((await pack('a'))[0]).toBe('u'); // tiny text: plain is shorter
});

test('a share hash carries the language, the step, the code and the input', async () => {
  const hash = await shareHash({ language: 'java', code: 'class Main {}', input: '5 7', step: 12 });
  expect(hash).toMatch(/^#\/share\?lang=java&step=12&code=[uz][A-Za-z0-9_-]+&input=[uz][A-Za-z0-9_-]+$/);
  const route = parseShareHash(hash);
  expect(route).not.toBe('broken');
  expect(await openShare(route as Exclude<typeof route, 'broken' | null>)).toEqual({ language: 'java', code: 'class Main {}', input: '5 7', step: 12 });
  // No input: no input part.
  expect(await shareHash({ language: 'python', code: 'x = 1', input: '', step: 1 })).not.toContain('input=');
});

test('other addresses are not share links; damaged ones are "broken"', async () => {
  expect(parseShareHash('')).toBeNull();
  expect(parseShareHash('#/practice/q/7')).toBeNull();
  expect(parseShareHash('#/share?lang=ruby&step=1&code=ux')).toBe('broken');
  expect(parseShareHash('#/share?lang=python&step=0&code=ux')).toBe('broken');
  expect(parseShareHash('#/share?lang=python&step=2')).toBe('broken');
  const cut = parseShareHash('#/share?lang=python&step=2&code=zq1Y');
  await expect(openShare(cut as Exclude<typeof cut, 'broken' | null>)).rejects.toThrow();
  await expect(unpack('u%%%')).rejects.toThrow();
});
