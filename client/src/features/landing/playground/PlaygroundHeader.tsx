import { cn } from "@/components/ui";
import { SAVE_LABEL, type SaveStatus } from "./playground.config";

export function PlaygroundHeader({ save }: { save: SaveStatus }) {
  const isSaved = save === "saved" || save === "idle";

  return (
    <div className="border-line/70 flex flex-wrap items-center gap-3 border-b px-4 py-3">
      <span className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className="bg-line-strong size-2.5 rounded-full" />
        ))}
      </span>
      <span className="font-display text-lg font-semibold">
        Retry with backoff
      </span>
      <span className="rounded-chip text-ink-2 ring-line-strong px-2 font-mono text-[13px] ring-1">
        retry.ts
      </span>
      <span className="text-ink-2 ml-auto flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full transition-colors",
            isSaved ? "bg-mint" : "bg-sun",
          )}
        />
        {SAVE_LABEL[save]}
      </span>
    </div>
  );
}
