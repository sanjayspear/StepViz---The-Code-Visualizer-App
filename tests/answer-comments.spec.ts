// Long comments in worked answers (owner, 2026-12-02): every comment is at most about 70 characters
// (longer ones are cut over comment lines of their own), and only comments move: each program,
// without its comments, is exactly what it was. (Its tests still pass: tests/practice-answers.spec.ts.)
import { test, expect } from '@playwright/test';
import { ANSWERS, answerCode } from '../src/practice/answers';
import { MAX_COMMENT, commentStarts, splitLongComments, withoutComments } from '../src/practice/answers/comments';
import type { CodeLanguage } from '../src/examples';

const LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java', 'cpp', 'c'];

test('the comment finder skips strings and block comments', () => {
  expect(commentStarts(`s = "a # b"  # real\nt = '#'`, 'python')).toEqual([13, -1]);
  expect(commentStarts(`const u = "http://x"; // real\n/* a // b */ x = 1;\nconst t = \`a\n// inside\`;`, 'javascript')).toEqual([22, -1, -1, -1]);
  expect(commentStarts(`char c = '/'; // c\nString s = "\\"//";`, 'java')).toEqual([14, -1]);
});

test('a long comment is cut over lines of its own at the same indent, above its code', () => {
  const long = 'n // 2 drops the remainder; doubling it gives n back only when nothing was dropped';
  expect(splitLongComments(`def f(n):\n    # ${long}\n    return n`, 'python')).toBe(
    'def f(n):\n    # n // 2 drops the remainder; doubling it gives n back only when nothing\n    # was dropped\n    return n',
  );
  expect(splitLongComments(`  x = 1; // ${long}`, 'javascript')).toBe(
    '  // n // 2 drops the remainder; doubling it gives n back only when nothing\n  // was dropped\n  x = 1;',
  );
  expect(splitLongComments('x = 1  # short', 'python')).toBe('x = 1  # short');
});

test('every worked answer: comments at most 70 characters, and the code without comments is unchanged', () => {
  let programs = 0;
  let split = 0;
  for (const q of ANSWERS) {
    for (const lang of LANGUAGES) {
      const raw = answerCode(q.id, lang, { splitComments: false });
      if (!raw) continue;
      programs++;
      const shown = answerCode(q.id, lang)!;
      if (shown !== raw) split++;
      expect(withoutComments(shown, lang), `Q${q.id} ${lang}`).toBe(withoutComments(raw, lang));
      const marker = lang === 'python' ? '#' : '//';
      const starts = commentStarts(shown, lang);
      shown.split('\n').forEach((line, i) => {
        if (starts[i] < 0) return;
        const text = line.slice(starts[i] + marker.length).trim();
        expect(text.length, `Q${q.id} ${lang} line ${i + 1}: ${text}`).toBeLessThanOrEqual(MAX_COMMENT);
      });
    }
  }
  expect(programs).toBeGreaterThan(1300);
  console.log(`${programs} answer programs, ${split} with a long comment split`);
});
