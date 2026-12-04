// Learn Python's landing page words and its step card (docs/new-mockups/py-2-landing.png). Content only:
// edit freely. The card's values are checked with real Python (tests/learnpy-content.spec.ts): the
// program below runs until the card's line is about to run, and each box must show what is there.
import type { LandingCopy, LandingPreview } from '../framework/types';

export const PY_LANDING: LandingCopy = {
  kicker: 'New track · Python',
  title: 'Learn Python the way it actually runs.',
  intro:
    'Twelve modules from your first print statement to async code and interpreter internals. Each idea comes with a plain-English reason, a real-life comparison, and code that really runs, one step at a time.',
  start: 'Start Module 1',
  interview: 'Take the senior interview test',
  pathTitle: 'Your learning path',
  pathIntro: 'Go in order, or jump to the stage you need.',
  challenge: {
    kicker: 'For 8 to 10 years of experience',
    title: 'Then prove it: the Senior Interview Challenge',
    text: 'Scenario-based multiple choice questions on design trade-offs, output prediction and debugging. Not trivia.',
    mock: 'Start mock test',
    sample: 'Try a sample question',
    note: 'Every answer has a written explanation, and every wrong answer links back to the lesson that teaches it.',
  },
};

/** The whole program behind the card; the card shows its first lines. */
export const PY_PREVIEW_PROGRAM = `def log_calls(fn):
    def wrapper(*args):
        print('calling', fn.__name__)
        return fn(*args)
    return wrapper

@log_calls
def add(a, b):
    return a + b

add(2, 3)`;

/** A still picture of one step (the landing page is not a second editor). */
export const PY_LANDING_PREVIEW: LandingPreview = {
  title: 'Decorators, step 4 of 5',
  code: PY_PREVIEW_PROGRAM.split('\n').slice(0, 5).join('\n'),
  /** the running line: about to run, so the boxes show what is there before it runs */
  line: 4,
  boxes: [
    { name: 'fn', value: 'add', kind: 'value' },
    { name: 'args', value: '(2, 3)', kind: 'value' },
    { name: 'output', value: 'calling add', kind: 'output', wide: true },
  ],
  why: [
    { code: 'wrapper' },
    { text: ' runs first, prints, then hands the call to the original function. Think of gift wrapping: same gift, extra ribbon.' },
  ],
};
