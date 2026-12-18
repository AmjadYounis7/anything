import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

export const editorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#04090b",
      color: "#c5d3d9",
      fontSize: "14px",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      lineHeight: "26px",
    },
    ".cm-content": { padding: "12px 0", caretColor: "#3c8caa" },
    ".cm-line": { padding: "0 16px 0 8px" },
    "&.cm-focused": { outline: "none" },
    ".cm-cursor, .cm-dropCursor": { borderLeft: "2px solid #3c8caa" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
      { backgroundColor: "#215d73 !important" },
    ".cm-activeLine": { backgroundColor: "#0a1518" },
    ".cm-gutters": {
      backgroundColor: "#04090b",
      color: "#7a919b",
      border: "none",
    },
    ".cm-activeLineGutter": { backgroundColor: "#0a1518", color: "#e7eff3" },
    ".cm-lineNumbers .cm-gutterElement": {
      padding: "0 12px 0 16px",
      minWidth: "44px",
    },
    ".cm-readonly .cm-cursor": { display: "none" },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  {
    tag: [
      t.keyword,
      t.controlKeyword,
      t.moduleKeyword,
      t.operatorKeyword,
      t.definitionKeyword,
      t.modifier,
    ],
    color: "#7fc3db",
    fontWeight: "500",
  },
  { tag: [t.string, t.special(t.string), t.regexp], color: "#ffb38f" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#f2c14e" },
  { tag: [t.typeName, t.className, t.namespace], color: "#9fe3c9" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "#e7eff3",
  },
  {
    tag: [t.comment, t.lineComment, t.blockComment],
    color: "#7a919b",
    fontStyle: "italic",
  },
  { tag: [t.meta, t.annotation], color: "#93a9b3" },
  { tag: [t.propertyName, t.variableName], color: "#c5d3d9" },
  { tag: [t.punctuation, t.bracket, t.operator], color: "#93a9b3" },
]);

export const editorHighlight = syntaxHighlighting(highlight);
