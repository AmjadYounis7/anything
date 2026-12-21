import { useEffect, useId, useRef, useState } from "react";
import { cn } from "./cn";

export type SelectOption = { value: string; label: string };

type SelectControlProps = {
  id?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
};

export function SelectControl({
  id,
  value,
  options,
  onChange,
  disabled,
  invalid,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-labelledby": ariaLabelledBy,
}: SelectControlProps) {
  const [open, setOpen] = useState(false);
  const generatedId = useId();
  const listId = `${generatedId}-options`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;

    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    optionRefs.current[selectedIndex]?.focus();
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, selectedIndex]);

  function moveFocus(index: number) {
    const next = (index + options.length) % options.length;
    optionRefs.current[next]?.focus();
  }

  return (
    <div ref={root} className="relative min-w-0">
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setOpen(true);
            else
              moveFocus(selectedIndex + (event.key === "ArrowDown" ? 1 : -1));
          }
        }}
        className={cn(
          "border-line-strong bg-canvas text-ink rounded-control flex h-11 w-full items-center justify-between gap-3 border px-3 text-left text-sm",
          "hover:border-primary/70 focus-visible:border-primary focus-visible:ring-primary/40 transition-colors focus-visible:ring-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          invalid && "border-danger focus-visible:ring-danger/30",
          className,
        )}
      >
        <span className="truncate">
          {selected?.label ?? "Choose an option"}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className={cn(
            "text-muted h-4 w-4 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        >
          <path
            d="m5.5 7.5 4.5 4.5 4.5-4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy ?? id}
          className="border-line-strong bg-raised rounded-control absolute top-[calc(100%+0.4rem)] left-0 z-50 max-h-60 w-full min-w-full overflow-y-auto border p-1.5 shadow-xl shadow-black/30"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  trigger.current?.focus();
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    moveFocus(index + 1);
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    moveFocus(index - 1);
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    moveFocus(0);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    moveFocus(options.length - 1);
                  }
                }}
                className={cn(
                  "rounded-chip w-full px-3 py-2 text-left text-sm transition-colors",
                  isSelected
                    ? "bg-secondary/60 text-ink"
                    : "text-ink-2 hover:bg-surface hover:text-ink",
                  "focus-visible:bg-surface focus-visible:outline-none",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
