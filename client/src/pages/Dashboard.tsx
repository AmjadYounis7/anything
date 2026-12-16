import { useState } from 'react';
import { useTitle } from '@/lib/useTitle';
import { Link, useNavigate } from 'react-router';
import * as api from '@/lib/api';
import { useUser } from '@/lib/auth';
import { plural, timeAgo, timeAgoInline } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/permissions';
import type { Invitation, Room } from '@/lib/types';
import { firstLoad, useLoad } from '@/lib/useLoad';
import { AppPage } from '@/components/AppHeader';
import { CodeThumb } from '@/components/CodeThumb';
import { IconArrow } from '@/components/icons';
import { Avatar, Button, ChoiceGroup, EmptyState, LinkButton, LoadingRows, RoleBadge, Skeleton, cn, spotlight, useToast } from '@/components/ui';

type Filter = 'all' | 'owned' | 'shared';

export function Dashboard() {
  useTitle('Your rooms');
  const user = useUser();
  api.useStoreVersion();
  const { loading } = useLoad(() => firstLoad(() => true), []);
  const [filter, setFilter] = useState<Filter>('all');

  const rooms = api.myRooms(user.id);
  const invitations = api.invitationsFor(user);
  const reviews = api.pendingReviews(user.id);
  const activity = api.activityFor(user.id);
  const stats = api.statsFor(user.id);
  const shown = rooms.filter((r) => filter === 'all' || (filter === 'owned' ? r.ownerId === user.id : r.ownerId !== user.id));

  return (
    <AppPage>
      <div className="relative mb-10 flex flex-col gap-5 sm:mb-12">
        <h1 className="ink-fade relative font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">Your rooms</h1>
        {loading ? <Skeleton className="h-8 max-w-2xl" /> : <StatSentence {...stats} />}
      </div>

      {loading ? <Skeleton className="mb-12 h-72 rounded-hero" /> : rooms[0] && <PickUp room={rooms[0]} uid={user.id} />}

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-12">
          {invitations.length > 0 && (
            <section aria-labelledby="inv-h" className="flex flex-col gap-4">
              <h2 id="inv-h" className="font-display text-3xl font-semibold tracking-[-0.025em]">Invitations</h2>
              {invitations.map((inv) => <InvitationCard key={inv.id} inv={inv} />)}
            </section>
          )}

          <section aria-labelledby="rooms-h" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="rooms-h" className="font-display text-3xl font-semibold tracking-[-0.025em]">Rooms you’re in</h2>
              <div>
                <ChoiceGroup<Filter> legend="Show rooms" hideLegend value={filter} onChange={setFilter}
                  options={[{ value: 'all', label: 'All' }, { value: 'owned', label: 'Owned by me' }, { value: 'shared', label: 'Shared with me' }]} />
              </div>
            </div>
            {loading ? <LoadingRows rows={4} label="Loading your rooms" />
              : rooms.length === 0 ? (
                <EmptyState title="You’re not in any rooms yet"
                  detail="Create a room and invite your team, or ask a teammate to invite you. Invitations show up here."
                  action={<LinkButton to="/rooms/new">Create a room</LinkButton>} />
              ) : shown.length === 0 ? (
                <EmptyState title={filter === 'owned' ? 'You don’t own any rooms yet' : 'Nobody has shared a room with you yet'}
                  action={<Button variant="outline" onClick={() => setFilter('all')}>Show all rooms</Button>} />
              ) : (
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {shown.map((r) => <RoomCard key={r.id} room={r} uid={user.id} />)}
                </ul>
              )}
          </section>
        </div>

        <aside aria-label="For you" className="flex flex-col gap-12">
          <section aria-labelledby="rev-h" className="flex flex-col gap-4">
            <h2 id="rev-h" className="font-display text-2xl font-semibold tracking-[-0.02em]">Reviews waiting for you</h2>
            {loading ? <Skeleton className="h-28" /> : reviews.length === 0 ? (
              <p className="text-ink-2">Nothing to review. When a teammate asks for a review in one of your rooms, it shows up here.</p>
            ) : reviews.map((r) => {
              const by = api.userById(r.reviewRequest!.byId)!;
              const n = api.commentsFor(r.id).length;
              return (
                <Link key={r.id} to={`/rooms/${r.id}?panel=comments`}
                  className="group edge sheen relative flex flex-col gap-2 overflow-hidden rounded-panel p-5 transition-transform duration-300 [--edge-fill:#0c2129] hover:-translate-y-0.5">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-spark" />
                  <span className="font-display text-xl font-semibold tracking-[-0.02em] group-hover:underline">{r.name}</span>
                  <span className="text-ink-2">{by.username} asked {timeAgoInline(r.reviewRequest!.at)}. {plural(n, 'comment')} so far.</span>
                </Link>
              );
            })}
          </section>

          <section aria-labelledby="act-h" className="flex flex-col gap-2">
            <h2 id="act-h" className="mb-2 font-display text-2xl font-semibold tracking-[-0.02em]">Recent activity</h2>
            {loading ? <LoadingRows rows={3} label="Loading activity" /> : activity.length === 0 ? (
              <p className="text-ink-2">Edits, comments and invitations in your rooms will show up here.</p>
            ) : (
              <ol className="flex flex-col">
                {activity.map((a) => {
                  const who = api.userById(a.userId)!;
                  const room = api.roomById(a.roomId);
                  return (
                    <li key={a.id} className="author-rule border-t border-line py-3 pl-4" style={{ ['--rule' as string]: who.color }}>
                      <p className="text-ink-2">
                        <span className="font-semibold text-ink">{who.id === user.id ? 'You' : who.username}</span> {a.text}{' '}
                        {room && <span className="font-semibold text-ink">{room.name}</span>}
                      </p>
                      <p className="text-sm text-muted">{timeAgo(a.at)}</p>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </AppPage>
  );
}

/** "Simple statistics" from the requirements, said as one sentence rather than a row of number cards. */
function StatSentence({ owned, joined, commentsThisWeek, commentsOnYourRooms }: ReturnType<typeof api.statsFor>) {
  const N = ({ n }: { n: number }) => <span className="font-display text-[1.35em] font-semibold tracking-[-0.02em] text-ink">{n}</span>;
  return (
    <p className="max-w-[52em] text-lg leading-9 text-ink-2 sm:text-xl">
      You own <N n={owned} /> {owned === 1 ? 'room' : 'rooms'} and are a member of <N n={joined} /> more. This week you left{' '}
      <N n={commentsThisWeek} /> {commentsThisWeek === 1 ? 'comment' : 'comments'}, and teammates left <N n={commentsOnYourRooms} /> on your rooms.
    </p>
  );
}

function Members({ room, size = 32, ring = '#0a1518' }: { room: Room; size?: number; ring?: string }) {
  const people = room.members.map((m) => api.userById(m.userId)!).filter(Boolean);
  return (
    <span className="flex -space-x-1.5" aria-label={`${plural(people.length, 'member')}: ${people.map((p) => p.username).join(', ')}`}>
      {people.slice(0, 5).map((p) => <Avatar key={p.id} user={p} size={size} ring={ring} />)}
      {people.length > 5 && <span className="grid place-items-center rounded-full bg-raised text-xs font-semibold" style={{ width: size, height: size }}>+{people.length - 5}</span>}
    </span>
  );
}

/** The room touched most recently, large, with its code. */
function PickUp({ room, uid }: { room: Room; uid: string }) {
  const role = api.roleIn(room, uid)!;
  const last = api.activityFor(uid).find((a) => a.roomId === room.id);
  const who = last && api.userById(last.userId);
  const lines = room.code.split('\n').length;
  const cursorLine = Math.min(5, lines);
  return (
    <section aria-labelledby="pick-h" className="mb-14">
      <h2 id="pick-h" className="mb-4 text-lg font-semibold text-ink-2">Pick up where you left off</h2>
      <Link to={`/rooms/${room.id}`} {...spotlight}
        className="group spotlight edge sheen relative grid overflow-hidden rounded-hero [--edge-fill:#081317] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,138,92,.14),transparent)]" />
        <div className="relative flex flex-col gap-6 p-7 sm:p-9">
          <div className="flex flex-wrap items-center gap-3">
            <RoleBadge role={role} />
            <span className="text-sm text-muted">{room.language}, {room.visibility}</span>
          </div>
          <div className="flex flex-col gap-3">
            <p className="font-display text-4xl leading-[1] font-bold tracking-[-0.035em] sm:text-5xl">{room.name}</p>
            {room.description && <p className="max-w-[34em] text-ink-2">{room.description}</p>}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <Members room={room} size={34} ring="#081317" />
              <span className="text-sm text-ink-2">
                {who ? <><span className="font-semibold text-ink">{who.id === uid ? 'You' : who.username}</span> {last!.text}</> : <>Saved {timeAgoInline(room.savedAt)}</>}
              </span>
            </div>
            <span className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-canvas shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_30px_-8px_rgba(60,140,170,.7)] transition-transform group-hover:translate-x-0.5">
              Open room <IconArrow className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
        <div className="relative hidden min-w-0 border-l border-line/70 bg-canvas/60 lg:block">
          <div className="flex items-center gap-2 border-b border-line/70 px-5 py-3 text-sm text-muted">
            <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" /></span>
            <span className="ml-2 font-mono text-xs text-ink-2">{room.fileName}</span>
          </div>
          <CodeThumb code={room.code} lines={9} className="px-3 py-4 text-[13px]"
            cursor={who && who.id !== uid ? { line: cursorLine, name: who.username, color: who.color } : undefined} />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081317] to-transparent" />
        </div>
      </Link>
    </section>
  );
}

function RoomCard({ room, uid }: { room: Room; uid: string }) {
  const role = api.roleIn(room, uid)!;
  return (
    <li>
      <Link to={`/rooms/${room.id}`} {...spotlight}
        className="group spotlight edge relative flex h-full flex-col overflow-hidden rounded-[20px] transition-transform duration-300 [--edge-fill:#0a1518] hover:-translate-y-1">
        <div className="relative h-32 overflow-hidden border-b border-line/70 bg-canvas/70">
          <CodeThumb code={room.code} lines={6} className="px-2 pt-3 text-[11.5px] opacity-80 transition-opacity group-hover:opacity-100" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0a1518] to-transparent" />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="text-lg leading-tight font-semibold group-hover:underline">{room.name}</span>
            <RoleBadge role={role} />
            {room.reviewRequest && room.reviewRequest.byId !== uid && role !== 'guest' && (
              <span className="rounded-full bg-spark/15 px-2 py-0.5 text-xs font-semibold text-spark">Review asked</span>
            )}
          </div>
          <div className="mt-auto flex items-end justify-between gap-3">
            <span className="text-sm text-muted"><span className="font-mono text-ink-2">{room.fileName}</span>, {room.visibility}. Saved {timeAgoInline(room.savedAt)}.</span>
            <Members room={room} size={28} />
          </div>
        </div>
      </Link>
    </li>
  );
}

function InvitationCard({ inv }: { inv: Invitation }) {
  const user = useUser();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);
  const [error, setError] = useState('');
  const room = api.roomById(inv.roomId);
  const by = api.userById(inv.invitedById);
  if (!room || !by) return null;

  async function answer(accept: boolean) {
    setBusy(accept ? 'accept' : 'decline');
    setError('');
    try {
      await api.answerInvitation(inv.id, user.id, accept);
      if (accept) navigate(`/rooms/${room!.id}`);
      else toast(`Declined the invitation to ${room!.name}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  return (
    <article className={cn('edge sheen relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-panel p-5 [--edge-fill:#0c1a1f]')}>
      <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,138,92,.18),transparent)]" />
      <div className="flex min-w-0 items-start gap-4">
        <Avatar user={by} size={40} />
        <div className="min-w-0">
          <p className="text-ink-2"><span className="font-semibold text-ink">{by.username}</span> invited you to join as {ROLE_LABEL[inv.role].toLowerCase() === 'editor' ? 'an Editor' : 'a Guest'}</p>
          <p className="font-display text-2xl font-semibold tracking-[-0.02em]">{room.name}</p>
          <p className="text-sm text-muted">{room.language}. Sent {timeAgoInline(inv.sentAt)}.</p>
          {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="quiet" onClick={() => answer(false)} loading={busy === 'decline'} disabled={!!busy}>Decline</Button>
        <Button onClick={() => answer(true)} loading={busy === 'accept'} disabled={!!busy}>Accept and open</Button>
      </div>
    </article>
  );
}
