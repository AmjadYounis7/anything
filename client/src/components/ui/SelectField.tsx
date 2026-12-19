import type { ReactNode, SelectHTMLAttributes } from "react";
import { FieldShell, controlClass } from "./FieldShell";

type Option = { value: string; label: string };

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  options: Option[];
  error?: string;
};

export function SelectField({
  label,
  options,
  error,
  className,
  ...rest
}: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <select
          {...rest}
          id={id}
          aria-describedby={describedBy}
          className={controlClass(invalid, "h-12")}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}
