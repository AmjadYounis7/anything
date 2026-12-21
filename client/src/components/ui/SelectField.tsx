import type { ReactNode } from "react";
import { FieldShell } from "./FieldShell";
import { SelectControl, type SelectOption } from "./SelectControl";

type SelectFieldProps = {
  label: ReactNode;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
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
      {({ id, labelId, describedBy, invalid }) => (
        <SelectControl
          {...rest}
          id={id}
          aria-describedby={describedBy}
          aria-labelledby={labelId}
          invalid={invalid}
          options={options}
        />
      )}
    </FieldShell>
  );
}
