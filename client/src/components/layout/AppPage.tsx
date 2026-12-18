import type { ReactNode } from "react";
import { cn } from "@/components/ui";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

export function AppPage({
  children,
  wide,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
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

      <MobileNav />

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
