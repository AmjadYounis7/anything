import { useEffect, useRef } from "react";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { languageExtension } from "./languages";
import {
  remoteCursors,
  setRemoteCursors,
  type RemoteCursor,
} from "./remoteCursors";
import { textDiff } from "./textDiff";
import { editorHighlight, editorTheme } from "./theme";

type CodeEditorProps = {
  code: string;
  language: string;
  readOnly: boolean;
  cursors: RemoteCursor[];
  label: string;
  onChange: (code: string) => void;
  onCursorMove: (head: number, line: number) => void;
};

// A controlled CodeMirror editor. Typing calls onChange; a new `code` prop
// from someone else is merged in as a small change, so your cursor stays put.
export function CodeEditor(props: CodeEditorProps) {
  const { code, language, readOnly, cursors, label } = props;
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const callbacks = useRef(props);
  callbacks.current = props;

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: view.current?.state.doc.toString() ?? code,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          languageExtension(language),
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          remoteCursors,
          editorTheme,
          editorHighlight,
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((update) => {
            const isRemote = update.transactions.some((tr) =>
              tr.isUserEvent("remote"),
            );
            if (update.docChanged && !isRemote) {
              callbacks.current.onChange(update.state.doc.toString());
            }
            if (update.selectionSet || update.docChanged) {
              const head = update.state.selection.main.head;
              const line = update.state.doc.lineAt(head).number;
              callbacks.current.onCursorMove(head, line);
            }
          }),
        ],
      }),
    });
    view.current = editor;
    return () => editor.destroy();
    // The editor is rebuilt only when the language or permission changes.
  }, [language, readOnly, label]);

  // Someone else changed the code: apply just the part that differs.
  useEffect(() => {
    const editor = view.current;
    const current = editor?.state.doc.toString();
    if (!editor || current === undefined || current === code) return;
    editor.dispatch({
      changes: textDiff(current, code),
      userEvent: "remote",
    });
  }, [code]);

  useEffect(() => {
    view.current?.dispatch({ effects: setRemoteCursors.of(cursors) });
  }, [cursors]);

  return (
    <div
      ref={host}
      className="h-full min-h-[480px] overflow-hidden [&_.cm-editor]:h-full"
    />
  );
}
