import { commentRepository } from "@/repositories/comment.repository";
import type { CommentInput } from "@/schemas/comment.schema";
import { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";

export const commentService = {
  async list(roomId: number) {
    return commentRepository.findForRoom(roomId);
  },

  async add(roomId: number, userId: number, input: CommentInput) {
    return commentRepository.create(
      roomId,
      userId,
      input.lineNumber,
      input.text,
    );
  },

  // Authors can delete their own comments. The owner can delete any.
  async remove(
    roomId: number,
    commentId: number,
    userId: number,
    role: RoomRole,
  ) {
    const comment = await commentRepository.findById(commentId);
    if (!comment || comment.roomId !== roomId) {
      throw new AppError(404, "Comment not found");
    }
    if (comment.userId !== userId && role !== RoomRole.Owner) {
      throw new AppError(403, "You can only delete your own comments");
    }
    await commentRepository.delete(commentId);
  },
};
