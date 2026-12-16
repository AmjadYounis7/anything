import { useState, type FormEvent } from 'react';
import { useTitle } from '@/lib/useTitle';
import { useNavigate } from 'react-router';
import * as api from '@/lib/api';
import { useAuth, useUser } from '@/lib/auth';
import { EMAIL_RE } from '@/lib/format';
import { AppPage, PageTitle } from '@/components/AppHeader';
import { Avatar, Button, CursorTag, PasswordField, TextField, useToast } from '@/components/ui';

const SECTION = 'flex flex-col gap-6 border-t border-line pt-8';
const H2 = 'font-display text-3xl font-semibold tracking-[-0.025em]';

export function Profile() {
  useTitle('Your profile');
  const user = useUser();
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <AppPage>
      <PageTitle>Your profile</PageTitle>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-16">
          <DetailsForm />
          <PasswordForm />
        </div>
        <aside className="flex flex-col gap-6 lg:pt-8">
          <div className="flex flex-col gap-4 rounded-panel edge sheen [--edge-fill:#0b1d24] p-6">
            <div className="flex items-center gap-4">
              <Avatar user={user} size={56} />
              <div>
                <p className="font-display text-2xl font-semibold tracking-[-0.02em]">{user.username}</p>
                <CursorTag name="Your cursor" color={user.color} />
              </div>
            </div>
            <ChatId id={user.chatId} />
            <p className="text-sm text-ink-2">Your color is picked for you so everyone in a room looks different.</p>
          </div>
          <Button variant="outline" onClick={() => { logout(); navigate('/'); }} className="self-start">Log out</Button>
        </aside>
      </div>
    </AppPage>
  );
}

function ChatId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold text-ink-2">Your chat id</p>
      <div className="flex flex-wrap items-center gap-3">
        <code className="font-mono text-2xl">{id}</code>
        <Button size="sm" variant="secondary" onClick={() => { navigator.clipboard?.writeText(id).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <p className="text-sm text-muted">Teammates can invite you with it instead of your email.</p>
    </div>
  );
}

function DetailsForm() {
  const user = useUser();
  const { refresh } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ username: user.username, email: user.email });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const errs = {
    username: !/^[a-z0-9._-]{3,24}$/i.test(f.username.trim()) ? 'Use 3 to 24 letters, numbers, dots, dashes or underscores.' : '',
    email: !EMAIL_RE.test(f.email.trim()) ? 'That doesn’t look like an email address.' : '',
  };
  const changed = f.username.trim() !== user.username || f.email.trim() !== user.email;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (errs.username || errs.email) return;
    setBusy(true);
    setError('');
    try {
      await api.updateProfile(user.id, { username: f.username.trim(), email: f.email.trim() });
      refresh();
      toast('Profile saved');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="details-h" className={SECTION}>
      <h2 id="details-h" className={H2}>Username and email</h2>
      <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
        <TextField label="Username" autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} error={errs.username}
          hint="Shown next to your cursor, comments and messages." />
        <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errs.email} />
        {error && <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">{error}</p>}
        <Button type="submit" loading={busy} disabled={!changed} className="self-start">Save changes</Button>
      </form>
    </section>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const errs = {
    current: !f.current ? 'Enter your current password.' : '',
    next: f.next.length < 8 ? 'Use 8 or more characters.' : !/\d/.test(f.next) ? 'Add at least one number.' : '',
    confirm: f.confirm !== f.next ? 'The two passwords don’t match.' : '',
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setError('');
    if (errs.current || errs.next || errs.confirm) return;
    setBusy(true);
    try {
      await api.changePassword(f.current, f.next);
      setF({ current: '', next: '', confirm: '' });
      setTried(false);
      toast('Password changed');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="pw-h" className={SECTION}>
      <h2 id="pw-h" className={H2}>Password</h2>
      <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
        <PasswordField label="Current password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} error={tried ? errs.current : ''} />
        <PasswordField label="New password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} error={tried ? errs.next : ''}
          hint="8 or more characters, with at least one number." />
        <PasswordField label="Type the new password again" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} error={tried ? errs.confirm : ''} />
        {error && <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">{error}</p>}
        <Button type="submit" loading={busy} className="self-start">Change password</Button>
      </form>
    </section>
  );
}
