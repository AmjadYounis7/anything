import { CursorTag, cn, spotlight } from '@/components/ui';
import { ROLE_SUMMARY } from '@/lib/permissions';
import type { RoomRole } from '@/lib/types';
import { buildTrack } from './typing';
import { Typed } from './Typed';

const INK = { you: '#3c8caa', mara: '#ff8a5c', theo: '#f2c14e', ines: '#9fe3c9' };

/* ---------- teammates' pointers drifting over the hero ---------- */

function Pointer({ name, color, className }: { name: string; color: string; className: string }) {
  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute z-10 hidden lg:block', className)}>
      <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[0_6px_12px_rgba(0,0,0,.5)]">
        <path d="M3 2.5v17l4.6-4.2 3.2 6.6 2.7-1.3-3.1-6.4H17z" fill={color} stroke="#04090b" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <CursorTag name={name} color={color} className="-mt-1 ml-4 px-2.5 text-[13px]! leading-6!" />
    </span>
  );
}

export function HeroPointers() {
  return (
    <>
      <Pointer name="Mara" color={INK.mara} className="top-[18%] left-[6%] [animation:drift-a_16s_ease-in-out_infinite]" />
      <Pointer name="Theo" color={INK.theo} className="top-[10%] right-[9%] [animation:drift-b_19s_ease-in-out_infinite]" />
      <Pointer name="Ines" color={INK.ines} className="top-[66%] left-[10%] [animation:drift-c_14s_ease-in-out_infinite]" />
    </>
  );
}

/* ---------- three tools become one room ---------- */

const TOOLS = [
  { name: 'Code pasted into chat', detail: 'Out of date the moment someone edits it.', mock: 'await sleep(200) // is this the latest?' },
  { name: 'Screen sharing to pair', detail: 'One person types, everyone else watches.', mock: 'Sam is presenting. You can’t edit.' },
  { name: 'A separate review tool', detail: 'Feedback lands away from where the code was written.', mock: '3 comments on a diff you haven’t seen' },
];

export function ThreeIntoOne() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_180px_minmax(0,1fr)] lg:gap-0">
      <ul className="flex flex-col gap-4">
        {TOOLS.map((t, i) => (
          <li key={t.name} className={cn('reveal flex h-[96px] flex-col justify-center gap-1 rounded-panel border border-dashed border-line-strong px-5', i === 1 && 'lg:ml-8')}>
            <span className="relative self-start font-display text-xl font-semibold tracking-[-0.015em] text-muted">
              <del className="no-underline">{t.name}</del>
              <span aria-hidden="true" className="draw absolute inset-x-[-0.1em] top-[55%] h-[2px] bg-spark" />
            </span>
            <span className="text-sm text-ink-2">{t.detail}</span>
          </li>
        ))}
      </ul>

      <svg aria-hidden="true" className="hidden lg:block" width="180" height="320" viewBox="0 0 180 320" fill="none">
        {[48, 160, 272].map((y, i) => (
          <path key={y} d={`M0 ${y} C 90 ${y}, 90 160, 180 160`} stroke={i === 1 ? '#3c8caa' : '#26424c'} strokeWidth="2" strokeDasharray="6 8"
            className="[animation:dash-flow_1.2s_linear_infinite]" />
        ))}
        <circle cx="176" cy="160" r="5" fill="#3c8caa" />
      </svg>

      <div {...spotlight} className="spotlight edge sheen reveal rounded-[22px] p-6 shadow-[0_40px_120px_-40px_rgba(40,129,159,.6)] [--edge-fill:#0b1a1f] sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <span className="font-display text-2xl font-semibold tracking-[-0.02em]">One CodeCollab room</span>
          <span className="flex -space-x-1.5">{Object.values(INK).map((c) => <span key={c} className="size-7 rounded-full border-2 border-[#0b1a1f]" style={{ background: c }} />)}</span>
        </div>
        <ul className="flex flex-col">
          {[
            ['The code, live', 'Everyone edits the same file and sees every change as it happens.'],
            ['Comments on the line', 'Feedback sits exactly where it applies.'],
            ['A chat beside it', 'Talk without leaving the code.'],
            ['A role for everyone', 'Owner, Editor or Guest, so nobody wonders what they can do.'],
          ].map(([t, d]) => (
            <li key={t} className="flex gap-3 border-t border-line py-3.5 first:border-0 first:pt-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0"><path d="M4 10.5l4 4L16 6" stroke="#9fe3c9" strokeWidth="2" /></svg>
              <span><span className="block font-semibold">{t}</span><span className="text-ink-2">{d}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- role cards ---------- */

const CAN: [string, RoomRole[]][] = [
  ['Read code, comments and chat', ['owner', 'editor', 'guest']],
  ['Send chat messages', ['owner', 'editor']],
  ['Edit and save code', ['owner', 'editor']],
  ['Comment on lines', ['owner', 'editor']],
  ['Invite members and change roles', ['owner']],
  ['Edit or delete the room', ['owner']],
];

export function RoleCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(['owner', 'editor', 'guest'] as RoomRole[]).map((role) => (
        <article key={role} {...spotlight}
          className={cn('spotlight edge sheen reveal flex flex-col gap-5 rounded-[22px] p-6', role === 'owner' && 'shadow-[0_30px_90px_-40px_rgba(60,140,170,.7)]')}>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className={cn('size-3 rounded-full', role === 'owner' ? 'bg-primary' : role === 'editor' ? 'bg-secondary ring-1 ring-primary/60' : 'ring-1 ring-line-strong')} />
            <h3 className="font-display text-3xl font-semibold tracking-[-0.025em] capitalize">{role}</h3>
          </div>
          <p className="text-ink-2">{ROLE_SUMMARY[role]}</p>
          <ul className="mt-auto flex flex-col">
            {CAN.map(([what, who]) => {
              const yes = who.includes(role);
              return (
                <li key={what} className={cn('flex items-center gap-3 border-t border-line py-2.5 text-[15px]', yes ? 'text-ink' : 'text-faint')}>
                  {yes ? (
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" role="img" aria-label="Can"><path d="M4 10.5l4 4L16 6" stroke="#9fe3c9" strokeWidth="2" /></svg>
                  ) : (
                    <span role="img" aria-label="Can’t" className="mx-0.5 block h-0.5 w-3.5 rounded bg-line-strong" />
                  )}
                  {what}
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}

/* ---------- the loop ---------- */

export function LoopRing() {
  return (
    <div className="reveal relative mx-auto aspect-square w-full max-w-[520px]">
      <div aria-hidden="true" className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(255,138,92,.18),transparent_68%)] [animation:breathe_6s_ease-in-out_infinite]" />
      <svg aria-hidden="true" viewBox="0 0 440 440" fill="none" className="absolute inset-0 h-full w-full">
        <circle cx="220" cy="220" r="168" stroke="#1a2e35" strokeWidth="1.5" />
        <g className="origin-center [animation:spin-slow_80s_linear_infinite] [transform-box:fill-box]">
          <circle cx="220" cy="220" r="202" stroke="#26424c" strokeWidth="1" strokeDasharray="2 10" />
        </g>
        {/* over the top: edit, then comment */}
        <path d="M74.5 136 A 168 168 0 0 1 365.5 136" stroke="#ff8a5c" strokeWidth="2.5" strokeDasharray="7 9" className="[animation:dash-flow_1.3s_linear_infinite]" />
        <path d="M352 124l14 13-18 4" stroke="#ff8a5c" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {/* under the bottom: comment, then edit again */}
        <path d="M365.5 304 A 168 168 0 0 1 74.5 304" stroke="#ff8a5c" strokeOpacity=".65" strokeWidth="2.5" strokeDasharray="7 9" className="[animation:dash-flow_1.3s_linear_infinite]" />
        <path d="M88 316l-14-13 18-4" stroke="#ff8a5c" strokeOpacity=".65" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <p aria-hidden="true" className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-muted">the loop your<br />team stays in</p>
      <ol start={4}>
        <li className="edge sheen absolute top-1/2 left-0 flex w-[34%] -translate-y-1/2 flex-col items-center gap-1 rounded-panel px-3 py-3 text-center [--edge-fill:#0b1a1f]">
          <span className="font-display text-3xl font-bold text-spark">4</span>
          <span className="font-display text-lg leading-tight font-semibold">Edit together, live</span>
        </li>
        <li className="edge sheen absolute top-1/2 right-0 flex w-[34%] -translate-y-1/2 flex-col items-center gap-1 rounded-panel px-3 py-3 text-center [--edge-fill:#0b1a1f]">
          <span className="font-display text-3xl font-bold text-spark">5</span>
          <span className="font-display text-lg leading-tight font-semibold">Comment on exact lines</span>
        </li>
      </ol>
    </div>
  );
}

/* ---------- the closing line, typed by you ---------- */

const CTA_CYCLE = 7.5;
export const CTA_TRACK = buildTrack({ id: 'cta', text: 'Open your first room', start: 0.4, erase: 5.6, type: 0.075, linger: 1.4 }, CTA_CYCLE);

export function TypedCTA() {
  return (
    <h2 id="cta-h" className="mx-auto max-w-[10em] text-center font-display text-[clamp(52px,8.5vw,128px)] leading-[0.94] font-bold tracking-[-0.045em] whitespace-pre-wrap">
      <span className="sr-only">Open your first room</span>
      <span aria-hidden="true"><Typed chars={CTA_TRACK.chars} color={INK.you} name="You" tagBelow /></span>
    </h2>
  );
}
