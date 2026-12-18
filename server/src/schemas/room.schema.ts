import { z } from "zod";

const MAX_INT = 2_147_483_647;

export const roomIdSchema = z.coerce.number().int().positive().max(MAX_INT);

export const userIdSchema = z.coerce.number().int().positive().max(MAX_INT);
