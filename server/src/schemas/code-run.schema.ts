import { z } from "zod";

export const codeRunSchema = z.object({
  code: z.string().max(200_000),
});
