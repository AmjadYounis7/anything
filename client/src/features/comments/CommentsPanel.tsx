import { Button, EmptyState, LoadingRows, useToast } from "@/components/ui";
import { timeAgoInline } from "@/lib/format";
import { CommentForm } from "./CommentForm";
import type { useComments } from "./useComments";

type CommentsPanelProps = {
  comments: ReturnType<typeof useComments>;
  cursorLine: number;
  canComment: boolean;
  isOwner: boolean;
  myUserId: number;
};

export function CommentsPanel({
  comments,
  cursorLine,
  canComment,
  isOwner,
  myUserId,
}: CommentsPanelProps) {
  const showToast = useToast();

  async function remove(id: number) {
    try {
      await comments.remove(id);
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {canComment ? (
        <CommentForm cursorLine={cursorLine} onAdd={comments.add} />
      ) : (
        <p className="text-muted text-sm">
          Guests can read comments but not add them.
        </p>
      )}

      {comments.isLoading && <LoadingRows rows={2} label="Loading comments" />}
      {comments.error && (
        <p className="text-danger text-sm">{comments.error}</p>
      )}
      {!comments.isLoading && comments.comments.length === 0 && (
        <EmptyState
          title="No comments yet"
          detail="Comments point at one line of the code."
        />
      )}

      <ul className="flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-1">
        {comments.comments.map((comment) => (
          <li
            key={comment.id}
            className="border-line rounded-control border p-3"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="text-sm">
                <span className="bg-raised rounded-chip mr-2 px-1.5 font-mono text-xs">
                  Line {comment.lineNumber}
                </span>
                <span className="font-semibold">{comment.username}</span>{" "}
                <span className="text-muted text-xs">
                  {timeAgoInline(comment.createdAt)}
                </span>
              </p>
              {canComment && (isOwner || comment.userId === myUserId) && (
                <Button
                  size="sm"
                  variant="quiet"
                  onClick={() => remove(comment.id)}
                >
                  Delete
                </Button>
              )}
            </div>
            <p className="text-ink-2 break-words whitespace-pre-wrap">
              {comment.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
