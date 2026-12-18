import type { RoomStats } from "@/features/room/rooms.types";

function Number({ value }: { value: number }) {
  return (
    <span className="font-display text-ink text-[1.35em] font-semibold tracking-[-0.02em]">
      {value}
    </span>
  );
}

export function StatSentence({ stats }: { stats: RoomStats }) {
  const { owned, joined, commentsThisWeek, commentsOnYourRooms } = stats;

  return (
    <p className="text-ink-2 max-w-[52em] text-lg leading-9 sm:text-xl">
      You own <Number value={owned} /> {owned === 1 ? "room" : "rooms"} and are
      a member of <Number value={joined} /> more. This week you left{" "}
      <Number value={commentsThisWeek} />{" "}
      {commentsThisWeek === 1 ? "comment" : "comments"}, and teammates left{" "}
      <Number value={commentsOnYourRooms} /> on your rooms.
    </p>
  );
}
