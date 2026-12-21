import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TIME_LIMIT_MS = 5_000;
const OUTPUT_LIMIT_BYTES = 1_000_000;
const MEMORY_LIMIT_BYTES = 512 * 1024 * 1024;
const PYTHON_RUNNER = `import runpy
try:
    import resource
    resource.setrlimit(resource.RLIMIT_CPU, (${TIME_LIMIT_MS / 1000}, ${TIME_LIMIT_MS / 1000}))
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

function stopProcessTree(child: ChildProcess) {
  if (!child.pid) return;

  if (process.platform === "win32") {
    const killer = spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
      env: { PATH: process.env.PATH ?? "" },
    });
    killer.once("error", (error) => {
      console.error("Failed to stop run process tree:", error);
      child.kill("SIGKILL");
    });
    return;
  }

  try {
    process.kill(-child.pid, "SIGKILL");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ESRCH")
      console.error("Failed to stop run process tree:", error);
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
    const timeout = setTimeout(() => {
      limit = "time_limit";
      stopProcessTree(child);
    }, TIME_LIMIT_MS);

    const collect = (target: Buffer[], chunk: Buffer) => {
      const remaining = OUTPUT_LIMIT_BYTES - outputBytes;
      if (remaining <= 0) {
        limit = "output_limit";
        stopProcessTree(child);
        return;
      }

      const saved = chunk.subarray(0, remaining);
      target.push(saved);
      outputBytes += saved.length;
      if (saved.length < chunk.length) {
        limit = "output_limit";
        stopProcessTree(child);
      }
    };

    child.stdout.on("data", (chunk: Buffer) => collect(stdout, chunk));
    child.stderr.on("data", (chunk: Buffer) => collect(stderr, chunk));
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(new Error(`Could not start ${command}: ${error.message}`));
    });
    child.once("close", (exitCode, signal) => {
      clearTimeout(timeout);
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
              : signal === "SIGXCPU"
                ? "time_limit"
                : "runtime_error"),
        stdout: out,
        stderr: err,
        exitCode,
      });
    });
  });
}

export const codeRunService = {
  async run(code: string, language: Language): Promise<CodeRunResult> {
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
      await rm(directory, { recursive: true, force: true });
    }
  },
};
