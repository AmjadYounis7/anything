import { z } from "zod";

const MAX_INT = 2_147_483_647;

export const roomIdSchema = z.coerce.number().int().positive().max(MAX_INT);
export const userIdSchema = z.coerce.number().int().positive().max(MAX_INT);

export const createRoomSchema = z.object({
  name: z.string().trim().min(3, "Room name must be at least 3 characters long").max(100),
  description: z.string().trim().max(1000).default(""),
  mainLanguage: z.string().trim().min(1).max(50).default("javascript"),
  visibility: z.enum(["public", "private"]).default("private"),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
