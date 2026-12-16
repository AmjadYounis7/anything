import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import * as api from '@/lib/api';
import { clockTime, timeAgo, timeAgoInline } from '@/lib/format';
import { can } from '@/lib/permissions';
import type { Room, RoomRole, User } from '@/lib/types';
import { Avatar, Button, RoleBadge, cn, useToast } from '@/components/ui';
import type { Presence } from './usePresence';

/* ---------- comments on lines ---------- */

export function CommentsPanel({ room, me, role, lineText, lineCount, targetLine, setTargetLine, onShowLine, focusKey }: {
  room: Room; me: User; role: RoomRole | undefined;
  lineText: (line: number) => string; lineCount: number;
  targetLine: number; setTargetLine: (n: number) => void; onShowLine: (n: number) => void;
  /** Changes when someone picks a line in the editor's comment gutter. */
  focusKey: number;
}) {
  const toast = useToast();
  const comments = api.commentsFor(room.id);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);

  // Clicking a line in the editor's comment gutter moves focus to the box.
  useEffect(() => {
    if (focusKey) box.current?.focus({ preventScroll: true });
  }, [focusKey]);

  const byLine = new Map<number, typeof comments>();
  comments.forEach((c) => byLine.set(c.line, [...(byLine.get(c.line) ?? []), c]));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return setError('Write the comment first.');
    if (targetLine < 1 || targetLine > lineCount) return setError(`Pick a line between 1 and ${lineCount}.`);
    setBusy(true);
    setError('');
    try {
      await api.addComment(room.id, me.id, targetLine, t);
      setText('');
      toast(`Comment added on line ${targetLine}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const review = room.reviewRequest;
  const asker = review && api.userById(review.byId);

  return (
    <div className="flex flex-col gap-6">
      {review && asker && (
        <p className="rounded-control bg-tint-spark px-4 py-3 text-ink-2">
          <span className="font-semibold text-spark">{asker.id === me.id ? 'You' : asker.username}</span> asked for a review {timeAgoInline(review.at)}.
        </p>
      )}

      {can(role, 'comment') ? (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-panel border border-line-strong bg-raised p-4">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="cline" className="font-semibold">Comment on line</label>
            <input id="cline" type="number" min={1} max={lineCount} value={targetLine}
              onChange={(e) => setTargetLine(Number(e.target.value))}
              className="h-10 w-20 rounded-control border border-line-strong bg-canvas px-3 font-mono focus:border-primary focus:outline-none" />
          </div>
          <code className="block truncate rounded-chip bg-canvas px-3 py-1.5 font-mono text-[13px] text-ink-2">{lineText(targetLine) || ' '}</code>
          <label htmlFor="ctext" className="sr-only">Your comment</label>
          <textarea id="ctext" ref={box} value={text} onChange={(e) => { setText(e.target.value); setError(''); }} rows={3}
            placeholder="What should change here, or what’s unclear?"
            className="rounded-control border border-line-strong bg-canvas px-3 py-2.5 leading-6 placeholder:text-faint focus:border-primary focus:outline-none" />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <Button type="submit" loading={busy} className="self-start">Add comment</Button>
          <p className="text-sm text-muted">Tip: click just left of a line number in the code to pick that line.</p>
        </form>
      ) : (
        <p className="rounded-control border border-dashed border-line-strong px-4 py-3 text-ink-2">
          {role === 'guest' ? 'Guests can read comments but can’t add them.' : 'Only members of this room can comment.'}
        </p>
      )}

      {byLine.size === 0 ? (
        <p className="text-ink-2">No comments yet. Comments sit on the exact line they’re about.</p>
      ) : (
        <ol className="flex flex-col gap-5">
          {[...byLine.entries()].map(([line, list]) => (
            <li key={line} className="flex flex-col gap-2">
              <button type="button" onClick={() => onShowLine(line)}
                className="flex min-h-9 items-center gap-3 self-start rounded-chip text-left hover:underline">
                <span className="font-semibold">Line {line}</span>
                <code className="max-w-56 truncate font-mono text-[13px] text-muted">{lineText(line).trim()}</code>
              </button>
              {list.map((c) => {
                const who = api.userById(c.authorId)!;
                return (
                  <div key={c.id} className="author-rule rounded-control bg-surface py-3 pr-3.5 pl-5" style={{ ['--rule' as string]: who.color }}>
                    <p className="text-sm"><span className="font-semibold">{who.id === me.id ? 'You' : who.username}</span> <span className="text-muted">{timeAgo(c.createdAt)}</span></p>
                    <p className="text-ink-2">{c.text}</p>
                  </div>
                );
              })}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------- room chat ---------- */

export function ChatPanel({ room, me, role }: { room: Room; me: User; role: RoomRole | undefined }) {
  const messages = api.messagesFor(room.id);
  const [text, setText] = useState('');
  const end = useRef<HTMLLIElement>(null);
  const canChat = can(role, 'chat');

  useEffect(() => {
    // Newer browsers return a promise from scrollIntoView; an effect must return nothing.
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length]);

  function send(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    api.sendMessage(room.id, me.id, t);
    setText('');
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <ol aria-live="polite" aria-label="Messages" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
        {messages.length === 0 && <li className="text-ink-2">No messages yet. Say what you’re working on.</li>}
        {messages.map((m) => {
          const who = api.userById(m.authorId)!;
          return (
            <li key={m.id} className="flex gap-3">
              <Avatar user={who} size={32} />
              <div className="min-w-0">
                <p className="text-sm"><span className="font-semibold">{who.id === me.id ? 'You' : who.username}</span> <span className="text-muted">{clockTime(m.createdAt)}</span></p>
                <p className="break-words text-ink-2">{m.text}</p>
              </div>
            </li>
          );
        })}
        <li ref={end} aria-hidden="true" />
      </ol>
      {canChat ? (
        <form onSubmit={send} className="flex gap-2">
          <label htmlFor="chat" className="sr-only">Message the room</label>
          <input id="chat" value={text} onChange={(e) => setText(e.target.value)} placeholder="Message the room" autoComplete="off"
            className="h-12 min-w-0 flex-1 rounded-control border border-line-strong bg-canvas px-4 placeholder:text-faint focus:border-primary focus:outline-none" />
          <Button type="submit" disabled={!text.trim()}>Send</Button>
        </form>
      ) : (
        <p className="rounded-control border border-dashed border-line-strong px-4 py-3 text-ink-2">
          {role === 'guest' ? 'Guests can read the chat but can’t send messages.' : 'Only members of this room can chat.'}
        </p>
      )}
    </div>
  );
}

/* ---------- people ---------- */

export function PeoplePanel({ room, me, role, presence }: { room: Room; me: User; role: RoomRole | undefined; presence: Presence }) {
  const members = room.members.map((m) => ({ ...m, user: api.userById(m.userId)! })).filter((m) => m.user);
  const online = members.filter((m) => presence.online.includes(m.userId));
  const offline = members.filter((m) => !presence.online.includes(m.userId));
  const row = (m: (typeof members)[number], isOnline: boolean) => (
    <li key={m.userId} className="flex items-center gap-3 border-t border-line py-3">
      <Avatar user={m.user} size={36} online={isOnline} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{m.userId === me.id ? `${m.user.username} (you)` : m.user.username}</span>
        <span className="block text-sm text-muted">
          {!isOnline ? 'Offline' : presence.lines[m.userId] ? `${m.role === 'guest' ? 'Watching' : 'On'} line ${presence.lines[m.userId]}` : 'Online'}
        </span>
      </span>
      <RoleBadge role={m.role} />
    </li>
  );
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="online-h">
        <h3 id="online-h" className="mb-1 font-semibold">Online now <span className="font-normal text-muted">{online.length}</span></h3>
        <ul>{online.map((m) => row(m, true))}</ul>
      </section>
      {offline.length > 0 && (
        <section aria-labelledby="off-h">
          <h3 id="off-h" className="mb-1 font-semibold">Not here <span className="font-normal text-muted">{offline.length}</span></h3>
          <ul>{offline.map((m) => row(m, false))}</ul>
        </section>
      )}
      {can(role, 'manageMembers') ? (
        <Link to={`/rooms/${room.id}/settings#members`} className="font-semibold underline underline-offset-4">Invite people and change roles</Link>
      ) : (
        <p className={cn('text-sm text-muted')}>Only the room’s Owner can invite people or change roles.</p>
      )}
    </div>
  );
}
