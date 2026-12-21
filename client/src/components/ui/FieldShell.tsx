import { useId, type ReactNode } from "react";
import { cn } from "./cn";

export type FieldIds = {
  id: string;
  labelId: string;
  describedBy?: string;
  invalid: boolean;
};

type FieldShellProps = {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: (ids: FieldIds) => ReactNode;
};

export function FieldShell({
  label,
  error,
  hint,
  optional,
  className,
  children,
}: FieldShellProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-msg`;
  const message = error || hint;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label id={labelId} htmlFor={id} className="font-semibold">
        {label}
        {optional && (
          <span className="text-muted font-normal"> (optional)</span>
        )}
      </label>
      {children({
        id,
        labelId,
        describedBy: message ? messageId : undefined,
        invalid: !!error,
      })}
      {message && (
        <p
          id={messageId}
          aria-live="polite"
          className={cn("text-sm", error ? "text-danger" : "text-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export const controlClass = (invalid: boolean, extra?: string) =>
  cn(
    "w-full rounded-control border bg-canvas px-4 text-ink placeholder:text-faint",
    "focus:border-primary focus:outline-none focus-visible:outline-none",
    invalid ? "border-danger ring-3 ring-danger/40" : "border-line-strong",
    extra,
  );
