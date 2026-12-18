import { cn } from "@/components/ui";

type NameTagProps = { name: string; color: string; className?: string };

export function NameTag({ name, color, className }: NameTagProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "text-canvas pointer-events-none absolute z-10 rounded-[6px_6px_6px_0] px-1.5 font-sans text-[11px] leading-[18px] font-semibold",
        className,
      )}
      style={{ background: color }}
    >
      {name}
    </span>
  );
}

export function TeammateCaret({
  name,
  color,
}: {
  name: string;
  color: string;
}) {
  return (
    <>
      <span className="ml-px h-5 w-0.5" style={{ background: color }} />
      <NameTag
        name={name}
        color={color}
        className="top-1/2 left-full ml-1.5 -translate-y-1/2 rounded-[6px]"
      />
    </>
  );
}
