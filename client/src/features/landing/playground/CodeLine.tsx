import type { ReactNode } from "react";
import { cn } from "@/components/ui";

type CodeLineProps = {
  number: number;
  rule?: string;
  active?: boolean;
  mark?: string;
  children: ReactNode;
};

export function CodeLine({
  number,
  rule,
  active,
  mark,
  children,
}: CodeLineProps) {
  return (
    <div
      className={cn(
        "flex min-h-7 items-center whitespace-pre transition-colors duration-300",
        active && "bg-primary/[0.07]",
      )}
    >
      <span
        className="w-1 self-stretch transition-colors duration-300"
        style={{ background: rule ?? "transparent" }}
      />
      <span className="text-faint relative w-10 shrink-0 pr-3 text-right select-none">
        {mark && (
          <i
            aria-hidden="true"
            className="absolute top-1/2 left-1.5 size-2 -translate-y-1/2 rounded-full"
            style={{ background: mark }}
          />
        )}
        {number}
      </span>
      <span className="relative flex min-w-0 items-center">{children}</span>
    </div>
  );
}
