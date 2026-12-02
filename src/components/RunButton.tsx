// "Run" (owner, 2026-12-02): runs the code and shows only its output, beside the step-by-step
// Visualize (which stays the main action). While it runs it becomes "Stop". Ctrl+Enter (Cmd+Enter on
// a Mac) runs from the editor; the tooltip says so.
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const RUN_KEYS = isMac ? '⌘+Enter' : 'Ctrl+Enter';

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" />
    </svg>
  );
}

export function RunButton({
  running,
  disabled,
  onRun,
  onStop,
  label = 'Run',
  className = 'run-btn',
}: {
  running: boolean;
  disabled?: boolean;
  onRun: () => void;
  onStop: () => void;
  label?: string;
  className?: string;
}) {
  if (running) {
    return (
      <button type="button" className={`${className} ${className}--stop`} onClick={onStop} title="Stop the program">
        <StopIcon /> Stop
      </button>
    );
  }
  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onClick={onRun}
      title={`${label}: show only the output, no steps (${RUN_KEYS})`}
      aria-keyshortcuts="Control+Enter Meta+Enter"
    >
      <PlayIcon /> {label}
    </button>
  );
}
