import { useCallback, useEffect, useState } from "react";
import { roomsApi } from "./rooms.api";
import type { Room, RoomRole } from "./rooms.types";

export function useRoom(roomId: number) {
  const [room, setRoom] = useState<Room | null>(null);
  const [role, setRole] = useState<RoomRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await roomsApi.getOne(roomId);
      setRoom(result.room);
      setRole(result.role);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { room, role, isLoading, error, reload: load };
}
