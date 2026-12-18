import { useParams } from "react-router";
import { useTitle } from "@/lib/useTitle";
import { AppPage } from "@/components/layout/AppPage";
import { Button, ErrorState, LinkButton, Skeleton } from "@/components/ui";
import { CodeViewer } from "@/features/editor/CodeViewer";
import { RoomHeader } from "@/features/room/components/RoomHeader";
import { RoomMembers } from "@/features/room/components/RoomMembers";
import { useRoom } from "@/features/room/useRoom";

export function RoomPage() {
  const { roomId = "" } = useParams();
  const { room, role, isLoading, error, reload } = useRoom(Number(roomId));
  useTitle(room?.name);

  if (isLoading) {
    return (
      <AppPage wide>
        <Skeleton className="mb-8 h-24 max-w-xl" />
        <Skeleton className="rounded-panel h-[420px]" />
      </AppPage>
    );
  }

  if (error || !room) {
    return (
      <AppPage>
        <ErrorState
          title="We couldn’t open this room"
          detail={error}
          action={
            <div className="flex gap-2">
              <Button variant="outline" onClick={reload}>
                Try again
              </Button>
              <LinkButton to="/dashboard">Go to your dashboard</LinkButton>
            </div>
          }
        />
      </AppPage>
    );
  }

  return (
    <AppPage wide>
      <RoomHeader room={room} role={role} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="edge rounded-panel overflow-hidden [--edge-fill:#060d10]">
          <CodeViewer
            code={room.code}
            language={room.mainLanguage}
            label={`Code of ${room.name}`}
          />
        </div>

        <RoomMembers members={room.members} />
      </div>
    </AppPage>
  );
}
