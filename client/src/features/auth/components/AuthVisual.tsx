import { CodeThumb } from "@/components/CodeThumb";

const SNIPPET = `export async function retry<T>(
  task: () => Promise<T>,
  { attempts, baseDelay }: RetryOptions,
) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await task();
    } catch (error) {
      await sleep(jitter(baseDelay * 2 ** i));
    }
  }
}`;

export function AuthVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-hero ring-line relative h-full overflow-hidden bg-[#071216] ring-1"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(60,140,170,.30),transparent_55%),radial-gradient(circle_at_15%_85%,rgba(255,138,92,.16),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(231,239,243,.08)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] [background-size:22px_22px]" />

      <div className="absolute top-[13%] left-1/2 w-[min(560px,82%)] -translate-x-1/2 rotate-[-2deg]">
        <div className="edge sheen rounded-panel overflow-hidden shadow-[0_60px_120px_-40px_rgba(40,129,159,.6)] [--edge-fill:#081418]">
          <div className="border-line/70 flex items-center gap-2 border-b px-4 py-3">
            <span className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <i key={i} className="bg-line-strong size-2.5 rounded-full" />
              ))}
            </span>
            <span className="text-ink-2 ml-2 font-mono text-xs">retry.ts</span>
            <span className="ml-auto flex -space-x-1">
              {["#ff8a5c", "#f2c14e", "#9fe3c9"].map((c) => (
                <i
                  key={c}
                  className="size-5 rounded-full ring-2 ring-[#081418]"
                  style={{ background: c }}
                />
              ))}
            </span>
          </div>
          <CodeThumb
            code={SNIPPET}
            lines={12}
            className="px-2 py-4 text-[12.5px]"
            cursor={{ line: 9, name: "mara", color: "#ff8a5c" }}
          />
        </div>
      </div>

      <div className="absolute top-[58%] right-[7%] w-64 rotate-[3deg] [animation:drift-b_17s_ease-in-out_infinite]">
        <div className="edge rounded-panel p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] [--edge-fill:#0d1c21]">
          <p className="text-muted mb-1 flex items-center gap-2 text-sm">
            <i className="bg-mint size-2 rounded-full" />
            ines on line 9
          </p>
          <p className="text-[15px]">Cap this at 30 seconds?</p>
        </div>
      </div>

      <div className="absolute top-[66%] left-[8%] w-60 -rotate-[2deg] [animation:drift-a_19s_ease-in-out_infinite]">
        <div className="edge rounded-panel p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] [--edge-fill:#0d1c21]">
          <p className="text-[15px]">
            <span className="text-sun font-semibold">theo</span> Adding a cap
            now.
          </p>
          <p className="mt-2 text-[15px]">
            <span className="text-spark font-semibold">mara</span> 30 seconds
            sounds right.
          </p>
        </div>
      </div>
    </div>
  );
}
