// defineCourse: a course's content and meta -> the one object the shared screens use (routes, quiz
// engine and lookups made for that course).
import { courseRoutes } from './route';
import { createQuiz } from './quiz';
import type { CourseContent, Module } from './types';

export function defineCourse(c: CourseContent) {
  const { meta } = c;
  return {
    ...c,
    routes: courseRoutes(meta.home),
    quiz: createQuiz({ modules: meta.modules, sessionKey: meta.sessionKey }),
    moduleBySlug: (slug: string) => meta.modules.find((m) => m.slug === slug),
    moduleByNumber: (n: number) => meta.modules.find((m) => m.n === n),
    stageOf: (m: Module) => meta.stages.find((s) => s.id === m.stage)!,
    lessonsFor: (slug: string) => c.lessons.find((m) => m.slug === slug),
    questionById: (id: string) => c.questions.find((q) => q.id === id),
    lessonCount: c.lessons.reduce((n, m) => n + m.lessons.length, 0),
    questionCount: c.questions.length,
  };
}

export type Course = ReturnType<typeof defineCourse>;
