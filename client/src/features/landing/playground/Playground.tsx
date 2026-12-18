import { cn } from "@/components/ui";
import { PlaygroundChecklist } from "./PlaygroundChecklist";
import { PlaygroundCode } from "./PlaygroundCode";
import { PlaygroundHeader } from "./PlaygroundHeader";
import { PlaygroundReplies } from "./PlaygroundReplies";
import { YOUR_LINE } from "./playground.config";
import { usePlayground } from "./usePlayground";

export function Playground() {
  const playground = usePlayground();
  const { save, step, value, focused, reset } = playground;

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <PlaygroundChecklist step={step} onReset={reset} />

      <div className="relative min-w-0">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(60,140,170,.28),transparent_70%)] blur-2xl transition-opacity duration-700",
            focused || step >= 1 ? "opacity-100" : "opacity-40",
          )}
        />
        <div className="edge sheen relative overflow-hidden rounded-[22px] [--edge-fill:#060d10]">
          <PlaygroundHeader save={save} />
          <PlaygroundCode playground={playground} />
          <PlaygroundReplies step={step} value={value} />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {save === "saved" ? "Saved. " : ""}
        {step >= 3 ? `ines replied on line ${YOUR_LINE}. ` : ""}
        {step >= 4 ? "mara replied in the room chat." : ""}
      </p>
    </div>
  );
}
