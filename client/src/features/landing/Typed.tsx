import { CursorTag, cn } from '@/components/ui';
import type { TypedChar } from './typing';

/**
 * Renders a typed track. Untyped characters stay in the layout (invisible), so
 * nothing around them jumps while someone types.
 */
export function Typed({ chars, color, colors, name, underline, tagBelow, small }: {
  chars: TypedChar[];
  /** The person's presence color: caret, tag and underline. */
  color: string;
  /** Optional per-character text colors (syntax highlighting). */
  colors?: string[];
  name?: string;
  underline?: boolean;
  tagBelow?: boolean;
  small?: boolean;
}) {
  return (
    <>
      {chars.map((c, i) => (
        <span key={i} className="relative">
          <span className={c.cls}
            style={{
              color: colors?.[i],
              textDecorationLine: underline ? 'underline' : undefined,
              textDecorationColor: underline ? color : undefined,
              textDecorationThickness: underline ? '0.05em' : undefined,
              textUnderlineOffset: underline ? '0.1em' : undefined,
            }}>
            {c.ch}
          </span>
          <span aria-hidden="true"
            className={cn(c.caretCls, 'pointer-events-none absolute right-0 z-10', small ? 'top-[3px] bottom-[3px] w-0.5 translate-x-1/2' : 'top-[0.04em] h-[0.86em] w-[0.05em] translate-x-1/2')}
            style={{ background: color }}>
            {name && (
              <CursorTag name={name} color={color}
                className={cn('absolute left-0 font-sans tracking-normal whitespace-nowrap',
                  small ? 'bottom-full mb-0.5 text-[11px]! leading-4!' : tagBelow ? 'top-full mt-1 px-2.5 text-[15px]! leading-6!' : 'bottom-full')} />
            )}
          </span>
        </span>
      ))}
    </>
  );
}
