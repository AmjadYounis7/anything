import { useAuth } from '@/lib/auth';
import { useTitle } from '@/lib/useTitle';
import { LinkButton, Logo } from '@/components/ui';

export function NotFound() {
  useTitle('Page not found');
  const { user } = useAuth();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-4 py-3 sm:px-8"><Logo /></header>
      <main className="flex flex-1 flex-col items-start justify-center gap-6 px-4 pb-24 sm:px-[10vw]">
        <p aria-hidden="true" className="font-mono text-lg text-faint">404</p>
        <h1 className="max-w-[12em] font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">There’s no page at this address</h1>
        <p className="max-w-[40ch] text-lg text-ink-2">Check the link, or go back to somewhere you know.</p>
        <LinkButton to={user ? '/dashboard' : '/'} size="lg">{user ? 'Go to your dashboard' : 'Go to the home page'}</LinkButton>
      </main>
    </div>
  );
}
