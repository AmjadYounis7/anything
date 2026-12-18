import { spotlight } from "@/components/ui";
import { INK, ROOM_BENEFITS } from "../landing.config";
import { CheckIcon } from "./CheckIcon";

export function OneRoomCard() {
  return (
    <div
      {...spotlight}
      className="spotlight edge sheen reveal rounded-[22px] p-6 shadow-[0_40px_120px_-40px_rgba(40,129,159,.6)] [--edge-fill:#0b1a1f] sm:p-8"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="font-display text-2xl font-semibold tracking-[-0.02em]">
          One CodeCollab room
        </span>
        <span className="flex -space-x-1.5">
          {Object.values(INK).map((color) => (
            <span
              key={color}
              className="size-7 rounded-full border-2 border-[#0b1a1f]"
              style={{ background: color }}
            />
          ))}
        </span>
      </div>
      <ul className="flex flex-col">
        {ROOM_BENEFITS.map(([title, detail]) => (
          <li
            key={title}
            className="border-line flex gap-3 border-t py-3.5 first:border-0 first:pt-0"
          >
            <CheckIcon className="mt-0.5 shrink-0" />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="text-ink-2">{detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
