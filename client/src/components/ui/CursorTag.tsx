import { cn } from "./cn";

type CursorTagProps = { name: string; color: string; className?: string };

export function CursorTag({ name, color, className }: CursorTagProps) {
  return (
    <span
      className={cn(
        "text-canvas inline-block rounded-[0_6px_6px_6px] px-2 text-xs leading-5 font-semibold",
        className,
      )}
      style={{ background: color }}
    >
      {name}
    </span>
  );
}
