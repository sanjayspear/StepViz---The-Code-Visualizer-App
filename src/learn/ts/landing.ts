// Learn TypeScript's landing page words and its step card ("What you will see"). Content only: edit freely; the
// card's code and types are checked with the real TypeScript compiler (tests/learnts-content.spec.ts).

export const LANDING = {
  kicker: 'New track · TypeScript',
  title: 'Learn TypeScript the way it actually runs.',
  intro:
    'Twelve modules from your first type annotation to conditional types. Each idea comes with a plain-English reason, a real-life comparison, and code you can step through.',
  start: 'Start Module 1',
  interview: 'Take the senior interview test',
  pathTitle: 'Your learning path',
  pathIntro: 'Go in order, or jump to the stage you need.',
  challenge: {
    kicker: 'For 8 to 10 years of experience',
    title: 'Then prove it: the Senior Interview Challenge',
    text: 'Scenario-based multiple choice questions on design trade-offs, code reading and debugging type errors. Not trivia.',
    mock: 'Start mock test',
    sample: 'Try a sample question',
    note: 'Every answer has a written explanation, and every wrong answer links back to the lesson that teaches it.',
  },
};

/** A still picture of one step (the landing page is not a second editor). */
export const LANDING_PREVIEW = {
  title: 'Generics, step 4 of 5',
  code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);
n?.toFixed();`,
  /** the running line */
  line: 4,
  /** what the boxes show at that line: types the compiler works out, and the value passed in */
  boxes: [
    { name: 'T', value: 'number', kind: 'type-parameter' as const },
    { name: 'items', value: '[1, 2, 3]', kind: 'value' as const },
    { name: 'n', value: 'number | undefined', kind: 'type' as const, wide: true },
  ],
  why: [
    { text: 'the compiler sees ' },
    { code: 'number[]' },
    { text: ', so T becomes ' },
    { code: 'number' },
    { text: '. Think of a lunchbox: once you pack rice, you know rice comes out.' },
  ],
};
