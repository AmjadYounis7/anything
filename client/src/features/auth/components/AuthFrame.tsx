import type { ReactNode } from "react";
import { Logo } from "@/components/ui";
import { AuthVisual } from "./AuthVisual";

export function AuthFrame({
  title,
  sub,
  switchTo,
  children,
}: {
  title: string;
  sub: ReactNode;
  switchTo: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex min-h-dvh flex-col px-4 sm:px-10 xl:px-16">
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <Logo />
          {switchTo}
        </header>
        <main className="flex flex-1 items-center pt-6 pb-16">
          <section
            aria-labelledby="auth-title"
            className="animate-rise w-full max-w-[480px] lg:mx-auto"
          >
            <h1
              id="auth-title"
              className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-6xl"
            >
              {title}
            </h1>
            <p className="text-ink-2 mt-4 mb-9 max-w-[34em] text-lg">{sub}</p>
            {children}
          </section>
        </main>
      </div>
      <div className="sticky top-0 hidden h-dvh p-3 lg:block">
        <AuthVisual />
      </div>
    </div>
  );
}
