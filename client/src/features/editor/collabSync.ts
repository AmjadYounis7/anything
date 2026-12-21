import {
  collab,
  getSyncedVersion,
  receiveUpdates,
  sendableUpdates,
} from "@codemirror/collab";
import { ChangeSet, EditorState, type Extension } from "@codemirror/state";
import { ViewPlugin, type EditorView, type ViewUpdate } from "@codemirror/view";

// Keeps the editor in step with everyone else in the room.
//
// Nobody sends the whole text. Each editor sends its small changes together
// with the version it had. The server accepts changes only on top of its
// newest version and sends every accepted change to everyone. An editor that
// was behind first receives what it missed, CodeMirror moves its own typing
// over those changes, and it sends again. So two people typing at the same
// moment can never overwrite each other's letters.

export const MAX_CODE_LENGTH = 200_000;
const RETRY_MS = 150;

// One change, as it travels over the socket (changes is ChangeSet JSON).
export type CodeUpdate = { clientID: string; changes: unknown };
// Updates that follow each other, the first one made on top of `version`.
export type CodeUpdates = { version: number; updates: CodeUpdate[] };

export type CollabChannel = {
  // Resolves to true when the server accepted the updates.
  push: (version: number, updates: CodeUpdate[]) => Promise<boolean>;
  // Asks for everything after `version`; the answer comes to the listener.
  pull: (version: number) => void;
  // Calls `listener` for accepted updates. Returns the function to stop.
  listen: (listener: (batch: CodeUpdates) => void) => () => void;
};

export function collabSync(version: number, channel: CollabChannel): Extension {
  const plugin = ViewPlugin.fromClass(
    class {
      private pushing = false;
      private destroyed = false;
      private retry: ReturnType<typeof setTimeout> | undefined;
      private readonly stopListening: () => void;

      constructor(private readonly view: EditorView) {
        this.stopListening = channel.listen((batch) => this.receive(batch));
        // Catch up on anything accepted while this editor was being created.
        channel.pull(version);
      }

      update(update: ViewUpdate) {
        // Also runs when the role changes from guest to editor.
        if (update.docChanged || update.startState.readOnly) this.push();
      }

      destroy() {
        this.destroyed = true;
        clearTimeout(this.retry);
        this.stopListening();
      }

      private receive({ version, updates }: CodeUpdates) {
        if (this.destroyed) return;
        const have = getSyncedVersion(this.view.state);
        // We missed something in between: ask for it.
        if (version > have) return channel.pull(have);

        const fresh = updates.slice(have - version);
        if (fresh.length === 0) return;
        this.view.dispatch(
          receiveUpdates(
            this.view.state,
            fresh.map((update) => ({
              clientID: update.clientID,
              changes: ChangeSet.fromJSON(update.changes),
            })),
          ),
        );
        this.push();
      }

      private async push() {
        const { state } = this.view;
        const updates = sendableUpdates(state);
        if (this.pushing || state.readOnly || updates.length === 0) return;

        this.pushing = true;
        clearTimeout(this.retry);
        const sentVersion = getSyncedVersion(state);
        const accepted = await channel
          .push(
            sentVersion,
            updates.map((update) => ({
              clientID: update.clientID,
              changes: update.changes.toJSON(),
            })),
          )
          .catch(() => false);
        this.pushing = false;
        if (this.destroyed) return;

        // Accepted: send what was typed meanwhile. Refused: we were behind.
        // Usually the missing changes arrived before the refusal, so send
        // again right away; otherwise wait a moment for them.
        const caughtUp = getSyncedVersion(this.view.state) !== sentVersion;
        if (accepted || caughtUp) this.push();
        else this.retry = setTimeout(() => this.push(), RETRY_MS);
      }
    },
  );

  // The server refuses code that is too long, so don't let it be typed.
  const lengthLimit = EditorState.transactionFilter.of((tr) =>
    tr.docChanged && tr.newDoc.length > MAX_CODE_LENGTH ? [] : tr,
  );

  return [collab({ startVersion: version }), lengthLimit, plugin];
}
