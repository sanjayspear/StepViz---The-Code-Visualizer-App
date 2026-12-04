// Course addresses (hash routes, so a refresh on GitHub Pages always works), the same for every course:
//   #/learn                               the Learn hub (all courses)
//   #/learn/<course>                      a course's landing page
//   #/learn/<course>/m/<slug>[/<lesson>]  a module's lesson (lesson 1 when left out)
//   #/learn/<course>/quiz/<slug>          a module's quiz
//   #/learn/<course>/interview            the Senior Interview Challenge
//   #/learn/<course>/interview/run        a question
//   #/learn/<course>/interview/results    results
//   #/learn/<course>/interview/new/<mode> start a mock, a practice test or one sample question

export type LearnRoute =
  | { screen: 'landing' }
  | { screen: 'lesson'; slug: string; lesson: number }
  | { screen: 'quiz'; slug: string }
  | { screen: 'interview' }
  | { screen: 'interview-run' }
  /** start a new test from a link (a test in progress is not replaced without asking) */
  | { screen: 'interview-new'; mode: 'mock' | 'practice' | 'sample' }
  | { screen: 'interview-results' };

export type TestMode = 'mock' | 'practice' | 'sample';

export interface CourseRoutes {
  home: string;
  lessonHref: (slug: string, lesson?: number) => string;
  quizHref: (slug: string) => string;
  INTERVIEW_HREF: string;
  RUN_HREF: string;
  RESULTS_HREF: string;
  newTestHref: (mode: TestMode) => string;
}

export const LEARN_HUB = '#/learn';

export function courseRoutes(home: string): CourseRoutes {
  const INTERVIEW_HREF = `${home}/interview`;
  return {
    home,
    lessonHref: (slug, lesson = 1) => `${home}/m/${slug}${lesson > 1 ? `/${lesson}` : ''}`,
    quizHref: (slug) => `${home}/quiz/${slug}`,
    INTERVIEW_HREF,
    RUN_HREF: `${INTERVIEW_HREF}/run`,
    RESULTS_HREF: `${INTERVIEW_HREF}/results`,
    newTestHref: (mode) => `${INTERVIEW_HREF}/new/${mode}`,
  };
}

/** The parts of a hash path: "#/learn/python/m/x?y" -> ["learn", "python", "m", "x"]. */
export const hashParts = (hash: string) => hash.replace(/^#/, '').split('?')[0].split('/').filter(Boolean);

/** A course's screen from the parts after "#/learn/<course>". Unknown parts fall back to the landing page. */
export function parseCourseRoute(rest: string[], hasModule: (slug: string) => boolean): LearnRoute {
  const [kind, a, b] = rest;
  if (kind === 'm' && a && hasModule(a)) {
    const lesson = b && /^\d+$/.test(b) ? Math.max(1, Number(b)) : 1;
    return { screen: 'lesson', slug: a, lesson };
  }
  if (kind === 'quiz' && a && hasModule(a)) return { screen: 'quiz', slug: a };
  if (kind === 'interview') {
    if (a === 'run') return { screen: 'interview-run' };
    if (a === 'results') return { screen: 'interview-results' };
    if (a === 'new' && (b === 'mock' || b === 'practice' || b === 'sample')) return { screen: 'interview-new', mode: b };
    return { screen: 'interview' };
  }
  return { screen: 'landing' };
}
