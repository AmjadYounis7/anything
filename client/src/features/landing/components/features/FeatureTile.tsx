import type { ReactNode } from "react";
import { cn, spotlight } from "@/components/ui";

type FeatureTileProps = {
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
};

export function FeatureTile({
  title,
  text,
  className,
  children,
}: FeatureTileProps) {
  return (
    <article
      {...spotlight}
      className={cn(
        "spotlight edge sheen reveal flex flex-col gap-6 overflow-hidden rounded-[22px] p-6 sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="rounded-panel border-line/60 bg-canvas/80 relative min-h-52 flex-1 overflow-hidden border"
      >
        {children}
      </div>
      <div>
        <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]">
          {title}
        </h3>
        <p className="text-ink-2 mt-1.5 max-w-[42ch]">{text}</p>
      </div>
    </article>
  );
}
