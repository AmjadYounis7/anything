import { useEffect, useRef, type RefObject } from "react";

export function YouPointer({ area }: { area: RefObject<HTMLElement | null> }) {
  const tag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;

    const move = (e: PointerEvent) => {
      const t = tag.current;
      if (!t) return;
      const rect = el.getBoundingClientRect();
      const overControl = (e.target as HTMLElement).closest(
        "a,button,input,label",
      );
      t.style.opacity = overControl ? "0" : "1";
      t.style.transform = `translate(${e.clientX - rect.left + 14}px, ${e.clientY - rect.top + 16}px)`;
    };
    const leave = () => {
      if (tag.current) tag.current.style.opacity = "0";
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [area]);

  return (
    <span
      ref={tag}
      aria-hidden="true"
      className="bg-primary text-canvas pointer-events-none absolute top-0 left-0 z-20 rounded-[6px_6px_6px_0] px-2 py-0.5 text-xs font-semibold opacity-0 shadow-[0_6px_20px_-6px_rgba(60,140,170,.8)] transition-opacity duration-150"
    >
      You
    </span>
  );
}
