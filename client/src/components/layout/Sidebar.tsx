import { NavLink, useNavigate } from "react-router";
import { Avatar, Logo, cn } from "@/components/ui";
import {
  IconLogout,
  IconRooms,
  IconSearch,
  IconUser,
} from "@/components/icons";
import { useAuthStore } from "@/features/auth/auth.store";
import { useCurrentUser } from "@/features/auth/useCurrentUser";

const ITEM_CLASS =
  "rounded-control flex min-h-11 items-center gap-3 px-3 font-medium transition-colors";

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    ITEM_CLASS,
    isActive
      ? "bg-raised text-ink sheen"
      : "text-ink-2 hover:bg-raised/60 hover:text-ink",
  );

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useCurrentUser();
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-1 pt-1">
        <Logo to="/dashboard" />
      </div>
      <nav aria-label="Main" className="flex flex-col gap-1">
        <NavLink to="/dashboard" onClick={onNavigate} className={navItemClass}>
          <IconRooms /> Your rooms
        </NavLink>
        <NavLink to="/explore" onClick={onNavigate} className={navItemClass}>
          <IconSearch /> Public rooms
        </NavLink>
        <NavLink to="/profile" onClick={onNavigate} className={navItemClass}>
          <IconUser /> Profile
        </NavLink>
      </nav>
      <div className="border-line mt-auto flex flex-col gap-1 border-t pt-4">
        <div className="flex items-center gap-3 p-2">
          <Avatar name={user.username} size={32} />
          <span className="min-w-0">
            <span className="block truncate font-semibold">
              {user.username}
            </span>
            <span className="text-muted block truncate text-sm">
              {user.email}
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            ITEM_CLASS,
            "text-ink-2 hover:bg-raised/60 hover:text-ink text-left",
          )}
        >
          <IconLogout /> Log out
        </button>
      </div>
    </div>
  );
}
