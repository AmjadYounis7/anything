import { useState } from "react";
import { Logo } from "@/components/ui";
import { IconClose, IconMenu } from "@/components/icons";
import { Sidebar } from "./Sidebar";

const ICON_BUTTON =
  "rounded-control hover:bg-raised grid size-11 place-items-center";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <header className="border-line bg-surface/95 sticky top-0 z-30 flex items-center justify-between border-b px-3 py-2 lg:hidden">
        <Logo to="/dashboard" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className={`${ICON_BUTTON} text-ink`}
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
            onClick={close}
            className="bg-canvas/80 absolute inset-0"
          />
          <div
            id="mobile-nav"
            className="animate-rise border-line bg-surface absolute inset-y-0 left-0 w-[min(300px,85vw)] border-r"
          >
            <button
              type="button"
              onClick={close}
              className={`${ICON_BUTTON} absolute top-3 right-3`}
            >
              <IconClose />
              <span className="sr-only">Close menu</span>
            </button>
            <Sidebar onNavigate={close} />
          </div>
        </div>
      )}
    </>
  );
}
