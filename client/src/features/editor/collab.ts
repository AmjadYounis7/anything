import { RangeSet, StateEffect, StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView, GutterMarker, WidgetType, gutter, type DecorationSet } from '@codemirror/view';

/* ---------- remote cursors ---------- */

export interface RemoteCursor {
  id: string;
  name: string;
  color: string;
  /** Document offset. */
  pos: number;
}

export const setRemoteCursors = StateEffect.define<RemoteCursor[]>();

class CaretWidget extends WidgetType {
  constructor(readonly c: RemoteCursor) {
    super();
  }
  eq(other: CaretWidget) {
    return other.c.id === this.c.id && other.c.color === this.c.color && other.c.name === this.c.name;
  }
  toDOM() {
    const caret = document.createElement('span');
    caret.className = 'cc-remote-caret';
    caret.style.borderColor = this.c.color;
    caret.setAttribute('aria-hidden', 'true');
    const tag = document.createElement('span');
    tag.className = 'cc-remote-tag';
    tag.style.background = this.c.color;
    tag.textContent = this.c.name;
    caret.appendChild(tag);
    return caret;
  }
  ignoreEvent() {
    return true;
  }
}

const remoteCursorField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (e.is(setRemoteCursors)) {
        const len = tr.state.doc.length;
        deco = Decoration.set(
          e.value
            .map((c) => ({ ...c, pos: Math.max(0, Math.min(len, c.pos)) }))
            .sort((a, b) => a.pos - b.pos)
            .map((c) => Decoration.widget({ widget: new CaretWidget(c), side: 1 }).range(c.pos)),
        );
      }
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/* ---------- line comments gutter ---------- */

export const setCommentCounts = StateEffect.define<Map<number, number>>();
export const setFocusLine = StateEffect.define<number | null>();

class CountMarker extends GutterMarker {
  constructor(readonly n: number) {
    super();
  }
  eq(other: CountMarker) {
    return other.n === this.n;
  }
  toDOM() {
    const dot = document.createElement('span');
    dot.className = 'cc-comment-dot';
    dot.textContent = String(this.n);
    dot.title = `${this.n} comment${this.n === 1 ? '' : 's'} on this line`;
    return dot;
  }
}

const commentField = StateField.define<{ counts: Map<number, number>; focus: number | null }>({
  create: () => ({ counts: new Map(), focus: null }),
  update(value, tr) {
    for (const e of tr.effects) {
      if (e.is(setCommentCounts)) value = { ...value, counts: e.value };
      if (e.is(setFocusLine)) value = { ...value, focus: e.value };
    }
    return value;
  },
});

const focusLineDeco = EditorView.decorations.compute([commentField, 'doc'], (state) => {
  const { focus } = state.field(commentField);
  if (!focus || focus > state.doc.lines) return Decoration.none;
  return Decoration.set([Decoration.line({ class: 'cc-focus-line' }).range(state.doc.line(focus).from)]);
});

function commentGutter(onLine: (line: number) => void): Extension {
  return gutter({
    class: 'cm-comment-gutter',
    markers: (view) => {
      const { counts } = view.state.field(commentField);
      const ranges = [...counts.entries()]
        .filter(([line]) => line >= 1 && line <= view.state.doc.lines)
        .sort((a, b) => a[0] - b[0])
        .map(([line, n]) => new CountMarker(n).range(view.state.doc.line(line).from));
      return RangeSet.of(ranges);
    },
    lineMarkerChange: (update) => update.transactions.some((tr) => tr.effects.some((e) => e.is(setCommentCounts))),
    initialSpacer: () => new CountMarker(9),
    domEventHandlers: {
      mousedown(view, block) {
        onLine(view.state.doc.lineAt(block.from).number);
        return true;
      },
    },
  });
}

/** Everything the room adds to a plain CodeMirror editor. */
export function collab(onCommentLine: (line: number) => void): Extension {
  return [remoteCursorField, commentField, focusLineDeco, commentGutter(onCommentLine)];
}
