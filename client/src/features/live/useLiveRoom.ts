import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import type {
  CodeUpdate,
  CodeUpdates,
  CollabChannel,
} from "@/features/editor/collabSync";
import type { RemoteCursor } from "@/features/editor/remoteCursors";
import type { RoomRole } from "@/features/room/rooms.types";

export type OnlineUser = { id: number; username: string; role: RoomRole };

// Things other people changed that the page should react to.
export type RoomEvents = {
  onRoomChanged: () => void;
  onCommentsChanged: () => void;
  onRemoved: () => void;
};

// The code of the room at one moment. The editor starts from it and then
// follows the changes. `id` is new for every snapshot, so it works as a key.
export type CodeSnapshot = {
  id: number;
  code: string;
  version: number;
  session: string;
};

type ServerSnapshot = Omit<CodeSnapshot, "id">;
type JoinReply = { error?: string } & Partial<ServerSnapshot>;
type PullReply = Partial<CodeUpdates> & { reset?: ServerSnapshot };

const PUSH_TIMEOUT_MS = 5000;

// Joins the room over the socket and keeps code, people online and their
// cursors in sync. Saving happens on the server a moment after typing stops.
export function useLiveRoom(roomId: number, events: RoomEvents) {
  const [snapshot, setSnapshot] = useState<CodeSnapshot | null>(null);
  const [online, setOnline] = useState<OnlineUser[]>([]);
  const [cursors, setCursors] = useState<RemoteCursor[]>([]);
  const [error, setError] = useState("");
  const handlers = useRef(events);
  handlers.current = events;
  const session = useRef("");
  const listeners = useRef(new Set<(batch: CodeUpdates) => void>()).current;

  const startFrom = useCallback((next: ServerSnapshot) => {
    session.current = next.session;
    setSnapshot((old) => ({ ...next, id: (old?.id ?? 0) + 1 }));
  }, []);

  const deliver = useCallback(
    (batch: CodeUpdates) => listeners.forEach((listener) => listener(batch)),
    [listeners],
  );

  // How the editor talks to the server.
  const channel = useMemo<CollabChannel>(
    () => ({
      push: (version: number, updates: CodeUpdate[]) =>
        new Promise((resolve) => {
          getSocket()
            .timeout(PUSH_TIMEOUT_MS)
            .emit(
              "code:push",
              version,
              updates,
              (failed: Error | null, reply?: { ok?: boolean }) =>
                resolve(!failed && reply?.ok === true),
            );
        }),

      pull: (version: number) => {
        getSocket().emit(
          "code:pull",
          session.current,
          version,
          (reply: PullReply) => {
            if (reply.reset) startFrom(reply.reset);
            else if (reply.updates && typeof reply.version === "number") {
              deliver({ version: reply.version, updates: reply.updates });
            }
          },
        );
      },

      listen: (listener) => {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
    }),
    [listeners, deliver, startFrom],
  );

  useEffect(() => {
    const socket = getSocket();

    const join = () =>
      socket.emit("room:join", roomId, (reply: JoinReply) => {
        if (reply.error) return setError(reply.error);
        setError("");
        const { code, version, session: id } = reply;
        if (code === undefined || version === undefined || !id) return;

        // Back after a short disconnect: the editor keeps its text and only
        // fetches what it missed. Otherwise it starts from the fresh code.
        if (id === session.current) deliver({ version, updates: [] });
        else startFrom({ code, version, session: id });
      });

    const onCursor = (cursor: RemoteCursor) =>
      setCursors((all) => [...all.filter((c) => c.id !== cursor.id), cursor]);
    const onCursorGone = (userId: number) =>
      setCursors((all) => all.filter((c) => c.id !== userId));
    const roomChanged = () => handlers.current.onRoomChanged();
    const commentsChanged = () => handlers.current.onCommentsChanged();
    const removed = () => handlers.current.onRemoved();

    socket.on("connect", join); // also runs again after a reconnect
    socket.on("code:updates", deliver);
    socket.on("presence", setOnline);
    socket.on("cursor:update", onCursor);
    socket.on("cursor:remove", onCursorGone);
    socket.on("room:updated", roomChanged);
    socket.on("members:changed", roomChanged);
    socket.on("comments:changed", commentsChanged);
    socket.on("room:removed", removed);
    socket.on("room:deleted", removed);
    if (socket.connected) join();

    return () => {
      socket.emit("room:leave");
      session.current = "";
      socket.off("connect", join);
      socket.off("code:updates", deliver);
      socket.off("presence", setOnline);
      socket.off("cursor:update", onCursor);
      socket.off("cursor:remove", onCursorGone);
      socket.off("room:updated", roomChanged);
      socket.off("members:changed", roomChanged);
      socket.off("comments:changed", commentsChanged);
      socket.off("room:removed", removed);
      socket.off("room:deleted", removed);
    };
  }, [roomId, deliver, startFrom]);

  const moveCursor = useCallback((head: number) => {
    getSocket().emit("cursor:move", head);
  }, []);

  return { snapshot, channel, online, cursors, error, moveCursor };
}
