import { ROLE_LABEL, type Role } from "@/lib/roles";
import { cn } from "./cn";

const ROLE_STYLE: Record<Role, string> = {
  owner: "bg-primary text-canvas",
  editor: "bg-secondary text-ink",
  guest: "border border-line-strong text-ink-2",
};

export function RoleBadge({
  role,
  className,
}: {
  role: Role;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-chip inline-flex h-6 items-center px-2 text-[13px] font-semibold",
        ROLE_STYLE[role],
        className,
      )}
    >
      {ROLE_LABEL[role]}
    </span>
  );
}
