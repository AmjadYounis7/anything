import { LinkButton, Logo } from "@/components/ui";
import { NAV_LINKS } from "../landing.config";
import { useStartLink } from "./useStartLink";

export function LandingNav() {
  const { isLoggedIn } = useStartLink();

  return (
    <div className="sticky top-3 z-30 px-3">
      <header className="edge sheen mx-auto flex max-w-[1120px] items-center justify-between gap-4 rounded-full py-1.5 pr-1.5 pl-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.8)] [--edge-fill:rgb(10_21_24/0.92)]">
        <Logo />
        <nav
          aria-label="Sections"
          className="text-ink-2 hidden items-center gap-1 font-medium md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:bg-raised hover:text-ink flex min-h-10 items-center rounded-full px-4"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {isLoggedIn ? (
            <LinkButton to="/dashboard" className="rounded-full">
              Open your dashboard
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/login" variant="quiet" className="px-3">
                Log in
              </LinkButton>
              <LinkButton to="/register" className="rounded-full">
                Get started
              </LinkButton>
            </>
          )}
        </div>
      </header>
    </div>
  );
}
