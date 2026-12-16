import { useEffect, useState } from 'react';
import { useTitle } from '@/lib/useTitle';
import { Link, useSearchParams } from 'react-router';
import * as api from '@/lib/api';
import { useUser } from '@/lib/auth';
import { plural, timeAgoInline } from '@/lib/format';
import { LANGUAGES, type Language } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { AppPage, PageTitle } from '@/components/AppHeader';
import { CodeThumb } from '@/components/CodeThumb';
import { Button, ChoiceGroup, EmptyState, ErrorState, LoadingRows, RoleBadge, cn, spotlight } from '@/components/ui';

export function PublicRooms() {
  useTitle('Public rooms');
  const user = useUser();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const lang = (params.get('lang') as Language | null) ?? 'all';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [draft, setDraft] = useState(q);

  const update = (patch: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === undefined || v === '' || v === 'all' || v === 1 ? next.delete(k) : next.set(k, String(v))));
    setParams(next, { replace: true });
  };

  // Search as you type, a moment after the last key.
  useEffect(() => {
    const t = setTimeout(() => draft !== q && update({ q: draft.trim(), page: 1 }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const { data, loading, error, reload } = useLoad(() => api.searchPublicRooms(q, lang, page), [q, lang, page]);

  return (
    <AppPage>
      <PageTitle sub="Rooms their owners made public. Open one to watch the code and read the comments; ask the owner for an invitation to edit.">
        Public rooms
      </PageTitle>

      <div className="mb-8 flex flex-col gap-6">
        <div className="flex max-w-xl flex-col gap-1.5">
          <label htmlFor="search" className="font-semibold">Search by name or description</label>
          <input id="search" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="For example: parser, kata, cache"
            className="h-12 rounded-control border border-line-strong bg-canvas px-4 placeholder:text-faint focus:border-primary focus:outline-none" />
        </div>
        <ChoiceGroup<Language | 'all'> legend="Language" value={lang} onChange={(v) => update({ lang: v, page: 1 })}
          options={[{ value: 'all', label: 'All languages' }, ...LANGUAGES.map((l) => ({ value: l, label: l }))]} />
      </div>

      <p aria-live="polite" className="mb-4 text-ink-2">
        {loading ? 'Searching…' : data ? `${plural(data.total, 'public room')}${q ? ` matching “${q}”` : ''}${lang !== 'all' ? ` in ${lang}` : ''}` : ''}
      </p>

      {error ? (
        <ErrorState title="We couldn’t load public rooms" detail={error} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : loading && !data ? (
        <LoadingRows rows={6} label="Loading public rooms" />
      ) : data && data.rooms.length === 0 ? (
        <EmptyState title="No public rooms match"
          detail="Try a shorter search or another language."
          action={<Button variant="outline" onClick={() => { setDraft(''); update({ q: '', lang: 'all', page: 1 }); }}>Clear search and filters</Button>} />
      ) : data && (
        <>
          <ul className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3', loading && 'opacity-60')}>
            {data.rooms.map((r) => {
              const owner = api.userById(r.ownerId)!;
              const role = api.roleIn(r, user.id);
              return (
                <li key={r.id}>
                  <Link to={`/rooms/${r.id}`} {...spotlight}
                    className="group spotlight edge relative flex h-full flex-col overflow-hidden rounded-[20px] transition-transform duration-300 [--edge-fill:#0a1518] hover:-translate-y-1">
                    <span className="relative block h-24 overflow-hidden border-b border-line/70 bg-canvas/70">
                      <CodeThumb code={r.code} lines={5} className="px-2 pt-3 text-[11px] opacity-75 transition-opacity group-hover:opacity-100" />
                      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0a1518] to-transparent" />
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: owner.color }} />
                    </span>
                    <span className="flex flex-1 flex-col gap-3 p-5">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl leading-tight font-semibold tracking-[-0.02em]">{r.name}</span>
                      {role && <RoleBadge role={role} className="shrink-0" />}
                    </span>
                    <span className="flex-1 text-ink-2">{r.description}</span>
                    <span className="text-sm text-muted">{r.language}. By {owner.username}, {plural(r.members.length, 'member')}. Updated {timeAgoInline(r.updatedAt)}.</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {data.pages > 1 && (
            <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>Previous</Button>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" onClick={() => update({ page: n })} aria-current={n === page ? 'page' : undefined}
                  className={cn('grid size-11 place-items-center rounded-control font-semibold', n === page ? 'bg-secondary text-ink' : 'text-ink-2 hover:bg-raised')}>
                  {n}
                </button>
              ))}
              <Button variant="outline" disabled={page >= data.pages} onClick={() => update({ page: page + 1 })}>Next</Button>
            </nav>
          )}
        </>
      )}
    </AppPage>
  );
}
