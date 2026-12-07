// The Run output panel (owner, 2026-12-02): directly under the code, labelled "Output", with Clear.
// What the program printed; an error in its own box marked with an icon and the word "Error" (not
// color alone), with the line and the plain-English sentence the visualiser uses. It is a code area,
// so it follows the light / dark code choice.
import { useEffect, useRef, useState } from 'react';
import { copyText } from '../code/files';
import type { RunView } from '../hooks/useRun';
import { MAX_SECONDS, pythonRunner } from '../runner/pythonRunner';
import { errorSentence, rawErrorText } from '../trace/explain';
import './RunOutput.css';

export const TIMEOUT_MESSAGE = `Stopped after ${MAX_SECONDS} seconds. Your program may be in an endless loop.`;
export const TOO_DEEP_MESSAGE = 'Stopped: a function kept calling itself too many times. Check that it has a case where it stops.';
export const EMPTY_MESSAGE = 'The program finished and printed nothing.';
export const LOADING_PYTHON = 'Loading Python… This happens once per visit; on a phone it can take up to a minute.';

/** Seconds since a run started (shown after a couple of seconds, so a slow phone never looks stuck). */
function useSeconds(active: boolean): number {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) return;
    setSeconds(0);
    const started = Date.now();
    const t = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return active ? seconds : 0;
}

function ErrorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 3 2 21h20L12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 10v5M12 18v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ErrorBox({ lines }: { lines: string[] }) {
  return (
    <div className="run-output__error" data-testid="run-error">
      <p className="run-output__error-title">
        <ErrorIcon /> Error
      </p>
      {lines.map((l, i) => (
        <p key={i} className={i === 0 ? 'run-output__error-text' : 'run-output__error-raw'}>
          {l}
        </p>
      ))}
    </div>
  );
}

export function RunOutput({ view, onClear, inputHint }: { view: RunView; onClear: () => void; inputHint?: string }) {
  const seconds = useSeconds(view.state === 'running');
  // Copy (owner, 2026-12-07): the text shown in the panel; "Copied ✓" on the button for 2 seconds.
  const bodyRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const copyOutput = async () => {
    const ok = await copyText(bodyRef.current?.innerText.trim() ?? '');
    setCopied(ok ? 'copied' : 'failed');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied('idle'), 2000);
  };
  let body: React.ReactNode;
  if (view.state === 'running') {
    // Python's first run waits for Pyodide (about 6 MB) to download and start: say so.
    const loading = view.language === 'python' && !pythonRunner.isReady;
    const counter = seconds >= 2 ? ` (${seconds} s)` : '';
    body = (
      <p className="run-output__note" data-testid="run-status">
        {loading ? LOADING_PYTHON : 'Running…'}
        {counter}
      </p>
    );
  } else if (view.state === 'needs-input') {
    body = <p className="run-output__note">{inputHint ?? 'Your program reads input: type it in the box, then press Run again.'}</p>;
  } else {
    const o = view.outcome;
    const printed = o.output !== '' ? <pre className="run-output__text" data-testid="run-text">{o.output.replace(/\n$/, '')}</pre> : null;
    let after: React.ReactNode = null;
    if (o.status === 'ok') after = printed ? null : <p className="run-output__note">{EMPTY_MESSAGE}</p>;
    else if (o.status === 'stopped') after = <p className="run-output__note">Stopped.</p>;
    else if (o.status === 'timeout') after = <ErrorBox lines={[TIMEOUT_MESSAGE]} />;
    else if (o.status === 'too-deep') after = <ErrorBox lines={[TOO_DEEP_MESSAGE]} />;
    else if (o.status === 'syntax-error') after = <ErrorBox lines={[o.error?.message ?? 'This code can\'t be read.']} />;
    else if (o.error) {
      const where = o.error.line ? `Line ${o.error.line}: ` : '';
      const lines = o.error.type ? [`${where}${errorSentence(o.error.type, view.language, o.error.message)}`, rawErrorText({ type: o.error.type, message: o.error.message })] : [`${where}${o.error.message}`];
      after = <ErrorBox lines={lines} />;
    }
    body = (
      <>
        {printed}
        {after}
      </>
    );
  }
  return (
    <section className="run-output code-area" aria-label="Output" data-testid="run-output">
      <div className="run-output__head">
        <h3 className="run-output__label">Output</h3>
        <span className="run-output__buttons">
          <button type="button" className="run-output__clear" aria-label={copied === 'idle' ? 'Copy output' : undefined} onClick={() => void copyOutput()}>
            {copied === 'copied' ? 'Copied ✓' : copied === 'failed' ? "Couldn't copy" : 'Copy'}
          </button>
          <button type="button" className="run-output__clear" onClick={onClear}>
            Clear
          </button>
        </span>
      </div>
      <span className="visually-hidden" role="status">
        {copied === 'copied' ? 'Output copied.' : ''}
      </span>
      <div className="run-output__body" aria-live="polite" ref={bodyRef}>
        {body}
      </div>
    </section>
  );
}
