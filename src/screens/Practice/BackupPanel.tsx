// "Back up your progress" inside the progress card (owner, 2026-12-02): save the Practice progress to a
// file and load it back, all in the browser. A file is checked first (src/practice/backup.ts); a bad
// one changes nothing. A good one shows what it holds, then Replace or Merge.
import { useRef, useState } from 'react';
import { MAX_BACKUP_BYTES, TOO_BIG, backupFileName, backupSummary, mergeProgress, parseBackup, toBackup } from '../../practice/backup';
import type { Progress, Saved } from '../../practice/progress';

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BackupPanel({ progress }: { progress: Progress }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Saved | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(toBackup(progress.data), null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone(null);
    setError(null);
  };

  const chosen = async (file: File | undefined) => {
    setPending(null);
    setError(null);
    setDone(null);
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setError(TOO_BIG);
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      setError('This file could not be read. Nothing was changed.');
      return;
    }
    const r = parseBackup(text);
    if (r.ok) setPending(r.data);
    else setError(r.message);
  };

  const apply = (mode: 'replace' | 'merge') => {
    if (!pending) return;
    const next = mode === 'replace' ? pending : mergeProgress(progress.data, pending);
    progress.replaceAll(next);
    setPending(null);
    setDone(`Progress ${mode === 'replace' ? 'replaced' : 'merged'}: ${backupSummary(next)} now.`);
  };

  return (
    <div className="practice-backup">
      <h2 className="visually-hidden">Back up your progress</h2>
      <p className="practice-muted practice-backup__text">
        Your ticks are stored in this browser only. Save them to a file to keep them safe or move to another device.
      </p>
      <div className="practice-backup__buttons">
        <button type="button" className="practice-btn" onClick={exportFile}>
          <DownloadIcon /> Export progress
        </button>
        <button type="button" className="practice-btn" onClick={() => fileInput.current?.click()}>
          <UploadIcon /> Import progress
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          data-testid="import-file"
          onChange={(e) => {
            void chosen(e.target.files?.[0]);
            e.target.value = ''; // the same file can be chosen again
          }}
        />
      </div>
      {pending && (
        <div className="practice-backup__confirm" role="group" aria-label="Import progress">
          <p>
            This file has {backupSummary(pending)}: replace or merge?
          </p>
          <p className="practice-muted">Replace uses only the file. Merge keeps both: everything ticked or bookmarked in either.</p>
          <div className="practice-backup__buttons">
            <button type="button" className="practice-btn practice-btn--primary" onClick={() => apply('replace')}>
              Replace
            </button>
            <button type="button" className="practice-btn" onClick={() => apply('merge')}>
              Merge
            </button>
            <button type="button" className="practice-btn" onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <p className="practice-backup__error" role="alert">
        {error ?? ''}
      </p>
      <p className="practice-backup__done" role="status">
        {done ?? ''}
      </p>
    </div>
  );
}
