import { useTitle } from "@/lib/useTitle";
import { LinkButton, Logo } from "@/components/ui";
import { useAuthStore } from "@/features/auth/auth.store";

export function NotFound() {
  useTitle("Page not found");
  const isLoggedIn = useAuthStore((state) => state.user !== null);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-4 py-3 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-start justify-center gap-6 px-4 pb-24 sm:px-[10vw]">
        <p aria-hidden="true" className="text-faint font-mono text-lg">
          404
        </p>
        <h1 className="font-display max-w-[12em] text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">
          There’s no page at this address
        </h1>
        <p className="text-ink-2 max-w-[40ch] text-lg">
          Check the link, or go back to somewhere you know.
        </p>
        <LinkButton to={isLoggedIn ? "/dashboard" : "/"} size="lg">
          {isLoggedIn ? "Go to your dashboard" : "Go to the home page"}
        </LinkButton>
      </main>
    </div>
  );
}
