// "Replace your code ...?" for the editor (owner, 2026-12-07): the native <dialog> as a modal, so
// the page is inert, Escape counts as the cancel choice and focus goes back to what opened it.
import { useEffect, useId, useRef } from 'react';
import './EditorDialog.css';

export function EditorDialog({
  open,
  title,
  text,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  text?: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      handled.current = false;
      d.showModal();
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  // A button acts at once (the dialog's close event comes a moment later); Escape closes the dialog
  // without a button, which counts as the cancel choice.
  const handled = useRef(false);
  const restoreFocus = () => {
    const back = opener.current;
    opener.current = null;
    if (back && document.contains(back)) back.focus();
  };
  const onClose = () => {
    // A late close event from the last choice can arrive after the dialog opened again: ignore it.
    if (handled.current || ref.current?.open) return;
    handled.current = true;
    restoreFocus();
    onCancel();
  };

  const close = (choice: 'confirm' | 'cancel') => {
    if (handled.current) return;
    handled.current = true;
    ref.current?.close();
    restoreFocus();
    if (choice === 'confirm') onConfirm();
    else onCancel();
  };

  return (
    <dialog ref={ref} className="editor-dialog" aria-labelledby={titleId} aria-describedby={text ? textId : undefined} onClose={onClose}>
      <h2 id={titleId} className="editor-dialog__title">
        {title}
      </h2>
      {text && (
        <p id={textId} className="editor-dialog__text">
          {text}
        </p>
      )}
      <div className="editor-dialog__actions">
        <button type="button" className="editor-dialog__btn" data-autofocus onClick={() => close('cancel')}>
          {cancelLabel}
        </button>
        <button type="button" className="editor-dialog__btn editor-dialog__btn--primary" onClick={() => close('confirm')}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
