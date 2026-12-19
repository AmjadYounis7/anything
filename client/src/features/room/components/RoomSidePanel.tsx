import { useState } from "react";
import { ChoiceGroup } from "@/components/ui";
import { ChatPanel } from "@/features/chat/ChatPanel";
import { CommentsPanel } from "@/features/comments/CommentsPanel";
import type { useComments } from "@/features/comments/useComments";
import type { OnlineUser } from "@/features/live/useLiveRoom";
import { canWrite, RoomRole, type Room } from "../rooms.types";
import { RoomMembers } from "./RoomMembers";

type Tab = "people" | "chat" | "comments";

const TABS: { value: Tab; label: string }[] = [
  { value: "people", label: "People" },
  { value: "chat", label: "Chat" },
  { value: "comments", label: "Comments" },
];

type RoomSidePanelProps = {
  room: Room;
  role: RoomRole;
  myUserId: number;
  online: OnlineUser[];
  comments: ReturnType<typeof useComments>;
  cursorLine: number;
  onMembersChanged: () => void;
};

export function RoomSidePanel(props: RoomSidePanelProps) {
  const { room, role, myUserId, online, comments, cursorLine } = props;
  const [tab, setTab] = useState<Tab>("people");
  const isOwner = role === RoomRole.Owner;

  return (
    <section className="border-line bg-surface rounded-panel flex flex-col gap-5 border p-5">
      <ChoiceGroup<Tab>
        legend="Room panel"
        hideLegend
        value={tab}
        options={TABS}
        onChange={setTab}
      />
      {tab === "people" && (
        <RoomMembers
          room={room}
          isOwner={isOwner}
          online={online}
          onChanged={props.onMembersChanged}
        />
      )}
      {tab === "chat" && (
        <ChatPanel roomId={room.id} canSend={canWrite(role)} />
      )}
      {tab === "comments" && (
        <CommentsPanel
          comments={comments}
          cursorLine={cursorLine}
          canComment={canWrite(role)}
          isOwner={isOwner}
          myUserId={myUserId}
        />
      )}
    </section>
  );
}
