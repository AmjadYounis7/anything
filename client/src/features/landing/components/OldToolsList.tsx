import { cn } from "@/components/ui";
import { OLD_TOOLS } from "../landing.config";

export function OldToolsList() {
  return (
    <ul className="flex flex-col gap-4">
      {OLD_TOOLS.map((tool, i) => (
        <li
          key={tool.name}
          className={cn(
            "reveal rounded-panel border-line-strong flex h-[96px] flex-col justify-center gap-1 border border-dashed px-5",
            i === 1 && "lg:ml-8",
          )}
        >
          <span className="font-display text-muted relative self-start text-xl font-semibold tracking-[-0.015em]">
            <del className="no-underline">{tool.name}</del>
            <span
              aria-hidden="true"
              className="draw bg-spark absolute inset-x-[-0.1em] top-[55%] h-[2px]"
            />
          </span>
          <span className="text-ink-2 text-sm">{tool.detail}</span>
        </li>
      ))}
    </ul>
  );
}
