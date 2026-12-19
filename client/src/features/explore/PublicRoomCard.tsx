import { useState } from "react";
import { useNavigate } from "react-router";
import { Button, LinkButton, RoleBadge, useToast } from "@/components/ui";
import { plural, timeAgoInline } from "@/lib/format";
import { roomsApi } from "@/features/room/rooms.api";
import { languageLabel } from "@/features/room/rooms.config";
import type { PublicRoom } from "@/features/room/rooms.types";

export function PublicRoomCard({ room }: { room: PublicRoom }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [isJoining, setIsJoining] = useState(false);

  async function join() {
    setIsJoining(true);
    try {
      await roomsApi.joinPublic(room.id);
      showToast(`You joined "${room.name}" as a Guest.`);
      navigate(`/rooms/${room.id}`);
    } catch (err) {
      showToast((err as Error).message, "error");
      setIsJoining(false);
    }
  }

  return (
    <li className="border-line bg-surface rounded-panel flex flex-col gap-3 border p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg leading-tight font-semibold">{room.name}</h3>
        {room.myRole && <RoleBadge role={room.myRole} />}
      </div>
      {room.description && (
        <p className="text-ink-2 line-clamp-2 text-sm">{room.description}</p>
      )}
      <p className="text-muted mt-auto text-sm">
        {languageLabel(room.mainLanguage)} · by {room.ownerName} ·{" "}
        {plural(room.memberCount, "member")} · updated{" "}
        {timeAgoInline(room.updatedAt)}
      </p>
      {room.myRole ? (
        <LinkButton to={`/rooms/${room.id}`} variant="outline" size="sm">
          Open room
        </LinkButton>
      ) : (
        <Button size="sm" loading={isJoining} onClick={join}>
          Join as Guest
        </Button>
      )}
    </li>
  );
}
