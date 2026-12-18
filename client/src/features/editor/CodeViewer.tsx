import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLineGutter,
  lineNumbers,
} from "@codemirror/view";
import { languageExtension } from "./languages";
import { editorHighlight, editorTheme } from "./theme";

type CodeViewerProps = { code: string; language: string; label: string };

export function CodeViewer({ code, language, label }: CodeViewerProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: code,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          languageExtension(language),
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          editorTheme,
          editorHighlight,
          EditorView.contentAttributes.of({
            "aria-label": label,
            tabindex: "0",
          }),
        ],
      }),
    });
    return () => view.destroy();
  }, [code, language, label]);

  return (
    <div
      ref={host}
      className="h-full min-h-[420px] overflow-hidden [&_.cm-editor]:h-full"
    />
  );
}
