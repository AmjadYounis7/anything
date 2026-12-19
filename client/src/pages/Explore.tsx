import { useTitle } from "@/lib/useTitle";
import { AppPage } from "@/components/layout/AppPage";
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingRows,
  Pagination,
} from "@/components/ui";
import { ExploreFilters } from "@/features/explore/ExploreFilters";
import { PublicRoomCard } from "@/features/explore/PublicRoomCard";
import { useExplore } from "@/features/explore/useExplore";

export function Explore() {
  useTitle("Public rooms");
  const explore = useExplore();
  const rooms = explore.result?.rooms ?? [];

  return (
    <AppPage>
      <div className="mb-10 flex flex-col gap-3">
        <h1 className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          Public rooms
        </h1>
        <p className="text-ink-2 max-w-[60ch] text-lg">
          Anyone can join a public room as a Guest to watch the code and read
          the chat and comments.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <ExploreFilters
          search={explore.query.search}
          language={explore.query.language}
          onSearch={explore.setSearch}
          onLanguage={explore.setLanguage}
        />

        {explore.error && (
          <ErrorState
            title="We couldn’t load public rooms"
            detail={explore.error}
            action={
              <Button variant="outline" onClick={explore.reload}>
                Try again
              </Button>
            }
          />
        )}

        {explore.isLoading && (
          <LoadingRows rows={3} label="Loading public rooms" />
        )}

        {!explore.isLoading && !explore.error && rooms.length === 0 && (
          <EmptyState
            title="No public rooms found"
            detail="Try another search or language."
          />
        )}

        {!explore.isLoading && rooms.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <PublicRoomCard key={room.id} room={room} />
            ))}
          </ul>
        )}

        <Pagination
          page={explore.query.page}
          totalPages={explore.result?.totalPages ?? 1}
          onChange={explore.setPage}
        />
      </div>
    </AppPage>
  );
}
