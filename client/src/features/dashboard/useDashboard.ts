import { useEffect, useState } from "react";
import { useRoomsStore } from "@/features/room/rooms.store";
import { filterRooms, type RoomFilter } from "./dashboard.config";

export function useDashboard() {
  const { rooms, stats, isLoading, error, loadRooms } = useRoomsStore();
  const [filter, setFilter] = useState<RoomFilter>("all");

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  return {
    rooms,
    shownRooms: filterRooms(rooms, filter),
    latestRoom: rooms[0],
    stats,
    isLoading,
    error,
    filter,
    setFilter,
    reload: loadRooms,
  };
}
