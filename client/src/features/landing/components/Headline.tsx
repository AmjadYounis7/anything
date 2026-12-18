import { HEADLINE_PARTS } from "../animation/tracks";
import { Typed } from "./Typed";

export function Headline() {
  return (
    <h1 className="font-display mx-auto max-w-[11em] text-center text-[clamp(52px,9vw,136px)] leading-[0.94] font-bold tracking-[-0.045em] whitespace-pre-wrap">
      <span className="sr-only">
        Edit the same file, comment on the exact line.
      </span>
      <span aria-hidden="true">
        {HEADLINE_PARTS.map((part) => (
          <span key={part.who}>
            {part.pre}
            <Typed
              chars={part.track.chars}
              color={part.color}
              name={part.who}
              underline
              tagBelow
            />
          </span>
        ))}
      </span>
    </h1>
  );
}
