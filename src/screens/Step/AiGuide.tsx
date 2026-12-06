// The first-run Ollama setup guide (owner, 2026-12-06): four steps with a progress indicator, the student's own
// computer first (macOS, Windows, Linux tabs), copy buttons that say "Copied" to screen readers, a model choice
// that updates the commands, and a connection check that repeats every 3 seconds while the guide is open.
// A native modal <dialog>: the page behind is inert, Tab stays inside, Escape closes it, and focus returns to
// the button that opened it.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { aiClient } from '../../ai/aiClient';
import { AI_MODELS, AI_RECHECK_MS } from '../../ai/config';
import { setAiSettings, useAiSettings } from '../../ai/settings';
import {
  browserOs,
  DOWNLOAD_URL,
  isLocalOrigin,
  LINUX_INSTALL,
  originCommands,
  OS_LABEL,
  osOrder,
  pullCommand,
  type CheckResult,
  type Os,
} from '../../ai/setup';

type StepId = 'install' | 'model' | 'origins' | 'check';
const STEP_TITLE: Record<StepId, string> = {
  install: 'Install Ollama',
  model: 'Download a model',
  origins: 'Allow StepViz to talk to Ollama',
  check: 'Check the connection',
};

/** A command with a copy button; copying is announced through the guide's status line. */
export function Command({ command, label, announce }: { command: string; label: string; announce: (text: string) => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      announce('Copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      announce('Copying is blocked here: select the command and copy it by hand.');
    }
  };
  return (
    <div className="ai-command">
      <pre className="ai-command__text" tabIndex={0} aria-label={label}>
        <code>{command}</code>
      </pre>
      <button type="button" className="ai-btn ai-btn--small" onClick={() => void copy()} aria-label={`Copy: ${label}`}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/** What the last check found, in plain words (also used by the startup popup, src/components/OllamaPrompt.tsx). */
export function ResultBox({ result, model, hasOrigins, goTo, announce }: { result: CheckResult | null; model: string; hasOrigins: boolean; goTo: (s: StepId) => void; announce: (t: string) => void }) {
  if (!result) return <p className="ai-result">Not checked yet.</p>;
  switch (result.kind) {
    case 'connected':
      return (
        <div className="ai-result ai-result--ok">
          <p className="ai-result__title">Connected</p>
          <p>AI explanations are on. Models on this computer: {result.models.join(', ')}.</p>
        </div>
      );
    case 'no-model':
      return (
        <div className="ai-result ai-result--warn">
          <p className="ai-result__title">Model not downloaded</p>
          <p>Ollama is running, but {model} is not on this computer yet{result.models.length ? ` (it has ${result.models.join(', ')})` : ''}. Run:</p>
          <Command command={pullCommand(model)} label={`Download ${model}`} announce={announce} />
        </div>
      );
    case 'blocked':
      return (
        <div className="ai-result ai-result--warn">
          <p className="ai-result__title">Blocked by browser settings</p>
          <p>Ollama is running, but it does not allow this site yet{hasOrigins ? ', or your browser is keeping the site from reaching it' : ''}.</p>
          {hasOrigins && (
            <button type="button" className="ai-btn ai-btn--small" onClick={() => goTo('origins')}>
              Go to step 3
            </button>
          )}
        </div>
      );
    case 'not-running':
      return (
        <div className="ai-result ai-result--warn">
          <p className="ai-result__title">Not running</p>
          <p>
            Ollama did not answer. Open the Ollama app (on Linux: <code>ollama serve</code>). If it is already running, your browser may
            be keeping this site from reaching your computer: if it asks to let the site use devices on your local network, choose
            Allow.
          </p>
        </div>
      );
  }
}

export function AiGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useAiSettings();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const origin = window.location.origin;
  const steps: StepId[] = isLocalOrigin(origin) ? ['install', 'model', 'check'] : ['install', 'model', 'origins', 'check'];
  const [mine] = useState<Os>(() => browserOs());
  const [os, setOs] = useState<Os>(mine);
  const [at, setAt] = useState<StepId>('install');
  const [done, setDone] = useState<Partial<Record<StepId, boolean>>>({});
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  const announce = (text: string) => {
    setMessage('');
    window.setTimeout(() => setMessage(text), 50);
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      d.showModal();
      d.querySelector<HTMLElement>('h2')?.focus();
    } else if (!open && d.open) d.close();
  }, [open]);

  // Check now, then every 3 seconds while the guide is open.
  useEffect(() => {
    if (!open) return;
    let live = true;
    const run = async () => {
      const r = await aiClient.check();
      if (live) setResult(r);
    };
    void run();
    const timer = window.setInterval(() => void run(), AI_RECHECK_MS);
    return () => {
      live = false;
      window.clearInterval(timer);
    };
  }, [open, settings.model]);

  const test = async () => {
    setChecking(true);
    const r = await aiClient.check();
    setResult(r);
    setChecking(false);
    announce(r.kind === 'connected' ? 'Connected' : r.kind === 'no-model' ? 'Model not downloaded' : r.kind === 'blocked' ? 'Blocked by browser settings' : 'Not running');
  };

  const onDialogClose = () => {
    onClose();
    const back = opener.current;
    opener.current = null;
    window.setTimeout(() => {
      if (back && document.contains(back)) back.focus();
      else document.querySelector<HTMLElement>('h1')?.focus();
    }, 0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, [tabindex="0"]')];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const index = steps.indexOf(at);
  const goTo = (s: StepId) => setAt(steps.includes(s) ? s : 'check');
  const model = settings.model;
  const step3 = originCommands(os, origin);
  const osTabs = (
    <div className="ai-os" role="tablist" aria-label="Your computer">
      {osOrder(mine).map((o) => (
        <button
          key={o}
          type="button"
          role="tab"
          id={`ai-os-${o}`}
          aria-selected={os === o}
          tabIndex={os === o ? 0 : -1}
          className="ai-os__tab"
          onClick={() => setOs(o)}
          onKeyDown={(e) => {
            const order = osOrder(mine);
            const k = order.indexOf(o);
            const to = e.key === 'ArrowRight' ? order[(k + 1) % 3] : e.key === 'ArrowLeft' ? order[(k + 2) % 3] : null;
            if (to) {
              e.preventDefault();
              setOs(to);
              document.getElementById(`ai-os-${to}`)?.focus();
            }
          }}
        >
          {OS_LABEL[o]}
          {o === mine && <span className="visually-hidden"> (this computer)</span>}
        </button>
      ))}
    </div>
  );

  return (
    <dialog ref={ref} className="ai-guide" aria-labelledby={titleId} onClose={onDialogClose} onKeyDown={onKeyDown}>
      <div className="ai-guide__head">
        <h2 id={titleId} className="ai-guide__title" tabIndex={-1}>
          Set up AI explanations with Ollama
        </h2>
        <button type="button" className="ai-btn ai-btn--small" aria-label="Close the setup guide" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
      <p className="ai-guide__intro">Optional, free and open source. Your code never leaves your computer.</p>

      <p className="ai-guide__progress-text">
        Step {index + 1} of {steps.length}: {STEP_TITLE[at]}
      </p>
      <div className="ai-guide__bar" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1}>
        <div className="ai-guide__fill" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
      </div>
      <ol className="ai-guide__steps" aria-label="Setup steps">
        {steps.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              className="ai-guide__step-link"
              aria-current={s === at ? 'step' : undefined}
              aria-label={`${i + 1}. ${STEP_TITLE[s]}${done[s] ? ' (done)' : ''}`}
              onClick={() => setAt(s)}
            >
              {done[s] ? '✓' : i + 1} {STEP_TITLE[s]}
            </button>
          </li>
        ))}
      </ol>

      <section className="ai-guide__step" aria-labelledby="ai-step-title">
        <h3 id="ai-step-title" className="ai-guide__step-title">
          {index + 1}. {STEP_TITLE[at]}
        </h3>
        {(at === 'install' || at === 'origins') && osTabs}

        {at === 'install' &&
          (os === 'linux' ? (
            <>
              <p>In a terminal, run:</p>
              <Command command={LINUX_INSTALL} label="Install Ollama on Linux" announce={announce} />
            </>
          ) : (
            <>
              <p>Download Ollama for {OS_LABEL[os]}, install it, and open it once.</p>
              <a className="ai-btn ai-btn--primary" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
                Download Ollama<span className="visually-hidden"> (opens ollama.com in a new tab)</span>
              </a>
            </>
          ))}

        {at === 'model' && (
          <>
            <fieldset className="ai-models">
              <legend>Choose a model</legend>
              {AI_MODELS.map((m) => (
                <label key={m.id} className="ai-models__option">
                  <input
                    type="radio"
                    name="ai-model"
                    value={m.id}
                    checked={model === m.id}
                    onChange={() => {
                      setAiSettings({ model: m.id });
                      aiClient.modelChanged();
                    }}
                  />
                  <span>
                    <strong>{m.label}</strong> <code>{m.id}</code>
                    <span className="ai-models__note">{m.note}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <p>In a terminal, run (use Wi-Fi: it is a large download):</p>
            <Command command={pullCommand(model)} label={`Download ${model}`} announce={announce} />
          </>
        )}

        {at === 'origins' && (
          <>
            <p>Ollama only answers websites you allow. This command allows this site ({origin}):</p>
            <Command command={step3.command} label={`Allow this site on ${OS_LABEL[os]}`} announce={announce} />
            <p>{step3.after}</p>
          </>
        )}

        {at === 'check' && (
          <>
            <p>We check again every 3 seconds while this guide is open, or test now:</p>
            <button type="button" className="ai-btn ai-btn--primary" onClick={() => void test()} disabled={checking}>
              {checking ? 'Testing…' : 'Test connection'}
            </button>
            <ResultBox result={result} model={model} hasOrigins={steps.includes('origins')} goTo={goTo} announce={announce} />
          </>
        )}

        <div className="ai-guide__nav">
          <button type="button" className="ai-btn" aria-pressed={!!done[at]} aria-label={`Done: ${STEP_TITLE[at]}`} onClick={() => setDone((d) => ({ ...d, [at]: !d[at] }))}>
            {done[at] ? '✓ Done' : 'Done'}
          </button>
          <span className="ai-guide__spacer" />
          {index > 0 && (
            <button type="button" className="ai-btn" onClick={() => setAt(steps[index - 1])}>
              Back
            </button>
          )}
          {index < steps.length - 1 && (
            <button type="button" className="ai-btn ai-btn--primary" onClick={() => setAt(steps[index + 1])}>
              Next step
            </button>
          )}
        </div>
      </section>

      {/* the automatic check, visible from every step (announced only when the result changes) */}
      <p className="ai-guide__live" role="status" aria-live="polite">
        {result?.kind === 'connected' ? 'Connected: AI explanations are on.' : result ? `Checking every 3 seconds: ${result.kind === 'no-model' ? 'model not downloaded' : result.kind === 'blocked' ? 'blocked by browser settings' : 'Ollama not running'}.` : 'Checking…'}
      </p>
      <p className="visually-hidden" role="status" aria-live="assertive">
        {message}
      </p>
    </dialog>
  );
}
