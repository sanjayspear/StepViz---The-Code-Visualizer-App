// <EditorToolbar /> (owner, 2026-12-07): the code tools, the same on every screen. Each screen picks the
// actions that apply: Home has Open, Save, Copy, Reset and the theme; Practice the same without Open; the step
// view Save, Copy and the theme (Open and Reset would not fit a finished run). Copy and Save behave the same
// everywhere (src/code/files.ts), with the same "Copied ✓" / "Saved ✓" and the same toast.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { CodeLanguage } from '../examples';
import { copyText, saveText } from '../code/files';
import { CodeThemeIcon, CopyCodeIcon, OpenFileIcon, ResetCodeIcon, SaveFileIcon } from './PanelIcons';

export type ToolAction = 'open' | 'save' | 'copy' | 'reset' | 'theme';

export type Toast = { kind: 'reset' } | { kind: 'message'; text: string };

export const COPIED_MS = 2000;
export const UNDO_MS = 5000;
export const SAVED_MS = 2000;
export const PROBLEM_MS = 5000;
export const SAVE_FAILED = "Couldn't save the file. Try again.";

export interface EditorTools {
  copyState: 'idle' | 'copied' | 'failed';
  copy: () => Promise<void>;
  save: () => Promise<void>;
  toast: Toast | null;
  showToast: (t: Toast, ms: number) => void;
  hideToast: () => void;
  /** closes the toast only if it is the reset one (typing after a reset) */
  dismissReset: () => void;
  announce: string;
  setAnnounce: (text: string) => void;
  /** where the toast goes: the nearest [data-editor-card] around `anchor`, else the page */
  toastHost: HTMLElement | null;
}

export function useEditorTools({
  getCode,
  language,
  anchor,
  saveShortcut,
  onCopyFailed,
  onSaved,
}: {
  getCode: () => string;
  language: CodeLanguage;
  anchor: RefObject<HTMLElement | null>;
  /** Ctrl+S / Cmd+S anywhere on the page saves (instead of the browser saving the page) */
  saveShortcut: boolean;
  /** neither clipboard way worked: e.g. select the code so Ctrl+C copies it */
  onCopyFailed?: () => void;
  onSaved?: (text: string) => void;
}): EditorTools {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [toast, setToast] = useState<Toast | null>(null);
  const [announce, setAnnounce] = useState('');
  const [toastHost, setToastHost] = useState<HTMLElement | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);
  useEffect(() => setToastHost(anchor.current?.closest<HTMLElement>('[data-editor-card]') ?? document.body), [anchor]);
  useEffect(
    () => () => {
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = (t: Toast, ms: number) => {
    window.clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = window.setTimeout(() => setToast(null), ms);
  };
  const hideToast = () => {
    window.clearTimeout(toastTimer.current);
    setToast(null);
  };
  const dismissReset = () =>
    setToast((t) => {
      if (t?.kind !== 'reset') return t;
      window.clearTimeout(toastTimer.current);
      return null;
    });

  const copy = async () => {
    const ok = await copyText(getCode());
    if (!ok) onCopyFailed?.();
    setCopyState(ok ? 'copied' : 'failed');
    setAnnounce(ok ? 'Code copied.' : 'The code is selected: press Ctrl+C (Cmd+C on a Mac) to copy it.');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), ok ? COPIED_MS : COPIED_MS * 2);
  };

  const save = async () => {
    const text = getCode();
    try {
      const result = await saveText(text, language);
      if (result === 'cancelled') return;
      onSaved?.(text);
      showToast({ kind: 'message', text: 'Saved ✓' }, SAVED_MS);
    } catch {
      showToast({ kind: 'message', text: SAVE_FAILED }, PROBLEM_MS);
    }
  };
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    if (!saveShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (document.querySelector('dialog[open]')) return;
        void saveRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saveShortcut]);

  return { copyState, copy, save, toast, showToast, hideToast, dismissReset, announce, setAnnounce, toastHost };
}

/** The buttons, in one order everywhere: Open, Save, Copy, Reset, theme, then the screen's own (full screen...). */
export function EditorToolbar({
  actions,
  tools,
  onOpen,
  onReset,
  label,
  className,
  tip = 'above',
  children,
}: {
  actions: ToolAction[];
  tools: EditorTools;
  onOpen?: () => void;
  onReset?: () => void;
  label: string;
  className: string;
  tip?: 'above' | 'below';
  children?: ReactNode;
}) {
  const has = (a: ToolAction) => actions.includes(a);
  return (
    <div className={className} role="toolbar" aria-label={label}>
      {has('open') && onOpen && <OpenFileIcon onOpen={onOpen} className="panel-icon--on-code" tip={tip} />}
      {has('save') && <SaveFileIcon onSave={() => void tools.save()} className="panel-icon--on-code" tip={tip} />}
      {has('copy') && <CopyCodeIcon state={tools.copyState} onCopy={() => void tools.copy()} className="panel-icon--on-code" tip={tip} />}
      {has('reset') && onReset && <ResetCodeIcon onReset={onReset} className="panel-icon--on-code" tip={tip} />}
      {has('theme') && <CodeThemeIcon className="panel-icon--on-code" tip={tip} />}
      {children}
    </div>
  );
}

/**
 * The toast ("Saved ✓", "Code reset. Undo", problems) at the bottom centre of the card, laid over it so
 * nothing moves, and the status line that announces Copy. The live region is always there.
 */
export function EditorToast({ tools, onUndo }: { tools: EditorTools; onUndo?: () => void }) {
  const { toast, toastHost } = tools;
  return (
    <>
      <span className="visually-hidden" role="status">
        {tools.announce}
      </span>
      {toastHost &&
        createPortal(
          <div className={`editor-toast-region${toastHost === document.body ? ' editor-toast-region--page' : ''}`} role="status" aria-live="polite">
            {toast && (
              <div className="editor-toast" data-testid="editor-toast">
                {toast.kind === 'reset' ? (
                  <>
                    <span>Code reset.</span>
                    <button type="button" className="editor-toast__action" onClick={onUndo}>
                      Undo
                    </button>
                  </>
                ) : (
                  <span>{toast.text}</span>
                )}
              </div>
            )}
          </div>,
          toastHost,
        )}
    </>
  );
}
