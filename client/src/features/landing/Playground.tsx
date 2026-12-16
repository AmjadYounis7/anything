import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { codeColors } from './typing';
import { cn } from '@/components/ui';

/**
 * "Your turn": a real line of retry.ts that the visitor types into. The room answers the way a
 * room does in the app: the line takes their color, it saves a moment after they stop, a
 * teammate answers the comment on that line, and another one replies in the chat.
 * Everything here answers the visitor's own typing; nothing moves by itself.
 */

const INK = { you: '#3c8caa', mara: '#ff8a5c', theo: '#f2c14e', ines: '#9fe3c9' };

const BEFORE = [
  'export async function retry<T>(task: () => Promise<T>, attempts = 5) {',
  '  for (let i = 0; i < attempts; i++) {',
  '    try {',
  '      return await task();',
  '    } catch (error) {',
  '      const wait = 200 * 2 ** i;',
];
const PREFIX = '      const maxDelay = ';
const AFTER = [
  '      await sleep(Math.min(wait, maxDelay));',
  '    }',
  '  }',
  '}',
];
const YOUR_LINE = BEFORE.length + 1;

type Save = 'idle' | 'unsaved' | 'saving' | 'saved';

function Code({ src }: { src: string }) {
  const colors = codeColors(src);
  return <>{[...src].map((ch, i) => <span key={i} style={{ color: colors[i] }}>{ch}</span>)}</>;
}

function Line({ n, rule, children, active, mark }: { n: number; rule?: string; children: ReactNode; active?: boolean; mark?: string }) {
  return (
    <div className={cn('flex min-h-7 items-center whitespace-pre transition-colors duration-300', active && 'bg-primary/[0.07]')}>
      <span className="w-1 self-stretch transition-colors duration-300" style={{ background: rule ?? 'transparent' }} />
      <span className="relative w-10 shrink-0 pr-3 text-right text-faint select-none">
        {mark && <i aria-hidden="true" className="absolute top-1/2 left-1.5 size-2 -translate-y-1/2 rounded-full" style={{ background: mark }} />}
        {n}
      </span>
      <span className="relative flex min-w-0 items-center">{children}</span>
    </div>
  );
}

function Tag({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute z-10 rounded-[6px_6px_6px_0] px-1.5 font-sans text-[11px] leading-[18px] font-semibold text-canvas', className)} style={{ background: color }}>
      {name}
    </span>
  );
}

export function Playground() {
  const [value, setValue] = useState('');
  const [save, setSave] = useState<Save>('idle');
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState(0); // 0 nothing, 1 typed, 2 saved, 3 ines answered, 4 mara chatted
  const timers = useRef<number[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  function onType(next: string) {
    setValue(next);
    if (!next.trim()) { clear(); setSave('idle'); return; }
    setStep((s) => Math.max(s, 1));
    setSave('unsaved');
    clear();
    later(900, () => {
      setSave('saving');
      later(550, () => {
        setSave('saved');
        setStep((s) => {
          if (s < 2) {
            later(1300, () => setStep((t) => Math.max(t, 3)));
            later(2900, () => setStep((t) => Math.max(t, 4)));
          }
          return Math.max(s, 2);
        });
      });
    });
  }

  function reset() {
    clear();
    setValue('');
    setSave('idle');
    setStep(0);
    input.current?.focus();
  }

  const typed = step >= 1;
  const width = Math.max(value.length, 7);
  const said = value.trim().replace(/;+$/, '') || '30_000';

  const checks = [
    { at: 1, text: 'Your line takes your color, so everyone can see who wrote it' },
    { at: 2, text: 'It saves a moment after you stop typing' },
    { at: 3, text: 'A teammate answers the comment on your line' },
    { at: 4, text: 'And the room chat picks it up' },
  ];

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-8">
        <ol className="flex flex-col gap-1">
          {checks.map((c) => {
            const done = step >= c.at;
            return (
              <li key={c.at} className={cn('flex items-start gap-4 rounded-control px-3 py-3 transition-colors duration-500', done ? 'text-ink' : 'text-muted')}>
                <span aria-hidden="true"
                  className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ring-1 transition-all duration-500',
                    done ? 'bg-mint text-canvas ring-mint shadow-[0_0_24px_-4px_rgba(159,227,201,.7)]' : 'ring-line-strong')}>
                  {done && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </span>
                <span className="text-lg leading-snug">{c.text}<span className="sr-only">{done ? ', done' : ', not yet'}</span></span>
              </li>
            );
          })}
        </ol>
        {step > 0 && (
          <button type="button" onClick={reset} className="self-start rounded-full px-4 py-2 text-ink-2 ring-1 ring-line-strong hover:text-ink hover:ring-primary">
            Start over
          </button>
        )}
      </div>

      <div className="relative min-w-0">
        <div aria-hidden="true" className={cn('pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(60,140,170,.28),transparent_70%)] blur-2xl transition-opacity duration-700', focused || typed ? 'opacity-100' : 'opacity-40')} />
        <div className="edge sheen relative overflow-hidden rounded-[22px] [--edge-fill:#060d10]">
          <div className="flex flex-wrap items-center gap-3 border-b border-line/70 px-4 py-3">
            <span className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className="size-2.5 rounded-full bg-line-strong" />)}</span>
            <span className="font-display text-lg font-semibold">Retry with backoff</span>
            <span className="rounded-chip px-2 font-mono text-[13px] text-ink-2 ring-1 ring-line-strong">retry.ts</span>
            <span className="ml-auto flex items-center gap-2 text-sm text-ink-2">
              <span aria-hidden="true" className={cn('size-2 rounded-full transition-colors', save === 'saved' || save === 'idle' ? 'bg-mint' : 'bg-sun')} />
              {save === 'idle' ? 'Saved 2 minutes ago' : save === 'unsaved' ? 'Unsaved changes' : save === 'saving' ? 'Saving…' : 'Saved just now'}
            </span>
          </div>

          <div className="overflow-x-auto py-4 font-mono text-[13.5px] leading-7">
            <div className="min-w-[620px]">
              {BEFORE.map((src, i) => (
                <Line key={i} n={i + 1}>
                  <Code src={src} />
                  {i === 1 && <><span className="ml-px h-5 w-0.5" style={{ background: INK.theo }} /><Tag name="theo" color={INK.theo} className="top-1/2 left-full ml-1.5 -translate-y-1/2 rounded-[6px]" /></>}
                </Line>
              ))}

              <Line n={YOUR_LINE} rule={typed || focused ? INK.you : undefined} active={focused || typed} mark={INK.ines}>
                <Code src={PREFIX} />
                <label className="relative flex items-center">
                  <span className="sr-only">Line {YOUR_LINE} of retry.ts: type the longest wait, in milliseconds</span>
                  <input ref={input} value={value} onChange={(e) => onType(e.target.value)}
                    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                    spellCheck={false} autoComplete="off" autoCapitalize="off" maxLength={40}
                    placeholder="30_000;" style={{ width: `${width + 1}ch` }}
                    className="h-7 rounded-[4px] bg-transparent px-0 font-mono text-[#f2c14e] caret-[#3c8caa] outline-none placeholder:text-faint/70 focus-visible:shadow-[0_2px_0_0_#3c8caa] focus-visible:outline-none" />
                  {!typed && !focused && (
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-full ml-1 -translate-y-1/2 animate-pulse rounded-[6px] bg-spark px-1.5 font-sans text-[11px] leading-[18px] font-semibold text-canvas">
                      Click and type
                    </span>
                  )}
                  {(typed || focused) && <Tag name="You" color={INK.you} className="top-1/2 left-full ml-1 -translate-y-1/2 rounded-[6px]" />}
                </label>
              </Line>

              {AFTER.map((src, i) => (
                <Line key={i} n={YOUR_LINE + 1 + i}>
                  <Code src={src} />
                  {i === 0 && <><span className="ml-px h-5 w-0.5" style={{ background: INK.mara }} /><Tag name="mara" color={INK.mara} className="top-1/2 left-full ml-1.5 -translate-y-1/2 rounded-[6px]" /></>}
                </Line>
              ))}
            </div>
          </div>

          <div className="grid gap-3 border-t border-line/70 p-4 sm:grid-cols-2">
            <div className="rounded-control bg-white/[0.03] p-3 ring-1 ring-line">
              <p className="mb-1 flex items-center gap-2 text-sm text-muted"><i className="size-2 rounded-full" style={{ background: INK.ines }} />ines on line {YOUR_LINE}</p>
              <p>Should the wait have an upper limit?</p>
              {step >= 3 && (
                <p className="mt-2 animate-rise border-t border-line pt-2">
                  <span className="font-semibold" style={{ color: INK.ines }}>ines</span> <span className="font-mono text-[13px] text-sun">{said}</span> works. Resolving this.
                </p>
              )}
            </div>
            <div className="flex flex-col justify-end gap-2 rounded-control bg-white/[0.03] p-3 ring-1 ring-line">
              <p className="text-sm text-muted">Room chat</p>
              <p><span className="font-semibold" style={{ color: INK.theo }}>theo</span> Who’s adding the cap?</p>
              {step >= 4
                ? <p className="animate-rise"><span className="font-semibold" style={{ color: INK.mara }}>mara</span> You did. Thanks, that closes the review.</p>
                : <p className="text-sm text-faint">{step >= 1 ? 'mara is typing…' : 'Waiting on line 7'}</p>}
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {save === 'saved' ? 'Saved. ' : ''}{step >= 3 ? `ines replied on line ${YOUR_LINE}. ` : ''}{step >= 4 ? 'mara replied in the room chat.' : ''}
      </p>
    </div>
  );
}

/** The visitor's own pointer gets a "You" tag in the hero, next to the teammates' pointers. Fine pointers only. */
export function YouPointer({ area }: { area: RefObject<HTMLElement | null> }) {
  const tag = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = area.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const t = tag.current;
      if (!t) return;
      const over = (e.target as HTMLElement).closest('a,button,input,label');
      t.style.opacity = over ? '0' : '1';
      t.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 16}px)`;
    };
    const leave = () => { if (tag.current) tag.current.style.opacity = '0'; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [area]);
  return (
    <span ref={tag} aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-20 rounded-[6px_6px_6px_0] bg-primary px-2 py-0.5 text-xs font-semibold text-canvas opacity-0 shadow-[0_6px_20px_-6px_rgba(60,140,170,.8)] transition-opacity duration-150">
      You
    </span>
  );
}
