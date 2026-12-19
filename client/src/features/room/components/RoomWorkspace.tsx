import { useState } from "react";
import { useNavigate } from "react-router";
import { ErrorState, Skeleton, useToast } from "@/components/ui";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { useComments } from "@/features/comments/useComments";
import { CodeEditor } from "@/features/editor/CodeEditor";
import { useLiveRoom } from "@/features/live/useLiveRoom";
import { canWrite, RoomRole, type Room } from "../rooms.types";
import { RoomHeader } from "./RoomHeader";
import { RoomSettingsDialog } from "./RoomSettingsDialog";
import { RoomSidePanel } from "./RoomSidePanel";

type RoomWorkspaceProps = { room: Room; role: RoomRole; reload: () => void };

// The open room: live editor on the left, people, chat and comments on the right.
export function RoomWorkspace({ room, role, reload }: RoomWorkspaceProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const showToast = useToast();
  const comments = useComments(room.id);
  const [cursorLine, setCursorLine] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const live = useLiveRoom(room.id, {
    onRoomChanged: reload,
    onCommentsChanged: comments.reload,
    onRemoved: () => {
      showToast("You no longer have access to this room.", "error");
      navigate("/dashboard");
    },
  });

  return (
    <>
      <RoomHeader
        room={room}
        role={role}
        onOpenSettings={
          role === RoomRole.Owner ? () => setSettingsOpen(true) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="edge rounded-panel overflow-hidden [--edge-fill:#060d10]">
          {live.error && (
            <ErrorState title="Live editing is off" detail={live.error} />
          )}
          {!live.error && live.code === null && (
            <Skeleton className="h-[480px] rounded-none" />
          )}
          {live.code !== null && (
            <CodeEditor
              code={live.code}
              language={room.mainLanguage}
              readOnly={!canWrite(role)}
              cursors={live.cursors}
              label={`Code of ${room.name}`}
              onChange={live.changeCode}
              onCursorMove={(head, line) => {
                live.moveCursor(head);
                setCursorLine(line);
              }}
            />
          )}
        </div>

        <RoomSidePanel
          room={room}
          role={role}
          myUserId={user.id}
          online={live.online}
          comments={comments}
          cursorLine={cursorLine}
          onMembersChanged={reload}
        />
      </div>

      {settingsOpen && (
        <RoomSettingsDialog
          room={room}
          onSaved={reload}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
