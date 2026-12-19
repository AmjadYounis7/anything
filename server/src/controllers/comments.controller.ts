import type { Request, Response } from "express";
import { commentSchema } from "@/schemas/comment.schema";
import { idSchema } from "@/schemas/room.schema";
import { commentService } from "@/services/comment.service";
import { notifyRoom } from "@/socket";
import { validate } from "@/utils/validate";

export const commentsController = {
  async list(_req: Request, res: Response) {
    const comments = await commentService.list(res.locals.roomId);
    res.json({ comments });
  },

  async add(req: Request, res: Response) {
    const input = validate(commentSchema, req.body);
    const { roomId, userId } = res.locals;
    const comment = await commentService.add(roomId, userId, input);
    notifyRoom(roomId, "comments:changed");
    res.status(201).json({ comment });
  },

  async remove(req: Request, res: Response) {
    const commentId = validate(idSchema, req.params.commentId);
    const { roomId, userId, role } = res.locals;
    await commentService.remove(roomId, commentId, userId, role);
    notifyRoom(roomId, "comments:changed");
    res.json({ message: "Comment deleted" });
  },
};
