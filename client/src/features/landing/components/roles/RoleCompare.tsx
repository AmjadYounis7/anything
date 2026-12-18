import { useState } from "react";
import { MiniRoom } from "./MiniRoom";

function DragHandle({ position }: { position: number }) {
  return (
    <div
      aria-hidden="true"
      className="bg-ink pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2"
      style={{ left: `${position}%` }}
    >
      <span className="bg-ink text-canvas absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-[0_8px_24px_-8px_rgba(0,0,0,.7)]">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M7 5l-4 5 4 5M13 5l4 5-4 5"
            stroke="currentColor"
            strokeWidth="1.75"
          />
        </svg>
      </span>
    </div>
  );
}

export function RoleCompare() {
  const [position, setPosition] = useState(40);

  return (
    <div className="flex flex-col gap-3">
      <div className="edge has-[input:focus-visible]:outline-accent relative h-[440px] overflow-hidden rounded-[22px] select-none has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2">
        <div className="absolute inset-0 min-w-[640px]" aria-hidden="true">
          <MiniRoom role="editor" />
        </div>
        <div
          className="absolute inset-0 min-w-[640px]"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
          aria-hidden="true"
        >
          <MiniRoom role="guest" />
        </div>
        <DragHandle position={position} />
        <label htmlFor="compare" className="sr-only">
          Drag to compare what an Editor and a Guest see
        </label>
        <input
          id="compare"
          type="range"
          min={4}
          max={96}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-valuetext={`${position}% Editor, ${100 - position}% Guest`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="text-muted flex justify-between text-sm">
        <span>Editor</span>
        <span>Drag to compare</span>
        <span>Guest</span>
      </p>
    </div>
  );
}
