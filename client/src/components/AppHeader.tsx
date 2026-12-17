import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import * as api from "@/lib/api";
import { useAuth, useUser } from "@/lib/auth";
import { Avatar, LinkButton, Logo, cn } from "./ui";
import {
  IconClose,
  IconGlobe,
  IconLogout,
  IconMenu,
  IconPlus,
  IconRooms,
  IconTicket,
  IconUser,
} from "./icons";

const itemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "group flex min-h-11 items-center gap-3 rounded-control px-3 font-medium transition-colors",
    isActive
      ? "bg-raised text-ink sheen"
      : "text-ink-2 hover:bg-raised/60 hover:text-ink",
  );

/** The sidebar every signed-in page sits next to. On small screens it opens from a menu button. */
function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useUser();
  const { logout } = useAuth();
  const navigate = useNavigate();
  api.useStoreVersion();
  const invites = api.invitationsFor(user).length;
  const reviews = api.pendingReviews(user.id).length;

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-1 pt-1">
        <Logo to="/dashboard" />
      </div>
      <LinkButton to="/rooms/new" onClick={onNavigate} className="w-full">
        <IconPlus />
        New room
      </LinkButton>
      <nav aria-label="Main" className="flex flex-col gap-1">
        <NavLink to="/dashboard" onClick={onNavigate} className={itemClass}>
          <IconRooms /> <span className="flex-1">Your rooms</span>
          {invites + reviews > 0 && (
            <span
              className="bg-spark text-canvas rounded-full px-2 text-xs leading-5 font-bold"
              aria-label={`${invites + reviews} need your attention`}
            >
              {invites + reviews}
            </span>
          )}
        </NavLink>
        <NavLink to="/rooms" end onClick={onNavigate} className={itemClass}>
          <IconGlobe /> Public rooms
        </NavLink>
        <NavLink to="/join" onClick={onNavigate} className={itemClass}>
          <IconTicket /> Enter invite code
        </NavLink>
      </nav>
      <div className="border-line mt-auto flex flex-col gap-1 border-t pt-4">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="rounded-control hover:bg-raised/60 flex items-center gap-3 p-2"
        ></Link>
        <NavLink to="/profile" onClick={onNavigate} className={itemClass}>
          <IconUser /> Profile and password
        </NavLink>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/");
          }}
          className="rounded-control text-ink-2 hover:bg-raised/60 hover:text-ink flex min-h-11 items-center gap-3 px-3 text-left font-medium"
        >
          <IconLogout /> Log out
        </button>
      </div>
    </div>
  );
}

/** The frame every signed-in page sits in. */
export function AppPage({
  children,
  wide,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside
        aria-label="App"
        className="border-line bg-surface hidden border-r lg:block"
      >
        <div className="sticky top-0 h-dvh">
          <Sidebar />
        </div>
      </aside>

      <header className="border-line bg-surface/95 sticky top-0 z-30 flex items-center justify-between border-b px-3 py-2 lg:hidden">
        <Logo to="/dashboard" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="rounded-control text-ink hover:bg-raised grid size-11 place-items-center"
        >
          <IconMenu />
          <span className="sr-only">Open menu</span>
        </button>
      </header>
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="bg-canvas/80 absolute inset-0"
          />
          <div
            id="mobile-nav"
            className="animate-rise border-line bg-surface absolute inset-y-0 left-0 w-[min(300px,85vw)] border-r"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-control hover:bg-raised absolute top-3 right-3 grid size-11 place-items-center"
            >
              <IconClose />
              <span className="sr-only">Close menu</span>
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main
        className={cn(
          "relative isolate mx-auto w-full px-4 pt-8 pb-16 sm:px-8 sm:pt-12 xl:px-12",
          wide ? "max-w-[1400px]" : "max-w-[1200px]",
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-48 left-0 -z-10 h-96 w-[min(900px,100%)] bg-[radial-gradient(closest-side,rgba(60,140,170,.16),transparent)]"
        />
        {children}
      </main>
    </div>
  );
}

/** Page title in the display face. One per page. */
export function PageTitle({
  children,
  sub,
  actions,
}: {
  children: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:mb-12">
      <div className="flex flex-col gap-3">
        <h1 className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          {children}
        </h1>
        {sub && <p className="text-ink-2 max-w-[60ch] text-lg">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}
