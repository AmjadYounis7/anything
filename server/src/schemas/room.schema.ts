import { z } from "zod";
import { RoomRole } from "@/types/roles";

const MAX_INT = 2_147_483_647;

export const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "cpp",
] as const;

export const idSchema = z.coerce.number().int().positive().max(MAX_INT);
export const roomIdSchema = idSchema;
export const userIdSchema = idSchema;

export const roomFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Room name must be at least 3 characters long")
    .max(100, "Room name must be 100 characters or less"),
  description: z.string().trim().max(1000).default(""),
  mainLanguage: z.enum(LANGUAGES, "Pick a supported language"),
  visibility: z.enum(["public", "private"]).default("private"),
});

export const publicRoomsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  language: z.enum(LANGUAGES).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  role: z.enum([RoomRole.Editor, RoomRole.Guest], "Pick Editor or Guest"),
});

export const memberRoleSchema = z.object({
  role: z.enum([RoomRole.Editor, RoomRole.Guest], "Pick Editor or Guest"),
});

export const invitationTokenSchema = z
  .string()
  .trim()
  .min(1, "Invitation code is required")
  .max(64);

export type RoomFormInput = z.infer<typeof roomFormSchema>;
export type PublicRoomsQuery = z.infer<typeof publicRoomsQuerySchema>;
export type InviteInput = z.infer<typeof inviteSchema>;
