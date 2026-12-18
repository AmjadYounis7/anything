import { Link } from "react-router";
import { RoleBadge, spotlight } from "@/components/ui";
import { CodeThumb } from "@/components/CodeThumb";
import { plural, timeAgoInline } from "@/lib/format";
import type { Room } from "@/features/room/rooms.types";

export function RoomCard({ room }: { room: Room }) {
  return (
    <li>
      <Link
        to={`/rooms/${room.id}`}
        {...spotlight}
        className="group spotlight edge relative flex h-full flex-col overflow-hidden rounded-[20px] transition-transform duration-300 [--edge-fill:#0a1518] hover:-translate-y-1"
      >
        <div className="border-line/70 bg-canvas/70 relative h-32 overflow-hidden border-b">
          <CodeThumb
            code={room.code}
            lines={6}
            className="px-2 pt-3 text-[11.5px] opacity-80 transition-opacity group-hover:opacity-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0a1518] to-transparent"
          />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="text-lg leading-tight font-semibold group-hover:underline">
              {room.name}
            </span>
            <RoleBadge role={room.role} />
          </div>
          <div className="mt-auto flex items-end justify-between gap-3">
            <span className="text-muted text-sm">
              {room.mainLanguage}, {room.visibility}. Saved{" "}
              {timeAgoInline(room.updatedAt)}.
            </span>
            <span className="text-muted text-xs">
              {plural(room.members.length, "member")}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
