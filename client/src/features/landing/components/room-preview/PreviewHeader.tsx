import { INK, type Teammate } from "../../landing.config";

const PEOPLE: Teammate[] = ["mara", "theo", "ines", "you"];

const SAVE_STATES = [
  { cls: "pv-s0", dot: "bg-mint", text: "Saved 2 minutes ago" },
  { cls: "pv-s1", dot: "bg-sun", text: "Unsaved changes" },
  { cls: "pv-s2", dot: "bg-mint", text: "Saved just now" },
];

export function PreviewHeader() {
  return (
    <div className="border-line flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
      <div className="flex items-center gap-3">
        <span className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="bg-line-strong size-2.5 rounded-full" />
          ))}
        </span>
        <span className="font-display text-lg font-semibold">
          Retry with backoff
        </span>
        <span className="rounded-chip border-line-strong text-ink-2 border px-2 font-mono text-[13px]">
          retry.ts
        </span>
      </div>
      <div className="text-ink-2 flex items-center gap-4 text-sm">
        <span className="grid" aria-hidden="true">
          {SAVE_STATES.map((state) => (
            <span
              key={state.cls}
              className={`${state.cls} flex items-center gap-2 [grid-area:1/1]`}
            >
              <span className={`size-2 rounded-full ${state.dot}`} />
              {state.text}
            </span>
          ))}
        </span>
        <span className="flex -space-x-1.5" aria-hidden="true">
          {PEOPLE.map((person) => (
            <span
              key={person}
              className="border-surface size-7 rounded-full border-2"
              style={{ background: INK[person] }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
