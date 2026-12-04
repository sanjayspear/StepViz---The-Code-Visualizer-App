// Learn Python's content as one course object: its own download, loaded when the course is opened.
import { defineCourse } from '../framework/course';
import { PY_META } from './meta';
import { PY_LANDING, PY_LANDING_PREVIEW } from './landing';
import { PY_LESSONS } from './lessons';
import TRACES from './lessons/traces.json' with { type: 'json' };
import { PY_QUESTIONS } from './questions';
import { toLessons } from './steps';
import type { RecordedTraces } from './types';

export const COURSE = defineCourse({
  meta: PY_META,
  landing: PY_LANDING,
  preview: PY_LANDING_PREVIEW,
  lessons: toLessons(PY_LESSONS, TRACES as unknown as RecordedTraces),
  questions: PY_QUESTIONS,
  boxKindLabel: { value: '', output: '' },
  challengeIntro:
    'Scenario-based multiple choice questions for engineers with 8 to 10 years of experience: output prediction, design trade-offs, debugging and performance. Every answer has a written explanation, and every one links back to the lesson that teaches it.',
});
