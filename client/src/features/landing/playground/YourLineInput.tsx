import { INK } from "../landing.config";
import { NameTag } from "./NameTag";
import { YOUR_LINE } from "./playground.config";
import type { PlaygroundState } from "./usePlayground";

export function YourLineInput({ playground }: { playground: PlaygroundState }) {
  const { value, focused, step, input, type, setFocused } = playground;
  const typed = step >= 1;
  const width = Math.max(value.length, 7);

  return (
    <label className="relative flex items-center">
      <span className="sr-only">
        Line {YOUR_LINE} of retry.ts: type the longest wait, in milliseconds
      </span>
      <input
        ref={input}
        value={value}
        onChange={(e) => type(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        maxLength={40}
        placeholder="30_000;"
        style={{ width: `${width + 1}ch` }}
        className="placeholder:text-faint/70 h-7 rounded-[4px] bg-transparent px-0 font-mono text-[#f2c14e] caret-[#3c8caa] outline-none focus-visible:shadow-[0_2px_0_0_#3c8caa] focus-visible:outline-none"
      />
      {typed || focused ? (
        <NameTag
          name="You"
          color={INK.you}
          className="top-1/2 left-full ml-1 -translate-y-1/2 rounded-[6px]"
        />
      ) : (
        <span
          aria-hidden="true"
          className="bg-spark text-canvas pointer-events-none absolute top-1/2 left-full ml-1 -translate-y-1/2 animate-pulse rounded-[6px] px-1.5 font-sans text-[11px] leading-[18px] font-semibold"
        >
          Click and type
        </span>
      )}
    </label>
  );
}
