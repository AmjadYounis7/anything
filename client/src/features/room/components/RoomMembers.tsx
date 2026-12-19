import { Avatar, Button, RoleBadge, useToast } from "@/components/ui";
import type { OnlineUser } from "@/features/live/useLiveRoom";
import { userColor } from "@/lib/userColor";
import { INVITE_ROLE_OPTIONS } from "../rooms.config";
import { roomsApi } from "../rooms.api";
import { RoomRole, type Room } from "../rooms.types";
import { InviteForm } from "./InviteForm";

type RoomMembersProps = {
  room: Room;
  isOwner: boolean;
  online: OnlineUser[];
  onChanged: () => void;
};

export function RoomMembers({
  room,
  isOwner,
  online,
  onChanged,
}: RoomMembersProps) {
  const showToast = useToast();
  const onlineIds = new Set(online.map((user) => user.id));

  async function run(action: Promise<{ message: string }>) {
    try {
      showToast((await action).message);
      onChanged();
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted text-sm">
        {onlineIds.size} of {room.members.length} online now
      </p>
      <ul className="flex flex-col gap-3">
        {room.members.map((member) => {
          const canManage = isOwner && member.role !== RoomRole.Owner;
          return (
            <li
              key={member.userId}
              className="flex flex-wrap items-center gap-3"
            >
              <Avatar
                name={member.username}
                color={userColor(member.userId)}
                online={onlineIds.has(member.userId)}
                size={32}
              />
              <span className="min-w-0 flex-1 truncate font-medium">
                {member.username}
              </span>
              {canManage ? (
                <select
                  value={member.role}
                  aria-label={`Role of ${member.username}`}
                  onChange={(event) =>
                    run(
                      roomsApi.changeRole(
                        room.id,
                        member.userId,
                        event.target.value as RoomRole,
                      ),
                    )
                  }
                  className="rounded-control border-line-strong bg-canvas h-9 border px-2 text-sm"
                >
                  {INVITE_ROLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <RoleBadge role={member.role} />
              )}
              {canManage && (
                <Button
                  size="sm"
                  variant="quiet"
                  onClick={() =>
                    run(roomsApi.removeMember(room.id, member.userId))
                  }
                >
                  Remove
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {isOwner && <InviteForm roomId={room.id} />}
    </div>
  );
}
