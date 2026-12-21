import { useEffect, useRef } from "react";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { collabSync, type CollabChannel } from "./collabSync";
import { languageExtension } from "./languages";
import {
  remoteCursors,
  setRemoteCursors,
  type RemoteCursor,
} from "./remoteCursors";
import { editorHighlight, editorTheme } from "./theme";

type CodeEditorProps = {
  // The code and its version when the editor opens. Later changes, yours
  // and everyone else's, travel through `channel`.
  initialCode: string;
  version: number;
  channel: CollabChannel;
  language: string;
  readOnly: boolean;
  cursors: RemoteCursor[];
  label: string;
  // The full text after every change, whoever made it.
  onChange: (code: string) => void;
  onCursorMove: (head: number, line: number) => void;
};

const permissions = (readOnly: boolean) => [
  EditorState.readOnly.of(readOnly),
  EditorView.editable.of(!readOnly),
];

// A live CodeMirror editor. It is created once: changing the language or the
// permission only swaps that setting, so no typing is lost.
export function CodeEditor(props: CodeEditorProps) {
  const { language, readOnly, cursors, label } = props;
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const callbacks = useRef(props);
  callbacks.current = props;
  const settings = useRef({
    language: new Compartment(),
    permissions: new Compartment(),
    label: new Compartment(),
  }).current;

  useEffect(() => {
    const { initialCode, version, channel } = callbacks.current;
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initialCode,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          settings.language.of(languageExtension(callbacks.current.language)),
          settings.permissions.of(permissions(callbacks.current.readOnly)),
          settings.label.of(
            EditorView.contentAttributes.of({
              "aria-label": callbacks.current.label,
            }),
          ),
          collabSync(version, channel),
          remoteCursors,
          editorTheme,
          editorHighlight,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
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
    callbacks.current.onChange(initialCode);
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [settings]);

  useEffect(() => {
    view.current?.dispatch({
      effects: [
        settings.language.reconfigure(languageExtension(language)),
        settings.permissions.reconfigure(permissions(readOnly)),
        settings.label.reconfigure(
          EditorView.contentAttributes.of({ "aria-label": label }),
        ),
      ],
    });
  }, [settings, language, readOnly, label]);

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
