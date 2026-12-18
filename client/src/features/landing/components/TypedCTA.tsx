import { INK } from "../landing.config";
import { CTA_TEXT, CTA_TRACK } from "../animation/tracks";
import { Typed } from "./Typed";

export function TypedCTA() {
  return (
    <h2
      id="cta-h"
      className="font-display mx-auto max-w-[10em] text-center text-[clamp(52px,8.5vw,128px)] leading-[0.94] font-bold tracking-[-0.045em] whitespace-pre-wrap"
    >
      <span className="sr-only">{CTA_TEXT}</span>
      <span aria-hidden="true">
        <Typed chars={CTA_TRACK.chars} color={INK.you} name="You" tagBelow />
      </span>
    </h2>
  );
}
