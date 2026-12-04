// The courses (main bundle, small: names, modules and hub cards only) and the #/learn addresses. Each
// course's content is its own download (loadCourse), fetched only when that course is opened.
import { hashParts, parseCourseRoute, type LearnRoute } from './framework/route';
import type { CourseId, CourseMeta } from './framework/types';
import { TS_META } from './ts/meta';
import { PY_META } from './py/meta';

export const COURSE_METAS: CourseMeta[] = [TS_META, PY_META];
export const metaOf = (id: CourseId) => COURSE_METAS.find((c) => c.id === id)!;

export type LearnAddress = { hub: true } | { hub?: false; course: CourseId; route: LearnRoute };

/** null: not a Learn address. #/learn is the hub; #/learn/<course>/... a course's screen. */
export function parseLearnAddress(hash: string): LearnAddress | null {
  const parts = hashParts(hash);
  if (parts[0] !== 'learn') return null;
  const meta = COURSE_METAS.find((c) => c.id === parts[1]);
  if (!meta) return { hub: true };
  return { course: meta.id, route: parseCourseRoute(parts.slice(2), (slug) => meta.modules.some((m) => m.slug === slug)) };
}
