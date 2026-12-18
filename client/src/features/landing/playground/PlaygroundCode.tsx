import { INK } from "../landing.config";
import { Code } from "../components/Code";
import { CodeLine } from "./CodeLine";
import { TeammateCaret } from "./NameTag";
import {
  LINES_AFTER,
  LINES_BEFORE,
  YOUR_LINE,
  YOUR_LINE_PREFIX,
} from "./playground.config";
import type { PlaygroundState } from "./usePlayground";
import { YourLineInput } from "./YourLineInput";

export function PlaygroundCode({
  playground,
}: {
  playground: PlaygroundState;
}) {
  const highlighted = playground.focused || playground.step >= 1;

  return (
    <div className="overflow-x-auto py-4 font-mono text-[13.5px] leading-7">
      <div className="min-w-[620px]">
        {LINES_BEFORE.map((src, i) => (
          <CodeLine key={i} number={i + 1}>
            <Code src={src} />
            {i === 1 && <TeammateCaret name="theo" color={INK.theo} />}
          </CodeLine>
        ))}

        <CodeLine
          number={YOUR_LINE}
          rule={highlighted ? INK.you : undefined}
          active={highlighted}
          mark={INK.ines}
        >
          <Code src={YOUR_LINE_PREFIX} />
          <YourLineInput playground={playground} />
        </CodeLine>

        {LINES_AFTER.map((src, i) => (
          <CodeLine key={i} number={YOUR_LINE + 1 + i}>
            <Code src={src} />
            {i === 0 && <TeammateCaret name="mara" color={INK.mara} />}
          </CodeLine>
        ))}
      </div>
    </div>
  );
}
