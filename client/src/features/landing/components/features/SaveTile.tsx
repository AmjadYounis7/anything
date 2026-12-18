import { INK } from "../../landing.config";
import { codeColors } from "../../animation/codeColors";
import { SAVE_LINE, SAVE_TRACK } from "../../animation/tracks";
import { Code } from "../Code";
import { Typed } from "../Typed";
import { FeatureTile } from "./FeatureTile";

const SAVE_STATES = [
  { cls: "bs-0", dot: "bg-mint", text: "All changes saved" },
  { cls: "bs-1", dot: "bg-sun", text: "Unsaved changes" },
  { cls: "bs-2", dot: "bg-sun", text: "Saving…" },
  { cls: "bs-3", dot: "bg-mint", text: "Saved just now" },
];

export function SaveTile() {
  return (
    <FeatureTile
      className="lg:col-span-2"
      title="Saved as you type"
      text="Work is saved a moment after you stop typing. Editors can also save right away."
    >
      <div className="flex h-full flex-col justify-between gap-6 p-5">
        <div className="font-mono text-[15px] leading-8 whitespace-pre">
          <div className="text-faint">// retry.ts, line 4</div>
          <div>
            <Code src="  " />
            <Typed
              chars={SAVE_TRACK.chars}
              colors={codeColors(SAVE_LINE)}
              color={INK.theo}
              name="Theo"
              small
            />
          </div>
        </div>
        <span className="text-ink-2 grid self-start font-sans text-sm">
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
      </div>
    </FeatureTile>
  );
}
