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
import { CodeThemeIcon, CopyCodeIcon, ResetCodeIcon } from '../../components/PanelIcons';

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
}

const COPIED_MS = 2000;
const UNDO_MS = 5000;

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

export function CodeEditor({ value, onChange, ariaLabel, ariaDescribedBy, language = 'python', children, readOnly = false, wrap = false, corner = true, className = '', onRun, resetTo }: Props) {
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
    }
  }, [value]);

  // Copy: the check and "Copied!" for 2 seconds. Reset: a "Code reset. Undo" toast for 5 seconds.
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [undoShown, setUndoShown] = useState(false);
  // The code and cursor from before the reset, for Undo.
  const beforeReset = useRef<{ code: string; anchor: number; head: number } | null>(null);
  const [announce, setAnnounce] = useState('');
  const copyTimer = useRef<number | undefined>(undefined);
  const undoTimer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(undoTimer.current);
    },
    [],
  );

  const copy = async () => {
    const v = view.current;
    if (!v) return;
    const text = v.state.doc.toString();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard blocked (or not offered): select the code so Ctrl+C copies it.
      v.dispatch({ selection: { anchor: 0, head: text.length } });
      v.focus();
    }
    setCopyState(ok ? 'copied' : 'failed');
    setAnnounce(ok ? 'Code copied.' : 'The code is selected: press Ctrl+C (Cmd+C on a Mac) to copy it.');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), ok ? COPIED_MS : COPIED_MS * 2);
  };

  // A change like typing (onChange runs, and Ctrl+Z can undo it too).
  const reset = () => {
    const v = view.current;
    if (!v || resetTo === undefined) return;
    const current = v.state.doc.toString();
    if (current === resetTo) {
      setAnnounce('The code is already the starter code.');
      return;
    }
    const sel = v.state.selection.main;
    beforeReset.current = { code: current, anchor: sel.anchor, head: sel.head };
    v.dispatch({ changes: { from: 0, to: current.length, insert: resetTo }, selection: { anchor: 0 }, scrollIntoView: true, userEvent: 'input.reset' });
    setUndoShown(true);
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(dismissUndo, UNDO_MS);
  };

  function dismissUndo() {
    window.clearTimeout(undoTimer.current);
    setUndoShown(false);
  }
  dismissUndoRef.current = dismissUndo;

  // Puts back exactly the code (and cursor) from before the reset. The language is never changed by
  // a reset, so it is already the one from before.
  const undoReset = () => {
    const v = view.current;
    const before = beforeReset.current;
    dismissUndo();
    if (!v || !before) return;
    v.dispatch({
      changes: { from: 0, to: v.state.doc.length, insert: before.code },
      selection: { anchor: Math.min(before.anchor, before.code.length), head: Math.min(before.head, before.code.length) },
      scrollIntoView: true,
      userEvent: 'input.undo-reset',
    });
    beforeReset.current = null;
    v.focus();
    setAnnounce('Your code is back.');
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
          {!readOnly && <CopyCodeIcon state={copyState} onCopy={() => void copy()} className="panel-icon--on-code" />}
          {!readOnly && resetTo !== undefined && <ResetCodeIcon onReset={reset} className="panel-icon--on-code" />}
          <CodeThemeIcon className="panel-icon--on-code" />
          {children}
        </div>
      )}
      <span className="visually-hidden" role="status">
        {announce}
      </span>
      {/* "Code reset. Undo": a toast at the bottom of the window, outside the editor, so the editor's
          size and border never change. The live region is always there, so the message is announced. */}
      {createPortal(
        <div className="editor-toast-region" role="status" aria-live="polite">
          {undoShown && (
            <div className="editor-toast" data-testid="reset-toast">
              <span>Code reset.</span>
              <button type="button" className="editor-toast__action" onClick={undoReset}>
                Undo
              </button>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
