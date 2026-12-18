import { Link } from "react-router";
import { RoleBadge, spotlight } from "@/components/ui";
import { IconArrow } from "@/components/icons";
import type { Room } from "@/features/room/rooms.types";
import { PickUpCode } from "./PickUpCode";
import { RoomMeta } from "./RoomMeta";

export function PickUpRoom({ room }: { room: Room }) {
  return (
    <section aria-labelledby="pick-h" className="mb-14">
      <h2 id="pick-h" className="text-ink-2 mb-4 text-lg font-semibold">
        Pick up where you left off
      </h2>
      <Link
        to={`/rooms/${room.id}`}
        {...spotlight}
        className="group spotlight edge sheen rounded-hero relative grid overflow-hidden [--edge-fill:#081317] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,138,92,.14),transparent)]"
        />
        <div className="relative flex flex-col gap-6 p-7 sm:p-9">
          <div className="flex flex-wrap items-center gap-3">
            <RoleBadge role={room.role} />
            <span className="text-muted text-sm">
              {room.mainLanguage}, {room.visibility}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <p className="font-display text-4xl leading-[1] font-bold tracking-[-0.035em] sm:text-5xl">
              {room.name}
            </p>
            {room.description && (
              <p className="text-ink-2 max-w-[34em]">{room.description}</p>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-5">
            <span className="text-ink-2 text-sm">
              <RoomMeta room={room} />
            </span>
            <span className="bg-primary text-canvas inline-flex h-11 items-center gap-2 rounded-full px-5 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_30px_-8px_rgba(60,140,170,.7)] transition-transform group-hover:translate-x-0.5">
              Open room <IconArrow className="size-4" />
            </span>
          </div>
        </div>
        <PickUpCode room={room} />
      </Link>
    </section>
  );
}
