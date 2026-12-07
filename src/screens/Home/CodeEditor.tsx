// CodeMirror 6 editor (Home and the Practice question page). Owner, 2026-12-02: VS Code-like
// editor, dark theme: syntax colors (src/code/highlight.ts), a line-number gutter with the cursor's
// line brighter, and a minimap on the right for long code (src/code/Minimap.tsx).
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Compartment, EditorState, Prec, RangeSetBuilder, type Extension } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, keymap, drawSelection, lineNumbers, highlightActiveLineGutter, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, syntaxHighlighting } from '@codemirror/language';
import type { CodeLanguage } from '../../examples';
import { codeHighlighter, highlightLines, languageSupport, type Token } from '../../code/highlight';
import { Minimap } from '../../code/Minimap';
import { CodeThemeIcon, CopyCodeIcon, OpenFileIcon, ResetCodeIcon, SaveFileIcon } from '../../components/PanelIcons';
import { EditorDialog } from '../../components/EditorDialog';
import { MAX_OPEN_BYTES, copyText, languageFromFileName, pickFile, saveText } from '../../code/files';

const languageFor = languageSupport;

interface Props {
  value: string;
  /** Syntax colors and indentation rules for typing. */
  language?: CodeLanguage;
  onChange: (value: string) => void;
  ariaLabel: string;
  ariaDescribedBy?: string;
  /** Shown in the toolbar row under the code, after the light / dark icon (the full-screen icon). */
  children?: ReactNode;
  /** Read-only code (the worked answers): it can be read, selected and copied, not changed. */
  readOnly?: boolean;
  /** Long lines wrap inside the editor, continuing under the line's own indent (no sideways scrolling). */
  wrap?: boolean;
  /** false: no toolbar row (the worked answer has its icons in its own bar). */
  corner?: boolean;
  className?: string;
  /** Ctrl+Enter (Cmd+Enter on a Mac) inside the editor: Run (src/runner/execute.ts). */
  onRun?: () => void;
  /**
   * The code Reset puts back (Home: the Factorial example in the chosen language; Practice: the
   * question's starter). Without it there is no Reset icon.
   */
  resetTo?: string;
  /** After Reset put the code back: clear what belonged to the old code (output, results). */
  onReset?: () => void;
  /** Undo after a reset brings back the language from before it too (Home's language select). */
  onLanguageRestore?: (language: CodeLanguage) => void;
  /**
   * Open a file: the text and the language its extension names (null: unknown, keep the current
   * one). Without it there is no Open icon.
   */
  onOpenFile?: (text: string, language: CodeLanguage | null, name: string) => void;
}

type Toast = { kind: 'reset' } | { kind: 'message'; text: string; ms: number };

const COPIED_MS = 2000;
const UNDO_MS = 5000;
const SAVED_MS = 2000;
const PROBLEM_MS = 5000;
export const SAVE_FAILED = "Couldn't save the file. Try again.";
export const OPEN_FAILED = "Couldn't open the file. Try again.";
export const OPEN_TOO_BIG = 'This file is too big to open (more than 1 MB).';
export const REPLACE_TITLE = 'Replace your code with the default program?';
export const REPLACE_FILE_TITLE = 'Replace your code?';

/** Characters of indent at the start of a line (a tab counts as 4). */
const indentOf = (text: string) => [.../^[ \t]*/.exec(text)![0]].reduce((n, c) => n + (c === '\t' ? 4 : 1), 0);

/**
 * Wrapped lines continue under the line's own code, 2 characters in (a hanging indent), so a wrapped
 * comment can't be mistaken for a line of its own; the line number shows once, on the first part.
 */
const hangingIndent = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged) this.decorations = this.build(u.view);
    }
    build(view: EditorView): DecorationSet {
      const b = new RangeSetBuilder<Decoration>();
      for (const { from, to } of view.visibleRanges) {
        for (let pos = from; pos <= to; ) {
          const line = view.state.doc.lineAt(pos);
          const n = indentOf(line.text) + 2;
          b.add(line.from, line.from, Decoration.line({ attributes: { style: `padding-left: calc(8px + ${n}ch); text-indent: -${n}ch` } }));
          pos = line.to + 1;
        }
      }
      return b.finish();
    }
  },
  { decorations: (p) => p.decorations },
);

const theme = EditorView.theme(
  {
    '&': {
      // 250 px on Home, 360 px on the Practice page, the free height when maximized (src/styles/code.css).
      height: 'var(--editor-height, 250px)',
      backgroundColor: 'var(--color-code-bg)',
      color: 'var(--color-code-text)',
      borderRadius: '12px',
      fontSize: '15px',
    },
    // The focus ring goes round the whole editor box, minimap included (src/styles/code.css).
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono)',
      // Every character as typed: no ligatures (== and === must not join into bars).
      fontVariantLigatures: 'none',
      fontFeatureSettings: '"liga" 0, "calt" 0',
      lineHeight: 'var(--line-height-code)',
      overflow: 'auto',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--color-code-bg)',
      color: 'var(--color-code-muted)',
      border: 'none',
      borderRadius: '12px 0 0 12px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 8px 0 14px',
      minWidth: '40px',
    },
    // Phones: a narrower gutter, so a line keeps its room.
    '@media (max-width: 899px)': {
      '.cm-lineNumbers .cm-gutterElement': { padding: '0 4px 0 8px', minWidth: '24px' },
      '.cm-line': { padding: '0 10px 0 4px' },
    },
    // The line the cursor is on: its number brighter (VS Code style).
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: 'var(--color-code-text)',
    },
    '.cm-content': {
      padding: '16px 0',
      caretColor: 'var(--color-code-text)',
    },
    '.cm-line': {
      padding: '0 18px 0 8px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--color-code-text)',
    },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection':
      {
        backgroundColor: 'var(--color-active-line)',
      },
  },
  { dark: true },
);

export function CodeEditor({ value, onChange, ariaLabel, ariaDescribedBy, language = 'python', children, readOnly = false, wrap = false, corner = true, className = '', onRun, resetTo, onReset, onLanguageRestore, onOpenFile }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // For the minimap: the editor's scroller, its colored lines and the cursor's line.
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [mapLines, setMapLines] = useState<Token[][]>([]);
  const [cursorLine, setCursorLine] = useState(1);
  const [mapShown, setMapShown] = useState(false);
  const languageRef = useRef(language);
  languageRef.current = language;
  const mapTimer = useRef<number | undefined>(undefined);
  const refreshMap = useCallback((doc: string) => {
    window.clearTimeout(mapTimer.current);
    mapTimer.current = window.setTimeout(() => setMapLines(highlightLines(doc, languageRef.current)), 120);
  }, []);
  const view = useRef<EditorView | null>(null);
  const langCompartment = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  // True while new text is pushed in from outside: that is not the student typing, so it does not
  // call onChange (which would clear the input box, e.g. while a share link fills in Home).
  const settingValue = useRef(false);
  const dismissUndoRef = useRef<() => void>(() => {});
  // The code as last loaded, reset, opened or saved: different from it = unsaved edits.
  const baseline = useRef(value);

  useEffect(() => {
    const contentAttrs: Record<string, string> = { 'aria-label': ariaLabel };
    if (ariaDescribedBy) contentAttrs['aria-describedby'] = ariaDescribedBy;
    if (readOnly) contentAttrs['aria-readonly'] = 'true';
    const extra: Extension[] = [];
    if (readOnly) extra.push(EditorState.readOnly.of(true));
    if (wrap) extra.push(EditorView.lineWrapping, hangingIndent);

    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          history(),
          drawSelection(),
          indentOnInput(),
          langCompartment.current.of(languageFor(language)),
          syntaxHighlighting(codeHighlighter),
          lineNumbers(),
          highlightActiveLineGutter(),
          EditorState.tabSize.of(4),
          // Before the default keys (where Mod-Enter adds a line): Run, when this editor has it.
          Prec.highest(
            keymap.of([
              {
                key: 'Mod-Enter',
                run: () => {
                  if (!onRunRef.current) return false;
                  onRunRef.current();
                  return true;
                },
              },
            ]),
          ),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          EditorView.contentAttributes.of(contentAttrs),
          EditorView.updateListener.of((u) => {
            // Typing (or any other change) after a reset closes the "Code reset. Undo" toast.
            if (u.docChanged && !u.transactions.some((t) => t.isUserEvent('input.reset'))) dismissUndoRef.current();
            if (u.docChanged && !settingValue.current) onChangeRef.current(u.state.doc.toString());
            if (u.docChanged) refreshMap(u.state.doc.toString());
            if (u.selectionSet || u.docChanged) setCursorLine(u.state.doc.lineAt(u.state.selection.main.head).number);
          }),
          theme,
          ...extra,
        ],
      }),
    });
    view.current = v;
    setScroller(v.scrollDOM);
    setMapLines(highlightLines(value, language));
    return () => {
      window.clearTimeout(mapTimer.current);
      v.destroy();
      view.current = null;
    };
    // The editor is created once; later value changes are pushed in below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: langCompartment.current.reconfigure(languageFor(language)) });
    if (view.current) setMapLines(highlightLines(view.current.state.doc.toString(), language));
  }, [language]);

  // Replace the text when it changes from outside (an example chip was clicked).
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const current = v.state.doc.toString();
    if (current !== value) {
      settingValue.current = true;
      try {
        v.dispatch({ changes: { from: 0, to: current.length, insert: value } });
      } finally {
        settingValue.current = false;
      }
      baseline.current = value;
    }
  }, [value]);

  // Copy: the check and "Copied ✓" for 2 seconds. Reset: a "Code reset. Undo" toast for 5 seconds;
  // Save: "Saved ✓" for 2 seconds; problems for 5 seconds. One toast at a time.
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [toast, setToast] = useState<Toast | null>(null);
  const [confirm, setConfirm] = useState<'reset' | 'open' | null>(null);
  // The code, cursor and language from before the reset, for Undo.
  const beforeReset = useRef<{ code: string; anchor: number; head: number; baseline: string; language: CodeLanguage } | null>(null);
  const [announce, setAnnounce] = useState('');
  const copyTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);
  // The toast sits at the bottom centre of the editor's card ([data-editor-card]), outside the frame.
  const [toastHost, setToastHost] = useState<HTMLElement | null>(null);
  useEffect(() => setToastHost(wrapRef.current?.closest<HTMLElement>('[data-editor-card]') ?? document.body), []);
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
  const dismissResetToast = () => {
    setToast((t) => {
      if (t?.kind !== 'reset') return t;
      window.clearTimeout(toastTimer.current);
      return null;
    });
  };
  dismissUndoRef.current = dismissResetToast;

  const currentCode = () => view.current?.state.doc.toString() ?? value;

  const copy = async () => {
    const ok = await copyText(currentCode());
    if (!ok) {
      // No clipboard at all: select the code so Ctrl+C copies it.
      const v = view.current;
      v?.dispatch({ selection: { anchor: 0, head: v.state.doc.length } });
      v?.focus();
    }
    setCopyState(ok ? 'copied' : 'failed');
    setAnnounce(ok ? 'Code copied.' : 'The code is selected: press Ctrl+C (Cmd+C on a Mac) to copy it.');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), ok ? COPIED_MS : COPIED_MS * 2);
  };

  // Reset: asks first when the code is not the default; a change like typing (onChange runs).
  const askReset = () => {
    if (resetTo === undefined) return;
    if (currentCode() === resetTo) {
      onReset?.();
      setAnnounce('The code is already the default program.');
      return;
    }
    setConfirm('reset');
  };

  const reset = () => {
    const v = view.current;
    if (!v || resetTo === undefined) return;
    const current = v.state.doc.toString();
    const sel = v.state.selection.main;
    beforeReset.current = { code: current, anchor: sel.anchor, head: sel.head, baseline: baseline.current, language };
    v.dispatch({ changes: { from: 0, to: current.length, insert: resetTo }, selection: { anchor: 0 }, scrollIntoView: true, userEvent: 'input.reset' });
    baseline.current = resetTo;
    onReset?.();
    showToast({ kind: 'reset' }, UNDO_MS);
  };

  // Puts back exactly the code, cursor and language from before the reset.
  const undoReset = () => {
    const v = view.current;
    const before = beforeReset.current;
    window.clearTimeout(toastTimer.current);
    setToast(null);
    if (!v || !before) return;
    if (before.language !== language) onLanguageRestore?.(before.language);
    v.dispatch({
      changes: { from: 0, to: v.state.doc.length, insert: before.code },
      selection: { anchor: Math.min(before.anchor, before.code.length), head: Math.min(before.head, before.code.length) },
      scrollIntoView: true,
      userEvent: 'input.undo-reset',
    });
    baseline.current = before.baseline;
    beforeReset.current = null;
    v.focus();
    setAnnounce('Your code is back.');
  };

  const canSave = corner && !readOnly;
  const save = async () => {
    const text = currentCode();
    try {
      const result = await saveText(text, language);
      if (result === 'cancelled') return;
      baseline.current = text;
      showToast({ kind: 'message', text: 'Saved ✓', ms: SAVED_MS }, SAVED_MS);
    } catch {
      showToast({ kind: 'message', text: SAVE_FAILED, ms: PROBLEM_MS }, PROBLEM_MS);
    }
  };
  const saveRef = useRef(save);
  saveRef.current = save;

  // Ctrl+S / Cmd+S anywhere on the page saves the code, instead of the browser saving the page.
  useEffect(() => {
    if (!canSave) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (document.querySelector('dialog[open]')) return;
        void saveRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canSave]);

  const askOpen = () => {
    if (currentCode() !== baseline.current) setConfirm('open');
    else void open();
  };

  const open = async () => {
    let file: File | null;
    try {
      file = await pickFile();
    } catch {
      showToast({ kind: 'message', text: OPEN_FAILED, ms: PROBLEM_MS }, PROBLEM_MS);
      return;
    }
    if (!file) return;
    if (file.size > MAX_OPEN_BYTES) {
      showToast({ kind: 'message', text: OPEN_TOO_BIG, ms: PROBLEM_MS }, PROBLEM_MS);
      return;
    }
    let text: string;
    try {
      text = (await file.text()).replace(/\r\n?/g, '\n');
    } catch {
      showToast({ kind: 'message', text: OPEN_FAILED, ms: PROBLEM_MS }, PROBLEM_MS);
      return;
    }
    dismissResetToast();
    const lang = languageFromFileName(file.name);
    onOpenFile?.(text, lang, file.name);
    setAnnounce(`Opened ${file.name}.`);
  };

  return (
    <div
      ref={wrapRef}
      className={`code-editor code-area${mapShown ? ' code-editor--minimap' : ''}${corner ? ' code-editor--bar' : ''}${className ? ` ${className}` : ''}`}
    >
      <div className="code-editor__body">
        <div ref={host} className="code-editor__cm" />
        <Minimap scroller={scroller} area={wrapRef.current} lines={mapLines} markLine={cursorLine} onShowChange={setMapShown} />
      </div>
      {/* The editor's own toolbar row, under the code: nothing is drawn over the code text. */}
      {corner && (
        <div className="code-editor__toolbar" role="toolbar" aria-label={`${ariaLabel}: tools`}>
          {!readOnly && onOpenFile && <OpenFileIcon onOpen={askOpen} className="panel-icon--on-code" />}
          {canSave && <SaveFileIcon onSave={() => void save()} className="panel-icon--on-code" />}
          {!readOnly && <CopyCodeIcon state={copyState} onCopy={() => void copy()} className="panel-icon--on-code" />}
          {!readOnly && resetTo !== undefined && <ResetCodeIcon onReset={askReset} className="panel-icon--on-code" />}
          <CodeThemeIcon className="panel-icon--on-code" />
          {children}
        </div>
      )}
      <span className="visually-hidden" role="status">
        {announce}
      </span>
      {/* The toast: at the bottom centre of the editor's card, outside the editor's frame, laid over
          the card so nothing moves. The live region is always there, so each message is announced. */}
      {toastHost &&
        createPortal(
          <div className={`editor-toast-region${toastHost === document.body ? ' editor-toast-region--page' : ''}`} role="status" aria-live="polite">
            {toast && (
              <div className="editor-toast" data-testid="editor-toast">
                {toast.kind === 'reset' ? (
                  <>
                    <span>Code reset.</span>
                    <button type="button" className="editor-toast__action" onClick={undoReset}>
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
      <EditorDialog
        open={confirm !== null}
        title={confirm === 'open' ? REPLACE_FILE_TITLE : REPLACE_TITLE}
        text={confirm === 'open' ? 'The file you open takes the place of the code in the editor.' : undefined}
        confirmLabel={confirm === 'open' ? 'Choose a file' : 'Replace'}
        onConfirm={() => {
          const which = confirm;
          setConfirm(null);
          if (which === 'reset') reset();
          else if (which === 'open') void open();
        }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
