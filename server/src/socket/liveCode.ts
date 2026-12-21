import { randomUUID } from "node:crypto";
import { ChangeSet, Text } from "@codemirror/state";
import { roomRepository } from "@/repositories/room.repository";

// The latest code of each open room lives in memory and is written to the
// database a moment after people stop typing (autosave).
//
// People type at the same time, so nobody sends the whole text. Each client
// sends small changes ("insert X at 12") together with the version it had.
// Changes are accepted only on top of the newest version, so two people can
// never overwrite each other: the one who is behind gets the missing changes
// first, moves its own change over them, and sends it again.
const SAVE_DELAY_MS = 1500;
export const MAX_CODE_LENGTH = 200_000;
const MAX_UPDATES_PER_PUSH = 500;
const MAX_HISTORY = 5000;

// One accepted change, as sent to clients (changes is ChangeSet JSON).
export type CodeUpdate = { clientID: string; changes: unknown };

type LiveRoom = {
  doc: Text;
  // Changes when the room is opened again, so a client that reconnects
  // knows its version numbers no longer mean anything.
  session: string;
  // Version of the first update still kept in `updates`.
  base: number;
  updates: CodeUpdate[];
  timer?: NodeJS.Timeout;
};

const rooms = new Map<number, LiveRoom>();

const version = (live: LiveRoom) => live.base + live.updates.length;
const snapshot = (live: LiveRoom) => ({
  code: live.doc.toString(),
  version: version(live),
  session: live.session,
});

async function save(roomId: number) {
  const live = rooms.get(roomId);
  if (!live?.timer) return; // nothing changed since the last save
  clearTimeout(live.timer);
  live.timer = undefined;
  try {
    await roomRepository.saveCode(roomId, live.doc.toString());
  } catch (error) {
    console.error(`Autosave failed for room ${roomId}:`, error);
  }
}

function parseUpdates(raw: unknown): CodeUpdate[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  if (raw.length > MAX_UPDATES_PER_PUSH) return null;
  for (const update of raw) {
    if (typeof update?.clientID !== "string" || update.clientID.length > 64)
      return null;
  }
  return raw.map(({ clientID, changes }) => ({ clientID, changes }));
}

export const liveCode = {
  // Opens the room with the saved code, or returns it if it is already open.
  open(roomId: number, savedCode: string) {
    let live = rooms.get(roomId);
    if (!live) {
      live = {
        doc: Text.of(savedCode.split(/\r\n?|\n/)),
        session: randomUUID(),
        base: 0,
        updates: [],
      };
      rooms.set(roomId, live);
    }
    return snapshot(live);
  },

  // Applies changes made on top of `clientVersion`. Returns the accepted
  // updates, or null when the client is behind or sent something invalid.
  push(roomId: number, clientVersion: unknown, rawUpdates: unknown) {
    const live = rooms.get(roomId);
    const updates = parseUpdates(rawUpdates);
    if (!live || !updates || clientVersion !== version(live)) return null;

    let doc = live.doc;
    try {
      for (const update of updates) {
        const changes = ChangeSet.fromJSON(update.changes);
        if (changes.length !== doc.length) return null;
        doc = changes.apply(doc);
      }
    } catch {
      return null;
    }
    if (doc.length > MAX_CODE_LENGTH) return null;

    live.doc = doc;
    live.updates.push(...updates);
    if (live.updates.length > MAX_HISTORY) {
      const drop = live.updates.length - MAX_HISTORY / 2;
      live.updates.splice(0, drop);
      live.base += drop;
    }
    clearTimeout(live.timer);
    live.timer = setTimeout(() => void save(roomId), SAVE_DELAY_MS);
    return { version: clientVersion, updates };
  },

  // What a client missed since `clientVersion`. When that can't be told
  // (another session, or too far behind) it gets the whole code again.
  pull(roomId: number, session: unknown, clientVersion: unknown) {
    const live = rooms.get(roomId);
    if (!live) return null;
    const known =
      session === live.session &&
      typeof clientVersion === "number" &&
      Number.isInteger(clientVersion) &&
      clientVersion >= live.base &&
      clientVersion <= version(live);
    if (!known) return { reset: snapshot(live) };
    return {
      version: clientVersion,
      updates: live.updates.slice(clientVersion - live.base),
    };
  },

  // Writes pending changes to the database now.
  save,

  // Forgets the room. Save first, unless the room was deleted.
  discard(roomId: number) {
    clearTimeout(rooms.get(roomId)?.timer);
    rooms.delete(roomId);
  },
};
