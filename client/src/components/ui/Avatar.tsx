import { initials } from "@/lib/format";
import { cn } from "./cn";

type AvatarProps = {
  name: string;
  color?: string;
  size?: number;
  online?: boolean;
};

export function Avatar({
  name,
  color = "#ff8a5c",
  size = 36,
  online,
}: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="text-canvas relative inline-grid shrink-0 place-items-center rounded-full font-bold"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.36,
      }}
    >
      {initials(name)}
      {online !== undefined && (
        <span
          className={cn(
            "border-canvas absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2",
            online ? "bg-mint" : "bg-line-strong",
          )}
        />
      )}
    </span>
  );
}
