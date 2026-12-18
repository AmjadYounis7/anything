import { MergeArrows } from "./MergeArrows";
import { OldToolsList } from "./OldToolsList";
import { OneRoomCard } from "./OneRoomCard";

export function ThreeIntoOne() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_180px_minmax(0,1fr)] lg:gap-0">
      <OldToolsList />
      <MergeArrows />
      <OneRoomCard />
    </div>
  );
}
