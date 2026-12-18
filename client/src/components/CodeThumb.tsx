import { codeColors } from "@/features/landing/animation/codeColors";
import { cn } from "./ui";

type ThumbCursor = { line: number; name: string; color: string };

type CodeThumbProps = {
  code: string;
  lines?: number;
  className?: string;
  cursor?: ThumbCursor;
};

function CursorFlag({ cursor }: { cursor: ThumbCursor }) {
  return (
    <span
      className="relative ml-px w-0.5 shrink-0"
      style={{ background: cursor.color }}
    >
      <span
        className="text-canvas absolute bottom-full left-0 mb-0.5 rounded-[6px_6px_6px_0] px-1.5 font-sans text-[11px] leading-[18px] font-semibold"
        style={{ background: cursor.color }}
      >
        {cursor.name}
      </span>
    </span>
  );
}

export function CodeThumb({
  code,
  lines = 6,
  className,
  cursor,
}: CodeThumbProps) {
  const shown = code.split("\n").slice(0, lines);

  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden font-mono leading-[1.9]", className)}
    >
      {shown.map((src, i) => {
        const lineNumber = i + 1;
        const colors = codeColors(src);
        const hasCursor = cursor?.line === lineNumber;
        return (
          <div
            key={lineNumber}
            className={cn(
              "flex whitespace-pre",
              hasCursor && "bg-white/[0.03]",
            )}
          >
            <span className="text-faint w-8 shrink-0 pr-3 text-right">
              {lineNumber}
            </span>
            <span className="min-w-0">
              {[...src].map((ch, j) => (
                <span key={j} style={{ color: colors[j] }}>
                  {ch}
                </span>
              ))}
            </span>
            {hasCursor && cursor && <CursorFlag cursor={cursor} />}
          </div>
        );
      })}
    </div>
  );
}
