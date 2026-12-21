import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AppError } from "@/utils/AppError";

// Guards for code typed in a room. A program is stopped when it runs too
// long (e.g. an infinite loop), prints too much or uses too much memory.
const TIME_LIMIT_MS = 5_000;
// After stopping a program we wait this long for it to end, then answer
// anyway, so a run can never stay on "Running..." forever.
const STOP_GRACE_MS = 1_000;
// More runs than this at the same moment would slow the server down.
const MAX_RUNS_AT_ONCE = 4;
const OUTPUT_LIMIT_BYTES = 1_000_000;
const MEMORY_LIMIT_BYTES = 512 * 1024 * 1024;
const PYTHON_RUNNER = `import runpy
try:
    import resource
    resource.setrlimit(resource.RLIMIT_AS, (${MEMORY_LIMIT_BYTES}, ${MEMORY_LIMIT_BYTES}))
except ImportError:
    pass
runpy.run_path("main.py", run_name="__main__")
`;

type Language = "python" | "javascript";
type RunStatus =
  "success" | "runtime_error" | "time_limit" | "memory_limit" | "output_limit";

export type CodeRunResult = {
  status: RunStatus;
  stdout: string;
  stderr: string;
  exitCode: number | null;
};

// Stops the program and everything it started.
function stopProcessTree(child: ChildProcess) {
  if (!child.pid) return;

  if (process.platform === "win32") {
    // taskkill /T also stops programs started by the program. If taskkill
    // itself fails, child.kill() still stops the program directly.
    const killer = spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
    killer.once("error", () => child.kill());
    killer.once("exit", () => child.kill());
    return;
  }

  try {
    process.kill(-child.pid, "SIGKILL"); // the whole process group
  } catch {
    child.kill("SIGKILL");
  }
}

function execute(command: string, args: string[], cwd: string) {
  return new Promise<CodeRunResult>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      detached: process.platform !== "win32",
      env: { PATH: process.env.PATH ?? "" },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });

    let outputBytes = 0;
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let limit: "time_limit" | "output_limit" | null = null;
    let finished = false;

    // Answers the request. Runs once: when the program ends, or a moment
    // after we stopped it (even if it somehow did not end).
    const finish = (exitCode: number | null) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      child.stdout.destroy();
      child.stderr.destroy();

      const out = Buffer.concat(stdout).toString("utf8");
      const err = Buffer.concat(stderr).toString("utf8");
      const memoryExceeded =
        /memoryerror|heap out of memory|reached heap limit/i.test(err);

      resolve({
        status:
          limit ??
          (memoryExceeded
            ? "memory_limit"
            : exitCode === 0
              ? "success"
              : "runtime_error"),
        stdout: out,
        stderr: err,
        exitCode,
      });
    };

    const stop = (reason: "time_limit" | "output_limit") => {
      if (limit) return; // already stopping
      limit = reason;
      stopProcessTree(child);
      setTimeout(() => finish(null), STOP_GRACE_MS);
    };

    const timeout = setTimeout(() => stop("time_limit"), TIME_LIMIT_MS);

    const collect = (target: Buffer[], chunk: Buffer) => {
      if (limit) return; // output after a limit was hit is thrown away
      const saved = chunk.subarray(0, OUTPUT_LIMIT_BYTES - outputBytes);
      target.push(saved);
      outputBytes += saved.length;
      if (saved.length < chunk.length) stop("output_limit");
    };

    child.stdout.on("data", (chunk: Buffer) => collect(stdout, chunk));
    child.stderr.on("data", (chunk: Buffer) => collect(stderr, chunk));
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(new Error(`Could not start ${command}: ${error.message}`));
    });
    child.once("close", (exitCode) => finish(exitCode));
  });
}

let runsNow = 0;

export const codeRunService = {
  async run(code: string, language: Language): Promise<CodeRunResult> {
    if (runsNow >= MAX_RUNS_AT_ONCE) {
      throw new AppError(
        429,
        "The server is busy running other code. Try again in a moment.",
      );
    }
    runsNow++;

    const directory = await mkdtemp(join(tmpdir(), "room-code-"));
    try {
      if (language === "python") {
        await Promise.all([
          writeFile(join(directory, "main.py"), code, "utf8"),
          writeFile(join(directory, "runner.py"), PYTHON_RUNNER, "utf8"),
        ]);
        return await execute("python", ["-I", "runner.py"], directory);
      }

      await writeFile(join(directory, "main.js"), code, "utf8");
      return await execute(
        "node",
        ["--max-old-space-size=384", "main.js"],
        directory,
      );
    } finally {
      runsNow--;
      // Cleaning up must never turn a finished run into an error.
      await rm(directory, {
        recursive: true,
        force: true,
        maxRetries: 3,
      }).catch((error) => console.error("Could not remove run folder:", error));
    }
  },
};
