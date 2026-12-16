import { codeColors } from '@/features/landing/typing';
import { cn } from './ui';

/** A few lines of a room's file, highlighted, as a preview. Decorative: the room name says what it is. */
export function CodeThumb({ code, from = 1, lines = 6, className, cursor }: {
  code: string;
  from?: number;
  lines?: number;
  className?: string;
  /** Optional teammate cursor shown at the end of a line. */
  cursor?: { line: number; name: string; color: string };
}) {
  const all = code.split('\n');
  const shown = all.slice(from - 1, from - 1 + lines);
  return (
    <div aria-hidden="true" className={cn('overflow-hidden font-mono leading-[1.9]', className)}>
      {shown.map((src, i) => {
        const n = from + i;
        const colors = codeColors(src);
        const here = cursor?.line === n;
        return (
          <div key={n} className={cn('flex whitespace-pre', here && 'bg-white/[0.03]')}>
            <span className="w-8 shrink-0 pr-3 text-right text-faint">{n}</span>
            <span className="min-w-0">{[...src].map((ch, j) => <span key={j} style={{ color: colors[j] }}>{ch}</span>)}</span>
            {here && cursor && (
              <span className="relative ml-px w-0.5 shrink-0" style={{ background: cursor.color }}>
                <span className="absolute bottom-full left-0 mb-0.5 rounded-[6px_6px_6px_0] px-1.5 font-sans text-[11px] leading-[18px] font-semibold text-canvas" style={{ background: cursor.color }}>{cursor.name}</span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
