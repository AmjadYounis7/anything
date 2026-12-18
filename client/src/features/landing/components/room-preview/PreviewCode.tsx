import { INK } from "../../landing.config";
import { codeColors } from "../../animation/codeColors";
import {
  MARA_TRACK,
  MARA_TYPED,
  THEO_TRACK,
  THEO_TYPED,
} from "../../animation/tracks";
import { Code } from "../Code";
import { Typed } from "../Typed";
import { COMMENT_LINE_INDEX, PREVIEW_LINES } from "./previewLines";

export function PreviewCode() {
  return (
    <div
      className="bg-canvas min-w-0 flex-[999_1_560px] overflow-x-auto py-3 font-mono text-sm leading-7"
      aria-hidden="true"
    >
      {PREVIEW_LINES.map((line, i) => (
        <div
          key={i}
          className="flex h-7 min-w-[620px]"
          style={{
            background: line.typing ? `${INK[line.typing]}14` : undefined,
          }}
        >
          <span
            className="w-1 shrink-0"
            style={{
              background: line.author ? INK[line.author] : "transparent",
            }}
          />
          <span className="text-faint w-12 shrink-0 pr-4 text-right">
            {i + 1}
          </span>
          <span className="grid w-5 shrink-0 place-items-center">
            {i === COMMENT_LINE_INDEX && (
              <span className="pv-c bg-spark size-2 rounded-full" />
            )}
          </span>
          <span className="whitespace-pre">
            <Code src={line.src} />
            {line.typing === "mara" && (
              <Typed
                chars={MARA_TRACK.chars}
                colors={codeColors(MARA_TYPED)}
                color={INK.mara}
                name="Mara"
                small
              />
            )}
            {line.typing === "theo" && (
              <Typed
                chars={THEO_TRACK.chars}
                colors={codeColors(THEO_TYPED)}
                color={INK.theo}
                name="Theo"
                small
              />
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
