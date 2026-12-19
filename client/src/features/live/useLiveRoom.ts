import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { RemoteCursor } from "@/features/editor/remoteCursors";
import type { RoomRole } from "@/features/room/rooms.types";

export type OnlineUser = { id: number; username: string; role: RoomRole };

// Things other people changed that the page should react to.
export type RoomEvents = {
  onRoomChanged: () => void;
  onCommentsChanged: () => void;
  onRemoved: () => void;
};

type JoinReply = { error?: string; code?: string };

// Joins the room over the socket and keeps code, people online and their
// cursors in sync. Saving happens on the server a moment after typing stops.
export function useLiveRoom(roomId: number, events: RoomEvents) {
  const [code, setCode] = useState<string | null>(null);
  const [online, setOnline] = useState<OnlineUser[]>([]);
  const [cursors, setCursors] = useState<RemoteCursor[]>([]);
  const [error, setError] = useState("");
  const handlers = useRef(events);
  handlers.current = events;

  useEffect(() => {
    const socket = getSocket();

    const join = () =>
      socket.emit("room:join", roomId, (reply: JoinReply) => {
        if (reply.error) return setError(reply.error);
        setError("");
        setCode(reply.code ?? "");
      });

    const onCursor = (cursor: RemoteCursor) =>
      setCursors((all) => [...all.filter((c) => c.id !== cursor.id), cursor]);
    const onCursorGone = (userId: number) =>
      setCursors((all) => all.filter((c) => c.id !== userId));
    const roomChanged = () => handlers.current.onRoomChanged();
    const commentsChanged = () => handlers.current.onCommentsChanged();
    const removed = () => handlers.current.onRemoved();

    socket.on("connect", join); // also runs again after a reconnect
    socket.on("code:update", setCode);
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
      socket.off("connect", join);
      socket.off("code:update", setCode);
      socket.off("presence", setOnline);
      socket.off("cursor:update", onCursor);
      socket.off("cursor:remove", onCursorGone);
      socket.off("room:updated", roomChanged);
      socket.off("members:changed", roomChanged);
      socket.off("comments:changed", commentsChanged);
      socket.off("room:removed", removed);
      socket.off("room:deleted", removed);
    };
  }, [roomId]);

  const changeCode = useCallback((next: string) => {
    setCode(next);
    getSocket().emit("code:change", next);
  }, []);

  const moveCursor = useCallback((head: number) => {
    getSocket().emit("cursor:move", head);
  }, []);

  return { code, online, cursors, error, changeCode, moveCursor };
}
