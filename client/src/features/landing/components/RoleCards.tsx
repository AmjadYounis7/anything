import { cn, spotlight } from "@/components/ui";
import { ROLES, ROLE_SUMMARY, type Role } from "@/lib/roles";
import { ROLE_ABILITIES } from "../roles.config";
import { CheckIcon } from "./CheckIcon";

const DOT_CLASS: Record<Role, string> = {
  owner: "bg-primary",
  editor: "bg-secondary ring-1 ring-primary/60",
  guest: "ring-1 ring-line-strong",
};

function RoleCard({ role }: { role: Role }) {
  return (
    <article
      {...spotlight}
      className={cn(
        "spotlight edge sheen reveal flex flex-col gap-5 rounded-[22px] p-6",
        role === "owner" && "shadow-[0_30px_90px_-40px_rgba(60,140,170,.7)]",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn("size-3 rounded-full", DOT_CLASS[role])}
        />
        <h3 className="font-display text-3xl font-semibold tracking-[-0.025em] capitalize">
          {role}
        </h3>
      </div>
      <p className="text-ink-2">{ROLE_SUMMARY[role]}</p>
      <ul className="mt-auto flex flex-col">
        {ROLE_ABILITIES.map(([ability, roles]) => {
          const allowed = roles.includes(role);
          return (
            <li
              key={ability}
              className={cn(
                "border-line flex items-center gap-3 border-t py-2.5 text-[15px]",
                allowed ? "text-ink" : "text-faint",
              )}
            >
              {allowed ? (
                <CheckIcon size={18} label="Can" />
              ) : (
                <span
                  role="img"
                  aria-label="Can’t"
                  className="bg-line-strong mx-0.5 block h-0.5 w-3.5 rounded"
                />
              )}
              {ability}
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function RoleCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {ROLES.map((role) => (
        <RoleCard key={role} role={role} />
      ))}
    </div>
  );
}
