import { cn } from "@/components/ui";
import { CHECKS } from "./playground.config";

function CheckDot({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ring-1 transition-all duration-500",
        done
          ? "bg-mint text-canvas ring-mint shadow-[0_0_24px_-4px_rgba(159,227,201,.7)]"
          : "ring-line-strong",
      )}
    >
      {done && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="m2.5 6.2 2.3 2.3 4.7-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

export function PlaygroundChecklist({
  step,
  onReset,
}: {
  step: number;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      <ol className="flex flex-col gap-1">
        {CHECKS.map((check) => {
          const done = step >= check.step;
          return (
            <li
              key={check.step}
              className={cn(
                "rounded-control flex items-start gap-4 px-3 py-3 transition-colors duration-500",
                done ? "text-ink" : "text-muted",
              )}
            >
              <CheckDot done={done} />
              <span className="text-lg leading-snug">
                {check.text}
                <span className="sr-only">{done ? ", done" : ", not yet"}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {step > 0 && (
        <button
          type="button"
          onClick={onReset}
          className="text-ink-2 ring-line-strong hover:text-ink hover:ring-primary self-start rounded-full px-4 py-2 ring-1"
        >
          Start over
        </button>
      )}
    </div>
  );
}
