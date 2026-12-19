import { StateEffect, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, WidgetType } from "@codemirror/view";
import { userColor } from "@/lib/userColor";

export type RemoteCursor = { id: number; username: string; head: number };

// A thin colored caret with the person's name above it.
class CursorWidget extends WidgetType {
  constructor(private readonly cursor: RemoteCursor) {
    super();
  }

  eq(other: CursorWidget) {
    return (
      other.cursor.id === this.cursor.id &&
      other.cursor.username === this.cursor.username
    );
  }

  toDOM() {
    const color = userColor(this.cursor.id);
    const caret = document.createElement("span");
    caret.className = "cc-remote-caret";
    caret.style.borderColor = color;

    const tag = document.createElement("span");
    tag.className = "cc-remote-tag";
    tag.style.background = color;
    tag.textContent = this.cursor.username;

    caret.appendChild(tag);
    return caret;
  }
}

export const setRemoteCursors = StateEffect.define<RemoteCursor[]>();

const cursorField = StateField.define({
  create: () => Decoration.none,
  update(decorations, transaction) {
    decorations = decorations.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(setRemoteCursors)) continue;
      const length = transaction.state.doc.length;
      const widgets = effect.value
        .map((cursor) =>
          Decoration.widget({
            widget: new CursorWidget(cursor),
            side: 1,
          }).range(Math.min(cursor.head, length)),
        )
        .sort((a, b) => a.from - b.from);
      decorations = Decoration.set(widgets);
    }
    return decorations;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const cursorTheme = EditorView.baseTheme({
  ".cc-remote-caret": {
    position: "relative",
    borderLeft: "2px solid",
    marginLeft: "-1px",
    marginRight: "-1px",
  },
  ".cc-remote-tag": {
    position: "absolute",
    bottom: "100%",
    left: "-2px",
    padding: "0 6px",
    borderRadius: "4px 4px 4px 0",
    color: "#060d10",
    fontSize: "11px",
    fontWeight: "600",
    lineHeight: "16px",
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
});

export const remoteCursors: Extension = [cursorField, cursorTheme];
