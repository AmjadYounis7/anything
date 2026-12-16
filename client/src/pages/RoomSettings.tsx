import { useTitle } from '@/lib/useTitle';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import * as api from '@/lib/api';
import { useUser } from '@/lib/auth';
import { EMAIL_RE, plural, timeAgoInline } from '@/lib/format';
import { ROLE_SUMMARY, can } from '@/lib/permissions';
import type { Invitation, Room, RoomRole } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { AppPage } from '@/components/AppHeader';
import { Avatar, Button, ChoiceGroup, ErrorState, LinkButton, LoadingRows, RoleBadge, TextField, useToast } from '@/components/ui';
import { RoomFields, validateRoom, type RoomDraft } from './RoomForm';

export function RoomSettings() {
  const { roomId = '' } = useParams();
  const me = useUser();
  api.useStoreVersion();
  const { data, loading, error, reload } = useLoad(() => api.fetchRoom(roomId), [roomId]);
  const room = data && api.roomById(data.id);
  useTitle(room ? `${room.name} settings` : 'Room settings');

  return (
    <AppPage>
      {loading && !data ? <LoadingRows rows={5} label="Loading room settings" />
        : error || !room ? (
          <ErrorState title="We couldn’t open this room’s settings" detail={error ?? 'This room was deleted.'}
            action={<div className="flex gap-2"><Button variant="outline" onClick={reload}>Try again</Button><LinkButton to="/dashboard">Go to your dashboard</LinkButton></div>} />
        ) : !can(api.roleIn(room, me.id), 'manageRoom') ? (
          <ErrorState title="Only the room’s Owner can change its settings"
            detail="You can still open the room and see who’s in it from the People tab."
            action={<LinkButton to={`/rooms/${room.id}`}>Open the room</LinkButton>} />
        ) : <Settings room={room} />}
    </AppPage>
  );
}

function Settings({ room }: { room: Room }) {
  const [params] = useSearchParams();
  const created = params.get('created') === '1';

  useEffect(() => {
    if (window.location.hash === '#members') document.getElementById('members')?.scrollIntoView();
  }, []);

  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-4">
        <Link to={`/rooms/${room.id}`} className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-ink-2 hover:text-ink">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.75" /></svg>
          Back to the room
        </Link>
        <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">{room.name}</h1>
        {created ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel edge sheen [--edge-fill:#0b1d24] p-5">
            <p className="text-lg text-ink-2"><span className="font-semibold text-ink">Your room is ready.</span> Invite your team below, then open the room.</p>
            <LinkButton to={`/rooms/${room.id}`}>Open the room</LinkButton>
          </div>
        ) : <p className="text-lg text-ink-2">Room settings. Only you, the Owner, can see this page.</p>}
      </div>

      <div className="grid gap-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-12">
        <MembersSection room={room} />
        <InviteSection room={room} />
      </div>
      <DetailsSection room={room} />
      <DeleteSection room={room} />
    </div>
  );
}

const SECTION = 'flex flex-col gap-5 border-t border-line pt-8';
const H2 = 'font-display text-3xl font-semibold tracking-[-0.025em]';

function MembersSection({ room }: { room: Room }) {
  const me = useUser();
  const toast = useToast();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function setRole(uid: string, role: Exclude<RoomRole, 'owner'>) {
    setBusy(uid);
    await api.changeRole(room.id, uid, role);
    setBusy(null);
    toast(`${api.userById(uid)!.username} is now ${role === 'editor' ? 'an Editor' : 'a Guest'}`);
  }
  async function remove(uid: string) {
    setBusy(uid);
    await api.removeMember(room.id, uid);
    setBusy(null);
    setConfirming(null);
    toast(`Removed ${api.userById(uid)!.username} from the room`);
  }

  return (
    <section id="members" aria-labelledby="members-h" className={SECTION}>
      <div>
        <h2 id="members-h" className={H2}>Members</h2>
        <p className="text-ink-2">{plural(room.members.length, 'member')} of 10. Role changes apply straight away.</p>
      </div>
      <ul className="flex flex-col">
        {room.members.map((m) => {
          const u = api.userById(m.userId);
          if (!u) return null;
          return (
            <li key={m.userId} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line py-4 first:border-0">
              <Avatar user={u} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{u.id === me.id ? `${u.username} (you)` : u.username}</span>
                <span className="block truncate text-sm text-muted">{u.email}</span>
              </span>
              {m.role === 'owner' ? <RoleBadge role="owner" /> : confirming === m.userId ? (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-ink-2">Remove {u.username}?</span>
                  <Button size="sm" variant="danger" loading={busy === m.userId} onClick={() => remove(m.userId)}>Remove</Button>
                  <Button size="sm" variant="quiet" onClick={() => setConfirming(null)}>Keep</Button>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <label htmlFor={`role-${m.userId}`} className="sr-only">Role for {u.username}</label>
                  <select id={`role-${m.userId}`} value={m.role} disabled={busy === m.userId}
                    onChange={(e) => setRole(m.userId, e.target.value as Exclude<RoomRole, 'owner'>)}
                    className="h-11 rounded-control border border-line-strong bg-canvas px-3 font-semibold focus:border-primary focus:outline-none">
                    <option value="editor">Editor</option>
                    <option value="guest">Guest</option>
                  </select>
                  <Button size="md" variant="outline" onClick={() => setConfirming(m.userId)}>Remove</Button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function InviteSection({ room }: { room: Room }) {
  const me = useUser();
  const toast = useToast();
  const [to, setTo] = useState('');
  const [role, setRole] = useState<Exclude<RoomRole, 'owner'>>('editor');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<Invitation | null>(null);
  const pending = api.invitationsForRoom(room.id);

  const value = to.trim();
  const isEmail = value.includes('@');
  const fieldErr = !value ? 'Enter an email address or a chat id.'
    : isEmail && !EMAIL_RE.test(value) ? 'That doesn’t look like an email address.'
    : !isEmail && !/^[a-z0-9._]+-\d{4}$/i.test(value) ? 'Chat ids look like name-1234. Find yours in your profile.' : '';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setError('');
    if (fieldErr) return;
    setBusy(true);
    try {
      const inv = await api.invite(room.id, me.id, value, role);
      setSent(inv);
      setTo('');
      setTried(false);
      toast(`Invitation sent to ${inv.sentTo}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="invite-h" className={SECTION}>
      <div>
        <h2 id="invite-h" className={H2}>Invite people</h2>
        <p className="text-ink-2">They get an email with a link that opens the invitation, and a code they can type instead.</p>
      </div>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-panel edge sheen [--edge-fill:#0b1d24] p-5 sm:p-6">
        <TextField label="Email or chat id" value={to} onChange={(e) => { setTo(e.target.value); setError(''); }}
          placeholder="name@company.com or name-1234" autoComplete="off" error={tried ? fieldErr : ''} />
        <ChoiceGroup<Exclude<RoomRole, 'owner'>> legend="Their role" value={role} onChange={setRole}
          options={[
            { value: 'editor', label: 'Editor', detail: ROLE_SUMMARY.editor },
            { value: 'guest', label: 'Guest', detail: ROLE_SUMMARY.guest },
          ]} />
        {error && <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">{error}</p>}
        <Button type="submit" loading={busy} className="self-start">{busy ? 'Sending' : 'Send invitation'}</Button>
      </form>

      {sent && <SentInvitation inv={sent} />}

      {pending.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Waiting for an answer <span className="font-normal text-muted">{pending.length}</span></h3>
          <ul className="flex flex-col">
            {pending.map((inv) => (
              <li key={inv.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-all">{inv.sentTo}</span>
                  <span className="block text-sm text-muted">{inv.role === 'editor' ? 'Editor' : 'Guest'}, sent {timeAgoInline(inv.sentAt)}. Code <span className="font-mono text-ink-2">{inv.code}</span></span>
                </span>
                <Button size="sm" variant="outline" onClick={() => api.cancelInvitation(inv.id).then(() => toast('Invitation cancelled'))}>Cancel invitation</Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** What the invitation email contains, shown once so the owner can also pass it on by hand. */
function SentInvitation({ inv }: { inv: Invitation }) {
  const link = `${window.location.origin}/invite/${inv.token}`;
  const [copied, setCopied] = useState<'link' | 'code' | null>(null);
  const copy = (what: 'link' | 'code', text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(what);
    setTimeout(() => setCopied(null), 1600);
  };
  return (
    <div className="flex animate-rise flex-col gap-3 rounded-panel border border-line-strong bg-surface p-5">
      <p className="font-semibold">The email to {inv.sentTo} has a link and a code:</p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-chip bg-canvas px-3 py-2 font-mono text-sm text-ink-2">{link}</code>
        <Button size="sm" variant="secondary" onClick={() => copy('link', link)}>{copied === 'link' ? 'Link copied' : 'Copy link'}</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <code className="font-mono text-3xl font-medium tracking-wider">{inv.code}</code>
        <Button size="sm" variant="secondary" onClick={() => copy('code', inv.code)}>{copied === 'code' ? 'Code copied' : 'Copy code'}</Button>
      </div>
    </div>
  );
}

function DetailsSection({ room }: { room: Room }) {
  const toast = useToast();
  const [draft, setDraft] = useState<RoomDraft>({ name: room.name, description: room.description, language: room.language, visibility: room.visibility });
  const [busy, setBusy] = useState(false);
  const errors = validateRoom(draft);
  const changed = draft.name !== room.name || draft.description !== room.description || draft.language !== room.language || draft.visibility !== room.visibility;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (errors.name || errors.description) return;
    setBusy(true);
    await api.updateRoom(room.id, { ...draft, name: draft.name.trim(), description: draft.description.trim() });
    setBusy(false);
    toast('Room details saved');
  }

  return (
    <section aria-labelledby="details-h" className={SECTION}>
      <h2 id="details-h" className={H2}>Room details</h2>
      <form onSubmit={submit} noValidate className="flex max-w-3xl flex-col gap-7">
        <RoomFields value={draft} onChange={setDraft} errors={errors} />
        <Button type="submit" loading={busy} disabled={!changed} className="self-start">Save details</Button>
      </form>
    </section>
  );
}

function DeleteSection({ room }: { room: Room }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);

  async function del(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    await api.deleteRoom(room.id);
    toast(`Deleted ${room.name}`);
    navigate('/dashboard', { replace: true });
  }

  return (
    <section aria-labelledby="delete-h" className="flex flex-col gap-5 rounded-panel border border-danger/50 p-5 sm:p-8">
      <div>
        <h2 id="delete-h" className={H2}>Delete this room</h2>
        <p className="max-w-[60ch] text-ink-2">This deletes the code, comments and chat for everyone, and can’t be undone. Type the room’s name to confirm.</p>
      </div>
      <form onSubmit={del} className="flex flex-wrap items-end gap-3">
        <TextField label="Room name" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={room.name} className="min-w-64 flex-1" autoComplete="off" />
        <Button type="submit" variant="danger" loading={busy} disabled={typed.trim() !== room.name} className="h-12">Delete room</Button>
      </form>
    </section>
  );
}
