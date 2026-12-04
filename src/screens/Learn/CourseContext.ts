// The course on screen (TypeScript, Python...): every shared Learn screen reads it from here.
import { createContext, useContext } from 'react';
import type { Course } from '../../learn/framework/course';
import { useCourseProgress } from '../../learn/framework/progress';

export const CourseContext = createContext<Course | null>(null);

export function useCourse(): Course {
  const c = useContext(CourseContext);
  if (!c) throw new Error('useCourse outside a course');
  return c;
}

/** This course's progress (its own storage key). */
export const useProgress = () => useCourseProgress(useCourse().meta.progressKey);
