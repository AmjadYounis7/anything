import { CursorTag, cn } from "@/components/ui";
import type { TypedChar } from "../animation/typing";

type TypedProps = {
  chars: TypedChar[];
  color: string;
  colors?: string[];
  name?: string;
  underline?: boolean;
  tagBelow?: boolean;
  small?: boolean;
};

function underlineStyle(color: string) {
  return {
    textDecorationLine: "underline",
    textDecorationColor: color,
    textDecorationThickness: "0.05em",
    textUnderlineOffset: "0.1em",
  };
}

function tagClass(small?: boolean, tagBelow?: boolean) {
  if (small) return "bottom-full mb-0.5 text-[11px]! leading-4!";
  if (tagBelow) return "top-full mt-1 px-2.5 text-[15px]! leading-6!";
  return "bottom-full";
}

export function Typed({
  chars,
  color,
  colors,
  name,
  underline,
  tagBelow,
  small,
}: TypedProps) {
  return (
    <>
      {chars.map((c, i) => (
        <span key={i} className="relative">
          <span
            className={c.cls}
            style={{
              color: colors?.[i],
              ...(underline ? underlineStyle(color) : {}),
            }}
          >
            {c.ch}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              c.caretCls,
              "pointer-events-none absolute right-0 z-10 translate-x-1/2",
              small
                ? "top-[3px] bottom-[3px] w-0.5"
                : "top-[0.04em] h-[0.86em] w-[0.05em]",
            )}
            style={{ background: color }}
          >
            {name && (
              <CursorTag
                name={name}
                color={color}
                className={cn(
                  "absolute left-0 font-sans tracking-normal whitespace-nowrap",
                  tagClass(small, tagBelow),
                )}
              />
            )}
          </span>
        </span>
      ))}
    </>
  );
}
