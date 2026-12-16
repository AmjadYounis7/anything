import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/lib/auth';
import { LinkButton, Logo, cn } from '@/components/ui';
import { IconArrow } from '@/components/icons';
import { FeatureGrid, Headline, LANDING_CSS, RoleCompare, RoomPreview } from '@/features/landing/sections';
import { Playground, YouPointer } from '@/features/landing/Playground';
import { CTA_TRACK, HeroPointers, LoopRing, RoleCards, ThreeIntoOne, TypedCTA } from '@/features/landing/parts';

const H2 = 'font-display text-5xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-7xl';
const WRAP = 'mx-auto max-w-[1280px] px-4 sm:px-10';

const SETUP = [
  { title: 'Sign up or log in', text: 'You land on your dashboard: your rooms, the reviews waiting for you, and what changed.' },
  { title: 'Create a room or accept an invite', text: 'Whoever creates a room is its Owner. Invitations arrive by email with a link and a code.' },
  { title: 'Invite your team', text: 'By email or chat id, with a role for each person: Editor or Guest.' },
];

export function Landing() {
  useEffect(() => { document.title = 'CodeCollab: write, discuss and improve code together'; }, []);
  const { user } = useAuth();
  const hero = useRef<HTMLElement>(null);
  const start = user ? '/rooms/new' : '/register';
  const startLabel = user ? 'Create a room' : 'Create an account';

  return (
    <div className="overflow-x-clip">
      <style>{LANDING_CSS + CTA_TRACK.css}</style>

      {/* Floating navigation */}
      <div className="sticky top-3 z-30 px-3">
        <header className="edge sheen mx-auto flex max-w-[1120px] items-center justify-between gap-4 rounded-full py-1.5 pr-1.5 pl-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.8)] [--edge-fill:rgb(10_21_24/0.92)]">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-1 font-medium text-ink-2 md:flex">
            {[['#features', 'Features'], ['#roles', 'Roles'], ['#how', 'How it works'], ['#try', 'Try it']].map(([href, label]) => (
              <a key={href} href={href} className="flex min-h-10 items-center rounded-full px-4 hover:bg-raised hover:text-ink">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            {user ? <LinkButton to="/dashboard" className="rounded-full">Open your dashboard</LinkButton> : (
              <>
                <LinkButton to="/login" variant="quiet" className="px-3">Log in</LinkButton>
                <LinkButton to="/register" className="rounded-full">Get started</LinkButton>
              </>
            )}
          </div>
        </header>
      </div>

      <main>
        {/* ---------- Hero ---------- */}
        <section ref={hero} aria-label="Introduction" className="relative -mt-16 pt-16">
          <YouPointer area={hero} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1100px] bg-[radial-gradient(ellipse_60%_45%_at_50%_0%,rgba(40,129,159,.32),transparent_70%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#1a2e35_1px,transparent_1.2px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_15%,#000,transparent)]" />
          <div className={cn(WRAP, 'relative pt-20 text-center sm:pt-32')}>
            <HeroPointers />
            <Link to={user ? '/dashboard' : '/join'}
              className="edge sheen mb-10 inline-flex min-h-10 items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-sm text-ink-2 hover:text-ink [--edge-fill:rgb(10_21_24/0.9)]">
              <span className="rounded-full bg-spark px-2.5 py-0.5 text-xs font-bold text-canvas">Invites</span>
              Got an invitation email? Open it with the link or the code
              <IconArrow />
            </Link>
            <Headline center />
            <p className="mx-auto mt-10 max-w-[36em] text-lg leading-8 text-ink-2 sm:text-[20px]">
              One place for a small team to write, discuss and improve code: live editing, comments on exact lines and a room chat,
              with a clear role for everyone in the room.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <LinkButton to={start} size="lg" className="rounded-full px-8">{startLabel}</LinkButton>
              {!user && <LinkButton to="/login" size="lg" variant="outline" className="rounded-full px-8">Log in</LinkButton>}
            </div>
          </div>
          <div className={cn(WRAP, 'relative mt-20 text-left sm:mt-28')}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] -bottom-10 h-40 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(40,129,159,.35),transparent_70%)] blur-2xl" />
            <RoomPreview />
          </div>
        </section>

        {/* ---------- Problem: three tools into one room ---------- */}
        <section aria-labelledby="problem-h" className={cn(WRAP, 'mt-36 sm:mt-52')}>
          <div className="mb-14 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 id="problem-h" className={cn(H2, 'reveal ink-fade max-w-[10em]')}>Three tools for one conversation about code</h2>
            <p className="max-w-[34em] text-lg text-ink-2 lg:justify-self-end">
              Changes get lost, feedback is scattered, and nobody can tell who changed what. A full Git workflow is too heavy for quick
              collaboration, learning or an interview.
            </p>
          </div>
          <ThreeIntoOne />
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" aria-labelledby="features-h" className={cn(WRAP, 'mt-36 scroll-mt-28 sm:mt-52')}>
          <h2 id="features-h" className={cn(H2, 'reveal ink-fade mb-14 max-w-[11em]')}>Everything happens in the room</h2>
          <FeatureGrid />
        </section>

        {/* ---------- Roles ---------- */}
        <section id="roles" aria-labelledby="roles-h" className={cn(WRAP, 'mt-36 scroll-mt-28 sm:mt-52')}>
          <div className="mb-14 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 id="roles-h" className={cn(H2, 'reveal ink-fade max-w-[9em]')}>Everyone knows what they can do</h2>
            <p className="max-w-[32em] text-lg text-ink-2 lg:justify-self-end">
              The person who creates a room is its Owner. Everyone they invite is an Editor or a Guest, and the same person can be an
              Owner in one room and a Guest in another. Drag to compare what each one sees.
            </p>
          </div>
          <div className="flex flex-col gap-6">
            <RoleCompare />
            <RoleCards />
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" aria-labelledby="how-h" className={cn(WRAP, 'mt-36 scroll-mt-28 sm:mt-52')}>
          <h2 id="how-h" className={cn(H2, 'reveal ink-fade mb-14 max-w-[11em]')}>Set up once, then edit and comment on repeat</h2>
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <ol className="relative flex flex-col gap-10 pl-14">
              <span aria-hidden="true" className="absolute top-3 bottom-3 left-[19px] w-px bg-gradient-to-b from-line-strong via-line-strong to-spark" />
              {SETUP.map((s, i) => (
                <li key={s.title} className="reveal relative flex flex-col gap-2">
                  <span aria-hidden="true" className="edge absolute top-0 -left-14 grid size-10 place-items-center rounded-full font-display text-lg font-bold [--edge-fill:#0a1518]">{i + 1}</span>
                  <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]">{s.title}</h3>
                  <p className="max-w-[36ch] text-ink-2">{s.text}</p>
                </li>
              ))}
              <li className="reveal relative flex flex-col gap-2 text-ink-2">
                <span aria-hidden="true" className="absolute top-0 -left-14 grid size-10 place-items-center rounded-full bg-spark font-display text-lg font-bold text-canvas">∞</span>
                <span className="pt-2">Then the team stays in the loop on the right. Guests join by invitation too: they watch and read, but don’t edit.</span>
              </li>
            </ol>
            <LoopRing />
          </div>
        </section>

        {/* ---------- Your turn: the playable line ---------- */}
        <section id="try" aria-labelledby="try-h" className={cn(WRAP, 'mt-36 scroll-mt-28 sm:mt-52')}>
          <div className="mb-14 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 id="try-h" className={cn(H2, 'reveal ink-fade max-w-[9em]')}>Line 7 is yours</h2>
            <p className="max-w-[32em] text-lg text-ink-2 lg:justify-self-end">
              This is the room from the top of the page. Ines asked for an upper limit on the wait. Type one in, and see what the
              room does with it.
            </p>
          </div>
          <Playground />
        </section>

        {/* ---------- Closing ---------- */}
        <section aria-labelledby="cta-h" className="relative mt-40 overflow-hidden pt-24 pb-28 sm:mt-56">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_100%,rgba(40,129,159,.3),transparent_70%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background-image:radial-gradient(#1a2e35_1px,transparent_1.2px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_80%,#000,transparent)]" />
          <div className={cn(WRAP, 'relative flex flex-col items-center gap-10')}>
            <TypedCTA />
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to={start} size="lg" className="rounded-full px-8">{startLabel}</LinkButton>
              <LinkButton to="/join" size="lg" variant="outline" className="rounded-full px-8">I have an invite code</LinkButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line">
        <div className={cn(WRAP, 'flex flex-wrap items-start justify-between gap-6 pt-12')}>
          <div className="flex flex-col gap-2">
            <Logo />
            <p className="text-muted">Write, discuss and improve code together.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 text-ink-2">
            <Link to="/login" className="flex min-h-11 items-center hover:text-ink">Log in</Link>
            <Link to="/register" className="flex min-h-11 items-center hover:text-ink">Create an account</Link>
            <Link to="/join" className="flex min-h-11 items-center hover:text-ink">Enter invite code</Link>
          </nav>
        </div>
        <p aria-hidden="true" className="mt-10 overflow-hidden text-center font-display text-[clamp(72px,19vw,300px)] leading-[0.78] font-bold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1px_#26424c]">
          CodeCollab
        </p>
      </footer>
    </div>
  );
}
