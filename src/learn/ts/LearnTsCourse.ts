// Learn TypeScript's content as one course object: its own download, loaded when the course is opened.
import { defineCourse } from '../framework/course';
import { TS_META } from './meta';
import { LANDING, LANDING_PREVIEW } from './landing';
import { LESSONS } from './lessons';
import { QUESTIONS } from './questions';

export const COURSE = defineCourse({
  meta: TS_META,
  landing: LANDING,
  preview: LANDING_PREVIEW,
  lessons: LESSONS,
  questions: QUESTIONS,
  boxKindLabel: { type: 'type', value: 'value', output: 'printed', 'type-arg': 'type at this call', param: 'parameter type here', note: '' },
  challengeIntro:
    'Scenario-based multiple choice questions for engineers with 8 to 10 years of experience: design trade-offs, code reading and debugging type errors. Every answer has a written explanation, and every one links back to the lesson that teaches it.',
});
