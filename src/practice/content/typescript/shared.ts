// TypeScript Practice content is the JavaScript content of the same question (the same tests, hints and
// "without X" rules, checked in tests/practice-ts.spec.ts against TypeScript reference solutions) with a
// TypeScript starter: the JavaScript starter with types, and a placeholder return where TypeScript needs
// one, so it type-checks and runs before the student has written anything.
import type { PracticeContent } from '../types';

export function fromJs(js: PracticeContent[], starters: Record<number, string>): PracticeContent[] {
  return js.map((c) => {
    const starter = starters[c.id];
    if (starter === undefined) throw new Error(`TypeScript starter for Q${c.id} is missing`);
    // A hint that names JavaScript is just as true of TypeScript (it runs as JavaScript).
    return { ...c, starter, hint: c.hint.replace(/\bJavaScript\b/g, 'TypeScript') };
  });
}
