import { RoleBadge, cn } from "@/components/ui";
import { MiniRoomCode } from "./MiniRoomCode";
import { MiniRoomSidebar } from "./MiniRoomSidebar";

export function MiniRoom({ role }: { role: "editor" | "guest" }) {
  const isEditor = role === "editor";

  return (
    <div className="bg-surface flex h-full flex-col">
      <div
        className={cn(
          "border-line flex items-center gap-3 border-b px-4 py-3",
          !isEditor && "justify-end",
        )}
      >
        {isEditor && <RoleBadge role="editor" />}
        <span className="font-display text-base font-semibold">
          Retry with backoff
        </span>
        {!isEditor && <RoleBadge role="guest" />}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <MiniRoomCode isEditor={isEditor} />
        <MiniRoomSidebar isEditor={isEditor} />
      </div>
    </div>
  );
}
