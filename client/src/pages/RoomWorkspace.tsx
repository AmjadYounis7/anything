import { useTitle } from '@/lib/useTitle';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import * as api from '@/lib/api';
import { useUser } from '@/lib/auth';
import { plural, timeAgoInline } from '@/lib/format';
import { ROLE_LABEL, can } from '@/lib/permissions';
import type { Room, User } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { CodeEditor, type CodeEditorHandle } from '@/features/editor/CodeEditor';
import { ChatPanel, CommentsPanel, PeoplePanel } from '@/features/room/Panels';
import { usePresence } from '@/features/room/usePresence';
import { AppPage } from '@/components/AppHeader';
import { Avatar, Button, ErrorState, LinkButton, LogoMark, RoleBadge, Skeleton, cn, useToast } from '@/components/ui';

export function RoomWorkspace() {
  const { roomId = '' } = useParams();
  const me = useUser();
  api.useStoreVersion();
  const { data: room, loading, error, reload } = useLoad(() => api.fetchRoom(roomId), [roomId]);
  useTitle(room?.name);

  if (loading && !room) return <WorkspaceSkeleton />;
  if (error || !room) {
    return (
      <AppPage>
        <ErrorState title="We couldn’t open this room" detail={error}
          action={<div className="flex gap-2"><Button variant="outline" onClick={reload}>Try again</Button><LinkButton to="/dashboard">Go to your dashboard</LinkButton></div>} />
      </AppPage>
    );
  }
  // Read the live room from the store, so deletes and role changes show up at once.
  const live = api.roomById(room.id);
  if (!live) {
    return <AppPage><ErrorState title="This room was deleted" action={<LinkButton to="/dashboard">Go to your dashboard</LinkButton>} /></AppPage>;
  }
  const role = api.roleIn(live, me.id);
  if (!role && live.visibility === 'private') {
    const owner = api.userById(live.ownerId);
    return (
      <AppPage>
        <ErrorState title="This room is private"
          detail={`Only people ${owner?.username ?? 'the owner'} invites can open it. If you were invited, open the link in your email or enter the code from it.`}
          action={<LinkButton to="/join">Enter an invite code</LinkButton>} />
      </AppPage>
    );
  }
  return <Workspace key={live.id} room={live} me={me} />;
}

type Panel = 'chat' | 'comments' | 'people';
type SaveState = 'saved' | 'unsaved' | 'saving' | 'error';

function Workspace({ room, me }: { room: Room; me: User }) {
  const role = api.roleIn(room, me.id);
  const editable = can(role, 'edit');
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const panel = (['chat', 'comments', 'people'].includes(params.get('panel') ?? '') ? params.get('panel') : 'chat') as Panel;
  const setPanel = (p: Panel) => setParams((x) => { x.set('panel', p); return x; }, { replace: true });

  const editor = useRef<CodeEditorHandle>(null);
  const [doc, setDoc] = useState(room.code);
  const [save, setSave] = useState<SaveState>('saved');
  const [savedAt, setSavedAt] = useState(room.savedAt);
  const [cursorLine, setCursorLine] = useState(1);
  const [targetLine, setTargetLine] = useState(room.reviewRequest ? (api.commentsFor(room.id)[0]?.line ?? 1) : 1);
  const [focusLine, setFocusLine] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [focusKey, setFocusKey] = useState(0);
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);

  const presence = usePresence(room.id, me.id, editor, true);
  const comments = api.commentsFor(room.id);
  const counts = useMemo(() => {
    const m = new Map<number, number>();
    comments.forEach((c) => m.set(c.line, (m.get(c.line) ?? 0) + 1));
    return m;
  }, [comments]);

  const saveNow = useCallback(async () => {
    if (!can(role, 'save') || !editor.current) return;
    clearTimeout(pending.current);
    setSave('saving');
    try {
      setSavedAt(await api.saveCode(room.id, editor.current.doc()));
      setSave('saved');
    } catch {
      setSave('error');
    }
  }, [room.id, role]);

  // Changes are saved automatically a moment after the last keystroke (requirements, 4.5).
  const onLocalChange = useCallback((next: string) => {
    setDoc(next);
    setSave('unsaved');
    clearTimeout(pending.current);
    pending.current = setTimeout(saveNow, 1500);
  }, [saveNow]);

  useEffect(() => () => clearTimeout(pending.current), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void saveNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saveNow]);

  const lines = doc.split('\n');
  const lineText = (n: number) => lines[n - 1] ?? '';
  const showLine = (n: number) => {
    setFocusLine(n);
    editor.current?.scrollToLine(n);
  };
  const pickCommentLine = (n: number) => {
    setTargetLine(n);
    setFocusLine(n);
    setPanel('comments');
    setFocusKey((k) => k + 1);
  };

  async function askForReview() {
    setAsking(true);
    try {
      await api.requestReview(room.id, me.id);
      toast('Asked for a review. Members see it on their dashboards.');
    } finally {
      setAsking(false);
    }
  }

  const owner = api.userById(room.ownerId)!;
  const onlineUsers = presence.online.map((id) => api.userById(id)!).filter(Boolean);
  const reviewByMe = room.reviewRequest?.byId === me.id;

  return (
    <div className="relative isolate flex min-h-dvh flex-col gap-2 p-2 sm:gap-3 sm:p-3 lg:h-dvh">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_-10%,rgba(60,140,170,.18),transparent_45%)]" />
      <header className="edge sheen flex flex-wrap items-center gap-x-5 gap-y-2 rounded-panel px-3 py-2 sm:px-4 [--edge-fill:#0a1518]">
        <Link to="/dashboard" aria-label="Back to your dashboard" className="grid size-11 place-items-center rounded-control"><LogoMark /></Link>
        <div className="flex min-w-[min(100%,14rem)] flex-1 flex-col">
          <h1 className="truncate font-display text-2xl leading-tight font-bold tracking-[-0.025em]">{room.name}</h1>
          <p className="text-sm text-muted">{room.language}, {room.visibility}. Owner: {owner.id === me.id ? 'you' : owner.username}.</p>
        </div>
        <div role="group" className="flex items-center gap-3 rounded-full bg-canvas/60 py-1 pr-3 pl-1 ring-1 ring-line" aria-label={`${plural(onlineUsers.length, 'person', 'people')} online`}>
          <span className="flex -space-x-2">
            {onlineUsers.map((u) => <Avatar key={u.id} user={u} size={30} ring="#060d10" />)}
          </span>
          <span className="flex items-center gap-2 text-sm text-ink-2" aria-hidden="true">
            <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-mint/70 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-mint" /></span>
            {onlineUsers.length} here
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {role ? <RoleBadge role={role} /> : <span className="text-sm font-semibold text-ink-2">Watching</span>}
          {can(role, 'requestReview') && (
            <Button variant="outline" onClick={askForReview} loading={asking} disabled={reviewByMe}>
              {reviewByMe ? 'Review asked' : 'Ask for review'}
            </Button>
          )}
          {can(role, 'manageRoom') && <LinkButton to={`/rooms/${room.id}/settings`} variant="secondary">Room settings</LinkButton>}
        </div>
      </header>

      {role === 'guest' && (
        <p className="rounded-panel bg-tint-tide px-5 py-2.5 text-ink-2 ring-1 ring-secondary/60">
          You’re a <span className="font-semibold text-ink">Guest</span> here: you can watch the code and read comments and chat. Ask {owner.username}, the Owner, to make you an Editor.
        </p>
      )}
      {!role && (
        <p className="rounded-panel bg-tint-tide px-5 py-2.5 text-ink-2 ring-1 ring-secondary/60">
          You’re watching a public room. To edit or chat, ask {owner.username}, the Owner, for an invitation.
        </p>
      )}

      <main className="grid min-h-0 flex-1 gap-2 sm:gap-3 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-label="Code" className="edge flex min-h-[460px] min-w-0 flex-col overflow-hidden rounded-[20px] [--edge-fill:#060d10]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line/70 px-4 py-2">
            <span className="flex items-center gap-3">
              <span className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className="size-2.5 rounded-full bg-line-strong" />)}</span>
              <span className="rounded-chip bg-raised px-2.5 py-1 font-mono text-sm ring-1 ring-line">{room.fileName}</span>
              <span className="text-sm text-muted">{plural(lines.length, 'line')}</span>
            </span>
            {editable ? (
              <span className="flex items-center gap-3">
                <SaveStatus state={save} savedAt={savedAt} />
                <Button size="sm" variant="secondary" onClick={saveNow} disabled={save === 'saved' || save === 'saving'}>Save now</Button>
              </span>
            ) : (
              <span className="text-sm text-muted">Read only</span>
            )}
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor
              ref={editor}
              initialDoc={room.code}
              language={room.language}
              readOnly={!editable}
              label={`${room.fileName}, ${editable ? 'editable' : 'read only'}`}
              remoteCursors={presence.cursors}
              commentCounts={counts}
              focusLine={focusLine}
              onLocalChange={onLocalChange}
              onCursorLine={(n) => { setCursorLine(n); if (panel !== 'comments') setTargetLine(n); }}
              onCommentLine={pickCommentLine}
            />
          </div>
          <p className="border-t border-line/70 px-4 py-2 text-sm text-muted" aria-live="polite">
            {presence.cursors.length ? `${presence.cursors.map((c) => c.name).join(' and ')} ${presence.cursors.length === 1 ? 'is' : 'are'} editing. ` : ''}
            You’re on line {cursorLine}.
          </p>
        </section>

        <aside aria-label="Room panel" className="edge flex min-h-[480px] flex-col overflow-hidden rounded-[20px] [--edge-fill:#0a1518] lg:min-h-0">
          <div role="tablist" aria-label="Room panel" className="m-3 mb-0 flex gap-1 rounded-full bg-canvas/70 p-1 ring-1 ring-line">
            {([['chat', 'Chat', api.messagesFor(room.id).length], ['comments', 'Comments', comments.length], ['people', 'People', room.members.length]] as const)
              .map(([id, label, n]) => (
                <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={panel === id}
                  onClick={() => setPanel(id)}
                  className={cn('flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 font-semibold transition-colors',
                    panel === id ? 'bg-raised text-ink shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_4px_14px_-6px_rgba(0,0,0,.8)] ring-1 ring-line-strong' : 'text-ink-2 hover:text-ink')}>
                  {label} <span className="text-sm font-normal text-muted">{n}</span>
                </button>
              ))}
          </div>
          <div role="tabpanel" id={`panel-${panel}`} aria-labelledby={`tab-${panel}`} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
            {panel === 'chat' && <ChatPanel room={room} me={me} role={role} />}
            {panel === 'comments' && (
              <CommentsPanel room={room} me={me} role={role} lineText={lineText} lineCount={lines.length}
                targetLine={targetLine} setTargetLine={(n) => { setTargetLine(n); setFocusLine(n); }} onShowLine={showLine} focusKey={focusKey} />
            )}
            {panel === 'people' && <PeoplePanel room={room} me={me} role={role} presence={presence} />}
          </div>
        </aside>
      </main>
      <span className="sr-only" aria-live="polite">{role ? `You are ${ROLE_LABEL[role]} in this room.` : ''}</span>
    </div>
  );
}

function SaveStatus({ state, savedAt }: { state: SaveState; savedAt: string }) {
  const [, force] = useState(0);
  useEffect(() => {
    const t = setInterval(() => force((x) => x + 1), 30_000);
    return () => clearInterval(t);
  }, []);
  const text = {
    saved: `Saved ${timeAgoInline(savedAt)}`,
    unsaved: 'Unsaved changes',
    saving: 'Saving…',
    error: 'Couldn’t save. Check your connection and save again.',
  }[state];
  return (
    <span aria-live="polite" className={cn('flex items-center gap-2 text-sm', state === 'error' ? 'text-danger' : 'text-ink-2')}>
      <span aria-hidden="true" className={cn('size-2 rounded-full', state === 'saved' ? 'bg-mint' : state === 'error' ? 'bg-danger' : 'bg-sun')} />
      {text}
    </span>
  );
}

function WorkspaceSkeleton() {
  return (
    <div role="status" aria-label="Opening the room" className="flex min-h-dvh flex-col">
      <div className="flex items-center gap-4 border-b border-line bg-surface px-5 py-3">
        <Skeleton className="size-11" /><Skeleton className="h-8 w-64" />
      </div>
      <div className="grid flex-1 gap-0 lg:grid-cols-[1fr_400px]">
        <div className="flex flex-col gap-2 p-6">{Array.from({ length: 14 }, (_, i) => <Skeleton key={i} className="h-4" />)}</div>
        <div className="hidden flex-col gap-3 bg-surface p-5 lg:flex"><Skeleton className="h-10" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
      </div>
    </div>
  );
}
