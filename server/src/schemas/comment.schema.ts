import { z } from "zod";

export const commentSchema = z.object({
  lineNumber: z.coerce
    .number()
    .int()
    .min(1, "Line number must be 1 or more")
    .max(100_000),
  text: z
    .string()
    .trim()
    .min(1, "Comment can't be empty")
    .max(2000, "Comment must be 2000 characters or less"),
});

export type CommentInput = z.infer<typeof commentSchema>;
