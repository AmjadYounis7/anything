
import { Avatar, RoleBadge } from "@/components/ui";
import type { RoomMember } from "../rooms.types";

type RoomMembersProps = {
  members: RoomMember[];
};

export function RoomMembers({ members }: RoomMembersProps) {
  return (
    <section className="border-line bg-surface rounded-panel border p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">
          Members
        </h2>
        <span className="text-muted text-sm">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </div>

      {members.length === 0 ? (
        <p className="text-muted text-sm">No members yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {members.map((member) => (
            <li
              key={member.userId}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar
                  name={`User ${member.userId}`}
                />
                <span className="text-sm font-medium">
                  User {member.userId}
                </span>
              </div>

              <RoleBadge role={member.role} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
