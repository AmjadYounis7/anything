import { LinkButton, cn } from "@/components/ui";
import { CONTAINER } from "../landing.config";
import { TypedCTA } from "../components/TypedCTA";
import { useStartLink } from "./useStartLink";

export function ClosingSection() {
  const start = useStartLink();

  return (
    <section
      aria-labelledby="cta-h"
      className="relative mt-40 overflow-hidden pt-24 pb-28 sm:mt-56"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_100%,rgba(40,129,159,.3),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#1a2e35_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_80%,#000,transparent)] [background-size:28px_28px]"
      />
      <div
        className={cn(CONTAINER, "relative flex flex-col items-center gap-10")}
      >
        <TypedCTA />
        <LinkButton to={start.to} size="lg" className="rounded-full px-8">
          {start.label}
        </LinkButton>
      </div>
    </section>
  );
}
