import { useCallback, useEffect, useState } from "react";
import { request } from "@/lib/http";

export type CodeComment = {
  id: number;
  userId: number;
  username: string;
  lineNumber: number;
  text: string;
  createdAt: string;
};

export function useComments(roomId: number) {
  const [comments, setComments] = useState<CodeComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const path = `/api/rooms/${roomId}/comments`;

  const load = useCallback(async () => {
    try {
      const data = await request<{ comments: CodeComment[] }>(path);
      setComments(data.comments);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void load();
  }, [load]);

  async function add(lineNumber: number, text: string) {
    await request(path, { method: "POST", body: { lineNumber, text } });
    await load();
  }

  async function remove(commentId: number) {
    await request(`${path}/${commentId}`, { method: "DELETE" });
    await load();
  }

  return { comments, isLoading, error, reload: load, add, remove };
}
