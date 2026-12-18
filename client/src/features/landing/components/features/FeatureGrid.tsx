import { ChatTile } from "./ChatTile";
import { CommentsTile } from "./CommentsTile";
import { CursorsTile } from "./CursorsTile";
import { SaveTile } from "./SaveTile";

export function FeatureGrid() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <CursorsTile />
      <CommentsTile />
      <ChatTile />
      <SaveTile />
    </div>
  );
}
