// The Learn courses' accessibility audit (owner, 2026-12-04), shared by the TypeScript and Python specs: text
// contrast against the real layered background (4.5:1, or 3:1 for large text), a name on every button, link
// and field, one h1, and 44 px touch targets on phones.
import { expect, type Page } from '@playwright/test';

/** Text whose contrast with its real background is too low (disabled controls are exempt, like WCAG). */
export async function contrastProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const parse = (c: string) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const [r, g, b, a = '1'] = m[1].split(/[ ,/]+/).filter(Boolean);
      return { r: +r, g: +g, b: +b, a: +a };
    };
    const lum = (c: { r: number; g: number; b: number }) =>
      [c.r, c.g, c.b]
        .map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        })
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const blend = (fg: { r: number; g: number; b: number; a: number }, bg: { r: number; g: number; b: number }) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
    });
    /** The colour behind an element: its own and its ancestors' backgrounds, layered. */
    const background = (el: Element) => {
      const layers: { r: number; g: number; b: number; a: number }[] = [];
      for (let e: Element | null = el; e; e = e.parentElement) {
        const c = parse(getComputedStyle(e).backgroundColor);
        if (c && c.a > 0) {
          layers.push(c);
          if (c.a >= 1) break;
        }
      }
      let bg = { r: 255, g: 255, b: 255 };
      for (const l of layers.reverse()) bg = blend(l, bg);
      return bg;
    };
    const out: string[] = [];
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim() !== '');
      if (!own) continue;
      const html = el as HTMLElement;
      if (html.closest('[aria-hidden="true"], .visually-hidden, :disabled, [disabled]')) continue;
      const r = html.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const st = getComputedStyle(html);
      if (st.visibility === 'hidden' || +st.opacity === 0) continue;
      const fg = parse(st.color);
      if (!fg) continue;
      const bg = background(html);
      const text = blend(fg, bg);
      const [a, b] = [lum(text), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const size = parseFloat(st.fontSize);
      const large = size >= 24 || (size >= 18.66 && +st.fontWeight >= 700);
      if (ratio < (large ? 3 : 4.5)) out.push(`${ratio.toFixed(2)} "${html.textContent!.trim().slice(0, 40)}" (${html.tagName.toLowerCase()}.${html.className})`);
    }
    return out;
  });
}

/** Buttons and links without a name, more than one h1, small touch targets on phones. */
export async function structureProblems(page: Page, phone: boolean): Promise<string[]> {
  return page.evaluate((phone) => {
    const out: string[] = [];
    const h1 = [...document.querySelectorAll('h1')].filter((h) => (h as HTMLElement).getBoundingClientRect().height > 0);
    if (h1.length !== 1) out.push(`${h1.length} h1 elements`);
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], input, select, summary')) {
      if (el.closest('[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      const name = el.getAttribute('aria-label') || el.textContent?.trim() || (el as HTMLInputElement).labels?.[0]?.textContent?.trim();
      if (!name && !(el instanceof HTMLInputElement && el.closest('label'))) out.push(`no name: ${el.outerHTML.slice(0, 80)}`);
      const radioInLabel = el instanceof HTMLInputElement && el.type === 'radio';
      const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline';
      if (phone && r.width > 0 && !radioInLabel && !inline && r.height < 44) out.push(`small target (${Math.round(r.height)} px): ${(name ?? '').slice(0, 30)}`);
    }
    return out;
  }, phone);
}

export async function audit(page: Page, where: string, phone: boolean) {
  expect.soft(await contrastProblems(page), `${where}: contrast`).toEqual([]);
  expect.soft(await structureProblems(page, phone), `${where}: structure`).toEqual([]);
}
