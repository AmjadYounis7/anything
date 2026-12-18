import { Link } from "react-router";
import { Logo, cn } from "@/components/ui";
import { CONTAINER } from "../landing.config";

const FOOTER_LINKS = [
  { to: "/login", label: "Log in" },
  { to: "/register", label: "Create an account" },
];

export function LandingFooter() {
  return (
    <footer className="border-line relative border-t">
      <div
        className={cn(
          CONTAINER,
          "flex flex-wrap items-start justify-between gap-6 pt-12",
        )}
      >
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-muted">
            Write, discuss and improve code together.
          </p>
        </div>
        <nav aria-label="Footer" className="text-ink-2 flex flex-wrap gap-x-8">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="hover:text-ink flex min-h-11 items-center"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <p
        aria-hidden="true"
        className="font-display mt-10 overflow-hidden text-center text-[clamp(72px,19vw,300px)] leading-[0.78] font-bold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1px_#26424c]"
      >
        CodeCollab
      </p>
    </footer>
  );
}
