import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "./cn";

type ToastTone = "ok" | "error";
type Toast = { id: number; text: string; tone: ToastTone };

const TOAST_DURATION_MS = 3200;

const ToastContext = createContext<
  ((text: string, tone?: ToastTone) => void) | null
>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const showToast = useCallback((text: string, tone: ToastTone = "ok") => {
    const toast = { id: nextId.current++, text, tone };
    setToasts((all) => [...all, toast]);
    setTimeout(
      () => setToasts((all) => all.filter((t) => t.id !== toast.id)),
      TOAST_DURATION_MS,
    );
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <p
            key={toast.id}
            className={cn(
              "animate-rise rounded-control text-canvas px-4 py-3 font-semibold shadow-[0_24px_48px_-20px_rgba(0,0,0,.6)]",
              toast.tone === "ok" ? "bg-ink" : "bg-danger",
            )}
          >
            {toast.text}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
};
