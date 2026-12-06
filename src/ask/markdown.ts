// Lightweight markdown for answers (owner, 2026-12-06): paragraphs, bullet and numbered lists, **bold**,
// `inline code` and fenced code blocks. Parsed into plain data and rendered as React elements, never as HTML:
// links keep only their text, images and HTML tags are dropped, nothing can run. A small model often crams a
// list into one line ("... works: - one - two - three"); such lines are split into list items.

export type Inline = { kind: 'text'; text: string } | { kind: 'bold'; text: string } | { kind: 'code'; text: string };

export type Block =
  | { kind: 'p'; inlines: Inline[] }
  | { kind: 'heading'; inlines: Inline[] }
  | { kind: 'ul'; items: Inline[][] }
  | { kind: 'ol'; start: number; items: Inline[][] }
  | { kind: 'code'; lang: string; code: string };

/** **bold**, `code`; links become their text, images and HTML tags go. */
export function inlines(text: string): Inline[] {
  const clean = text
    .replace(/!\[[^\]]*\]\((?:[^()]|\([^)]*\))*\)/g, '') // images
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, '$1') // links: the text only (an address may hold one ( ))
    .replace(/<\/?[a-z][^>]*>/gi, '') // HTML tags
    .replace(/__(.+?)__/g, '**$1**');
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let at = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(clean))) {
    if (m.index > at) out.push({ kind: 'text', text: clean.slice(at, m.index) });
    out.push(m[1] !== undefined ? { kind: 'bold', text: m[1] } : { kind: 'code', text: m[2] });
    at = m.index + m[0].length;
  }
  if (at < clean.length) out.push({ kind: 'text', text: clean.slice(at) });
  // a stray single * used for emphasis: drop the stars, keep the words
  return out.map((x) => (x.kind === 'text' ? { ...x, text: x.text.replace(/(^|\s)\*(\S[^*]*\S|\S)\*(?=\s|[.,;:!?]|$)/g, '$1$2') } : x)).filter((x) => x.text !== '');
}

/** Bullet items crammed into one line: " - Item - Item" (a dash between spaces, then a capital, ** or `). */
const INLINE_BULLET = /\s+[-*•]\s+(?=[A-Z"'(`]|\*\*)/;

/** "1. a 2. b 3. c" on one line: numbered items, in order. */
function inlineNumbered(text: string): { intro: string; items: string[] } | null {
  const parts = text.split(/\s+(?=\d{1,2}[.)]\s)/);
  if (parts.length < 3) return null;
  const items: string[] = [];
  let intro = '';
  let expect = 1;
  for (const p of parts) {
    const m = p.match(/^(\d{1,2})[.)]\s+([\s\S]*)$/);
    if (m && Number(m[1]) === expect) {
      items.push(m[2].trim());
      expect++;
    } else if (!items.length && !intro) intro = p.trim();
    else return null;
  }
  return items.length >= 2 ? { intro, items } : null;
}

function splitCrammed(text: string): { intro: string; items: string[] } | null {
  const startsList = /^[-*•]\s+/.test(text);
  const pieces = text.replace(/^[-*•]\s+/, '').split(INLINE_BULLET);
  if (startsList && pieces.length >= 1) return { intro: '', items: pieces.map((p) => p.trim()).filter(Boolean) };
  if (pieces.length >= 3) return { intro: pieces[0].trim(), items: pieces.slice(1).map((p) => p.trim()).filter(Boolean) };
  return null;
}

export function parseMarkdown(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.replace(/\r/g, '').split('\n');
  let para: string[] = [];
  let list: { kind: 'ul' | 'ol'; start: number; items: string[] } | null = null;
  const flushPara = () => {
    if (!para.length) return;
    const t = para.join(' ').replace(/\s+/g, ' ').trim();
    para = [];
    if (!t) return;
    const numbered = inlineNumbered(t);
    const crammed = numbered ? null : splitCrammed(t);
    if (numbered) {
      if (numbered.intro) blocks.push({ kind: 'p', inlines: inlines(numbered.intro) });
      blocks.push({ kind: 'ol', start: 1, items: numbered.items.map(inlines) });
    } else if (crammed && crammed.items.length >= 2) {
      if (crammed.intro) blocks.push({ kind: 'p', inlines: inlines(crammed.intro) });
      blocks.push({ kind: 'ul', items: crammed.items.map(inlines) });
    } else blocks.push({ kind: 'p', inlines: inlines(t) });
  };
  const flushList = () => {
    if (!list) return;
    // one bullet line holding several items: split it too
    const items = list.kind === 'ul' ? list.items.flatMap((it) => it.split(INLINE_BULLET).map((x) => x.trim()).filter(Boolean)) : list.items;
    blocks.push(list.kind === 'ul' ? { kind: 'ul', items: items.map(inlines) } : { kind: 'ol', start: list.start, items: items.map(inlines) });
    list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^\s*```\s*([\w+#.-]*)/);
    if (fence) {
      flushPara();
      flushList();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      blocks.push({ kind: 'code', lang: fence[1].toLowerCase(), code: code.join('\n').replace(/\s+$/, '') });
      continue;
    }
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const number = line.match(/^\s*(\d{1,3})[.)]\s+(.*)$/);
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
    if (bullet || number) {
      flushPara();
      const kind = bullet ? 'ul' : 'ol';
      if (list && list.kind !== kind) flushList();
      if (!list) list = { kind, start: number ? Number(number[1]) : 1, items: [] };
      list.items.push((bullet ? bullet[1] : number![2]).trim());
    } else if (heading) {
      flushPara();
      flushList();
      blocks.push({ kind: 'heading', inlines: inlines(heading[1].replace(/\s*#+\s*$/, '')) });
    } else if (!line.trim()) {
      flushPara();
      flushList();
    } else if (list && /^\s{2,}\S/.test(line)) {
      // a wrapped list item
      list.items[list.items.length - 1] += ` ${line.trim()}`;
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return blocks;
}

/** The answer as plain text (for the live region and the one-line summary). */
export function plainText(text: string): string {
  return parseMarkdown(text)
    .map((b) => (b.kind === 'code' ? b.code : b.kind === 'ul' || b.kind === 'ol' ? b.items.map((it) => it.map((x) => x.text).join('')).join('; ') : b.inlines.map((x) => x.text).join('')))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
