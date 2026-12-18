import { INK } from "../landing.config";
import { YOUR_LINE } from "./playground.config";

type PlaygroundRepliesProps = { step: number; value: string };

export function PlaygroundReplies({ step, value }: PlaygroundRepliesProps) {
  const answer = value.trim().replace(/;+$/, "") || "30_000";

  return (
    <div className="border-line/70 grid gap-3 border-t p-4 sm:grid-cols-2">
      <div className="rounded-control ring-line bg-white/[0.03] p-3 ring-1">
        <p className="text-muted mb-1 flex items-center gap-2 text-sm">
          <i className="size-2 rounded-full" style={{ background: INK.ines }} />
          ines on line {YOUR_LINE}
        </p>
        <p>Should the wait have an upper limit?</p>
        {step >= 3 && (
          <p className="animate-rise border-line mt-2 border-t pt-2">
            <span className="font-semibold" style={{ color: INK.ines }}>
              ines
            </span>{" "}
            <span className="text-sun font-mono text-[13px]">{answer}</span>{" "}
            works. Resolving this.
          </p>
        )}
      </div>
      <div className="rounded-control ring-line flex flex-col justify-end gap-2 bg-white/[0.03] p-3 ring-1">
        <p className="text-muted text-sm">Room chat</p>
        <p>
          <span className="font-semibold" style={{ color: INK.theo }}>
            theo
          </span>{" "}
          Who’s adding the cap?
        </p>
        {step >= 4 ? (
          <p className="animate-rise">
            <span className="font-semibold" style={{ color: INK.mara }}>
              mara
            </span>{" "}
            You did. Thanks, that closes the review.
          </p>
        ) : (
          <p className="text-faint text-sm">
            {step >= 1 ? "mara is typing…" : "Waiting on line 7"}
          </p>
        )}
      </div>
    </div>
  );
}
