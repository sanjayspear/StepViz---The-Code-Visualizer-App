// The written modules' lessons, by module slug. A module not listed here is still being written.
import type { ModuleLessons } from '../types';
import { FOUNDATIONS } from './m01-foundations';

export const LESSONS: ModuleLessons[] = [FOUNDATIONS];

export const lessonsFor = (slug: string): ModuleLessons | undefined => LESSONS.find((m) => m.slug === slug);

/** How many lessons are written (the landing page's stat). */
export const LESSON_COUNT = LESSONS.reduce((n, m) => n + m.lessons.length, 0);
