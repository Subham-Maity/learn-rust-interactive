'use client';

import { useEffect, useMemo, useRef } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { rust } from '@codemirror/lang-rust';
import { EditorView, keymap } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const forgeTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#212a33',
      color: '#ece7da',
      fontFamily: 'var(--font-jetbrains), monospace',
      fontSize: '14px',
      lineHeight: '1.7',
    },
    '.cm-scroller': {
      backgroundColor: '#212a33',
      fontFamily: 'var(--font-jetbrains), monospace',
    },
    '.cm-content': {
      caretColor: '#ff7a33',
      padding: '12px 0',
      fontVariantLigatures: 'none',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#ff7a33',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'rgba(255, 122, 51, 0.18)',
    },
    '.cm-activeLine': {
      backgroundColor: '#25303b',
    },
    '.cm-gutters': {
      backgroundColor: '#212a33',
      color: 'rgba(169, 179, 189, 0.5)',
      borderRight: '1px solid #2e3945',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#25303b',
      color: '#ece7da',
    },
  },
  { dark: true }
);

const forgeHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword], color: '#ff7a33' },
    { tag: [tags.typeName, tags.className, tags.namespace], color: '#46cdb0' },
    { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#86a8e7' },
    { tag: [tags.macroName], color: '#86a8e7', fontWeight: '700' },
    { tag: [tags.string, tags.special(tags.string)], color: '#e0b04c' },
    { tag: [tags.number, tags.bool], color: '#ece7da' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'rgba(169, 179, 189, 0.65)', fontStyle: 'italic' },
    { tag: [tags.labelName, tags.attributeName], color: '#e0b04c' },
  ])
);

export interface RustEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  jumpTo?: { line: number; column?: number; nonce: number } | null;
  readOnly?: boolean;
  ariaLabel?: string;
  minHeight?: string;
}

export function RustEditor({
  value,
  onChange,
  onRun,
  jumpTo,
  readOnly = false,
  ariaLabel = 'Rust code editor',
  minHeight = '200px',
}: RustEditorProps) {
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  useEffect(() => {
    if (!jumpTo || !editorRef.current?.view) return;
    const view = editorRef.current.view;
    const lineCount = view.state.doc.lines;
    const clampedLine = Math.max(1, Math.min(jumpTo.line, lineCount));
    const lineInfo = view.state.doc.line(clampedLine);
    const colOffset = Math.max(0, (jumpTo.column ?? 1) - 1);
    const pos = Math.min(lineInfo.from + colOffset, lineInfo.to);
    view.dispatch({
      selection: { anchor: pos },
      scrollIntoView: true,
    });
    view.focus();
  }, [jumpTo]);

  const extensions = useMemo(() => {
    const runKeymap = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRun?.();
          return true;
        },
      },
      // Escape-then-Tab leaves the editor cleanly for keyboard-only users
      {
        key: 'Escape',
        run: (view) => {
          view.contentDOM.dataset.escArmed = '1';
          return false;
        },
      },
      {
        key: 'Tab',
        run: (view) => {
          if (view.contentDOM.dataset.escArmed === '1') {
            delete view.contentDOM.dataset.escArmed;
            view.contentDOM.blur();
            return true;
          }
          return false;
        },
      },
    ]);

    return [rust(), forgeHighlight, runKeymap, EditorView.lineWrapping];
  }, [onRun]);

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-seam bg-plate"
      aria-label={ariaLabel}
    >
      <CodeMirror
        ref={editorRef}
        value={value}
        onChange={onChange}
        theme={forgeTheme}
        extensions={extensions}
        readOnly={readOnly}
        minHeight={minHeight}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          autocompletion: false,
        }}
      />
      <p className="border-t border-seam bg-slab/70 px-3 py-1.5 font-mono text-xs text-ash">
        Ctrl/Cmd+Enter to run · Esc then Tab to leave editor
      </p>
    </div>
  );
}

