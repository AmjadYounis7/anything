import { z } from "zod";
import { messageRepository } from "@/repositories/message.repository";
import { validate } from "@/utils/validate";

const messageSchema = z
  .string()
  .trim()
  .min(1, "Message can't be empty")
  .max(1000, "Message must be 1000 characters or less");

export const chatService = {
  async history(roomId: number) {
    return messageRepository.findRecent(roomId);
  },

  async send(roomId: number, userId: number, text: unknown) {
    return messageRepository.create(
      roomId,
      userId,
      validate(messageSchema, text),
    );
  },
};
