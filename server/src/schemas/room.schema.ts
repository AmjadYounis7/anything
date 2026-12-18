import { z } from "zod";

const MAX_INT = 2_147_483_647;

export const roomIdSchema = z.coerce.number().int().positive().max(MAX_INT);

export const userIdSchema = z.coerce.number().int().positive().max(MAX_INT);

// Body of POST /api/rooms/join: the code from the invitation email.
export const joinRoomSchema = z.object({
  token: z.string().trim().min(1, "Invitation code is required").max(64),
});

export type JoinRoomInput = z.infer<typeof joinRoomSchema>;
