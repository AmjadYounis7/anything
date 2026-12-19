import { useEffect, useId, type ReactNode } from "react";

type DialogProps = {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
};

// A centered modal. Closes on Escape or a click outside the panel.
export function Dialog({ title, description, onClose, children }: DialogProps) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-surface border-line animate-rise max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-xl"
      >
        <div className="mb-6">
          <h2 id={titleId} className="font-display text-2xl font-semibold">
            {title}
          </h2>
          {description && (
            <p className="text-muted mt-1 text-sm">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
