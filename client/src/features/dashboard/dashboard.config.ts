import { RoomRole, type Room } from "@/features/room/rooms.types";

export type RoomFilter = "all" | "owned" | "shared";

export const FILTER_OPTIONS: { value: RoomFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "owned", label: "Owned by me" },
  { value: "shared", label: "Shared with me" },
];

export const EMPTY_FILTER_TITLE: Record<RoomFilter, string> = {
  all: "You’re not in any rooms yet",
  owned: "You don’t own any rooms yet",
  shared: "Nobody has shared a room with you yet",
};

export function filterRooms(rooms: Room[], filter: RoomFilter) {
  if (filter === "owned")
    return rooms.filter((room) => room.role === RoomRole.Owner);
  if (filter === "shared")
    return rooms.filter((room) => room.role !== RoomRole.Owner);
  return rooms;
}
