import type { Request, Response } from "express";
import { chatService } from "@/services/chat.service";

// Chat history only. New messages travel over the socket.
export const messagesController = {
  async list(_req: Request, res: Response) {
    const messages = await chatService.history(res.locals.roomId);
    res.json({ messages });
  },
};
