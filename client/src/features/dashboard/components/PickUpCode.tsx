import { CodeThumb } from "@/components/CodeThumb";
import type { Room } from "@/features/room/rooms.types";

export function PickUpCode({ room }: { room: Room }) {
  return (
    <div className="border-line/70 bg-canvas/60 relative hidden min-w-0 border-l lg:block">
      <div className="border-line/70 text-muted flex items-center gap-2 border-b px-5 py-3 text-sm">
        <span className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <i key={i} className="bg-line-strong size-2.5 rounded-full" />
          ))}
        </span>
        <span className="text-ink-2 ml-2 font-mono text-xs">
          {room.mainLanguage}
        </span>
      </div>
      <CodeThumb code={room.code} lines={9} className="px-3 py-4 text-[13px]" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081317] to-transparent"
      />
    </div>
  );
}
