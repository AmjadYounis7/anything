import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { ErrorState, Skeleton, useToast } from "@/components/ui";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { useComments } from "@/features/comments/useComments";
import { CodeEditor } from "@/features/editor/CodeEditor";
import { useLiveRoom } from "@/features/live/useLiveRoom";
import { roomsApi, type RunResult } from "../rooms.api";
import { canWrite, RoomRole, type Room } from "../rooms.types";
import { RoomHeader } from "./RoomHeader";
import { RoomSettingsDialog } from "./RoomSettingsDialog";
import { RoomSidePanel } from "./RoomSidePanel";
import { ConfirmDialog } from "./ConfirmDialog";

// The server stops a program after 5 seconds. If no answer came by now,
// something else went wrong, so stop showing "Running...".
const RUN_ANSWER_TIMEOUT_MS = 15_000;

type RoomWorkspaceProps = { room: Room; role: RoomRole; reload: () => void };

// The open room: live editor on the left, people, chat and comments on the right.
export function RoomWorkspace({ room, role, reload }: RoomWorkspaceProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const showToast = useToast();
  const comments = useComments(room.id);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [cursorLine, setCursorLine] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const leavingRef = useRef(false); // true while we leave on purpose
  const codeRef = useRef(""); // what the editor shows right now
  const live = useLiveRoom(room.id, {
    onRoomChanged: reload,
    onCommentsChanged: comments.reload,
    onRemoved: () => {
      if (leavingRef.current) return;
      showToast("You no longer have access to this room.", "error");
      navigate("/dashboard");
    },
  });

  // Guests only watch: running code is for owners and editors.
  const mayRun = canWrite(role);
  const canRun =
    mayRun &&
    live.snapshot !== null &&
    (room.mainLanguage === "python" || room.mainLanguage === "javascript");

  async function runCode() {
    if (!canRun || isRunning) return;
    setIsRunning(true);
    setRunResult(null);
    setRunError("");
    try {
      const noAnswer = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("The server didn't answer. Try again.")),
          RUN_ANSWER_TIMEOUT_MS,
        ),
      );
      const { result } = await Promise.race([
        roomsApi.runCode(room.id, codeRef.current),
        noAnswer,
      ]);
      setRunResult(result);
    } catch (error) {
      setRunError(
        error instanceof Error ? error.message : "Couldn't run code.",
      );
    } finally {
      setIsRunning(false);
    }
  }

  async function leaveRoom() {
    leavingRef.current = true;
    setIsLeaving(true);
    try {
      await roomsApi.leave(room.id);
      showToast("You left the room.");
      navigate("/dashboard");
    } catch (error) {
      leavingRef.current = false;
      setIsLeaving(false);
      setLeaveOpen(false);
      showToast(
        error instanceof Error ? error.message : "Couldn't leave the room.",
        "error",
      );
    }
  }
  return (
    <>
      <RoomHeader
        room={room}
        role={role}
        canRun={canRun}
        running={isRunning}
        onRun={mayRun ? runCode : undefined}
        onOpenSettings={
          role === RoomRole.Owner ? () => setSettingsOpen(true) : undefined
        }
        onLeave={role !== RoomRole.Owner ? () => setLeaveOpen(true) : undefined}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="edge rounded-panel overflow-hidden [--edge-fill:#060d10]">
            {live.error && (
              <ErrorState title="Live editing is off" detail={live.error} />
            )}
            {!live.error && live.snapshot === null && (
              <Skeleton className="h-120 rounded-none" />
            )}
            {live.snapshot !== null && (
              <CodeEditor
                key={live.snapshot.id}
                initialCode={live.snapshot.code}
                version={live.snapshot.version}
                channel={live.channel}
                language={room.mainLanguage}
                readOnly={!canWrite(role)}
                cursors={live.cursors}
                label={`Code of ${room.name}`}
                onChange={(code) => {
                  codeRef.current = code;
                }}
                onCursorMove={(head, line) => {
                  live.moveCursor(head);
                  setCursorLine(line);
                }}
              />
            )}
          </div>
          {(runResult || runError || isRunning) && (
            <section
              className="border-line bg-surface rounded-panel mt-3 overflow-hidden border px-5 py-4"
              aria-live="polite"
            >
              <h2 className="mb-2 text-sm font-semibold">
                {isRunning
                  ? "Running..."
                  : runError
                    ? "Run failed"
                    : runResult?.status === "success"
                      ? "Output"
                      : runResult?.status === "time_limit"
                        ? "Time limit exceeded"
                        : runResult?.status === "memory_limit"
                          ? "Memory limit exceeded"
                          : runResult?.status === "output_limit"
                            ? "Output limit exceeded"
                            : "Run failed"}
              </h2>
              {runError ? (
                <p className="text-danger text-sm whitespace-pre-wrap">
                  {runError}
                </p>
              ) : runResult ? (
                <pre className="bg-canvas max-h-64 overflow-auto rounded-lg p-3 text-sm whitespace-pre-wrap">
                  {runResult.status === "runtime_error"
                    ? conciseError(runResult.stderr)
                    : [runResult.stdout, runResult.stderr]
                        .filter(Boolean)
                        .join("\n")
                        .trimEnd() || "(No output)"}
                </pre>
              ) : null}
            </section>
          )}
        </div>

        <RoomSidePanel
          room={room}
          role={role}
          myUserId={user.id}
          online={live.online}
          comments={comments}
          cursorLine={cursorLine}
          onMembersChanged={reload}
        />
      </div>

      {settingsOpen && (
        <RoomSettingsDialog
          room={room}
          onSaved={reload}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {leaveOpen && (
        <ConfirmDialog
          title="Leave this room?"
          message="You will need a new invite to join again if this room is not public."
          confirmLabel="Leave"
          loading={isLeaving}
          onConfirm={leaveRoom}
          onCancel={() => setLeaveOpen(false)}
        />
      )}
    </>
  );
}

// "TypeError: ...", "NameError: ...", "Error [ERR_X]: ...", "Exception: ..."
const ERROR_LINE = /^[\w.]*(Error|Exception)( \[\w+\])?(:|$)/;

// Lines that are never the answer: stack frames, carets, Node's version footer.
const NOISE =
  /^(at |File |Traceback|\^|Node\.js v|\(Use `node|node:|During handling|The above exception)/;

function conciseError(stderr: string) {
  const lines = stderr
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .reverse(); // last line first

  // The last "SomeError: message" line is the real error in both Node and Python.
  const message =
    lines.find((line) => ERROR_LINE.test(line)) ??
    lines.find((line) => !NOISE.test(line));

  return message ? message.slice(0, 240) : "The program exited with an error.";
}
