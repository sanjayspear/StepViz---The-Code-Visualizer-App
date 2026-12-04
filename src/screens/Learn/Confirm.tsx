// A confirm dialog for actions that cannot be undone (reset a course's progress, clear results), and a status
// line that announces what an action did to screen readers. The dialog is the native <dialog> opened as a
// modal: the rest of the page is inert (focus stays inside), Escape closes it, and focus goes back to the
// button that opened it.
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      d.showModal();
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  // Closing by any route (Escape, Cancel, Reset) returns focus to the button that opened the dialog.
  const onDialogClose = () => {
    onClose();
    const back = opener.current;
    opener.current = null;
    // (if that button is gone, for example the results it belonged to were cleared, the page's heading)
    window.setTimeout(() => {
      if (back && document.contains(back)) back.focus();
      else document.querySelector<HTMLElement>('main h1')?.focus();
    }, 0);
  };

  // Tab and Shift+Tab cycle inside the dialog (a modal makes the page inert, but the browser's own toolbar
  // would otherwise take the focus after the last button).
  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('button, input, a[href], [tabindex]:not([tabindex="-1"])')].filter((x) => !x.hasAttribute('disabled'));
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

  return (
    <dialog ref={ref} className="learn-dialog" aria-labelledby={titleId} onClose={onDialogClose} onKeyDown={onKeyDown}>
      <h2 id={titleId} className="learn-dialog__title">
        {title}
      </h2>
      {children}
      <div className="learn-dialog__actions">
        <button type="button" className="learn-btn learn-btn--outline" data-autofocus onClick={() => ref.current?.close()}>
          Cancel
        </button>
        <button
          type="button"
          className="learn-btn learn-btn--danger"
          onClick={() => {
            onConfirm();
            ref.current?.close();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

/** A visually hidden status line and a function that puts a short message in it. */
export function useAnnounce() {
  const [message, setMessage] = useState('');
  const announce = useCallback((text: string) => {
    // Clear first, so the same message twice is announced twice.
    setMessage('');
    window.setTimeout(() => setMessage(text), 50);
  }, []);
  const region = (
    <p className="visually-hidden" role="status" aria-live="polite">
      {message}
    </p>
  );
  return { announce, region, message };
}
