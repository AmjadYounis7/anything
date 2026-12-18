import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import { FieldShell, controlClass } from "./FieldShell";

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  trailing?: ReactNode;
};

export function TextField({
  label,
  error,
  hint,
  optional,
  className,
  trailing,
  ...rest
}: TextFieldProps) {
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      optional={optional}
      className={className}
    >
      {({ id, describedBy, invalid }) => {
        const inputProps = {
          ...rest,
          id,
          "aria-describedby": describedBy,
          "aria-invalid": invalid || undefined,
        };

        if (!trailing) {
          return (
            <input {...inputProps} className={controlClass(invalid, "h-12")} />
          );
        }

        return (
          <div
            className={cn(
              controlClass(invalid),
              "focus-within:border-primary flex items-center gap-2 pr-1",
            )}
          >
            <input
              {...inputProps}
              className="placeholder:text-faint h-12 min-w-0 flex-1 bg-transparent outline-none"
            />
            {trailing}
          </div>
        );
      }}
    </FieldShell>
  );
}
