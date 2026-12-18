import { cn } from "@/components/ui";
import { INK } from "../../landing.config";
import { Code } from "../Code";
import { FeatureTile } from "./FeatureTile";
import { FEATURE_LINES } from "./featureLines";

const COMMENTED_ROW = 2;

export function CommentsTile() {
  return (
    <FeatureTile
      title="Comments on the exact line"
      text="Feedback sits on the line it’s about, so nobody hunts for what a note means."
    >
      <div className="py-4 font-mono text-[13px] leading-7">
        {FEATURE_LINES.slice(2, 6).map(([author, src], i) => (
          <div
            key={i}
            className={cn("flex", i === COMMENTED_ROW && "bg-tint-spark")}
          >
            <span className="w-1" style={{ background: INK[author] }} />
            <span className="grid w-7 place-items-center">
              {i === COMMENTED_ROW && (
                <span className="bg-spark size-2 rounded-full" />
              )}
            </span>
            <span className="whitespace-pre">
              <Code src={src} />
            </span>
          </div>
        ))}
      </div>
      <div
        className="bt-c1 author-rule rounded-control bg-raised absolute right-3 bottom-3 left-3 px-3 py-2 font-sans text-sm"
        style={{ ["--rule" as string]: INK.ines }}
      >
        <p className="text-muted">Ines on line 5</p>
        <p className="text-ink-2">Cap this at 30 seconds?</p>
      </div>
    </FeatureTile>
  );
}
