import { Button, RoleBadge } from "@/components/ui";
import { timeAgoInline } from "@/lib/format";
import { languageLabel } from "../rooms.config";
import type { Room, RoomRole } from "../rooms.types";
import { useEffect } from "react";
type RoomHeaderProps = {
  room: Room;
  role: RoomRole | null;
  canRun: boolean;
  running: boolean;
  // Missing for guests, who can't run code.
  onRun?: () => void;
  onOpenSettings?: () => void;
  onLeave?: () => void;
};

export function RoomHeader({
  room,
  role,
  canRun,
  running,
  onRun,
  onOpenSettings,
  onLeave,
}: RoomHeaderProps) {
  // Alt + N runs the code, same as clicking Run.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // event.code, not event.key: on Mac, Alt + N types "˜" so key would not be "n".
      if (event.altKey && event.code === "KeyN") {
        event.preventDefault();
        if (canRun && !running && !event.repeat) onRun?.();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canRun, running, onRun]);

  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {role && <RoleBadge role={role} />}
          <span className="text-muted text-sm">
            {languageLabel(room.mainLanguage)}, {room.visibility}. Changes save
            by themselves. Last saved {timeAgoInline(room.updatedAt)}.
          </span>
        </div>
        <h1 className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-6xl">
          {room.name}
        </h1>
        {room.description && (
          <p className="text-ink-2 max-w-[60ch] text-lg">{room.description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {onRun && (
          <Button disabled={!canRun} loading={running} onClick={onRun}>
            Run
          </Button>
        )}
        {onRun &&
          room.mainLanguage !== "python" &&
          room.mainLanguage !== "javascript" && (
            <span className="text-muted hidden text-sm sm:inline">
              Run supports Python and JavaScript rooms.
            </span>
          )}
        {onOpenSettings && (
          <Button variant="outline" onClick={onOpenSettings}>
            Room settings
          </Button>
        )}
        {onLeave && (
          <Button variant="outline" onClick={onLeave}>
            Leave room
          </Button>
        )}
      </div>
    </div>
  );
}
