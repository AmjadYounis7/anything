import { useEffect, useRef, useState, type RefObject } from 'react';
import { userById } from '@/lib/api';
import type { RemoteCursor } from '@/features/editor/collab';
import type { CodeEditorHandle } from '@/features/editor/CodeEditor';

/**
 * Who is online in a room and where their cursors are.
 *
 * In the real app this comes from Socket.IO: `presence:update` events carry
 * { userId, cursor } and `code:change` events carry CodeMirror changes, which
 * go to `editor.applyRemote`. Here a small script plays two teammates in the
 * sample room so the screen shows what live editing looks like.
 */

interface Peer {
  userId: string;
  /** Text the cursor sits after; the cursor follows it when the file changes. */
  anchor: string;
  /** What this person types and erases, in a loop. */
  typing?: string;
}

const SCRIPT: Record<string, Peer[]> = {
  'retry-with-backoff': [
    { userId: 'u-mara', anchor: 'await sleep(jitter(baseDelay * 2 ** i));' },
    { userId: 'u-theo', anchor: 'return ms * (0.5 + Math.random() / 2);', typing: ' // spread clients out' },
  ],
};
/** Online but not editing: guests watch, they have no cursor. */
const WATCHING: Record<string, string[]> = { 'retry-with-backoff': ['u-ines'] };

export interface Presence {
  online: string[];
  cursors: RemoteCursor[];
  lines: Record<string, number>;
}

export function usePresence(roomId: string, meId: string, editor: RefObject<CodeEditorHandle | null>, live: boolean): Presence {
  const [presence, setPresence] = useState<Presence>({ online: [meId], cursors: [], lines: {} });
  const typed = useRef<Record<string, number>>({});
  const tick = useRef(0);

  useEffect(() => {
    const peers = (SCRIPT[roomId] ?? []).filter((p) => p.userId !== meId);
    const watching = (WATCHING[roomId] ?? []).filter((id) => id !== meId);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    typed.current = {};

    const step = () => {
      const ed = editor.current;
      if (!ed) return;
      tick.current++;
      const cursors: RemoteCursor[] = [];
      const lines: Record<string, number> = {};
      for (const p of peers) {
        const doc = ed.doc();
        const at = doc.indexOf(p.anchor);
        if (at < 0) continue;
        let pos = at + p.anchor.length;
        if (p.typing && live && !still) {
          const n = typed.current[p.userId] ?? 0;
          const cycle = p.typing.length * 2 + 40;
          const phase = tick.current % cycle;
          const want = phase < p.typing.length ? phase + 1 : phase < p.typing.length + 40 ? p.typing.length : Math.max(0, cycle - phase - 1);
          if (want > n) ed.applyRemote({ from: pos + n, insert: p.typing.slice(n, want) });
          if (want < n) ed.applyRemote({ from: pos + want, to: pos + n });
          typed.current[p.userId] = want;
          pos += want;
        }
        const user = userById(p.userId)!;
        cursors.push({ id: user.id, name: user.username, color: user.color, pos });
        lines[user.id] = ed.doc().slice(0, pos).split('\n').length;
      }
      const midLine = lines['u-mara'];
      watching.forEach((id) => { if (midLine) lines[id] = midLine; });
      setPresence({ online: [meId, ...peers.map((p) => p.userId), ...watching], cursors, lines });
    };

    step();
    const timer = setInterval(step, 140);
    return () => clearInterval(timer);
  }, [roomId, meId, editor, live]);

  return presence;
}
