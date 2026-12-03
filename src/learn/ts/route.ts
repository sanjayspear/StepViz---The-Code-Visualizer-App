// Learn TypeScript addresses (hash routes, so a refresh on GitHub Pages always works):
//   #/learn/typescript                       landing
//   #/learn/typescript/m/<slug>[/<lesson>]   a module's lesson (lesson 1 when left out)
//   #/learn/typescript/quiz/<slug>           a module's quiz
//   #/learn/typescript/interview             the Senior Interview Challenge
//   #/learn/typescript/interview/run         a question
//   #/learn/typescript/interview/results     results
import { moduleBySlug } from './curriculum';

export type LearnRoute =
  | { screen: 'landing' }
  | { screen: 'lesson'; slug: string; lesson: number }
  | { screen: 'quiz'; slug: string }
  | { screen: 'interview' }
  | { screen: 'interview-run' }
  | { screen: 'interview-results' };

export const LEARN_HOME = '#/learn/typescript';
export const lessonHref = (slug: string, lesson = 1) => `${LEARN_HOME}/m/${slug}${lesson > 1 ? `/${lesson}` : ''}`;
export const quizHref = (slug: string) => `${LEARN_HOME}/quiz/${slug}`;
export const INTERVIEW_HREF = `${LEARN_HOME}/interview`;

/** null: not a Learn TypeScript address. Unknown parts fall back to the landing page. */
export function parseLearnHash(hash: string): LearnRoute | null {
  const path = hash.replace(/^#/, '').split('?')[0];
  const parts = path.split('/').filter(Boolean);
  if (parts[0] !== 'learn' || parts[1] !== 'typescript') return null;
  const [, , kind, a, b] = parts;
  if (kind === 'm' && a && moduleBySlug(a)) {
    const lesson = b && /^\d+$/.test(b) ? Math.max(1, Number(b)) : 1;
    return { screen: 'lesson', slug: a, lesson };
  }
  if (kind === 'quiz' && a && moduleBySlug(a)) return { screen: 'quiz', slug: a };
  if (kind === 'interview') {
    if (a === 'run') return { screen: 'interview-run' };
    if (a === 'results') return { screen: 'interview-results' };
    return { screen: 'interview' };
  }
  return { screen: 'landing' };
}
