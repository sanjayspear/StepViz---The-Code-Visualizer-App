// The "Install Ollama" popup (owner, 2026-12-06): on desktop, on every app load, until "Do not show again" is
// ticked and the popup closed. Not shown when Ollama already answers with a model, while the student has
// started typing, or on phones and tablets. Also opened from AI settings ("Show the Ollama setup guide again").
// A native modal <dialog>: focus moves in and back, Tab stays inside, Escape closes (like Close, honouring the
// checkbox); the OS tabs work with the arrow keys.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { aiClient } from '../ai/aiClient';
import { useAiSettings } from '../ai/settings';
import { browserOs, OS_LABEL, type CheckResult, type Os } from '../ai/setup';
import { dismissPrompt, notifyPromptChange, shouldOfferPrompt, useOpenRequests } from '../ai/startupPrompt';
import { Command, ResultBox } from '../screens/Step/AiGuide';
import '../screens/Step/AiPanel.css';
import './OllamaPrompt.css';

export const PROMPT_TITLE = 'Get smarter explanations with Ollama';
const TABS: Os[] = ['windows', 'macos', 'linux'];
const PULL = 'ollama pull llama3.2:3b';

/** The steps for one computer; `origin` is this site's address (window.location.origin). */
export function promptSteps(os: Os, origin: string): { text: string; commands: { command: string; label: string }[]; after?: string; link?: string }[] {
  if (os === 'windows')
    return [
      { text: 'Download and run the installer.', link: 'https://ollama.com/download/windows', commands: [] },
      { text: 'Open PowerShell and run:', commands: [{ command: PULL, label: 'Download the model' }] },
      { text: 'Allow this site: in PowerShell run', commands: [{ command: `setx OLLAMA_ORIGINS "${origin}"`, label: 'Allow this site' }], after: 'Then quit Ollama from the system tray and open it again.' },
      { text: 'Click "Test connection".', commands: [] },
    ];
  if (os === 'macos')
    return [
      { text: 'Download Ollama, open it, and move Ollama to Applications.', link: 'https://ollama.com/download/mac', commands: [] },
      { text: 'Open Terminal and run:', commands: [{ command: PULL, label: 'Download the model' }] },
      { text: 'Allow this site: in Terminal run', commands: [{ command: `launchctl setenv OLLAMA_ORIGINS "${origin}"`, label: 'Allow this site' }], after: 'Then quit Ollama from the menu bar and open it again.' },
      { text: 'Click "Test connection".', commands: [] },
    ];
  return [
    { text: 'Run:', commands: [{ command: 'curl -fsSL https://ollama.com/install.sh | sh', label: 'Install Ollama' }] },
    { text: 'Run:', commands: [{ command: PULL, label: 'Download the model' }] },
    {
      text: 'Allow this site: run',
      commands: [
        { command: 'sudo systemctl edit ollama', label: 'Edit the Ollama service' },
        { command: `[Service]\nEnvironment="OLLAMA_ORIGINS=${origin}"`, label: 'Lines to add under [Service]' },
        { command: 'sudo systemctl restart ollama', label: 'Restart Ollama' },
      ],
      after: 'Add the second block under [Service] in the editor that opens, save, then restart Ollama with the last command.',
    },
    { text: 'Click "Test connection".', commands: [] },
  ];
}

/** One offer per page load (React's development double-run of effects shares it). */
let offer: Promise<boolean> | null = null;
let typed = false;
function startOffer(): Promise<boolean> {
  if (offer) return offer;
  // typing in the editor or any field before the popup appears means: not now
  document.addEventListener(
    'keydown',
    (e) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.closest('.cm-content'))) typed = true;
    },
    true,
  );
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }));
  offer = loaded.then(() => shouldOfferPrompt()).then((yes) => yes && !typed && !document.querySelector('.step-screen'));
  return offer;
}

export function OllamaPrompt() {
  const settings = useAiSettings();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const origin = window.location.origin;
  const [open, setOpen] = useState(false);
  const [mine] = useState<Os>(() => browserOs());
  const [os, setOs] = useState<Os>(mine);
  const [dontShow, setDontShow] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  const requests = useOpenRequests();
  const announce = (text: string) => {
    setMessage('');
    window.setTimeout(() => setMessage(text), 50);
  };

  // Once per page load: after the page has loaded, check Ollama (2 s at most, in the background); offer the popup
  // unless the student has started typing (or a program is already showing) by then.
  useEffect(() => {
    let live = true;
    void startOffer().then((yes) => {
      if (live && yes) setOpen(true);
    });
    return () => {
      live = false;
    };
  }, []);

  // AI settings: "Show the Ollama setup guide again"
  useEffect(() => {
    if (requests > 0) setOpen(true);
  }, [requests]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      setResult(null);
      setDontShow(false);
      d.showModal();
      d.querySelector<HTMLElement>('h2')?.focus();
    } else if (!open && d.open) d.close();
  }, [open]);

  /** Close or "Set up later" (and Escape): the checkbox decides whether it comes back next time (saved at once). */
  const remember = () => {
    if (!dontShow) return;
    dismissPrompt();
    notifyPromptChange();
  };
  const close = () => {
    remember();
    ref.current?.close();
  };
  const onDialogClose = () => {
    setOpen(false);
    const back = opener.current;
    opener.current = null;
    window.setTimeout(() => {
      if (back && document.contains(back) && back !== document.body) back.focus();
    }, 0);
  };

  const test = async () => {
    setChecking(true);
    const r = await aiClient.check();
    setResult(r);
    setChecking(false);
    announce(r.kind === 'connected' ? 'Connected. All set.' : r.kind === 'no-model' ? 'Model not downloaded' : r.kind === 'blocked' ? 'Blocked by browser settings' : 'Ollama not running');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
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

  const steps = promptSteps(os, origin);

  return (
    <dialog ref={ref} className="ai-guide ollama-prompt" aria-labelledby={titleId} aria-modal="true" onClose={onDialogClose} onCancel={remember} onKeyDown={onKeyDown}>
      <h2 id={titleId} className="ai-guide__title" tabIndex={-1}>
        {PROMPT_TITLE}
      </h2>
      <p className="ai-guide__intro">
        Optional, free and open source. Ollama runs on your computer, so your code never leaves it. StepViz works without it: this adds AI
        explanations and answers.
      </p>

      <div className="ai-os" role="tablist" aria-label="Your computer">
        {TABS.map((o, k) => (
          <button
            key={o}
            type="button"
            role="tab"
            id={`ollama-os-${o}`}
            aria-selected={os === o}
            aria-controls="ollama-os-panel"
            tabIndex={os === o ? 0 : -1}
            className="ai-os__tab"
            onClick={() => setOs(o)}
            onKeyDown={(e) => {
              const to = e.key === 'ArrowRight' ? TABS[(k + 1) % 3] : e.key === 'ArrowLeft' ? TABS[(k + 2) % 3] : e.key === 'Home' ? TABS[0] : e.key === 'End' ? TABS[2] : null;
              if (to) {
                e.preventDefault();
                setOs(to);
                document.getElementById(`ollama-os-${to}`)?.focus();
              }
            }}
          >
            {OS_LABEL[o]}
            {o === mine && <span className="visually-hidden"> (this computer)</span>}
          </button>
        ))}
      </div>

      <div id="ollama-os-panel" role="tabpanel" aria-labelledby={`ollama-os-${os}`}>
        <ol className="ollama-prompt__steps">
          {steps.map((s, i) => (
            <li key={`${os}-${i}`}>
              <p>
                {s.text}
                {s.link && (
                  <>
                    {' '}
                    <a href={s.link} target="_blank" rel="noreferrer">
                      {s.link}
                    </a>
                  </>
                )}
              </p>
              {s.commands.map((c) => (
                <Command key={c.command} command={c.command} label={c.label} announce={announce} />
              ))}
              {s.after && <p className="ollama-prompt__after">{s.after}</p>}
              {i === 3 && (
                <>
                  <button type="button" className="ai-btn ai-btn--primary" onClick={() => void test()} disabled={checking}>
                    {checking ? 'Testing…' : 'Test connection'}
                  </button>
                  {result && (
                    <div className="ollama-prompt__result">
                      {result.kind === 'connected' && <p className="ollama-prompt__all-set">All set</p>}
                      <ResultBox result={result} model={settings.model} hasOrigins={false} goTo={() => {}} announce={announce} />
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
        <p className="ollama-prompt__note">
          Step 3 is only needed on the online site: on your own computer (localhost) Ollama allows StepViz already. This site's address is{' '}
          {origin}. Safari may block connections to your computer: if it does, use Chrome or Edge.
        </p>
      </div>

      <div className="ollama-prompt__foot">
        <label className="ollama-prompt__check">
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          <span>Do not show again</span>
        </label>
        <span className="ai-guide__spacer" />
        <button type="button" className="ai-btn" onClick={close}>
          Set up later
        </button>
        <button type="button" className="ai-btn ai-btn--primary" onClick={close}>
          Close
        </button>
      </div>
      <p className="visually-hidden" role="status">
        {message}
      </p>
    </dialog>
  );
}
