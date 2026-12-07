import { lazy, Suspense, useEffect, useState } from 'react';
import { DEFAULT_PROGRAMS, exampleForSource, sourceOf, titleForSource, type CodeLanguage } from './examples';
import { Home, type Language } from './screens/Home/Home';
import { StepScreen } from './screens/Step/StepScreen';
import { Practice } from './screens/Practice/Practice';
import { HowItWorks } from './screens/HowItWorks/HowItWorks';
import { parsePracticeHash, useHash } from './practice/route';
import { LOAD_FAILED_MESSAGE, MAX_LOAD_SECONDS, pythonRunner } from './runner/pythonRunner';
import { useRun } from './hooks/useRun';
import { parseLearnAddress } from './learn/courses';

import { checkSource, getTrace } from './trace/getTrace';
import type { Trace } from './trace/types';
import { SHARE_BROKEN_MESSAGE, openShare, parseShareHash, type SharedRun } from './share/shareLink';

// The Learn screens are a separate chunk, and each course's content another: Home downloads neither.
const Learn = lazy(() => import('./screens/Learn/Learn'));

const LANGUAGE_NAMES: Record<CodeLanguage, string> = { python: 'Python', javascript: 'JavaScript', typescript: 'TypeScript', java: 'Java', cpp: 'C++', c: 'C' };

/** Leaves a #/share address without adding a history entry (refreshing then shows Home). */
function clearShareHash() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Python: one line per input() call. The others: the whole text, read like Scanner / cin / scanf read it. */
function inputsFor(language: CodeLanguage, inputCalls: number, text: string): string[] {
  if (inputCalls === 0) return [];
  return language === 'python' ? text.split('\n') : [text];
}

export default function App() {
  // #/practice...: the Practice section. Anything else: the visualiser (its state is kept meanwhile).
  const hash = useHash();
  const practiceRoute = parsePracticeHash(hash);
  // #/learn: the Learn hub; #/learn/<course>/...: a course (own chunks, loaded when first opened).
  const learnRoute = parseLearnAddress(hash);
  // On every load (and refresh): the default program of the language (owner, 2026-12-07).
  const [code, setCode] = useState(DEFAULT_PROGRAMS.python);
  const [language, setLanguage] = useState<Language>('python');
  const [busy, setBusy] = useState(false);
  const [loadingPython, setLoadingPython] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trace, setTrace] = useState<Trace | null>(null);
  // What the step screen's Share link needs, and the step it opens at (a share link's step).
  const [shown, setShown] = useState<{ share: Omit<SharedRun, 'step'>; startIndex: number }>({
    share: { language: 'python', code: '', input: '' },
    startIndex: 0,
  });
  // input(): how many calls the checked code has, and the lines typed for them.
  const [inputCalls, setInputCalls] = useState<number | null>(null);
  const [inputText, setInputText] = useState('');
  // Run: the output-only runs from Home's editor.
  const runner = useRun();

  // Start loading Pyodide in the background once the page is idle, so the
  // first "Visualize my code" on pasted code is quick.
  useEffect(() => {
    const t = window.setTimeout(() => void pythonRunner.load().catch(() => {}), 1500);
    return () => window.clearTimeout(t);
  }, []);

  // Leaving the step screen with Back (the address changes) closes it.
  useEffect(() => setTrace(null), [hash]);

  // A share link (#/share?...): fill in Home with the program, run it again here and open it at
  // the step it was shared at. If it can't be run, Home shows why, with the code filled in.
  useEffect(() => {
    const route = parseShareHash(hash);
    if (!route) return;
    let cancelled = false;
    void (async () => {
      if (route === 'broken') {
        setError(SHARE_BROKEN_MESSAGE);
        clearShareHash();
        return;
      }
      let run: SharedRun;
      try {
        run = await openShare(route);
      } catch {
        if (cancelled) return;
        setError(SHARE_BROKEN_MESSAGE);
        clearShareHash();
        return;
      }
      if (cancelled) return;
      setLanguage(run.language);
      setCode(run.code);
      setInputText(run.input);
      setInputCalls(null);
      setError(null);
      setBusy(true);
      if (run.language === 'python' && !pythonRunner.isReady) setLoadingPython(true);
      try {
        const check = await checkSource(run.code, run.language);
        setLoadingPython(false);
        if (cancelled) return;
        if (!check.ok) {
          setError(check.message);
          return;
        }
        if (check.inputCalls > 0) setInputCalls(check.inputCalls);
        const outcome = await getTrace(run.code, inputsFor(run.language, check.inputCalls, run.input), run.language);
        if (cancelled) return;
        if (outcome.kind === 'error') {
          setError(outcome.message);
          return;
        }
        setShown({ share: { language: run.language, code: run.code, input: check.inputCalls > 0 ? run.input : '' }, startIndex: run.step - 1 });
        setTrace(outcome.trace);
      } catch {
        if (!cancelled) setError(`${LANGUAGE_NAMES[run.language]} could not start. Please reload the page and try again.`);
      } finally {
        setBusy(false);
        setLoadingPython(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hash]);

  /** Practice: visualise a Python answer (it is not stored anywhere). Gives back a message when it can't. */
  const visualizeAnswer = async (source: string, answerLanguage: CodeLanguage): Promise<string | null> => {
    try {
      const check = await checkSource(source, answerLanguage);
      if (!check.ok) return check.message;
      if (check.inputCalls > 0) return 'This answer reads input, so it can\'t be visualised here. Call your function with values instead.';
      const outcome = await getTrace(source, [], answerLanguage);
      if (outcome.kind === 'error') return outcome.message;
      setShown({ share: { language: answerLanguage, code: source, input: '' }, startIndex: 0 });
      setTrace(outcome.trace);
      return null;
    } catch {
      return answerLanguage === 'python' ? 'Python could not start. Please reload the page and try again.' : 'Your code could not be run. Please reload the page and try again.';
    }
  };

  const changeCode = (next: string) => {
    setCode(next);
    setError(null);
    setInputCalls(null);
    setInputText('');
  };

  const codeLanguage: CodeLanguage = language;

  // Switching language (owner, 2026-12-07): an unchanged example becomes the same example in the
  // new language (Factorial is the default program); otherwise 'program' loads the new language's
  // default and 'keep' leaves the student's code (Home asks which, src/screens/Home/Home.tsx).
  const changeLanguage = (next: Language, keep: 'program' | 'keep') => {
    setLanguage(next);
    setError(null);
    if (keep === 'keep') return;
    const example = exampleForSource(code);
    changeCode(example ? sourceOf(example, next) : DEFAULT_PROGRAMS[next]);
  };

  // Reset (the editor already put the default program in): nothing of the old code's run stays.
  const resetHome = () => {
    runner.clear();
    setError(null);
    setInputCalls(null);
    setInputText('');
  };

  // Open a file: its language when the extension names one, then its text.
  const openFile = (text: string, lang: Language | null) => {
    if (lang) setLanguage(lang);
    changeCode(text);
    runner.clear();
  };

  const visualize = async () => {
    setBusy(true);
    setError(null);
    if (codeLanguage === 'python' && !pythonRunner.isReady) setLoadingPython(true);
    try {
      const check = await checkSource(code, codeLanguage);
      setLoadingPython(false);
      if (!check.ok) {
        setError(check.message);
        return;
      }
      // The program reads input(): show the prompt box first, run on the next click.
      if (check.inputCalls > 0 && inputCalls === null) {
        setInputCalls(check.inputCalls);
        return;
      }
      const outcome = await getTrace(code, inputsFor(codeLanguage, check.inputCalls, inputText), codeLanguage);
      if (outcome.kind === 'error') {
        setError(outcome.message);
        return;
      }
      setShown({ share: { language: codeLanguage, code, input: check.inputCalls > 0 ? inputText : '' }, startIndex: 0 });
      setTrace(outcome.trace);
    } catch {
      setError(`${LANGUAGE_NAMES[codeLanguage]} could not start. Please reload the page and try again.`);
    } finally {
      setBusy(false);
      setLoadingPython(false);
    }
  };

  // Run (output only, owner 2026-12-02): the same check and input box as Visualize, then an untraced
  // run in the same worker (src/runner/execute.ts). Errors show in the Output panel, not on Home.
  const runProgram = async () => {
    const language = codeLanguage;
    const t = runner.begin(language);
    try {
      const check = await Promise.race([
        checkSource(code, language),
        new Promise<'slow'>((resolve) => window.setTimeout(() => resolve('slow'), MAX_LOAD_SECONDS * 1000)),
      ]);
      if (check === 'slow') {
        runner.show(t, language, { status: 'runtime-error', output: '', error: { line: null, message: LOAD_FAILED_MESSAGE } });
        return;
      }
      if (!check.ok) {
        runner.show(t, language, { status: 'syntax-error', output: '', error: { line: check.line, message: check.message } });
        return;
      }
      if (check.inputCalls > 0 && inputCalls === null) {
        setInputCalls(check.inputCalls);
        runner.needsInput(t, language);
        return;
      }
      runner.start(t, code, language, inputsFor(language, check.inputCalls, inputText));
    } catch {
      runner.show(t, language, { status: 'runtime-error', output: '', error: { line: null, message: `${LANGUAGE_NAMES[language]} could not start. Please reload the page and try again.` } });
    }
  };

  if (trace) {
    const newCode = () => {
      setTrace(null);
      if (parseShareHash(window.location.hash)) clearShareHash();
    };
    // Ask about this: a program the AI wrote (and StepViz ran) goes into Home's editor, ready to visualize
    const loadCode = (next: string, lang: Language) => {
      newCode();
      setLanguage(lang);
      changeCode(next);
    };
    return <StepScreen trace={trace} title={titleForSource(trace.source)} onNewCode={newCode} share={shown.share} startIndex={shown.startIndex} onLoadCode={loadCode} />;
  }

  if (practiceRoute) return <Practice route={practiceRoute} onVisualize={visualizeAnswer} />;

  if (learnRoute) {
    return (
      <Suspense fallback={<p className="learn-loading">Loading…</p>}>
        <Learn address={learnRoute} />
      </Suspense>
    );
  }

  if (hash.replace(/\?.*$/, '') === '#/how-it-works') return <HowItWorks />;

  return (
    <Home
      code={code}
      onCodeChange={changeCode}
      language={language}
      onLanguageChange={changeLanguage}
      onVisualize={visualize}
      onRun={() => void runProgram()}
      onStopRun={runner.stop}
      runView={runner.view}
      onClearRun={runner.clear}
      onReset={resetHome}
      onOpenFile={openFile}
      onLoadCode={(next, lang) => {
        setLanguage(lang);
        changeCode(next);
        runner.clear();
      }}
      busy={busy}
      loadingPython={loadingPython}
      error={error}
      inputCalls={inputCalls}
      inputText={inputText}
      onInputChange={setInputText}
    />
  );
}
