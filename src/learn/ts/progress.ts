// Learn TypeScript progress: the framework's storage (src/learn/framework/progress.ts) under its own key.
import { useCourseProgress } from '../framework/progress';

export { EMPTY_LEARN, MAX_HISTORY, parseLearn, type LearnProgress, type QuizRecord } from '../framework/progress';

export const LEARN_KEY = 'stepviz.learnts.v1';
export const useLearnProgress = () => useCourseProgress(LEARN_KEY);
