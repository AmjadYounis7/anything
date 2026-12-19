import { roomRepository } from "@/repositories/room.repository";

// The latest code of each open room lives in memory and is written to the
// database a moment after people stop typing (autosave).
const SAVE_DELAY_MS = 1500;

type LiveRoom = { code: string; timer?: NodeJS.Timeout };
const rooms = new Map<number, LiveRoom>();

async function save(roomId: number) {
  const live = rooms.get(roomId);
  if (!live) return;
  clearTimeout(live.timer);
  live.timer = undefined;
  try {
    await roomRepository.saveCode(roomId, live.code);
  } catch (error) {
    console.error(`Autosave failed for room ${roomId}:`, error);
  }
}

export const liveCode = {
  get(roomId: number) {
    return rooms.get(roomId)?.code;
  },

  set(roomId: number, code: string) {
    const live = rooms.get(roomId) ?? { code };
    live.code = code;
    clearTimeout(live.timer);
    live.timer = setTimeout(() => void save(roomId), SAVE_DELAY_MS);
    rooms.set(roomId, live);
  },

  // Saves right away and forgets the room (last person left).
  async close(roomId: number) {
    await save(roomId);
    rooms.delete(roomId);
  },

  // The room was deleted, so there is nothing to save.
  discard(roomId: number) {
    clearTimeout(rooms.get(roomId)?.timer);
    rooms.delete(roomId);
  },
};
