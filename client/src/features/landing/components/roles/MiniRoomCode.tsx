import { cn } from "@/components/ui";
import { INK } from "../../landing.config";
import { Code } from "../Code";
import { FEATURE_LINES } from "../features/featureLines";

const ACTIVE_ROW = 4;

export function MiniRoomCode({ isEditor }: { isEditor: boolean }) {
  return (
    <div className="border-line flex flex-col border-r">
      {!isEditor && (
        <p className="border-line bg-tint-tide text-ink-2 border-b px-4 py-2 text-sm">
          Read only. You’re watching as a Guest.
        </p>
      )}
      <div className="bg-canvas flex-1 py-3 font-mono text-[13px] leading-7">
        {FEATURE_LINES.slice(0, 5).map(([author, src], i) => {
          const isActive = isEditor && i === ACTIVE_ROW;
          return (
            <div key={i} className={cn("flex", isActive && "bg-tint-tide")}>
              <span className="w-1" style={{ background: INK[author] }} />
              <span className="text-faint w-9 pr-3 text-right">{i + 1}</span>
              <span className="whitespace-pre">
                <Code src={src} />
              </span>
              {isActive && (
                <span className="animate-blink bg-primary ml-0.5 w-0.5" />
              )}
            </div>
          );
        })}
      </div>
      <div className="border-line flex items-center justify-between gap-3 border-t px-4 py-3 text-sm">
        {isEditor ? (
          <>
            <span className="text-ink-2 flex items-center gap-2">
              <span className="bg-mint size-2 rounded-full" />
              Saved just now
            </span>
            <span className="bg-secondary rounded-lg px-3 py-1.5 font-semibold">
              Save now
            </span>
          </>
        ) : (
          <span className="text-muted">Editing is off for Guests</span>
        )}
      </div>
    </div>
  );
}
