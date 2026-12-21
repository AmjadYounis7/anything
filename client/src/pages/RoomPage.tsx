import { useParams } from "react-router";
import { useTitle } from "@/lib/useTitle";
import { AppPage } from "@/components/layout/AppPage";
import { Button, ErrorState, LinkButton, Skeleton } from "@/components/ui";
import { RoomWorkspace } from "@/features/room/components/RoomWorkspace";
import { useRoom } from "@/features/room/useRoom";

export default function RoomPage() {
  const { roomId = "" } = useParams();
  const { room, role, isLoading, error, reload } = useRoom(Number(roomId));
  useTitle(room?.name);

  if (isLoading) {
    return (
      <AppPage wide>
        <Skeleton className="mb-8 h-24 max-w-xl" />
        <Skeleton className="rounded-panel h-120" />
      </AppPage>
    );
  }

  if (error || !room || !role) {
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
      <RoomWorkspace room={room} role={role} reload={reload} />
    </AppPage>
  );
}
