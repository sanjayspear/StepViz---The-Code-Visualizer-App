// "Quiz mode: on" asks the student to predict each next step (the quiz, spec Phase 3). Off by
// default; the choice is remembered like Beginner mode (owner, 2026-12-02). Answers and scores
// are never stored.
import { useCallback, useState } from 'react';

const KEY = 'stepviz.quizMode';

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function useQuizMode() {
  const [on, setOn] = useState(read);
  const toggle = useCallback(() => {
    setOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(KEY, next ? 'on' : 'off');
      } catch {
        // Not saved; the setting still applies for this visit.
      }
      return next;
    });
  }, []);
  return [on, toggle] as const;
}
