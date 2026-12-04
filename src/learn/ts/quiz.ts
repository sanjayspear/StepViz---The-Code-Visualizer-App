// The quiz engine (src/learn/framework/quiz.ts) for Learn TypeScript's modules and storage key.
import { createQuiz } from '../framework/quiz';
import { MODULES } from './curriculum';

export * from '../framework/quiz';

export const { SESSION_KEY, drawMock, verdict, loadSession, saveSession } = createQuiz({ modules: MODULES, sessionKey: 'stepviz.learnts.session.v1' });
