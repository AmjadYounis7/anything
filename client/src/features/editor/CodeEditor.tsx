import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { bracketMatching, indentOnInput } from '@codemirror/language';
import { Compartment, EditorState, Transaction, type ChangeSpec } from '@codemirror/state';
import { EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import type { Language } from '@/lib/types';
import { collab, setCommentCounts, setFocusLine, setRemoteCursors, type RemoteCursor } from './collab';
import { editorHighlight, editorTheme } from './theme';

const LANG: Record<Language, () => ReturnType<typeof javascript>> = {
  TypeScript: () => javascript({ typescript: true }),
  JavaScript: () => javascript(),
  Python: () => python(),
  Java: () => java(),
  'C++': () => cpp(),
};

export interface CodeEditorHandle {
  /** Apply a change that came from another person (over Socket.IO in the real app). */
  applyRemote: (change: ChangeSpec) => void;
  doc: () => string;
  scrollToLine: (line: number) => void;
}

interface Props {
  initialDoc: string;
  language: Language;
  readOnly: boolean;
  label: string;
  remoteCursors: RemoteCursor[];
  commentCounts: Map<number, number>;
  focusLine: number | null;
  onLocalChange: (doc: string) => void;
  onCursorLine: (line: number) => void;
  onCommentLine: (line: number) => void;
}

export const CodeEditor = forwardRef<CodeEditorHandle, Props>(function CodeEditor(props, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const readOnlyConf = useRef(new Compartment());
  const langConf = useRef(new Compartment());
  // Callbacks change every render; the editor reads the latest through this ref.
  const cb = useRef(props);
  cb.current = props;

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: props.initialDoc,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          highlightActiveLine(),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          langConf.current.of(LANG[props.language]()),
          readOnlyConf.current.of([EditorState.readOnly.of(props.readOnly), EditorView.editable.of(!props.readOnly)]),
          editorTheme,
          editorHighlight,
          collab((line) => cb.current.onCommentLine(line)),
          EditorView.contentAttributes.of({ 'aria-label': props.label, tabindex: '0' }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged && u.transactions.some((tr) => !tr.annotation(Transaction.remote)))
              cb.current.onLocalChange(u.state.doc.toString());
            if (u.selectionSet || u.docChanged)
              cb.current.onCursorLine(u.state.doc.lineAt(u.state.selection.main.head).number);
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // The editor is created once per room; later prop changes go through effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({
      effects: readOnlyConf.current.reconfigure([EditorState.readOnly.of(props.readOnly), EditorView.editable.of(!props.readOnly)]),
    });
  }, [props.readOnly]);

  useEffect(() => {
    view.current?.dispatch({ effects: langConf.current.reconfigure(LANG[props.language]()) });
  }, [props.language]);

  useEffect(() => {
    view.current?.dispatch({ effects: setRemoteCursors.of(props.remoteCursors) });
  }, [props.remoteCursors]);

  useEffect(() => {
    view.current?.dispatch({ effects: setCommentCounts.of(props.commentCounts) });
  }, [props.commentCounts]);

  useEffect(() => {
    view.current?.dispatch({ effects: setFocusLine.of(props.focusLine) });
  }, [props.focusLine]);

  useImperativeHandle(ref, () => ({
    applyRemote(change) {
      view.current?.dispatch({ changes: change, annotations: Transaction.remote.of(true) });
    },
    doc: () => view.current?.state.doc.toString() ?? '',
    scrollToLine(line) {
      const v = view.current;
      if (!v || line < 1 || line > v.state.doc.lines) return;
      v.dispatch({ effects: EditorView.scrollIntoView(v.state.doc.line(line).from, { y: 'center' }) });
    },
  }), []);

  return <div ref={host} className="h-full min-h-[420px] overflow-hidden [&_.cm-editor]:h-full" />;
});
