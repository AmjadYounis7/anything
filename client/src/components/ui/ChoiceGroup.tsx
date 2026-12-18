import type { ReactNode } from "react";
import { cn } from "./cn";

type Choice<T> = { value: T; label: ReactNode };

type ChoiceGroupProps<T extends string> = {
  legend: string;
  hideLegend?: boolean;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
};

export function ChoiceGroup<T extends string>({
  legend,
  hideLegend,
  value,
  options,
  onChange,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-2.5 font-semibold"}>
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-control min-h-11 border px-4 text-left font-semibold transition-colors",
                selected
                  ? "border-primary bg-secondary/60 text-ink"
                  : "border-line-strong text-ink-2 hover:border-primary/70",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
