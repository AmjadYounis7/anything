import { useState, type FormEvent } from 'react';
import { useTitle } from '@/lib/useTitle';
import { useNavigate, useParams } from 'react-router';
import * as api from '@/lib/api';
import { useAuth, useUser } from '@/lib/auth';
import { timeAgoInline } from '@/lib/format';
import { ROLE_SUMMARY } from '@/lib/permissions';
import type { Invitation } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { AppPage, PageTitle } from '@/components/AppHeader';
import { Avatar, Button, ErrorState, LinkButton, RoleBadge, Skeleton, useToast } from '@/components/ui';

/** /invite/:token, the link in the invitation email. */
export function InviteByLink() {
  useTitle('Invitation');
  const { token = '' } = useParams();
  const { data, loading, error } = useLoad(() => api.findInvitation({ token }), [token]);
  return (
    <AppPage>
      <PageTitle>You’re invited</PageTitle>
      {loading ? <Skeleton className="h-72 max-w-3xl" />
        : error || !data ? (
          <ErrorState title="This invitation link doesn’t work" detail={error}
            action={<LinkButton to="/join" variant="outline">Enter the code from the email instead</LinkButton>} />
        ) : <InvitationView inv={data} />}
    </AppPage>
  );
}

/** /join, for typing the code from the invitation email. */
export function InviteByCode() {
  useTitle('Enter an invite code');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [inv, setInv] = useState<Invitation | null>(null);

  const format = (raw: string) => {
    const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    return s.length > 4 ? `${s.slice(0, 4)}-${s.slice(4)}` : s;
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setInv(null);
    if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return setError('Invitation codes have 8 letters and numbers, like K7QM-42RX.');
    setBusy(true);
    setError('');
    try {
      setInv(await api.findInvitation({ code }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppPage>
      <PageTitle sub="Each invitation email has a link and a code. If the link doesn’t open, type the code here.">Enter an invite code</PageTitle>
      <form onSubmit={submit} noValidate className="mb-10 flex max-w-3xl flex-col gap-2">
        <label htmlFor="code" className="font-semibold">Code from the email</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="code" value={code} onChange={(e) => { setCode(format(e.target.value)); setError(''); }} placeholder="K7QM-42RX"
            autoComplete="one-time-code" spellCheck={false} aria-describedby="code-msg" aria-invalid={!!error || undefined}
            className="h-20 w-full min-w-0 rounded-panel sm:flex-1 border border-line-strong bg-surface px-5 font-mono text-3xl font-medium tracking-[0.1em] sm:px-6 sm:text-5xl placeholder:text-faint focus:border-primary focus:outline-none sm:text-5xl" />
          <Button type="submit" size="lg" loading={busy} className="sm:h-20 sm:px-8">Find invitation</Button>
        </div>
        <p id="code-msg" aria-live="polite" className={error ? 'text-danger' : 'text-muted'}>
          {error || 'Letters and numbers only; the dash is added for you.'}
        </p>
      </form>
      {inv && <InvitationView inv={inv} />}
    </AppPage>
  );
}

function InvitationView({ inv }: { inv: Invitation }) {
  const me = useUser();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState<'yes' | 'no' | null>(null);
  const [error, setError] = useState('');
  api.useStoreVersion();
  const room = api.roomById(inv.roomId);
  const by = api.userById(inv.invitedById);

  if (!room || !by) return <ErrorState title="The room for this invitation was deleted" action={<LinkButton to="/dashboard">Go to your dashboard</LinkButton>} />;
  const current = api.invitationsForRoom(room.id).find((i) => i.id === inv.id);
  const forMe = inv.sentTo.toLowerCase() === me.email.toLowerCase() || inv.sentTo === me.chatId;
  const already = !!api.roleIn(room, me.id);

  async function answer(accept: boolean) {
    setBusy(accept ? 'yes' : 'no');
    setError('');
    try {
      await api.answerInvitation(inv.id, me.id, accept);
      if (accept) navigate(`/rooms/${room!.id}`, { replace: true });
      else { toast(`Declined the invitation to ${room!.name}`); navigate('/dashboard', { replace: true }); }
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  const people = room.members.map((m) => api.userById(m.userId)!).filter(Boolean);

  return (
    <section aria-labelledby="inv-room" className="flex max-w-3xl animate-rise flex-col gap-6 relative overflow-hidden rounded-hero shadow-[0_60px_120px_-60px_rgba(40,129,159,.6)] edge sheen [--edge-fill:#0b1d24] p-6 sm:p-10">
      <div className="flex items-center gap-3 text-ink-2">
        <Avatar user={by} size={36} />
        <p><span className="font-semibold text-ink">{by.username}</span> invited {forMe ? 'you' : inv.sentTo} {timeAgoInline(inv.sentAt)}</p>
      </div>
      <div>
        <h2 id="inv-room" className="font-display text-4xl leading-tight font-bold tracking-[-0.035em] sm:text-5xl">{room.name}</h2>
        {room.description && <p className="mt-2 max-w-[60ch] text-ink-2">{room.description}</p>}
        <p className="mt-2 text-sm text-muted">{room.language}, {room.visibility}.</p>
      </div>
      <div className="flex flex-col gap-2 rounded-panel bg-surface p-5">
        <p className="flex items-center gap-3 font-semibold">You’d join as <RoleBadge role={inv.role} /></p>
        <p className="text-ink-2">{ROLE_SUMMARY[inv.role]}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex -space-x-2">{people.map((p) => <Avatar key={p.id} user={p} size={32} ring="#0e2730" />)}</span>
        <span className="text-ink-2">Already in the room: {people.map((p) => p.username).join(', ')}</span>
      </div>

      {already ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-ink-2">You’re already a member of this room.</p>
          <LinkButton to={`/rooms/${room.id}`}>Open the room</LinkButton>
        </div>
      ) : !current ? (
        <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">This invitation was already answered or cancelled. Ask {by.username} to send a new one.</p>
      ) : !forMe ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">
            This invitation was sent to {inv.sentTo}, and you’re logged in as {me.email}. Log in with that account to accept it.
          </p>
          <Button variant="outline" onClick={() => { logout(); navigate(`/login?next=${encodeURIComponent(`/invite/${inv.token}`)}`); }}>Log in with another account</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {error && <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => answer(true)} loading={busy === 'yes'} disabled={!!busy}>Accept and open the room</Button>
            <Button size="lg" variant="outline" onClick={() => answer(false)} loading={busy === 'no'} disabled={!!busy}>Decline</Button>
          </div>
        </div>
      )}
    </section>
  );
}
