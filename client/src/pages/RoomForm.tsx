import { useState, type FormEvent } from 'react';
import { useTitle } from '@/lib/useTitle';
import { Link, useNavigate } from 'react-router';
import * as api from '@/lib/api';
import { useUser } from '@/lib/auth';
import { LANGUAGES, type Language, type Visibility } from '@/lib/types';
import { AppPage } from '@/components/AppHeader';
import { Button, ChoiceGroup, TextArea, TextField, useToast } from '@/components/ui';

export interface RoomDraft {
  name: string;
  description: string;
  language: Language;
  visibility: Visibility;
}

export function validateRoom(d: RoomDraft) {
  return {
    name: !d.name.trim() ? 'Give the room a name so teammates know what it’s for.' : d.name.trim().length > 60 ? 'Keep the name under 60 characters.' : '',
    description: d.description.length > 280 ? 'Keep the description under 280 characters.' : '',
  };
}

/** The four room fields from the requirements. Used by Create room and by Room settings. */
export function RoomFields({ value, onChange, errors }: { value: RoomDraft; onChange: (d: RoomDraft) => void; errors: Partial<Record<keyof RoomDraft, string>> }) {
  return (
    <>
      <TextField label="Room name" value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} error={errors.name}
        placeholder="What are you working on?" className="[&_input]:h-14 [&_input]:text-lg" />
      <TextArea label="Description" optional value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
        error={errors.description} hint={`${value.description.length} of 280 characters`} placeholder="One or two sentences about the code and the goal." />
      <ChoiceGroup<Language> legend="Main language" value={value.language} onChange={(language) => onChange({ ...value, language })}
        options={LANGUAGES.map((l) => ({ value: l, label: l }))} hint="Sets syntax highlighting for the room’s file." />
      <ChoiceGroup<Visibility> legend="Who can see it" value={value.visibility} onChange={(visibility) => onChange({ ...value, visibility })}
        options={[
          { value: 'private', label: 'Private', detail: 'Only people you invite can open it.' },
          { value: 'public', label: 'Public', detail: 'Listed in Public rooms. Anyone signed in can watch; only invited people can edit.' },
        ]} />
    </>
  );
}

export function CreateRoom() {
  useTitle('New room');
  const user = useUser();
  const navigate = useNavigate();
  const toast = useToast();
  const [draft, setDraft] = useState<RoomDraft>({ name: '', description: '', language: 'TypeScript', visibility: 'private' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const errors = validateRoom(draft);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (errors.name || errors.description) return;
    setBusy(true);
    setError('');
    try {
      const room = await api.createRoom(user.id, { ...draft, name: draft.name.trim(), description: draft.description.trim() });
      toast('Room created. You’re its Owner.');
      navigate(`/rooms/${room.id}/settings?created=1`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <AppPage>
      <Link to="/dashboard" className="mb-4 inline-flex min-h-11 items-center gap-2 font-medium text-ink-2 hover:text-ink">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.75" /></svg>
        Your rooms
      </Link>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,720px)_1fr]">
        <section aria-labelledby="create-h" className="relative overflow-hidden rounded-hero shadow-[0_60px_120px_-60px_rgba(40,129,159,.6)] edge sheen [--edge-fill:#0b1d24] p-6 sm:p-12">
          <h1 id="create-h" className="font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-7xl">New room</h1>
          <p className="mt-3 mb-8 text-ink-2">You’ll be its Owner. Next, you invite your team and choose a role for each person.</p>
          <form onSubmit={submit} noValidate className="flex flex-col gap-7">
            <RoomFields value={draft} onChange={setDraft} errors={tried ? errors : {}} />
            {error && <p role="alert" className="rounded-control bg-tint-danger px-4 py-3 text-danger">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" loading={busy}>{busy ? 'Creating the room' : 'Create room'}</Button>
              <Button type="button" size="lg" variant="quiet" onClick={() => navigate('/dashboard')}>Cancel</Button>
            </div>
          </form>
        </section>
        <aside aria-label="What happens next" className="flex flex-col gap-4 lg:pt-12">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">What happens next</h2>
          <ol className="flex flex-col">
            {[
              ['Invite your team', 'By email or chat id. Each invitation carries a link and a code.'],
              ['Pick a role for each person', 'Editors edit, save, comment and chat. Guests watch and read.'],
              ['Open the room and write together', 'One file for now, with live cursors, line comments and chat.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4 border-t border-line py-4">
                <span aria-hidden="true" className="font-display text-3xl font-bold text-faint">{i + 1}</span>
                <span><span className="block font-semibold">{t}</span><span className="text-ink-2">{d}</span></span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </AppPage>
  );
}
