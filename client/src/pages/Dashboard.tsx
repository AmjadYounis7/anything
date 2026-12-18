import { useTitle } from "@/lib/useTitle";
import { AppPage } from "@/components/layout/AppPage";
import { Button, ErrorState, Skeleton } from "@/components/ui";
import { PickUpRoom } from "@/features/dashboard/components/PickUpRoom";
import { RoomList } from "@/features/dashboard/components/RoomList";
import { StatSentence } from "@/features/dashboard/components/StatSentence";
import { useDashboard } from "@/features/dashboard/useDashboard";

export function Dashboard() {
  useTitle("Your rooms");
  const dashboard = useDashboard();
  const { stats, isLoading, error, latestRoom } = dashboard;

  return (
    <AppPage>
      <div className="relative mb-10 flex flex-col gap-5 sm:mb-12">
        <h1 className="ink-fade font-display relative text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          Your rooms
        </h1>
        {isLoading || !stats ? (
          <Skeleton className="h-8 max-w-2xl" />
        ) : (
          <StatSentence stats={stats} />
        )}
      </div>

      {error && (
        <ErrorState
          title="We couldn’t load your rooms"
          detail={error}
          action={
            <Button variant="outline" onClick={dashboard.reload}>
              Try again
            </Button>
          }
        />
      )}

      {isLoading && <Skeleton className="rounded-hero mb-12 h-72" />}
      {!isLoading && latestRoom && <PickUpRoom room={latestRoom} />}

      <RoomList
        rooms={dashboard.shownRooms}
        isLoading={isLoading}
        filter={dashboard.filter}
        onFilterChange={dashboard.setFilter}
      />
    </AppPage>
  );
}
