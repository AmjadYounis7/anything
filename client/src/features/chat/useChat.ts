import { useCallback, useEffect, useState } from "react";
import { request } from "@/lib/http";
import { getSocket } from "@/lib/socket";

export type ChatMessage = {
  id: number;
  userId: number;
  username: string;
  text: string;
  createdAt: string;
};

// Loads recent messages once, then adds new ones as they arrive.
export function useChat(roomId: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    request<{ messages: ChatMessage[] }>(`/api/rooms/${roomId}/messages`)
      .then((data) => active && setMessages(data.messages))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setIsLoading(false));

    const onMessage = (message: ChatMessage) =>
      setMessages((all) => [...all, message]);
    const socket = getSocket();
    socket.on("chat:message", onMessage);
    return () => {
      active = false;
      socket.off("chat:message", onMessage);
    };
  }, [roomId]);

  const send = useCallback(
    (text: string) =>
      new Promise<void>((resolve, reject) => {
        getSocket().emit("chat:send", text, (reply: { error?: string }) =>
          reply.error ? reject(new Error(reply.error)) : resolve(),
        );
      }),
    [],
  );

  return { messages, isLoading, error, send };
}
