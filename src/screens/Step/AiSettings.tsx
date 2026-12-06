// AI settings (owner, 2026-12-06): pick the models from the ones installed in Ollama (GET /api/tags). One model
// for explanations and answers (recommended: llama3.2:3b, quick), one for writing code (recommended:
// qwen2.5-coder:7b). The choices are this device's defaults (stepviz.ai.v1). A native modal <dialog>: focus stays
// inside, Escape closes it, focus returns to the button that opened it.
import { useEffect, useId, useRef } from 'react';
import '../../components/OllamaPrompt.css';
import { setAiSettings, useAiSettings } from '../../ai/settings';
import { AI_MODELS, DEFAULT_CODE_MODEL, DEFAULT_MODEL } from '../../ai/config';
import { useAi } from './AiPanel';
import { dismissPrompt, notifyPromptChange, openOllamaPrompt, undismissPrompt, usePromptDismissed } from '../../ai/startupPrompt';

export function AiSettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const settings = useAiSettings();
  const ai = useAi();
  const installed = ai.installed();
  const promptDismissed = usePromptDismissed();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      d.showModal();
      void ai.check();
    } else if (!open && d.open) d.close();
  }, [open, ai]);

  const close = () => {
    onClose();
    const back = opener.current;
    opener.current = null;
    window.setTimeout(() => back?.focus(), 0);
  };

  const options = (current: string) => {
    const names = [...new Set([...installed, current])];
    return names.map((n) => (
      <option key={n} value={n}>
        {n}
        {installed.includes(n) ? '' : ' (not installed)'}
        {n === DEFAULT_MODEL ? ' · recommended for explanations' : n === DEFAULT_CODE_MODEL ? ' · recommended for code' : ''}
      </option>
    ));
  };
  const note = (id: string) => AI_MODELS.find((m) => m.id === id)?.note;

  return (
    <dialog ref={ref} className="ai-guide ai-settings" aria-labelledby={titleId} onClose={close}>
      <h2 id={titleId} className="ai-guide__title">
        AI settings
      </h2>
      <p className="ai-guide__intro">
        Models installed in Ollama on this computer{installed.length ? `: ${installed.length}` : ''}. Your choices are kept on this device.
      </p>
      {!installed.length && <p className="ai-result ai-result--warn">StepViz could not list the installed models. Check that Ollama is running.</p>}
      <label className="ai-settings__field">
        <span className="ai-settings__label">Model for explanations and answers</span>
        <select value={settings.model} onChange={(e) => {
          setAiSettings({ model: e.target.value });
          ai.modelChanged();
        }}>
          {options(settings.model)}
        </select>
        <span className="ai-models__note">Recommended: {DEFAULT_MODEL}, quick explanations. {note(settings.model) ?? ''}</span>
      </label>
      <label className="ai-settings__field">
        <span className="ai-settings__label">Model for writing code</span>
        <select value={settings.codeModel} onChange={(e) => setAiSettings({ codeModel: e.target.value })}>
          {options(settings.codeModel)}
        </select>
        <span className="ai-models__note">
          Recommended: {DEFAULT_CODE_MODEL}, better at code. {installed.some((m) => m === settings.codeModel || m.startsWith(`${settings.codeModel}-`)) ? '' : `It is not installed, so ${settings.model} writes code for now (ollama pull ${settings.codeModel} installs it).`}
        </span>
      </label>
      <div className="ai-settings__startup">
        <label className="ollama-prompt__check">
          <input
            type="checkbox"
            checked={!promptDismissed}
            onChange={(e) => {
              if (e.target.checked) undismissPrompt();
              else {
                dismissPrompt();
                notifyPromptChange();
              }
            }}
          />
          <span>Show the install popup on startup</span>
        </label>
        <button
          type="button"
          className="ai-link"
          onClick={() => {
            ref.current?.close();
            window.setTimeout(openOllamaPrompt, 0);
          }}
        >
          Show the Ollama setup guide again
        </button>
      </div>
      <div className="ai-guide__nav">
        <span className="ai-guide__spacer" />
        <button type="button" className="ai-btn ai-btn--primary" onClick={() => ref.current?.close()}>
          Done
        </button>
      </div>
    </dialog>
  );
}
