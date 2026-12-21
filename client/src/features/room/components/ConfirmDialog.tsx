import { useEffect, useRef } from "react";
import { Button } from "@/components/ui";

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal(); // opens it centered, with the dimmed backdrop
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={onCancel} // Esc key
      onClick={(e) => e.target === ref.current && onCancel()} // click on the backdrop
      className="border-line bg-surface text-ink rounded-panel m-auto w-[min(92vw,26rem)] border p-0 backdrop:bg-black/60"
    >
      <div className="p-6">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <p className="text-muted mt-2 text-sm">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
