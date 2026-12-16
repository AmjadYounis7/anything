import { useState, type ReactNode } from 'react';
import { CursorTag, RoleBadge, cn, spotlight } from '@/components/ui';
import { appear, buildTrack, codeColors, loopKeyframes } from './typing';
import { Typed } from './Typed';

const INK = { you: '#3c8caa', mara: '#ff8a5c', theo: '#f2c14e', ines: '#9fe3c9' };

/* ======================================================================
   Hero headline: three teammates type it, hold it, erase it, repeat.
   ====================================================================== */

const HEAD_CYCLE = 8.4;
const HEAD = [
  { who: 'Mara', color: INK.mara, pre: '', track: buildTrack({ id: 'h1', text: 'Edit the same file,', start: 0.3, erase: 6.95 }, HEAD_CYCLE) },
  { who: 'Theo', color: INK.theo, pre: ' ', track: buildTrack({ id: 'h2', text: 'comment on', start: 0.95, erase: 6.65 }, HEAD_CYCLE) },
  { who: 'Ines', color: INK.ines, pre: ' ', track: buildTrack({ id: 'h3', text: 'the exact line.', start: 1.35, erase: 6.35 }, HEAD_CYCLE) },
];

export function Headline({ center }: { center?: boolean }) {
  return (
    <h1 className={cn('max-w-[11em] font-display text-[clamp(52px,9vw,136px)] leading-[0.94] font-bold tracking-[-0.045em] whitespace-pre-wrap', center && 'mx-auto text-center')}>
      <span className="sr-only">Edit the same file, comment on the exact line.</span>
      <span aria-hidden="true">
        {HEAD.map((s) => (
          <span key={s.who}>{s.pre}<Typed chars={s.track.chars} color={s.color} name={s.who} underline tagBelow /></span>
        ))}
      </span>
    </h1>
  );
}

/* ======================================================================
   Hero preview: a room in motion. Everything loops in CSS on a 10s cycle.
   ====================================================================== */

const P_CYCLE = 10;
const MARA_TYPED = 'jitter(200 * 2 ** i));';
const THEO_TYPED = '(0.5 + Math.random() / 2);';
const P_MARA = buildTrack({ id: 'pm', text: MARA_TYPED, start: 1, erase: 8.3, type: 0.085, linger: 2.5 }, P_CYCLE);
const P_THEO = buildTrack({ id: 'pt', text: THEO_TYPED, start: 2.3, erase: 8.7, type: 0.075, linger: 2 }, P_CYCLE);

const PREVIEW: [keyof typeof INK | null, string, 'mara' | 'theo' | null][] = [
  ['you', 'export async function retry<T>(task: () => Promise<T>, attempts = 5) {', null],
  ['you', '  for (let i = 0; i < attempts; i++) {', null],
  ['you', '    try {', null],
  ['you', '      return await task();', null],
  ['mara', '    } catch (error) {', null],
  ['mara', '      await sleep(', 'mara'],
  ['mara', '    }', null],
  ['you', '  }', null],
  [null, '', null],
  ['theo', 'function jitter(ms: number): number {', null],
  ['theo', '  return ms * ', 'theo'],
  ['theo', '}', null],
];

function Code({ src }: { src: string }) {
  const colors = codeColors(src);
  return <>{[...src].map((ch, i) => <span key={i} style={{ color: colors[i] }}>{ch}</span>)}</>;
}

export function RoomPreview() {
  return (
    <div className="flatten-on-scroll">
      <div className="edge sheen overflow-hidden rounded-hero shadow-[0_80px_160px_-60px_rgba(40,129,159,.55),0_0_0_1px_rgba(0,0,0,.4)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-line-strong" />)}</span>
            <span className="font-display text-lg font-semibold">Retry with backoff</span>
            <span className="rounded-chip border border-line-strong px-2 font-mono text-[13px] text-ink-2">retry.ts</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-ink-2">
            <span className="grid" aria-hidden="true">
              <span className="pv-s0 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-mint" />Saved 2 minutes ago</span>
              <span className="pv-s1 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-sun" />Unsaved changes</span>
              <span className="pv-s2 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-mint" />Saved just now</span>
            </span>
            <span className="flex -space-x-1.5" aria-hidden="true">
              {(['mara', 'theo', 'ines', 'you'] as const).map((p) => <span key={p} className="size-7 rounded-full border-2 border-surface" style={{ background: INK[p] }} />)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap">
          <div className="min-w-0 flex-[999_1_560px] overflow-x-auto bg-canvas py-3 font-mono text-sm leading-7" aria-hidden="true">
            {PREVIEW.map(([who, src, typing], i) => (
              <div key={i} className="flex h-7 min-w-[620px]" style={{ background: typing ? `${INK[typing]}14` : undefined }}>
                <span className="w-1 shrink-0" style={{ background: who ? INK[who] : 'transparent' }} />
                <span className="w-12 shrink-0 pr-4 text-right text-faint">{i + 1}</span>
                <span className="grid w-5 shrink-0 place-items-center">{i === 5 && <span className="pv-c size-2 rounded-full bg-spark" />}</span>
                <span className="whitespace-pre">
                  <Code src={src} />
                  {typing === 'mara' && <Typed chars={P_MARA.chars} colors={codeColors(MARA_TYPED)} color={INK.mara} name="Mara" small />}
                  {typing === 'theo' && <Typed chars={P_THEO.chars} colors={codeColors(THEO_TYPED)} color={INK.theo} name="Theo" small />}
                </span>
              </div>
            ))}
          </div>
          <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-4 border-l border-line p-5 text-[15px]">
            <div className="pv-c author-rule rounded-control bg-raised py-3 pr-3.5 pl-4" style={{ ['--rule' as string]: INK.ines }}>
              <p className="text-sm text-muted">Ines on line 6</p>
              <p className="text-ink-2">Should the wait have an upper limit?</p>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-muted">Room chat</p>
              <p className="pv-m1 text-ink-2"><span className="font-semibold text-ink">Mara</span> Wrapping the delay now.</p>
              <p className="pv-m2 text-ink-2"><span className="font-semibold text-ink">Theo</span> Jitter helper is at the bottom.</p>
              <p className="pv-m3 text-ink-2"><span className="font-semibold text-ink">Ines</span> Left a comment on line 6.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const statusCss = (name: string, on: [number, number][]) =>
  loopKeyframes(name, P_CYCLE, [[0, `opacity:${on.some(([a]) => a === 0) ? 1 : 0}`], ...on.flatMap(([a, b]) => [[a, 'opacity:1'], [b, 'opacity:0']] as [number, string][]), [P_CYCLE, `opacity:${on.some(([a]) => a === 0) ? 1 : 0}`]], 'step-end');

/* ======================================================================
   Feature grid: four tiles of different sizes, each with a small live demo.
   ====================================================================== */

const B_CYCLE = 9;
const SAVE_LINE = 'const maxDelay = 30_000;';
const B_SAVE = buildTrack({ id: 'bs', text: SAVE_LINE, start: 0.6, erase: 7.4, type: 0.08, linger: 1 }, B_CYCLE);

function Tile({ title, text, className, children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <article {...spotlight} className={cn('spotlight edge sheen reveal flex flex-col gap-6 overflow-hidden rounded-[22px] p-6 sm:p-8', className)}>
      <div aria-hidden="true" className="relative min-h-52 flex-1 overflow-hidden rounded-panel border border-line/60 bg-canvas/80">{children}</div>
      <div>
        <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]">{title}</h3>
        <p className="mt-1.5 max-w-[42ch] text-ink-2">{text}</p>
      </div>
    </article>
  );
}

const LINES = [
  ['you', 'for (let i = 0; i < attempts; i++) {'], ['you', '  try {'], ['mara', '    return await task();'],
  ['mara', '  } catch (error) {'], ['theo', '    await sleep(jitter(delay));'], ['ines', '  }'], ['you', '}'],
] as const;

export function FeatureGrid() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Tile className="lg:col-span-2" title="Every cursor, live" text="See where each teammate is working and what they type, the moment they type it.">
        <div className="py-4 font-mono text-[13px] leading-7">
          {LINES.map(([who, src], i) => (
            <div key={i} className="flex"><span className="w-1" style={{ background: INK[who] }} /><span className="w-10 pr-3 text-right text-faint">{i + 1}</span><span className="whitespace-pre"><Code src={src} /></span></div>
          ))}
        </div>
        {([['bc-mara', 'Mara', INK.mara], ['bc-theo', 'Theo', INK.theo], ['bc-ines', 'Ines', INK.ines]] as const).map(([cls, name, color]) => (
          <span key={cls} className={cn(cls, 'absolute top-0 left-0 h-5 w-0.5')} style={{ background: color }}>
            <CursorTag name={name} color={color} className="absolute bottom-full left-0 mb-0.5 rounded-[6px_6px_6px_0]! text-[11px]! leading-4!" />
          </span>
        ))}
      </Tile>

      <Tile title="Comments on the exact line" text="Feedback sits on the line it’s about, so nobody hunts for what a note means.">
        <div className="py-4 font-mono text-[13px] leading-7">
          {LINES.slice(2, 6).map(([who, src], i) => (
            <div key={i} className={cn('flex', i === 2 && 'bg-tint-spark')}><span className="w-1" style={{ background: INK[who] }} /><span className="grid w-7 place-items-center">{i === 2 && <span className="size-2 rounded-full bg-spark" />}</span><span className="whitespace-pre"><Code src={src} /></span></div>
          ))}
        </div>
        <div className="bt-c1 author-rule absolute right-3 bottom-3 left-3 rounded-control bg-raised px-3 py-2 font-sans text-sm" style={{ ['--rule' as string]: INK.ines }}>
          <p className="text-muted">Ines on line 5</p><p className="text-ink-2">Cap this at 30 seconds?</p>
        </div>
      </Tile>

      <Tile title="Talk in the room" text="A chat next to the code, for everyone in the room. Guests can read along.">
        <div className="flex flex-col gap-3 p-4 font-sans text-sm">
          <p className="bt-m1 text-ink-2"><span className="font-semibold text-ink">Theo</span> Adding a cap now.</p>
          <p className="bt-m2 text-ink-2"><span className="font-semibold text-ink">Mara</span> 30 seconds sounds right.</p>
          <p className="bt-m3 text-ink-2"><span className="font-semibold text-ink">Ines</span> Thanks, resolving my comment.</p>
          <span className="absolute right-4 bottom-4 left-4 rounded-control border border-line-strong px-3 py-2 text-faint">Message the room</span>
        </div>
      </Tile>

      <Tile className="lg:col-span-2" title="Saved as you type" text="Work is saved a moment after you stop typing. Editors can also save right away.">
        <div className="flex h-full flex-col justify-between gap-6 p-5">
          <div className="font-mono text-[15px] leading-8 whitespace-pre">
            <div className="text-faint">// retry.ts, line 4</div>
            <div><Code src="  " /><Typed chars={B_SAVE.chars} colors={codeColors(SAVE_LINE)} color={INK.theo} name="Theo" small /></div>
          </div>
          <span className="grid self-start font-sans text-sm text-ink-2">
            <span className="bs-0 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-mint" />All changes saved</span>
            <span className="bs-1 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-sun" />Unsaved changes</span>
            <span className="bs-2 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-sun" />Saving…</span>
            <span className="bs-3 [grid-area:1/1] flex items-center gap-2"><span className="size-2 rounded-full bg-mint" />Saved just now</span>
          </span>
        </div>
      </Tile>
    </div>
  );
}

const cursorPath = (name: string, pts: [number, number, number][]) =>
  loopKeyframes(name, B_CYCLE, pts.map(([t, x, y]) => [t, `transform:translate(${x}px,${y}px)`]), 'cubic-bezier(.45,0,.2,1)');

/* ======================================================================
   Roles: drag to compare what an Editor and a Guest see.
   ====================================================================== */

function MiniRoom({ role }: { role: 'editor' | 'guest' }) {
  const editor = role === 'editor';
  return (
    <div className="flex h-full flex-col bg-surface">
      <div className={cn('flex items-center gap-3 border-b border-line px-4 py-3', !editor && 'justify-end')}>
        {editor && <RoleBadge role="editor" />}
        <span className="font-display text-base font-semibold">Retry with backoff</span>
        {!editor && <RoleBadge role="guest" />}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div className="flex flex-col border-r border-line">
          {!editor && <p className="border-b border-line bg-tint-tide px-4 py-2 text-sm text-ink-2">Read only. You’re watching as a Guest.</p>}
          <div className="flex-1 bg-canvas py-3 font-mono text-[13px] leading-7">
            {LINES.slice(0, 5).map(([who, src], i) => (
              <div key={i} className={cn('flex', editor && i === 4 && 'bg-tint-tide')}>
                <span className="w-1" style={{ background: INK[who] }} /><span className="w-9 pr-3 text-right text-faint">{i + 1}</span>
                <span className="whitespace-pre"><Code src={src} /></span>
                {editor && i === 4 && <span className="ml-0.5 w-0.5 animate-blink bg-primary" />}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
            {editor ? <><span className="flex items-center gap-2 text-ink-2"><span className="size-2 rounded-full bg-mint" />Saved just now</span><span className="rounded-lg bg-secondary px-3 py-1.5 font-semibold">Save now</span></>
              : <span className="text-muted">Editing is off for Guests</span>}
          </div>
        </div>
        <div className="flex flex-col gap-3 p-4 text-sm">
          <p className="font-semibold text-muted">Comments</p>
          <div className="author-rule rounded-control bg-raised py-2 pr-3 pl-3" style={{ ['--rule' as string]: INK.ines }}><span className="text-ink-2">Should the wait have an upper limit?</span></div>
          {editor ? <span className="self-start rounded-lg bg-primary px-3 py-1.5 font-semibold text-canvas">Add comment</span>
            : <span className="rounded-lg border border-dashed border-line-strong px-3 py-1.5 text-ink-2">Guests read comments</span>}
          <p className="mt-2 font-semibold text-muted">Chat</p>
          <p className="text-ink-2"><span className="font-semibold text-ink">Mara</span> Wrapping the delay now.</p>
          <div className="mt-auto">
            {editor ? <span className="flex items-center justify-between rounded-control border border-line-strong px-3 py-2 text-faint">Message the room<span className="rounded-md bg-primary px-2 py-0.5 font-semibold text-canvas">Send</span></span>
              : <span className="block rounded-control border border-dashed border-line-strong px-3 py-2 text-ink-2">Guests can read the chat but can’t send messages</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RoleCompare() {
  const [x, setX] = useState(40);
  return (
    <div className="flex flex-col gap-3">
      <div className="edge relative h-[440px] overflow-hidden rounded-[22px] select-none has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent">
        <div className="absolute inset-0 min-w-[640px]" aria-hidden="true"><MiniRoom role="editor" /></div>
        <div className="absolute inset-0 min-w-[640px]" style={{ clipPath: `inset(0 0 0 ${x}%)` }} aria-hidden="true"><MiniRoom role="guest" /></div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${x}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-canvas shadow-[0_8px_24px_-8px_rgba(0,0,0,.7)]">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7 5l-4 5 4 5M13 5l4 5-4 5" stroke="currentColor" strokeWidth="1.75" /></svg>
          </span>
        </div>
        <label htmlFor="compare" className="sr-only">Drag to compare what an Editor and a Guest see</label>
        <input id="compare" type="range" min={4} max={96} value={x} onChange={(e) => setX(Number(e.target.value))}
          aria-valuetext={`${x}% Editor, ${100 - x}% Guest`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <p className="flex justify-between text-sm text-muted"><span>Editor</span><span>Drag to compare</span><span>Guest</span></p>
    </div>
  );
}

/* ======================================================================
   All the CSS the loops above need, in one <style> tag.
   ====================================================================== */

export const LANDING_CSS = [
  ...HEAD.map((s) => s.track.css),
  P_MARA.css, P_THEO.css, B_SAVE.css,
  appear('pv-c', P_CYCLE, 4.3, 9.1, 6),
  appear('pv-m1', P_CYCLE, 0.8, 9.3), appear('pv-m2', P_CYCLE, 3.2, 9.3), appear('pv-m3', P_CYCLE, 5.3, 9.3),
  statusCss('pv-s0', [[0, 1]]), statusCss('pv-s1', [[1, 4.4]]), statusCss('pv-s2', [[4.4, 9.9]]),
  appear('bt-c1', B_CYCLE, 1.2, 8.2), appear('bt-m1', B_CYCLE, 0.6, 8.4, 6), appear('bt-m2', B_CYCLE, 2.4, 8.4, 6), appear('bt-m3', B_CYCLE, 4.4, 8.4, 6),
  loopKeyframes('bs-0', B_CYCLE, [[0, 'opacity:1'], [0.7, 'opacity:0'], [8.6, 'opacity:1'], [B_CYCLE, 'opacity:1']], 'step-end'),
  loopKeyframes('bs-1', B_CYCLE, [[0, 'opacity:0'], [0.7, 'opacity:1'], [3.4, 'opacity:0'], [B_CYCLE, 'opacity:0']], 'step-end'),
  loopKeyframes('bs-2', B_CYCLE, [[0, 'opacity:0'], [3.4, 'opacity:1'], [4.1, 'opacity:0'], [B_CYCLE, 'opacity:0']], 'step-end'),
  loopKeyframes('bs-3', B_CYCLE, [[0, 'opacity:0'], [4.1, 'opacity:1'], [8.6, 'opacity:0'], [B_CYCLE, 'opacity:0']], 'step-end'),
  cursorPath('bc-mara', [[0, 216, 132], [2.2, 216, 132], [3.2, 248, 132], [5.6, 248, 132], [6.6, 216, 132], [B_CYCLE, 216, 132]]),
  cursorPath('bc-theo', [[0, 232, 76], [1.5, 232, 76], [2.6, 60, 188], [6.2, 60, 188], [7.2, 232, 76], [B_CYCLE, 232, 76]]),
  cursorPath('bc-ines', [[0, 122, 20], [3.8, 122, 20], [4.8, 268, 20], [7.8, 268, 20], [8.6, 122, 20], [B_CYCLE, 122, 20]]),
  // Resting states, used when motion is reduced (and before animations start).
  '.pv-s1,.pv-s2,.bs-1,.bs-2,.bs-3{opacity:0}',
  '.bc-mara{transform:translate(216px,132px)}.bc-theo{transform:translate(232px,76px)}.bc-ines{transform:translate(122px,20px)}',
].join('\n');
