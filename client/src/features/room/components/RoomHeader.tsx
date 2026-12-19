import { Button, RoleBadge } from "@/components/ui";
import { timeAgoInline } from "@/lib/format";
import { languageLabel } from "../rooms.config";
import type { Room, RoomRole } from "../rooms.types";

type RoomHeaderProps = {
  room: Room;
  role: RoomRole | null;
  onOpenSettings?: () => void;
};

export function RoomHeader({ room, role, onOpenSettings }: RoomHeaderProps) {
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
      {onOpenSettings && (
        <Button variant="outline" onClick={onOpenSettings}>
          Room settings
        </Button>
      )}
    </div>
  );
}
