// Learn TypeScript addresses: the framework's routes (src/learn/framework/route.ts) at #/learn/typescript.
import { courseRoutes, hashParts, parseCourseRoute, type LearnRoute } from '../framework/route';
import { moduleBySlug } from './curriculum';

export type { LearnRoute } from '../framework/route';

export const LEARN_HOME = '#/learn/typescript';
export const { lessonHref, quizHref, INTERVIEW_HREF, RUN_HREF, RESULTS_HREF, newTestHref } = courseRoutes(LEARN_HOME);

/** null: not a Learn TypeScript address. Unknown parts fall back to the landing page. */
export function parseLearnHash(hash: string): LearnRoute | null {
  const parts = hashParts(hash);
  if (parts[0] !== 'learn' || parts[1] !== 'typescript') return null;
  return parseCourseRoute(parts.slice(2), (slug) => !!moduleBySlug(slug));
}
