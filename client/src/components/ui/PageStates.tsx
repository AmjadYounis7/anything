import type { ReactNode } from "react";
import { cn } from "./cn";

type StateProps = { title: string; detail?: ReactNode; action?: ReactNode };

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("rounded-control bg-raised block animate-pulse", className)}
    />
  );
}

export function LoadingRows({
  rows = 4,
  label = "Loading",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

export function ErrorState({ title, detail, action }: StateProps) {
  return (
    <div
      role="alert"
      className="rounded-panel border-danger/50 bg-tint-danger flex flex-col items-start gap-3 border p-6"
    >
      <p className="text-lg font-semibold">{title}</p>
      {detail && <p className="text-ink-2 max-w-prose">{detail}</p>}
      {action}
    </div>
  );
}

export function EmptyState({ title, detail, action }: StateProps) {
  return (
    <div className="rounded-panel border-line-strong flex flex-col items-start gap-3 border border-dashed p-6">
      <p className="text-lg font-semibold">{title}</p>
      {detail && <p className="text-ink-2 max-w-prose">{detail}</p>}
      {action}
    </div>
  );
}
