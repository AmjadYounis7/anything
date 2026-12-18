import { ChoiceGroup, EmptyState, LoadingRows } from "@/components/ui";
import type { Room } from "@/features/room/rooms.types";
import {
  EMPTY_FILTER_TITLE,
  FILTER_OPTIONS,
  type RoomFilter,
} from "../dashboard.config";
import { RoomCard } from "./RoomCard";

type RoomListProps = {
  rooms: Room[];
  isLoading: boolean;
  filter: RoomFilter;
  onFilterChange: (filter: RoomFilter) => void;
};

function RoomListBody({
  rooms,
  isLoading,
  filter,
}: Omit<RoomListProps, "onFilterChange">) {
  if (isLoading) return <LoadingRows rows={4} label="Loading your rooms" />;
  if (rooms.length === 0)
    return <EmptyState title={EMPTY_FILTER_TITLE[filter]} />;

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </ul>
  );
}

export function RoomList({
  rooms,
  isLoading,
  filter,
  onFilterChange,
}: RoomListProps) {
  return (
    <section aria-labelledby="rooms-h" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="rooms-h"
          className="font-display text-3xl font-semibold tracking-[-0.025em]"
        >
          Rooms you’re in
        </h2>
        <ChoiceGroup<RoomFilter>
          legend="Show rooms"
          hideLegend
          value={filter}
          onChange={onFilterChange}
          options={FILTER_OPTIONS}
        />
      </div>
      <RoomListBody rooms={rooms} isLoading={isLoading} filter={filter} />
    </section>
  );
}
