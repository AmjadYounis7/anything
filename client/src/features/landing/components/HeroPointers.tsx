import { CursorTag, cn } from "@/components/ui";
import { INK } from "../landing.config";

type PointerProps = { name: string; color: string; className: string };

function Pointer({ name, color, className }: PointerProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-10 hidden lg:block",
        className,
      )}
    >
      <svg
        width="22"
        height="24"
        viewBox="0 0 22 24"
        className="drop-shadow-[0_6px_12px_rgba(0,0,0,.5)]"
      >
        <path
          d="M3 2.5v17l4.6-4.2 3.2 6.6 2.7-1.3-3.1-6.4H17z"
          fill={color}
          stroke="#04090b"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <CursorTag
        name={name}
        color={color}
        className="-mt-1 ml-4 px-2.5 text-[13px]! leading-6!"
      />
    </span>
  );
}

export function HeroPointers() {
  return (
    <>
      <Pointer
        name="Mara"
        color={INK.mara}
        className="top-[18%] left-[6%] [animation:drift-a_16s_ease-in-out_infinite]"
      />
      <Pointer
        name="Theo"
        color={INK.theo}
        className="top-[10%] right-[9%] [animation:drift-b_19s_ease-in-out_infinite]"
      />
      <Pointer
        name="Ines"
        color={INK.ines}
        className="top-[66%] left-[10%] [animation:drift-c_14s_ease-in-out_infinite]"
      />
    </>
  );
}
