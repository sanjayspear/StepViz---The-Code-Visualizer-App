// AI explanations under the explanation card (desktop and laptop screens, live traces only). Opt-in (owner,
// 2026-12-06): the built-in explanations stay the default. "Explain with AI" (or "Set up AI") looks for Ollama
// on this computer; found, AI explanations turn on; not found, a setup card offers the guide or "Not now",
// which is remembered so the card never comes back by itself (the small "Set up AI" link stays).
import { useEffect, useState, useSyncExternalStore } from 'react';
import { aiClient, type AiExplanation } from '../../ai/aiClient';
import { setAiSettings, useAiSettings } from '../../ai/settings';
import { AiGuide } from './AiGuide';
import { AiSettingsDialog } from './AiSettings';
import './AiPanel.css';

export const AI_UNAVAILABLE = "AI explanation isn't available right now.";
export const AI_BUTTON = 'Explain with AI';
export const AI_PHONE_NOTE = 'AI explanations need Ollama on a computer. Open StepViz on a desktop or laptop to set it up.';
export const AI_CARD_TITLE = 'Get smarter explanations with Ollama (free, runs on your computer)';

export function useAi() {
  useSyncExternalStore(aiClient.subscribe, aiClient.getVersion);
  return aiClient;
}

/** `eligible`: this step may get an AI explanation (live trace, not a crash step). */
export function AiPanel(props: { eligible: boolean; explanation: AiExplanation | undefined; facts: string | null }) {
  const [guide, setGuide] = useState(false);
  // The guide keeps one place in the tree, so it stays open while the panel above it changes (e.g. on connecting).
  return (
    <>
      <AiPanelBody {...props} openGuide={() => setGuide(true)} />
      <AiGuide open={guide} onClose={() => setGuide(false)} />
    </>
  );
}

function AiPanelBody({ eligible, explanation, facts, openGuide }: { eligible: boolean; explanation: AiExplanation | undefined; facts: string | null; openGuide: () => void }) {
  const ai = useAi();
  const settings = useAiSettings();
  const status = ai.status;
  const [offer, setOffer] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [justConnected, setJustConnected] = useState(false);

  // AI was turned on in an earlier visit: look for Ollama again (the student opted in).
  useEffect(() => {
    if (settings.enabled && ai.status.kind === 'off') void ai.check();
  }, [settings.enabled, ai]);

  /** "Explain with AI" / "Set up AI": connected skips everything; otherwise the card, or the guide. */
  const start = async (withGuide: boolean) => {
    const r = await ai.check();
    if (r.kind === 'connected') {
      setJustConnected(true);
      setOffer(false);
    } else if (withGuide) openGuide();
    else if (!settings.dismissed) setOffer(true);
  };

  const setupLink = (
    <button type="button" className="ai-link" onClick={() => void start(true)}>
      Set up AI
    </button>
  );

  // ---- on: explanations for the step being viewed ----
  if (settings.enabled && status.kind === 'ready') {
    return (
      <section className="ai-panel" aria-label="AI explanations">
        {justConnected && (
          <p className="ai-panel__connected" role="status">
            Connected to Ollama. AI explanations are on.
          </p>
        )}
        {eligible && (!explanation || explanation.state === 'pending') && (
          <p className="ai-panel__message" role="status">
            {settings.model} is writing an explanation…
          </p>
        )}
        {eligible && explanation?.state === 'failed' && (
          <p className="ai-panel__message" role="status">
            {AI_UNAVAILABLE}
          </p>
        )}
        {eligible && facts && (
          <details className="ai-facts">
            <summary className="ai-link">Show facts</summary>
            <p className="ai-facts__note">
              {explanation?.state === 'done'
                ? 'The AI was given only these facts from the run, and its explanation was checked against them.'
                : 'The facts of this step, from the run. The built-in explanation is shown because the AI explanation did not pass the check.'}
            </p>
            <pre className="ai-facts__text" tabIndex={0} aria-label="Facts of this step">
              {facts}
            </pre>
          </details>
        )}
        <p className="ai-panel__footer">
          AI explanations: on ({settings.model}), checked against the trace before they are shown.{' '}
          <button type="button" className="ai-link" onClick={() => setSettingsOpen(true)}>
            AI settings
          </button>{' '}
          <button type="button" className="ai-link" onClick={() => ai.turnOff()}>
            Turn off
          </button>
        </p>
        <AiSettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </section>
    );
  }

  // ---- on, but Ollama is not answering this time ----
  if (settings.enabled && status.kind !== 'ready') {
    return (
      <section className="ai-panel" aria-label="AI explanations">
        <p className="ai-panel__message" role="status">
          {status.kind === 'missing' ? 'AI explanations are on, but Ollama is not answering. The built-in explanations are shown.' : 'Looking for Ollama on this computer…'}
        </p>
        <p className="ai-panel__footer">
          {setupLink}{' '}
          <button type="button" className="ai-link" onClick={() => ai.turnOff()}>
            Turn off
          </button>
        </p>
      </section>
    );
  }

  // ---- off ----
  if (offer && !settings.dismissed) {
    return (
      <section className="ai-panel ai-card" aria-labelledby="ai-card-title">
        <h2 id="ai-card-title" className="ai-card__title">
          {AI_CARD_TITLE}
        </h2>
        <p className="ai-card__text">
          It is optional, free and open source, and your code never leaves your computer. We could not find Ollama on this
          computer yet: setting it up takes a few minutes.
        </p>
        <div className="ai-card__actions">
          <button type="button" className="ai-btn ai-btn--primary" onClick={openGuide}>
            Show me how
          </button>
          <button
            type="button"
            className="ai-btn"
            onClick={() => {
              setAiSettings({ dismissed: true });
              setOffer(false);
            }}
          >
            Not now, use basic explanations
          </button>
        </div>
      </section>
    );
  }

  if (settings.dismissed) {
    return (
      <section className="ai-panel ai-panel--quiet" aria-label="AI explanations">
        <p className="ai-panel__footer">{setupLink}</p>
      </section>
    );
  }

  return (
    <section className="ai-panel" aria-label="AI explanations">
      <div className="ai-panel__actions">
        <button type="button" className="ai-btn" onClick={() => void start(false)} disabled={status.kind === 'checking'}>
          {AI_BUTTON}
        </button>
        {status.kind === 'checking' ? (
          <span className="ai-panel__message" role="status">
            Looking for Ollama on this computer…
          </span>
        ) : (
          <span className="ai-panel__message">Optional: explanations by an AI model running on your own computer.</span>
        )}
      </div>
    </section>
  );
}
