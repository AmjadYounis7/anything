import { create } from "zustand";
import { roomsApi } from "./rooms.api";
import type { Room, RoomStats } from "./rooms.types";

type RoomsState = {
  rooms: Room[];
  stats: RoomStats | null;
  isLoading: boolean;
  error: string | null;
  loadRooms: () => Promise<void>;
};

export const useRoomsStore = create<RoomsState>()((set) => ({
  rooms: [],
  stats: null,
  isLoading: false,
  error: null,

  async loadRooms() {
    set({ isLoading: true, error: null });
    try {
      const [{ rooms }, { stats }] = await Promise.all([
        roomsApi.list(),
        roomsApi.stats(),
      ]);
      set({ rooms, stats });
    } catch (err) {
      set({ error: (err as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },
}));
