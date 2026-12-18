import { INK } from "../../landing.config";

const DASHED_NOTE =
  "border-line-strong text-ink-2 rounded-control block border border-dashed px-3 py-2";

export function MiniRoomSidebar({ isEditor }: { isEditor: boolean }) {
  return (
    <div className="flex flex-col gap-3 p-4 text-sm">
      <p className="text-muted font-semibold">Comments</p>
      <div
        className="author-rule rounded-control bg-raised py-2 pr-3 pl-3"
        style={{ ["--rule" as string]: INK.ines }}
      >
        <span className="text-ink-2">Should the wait have an upper limit?</span>
      </div>
      {isEditor ? (
        <span className="bg-primary text-canvas self-start rounded-lg px-3 py-1.5 font-semibold">
          Add comment
        </span>
      ) : (
        <span className="border-line-strong text-ink-2 rounded-lg border border-dashed px-3 py-1.5">
          Guests read comments
        </span>
      )}
      <p className="text-muted mt-2 font-semibold">Chat</p>
      <p className="text-ink-2">
        <span className="text-ink font-semibold">Mara</span> Wrapping the delay
        now.
      </p>
      <div className="mt-auto">
        {isEditor ? (
          <span className="rounded-control border-line-strong text-faint flex items-center justify-between border px-3 py-2">
            Message the room
            <span className="bg-primary text-canvas rounded-md px-2 py-0.5 font-semibold">
              Send
            </span>
          </span>
        ) : (
          <span className={DASHED_NOTE}>
            Guests can read the chat but can’t send messages
          </span>
        )}
      </div>
    </div>
  );
}
