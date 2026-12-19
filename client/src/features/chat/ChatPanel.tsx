import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Avatar,
  Button,
  EmptyState,
  LoadingRows,
  useToast,
} from "@/components/ui";
import { timeAgoInline } from "@/lib/format";
import { userColor } from "@/lib/userColor";
import { useChat } from "./useChat";

type ChatPanelProps = { roomId: number; canSend: boolean };

export function ChatPanel({ roomId, canSend }: ChatPanelProps) {
  const { messages, isLoading, error, send } = useChat(roomId);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const showToast = useToast();
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setIsSending(true);
    try {
      await send(text);
      setText("");
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex max-h-[420px] min-h-40 flex-col gap-3 overflow-y-auto pr-1">
        {isLoading && <LoadingRows rows={3} label="Loading chat" />}
        {error && <p className="text-danger text-sm">{error}</p>}
        {!isLoading && !error && messages.length === 0 && (
          <EmptyState title="No messages yet" detail="Say hi to your team." />
        )}
        {messages.map((message) => (
          <div key={message.id} className="flex gap-3">
            <Avatar
              name={message.username}
              color={userColor(message.userId)}
              size={28}
            />
            <div className="min-w-0">
              <p className="text-sm">
                <span className="font-semibold">{message.username}</span>{" "}
                <span className="text-muted text-xs">
                  {timeAgoInline(message.createdAt)}
                </span>
              </p>
              <p className="text-ink-2 break-words">{message.text}</p>
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      {canSend ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={text}
            maxLength={1000}
            aria-label="Message"
            placeholder="Write a message"
            onChange={(event) => setText(event.target.value)}
            className="rounded-control border-line-strong bg-canvas focus:border-primary h-11 min-w-0 flex-1 border px-3 focus:outline-none"
          />
          <Button type="submit" loading={isSending}>
            Send
          </Button>
        </form>
      ) : (
        <p className="text-muted text-sm">
          Guests can read the chat but not send messages.
        </p>
      )}
    </div>
  );
}
