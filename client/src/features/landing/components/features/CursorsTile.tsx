import { CursorTag, cn } from "@/components/ui";
import { INK } from "../../landing.config";
import { Code } from "../Code";
import { FeatureTile } from "./FeatureTile";
import { FEATURE_LINES } from "./featureLines";

const CURSORS = [
  { cls: "bc-mara", name: "Mara", color: INK.mara },
  { cls: "bc-theo", name: "Theo", color: INK.theo },
  { cls: "bc-ines", name: "Ines", color: INK.ines },
];

export function CursorsTile() {
  return (
    <FeatureTile
      className="lg:col-span-2"
      title="Every cursor, live"
      text="See where each teammate is working and what they type, the moment they type it."
    >
      <div className="py-4 font-mono text-[13px] leading-7">
        {FEATURE_LINES.map(([author, src], i) => (
          <div key={i} className="flex">
            <span className="w-1" style={{ background: INK[author] }} />
            <span className="text-faint w-10 pr-3 text-right">{i + 1}</span>
            <span className="whitespace-pre">
              <Code src={src} />
            </span>
          </div>
        ))}
      </div>
      {CURSORS.map((cursor) => (
        <span
          key={cursor.cls}
          className={cn(cursor.cls, "absolute top-0 left-0 h-5 w-0.5")}
          style={{ background: cursor.color }}
        >
          <CursorTag
            name={cursor.name}
            color={cursor.color}
            className="absolute bottom-full left-0 mb-0.5 rounded-[6px_6px_6px_0]! text-[11px]! leading-4!"
          />
        </span>
      ))}
    </FeatureTile>
  );
}
