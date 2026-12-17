import { useEffect, useState } from "react";
import { useTitle } from "@/lib/useTitle";
import { Link } from "react-router";
import { useUser } from "@/lib/auth";
import { plural, timeAgoInline } from "@/lib/format";
import { AppPage } from "@/components/AppHeader";
import { CodeThumb } from "@/components/CodeThumb";
import { IconArrow } from "@/components/icons";
import {
  ChoiceGroup,
  EmptyState,
  LinkButton,
  LoadingRows,
  RoleBadge,
  Skeleton,
  spotlight,
} from "@/components/ui";
import { useRoomsStore } from "@/features/room/rooms.store";
import { RoomRole, Room } from "@/features/room/rooms.types";

type Filter = "all" | "owned" | "shared";

export function Dashboard() {
  useTitle("Your rooms");
  const user = useUser();
  const { rooms, stats, isLoading, loadRooms } = useRoomsStore();
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  const shown = rooms.filter((r) =>
    filter === "all"
      ? true
      : filter === "owned"
        ? r.role === RoomRole.Owner
        : r.role !== RoomRole.Owner,
  );

  return (
    <AppPage>
      <div className="relative mb-10 flex flex-col gap-5 sm:mb-12">
        <h1 className="ink-fade font-display relative text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          Your rooms
        </h1>
        {isLoading || !stats ? (
          <Skeleton className="h-8 max-w-2xl" />
        ) : (
          <StatSentence {...stats} />
        )}
      </div>

      {isLoading ? (
        <Skeleton className="rounded-hero mb-12 h-72" />
      ) : (
        rooms[0] && <PickUp room={rooms[0]} uid={user.id} />
      )}

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-12">
          <section aria-labelledby="rooms-h" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="rooms-h"
                className="font-display text-3xl font-semibold tracking-[-0.025em]"
              >
                Rooms you’re in
              </h2>
              <div>
                <ChoiceGroup<Filter>
                  legend="Show rooms"
                  hideLegend
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "all", label: "All" },
                    { value: "owned", label: "Owned by me" },
                    { value: "shared", label: "Shared with me" },
                  ]}
                />
              </div>
            </div>
            {isLoading ? (
              <LoadingRows rows={4} label="Loading your rooms" />
            ) : rooms.length === 0 ? (
              <EmptyState
                title="You’re not in any rooms yet"
                detail="Create a room and invite your team, or ask a teammate to invite you. Invitations show up here."
                action={<LinkButton to="/rooms/new">Create a room</LinkButton>}
              />
            ) : shown.length === 0 ? (
              <EmptyState
                title={
                  filter === "owned"
                    ? "You don’t own any rooms yet"
                    : "Nobody has shared a room with you yet"
                }
                action={<LinkButton to="/rooms/new">Create a room</LinkButton>}
              />
            ) : (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {shown.map((r) => (
                  <RoomCard key={r.id} room={r} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside aria-label="For you" className="flex flex-col gap-12">
          <section aria-labelledby="rev-h" className="flex flex-col gap-4">
            <h2
              id="rev-h"
              className="font-display text-2xl font-semibold tracking-[-0.02em]"
            >
              Reviews waiting for you
            </h2>
            <p className="text-ink-2">
              Nothing to review. When a teammate asks for a review in one of
              your rooms, it shows up here.
            </p>
          </section>

          <section aria-labelledby="act-h" className="flex flex-col gap-2">
            <h2
              id="act-h"
              className="font-display mb-2 text-2xl font-semibold tracking-[-0.02em]"
            >
              Recent activity
            </h2>
            <p className="text-ink-2">
              Edits, comments and invitations in your rooms will show up here.
            </p>
          </section>
        </aside>
      </div>
    </AppPage>
  );
}

function StatSentence({
  owned,
  joined,
  commentsThisWeek,
  commentsOnYourRooms,
}: {
  owned: number;
  joined: number;
  commentsThisWeek: number;
  commentsOnYourRooms: number;
}) {
  const N = ({ n }: { n: number }) => (
    <span className="font-display text-ink text-[1.35em] font-semibold tracking-[-0.02em]">
      {n}
    </span>
  );
  return (
    <p className="text-ink-2 max-w-[52em] text-lg leading-9 sm:text-xl">
      You own <N n={owned} /> {owned === 1 ? "room" : "rooms"} and are a member
      of <N n={joined} /> more. This week you left <N n={commentsThisWeek} />{" "}
      {commentsThisWeek === 1 ? "comment" : "comments"}, and teammates left{" "}
      <N n={commentsOnYourRooms} /> on your rooms.
    </p>
  );
}

function PickUp({ room, uid }: { room: Room; uid: string }) {
  const lines = room.code.split("\n").length;
  const cursorLine = Math.min(5, lines);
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
            <RoleBadge role={room.role as never} />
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
              {plural(room.members.length, "member")}. Saved{" "}
              {timeAgoInline(room.updatedAt)}.
            </span>
            <span className="bg-primary text-canvas inline-flex h-11 items-center gap-2 rounded-full px-5 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_30px_-8px_rgba(60,140,170,.7)] transition-transform group-hover:translate-x-0.5">
              Open room{" "}
              <IconArrow className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
        <div className="border-line/70 bg-canvas/60 relative hidden min-w-0 border-l lg:block">
          <div className="border-line/70 text-muted flex items-center gap-2 border-b px-5 py-3 text-sm">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="bg-line-strong size-2.5 rounded-full" />
              <i className="bg-line-strong size-2.5 rounded-full" />
              <i className="bg-line-strong size-2.5 rounded-full" />
            </span>
            <span className="text-ink-2 ml-2 font-mono text-xs">
              {room.mainLanguage}
            </span>
          </div>
          <CodeThumb
            code={room.code}
            lines={9}
            className="px-3 py-4 text-[13px]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081317] to-transparent"
          />
        </div>
      </Link>
    </section>
  );
}

function RoomCard({ room }: { room: Room }) {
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
            <RoleBadge role={room.role as never} />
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
